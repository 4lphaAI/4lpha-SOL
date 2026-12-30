// What a running simulation asks of the recorded prices when a bar closes: the signals of that bar, the funding that was
// settled, and whether everything the card reads has arrived. Runs in the runner's own worker thread.
import {
  candidates, computeSignals, DAY, HOUR, hoursMode, isMarket, MARKETS, marketsOf, QUARTER, scan, signalAt, TIMEFRAMES,
  type BarSignal, type Condition, type Histories, type History, type MarketSymbol, type Spec, type Timeframe,
} from '../../packages/strategy-engine/index.ts';
import { blockDef } from '../../packages/strategy-engine/blocks.ts';

export interface LiveRead {
  /** Every close after this one, up to `until`. */
  readonly after: number;
  readonly until: number;
  /** All that the card reads is known up to here. A close after it cannot be decided yet. */
  readonly reach: number;
  /** The same, without waiting for the last hour of funding: Phoenix has no row for some hours. */
  readonly loose: number;
  /** `reach` if the markets that have stopped were not read at all: where this is further, nothing but one of them is missing. */
  readonly without: number;
  /** In order of time. A bar without enough history before it gives none. */
  readonly signals: readonly BarSignal[];
  /** The last bar of the card that closed, whether or not it said anything. */
  readonly closed: number | null;
  /** Settled funding of the card's markets at each full hour. */
  readonly rates: Partial<Record<MarketSymbol, readonly (readonly [hour: number, rate: number])[]>>;
}

export { cardKey, ownRules, recordKey } from '../../packages/strategy-engine/index.ts';

const barHours = (tf: Timeframe) => TIMEFRAMES[tf] / HOUR;
/** Prices from long ago change nothing in a signal of today, and reading them takes most of the time. */
export function recent(spec: Spec, data: Histories, until: number): Histories {
  const need = [...spec.entry.flat(), ...(spec.exit.when ?? [])].map((c: Condition) => {
    const tf = c.timeframe ?? spec.timeframe;
    return blockDef(c.block).needs(c.params, barHours(tf)) * TIMEFRAMES[tf];
  });
  // Ten times what the longest rule needs: by then an exponential average has forgotten where it began. Closed hours of
  // stocks and gold are inside the four months.
  const from = until - Math.max(120 * DAY, 10 * Math.max(...need));
  const out: Partial<Record<MarketSymbol, History>> = {};
  for (const symbol of marketsOf(spec)) {
    const d = data[symbol];
    if (!d) continue;
    const { fine, coarse, ...rest } = d, i = fine ? fine.t.findIndex((t) => t >= from) : -1;
    if (!fine || i <= 0) { out[symbol] = d; continue; }
    const cut = { t: fine.t.subarray(i), o: fine.o.subarray(i), h: fine.h.subarray(i), l: fine.l.subarray(i), c: fine.c.subarray(i) };
    out[symbol] = { ...rest, fine: cut };
  }
  return out;
}

/** Markets that were asked for and had nothing new, although others did: `prices` on Phoenix, `volume` on the other venue. */
export interface Quiet { readonly prices: readonly MarketSymbol[]; readonly volume: readonly MarketSymbol[] }
export const NOBODY_QUIET: Quiet = { prices: [], volume: [] };
const SILENT_MS = 3 * HOUR;
/**
 * Of the markets that answered with nothing (`asked`: when), those whose last row is hours older than the newest of the others.
 * One that nobody has asked since that newest row, after a break or at a new close, is not among them: it may be back.
 */
export function quietOf(asked: ReadonlyMap<MarketSymbol, number>, until: (symbol: MarketSymbol) => number | undefined, all: readonly MarketSymbol[]): MarketSymbol[] {
  const newest = Math.max(...all.map((s) => until(s) ?? 0));
  return all.filter((s) => { const last = until(s) ?? 0; return (asked.get(s) ?? 0) >= newest && newest - last >= SILENT_MS; });
}
const conditionsOf = (spec: Spec): readonly Condition[] => [...spec.entry.flat(), ...(spec.exit.when ?? [])];
/**
 * Markets of the card that nobody waits for: Phoenix may halt one or take it off, and a card on thirty coins cannot stand
 * still for it. One that a rule names is always waited for, and so are all of a list in which the card looks for the strongest
 * one or the middle: without one of them the rule would say something else. A ranking of many goes on without it.
 */
