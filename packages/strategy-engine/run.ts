// One run of a card, carried from moment to moment: the rules that decide when money moves. The backtest walks it over
// recorded bars; a simulation walks the same rules over live prices, and over recorded bars again for the time it was
// away. The state is plain data and survives JSON, so a run can be put away and picked up.
import { close, equityAt, gainAt, liquidate, marginInUse, newAccount, open, settleFunding, type Account, type ExitReason, type Position, type PriceOf, type Side, type Trade } from './account.ts';
import { DAY, HOUR, isOpen, QUARTER } from './calendar.ts';
import { CLOSED_HOURS_COST, MARKETS, MIN_USDC, TAKER_BPS, type MarketSymbol } from './markets.ts';
import type { MarketSignals } from './signals.ts';
import { DEFAULT_PAUSE_HOURS, hoursMode, leverageOf, type Exit, type Spec } from './spec.ts';

/** `late`: only in a simulation, a signal that was read too long after its bar closed. */
export type SkipReason = 'position_open' | 'closing' | 'slots' | 'side_slots' | 'day_limit' | 'daily_loss' | 'loss_pause' | 'cooldown' | 'just_closed' | 'too_small' | 'market_closed' | 'no_price' | 'late';
/** An entry signal that did not become a trade. A signal that stays on for bars in a row, refused for one reason, is one row. */
export interface SkippedSignal {
  readonly symbol: MarketSymbol;
  readonly side: 'long' | 'short';
  readonly reason: SkipReason;
  readonly from: number;
  readonly to: number;
  readonly bars: number;
}
type OpenRow = { -readonly [K in keyof SkippedSignal]: SkippedSignal[K] };

/** What a card says about one market when one of its bars closes. */
export interface BarSignal {
  readonly symbol: MarketSymbol;
  /** When the bar closed, and when the one before it did. */
  readonly end: number;
  readonly prev: number | null;
  readonly entry: Side | 0;
  readonly rank: number;
  readonly exitLong: boolean;
  readonly exitShort: boolean;
  readonly atr: number | null;
}
/** Bar `i` of a market as a signal, or null before the market has enough history. */
export const signalAt = (s: MarketSignals, i: number): BarSignal | null => (i < 0 || i < s.ready || i >= s.bars.length ? null : {
  symbol: s.symbol, end: s.bars.end[i]!, prev: s.bars.end[i - 1] ?? null, entry: s.entry[i]! as Side | 0, rank: s.rank[i]!,
  exitLong: s.exitLong[i] === 1, exitShort: s.exitShort[i] === 1, atr: s.atr ? s.atr[i]! : null,
});

export interface MarketState {
  /** The last price seen; null before the first. */
  mark: number | null;
  lastExit: number | null;
  /** Closed by a signal or by time at `at`: a new entry at the same moment has to respect it. */
  left: { readonly at: number; readonly side: Side } | null;
  /** The row of signals not taken that the next bar may continue. */
  refused: { end: number; readonly id: number; readonly row: OpenRow } | null;
  missingFunding: number;
}
/** `stopped`: by its owner, in files from before that meant deleting it. `unvisited`: nobody looked at it for a long time. */
export type Ended = { readonly reason: 'drawdown_stop' | 'out_of_funds' | 'stopped' | 'unvisited'; readonly at: number };
export interface RunState {
  readonly account: Account;
  readonly markets: Partial<Record<MarketSymbol, MarketState>>;
  peak: number;
  /** Largest drop from the peak, as a share. */
  worstDrop: number;
  /** The same two since a later moment, for those who see the account only from there on. */
  since?: { peak: number; worstDrop: number };
  /** What the card's drawdown limit counts from, where that is not the peak: the limit was changed on the way. */
  limitPeak?: number;
  day: number | null;
  dayStart: number;
  entriesToday: number;
  dayPaused: boolean;
  losses: number;
  pausedUntil: number | null;
  /** Rows of signals not taken so far; the number of a row is its id. */
  skips: number;
  /** Hours whose funding was not known when they were due. `openedAt` tells whose they are. */
  owed: { readonly symbol: MarketSymbol; readonly side: Side; readonly value: number; readonly openedAt: number; readonly hour: number; /** When it was put down, by the clock of whoever runs this. */ since?: number }[];
  /** The last hour that was settled or put down as owed. */
  fundedTo: number | null;
  /** Funding that came in after its position was closed. */
  lateFunding: number;
  ended: Ended | null;
}
export const newRun = (cash: number): RunState => ({
  account: newAccount(cash), markets: {}, peak: cash, worstDrop: 0, day: null, dayStart: cash, entriesToday: 0, dayPaused: false, losses: 0, pausedUntil: null, skips: 0, owed: [], fundedTo: null, lateFunding: 0, ended: null,
});

