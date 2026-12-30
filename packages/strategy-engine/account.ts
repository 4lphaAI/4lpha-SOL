// The money of one run: a virtual Phoenix account in USDC with cross positions and, where Phoenix demands it, positions
// on their own margin. Pure state and arithmetic; when things happen is decided in run.ts.
import { LIQUIDATION_BPS, MAINTENANCE_RATIO, MARKETS, TAKER_BPS, type MarketSymbol } from './markets.ts';

export type Side = 1 | -1;
export type ExitReason =
  | 'stop' | 'lock' | 'trail' | 'target' | 'signal' | 'max_hold' | 'not_in_profit' | 'liquidation' | 'drawdown_stop' | 'out_of_funds' | 'stopped' | 'halted';
export interface Position {
  readonly symbol: MarketSymbol;
  readonly side: Side;
  /** Base size, positive. */
  readonly size: number;
  readonly entry: number;
  /** Value at entry divided by the card's leverage. */
  readonly margin: number;
  /** The close that opened it; time limits count from here. */
  readonly openedAt: number;
  /** In a simulation: when the order was filled, some seconds after that close. */
  readonly filledAt?: number;
  /** The version of the rules it was opened with, once its card has others. */
  rules?: number;
  /** Live only: why it should have closed while its market had no price. It does with the first one. */
  due?: ExitReason;
  stop: number | null;
  stopKind: 'stop' | 'lock' | 'trail';
  readonly target: number | null;
  /** Best price since entry. */
  best: number;
  fees: number;
  slippage: number;
  /** Funding received, negative when paid. */
  funding: number;
}
export interface Trade {
  readonly symbol: MarketSymbol;
  readonly side: 'long' | 'short';
  readonly openedAt: number;
  readonly closedAt: number;
  /** In a simulation: when the two orders were filled, where that is not the time above. */
  readonly filledAt?: number;
  readonly leftAt?: number;
  readonly entry: number;
  readonly exit: number;
  readonly valueUsd: number;
  readonly margin: number;
  /** After fees, slippage and funding. */
  readonly pnl: number;
  readonly fees: number;
  readonly slippage: number;
  readonly funding: number;
  readonly reason: ExitReason;
}
export interface Account {
  /** Realized USDC, the margin of isolated positions included. */
  cash: number;
  readonly positions: Position[];
  readonly trades: Trade[];
  liquidations: number;
}
export type PriceOf = (p: Position) => number;

export const newAccount = (cash: number): Account => ({ cash, positions: [], trades: [], liquidations: 0 });
const isolated = (p: Position): boolean => MARKETS[p.symbol].isolatedOnly;
export const gainAt = (p: Position, price: number): number => p.side * p.size * (price - p.entry);
export const marginInUse = (a: Account): number => a.positions.reduce((s, p) => s + p.margin, 0);

/** What an isolated position is worth: its margin, funding and gain, never below zero. */
const isolatedWorth = (p: Position, price: number): number => p.margin + p.funding + gainAt(p, price);
export function equityAt(a: Account, price: PriceOf): number {
  let cross = a.cash, own = 0;
  for (const p of a.positions) {
    if (isolated(p)) {
      // Funding is already in the cash balance; take the position's own money out and count it apart.
      cross -= p.margin + p.funding;
      own += Math.max(0, isolatedWorth(p, price(p)));
    } else cross += gainAt(p, price(p));
  }
  return Math.max(0, cross) + own;
}
const maintenance = (p: Position, price: number): number => (p.size * price * MAINTENANCE_RATIO) / MARKETS[p.symbol].maxLeverage;

export function open(a: Account, p: Omit<Position, 'fees' | 'funding' | 'best' | 'stopKind'>): Position {
  const fee = (p.size * p.entry * TAKER_BPS) / 10_000;
  const position: Position = { ...p, stopKind: 'stop', best: p.entry, fees: fee, funding: 0 };
  a.cash -= fee;
  a.positions.push(position);
  return position;
}

/** Closes at `price`, slippage already in it. */
export function close(a: Account, p: Position, price: number, at: number, reason: ExitReason, slippage = 0, leftAt?: number): Trade {
  a.positions.splice(a.positions.indexOf(p), 1);
  const value = p.size * price;
  let fee = (value * (reason === 'liquidation' ? LIQUIDATION_BPS : TAKER_BPS)) / 10_000;
  let gain = gainAt(p, price);
  if (isolated(p)) {
    // Its own margin is all it can lose.
    const left = p.margin + p.funding;
    if (left + gain < 0) gain = -left;
    fee = Math.min(fee, left + gain);
  } else {
    const others = a.positions.reduce((s, x) => (isolated(x) ? s + x.margin + x.funding : s), 0);
    fee = Math.min(fee, Math.max(0, a.cash - others + gain));
  }
  a.cash += gain - fee;
  const trade: Trade = {
    symbol: p.symbol, side: p.side > 0 ? 'long' : 'short', openedAt: p.openedAt, closedAt: at, entry: p.entry, exit: price,
    valueUsd: p.size * p.entry, margin: p.margin, pnl: gain - fee - p.fees + p.funding, fees: p.fees + fee,
    slippage: p.slippage + slippage, funding: p.funding, reason,
    ...(p.filledAt === undefined ? {} : { filledAt: p.filledAt }), ...(leftAt === undefined ? {} : { leftAt }),
  };
  a.trades.push(trade);
  return trade;
}

/** Hourly funding at a positive rate: longs pay, shorts receive. */
export function settleFunding(a: Account, p: Position, price: number, rate: number): void {
  const amount = -p.side * p.size * price * rate;
  a.cash += amount;
  p.funding += amount;
}

/**
 * Liquidates when equity is below half the initial margin at each market's maximum leverage, as Phoenix and the demo
 * exchange do. Cross positions go together; an isolated one is judged on its own margin. Returns the closed trades.
 */
export function liquidate(a: Account, price: PriceOf, at: number): Trade[] {
  const out: Trade[] = [];
  const own = a.positions.filter(isolated);
  for (const p of own) if (isolatedWorth(p, price(p)) < maintenance(p, price(p))) out.push(close(a, p, price(p), at, 'liquidation'));
  const cross = a.positions.filter((p) => !isolated(p));
  if (cross.length) {
    const apart = a.positions.reduce((s, p) => (isolated(p) ? s + p.margin + p.funding : s), 0);
    const equity = cross.reduce((s, p) => s + gainAt(p, price(p)), a.cash - apart);
    if (equity < cross.reduce((s, p) => s + maintenance(p, price(p)), 0)) {
      for (const p of cross) out.push(close(a, p, price(p), at, 'liquidation'));
      // The venue carries a loss beyond the account; the last trade shows what the account really lost.
      const beyond = apart - a.cash;
      if (beyond > 0) {
        const last = out.pop()!, real = { ...last, pnl: last.pnl + beyond };
        out.push(real);
        a.trades[a.trades.length - 1] = real;
        a.cash = apart;
      }
    }
  }
  if (out.length) a.liquidations++;
  return out;
}
