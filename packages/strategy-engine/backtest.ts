// Walks a card over recorded prices (docs/specs/strategy-builder.md, sections 6 and 7). Signals come from closed bars of
// the card's timeframe; money moves on 15m bars, or on 1h bars where nothing finer exists, by the rules in run.ts. Same
// input, same result.
import { equityAt, gainAt, type Position, type Trade } from './account.ts';
import { HOUR, QUARTER } from './calendar.ts';
import { fineFrom, knownUntil, lastAtOrBefore } from './bars.ts';
import { START_EQUITY, type MarketSymbol } from './markets.ts';
import { newRun, recordedDesk, signalAt, walk, type BarSignal, type Costs, type SkippedSignal } from './run.ts';
import { candidates, computeSignals, scan, type Histories, type MarketSignals } from './signals.ts';
import type { Spec } from './spec.ts';

export interface BacktestOptions {
  readonly from: number;
  readonly to: number;
  readonly costs: Costs;
  readonly startEquity?: number;
}
export interface OpenAtEnd { readonly symbol: MarketSymbol; readonly side: 'long' | 'short'; readonly openedAt: number; readonly entry: number; readonly price: number; readonly gain: number }
export interface Backtest {
  /** The real period: from the first bar on which a market had enough history. Null when there is none. */
  readonly period: { readonly from: number; readonly to: number } | null;
  readonly startEquity: number;
  readonly endEquity: number;
  readonly returnPct: number;
  readonly maxDrawdownPct: number;
  readonly trades: readonly Trade[];
  readonly openAtEnd: readonly OpenAtEnd[];
  readonly winPct: number | null;
  readonly feesUsd: number;
  readonly slippageUsd: number;
  readonly fundingUsd: number;
  readonly liquidations: number;
  readonly quarters: readonly { readonly label: string; readonly returnPct: number }[];
  /** Equal parts of the same markets held at 1x over the same time, without costs. */
  readonly holdPct: number | null;
  readonly equity: readonly (readonly [time: number, usd: number])[];
  /** What the account would be worth at the times of `equity` with those markets held instead. Empty when `holdPct` is null. */
  readonly hold: readonly number[];
  /** In order of time. */
  readonly skipped: readonly SkippedSignal[];
  readonly ended: { readonly reason: 'drawdown_stop' | 'out_of_funds'; readonly at: number } | null;
  /** When each market could first give a signal; null when it never could. */
  readonly markets: readonly { readonly symbol: MarketSymbol; readonly readyAt: number | null; readonly missingFundingHours: number }[];
  /** Share of ready bars, in percent, on which each condition held. */
  readonly held: readonly (readonly number[])[];
  readonly hourlyClockUntil: number | null;
  readonly daysWithoutOpenInterest: number;
}

interface Clock { readonly t: Float64Array; readonly step: Float64Array; readonly hourlyUntil: number | null }
interface Track { readonly o: Float64Array; readonly h: Float64Array; readonly l: Float64Array; readonly c: Float64Array }