/** Rules that a card had before, as long as a position was opened with them. */
export interface OlderRules { readonly version: number; readonly spec: Spec }
/**
 * Other rules for an account that goes on. What is open stays with the rules it was opened with (`was`), whoever runs it
 * keeps those; pauses and rows of signals not taken belonged to the old rules.
 */
export function changeRules(state: RunState, was: OlderRules, now: Spec, equity: number): void {
  for (const p of state.account.positions) p.rules ??= was.version;
  for (const m of Object.values(state.markets)) m.refused = null;
  Object.assign(state, { losses: 0, pausedUntil: null, dayPaused: false });
  if (now.limits.drawdownStopPct !== was.spec.limits.drawdownStopPct) state.limitPeak = equity;
}
/** What an order at the market gets. `closed`: the outside market is closed, so the book is Phoenix's own. */
export interface Desk {
  fill(symbol: MarketSymbol, side: Side, size: number, price: number, closed: boolean): { readonly price: number; readonly slippage: number };
  /** Basis points an order of this value would lose, to leave room for it. */
  cost(symbol: MarketSymbol, usd: number, closed: boolean): number;
}
/** What a market order of a size in USD costs against the mark, in basis points: measured points, smallest first. */
export type CostCurve = readonly (readonly [usd: number, bps: number])[];
export type Costs = Partial<Readonly<Record<MarketSymbol, CostCurve>>>;
export function costBps(curve: CostCurve, usd: number): number {
  const first = curve[0];
  if (!first) throw new Error('empty cost curve');
  if (usd <= first[0] || curve.length === 1) return first[1];
  let i = 1;
  while (i < curve.length - 1 && usd > curve[i]![0]) i++;
  const [x0, y0] = curve[i - 1]!, [x1, y1] = curve[i]!;
  return Math.max(first[1], y0 + ((y1 - y0) * (usd - x0)) / (x1 - x0));
}
/** Orders filled at the price given, moved against them by the recorded cost. */
export function recordedDesk(costs: Costs): Desk {
  const curveOf = (symbol: MarketSymbol): CostCurve => {
    const curve = costs[symbol];
    if (!curve?.length) throw new Error(`no recorded cost for ${symbol}`);
    return curve;
  };
  const cost = (symbol: MarketSymbol, usd: number, closed: boolean) => costBps(curveOf(symbol), usd) * (closed ? CLOSED_HOURS_COST : 1);
  return {
    cost,
    fill(symbol, side, size, price, closed) {
      const share = cost(symbol, size * price, closed) / 10_000;
      return { price: price * (1 + side * share), slippage: size * price * share };
    },
  };
}

/** What is open in a market without a price for this long closes at the last one there was (operator, 2026-12-30). */
export const HALT_SETTLES_MS = DAY;

/** One market over one step; null where there is no candle. */
export interface StepBar { readonly o: number; readonly h: number; readonly l: number; readonly c: number }
export interface Step {
  readonly at: number;
  readonly end: number;
  readonly signals: readonly BarSignal[];
  bar(symbol: MarketSymbol): StepBar | null;
  /** The settled funding rate of the hour that begins at `at`. */
  rate(symbol: MarketSymbol): number | undefined;
  /** Every signal to enter is refused: the time to act on it was missed. */
  readonly late?: boolean;
  /** Only what happens inside: no close is decided at its beginning. */
  readonly inside?: boolean;
  /** What older rules say about the positions that were opened with them. */
  readonly closing?: readonly Closing[];
  /** Live only: whether nothing could be sold there. What should have closed then closes at the first price after it. */
  halted?(symbol: MarketSymbol): boolean;
}
export interface Closing { readonly version: number; readonly signal: BarSignal }
export interface Moment {
  /** The close the decision belongs to. */
  readonly at: number;
  /** When it is really taken. */
  readonly now: number;
  readonly signals: readonly BarSignal[];
  readonly late: boolean;
  readonly closing?: readonly Closing[];
  mark(symbol: MarketSymbol): number;
  rate(symbol: MarketSymbol): number | undefined;
  /** The market has stopped, as in a step. Its mark is the last price there was. */
  halted?(symbol: MarketSymbol): boolean;
}

