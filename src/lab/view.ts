// A simulation as a screen needs it (docs/specs/strategy-builder.md section 8.1): the figures, what is open, what
// happened and what did not. Facts worked out by code, never a verdict.
import {
  barCloses, candidates, DAY, describeCard, gainAt, HALT_SETTLES_MS, hoursMode, MARKETS, QUARTER, START_EQUITY, TIMEFRAMES,
  type MarketSymbol, type Position, type SimSummary, type SimView, type SkippedSignal, type Spec,
} from '../../packages/strategy-engine/index.ts';
import type { EquityPoint, Run, RunEvent, RunTrade } from './store.ts';

export const MOST_ROWS = { trades: 300, skips: 100, events: 40 } as const;

const cents = (x: number) => Math.round(x * 100) / 100;
/** The next time a bar of the card closes. */
export function nextClose(spec: Spec, now: number): number | null {
  const mode = hoursMode(spec), size = TIMEFRAMES[spec.timeframe];
  const next = candidates(spec).map((s) => {
    const { kind } = MARKETS[s];
    if (kind === 'crypto' || mode === 'always') return (Math.floor(now / size) + 1) * size;
    // The bar that is open now may have begun long ago; after a long weekend the next one is days away.
    return barCloses(kind, mode, spec.timeframe, now - QUARTER, now + 9 * DAY).find((t) => t > now) ?? Number.POSITIVE_INFINITY;
  });
  const first = Math.min(...next);
  return Number.isFinite(first) ? first : null;
}

/** What a position has gained at the price of now, its costs taken off. */
export const gainNow = (run: Run, p: Position, mark: (symbol: MarketSymbol) => number | null): number => gainAt(p, (run.status === 'running' ? mark(p.symbol) : null) ?? run.doc.state.markets[p.symbol]?.mark ?? p.entry) - p.fees + p.funding;

export function summaryOf(run: Run, mark: (symbol: MarketSymbol) => number | null, now: number): SimSummary {
  const { doc, spec } = run, { state } = doc, { positions } = state.account;
  const priceOf = (p: Position) => (run.status === 'running' ? mark(p.symbol) : null) ?? state.markets[p.symbol]?.mark ?? p.entry;
  // The equity that was written down, moved by what the prices did since.
  const equity = doc.equity + positions.reduce((s, p) => s + gainAt(p, priceOf(p)) - gainAt(p, state.markets[p.symbol]?.mark ?? p.entry), 0);
  const open = positions.reduce((s, p) => s + gainNow(run, p, mark), 0);
  return {
    id: run.id, strategy: run.strategy, version: run.version, changing: run.status === 'running' && run.newest !== run.version, editedAt: doc.editedAt, name: run.name, timeframe: spec.timeframe, symbols: candidates(spec), status: run.status,
    startedAt: run.startedAt, endedAt: run.endedAt, endedBy: state.ended?.reason ?? null,
    equity: cents(equity), returnPct: (equity / START_EQUITY - 1) * 100, maxDrawdownPct: Math.max(state.worstDrop, (state.peak - equity) / state.peak) * 100,
    trades: doc.trades, winPct: doc.trades ? (100 * doc.won) / doc.trades : null, open: positions.length, openPct: (100 * open) / START_EQUITY, liquidations: state.account.liquidations, note: run.note,
    checkedAt: doc.checked, fired: doc.checked !== null && (positions.some((p) => p.openedAt === doc.checked) || Object.values(state.markets).some((m) => m?.refused?.end === doc.checked)), nextAt: run.status === 'running' ? nextClose(spec, now) : null,
  };
}

export function viewOf(run: Run, mark: (symbol: MarketSymbol) => number | null, now: number, rows: { readonly trades: readonly RunTrade[]; readonly equity: readonly EquityPoint[]; readonly skips: readonly SkippedSignal[]; readonly events: readonly RunEvent[] }): SimView {
  const { doc, spec } = run, { state } = doc, summary = summaryOf(run, mark, now), last = run.endedAt ?? now;
  const line: [number, number][] = [[run.startedAt, START_EQUITY]];
  for (const p of rows.equity) if (p.at > line.at(-1)![0] && p.at <= last) line.push([p.at, cents(p.usd)]);
  if (last > line.at(-1)![0]) line.push([last, summary.equity]); else line[line.length - 1] = [line.at(-1)![0], summary.equity];
  return {
    ...summary, rules: describeCard(spec), startEquity: START_EQUITY,
    costUsd: cents(doc.costUsd + state.account.positions.reduce((s, p) => s + p.fees + p.slippage, 0)), fundingUsd: cents(doc.fundingUsd + state.lateFunding + state.account.positions.reduce((s, p) => s + p.funding, 0)),
    fundingMissedHours: state.owed.length,
    positions: state.account.positions.map((p) => {
      const since = doc.halted[p.symbol], price = (run.status === 'running' ? mark(p.symbol) : null) ?? state.markets[p.symbol]?.mark ?? p.entry, gain = gainAt(p, price) - p.fees + p.funding;
      return { symbol: p.symbol, side: p.side > 0 ? 'long' as const : 'short' as const, openedAt: p.filledAt ?? p.openedAt, entry: p.entry, mark: price, margin: cents(p.margin), valueUsd: cents(p.size * p.entry), gain: cents(gain), gainPct: (100 * gain) / (p.size * p.entry), stop: p.stop, stopKind: p.stopKind, target: p.target, older: p.rules !== undefined, ...(since === undefined || run.status !== 'running' ? {} : { halted: { since, until: since + HALT_SETTLES_MS } }) };
    }),
    line,
    rows: rows.trades.map((t) => ({ symbol: t.symbol, side: t.side, openedAt: t.filledAt ?? t.openedAt, closedAt: t.leftAt ?? t.closedAt, entry: t.entry, exit: t.exit, pnl: cents(t.pnl), pnlPct: (100 * t.pnl) / t.valueUsd, reason: t.reason, history: t.history === true })),
    skipped: { total: state.skips, rows: rows.skips }, events: rows.events,
  };
}