export function silentIn(spec: Spec, data: Histories, quiet: Quiet = NOBODY_QUIET): ReadonlySet<MarketSymbol> {
  const conditions = conditionsOf(spec), traded = candidates(spec);
  if (spec.universe.kind === 'list' && conditions.some((c) => blockDef(c.block).across && c.block !== 'top_bottom')) return new Set();
  const out = traded.filter((s) => (quiet.prices.includes(s) || !data[s]?.fine?.t.length) && !conditions.some((c) => c.symbol === s));
  return new Set(out.length === traded.length ? [] : out);
}
/** Markets without any prices that the card cannot do without. A scan takes the coins there are. */
export function missingIn(spec: Spec, has: (symbol: MarketSymbol) => boolean): readonly MarketSymbol[] {
  const all = marketsOf(spec), missing = all.filter((s) => !has(s));
  return missing.length === all.length ? missing : missing.filter((s) => spec.universe.kind === 'list' || conditionsOf(spec).some((c) => c.symbol === s));
}

/** Up to when each series that the card reads is known; the shortest one counts. `lag`: how late funding may be. */
export function reachOf(spec: Spec, data: Histories, until: number, lag = 0, quiet: Quiet = NOBODY_QUIET, withoutQuiet = false): number {
  let reach = until;
  const last = (t: Float64Array | undefined) => t?.at(-1) ?? 0;
  const left = (s: MarketSymbol | undefined) => withoutQuiet && s !== undefined && quiet.prices.includes(s);
  const conditions = conditionsOf(spec).filter((c) => !left(c.symbol)), silent = withoutQuiet ? new Set(quiet.prices) : silentIn(spec, data, quiet), read = marketsOf(spec).filter((s) => !silent.has(s));
  const loud = read.filter((s) => !quiet.volume.includes(s)), withVolume = loud.length ? loud : read;
  for (const symbol of read) reach = Math.min(reach, data[symbol]?.fine ? last(data[symbol].fine.t) + QUARTER : 0);
  /** Good until the next bar of `size` closes. */
  const known = (t: Float64Array | undefined, size: number) => { reach = Math.min(reach, last(t) + 2 * size - QUARTER); };
  for (const c of conditions) {
    const tf = c.timeframe ?? spec.timeframe, symbols = c.symbol ? [c.symbol] : read;
    if (c.block === 'volume_spike') for (const s of c.symbol ? symbols : withVolume) known(data[s]?.volume?.[tf]?.t, TIMEFRAMES[tf]);
    if (c.block === 'funding') for (const s of symbols) reach = Math.min(reach, last(data[s]?.funding?.t) + HOUR - QUARTER + lag);
  }
  const u = spec.universe;
  if (u.kind === 'scan') {
    // Ranked once a day on the day before.
    if (u.rankBy === 'volume' || u.minVolumeUsd !== undefined) for (const s of withVolume) known(data[s]?.volume?.['1d']?.t, DAY);
    if (u.rankBy === 'funding') for (const s of read) reach = Math.min(reach, last(data[s]?.funding?.t) + HOUR - QUARTER + lag);
  }
  return reach;
}

export function liveRead(spec: Spec, after: number, until: number, data: Histories, quiet: Quiet = NOBODY_QUIET): LiveRead {
  const reach = reachOf(spec, data, until, 0, quiet), loose = reachOf(spec, data, until, 2 * HOUR, quiet), without = reachOf(spec, data, until, 2 * HOUR, quiet, true), trimmed = recent(spec, data, until);
  const signals: BarSignal[] = [];
  let closed: number | null = null;
  const u = spec.universe;
  // A scan looks at every day of the data, and needs only the days since `after`.
  for (const s of computeSignals(spec, trimmed, u.kind === 'scan' ? scan(spec, trimmed) : null)) {
    for (let i = s.bars.length - 1; i >= 0 && s.bars.end[i]! > after; i--) {
      if (s.bars.end[i]! > until) continue;
      closed = Math.max(closed ?? 0, s.bars.end[i]!);
      const x = signalAt(s, i);
      if (x) signals.push(x);
    }
  }
  signals.sort((a, b) => a.end - b.end);
  const rates: { -readonly [K in keyof LiveRead['rates']]: LiveRead['rates'][K] } = {};
  for (const symbol of marketsOf(spec)) {
    const f = data[symbol]?.funding, rows: [number, number][] = [];
    if (f) for (let i = f.t.length - 1; i >= 0 && f.t[i]! > after; i--) rows.unshift([f.t[i]!, f.rate[i]!]);
    rates[symbol] = rows;
  }
  return { after, until, reach, loose, without, signals, closed, rates };
}

/** Whether a bar of the card can close at `at`. Bars of stocks and gold end where their market closes, so any quarter hour can. */
export function mayClose(spec: Spec, at: number): boolean {
  if (at % TIMEFRAMES[spec.timeframe] === 0) return true;
  return hoursMode(spec) === 'open' && marketsOf(spec).some((s) => isMarket(s) && MARKETS[s].kind !== 'crypto');
}
