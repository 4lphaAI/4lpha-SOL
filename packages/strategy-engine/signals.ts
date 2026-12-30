// One reading of a card for the backtest and the simulation (section 6): bars in, entries and exits out, per market and
// per closed bar. A signal at index i is known at `bars.end[i]` and uses nothing later.
import { DAY, HOUR, QUARTER, type Timeframe, TIMEFRAMES } from './calendar.ts';
import { barHours, buildBars, lastAtOrBefore, type Bars, type Prices } from './bars.ts';
import { blockDef, num, type BlockName, type Params } from './blocks.ts';
import { evaluate, type Funding, type Sides, type Volume } from './evaluate.ts';
import { atr, median } from './indicators.ts';
import { COINS, MARKETS, type MarketSymbol } from './markets.ts';
import { hoursMode, STOP_ATR_BARS, type Condition, type Spec } from './spec.ts';

/** Everything recorded about one market. Prices are Phoenix mark prices; times are UTC ms. */
export interface History extends Prices {
  /** Every settlement that was charged, from any source. */
  readonly funding?: Funding;
  /** Phoenix's own funding starts here; the `funding` block reads nothing before it. */
  readonly ownFundingFrom?: number;
  readonly volume?: Partial<Readonly<Record<Timeframe, Volume>>>;
  /** Open interest in USD at a time of the day; used by scans. */
  readonly openInterest?: { readonly t: Float64Array; readonly usd: Float64Array };
  /** Stretches in which the prices come from another venue. */
  readonly outside?: readonly { readonly name: string; readonly from: number; readonly until: number }[];
}
export type Histories = Partial<Readonly<Record<MarketSymbol, History>>>;

export interface MarketSignals {
  readonly symbol: MarketSymbol;
  readonly bars: Bars;
  /** 1 long, -1 short, 0 nothing. */
  readonly entry: Int8Array;
  /** Strength of the entry when a block ranks the markets, else 0. Higher goes first. */
  readonly rank: Float64Array;
  readonly exitLong: Uint8Array;
  readonly exitShort: Uint8Array;
  /** Average true range at each bar when the stop needs it. */
  readonly atr: Float64Array | null;
  /** First bar with enough history for every block of the card; the bar count when there is none. */
  readonly ready: number;
  /** For each setup and condition: the number of ready bars on which it held for a wanted side. */
  readonly held: readonly (readonly number[])[];
}
export interface Selection {
  /** The markets a scan picked for the day that starts at `day`. */
  readonly days: ReadonlyMap<number, ReadonlySet<MarketSymbol>>;
  /** Days on which the open interest filter could not be applied. */
  readonly withoutOpenInterest: number;
}

/** `at` is the last bar of the condition known at each card bar, `end` when that card bar closes, `closed` when each bar of the condition did. */
const windowed = (sides: Sides, kind: 'event' | 'state', within: number, at: Int32Array, end: Float64Array, closed: Float64Array, size: number): Sides => {
  const bars = end.length;
  const long = new Uint8Array(bars), short = new Uint8Array(bars);
  let j = -1, lastLong = -1, lastShort = -1, ready = bars;
  for (let i = 0; i < bars; i++) {
    const before = j;
    const now = at[i]!;
    while (j < now) { j++; if (sides.long[j]) lastLong = j; if (sides.short[j]) lastShort = j; }
    if (now >= sides.ready && ready === bars) ready = i;
    const on = (last: number): boolean => {
      if (last < 0) return false;
      const age = now - last;
      if (kind === 'state') return age <= within;
      // An event counts on the first card bar at or after it, then for `within` more bars of its own timeframe. One from
      // before the card's first bar, or from a weekend that a stock card slept through, is old news.
      const late = end[i]! - closed[last]!;
      if (late > 0 && (i === 0 || late >= (within + 1) * size)) return false;
      return last > before || age < within || (age === within && now > before);
    };
    // The newer side wins, so an old cross up ends with the cross down that follows it.
    if (lastLong >= lastShort && on(lastLong)) long[i] = 1;
    if (lastShort >= lastLong && on(lastShort)) short[i] = 1;
  }
  return { long, short, ready };
};

