// A simulation next to the backtest of the same bars (docs/specs/strategy-builder.md section 6): the same signals by
// construction, and trade by trade how far the fills are apart. For tests and for `npm run lab:compare`.
import { QUARTER, runBacktest, type Costs, type Histories, type MarketSymbol, type Spec, type Trade } from '../../packages/strategy-engine/index.ts';

export interface Pair { readonly backtest: Trade; readonly simulation: Trade; /** Against the simulation when above zero. */ readonly entryBps: number; readonly exitBps: number; readonly sameExit: boolean }
export interface Comparison {
  readonly pairs: readonly Pair[];
  readonly onlyBacktest: readonly Trade[];
  readonly onlySimulation: readonly Trade[];
}
const key = (t: { readonly symbol: MarketSymbol; readonly side: string; readonly openedAt: number }) => `${t.symbol} ${t.side} ${t.openedAt}`;

/** `open`: positions the simulation still holds; a backtest trade that is one of them is not missing. */
export function compareRun(spec: Spec, data: Histories, costs: Costs, startedAt: number, until: number, trades: readonly Trade[], open: readonly { readonly symbol: MarketSymbol; readonly side: 1 | -1; readonly openedAt: number }[]): Comparison {
  const from = (Math.floor(startedAt / QUARTER) + 1) * QUARTER, to = Math.floor(until / QUARTER) * QUARTER;
  const want = from < to ? runBacktest(spec, data, { from, to, costs }) : null, mine = new Map(trades.map((t) => [key(t), t]));
  const held = new Set(open.map((p) => key({ ...p, side: p.side > 0 ? 'long' : 'short' }))), stillOpen = new Set((want?.openAtEnd ?? []).map(key));
  const pairs: Pair[] = [], onlyBacktest: Trade[] = [];
  for (const b of want?.trades ?? []) {
    const s = mine.get(key(b));
    if (!s) { if (!held.has(key(b))) onlyBacktest.push(b); continue; }
    mine.delete(key(b));
    const side = b.side === 'long' ? 1 : -1;
    // A live stop is hit somewhere inside the bar at whose end the backtest books it.
    pairs.push({ backtest: b, simulation: s, entryBps: side * (s.entry / b.entry - 1) * 10_000, exitBps: side * (1 - s.exit / b.exit) * 10_000, sameExit: s.reason === b.reason && b.closedAt - s.closedAt >= 0 && b.closedAt - s.closedAt < QUARTER });
  }
  return { pairs, onlyBacktest, onlySimulation: [...mine.values()].filter((t) => t.openedAt < to && t.closedAt <= to && !stillOpen.has(key(t))) };
}
/** The middle value and the 95th of 100. */
export function spread(values: readonly number[]): { readonly middle: number; readonly p95: number } {
  const v = values.map(Math.abs).sort((a, b) => a - b);
  return v.length ? { middle: v[(v.length - 1) >> 1]!, p95: v[Math.min(v.length - 1, Math.floor(v.length * 0.95))]! } : { middle: 0, p95: 0 };
}
