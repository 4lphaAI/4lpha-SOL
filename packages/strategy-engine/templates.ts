// The strategies a user can start from (section 12). Their results on screen come only from this engine.
import type { BlockName, Params } from './blocks.ts';
import type { Condition, Spec } from './spec.ts';
import { COINS, type MarketSymbol } from './markets.ts';

export interface Template { readonly id: string; readonly spec: Spec }
const when = (block: BlockName, params: Params, more: Partial<Pick<Condition, 'timeframe' | 'within' | 'symbol'>> = {}): Condition => ({ block, params, ...more });
const steps = (...list: (readonly [number, number])[]) => list.map(([at, keep]) => ({ at, keep }));
const MAJORS: readonly MarketSymbol[] = ['BTC', 'ETH', 'SOL'];
const NINE: readonly MarketSymbol[] = [...MAJORS, 'ZEC', 'HYPE', 'NEAR', 'PUMP', 'ENA', 'ONDO'];

const league = (count: number): Params => ({ count, hours: 336, measure: 'steady', mode: 'with' });

export const TEMPLATES: readonly Template[] = [
  { id: 'trend-rider', spec: {
    schema: 1, name: 'Trend Rider', universe: { kind: 'list', symbols: MAJORS }, timeframe: '4h', direction: 'both',
    entry: [[when('ma_cross', { ma: 'ema', fast: 20, slow: 50 }), when('price_vs_ma', { ma: 'sma', period: 50 }, { timeframe: '1d' })]],
    exit: { unit: 'margin', stop: { atr: 2 }, locks: steps([12, 30], [20, 45], [30, 60], [45, 70], [75, 85]) },
    sizing: { riskPct: 3, maxLeverage: 5 }, limits: { maxPositions: 3 },
  } },
  // Always with the trend: a position closes only when the averages change places, and the other side opens then.
  { id: 'trend-keeper', spec: {
    schema: 1, name: 'Trend Keeper', universe: { kind: 'list', symbols: MAJORS }, timeframe: '4h', direction: 'both',
    entry: [[when('ma_order', { ma: 'ema', fast: 20, slow: 50 })]],
    exit: { unit: 'price', when: [{ ...when('ma_order', { ma: 'ema', fast: 20, slow: 50 }), is: 'opposite' }] },
    sizing: { marginPct: 30, leverage: 1 }, limits: { maxPositions: 3 },
  } },
  // Five go up, and those that fall out of the first eight go down (section 22).
  { id: 'market-league', spec: {
    schema: 1, name: 'Market League', universe: { kind: 'list', symbols: COINS }, timeframe: '4h', direction: 'both',
    entry: [[when('top_bottom', league(5))]],
    exit: { unit: 'price', when: [{ ...when('top_bottom', league(8)), is: 'gone' }] },
    sizing: { marginPct: 9, leverage: 1 }, limits: { maxPositions: 10, maxSameSide: 5 },
  } },
  { id: 'squeeze-break', spec: {
    schema: 1, name: 'Squeeze Break', universe: { kind: 'list', symbols: NINE }, timeframe: '4h', direction: 'both',
    entry: [[
      when('band_squeeze', { period: 20, bars: 42, against: 'lowest', ratio: 1.05 }, { within: 3 }),
      when('atr_calm', { period: 14, bars: 150, ratio: 0.8 }, { within: 3 }), when('breakout', { bars: 6, mode: 'with' }),
    ]],
    exit: { unit: 'margin', stop: { pct: 15 }, locks: steps([20, 25], [30, 40], [50, 60], [75, 75], [100, 85]) },
    sizing: { marginPct: 6.67, leverage: 3 }, limits: { maxPositions: 4, maxSameSide: 3, maxEntriesPerDay: 12, dailyLossPct: 10, cooldownHours: 2 },
  } },
  { id: 'turtle-daily', spec: {
    schema: 1, name: 'Turtle Daily', universe: { kind: 'list', symbols: ['BTC'] }, timeframe: '1d', direction: 'both',
    entry: [[when('breakout', { bars: 20, mode: 'with' }), when('macd_side', { fast: 12, slow: 26, signal: 9 })]],
    exit: { unit: 'margin', stop: { pct: 10 }, locks: steps([25, 25], [45, 45], [70, 62], [100, 78]) },
    sizing: { marginPct: 40, leverage: 3 }, limits: { maxPositions: 1, cooldownHours: 4 },
  } },
  { id: 'rsi-rebound', spec: {
    schema: 1, name: 'RSI Rebound', universe: { kind: 'list', symbols: NINE }, timeframe: '1h', direction: 'both',
    entry: [[when('rsi_turn', { period: 14, low: 30, high: 70 })]],
    exit: { unit: 'margin', stop: { pct: 12 }, locks: steps([12, 40], [20, 60], [35, 75], [50, 85]) },
    sizing: { marginPct: 18, leverage: 3 }, limits: { maxPositions: 4, maxEntriesPerDay: 8, dailyLossPct: 10, cooldownHours: 4 },
  } },
  { id: 'volume-burst', spec: {
    schema: 1, name: 'Volume Burst', universe: { kind: 'list', symbols: NINE }, timeframe: '1h', direction: 'both',
    entry: [[
      when('band_squeeze', { period: 20, bars: 60, against: 'median', ratio: 0.72 }, { within: 1 }),
      when('volume_spike', { bars: 20, ratio: 1.4 }), when('band_break', { period: 20, width: 2, mode: 'with' }),
    ]],
    exit: { unit: 'margin', stop: { pct: 12 }, locks: steps([20, 40], [50, 60], [75, 75], [100, 85]) },
    sizing: { marginPct: 20, leverage: 4 }, limits: { maxPositions: 4, maxEntriesPerDay: 6, dailyLossPct: 10, cooldownHours: 6 },
  } },
];