/** Markets a card may trade: its list, or for a scan every coin that is not excluded. */
export function candidates(spec: Pick<Spec, 'universe'>): readonly MarketSymbol[] {
  const u = spec.universe;
  return u.kind === 'list' ? u.symbols : COINS.filter((c) => !u.exclude?.includes(c));
}

/** All the coins there were before the list grew on 2026-12-30. */
export const FIRST_COINS: readonly MarketSymbol[] = ['BTC', 'ETH', 'SOL', 'ZEC', 'HYPE', 'NEAR', 'PUMP', 'ENA', 'ONDO'];
export const sameCoins = (coins: readonly MarketSymbol[]): boolean => coins.length === COINS.length && COINS.every((c) => coins.includes(c));
/**
 * What a scan chose from stays as it was when more coins come to the list: nobody's strategy changes its rules by itself. One
 * that took every coin there was has them by name now, any other leaves the new ones out. Takes a spec, a card of the chat or
 * whatever holds one, and changes every scan in it.
 */
export function scansAmong<T>(x: T, coins: readonly MarketSymbol[]): T {
  if (Array.isArray(x)) return x.map((y: unknown) => scansAmong(y, coins)) as T;
  if (typeof x !== 'object' || x === null) return x;
  const u = x as unknown as Extract<Spec['universe'], { kind: 'scan' }>;
  if (u.kind !== 'scan' || typeof u.top !== 'number') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, scansAmong(v as unknown, coins)])) as T;
  const was = coins.filter((c) => !u.exclude?.includes(c));
  return (u.top >= was.length && !u.minVolumeUsd && !u.minOpenInterestUsd ? { kind: 'list', symbols: was } : { ...u, exclude: COINS.filter((c) => !was.includes(c)) }) as T;
}

/** Every market whose prices the card reads: those it may trade and those its conditions name. */
export function marketsOf(spec: Pick<Spec, 'universe' | 'entry' | 'exit'>): readonly MarketSymbol[] {
  const conditions = [...spec.entry.flat(), ...(spec.exit.when ?? [])];
  return [...new Set([...candidates(spec), ...conditions.flatMap((c) => (c.symbol ? [c.symbol] : []))])];
}

/** Ranks once a day at 00:00 UTC on the previous day's numbers (section 5.2). */
export function scan(spec: Spec, data: Histories): Selection | null {
  const u = spec.universe;
  if (u.kind !== 'scan') return null;
  const days = new Map<number, Set<MarketSymbol>>();
  const missing = new Set<number>();
  const stats = candidates(spec).map((symbol) => {
    const d = data[symbol];
    const bars = d ? buildBars('crypto', 'always', '1d', d) : null;
    const volume = d?.volume?.['1d'], oi = d?.openInterest, funding = d?.funding;
    return (day: number): { value: number; volume: number; openInterest: number } => {
      const b = bars ? lastAtOrBefore(bars.t, day - DAY) : -1;
      const change = bars && b > 0 && bars.t[b] === day - DAY ? bars.c[b]! / bars.c[b - 1]! - 1 : Number.NaN;
      const v = volume ? lastAtOrBefore(volume.t, day - DAY) : -1;
      const traded = volume && v >= 0 && volume.t[v] === day - DAY ? volume.usd[v]! : Number.NaN;
      const k = oi ? lastAtOrBefore(oi.t, day) : -1;
      const openInterest = oi && k >= 0 && oi.t[k]! > day - DAY ? oi.usd[k]! : Number.NaN;
      let paid = 0, seen = 0;
      if (funding && u.rankBy === 'funding') {
        for (let j = lastAtOrBefore(funding.t, day); j >= 0 && funding.t[j]! > day - DAY; j--) { paid += funding.rate[j]!; seen++; }
      }
      const value = u.rankBy === 'volume' ? traded : u.rankBy === 'open_interest' ? openInterest : u.rankBy === 'change' ? change : seen ? paid / seen : Number.NaN;
      // A coin that Phoenix had no price for on that day takes no place, whatever it traded elsewhere.
      return { value: bars && b >= 0 && bars.t[b] === day - DAY ? value : Number.NaN, volume: traded, openInterest };
    };
  });
  const list = candidates(spec);
  let first = Number.POSITIVE_INFINITY, last = Number.NEGATIVE_INFINITY;
  for (const symbol of list) {
    const p = data[symbol];
    for (const s of [p?.fine, p?.coarse]) if (s?.t.length) { first = Math.min(first, s.t[0]!); last = Math.max(last, s.t.at(-1)!); }
  }
  for (let day = Math.ceil(first / DAY) * DAY; day <= last + HOUR; day += DAY) {
    const rows = stats.map((of, i) => ({ symbol: list[i]!, ...of(day) })).filter((r) => {
      if (Number.isNaN(r.value)) return false;
      if (u.minVolumeUsd !== undefined && !(r.volume >= u.minVolumeUsd)) return false;
      if (u.minOpenInterestUsd !== undefined) {
        if (Number.isNaN(r.openInterest)) missing.add(day);
        else if (r.openInterest < u.minOpenInterestUsd) return false;
      }
      return true;
    }).sort((a, b) => b.value - a.value);
    days.set(day, new Set(rows.slice(0, u.top).map((r) => r.symbol)));
  }
  return { days, withoutOpenInterest: missing.size };
}

