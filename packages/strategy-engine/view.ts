// A backtest as a screen needs it (section 7): the headline, two short lines for the chart and counts, small enough to
// send with a chat card. The trades and the prices behind them are read on their own. Also: several versions of a card
// over one and the same period.
import { runBacktest, type Backtest, type BacktestOptions } from './backtest.ts';
import type { SkipReason } from './run.ts';
import { backtestFacts, skippedFact } from './facts.ts';
import type { ExitReason } from './account.ts';
import type { Histories } from './signals.ts';
import type { MarketSymbol } from './markets.ts';
import type { Spec } from './spec.ts';

export interface BacktestView {
  /** Null when no market of the card has enough history; the other figures are then those of an account that did nothing. */
  readonly period: { readonly from: number; readonly to: number } | null;
  readonly returnPct: number;
  readonly maxDrawdownPct: number;
  readonly trades: number;
  readonly openAtEnd: number;
  readonly winPct: number | null;
  /** Fees and slippage in USDC, in all and for each trade. */
  readonly costUsd: number;
  readonly costPerTradeUsd: number | null;
  readonly fundingUsd: number;
  readonly liquidations: number;
  readonly holdPct: number | null;
  readonly startEquity: number;
  readonly endEquity: number;
  readonly quarters: Backtest['quarters'];
  /** Time, equity, and what holding the same markets would be worth. */
  readonly line: readonly (readonly [time: number, usd: number, hold: number | null])[];
  readonly ended: Backtest['ended'];
  readonly skipped: { readonly total: number; readonly reasons: readonly { readonly reason: SkipReason; readonly count: number }[]; readonly text: string | null };
  /** What closed the trades, the most frequent first. */
  readonly closedBy: readonly { readonly reason: ExitReason; readonly count: number }[];
  /** Share of bars on which each condition held; the lowest is what to loosen when there are no trades. */
  readonly held: Backtest['held'];
  readonly facts: readonly string[];
}
export interface TradeRow {
  readonly symbol: MarketSymbol; readonly side: 'long' | 'short'; readonly openedAt: number; readonly closedAt: number | null;
  readonly entry: number; readonly exit: number; readonly pnl: number; readonly pnlPct: number; readonly reason: ExitReason | 'open';
}

const LINE_POINTS = 160;
const cents = (x: number) => Math.round(x * 100) / 100;

export function toView(spec: Spec, data: Histories, r: Backtest): BacktestView {
  const every = Math.max(1, Math.ceil(r.equity.length / LINE_POINTS)), last = r.equity.length - 1;
  const count = new Map<SkipReason, number>();
  for (const x of r.skipped) count.set(x.reason, (count.get(x.reason) ?? 0) + 1);
  const closed = new Map<ExitReason, number>();
  for (const x of r.trades) closed.set(x.reason, (closed.get(x.reason) ?? 0) + 1);
  const costUsd = r.feesUsd + r.slippageUsd;
  return {
    period: r.period, returnPct: r.returnPct, maxDrawdownPct: r.maxDrawdownPct, trades: r.trades.length, openAtEnd: r.openAtEnd.length, winPct: r.winPct,
    costUsd: cents(costUsd), costPerTradeUsd: r.trades.length ? cents(costUsd / r.trades.length) : null, fundingUsd: cents(r.fundingUsd),
    liquidations: r.liquidations, holdPct: r.holdPct, startEquity: r.startEquity, endEquity: cents(r.endEquity), quarters: r.quarters,
    line: r.equity.flatMap(([t, usd], i) => (i % every === 0 || i === last ? [[t, cents(usd), r.hold.length ? cents(r.hold[i]!) : null] as const] : [])),
    ended: r.ended,
    skipped: { total: r.skipped.length, reasons: [...count].sort((a, b) => b[1] - a[1]).map(([reason, n]) => ({ reason, count: n })), text: skippedFact(r) },
    closedBy: [...closed].sort((a, b) => b[1] - a[1]).map(([reason, n]) => ({ reason, count: n })),
    held: r.held, facts: backtestFacts(spec, data, r),
  };
}

/** Every trade, the newest first, with the positions still open at the end on top. */
export function tradeRows(r: Backtest): TradeRow[] {
  const open = r.openAtEnd.map((p): TradeRow => ({ symbol: p.symbol, side: p.side, openedAt: p.openedAt, closedAt: null, entry: p.entry, exit: p.price, pnl: cents(p.gain), pnlPct: 100 * (p.price / p.entry - 1) * (p.side === 'long' ? 1 : -1), reason: 'open' }));
  const closed = r.trades.map((t): TradeRow => ({ symbol: t.symbol, side: t.side, openedAt: t.openedAt, closedAt: t.closedAt, entry: t.entry, exit: t.exit, pnl: cents(t.pnl), pnlPct: (100 * t.pnl) / t.valueUsd, reason: t.reason }));
  return [...open, ...closed.reverse()];
}

/** Runs versions of a card over the same period: all start when the one with the longest warm-up can. */
export function runTogether(specs: readonly Spec[], data: Histories, options: BacktestOptions): Backtest[] {
  const first = specs.map((s) => runBacktest(s, data, options));
  if (first.some((r) => r.period === null)) return first;
  const from = Math.max(...first.map((r) => r.period!.from));
  return first.map((r, i) => (r.period!.from === from ? r : runBacktest(specs[i]!, data, { ...options, from })));
}