/** Steps of 15 minutes; an hour for which one market of the card has only a 1h bar is one step for all of them. */
function buildClock(symbols: readonly MarketSymbol[], data: Histories, quarterOnly: boolean, from: number, to: number): { clock: Clock; tracks: Map<MarketSymbol, Track> } {
  const t: number[] = [], step: number[] = [];
  let hourlyUntil: number | null = null;
  const hourlyOnly = quarterOnly ? [] : symbols.flatMap((s) => {
    const d = data[s];
    return d?.coarse?.t.length ? [{ first: d.coarse.t[0]!, until: Math.min(fineFrom(d), d.coarse.t.at(-1)! + HOUR) }] : [];
  });
  for (let at = from; at < to;) {
    const hourly = at % HOUR === 0 && at + HOUR <= to && hourlyOnly.some((s) => at >= s.first && at < s.until);
    t.push(at); step.push(hourly ? HOUR : QUARTER);
    at += hourly ? HOUR : QUARTER;
    if (hourly) hourlyUntil = at;
  }
  const clock = { t: Float64Array.from(t), step: Float64Array.from(step), hourlyUntil };
  const tracks = new Map<MarketSymbol, Track>();
  for (const s of symbols) {
    const blank = () => new Float64Array(t.length).fill(Number.NaN);
    const track = { o: blank(), h: blank(), l: blank(), c: blank() };
    const { fine, coarse } = data[s] ?? {};
    let f = 0, g = 0;
    for (let k = 0; k < t.length; k++) {
      const at = t[k]!, end = at + step[k]!;
      while (fine && f < fine.t.length && fine.t[f]! < at) f++;
      while (coarse && g < coarse.t.length && coarse.t[g]! < at) g++;
      let source = fine, i = f;
      if (!fine || f >= fine.t.length || fine.t[f]! !== at) { source = coarse; i = g; if (step[k] !== HOUR || !coarse || g >= coarse.t.length || coarse.t[g]! !== at) continue; }
      track.o[k] = source!.o[i]!; track.h[k] = source!.h[i]!; track.l[k] = source!.l[i]!; track.c[k] = source!.c[i]!;
      if (source !== fine) continue;
      for (let j = f + 1; j < fine!.t.length && fine!.t[j]! < end; j++) {
        track.h[k] = Math.max(track.h[k]!, fine!.h[j]!); track.l[k] = Math.min(track.l[k]!, fine!.l[j]!); track.c[k] = fine!.c[j]!;
      }
    }
    tracks.set(s, track);
  }
  return { clock, tracks };
}

const quarterOf = (ms: number): string => { const d = new Date(ms); return `${d.getUTCFullYear()} Q${Math.floor(d.getUTCMonth() / 3) + 1}`; };

