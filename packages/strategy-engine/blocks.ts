// The blocks a card is made of (section 3.3): parameters with range and default, kind, sides and history needed. The
// validator, the engine and later Sigma's tool description and the card text all read this one table.
// A change to what a block signals ships under a new block name; saved cards keep the old one.

export type Params = Readonly<Record<string, number | string | readonly string[]>>;
export type ParamDef =
  | { readonly type: 'number'; readonly min: number; readonly max: number; readonly def: number; readonly integer: boolean }
  | { readonly type: 'option'; readonly options: readonly string[]; readonly def: string }
  | { readonly type: 'days'; readonly def: readonly string[] };

export interface BlockDef {
  /** An event is true only on the bar where it happens, a state for as long as it holds. */
  readonly kind: 'event' | 'state';
  /** The block has a long and a short side. */
  readonly sides: boolean;
  /** With these parameters its two sides are never true together, so it can say long or short. */
  readonly decides: (p: Params) => boolean;
  /** Compares the markets of the card with each other. */
  readonly across?: true;
  readonly params: Readonly<Record<string, ParamDef>>;
  /** Bars of history before the first signal; `barHours` is the length of one bar in hours. */
  readonly needs: (p: Params, barHours: number) => number;
}

export const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
const int = (min: number, max: number, def: number): ParamDef => ({ type: 'number', min, max, def, integer: true });
const dec = (min: number, max: number, def: number): ParamDef => ({ type: 'number', min, max, def, integer: false });
const opt = (def: string, ...others: string[]): ParamDef => ({ type: 'option', options: [def, ...others], def });

export const num = (p: Params, key: string): number => p[key] as number;
export const text = (p: Params, key: string): string => p[key] as string;
const always = () => true, never = () => false;
const averageBars = (p: Params, bars: number) => bars * (p.ma === 'ema' ? 3 : 1);
const moveBars = (p: Params, barHours: number) => Math.round(num(p, 'hours') / barHours) + 1;

const CROSS = { ma: opt('ema', 'sma'), fast: int(2, 100, 20), slow: int(5, 300, 50) };
const MACD = { fast: int(2, 50, 12), slow: int(5, 100, 26), signal: int(2, 50, 9) };
const FOLLOW = opt('with', 'against');