/**
 * The markets with a price at every 00:00 UTC of the last days, strongest first; markets that are equal stay in their order.
 * `steady` divides the sum of the daily moves by how much they differ from each other, so a market that never moved has no place.
 */
export function strongest(closes: readonly (readonly [symbol: MarketSymbol, closeAt: ReadonlyMap<number, number>])[], day: number, days: number, steady: boolean): MarketSymbol[] {
  const rows: { readonly symbol: MarketSymbol; readonly score: number }[] = [];
  for (const [symbol, closeAt] of closes) {
    const c: number[] = [];
    for (let k = days; k >= 0; k--) { const x = closeAt.get(day - k * DAY); if (x === undefined) break; c.push(x); }
    if (c.length <= days) continue;
    let score = c[days]! / c[0]! - 1;
    if (steady) {
      const moves = c.slice(1).map((x, i) => Math.log(x / c[i]!)), sum = moves.reduce((s, x) => s + x, 0);
      const spread = Math.sqrt(moves.reduce((s, x) => s + (x - sum / days) ** 2, 0) / days);
      if (!(spread > 1e-12)) continue;
      score = sum / spread;
    }
    rows.push({ symbol, score });
  }
  return rows.sort((a, b) => b.score - a.score).map((r) => r.symbol);
}

export function computeSignals(spec: Spec, data: Histories, selection: Selection | null = scan(spec, data)): MarketSignals[] {
  const mode = hoursMode(spec);
  const cache = new Map<string, Bars>();
  const barsOf = (symbol: MarketSymbol, tf: Timeframe): Bars => {
    const key = `${symbol} ${tf}`;
    let b = cache.get(key);
    if (!b) cache.set(key, b = buildBars(MARKETS[symbol].kind, mode, tf, data[symbol] ?? {}));
    return b;
  };
  const list = candidates(spec).filter((s) => barsOf(s, spec.timeframe).length > 0);
  const picked = (symbol: MarketSymbol, end: number) => !selection || (selection.days.get(Math.floor(end / DAY) * DAY)?.has(symbol) ?? false);

  /** Moves of every market of the card whose bar closes at the same instant. */
  const across = (block: 'leader' | 'vs_basket', p: Params): Map<MarketSymbol, Sides & { rank: Float64Array }> => {
    const back = Math.round(num(p, 'hours') / barHours(spec.timeframe));
    const out = new Map<MarketSymbol, { long: Uint8Array; short: Uint8Array; rank: Float64Array; ready: number }>();
    const index = new Map<number, [MarketSymbol, number][]>();
    for (const symbol of list) {
      const b = barsOf(symbol, spec.timeframe);
      out.set(symbol, { long: new Uint8Array(b.length), short: new Uint8Array(b.length), rank: new Float64Array(b.length), ready: Math.min(back, b.length) });
      for (let i = back; i < b.length; i++) {
        const at = index.get(b.end[i]!);
        if (at) at.push([symbol, i]); else index.set(b.end[i]!, [[symbol, i]]);
      }
    }
    for (const [end, rows] of index) {
      const moves = rows.filter(([symbol]) => picked(symbol, end)).map(([symbol, i]) => {
        const { c } = barsOf(symbol, spec.timeframe);
        return { i, side: out.get(symbol)!, move: (c[i]! / c[i - back]! - 1) * 100 };
      }).sort((a, b) => b.move - a.move);
      const mark = (row: typeof moves[number], side: 'long' | 'short', strength: number) => { row.side[side][row.i] = 1; row.side.rank[row.i] = strength; };
      if (block === 'leader') {
        const [best, second] = moves;
        const worst = moves.at(-1), next = moves.at(-2);
        const minMove = num(p, 'minMovePct'), minLead = num(p, 'minLeadPct');
        if (best && second && best.move > minMove && best.move - second.move > minLead) mark(best, 'long', best.move);
        if (worst && next && worst.move < -minMove && next.move - worst.move > minLead) mark(worst, 'short', -worst.move);
      } else if (moves.length >= 3) {
        const middle = median(moves.map((m) => m.move).reverse());
        for (const row of moves) {
          const gap = row.move - middle;
          if (Math.abs(gap) > num(p, 'gapPct')) mark(row, gap > 0 ? 'long' : 'short', Math.abs(gap));
        }
      }
    }
    return out;
  };

  const conditions = [...spec.entry.flat(), ...(spec.exit.when ?? [])];
  /** Fewer markets than this and nothing is ranked: entry and exit speak of the same day, and nobody is in both groups. */
  const least = 2 * Math.max(0, ...conditions.map((x) => (x.block === 'top_bottom' ? num(x.params, 'count') : 0)));
  const closes = new Map<MarketSymbol, ReadonlyMap<number, number>>();
  const closesOf = (symbol: MarketSymbol): ReadonlyMap<number, number> => {
    let m = closes.get(symbol);
    // From the candle that ends at 00:00 UTC, not from the card's bar: one that holds only its first hours has a price from before a halt.
    if (!m) {
      const out = new Map<number, number>(), { fine, coarse } = data[symbol] ?? {};
      for (const [s, size] of [[coarse, HOUR], [fine, QUARTER]] as const) if (s) for (let i = 0; i < s.t.length; i++) if ((s.t[i]! + size) % DAY === 0) out.set(s.t[i]! + size, s.c[i]!);
      closes.set(symbol, m = out);
    }
    return m;
  };
  /** The strongest and the weakest few of the last reading at 00:00 UTC, at every bar until the next one. */
  const topBottom = (p: Params): Map<MarketSymbol, Sides & { rank: Float64Array }> => {
    const days = num(p, 'hours') / 24, count = num(p, 'count');
    const readings: { readonly at: number; readonly ranked: ReadonlySet<MarketSymbol>; readonly long: readonly MarketSymbol[]; readonly short: readonly MarketSymbol[] }[] = [];
    for (const at of [...new Set(list.flatMap((s) => [...closesOf(s).keys()]))].sort((a, b) => a - b)) {
      const order = strongest(list.filter((s) => picked(s, at)).map((s) => [s, closesOf(s)] as const), at, days, p.measure === 'steady');
      if (order.length < least) continue;
      const top = order.slice(0, count), bottom = order.slice(-count).reverse();
      readings.push({ at, ranked: new Set(order), ...(p.mode === 'against' ? { long: bottom, short: top } : { long: top, short: bottom }) });
    }
    return new Map(list.map((symbol) => {
      const { end, length: n } = barsOf(symbol, spec.timeframe), long = new Uint8Array(n), short = new Uint8Array(n), rank = new Float64Array(n);
      let k = -1, ready = n;
      for (let i = 0; i < n; i++) {
        while (k + 1 < readings.length && readings[k + 1]!.at <= end[i]!) k++;
        const r = readings[k];
        if (!r) continue;
        if (ready === n && r.ranked.has(symbol)) ready = i;
        // The first of each side goes before the second of each side.
        const up = r.long.indexOf(symbol), down = r.short.indexOf(symbol);
        if (up >= 0) { long[i] = 1; rank[i] = count - up; } else if (down >= 0) { short[i] = 1; rank[i] = count - down; }
      }
      return [symbol, { long, short, rank, ready }];
    }));
  };

  const compared: Partial<Record<BlockName, (p: Params) => ReturnType<typeof across>>> = { leader: (p) => across('leader', p), vs_basket: (p) => across('vs_basket', p), top_bottom: topBottom };
  const acrossCache = new Map<string, ReturnType<typeof across>>();
  const raw = new Map<string, Sides>();
  const written = (condition: Condition, symbol: MarketSymbol): Sides & { rank?: Float64Array } => {
    const own = barsOf(symbol, spec.timeframe);
    const { block, params } = condition;
    const kind = blockDef(block).kind;
    const id = `${block} ${JSON.stringify(params)}`;
    const compare = compared[block];
    if (compare) {
      let all = acrossCache.get(id);
      if (!all) acrossCache.set(id, all = compare(params));
      const mine = all.get(symbol)!;
      return { ...windowed(mine, kind, condition.within ?? 0, Int32Array.from(own.t, (_, i) => i), own.end, own.end, TIMEFRAMES[spec.timeframe]), rank: mine.rank };
    }
    const from = condition.symbol ?? symbol, tf = condition.timeframe ?? spec.timeframe;
    const bars = barsOf(from, tf);
    const key = `${from} ${tf} ${id}`;
    let sides = raw.get(key);
    if (!sides) {
      const d = data[from];
      const start = d?.ownFundingFrom ?? Number.NEGATIVE_INFINITY;
      const f = d?.funding;
      const cut = f ? f.t.findIndex((t) => t >= start) : -1;
      raw.set(key, sides = evaluate(block, params, {
        bars, barHours: barHours(tf), volume: d?.volume?.[tf],
        funding: f && cut >= 0 ? { t: f.t.subarray(cut), rate: f.rate.subarray(cut) } : undefined,
      }));
    }
    return windowed(sides, kind, condition.within ?? 0, Int32Array.from(own.end, (e) => lastAtOrBefore(bars.end, e)), own.end, bars.end, TIMEFRAMES[tf]);
  };
  /** A condition as the card's bars of one market see it. */
  const read = (condition: Condition, symbol: MarketSymbol): ReturnType<typeof written> => {
    const s = written(condition, symbol);
    return condition.flip ? { ...s, long: s.short, short: s.long } : s;
  };

  return list.map((symbol) => {
    const bars = barsOf(symbol, spec.timeframe);
    const n = bars.length;
    const setups = spec.entry.map((setup) => setup.map((c) => read(c, symbol)));
    const exits = (spec.exit.when ?? []).map((c) => ({ is: c.is, sides: read(c, symbol) }));
    const stopAtr = spec.exit.stop && 'atr' in spec.exit.stop ? atr(bars.h, bars.l, bars.c, STOP_ATR_BARS) : null;
    let ready = stopAtr ? STOP_ATR_BARS - 1 : 0;
    for (const s of [...setups.flat(), ...exits.map((e) => e.sides)]) ready = Math.max(ready, s.ready);
    ready = Math.min(ready, n);
    const entry = new Int8Array(n), rank = new Float64Array(n), exitLong = new Uint8Array(n), exitShort = new Uint8Array(n);
    const held = setups.map((s) => s.map(() => 0));
    const wantLong = spec.direction !== 'short', wantShort = spec.direction !== 'long';
    for (let i = ready; i < n; i++) {
      setups.forEach((conditions, k) => {
        let long = wantLong, short = wantShort, strength = 0;
        conditions.forEach((c, m) => {
          if ((wantLong && c.long[i]) || (wantShort && c.short[i])) held[k]![m]!++;
          long &&= c.long[i] === 1;
          short &&= c.short[i] === 1;
          if (c.rank) strength = Math.max(strength, c.rank[i]!);
        });
        // The first setup of the card that fires decides.
        if (entry[i] === 0 && long !== short && picked(symbol, bars.end[i]!)) { entry[i] = long ? 1 : -1; rank[i] = strength; }
      });
      for (const { is, sides } of exits) {
        if (is === 'gone' ? !sides.long[i] : is === 'holds' ? sides.long[i] : sides.short[i]) exitLong[i] = 1;
        if (is === 'gone' ? !sides.short[i] : is === 'holds' ? sides.short[i] : sides.long[i]) exitShort[i] = 1;
      }
    }
    return { symbol, bars, entry, rank, exitLong, exitShort, atr: stopAtr, ready, held };
  });
}
