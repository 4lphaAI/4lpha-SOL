import { DAY, HOUR, QUARTER, series, type Candle, type Condition, type Costs, type Histories, type History, type MarketSymbol, type Spec } from '../../packages/strategy-engine/index.ts';

export const T0 = Date.UTC(2026, 2, 2); // a Monday
export { DAY, HOUR, QUARTER };

/** Small repeatable random numbers. */
export function random(seed: number): () => number {
  let x = seed >>> 0;
  return () => { x = (x + 0x6d2b79f5) >>> 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** 15m candles that wander, each opening at the close before it. */
export function walk(seed: number, count: number, from = T0, start = 100, swing = 0.004): Candle[] {
  const next = random(seed);
  const out: Candle[] = [];
  let price = start;
  for (let i = 0; i < count; i++) {
    const o = price;
    const c = o * (1 + (next() - 0.5) * 2 * swing);
    out.push([from + i * QUARTER, o, Math.max(o, c) * (1 + next() * swing * 0.5), Math.min(o, c) * (1 - next() * swing * 0.5), c]);
    price = c;
  }
  return out;
}
/** Flat candles at a price, to be changed by a test. */
export const flat = (count: number, price = 100, from = T0): [number, number, number, number, number][] =>
  Array.from({ length: count }, (_, i) => [from + i * QUARTER, price, price, price, price]);

export const history = (candles: readonly Candle[], more: Partial<History> = {}): History => ({ fine: series(candles), ...more });
/** No slippage, so that a test can check exact prices. */
export const FREE: Costs = Object.fromEntries(['BTC', 'ETH', 'SOL', 'ZEC', 'HYPE', 'NEAR', 'PUMP', 'ENA', 'ONDO', 'GOLD', 'SPY', 'NVDA', 'TSLA', 'AAPL', 'GOOGL', 'AMZN', 'MSFT', 'META'].map((s) => [s, [[1000, 0]]]));
export const card = (more: Partial<Spec> & { symbols?: readonly MarketSymbol[] } = {}): Spec => {
  const { symbols = ['BTC'], ...rest } = more;
  return {
    schema: 1, name: 'Test', universe: { kind: 'list', symbols }, timeframe: '15m', direction: 'long', entry: [[{ block: 'candle', params: {} }]],
    exit: { unit: 'price' }, sizing: { marginPct: 95, leverage: 1 }, limits: { maxPositions: 1 }, ...rest,
  };
};
export const c = (block: Condition['block'], params: Condition['params'], more: Partial<Condition> = {}): Condition => ({ block, params, ...more });
export type { Candle, Histories, Spec };