export const BLOCKS = {
  ma_cross: { kind: 'event', sides: true, decides: always, params: CROSS, needs: (p) => num(p, 'slow') * 3 },
  ma_order: { kind: 'state', sides: true, decides: always, params: CROSS, needs: (p) => num(p, 'slow') * 3 },
  price_vs_ma: {
    kind: 'state', sides: true, decides: always, params: { ma: opt('ema', 'sma'), period: int(5, 300, 200) },
    needs: (p) => averageBars(p, num(p, 'period')),
  },
  swing_trend: {
    kind: 'state', sides: true, decides: (p) => p.mode === 'with',
    params: { bars: int(4, 20, 6), steps: int(2, 19, 3), mode: opt('with', 'not_against') }, needs: (p) => num(p, 'bars'),
  },
  macd_cross: { kind: 'event', sides: true, decides: always, params: MACD, needs: (p) => num(p, 'slow') * 3 },
  macd_side: { kind: 'state', sides: true, decides: always, params: MACD, needs: (p) => num(p, 'slow') * 3 },
  rsi_turn: {
    kind: 'event', sides: true, decides: always,
    params: { period: int(2, 50, 14), low: dec(5, 50, 30), high: dec(50, 95, 70) }, needs: (p) => num(p, 'period') * 5,
  },
  rsi_level: {
    kind: 'state', sides: true, decides: (p) => p.mode === 'extreme',
    params: { period: int(2, 50, 14), low: dec(5, 50, 30), high: dec(50, 95, 70), mode: opt('extreme', 'room') },
    needs: (p) => num(p, 'period') * 5,
  },
  breakout: { kind: 'event', sides: true, decides: always, params: { bars: int(3, 200, 20), mode: FOLLOW }, needs: (p) => num(p, 'bars') + 1 },
  band_break: {
    kind: 'event', sides: true, decides: always, params: { period: int(5, 100, 20), width: dec(0.5, 4, 2), mode: FOLLOW },
    needs: (p) => num(p, 'period') + 1,
  },
  band_squeeze: {
    kind: 'state', sides: false, decides: never,
    params: { period: int(5, 100, 20), bars: int(20, 200, 60), against: opt('median', 'lowest'), ratio: dec(0.3, 1.5, 0.7) },
    needs: (p) => num(p, 'period') + num(p, 'bars'),
  },
  atr_calm: {
    kind: 'state', sides: false, decides: never, params: { period: int(5, 50, 14), bars: int(20, 200, 150), ratio: dec(0.3, 1.5, 0.8) },
    needs: (p) => num(p, 'period') + num(p, 'bars'),
  },
  adx: {
    kind: 'state', sides: false, decides: never, params: { period: int(5, 50, 14), min: dec(0, 60, 20), max: dec(5, 100, 100) },
    needs: (p) => num(p, 'period') * 4,
  },
  volume_spike: {
    kind: 'state', sides: false, decides: never, params: { bars: int(5, 100, 20), ratio: dec(1.1, 10, 2) }, needs: (p) => num(p, 'bars') + 1,
  },
  candle: { kind: 'state', sides: true, decides: always, params: {}, needs: () => 1 },
  price_move: {
    kind: 'state', sides: true, decides: always, params: { pct: dec(0.3, 50, 5), hours: dec(0.25, 2184, 24), mode: FOLLOW }, needs: moveBars,
  },
  leader: {
    kind: 'state', sides: true, decides: always, across: true,
    params: { hours: dec(1, 720, 72), minMovePct: dec(0, 50, 0), minLeadPct: dec(0, 50, 0) }, needs: moveBars,
  },
  vs_basket: {
    kind: 'state', sides: true, decides: always, across: true, params: { hours: dec(1, 720, 24), gapPct: dec(0.5, 50, 3) }, needs: moveBars,
  },
  // Read once a day at 00:00 UTC and kept until the next reading (section 22).
  top_bottom: {
    kind: 'state', sides: true, decides: always, across: true,
    params: { count: int(1, 15, 5), hours: dec(24, 720, 336), measure: opt('move', 'steady'), mode: FOLLOW }, needs: moveBars,
  },
  funding: {
    kind: 'state', sides: true, decides: always,
    params: { annualPct: dec(1, 500, 30), avgHours: int(1, 168, 24), mode: opt('against', 'with') }, needs: () => 1,
  },
  session: {
    kind: 'state', sides: false, decides: never,
    params: { days: { type: 'days', def: DAYS }, fromHour: dec(0, 23.75, 0), toHour: dec(0.25, 24, 24), zone: opt('utc', 'new_york') },
    needs: () => 1,
  },
} as const satisfies Readonly<Record<string, BlockDef>>;

export type BlockName = keyof typeof BLOCKS;
export const isBlock = (s: unknown): s is BlockName => typeof s === 'string' && Object.hasOwn(BLOCKS, s);
export const blockDef = (name: BlockName): BlockDef => BLOCKS[name];
/** The block has a setting of its own for "the other way": it can follow a move or go against it. */
export const follows = (def: BlockDef): boolean => { const m = def.params.mode; return m?.type === 'option' && m.options.includes('with') && m.options.includes('against'); };

/** The rest of the week as one window, or null when one window cannot say it (some hours of some days). A rule that closes "at 21:00" is a window that is left at 21:00. */
export function outside(p: Params): Params | null {
  const from = num(p, 'fromHour'), to = num(p, 'toHour'), days = p.days as readonly string[];
  if (from === 0 && to === 24) return days.length < DAYS.length ? { ...p, days: DAYS.filter((d) => !days.includes(d)) } : null;
  return days.length === DAYS.length ? { ...p, fromHour: to % 24, toHour: from || 24 } : null;
}
/** Is a bar that closes at this local time inside the window? A window past midnight belongs to the day it began. */
export function inSession(p: Params, at: { weekday: number; hour: number }): boolean {
  const from = num(p, 'fromHour'), to = num(p, 'toHour');
  const days = p.days as readonly string[];
  const on = (weekday: number) => days.includes(DAYS[weekday]!);
  if (from < to) return at.hour >= from && at.hour < to && on(at.weekday);
  return at.hour >= from ? on(at.weekday) : at.hour < to && on((at.weekday + 6) % 7);
}