export function runBacktest(spec: Spec, data: Histories, options: BacktestOptions): Backtest {
  const start = options.startEquity ?? START_EQUITY;
  const selection = scan(spec, data);
  const signals = computeSignals(spec, data, selection);
  const readyAt = (s: MarketSignals): number | null => s.bars.end[s.ready] ?? null;
  const known = Math.max(...signals.map((s) => knownUntil(data[s.symbol]!)), Number.NEGATIVE_INFINITY);
  const to = Math.floor(Math.min(options.to, known) / QUARTER) * QUARTER;
  const from = Math.ceil(Math.max(options.from, Math.min(...signals.map((s) => readyAt(s) ?? Number.POSITIVE_INFINITY))) / QUARTER) * QUARTER;
  const held = spec.entry.map((setup, k) => setup.map((_, m) => {
    let on = 0, all = 0;
    for (const s of signals) { on += s.held[k]![m]!; all += s.bars.length - s.ready; }
    return all ? (100 * on) / all : 0;
  }));
  const state = newRun(start), a = state.account;
  const skipped: SkippedSignal[] = [];
  const empty = !(from < to);
  const symbols = signals.map((s) => s.symbol);
  const { clock, tracks } = buildClock(symbols, data, spec.timeframe === '15m', empty ? 0 : from, empty ? 0 : to);
  const rows = signals.map((s) => {
    if (!options.costs[s.symbol]?.length) throw new Error(`no recorded cost for ${s.symbol}`);
    const funding = data[s.symbol]?.funding;
    const rates = new Map<number, number>();
    if (funding) for (let i = 0; i < funding.t.length; i++) rates.set(funding.t[i]!, funding.rate[i]!);
    return { ...s, rates, track: tracks.get(s.symbol)!, next: lastAtOrBefore(s.bars.end, from - 1) + 1 };
  });
  const rowOf = new Map(rows.map((r) => [r.symbol, r]));
  const run = walk(spec, state, symbols, recordedDesk(options.costs), (id, row) => { skipped[id] = row; });
  const markOf = (p: Position): number => state.markets[p.symbol]?.mark ?? Number.NaN;

  const curve: [number, number][] = [];
  const every = Math.max(1, Math.ceil(clock.t.length / 500));
  const quarterEnds = new Map<string, number>();

  for (let k = 0; k < clock.t.length && !state.ended; k++) {
    const at = clock.t[k]!, end = at + clock.step[k]!;
    // The bars that closed at this moment.
    const closing: BarSignal[] = [];
    for (const r of rows) {
      let now = -1;
      while (r.next < r.bars.length && r.bars.end[r.next]! <= at) now = r.next++;
      const s = signalAt(r, now);
      if (s) closing.push(s);
    }
    run.step({
      at, end, signals: closing, rate: (symbol) => rowOf.get(symbol)!.rates.get(at),
      bar(symbol) { const { o, h, l, c } = rowOf.get(symbol)!.track; return Number.isNaN(o[k]!) ? null : { o: o[k]!, h: h[k]!, l: l[k]!, c: c[k]! }; },
    });
    const equity = run.equity();
    quarterEnds.set(quarterOf(end - 1), equity);
    if (k % every === 0 || k === clock.t.length - 1 || state.ended) curve.push([end, equity]);
  }
  const ended = state.ended as Backtest['ended'];

  const last = ended?.at ?? to;
  const endEquity = equityAt(a, markOf);
  let before = start;
  const quarters = [...quarterEnds].map(([label, value]) => { const returnPct = before > 0 ? (value / before - 1) * 100 : 0; before = value; return { label, returnPct }; });
  const holds = rows.flatMap((r) => {
    const begin = Math.max(from, readyAt(r) ?? Number.POSITIVE_INFINITY);
    const i = lastAtOrBefore(r.bars.end, begin), j = lastAtOrBefore(r.bars.end, last);
    const { end: closes, c } = r.bars;
    /** Growth of this market since its part of the run began; 1 before that. */
    return i >= 0 && j >= i ? [(at: number) => c[Math.max(i, lastAtOrBefore(closes, Math.min(at, last)))]! / c[i]!] : [];
  });
  const held1x = (at: number) => holds.reduce((s, of) => s + of(at), 0) / holds.length;
  const sum = (of: (t: Trade) => number, open: (p: Position) => number) => a.trades.reduce((s, t) => s + of(t), 0) + a.positions.reduce((s, p) => s + open(p), 0);
  const wins = a.trades.filter((t) => t.pnl > 0).length;
  return {
    period: empty ? null : { from, to: last }, startEquity: start, endEquity,
    returnPct: (endEquity / start - 1) * 100, maxDrawdownPct: state.worstDrop * 100,
    trades: a.trades,
    openAtEnd: a.positions.map((p) => ({ symbol: p.symbol, side: p.side > 0 ? 'long' as const : 'short' as const, openedAt: p.openedAt, entry: p.entry, price: markOf(p), gain: gainAt(p, markOf(p)) - p.fees + p.funding })),
    winPct: a.trades.length ? (100 * wins) / a.trades.length : null,
    feesUsd: sum((t) => t.fees, (p) => p.fees), slippageUsd: sum((t) => t.slippage, (p) => p.slippage), fundingUsd: sum((t) => t.funding, (p) => p.funding),
    liquidations: a.liquidations, quarters,
    holdPct: holds.length ? (held1x(last) - 1) * 100 : null,
    equity: curve, hold: holds.length ? curve.map(([at]) => start * held1x(at)) : [], skipped, ended,
    markets: candidates(spec).map((symbol) => {
      const r = rowOf.get(symbol);
      return { symbol, readyAt: r ? readyAt(r) : null, missingFundingHours: state.markets[symbol]?.missingFunding ?? 0 };
    }),
    held, hourlyClockUntil: clock.hourlyUntil, daysWithoutOpenInterest: selection?.withoutOpenInterest ?? 0,
  };
}