/** Raises the stop: profit locks and the trailing stop follow the best price and never move back. */
function raiseStop(p: Position, { locks, trail }: Exit, unit: number): void {
  const best = (p.side * (p.best - p.entry)) / p.entry;
  const percent = (best / unit) * 100 + 1e-9;
  const raise = (price: number, kind: 'lock' | 'trail') => {
    if (p.stop === null || p.side * (price - p.stop) > 0) { p.stop = price; p.stopKind = kind; }
  };
  const lock = locks?.findLast((l) => percent >= l.at);
  if (lock) raise(p.entry * (1 + (p.side * best * lock.keep) / 100), 'lock');
  if (trail && percent >= (trail.after ?? 0)) raise(p.best * (1 - (p.side * trail.pct * unit) / 100), 'trail');
}

export interface Walk {
  /** A stretch of recorded prices: what happens at its beginning, then inside it. */
  step(step: Step): void;
  /** A close of the card's bars, with live prices. */
  decide(moment: Moment): void;
  /** A look at live prices between two closes. */
  tick(now: number, mark: (symbol: MarketSymbol) => number, halted?: (symbol: MarketSymbol) => boolean): void;
  /** Pays the hours that were owed and are known now. */
  settle(rate: (symbol: MarketSymbol, hour: number) => number | undefined): void;
  /** Closes what is open in a market that stopped at `since`, at the last price there was. */
  abandon(symbol: MarketSymbol, now: number, since: number): void;
  /** Ends the run: whatever is open closes at the market. */
  stop(now: number, mark: (symbol: MarketSymbol) => number): void;
  equity(): number;
}

/**
 * The rules of a card at work on `state`, which they change. `markets` is the card's order, which breaks ties.
 * `onSkip` hears of every signal not taken, again when a later bar continues the row. `older`: the rules that open
 * positions were opened with, where the card has others by now.
 */
export function walk(spec: Spec, state: RunState, markets: readonly MarketSymbol[], desk: Desk, onSkip: (id: number, row: SkippedSignal) => void = () => undefined, older: readonly OlderRules[] = []): Walk {
  const mode = hoursMode(spec), leverage = leverageOf(spec.sizing), { exit, limits, sizing } = spec, { account: a } = state;
  /** One percent of the card's unit as a share of price. */
  const unitOf = (s: Spec) => (s.exit.unit === 'margin' ? 1 / leverageOf(s.sizing) : 1), unit = unitOf(spec);
  /** How a position closes: by the rules it was opened with. */
  const waysOf = (p: Position): { exit: Exit; unit: number } => {
    if (p.rules === undefined) return { exit, unit };
    const own = older.find((x) => x.version === p.rules);
    if (!own) throw new Error(`the rules of version ${p.rules} are not here`);
    return { exit: own.spec.exit, unit: unitOf(own.spec) };
  };
  /** The account stood at `low`, or it reached `equity`. */
  const sink = (low: number) => { for (const x of [state, state.since]) if (x) x.worstDrop = Math.max(x.worstDrop, (x.peak - low) / x.peak); };
  const rise = (equity: number) => { for (const x of [state, state.since]) if (x) x.peak = Math.max(x.peak, equity); if (state.limitPeak !== undefined) state.limitPeak = Math.max(state.limitPeak, equity); };
  const order = new Map(markets.map((s, i) => [s, i]));
  const of = (symbol: MarketSymbol): MarketState => (state.markets[symbol] ??= { mark: null, lastExit: null, left: null, refused: null, missingFunding: 0 });
  const kind = (symbol: MarketSymbol) => MARKETS[symbol].kind;
  const markOf = (symbol: MarketSymbol): number => of(symbol).mark ?? Number.NaN;
  const byMark: PriceOf = (p) => markOf(p.symbol);

  const settled = (trade: Trade, at: number) => {
    of(trade.symbol).lastExit = at;
    if (trade.pnl > 0) state.losses = 0;
    else if (limits.pauseAfterLosses !== undefined && at >= (state.pausedUntil ?? Number.NEGATIVE_INFINITY) && ++state.losses >= limits.pauseAfterLosses) {
      state.pausedUntil = at + (limits.pauseHours ?? DEFAULT_PAUSE_HOURS) * HOUR;
      state.losses = 0;
    }
  };
  const owe = (p: Position, hour: number) => { state.owed.push({ symbol: p.symbol, side: p.side, value: p.size * markOf(p.symbol), openedAt: p.openedAt, hour }); of(p.symbol).missingFunding++; };
  const leave = (p: Position, price: number, at: number, reason: ExitReason, closed: boolean, filledAt?: number) => {
    // Closed after an hour that has not been settled yet: it was open when that hour struck. The backtest settles first.
    if (state.fundedTo !== null) for (let hour = state.fundedTo + HOUR; hour < at; hour += HOUR) if (hour > p.openedAt) owe(p, hour);
    const f = desk.fill(p.symbol, -p.side as Side, p.size, price, closed);
    settled(close(a, p, f.price, at, reason, f.slippage, filledAt), at);
  };
  const leaveNow: typeof leave = (p, price, at, reason, closed, filledAt) => {
    leave(p, price, at, reason, closed, filledAt);
    of(p.symbol).left = { at, side: p.side };
  };
  const skip = (s: BarSignal, side: Side, at: number, reason: SkipReason) => {
    // A signal for the side that is open already was not missed (section 22.5).
    if (a.positions.some((p) => p.symbol === s.symbol && p.side === side)) return;
    const name = side > 0 ? 'long' as const : 'short' as const, m = of(s.symbol), last = m.refused;
    if (last && last.end === s.prev && last.row.side === name && last.row.reason === reason) {
      last.end = s.end; last.row.to = at; last.row.bars++;
      return onSkip(last.id, last.row);
    }
    const row: OpenRow = { symbol: s.symbol, side: name, reason, from: at, to: at, bars: 1 }, id = state.skips++;
    m.refused = { end: s.end, id, row };
    onSkip(id, row);
  };

  const enter = (s: BarSignal, side: Side, price: number, at: number, closed: boolean, priceOf: PriceOf, filledAt?: number) => {
    const refuse = (reason: SkipReason) => skip(s, side, at, reason), { symbol } = s, m = of(symbol);
    if (a.positions.some((p) => p.symbol === symbol)) return refuse('position_open');
    // Opening what the card's own signal closes on this very bar would only pay the costs, bar after bar.
    if (side > 0 ? s.exitLong : s.exitShort) return refuse('closing');
    if (a.positions.length >= limits.maxPositions) return refuse('slots');
    if (limits.maxSameSide !== undefined && a.positions.filter((p) => p.side === side).length >= limits.maxSameSide) return refuse('side_slots');
    if (limits.maxEntriesPerDay !== undefined && state.entriesToday >= limits.maxEntriesPerDay) return refuse('day_limit');
    if (state.dayPaused) return refuse('daily_loss');
    if (state.pausedUntil !== null && at < state.pausedUntil) return refuse('loss_pause');
    // Live only: a stop hit after the bar closed and before its signal was read.
    if (m.lastExit !== null && m.lastExit > at) return refuse('just_closed');
    if (m.lastExit !== null && at < m.lastExit + (limits.cooldownHours ?? 0) * HOUR) return refuse('cooldown');
    // Closed by a signal or by time at this moment: the same side waits for the next bar, the other side may turn it around.
    if (m.left?.at === at && m.left.side === side) return refuse('just_closed');
    if (Number.isNaN(price)) return refuse('no_price');
    const equity = equityAt(a, priceOf);
    const stopShare = !exit.stop ? null : 'pct' in exit.stop ? (exit.stop.pct * unit) / 100 : (exit.stop.atr * s.atr!) / price;
    let margin: number;
    if ('riskPct' in sizing) margin = Math.min((equity * sizing.riskPct) / 100 / stopShare!, (equity * leverage * 0.95) / limits.maxPositions) / leverage;
    else margin = 'marginPct' in sizing ? (equity * sizing.marginPct) / 100 : sizing.marginUsd;
    // Room for the fee and the slippage of the entry, so the account never owes for opening a position.
    const cost = (TAKER_BPS + desk.cost(symbol, margin * leverage, closed)) / 10_000;
    margin = Math.min(margin, (equity - marginInUse(a)) / (1 + leverage * cost));
    if (!(margin >= MIN_USDC)) return refuse('too_small');
    const f = desk.fill(symbol, side, (margin * leverage) / price, price, closed);
    const size = (margin * leverage) / f.price;
    state.entriesToday++;
    const position = open(a, {
      symbol, side, size, entry: f.price, margin, openedAt: at, ...(filledAt === undefined ? {} : { filledAt }),
      stop: stopShare === null ? null : f.price * (1 - side * stopShare),
      target: exit.takeProfit === undefined ? null : f.price * (1 + (side * exit.takeProfit * unit) / 100),
      slippage: side * size * (f.price - price),
    });
    // A trailing stop without `after` guards from the first moment.
    raiseStop(position, exit, unit);
  };

  /** The day in UTC, and the pause of a day that has lost its limit. */
  const today = (at: number, equity: number) => {
    const day = Math.floor(at / DAY);
    if (state.day === null || day > state.day) { state.day = day; state.dayStart = equity; state.entriesToday = 0; state.dayPaused = false; }
    if (limits.dailyLossPct !== undefined && equity <= state.dayStart * (1 - limits.dailyLossPct / 100)) state.dayPaused = true;
  };
  const fund = (hour: number, rate: (symbol: MarketSymbol) => number | undefined) => {
    for (const p of a.positions) {
      const r = rate(p.symbol);
      if (r === undefined) owe(p, hour); else settleFunding(a, p, markOf(p.symbol), r);
    }
    state.fundedTo = hour;
  };
  const wantedOf = (signals: readonly BarSignal[]) => signals.flatMap((s) => (s.entry ? [{ s, side: s.entry }] : [])).sort((x, y) => y.s.rank - x.s.rank || order.get(x.s.symbol)! - order.get(y.s.symbol)!);
  const drawnDown = (equity: number) => { const top = state.limitPeak ?? state.peak; return limits.drawdownStopPct !== undefined && (top - equity) / top >= limits.drawdownStopPct / 100; };
  /** What the rules of a position say about its market at this close. */
  const signalFor = (p: Position, signals: readonly BarSignal[], closing: readonly Closing[] = []): BarSignal | undefined => (p.rules === undefined ? signals.find((s) => s.symbol === p.symbol) : closing.find((x) => x.version === p.rules && x.signal.symbol === p.symbol)?.signal);
  /** Why the card itself closes a position at a close of its bars. */
  const reasonToLeave = (p: Position, s: BarSignal | undefined, at: number): ExitReason | null => {
    const mark = markOf(p.symbol), { exit } = waysOf(p);
    if (s && (p.side > 0 ? s.exitLong : s.exitShort)) return 'signal';
    if (exit.maxHoldHours !== undefined && at - p.openedAt >= exit.maxHoldHours * HOUR) return 'max_hold';
    return exit.closeIfFlatHours !== undefined && at - p.openedAt >= exit.closeIfFlatHours * HOUR && gainAt(p, mark) - p.fees - (p.size * mark * TAKER_BPS) / 10_000 <= 0 ? 'not_in_profit' : null;
  };
  /** The best price so far moves the stop. */
  const follow = (p: Position, price: number) => {
    p.best = p.side > 0 ? Math.max(p.best, price) : Math.min(p.best, price);
    const ways = waysOf(p);
    raiseStop(p, ways.exit, ways.unit);
  };
  /** What the account has lost, with or without an open position: the end of the run by its limits. */
  const judge = (at: number, closed: (symbol: MarketSymbol) => boolean) => {
    const equity = equityAt(a, byMark);
    sink(equity);
    if (drawnDown(equity)) {
      for (const p of [...a.positions]) leave(p, markOf(p.symbol), at, 'drawdown_stop', closed(p.symbol));
      state.ended = { reason: 'drawdown_stop', at };
      return;
    }
    rise(equity);
    outOfFunds(equity, at, closed);
  };
  const outOfFunds = (equity: number, at: number, closed: (symbol: MarketSymbol) => boolean) => {
    if (equity >= MIN_USDC) return;
    for (const p of [...a.positions]) leave(p, markOf(p.symbol), at, 'out_of_funds', closed(p.symbol));
    state.ended = { reason: 'out_of_funds', at };
  };

  return {
    equity: () => equityAt(a, byMark),

    step({ at, end, signals, bar, rate, late = false, inside = false, closing, halted }) {
      if (state.ended) return;
      state.fundedTo ??= Math.floor((at - 1) / HOUR) * HOUR;
      const bars = new Map<MarketSymbol, StepBar | null>();
      const barOf = (symbol: MarketSymbol) => { let b = bars.get(symbol); if (b === undefined) bars.set(symbol, b = bar(symbol)); return b; };
      let equity = equityAt(a, byMark);
      today(at, equity);
      if (at % HOUR === 0 && !inside) fund(at, rate);
      const reopens = (symbol: MarketSymbol) => kind(symbol) !== 'crypto' && isOpen(kind(symbol), at) && !isOpen(kind(symbol), at - QUARTER);
      /** The price at this moment comes from Phoenix's own book, not from the outside market. */
      const closedNow = (symbol: MarketSymbol) => !isOpen(kind(symbol), at - QUARTER);
      const atOpen: PriceOf = (p) => barOf(p.symbol)?.o ?? markOf(p.symbol);
      for (const trade of liquidate(a, atOpen, at)) settled(trade, at);

      // Exits first: they free places and margin.
      const wanted = wantedOf(signals), stopRun = drawnDown(equity);
      const later: { p: Position; reason: ExitReason }[] = [];
      for (const p of [...a.positions]) {
        const waits = halted?.(p.symbol) === true && !barOf(p.symbol), ruled = p.due ?? (inside ? null : reasonToLeave(p, signalFor(p, signals, closing), at));
        if (waits && ruled) p.due = ruled;
        const reason = stopRun ? 'drawdown_stop' as const : waits ? null : ruled;
        if (!reason) continue;
        // The price jumps inside the first bar after a reopening, so its opening price is not one to trade at.
        if (reopens(p.symbol) && reason !== 'drawdown_stop') later.push({ p, reason });
        else leaveNow(p, atOpen(p), at, reason, closedNow(p.symbol));
      }
      if (stopRun) state.ended = { reason: 'drawdown_stop', at };

      if (!state.ended) {
        for (const { s, side } of wanted) {
          if (late) { skip(s, side, at, 'late'); continue; }
          if (reopens(s.symbol)) continue;
          if (mode === 'open' && closedNow(s.symbol)) { skip(s, side, at, 'market_closed'); continue; }
          enter(s, side, barOf(s.symbol)?.o ?? Number.NaN, at, closedNow(s.symbol), atOpen);
        }

        // Inside the bar: liquidation at the worst prices, then stops, then targets, then the best price.
        const extreme = (p: Position, worst: boolean): number => {
          const b = barOf(p.symbol);
          return b ? ((p.side > 0) === worst ? b.l : b.h) : markOf(p.symbol);
        };
        const reached = (p: Position): boolean => p.stop !== null && barOf(p.symbol) !== null && p.side * (extreme(p, true) - p.stop) <= 0;
        const stopFill = (p: Position): number => {
          if (reopens(p.symbol)) return extreme(p, true);
          const o = atOpen(p);
          return p.side * (o - p.stop!) < 0 ? o : p.stop!;
        };
        const worst: PriceOf = (p) => (reached(p) ? stopFill(p) : extreme(p, true));
        const low = equityAt(a, worst);
        for (const trade of liquidate(a, worst, end)) settled(trade, end);
        for (const p of [...a.positions]) {
          const closed = !isOpen(kind(p.symbol), at);
          if (reached(p)) leave(p, stopFill(p), end, p.stopKind, closed);
          else if (p.target !== null && p.side * (extreme(p, false) - p.target) >= 0) leave(p, p.target, end, 'target', closed);
          else follow(p, extreme(p, false));
        }
        for (const symbol of new Set([...markets, ...a.positions.map((p) => p.symbol)])) { const b = barOf(symbol); if (b) of(symbol).mark = b.c; }
        for (const { p, reason } of later) if (a.positions.includes(p)) leaveNow(p, markOf(p.symbol), end, reason, false);
        if (!late) for (const { s, side } of wanted) if (reopens(s.symbol)) enter(s, side, barOf(s.symbol)?.c ?? Number.NaN, end, false, byMark);
        equity = equityAt(a, byMark);
        sink(Math.min(low, equity));
        rise(equity);
        outOfFunds(equity, end, () => false);
      }
      sink(equityAt(a, byMark));
    },

    decide({ at, now, signals, late, mark, rate, closing, halted }) {
      if (state.ended) return;
      state.fundedTo ??= Math.floor((at - 1) / HOUR) * HOUR;
      for (const symbol of new Set([...a.positions.map((p) => p.symbol), ...signals.map((s) => s.symbol)])) of(symbol).mark = mark(symbol);
      today(at, equityAt(a, byMark));
      if (at % HOUR === 0) fund(at, rate);
      const closed = (symbol: MarketSymbol) => !isOpen(kind(symbol), now);
      for (const trade of liquidate(a, byMark, now)) settled(trade, now);
      for (const p of [...a.positions]) {
        const reason = p.due ?? reasonToLeave(p, signalFor(p, signals, closing), at);
        if (reason && halted?.(p.symbol)) p.due = reason;
        else if (reason) leaveNow(p, markOf(p.symbol), at, reason, closed(p.symbol), now);
      }
      judge(now, closed);
      if (state.ended) return;
      for (const { s, side } of wantedOf(signals)) {
        if (late) skip(s, side, at, 'late');
        else if (mode === 'open' && !isOpen(kind(s.symbol), at - QUARTER)) skip(s, side, at, 'market_closed');
        else enter(s, side, markOf(s.symbol), at, closed(s.symbol), byMark, now);
      }
    },

    tick(now, mark, halted) {
      if (state.ended) return;
      for (const p of a.positions) of(p.symbol).mark = mark(p.symbol);
      const equity = equityAt(a, byMark), closed = (symbol: MarketSymbol) => !isOpen(kind(symbol), now);
      today(now, equity);
      sink(equity);
      for (const trade of liquidate(a, byMark, now)) settled(trade, now);
      for (const p of [...a.positions]) {
        if (halted?.(p.symbol)) continue;
        const price = markOf(p.symbol);
        if (p.due) leave(p, price, now, p.due, closed(p.symbol));
        else if (p.stop !== null && p.side * (price - p.stop) <= 0) leave(p, price, now, p.stopKind, closed(p.symbol));
        else if (p.target !== null && p.side * (price - p.target) >= 0) leave(p, price, now, 'target', closed(p.symbol));
        else follow(p, price);
      }
      judge(now, closed);
    },

    settle(rate) {
      state.owed = state.owed.filter((x) => {
        const r = rate(x.symbol, x.hour);
        if (r === undefined) return true;
        const amount = -x.side * x.value * r, p = a.positions.find((q) => q.symbol === x.symbol && q.openedAt === x.openedAt);
        a.cash += amount;
        if (p) p.funding += amount; else state.lateFunding += amount;
        of(x.symbol).missingFunding--;
        return false;
      });
    },

    abandon(symbol, now, since) {
      if (state.ended) return;
      for (const p of a.positions.filter((x) => x.symbol === symbol)) {
        leave(p, markOf(symbol), now, 'halted', !isOpen(kind(symbol), now));
        // It settles no funding while it stands still, so none of those hours will come.
        const kept = state.owed.filter((x) => x.symbol !== symbol || x.openedAt !== p.openedAt || x.hour < since);
        of(symbol).missingFunding -= state.owed.length - kept.length;
        state.owed = kept;
      }
    },

    stop(now, mark) {
      if (state.ended) return;
      for (const p of a.positions) of(p.symbol).mark = mark(p.symbol);
      for (const p of [...a.positions]) leave(p, markOf(p.symbol), now, 'stopped', !isOpen(kind(p.symbol), now));
      sink(equityAt(a, byMark));
      state.ended = { reason: 'unvisited', at: now };
    },
  };
}
