import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { backtestFacts, COINS, costBps, parseSpec, runBacktest, series, skippedFact, TEMPLATES, type Backtest, type Costs, type Histories, type SkipReason, type Spec } from '../../packages/strategy-engine/index.ts';
import { c, card, DAY, flat, FREE, history, HOUR, QUARTER, random, T0, walk, type Candle } from './support.ts';

const near = (a: number, b: number, message = '') => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${message} ${a} against ${b}`);
const test = (spec: Spec, data: Histories, costs: Costs = FREE): Backtest => runBacktest(spec, data, { from: 0, to: Infinity, costs });
const FEE = 3.5 / 10_000;
/** One entry: the candle `at` closes a little up, everything else is flat unless changed. */
const setup = (count: number, at: number, changes: Record<number, [o: number, h: number, l: number, c: number]> = {}, from = T0): Candle[] => {
  const out = flat(count, 100, from);
  out[at] = [out[at]![0], 99.9, 100, 99.9, 100];
  for (const [i, x] of Object.entries(changes)) out[Number(i)] = [out[Number(i)]![0], ...x];
  return out;
};
const long1x = (more: Partial<Spec> = {}) => card({ sizing: { marginPct: 50, leverage: 1 }, limits: { maxPositions: 1, cooldownHours: 100 }, ...more });

const refused = (r: ReturnType<typeof test>, reason: SkipReason) => r.skipped.filter((x) => x.reason === reason).length;

const NINE = ['BTC', 'ETH', 'SOL', 'ZEC', 'HYPE', 'NEAR', 'PUMP', 'ENA', 'ONDO'] as const;

describe('strategy engine: orders and costs', () => {
  it('fills at the open of the next candle, with fee and slippage on both sides', () => {
    const data = { BTC: history(setup(20, 3, { 4: [101, 101, 101, 101], 5: [101, 120, 101, 120], 6: [120, 120, 120, 120] })) };
    const r = test(long1x({ exit: { unit: 'price', takeProfit: 10 } }), data, { BTC: [[1000, 20]] });
    const t = r.trades[0]!;
    assert.equal(t.openedAt, T0 + 4 * QUARTER);
    near(t.entry, 101 * 1.002);
    near(t.exit, 101 * 1.002 * 1.1 * 0.998);
    near(t.valueUsd, 500);
    const size = 500 / t.entry;
    near(t.fees, 500 * FEE + size * t.exit * FEE);
    near(t.slippage, size * 101 * 0.002 + size * t.entry * 1.1 * 0.002);
    near(t.pnl, size * (t.exit - t.entry) - t.fees);
    near(r.endEquity, 1000 + t.pnl);
    assert.equal(t.reason, 'target');
  });
  it('reads the cost of an order from the measured points', () => {
    const curve = [[1000, 2], [5000, 4]] as const;
    assert.deepEqual([100, 1000, 3000, 5000, 9000].map((x) => costBps(curve, x)), [2, 2, 3, 4, 6]);
    assert.equal(costBps([[1000, 5], [5000, 4]], 9000), 5, 'a larger order is never cheaper than the first point');
    assert.throws(() => test(card(), { BTC: history(setup(20, 3)) }, {}), /no recorded cost for BTC/);
  });
  it('pays funding when long at a positive rate and receives it when short', () => {
    const funding = { t: Float64Array.of(T0 + 2 * HOUR, T0 + 3 * HOUR), rate: Float64Array.of(0.001, 0.002) };
    const up = test(long1x(), { BTC: history(setup(16, 3), { funding }) });
    // Open from 1:00: charged at 2:00 and 3:00. The rate of 1:00 is missing but was not owed.
    near(up.fundingUsd, -500 * 0.003);
    assert.equal(up.markets[0]!.missingFundingHours, 0);
    const down = test(long1x({ direction: 'short', entry: [[c('price_move', { pct: 0.3, hours: 0.25, mode: 'against' })]] }), { BTC: history(setup(16, 3, { 3: [100, 101, 100, 101] }), { funding: { ...funding, t: funding.t.slice(0, 1) } }) });
    near(down.fundingUsd, (500 / 100) * 100 * 0.001);
    assert.equal(down.markets[0]!.missingFundingHours, 1);
  });
});

describe('strategy engine: exits inside a candle', () => {
  const exits = { unit: 'price', stop: { pct: 2 }, takeProfit: 3 } as const;
  it('takes the stop first when a candle reaches both', () => {
    const r = test(long1x({ exit: exits }), { BTC: history(setup(20, 3, { 6: [100, 110, 90, 100] })) });
    assert.equal(r.trades[0]!.reason, 'stop');
    near(r.trades[0]!.exit, 98);
    near(r.maxDrawdownPct, (500 * FEE + 10 + 5 * 98 * FEE) / 10, 'the drop is measured to the stop, not to the low');
  });
  it('fills at the open when the candle opens beyond the stop', () => {
    const r = test(long1x({ exit: exits }), { BTC: history(setup(20, 3, { 6: [95, 96, 94, 95] })) });
    near(r.trades[0]!.exit, 95);
  });
  it('can stop out in the candle of the entry', () => {
    const r = test(long1x({ exit: exits }), { BTC: history(setup(20, 3, { 4: [100, 100, 97, 100] })) });
    assert.deepEqual([r.trades[0]!.openedAt, r.trades[0]!.closedAt], [T0 + 4 * QUARTER, T0 + 5 * QUARTER]);
  });
  it('raises a profit lock from the next candle on and never lowers it', () => {
    const exit = { unit: 'price', stop: { pct: 2 }, locks: [{ at: 4, keep: 50 }, { at: 8, keep: 75 }] } as const;
    const same = test(long1x({ exit }), { BTC: history(setup(20, 3, { 6: [100, 104, 99, 99.5] })) });
    // The candle that makes +4 % also falls back: the lock at +2 % is above the next open, which is the fill.
    assert.equal(same.trades[0]!.reason, 'lock');
    near(same.trades[0]!.exit, 100);
    assert.equal(same.trades[0]!.closedAt, T0 + 8 * QUARTER);
    const run = { 6: [100, 104, 100, 104], 7: [104, 108, 104, 108], 8: [108, 108, 107, 107], 9: [107, 107, 100, 100] } as const;
    const r = test(long1x({ exit }), { BTC: history(setup(20, 3, run as unknown as Record<number, [number, number, number, number]>)) });
    near(r.trades[0]!.exit, 106);
  });
  it('trails behind the best price once it is far enough', () => {
    const exit = { unit: 'price', trail: { pct: 1, after: 3 } } as const;
    const r = test(long1x({ exit }), { BTC: history(setup(20, 3, { 5: [100, 102, 100, 100.5], 6: [100.5, 103, 100.5, 103], 7: [103, 103, 100, 100] })) });
    assert.equal(r.trades[0]!.reason, 'trail');
    near(r.trades[0]!.exit, 103 * 0.99);
  });
  it('trails from the candle of the entry on, unless it has to be ahead first', () => {
    const data = { BTC: history(setup(12, 3, { 4: [100, 100.5, 90, 99.5], 5: [99.5, 99.5, 99.5, 99.5] })) };
    const r = test(long1x({ exit: { unit: 'price', trail: { pct: 2 } } }), data);
    assert.deepEqual(r.trades.map((t) => [t.reason, t.exit]), [['trail', 98]]);
    assert.equal(test(long1x({ exit: { unit: 'price', trail: { pct: 2, after: 1 } } }), data).trades.length, 0);
    assert.equal(test(long1x({ exit: { unit: 'price', stop: { pct: 1 }, trail: { pct: 2 } } }), data).trades[0]!.reason, 'stop', 'the nearer one counts');
  });
  it('reads percent of margin through the leverage', () => {
    const exit = { unit: 'margin', stop: { pct: 15 }, takeProfit: 30 } as const;
    const spec = long1x({ exit, sizing: { marginPct: 20, leverage: 3 } });
    near(test(spec, { BTC: history(setup(20, 3, { 6: [100, 100, 94, 95] })) }).trades[0]!.exit, 95);
    near(test(spec, { BTC: history(setup(20, 3, { 6: [100, 111, 100, 111] })) }).trades[0]!.exit, 110);
  });
  it('mirrors all of it for a short', () => {
    const entry = [[c('price_move', { pct: 0.3, hours: 0.25, mode: 'against' })]];
    const exit = { unit: 'price', stop: { pct: 2 }, trail: { pct: 1, after: 3 } } as const;
    const from = { 3: [100, 100, 100, 100], 2: [99, 100, 99, 100], 1: [99, 99, 99, 99], 0: [99, 99, 99, 99] } as Record<number, [number, number, number, number]>;
    const lose = test(long1x({ direction: 'short', entry, exit }), { BTC: history(setup(20, 3, { ...from, 6: [100, 103, 90, 100] })) });
    near(lose.trades[0]!.exit, 102);
    const win = test(long1x({ direction: 'short', entry, exit }), { BTC: history(setup(20, 3, { ...from, 6: [100, 100, 95, 95], 7: [95, 99, 95, 99] })) });
    near(win.trades[0]!.exit, 95 * 1.01);
    assert.ok(win.trades[0]!.pnl > 0);
  });
});

describe('strategy engine: exits at a bar close', () => {
  it('closes after the longest hold', () => {
    const r = test(long1x({ exit: { unit: 'price', maxHoldHours: 1.5 } }), { BTC: history(setup(20, 3)) });
    assert.deepEqual([r.trades[0]!.reason, r.trades[0]!.closedAt], ['max_hold', T0 + 10 * QUARTER]);
  });
  it('does not open the same side again at the moment it closed by time', () => {
    const always = Array.from({ length: 14 }, (_, i): Candle => [T0 + i * QUARTER, 99.9, 100, 99.9, 100]);
    const r = test(card({ exit: { unit: 'price', maxHoldHours: 1 }, sizing: { marginPct: 50, leverage: 1 } }), { BTC: history(always) });
    assert.deepEqual(r.trades.map((t) => [(t.openedAt - T0) / QUARTER, (t.closedAt - T0) / QUARTER]), [[1, 5], [6, 10]]);
    assert.equal(refused(r, 'just_closed'), 2);
  });
  it('closes when not in profit after fees, checked from N hours on', () => {
    const exit = { unit: 'price', closeIfFlatHours: 1 } as const;
    const up = { 5: [100, 101, 100, 101], 6: [101, 101, 101, 101], 7: [101, 101, 101, 101], 8: [101, 101, 101, 101], 9: [101, 101, 100.05, 100.05] } as const;
    const r = test(long1x({ exit }), { BTC: history(setup(20, 3, up as unknown as Record<number, [number, number, number, number]>)) });
    // +1 % at one hour stays; +0.05 % is less than two fees of 0.035 %.
    assert.deepEqual([r.trades[0]!.reason, r.trades[0]!.closedAt], ['not_in_profit', T0 + 10 * QUARTER]);
  });
  it('turns around on the opposite signal in one candle, and waits for the cooldown when there is one', () => {
    const spec = card({ direction: 'both', exit: { unit: 'price', when: [{ ...c('candle', {}), is: 'opposite' }] }, sizing: { marginPct: 50, leverage: 1 } });
    const data = { BTC: history(setup(12, 3, { 7: [100, 100, 99, 99], 8: [99, 99, 99, 99] })) };
    const r = test(spec, data);
    assert.deepEqual(r.trades.map((t) => [t.side, t.reason, t.closedAt]), [['long', 'signal', T0 + 8 * QUARTER]]);
    assert.deepEqual(r.openAtEnd.map((p) => [p.side, p.openedAt, p.entry]), [['short', T0 + 8 * QUARTER, 99]]);
    const slow = test({ ...spec, limits: { maxPositions: 1, cooldownHours: 1 } }, data);
    assert.deepEqual([slow.openAtEnd.length, refused(slow, 'cooldown')], [0, 1]);
  });
});

describe('strategy engine: liquidation', () => {
  const whole = (symbol: 'HYPE' | 'BTC', more: Partial<Spec> = {}) => card({ symbols: [symbol], sizing: { marginPct: 95, leverage: 5 }, limits: { maxPositions: 1, cooldownHours: 100 }, ...more });
  it('takes the account at the worst price once equity is below maintenance', () => {
    const survive = test(whole('HYPE'), { HYPE: history(setup(20, 3, { 6: [100, 100, 83.5, 100] })) });
    assert.equal(survive.liquidations, 0);
    const r = test(whole('HYPE'), { HYPE: history(setup(20, 3, { 6: [100, 100, 82, 100] })) });
    assert.equal(r.liquidations, 1);
    const t = r.trades[0]!;
    assert.equal(t.reason, 'liquidation');
    near(t.exit, 82);
    near(t.fees, (t.valueUsd * 3.5) / 1e4 + ((t.valueUsd * 0.82) * 10) / 1e4);
    near(r.endEquity, 1000 + t.pnl);
    assert.ok(r.endEquity > 100 && r.endEquity < 160);
  });
  it('comes before a stop that lies beyond it, and not before a nearer one', () => {
    const data = { HYPE: history(setup(20, 3, { 6: [100, 100, 75, 80] })) };
    const far = test(whole('HYPE', { exit: { unit: 'price', stop: { pct: 18 } } }), data);
    assert.deepEqual([far.trades[0]!.reason, far.trades[0]!.exit], ['liquidation', 82]);
    const close = test(whole('HYPE', { exit: { unit: 'price', stop: { pct: 10 } } }), data);
    assert.deepEqual([close.trades[0]!.reason, close.liquidations], ['stop', 0]);
  });
  it('never takes more than there is, and ends the run', () => {
    const r = test(whole('BTC'), { BTC: history(setup(40, 3, { 6: [100, 100, 60, 60] })) });
    assert.equal(r.endEquity, 0);
    near(r.trades[0]!.pnl, -1000);
    assert.equal(r.maxDrawdownPct, 100);
    assert.deepEqual(r.ended, { reason: 'out_of_funds', at: T0 + 7 * QUARTER });
    assert.equal(r.period!.to, T0 + 7 * QUARTER);
  });
  it('takes cross positions together', () => {
    const spec = card({ symbols: ['HYPE', 'ZEC'], sizing: { marginPct: 47, leverage: 5 }, limits: { maxPositions: 2, cooldownHours: 100 } });
    const r = test(spec, { HYPE: history(setup(20, 3, { 6: [100, 100, 60, 60] })), ZEC: history(setup(20, 3)) });
    assert.deepEqual(r.trades.map((t) => t.reason), ['liquidation', 'liquidation']);
    assert.equal(r.liquidations, 1);
  });
  it('lets gold lose its own margin and nothing else', () => {
    const from = Date.UTC(2026, 2, 3);
    const spec = card({ symbols: ['GOLD', 'BTC'], sizing: { marginPct: 40, leverage: 5 }, limits: { maxPositions: 2, cooldownHours: 100 } });
    const crash = { 6: [100, 100, 50, 50] } as Record<number, [number, number, number, number]>;
    const r = test(spec, { GOLD: history(setup(20, 3, crash, from)), BTC: history(setup(20, 3, {}, from)) });
    assert.deepEqual(r.trades.map((t) => [t.symbol, t.reason]), [['GOLD', 'liquidation']]);
    near(r.trades[0]!.pnl, -r.trades[0]!.margin - r.trades[0]!.valueUsd * FEE);
    assert.deepEqual(r.openAtEnd.map((p) => p.symbol), ['BTC']);
    // And gold does not go down with the others.
    const other = test(spec, { GOLD: history(setup(20, 3, {}, from)), BTC: history(setup(20, 3, crash, from)) });
    assert.deepEqual([other.trades.map((t) => t.symbol), other.openAtEnd.map((p) => p.symbol)], [['BTC'], ['GOLD']]);
    near(other.endEquity, other.openAtEnd[0]!.gain + other.trades[0]!.pnl + 1000);
  });
});

describe('strategy engine: a stock over a weekend', () => {
  // Friday 2026-01-09 15:00 UTC; outside hours end Saturday 01:00 UTC and begin again on Monday 01:00 UTC.
  const from = Date.UTC(2026, 0, 9, 15), close = Date.UTC(2026, 0, 10, 1), open = Date.UTC(2026, 0, 12, 1);
  const at = (ms: number) => (ms - from) / QUARTER;
  const count = at(open) + 20;
  const spec = (more: Partial<Spec> = {}) => long1x({ universe: { kind: 'list', symbols: ['NVDA'] }, ...more });
  const jump = { [at(open)]: [100, 100, 95, 96] } as Record<number, [number, number, number, number]>;

  it('fills a stop at the worst price of the candle in which the outside price returns', () => {
    const r = test(spec({ exit: { unit: 'price', stop: { pct: 2 } } }), { NVDA: history(setup(count, 3, jump, from)) });
    assert.deepEqual([r.trades[0]!.reason, r.trades[0]!.exit, r.trades[0]!.closedAt], ['stop', 95, open + QUARTER]);
  });
  it('still guards a position on Saturday, at three times the cost', () => {
    const saturday = { [at(close) + 10]: [100, 100, 97, 97] } as Record<number, [number, number, number, number]>;
    const r = test(spec({ exit: { unit: 'price', stop: { pct: 2 } } }), { NVDA: history(setup(count, 3, saturday, from)) }, { NVDA: [[1000, 10]] });
    near(r.trades[0]!.exit, 100 * 1.001 * 0.98 * (1 - 0.003));
  });
  it('opens nothing on the weekend, but acts on the last bar before the close', () => {
    const quiet = test(spec(), { NVDA: history(setup(count, at(close) + 5, {}, from)) });
    assert.equal(quiet.openAtEnd.length, 0);
    const last = test(spec(), { NVDA: history(setup(count, at(close) - 1, {}, from)) });
    assert.equal(last.openAtEnd[0]!.openedAt, close);
  });
  it('with `always`, an order at the reopening fills after the jump', () => {
    const always = spec({ limits: { maxPositions: 1, marketHours: 'always', cooldownHours: 100 } });
    const r = test(always, { NVDA: history(setup(count, at(open) - 1, jump, from)) });
    assert.deepEqual([r.openAtEnd[0]!.entry, r.openAtEnd[0]!.openedAt], [96, open + QUARTER]);
    const out = test({ ...always, exit: { unit: 'price', maxHoldHours: 10 } }, { NVDA: history(setup(count, at(open) - 41, jump, from)) });
    assert.deepEqual([out.trades[0]!.exit, out.trades[0]!.closedAt], [96, open + QUARTER]);
  });
  it('walks 1h candles for the whole card while a stock has nothing finer', () => {
    const start = Date.UTC(2026, 0, 6), hours = 48;
    const coarse = Array.from({ length: hours }, (_, i): Candle => [start + i * HOUR, i === 5 ? 99 : 100, 100, i === 5 ? 99 : 100, 100]);
    const fine = flat(24 * 4, 100, start + 24 * HOUR);
    const data = { NVDA: history(fine, { coarse: series(coarse) }), BTC: history(flat(hours * 4, 100, start)) };
    const both = card({ symbols: ['NVDA', 'BTC'], timeframe: '1h', exit: { unit: 'price', maxHoldHours: 1.5 }, sizing: { marginPct: 40, leverage: 1 }, limits: { maxPositions: 2 } });
    const r = test(both, data);
    assert.equal(r.hourlyClockUntil, start + 24 * HOUR);
    // 1.5 hours are first seen at a full hour.
    assert.deepEqual(r.trades.map((t) => [t.openedAt, t.closedAt]), [[start + 6 * HOUR, start + 8 * HOUR]]);
    assert.ok(backtestFacts(both, data, r).some((x) => x.startsWith('Exits were checked on 1h bars until')));
    // A 15m card on the stock starts with its 15m candles.
    assert.ok(test(card({ symbols: ['NVDA'] }), data).period!.from >= start + 24 * HOUR);
  });
});

describe('strategy engine: size and limits', () => {
  const two = { BTC: history(setup(20, 3)), ETH: history(setup(20, 3)) };
  it('sizes by share, by amount and by risk', () => {
    const size = (sizing: Spec['sizing'], exit: Spec['exit'] = { unit: 'price', stop: { pct: 4 } }) => test(long1x({ sizing, exit }), { BTC: history(setup(20, 3)) }, FREE).openAtEnd[0]!;
    const value = (p: { gain: number }) => -p.gain / FEE;
    near(value(size({ marginPct: 20, leverage: 3 })), 600);
    near(value(size({ marginUsd: 70, leverage: 2 })), 140);
    near(value(size({ riskPct: 2, maxLeverage: 5 })), 500);
    near(value(size({ riskPct: 5, maxLeverage: 2 })), 1250);
    near(value(size({ riskPct: 5, maxLeverage: 1 })), 950, 'never more than the leverage allows');
  });
  it('makes an order smaller when there is less margin, or leaves it', () => {
    const spec = card({ symbols: ['BTC', 'ETH'], sizing: { marginUsd: 700, leverage: 1 }, limits: { maxPositions: 2 } });
    const r = test(spec, two);
    near(-r.openAtEnd[0]!.gain / FEE, 700);
    assert.ok(-r.openAtEnd[1]!.gain / FEE < 300);
    assert.equal(refused(test({ ...spec, sizing: { marginUsd: 995, leverage: 1 } }, two), 'too_small'), 1);
  });
  it('gives free places to the strongest market, else in the order of the card', () => {
    const data = { BTC: history(setup(20, 3)), ETH: history(setup(20, 3, { 3: [100, 105, 100, 105] })), SOL: history(setup(20, 3, { 3: [100, 100, 98, 98] })) };
    const spec = card({ symbols: ['BTC', 'ETH', 'SOL'], direction: 'both', entry: [[c('vs_basket', { hours: 0.25, gapPct: 1 })]], sizing: { marginPct: 10, leverage: 1 } });
    const r = test(spec, data);
    assert.deepEqual([r.openAtEnd[0]!.symbol, refused(r, 'slots')], ['ETH', 2], 'SOL twice: with ETH, and when ETH falls back');
    assert.equal(test(card({ symbols: ['ETH', 'BTC'], sizing: { marginPct: 10, leverage: 1 } }), two).openAtEnd[0]!.symbol, 'ETH');
  });
  it('holds back entries by side, by day, by daily loss and after losses', () => {
    const sized = { sizing: { marginPct: 10, leverage: 1 }, symbols: ['BTC', 'ETH'] as const };
    assert.equal(refused(test(card({ ...sized, limits: { maxPositions: 2, maxSameSide: 1 } }), two), 'side_slots'), 1);
    assert.equal(refused(test(card({ ...sized, limits: { maxPositions: 2, maxEntriesPerDay: 1 } }), two), 'day_limit'), 1);
    // Up candles at 3, 10 and 100; the first trade loses 2 % of price at 5x.
    const again = setup(200, 3, { 6: [100, 100, 97, 97], 10: [99.9, 100, 99.9, 100], 100: [99.9, 100, 99.9, 100], 101: [100, 100, 100, 100] });
    const lossy = { exit: { unit: 'price', stop: { pct: 2 }, takeProfit: 50 }, sizing: { marginPct: 90, leverage: 5 } } as const;
    const daily = test(card({ ...lossy, limits: { maxPositions: 1, dailyLossPct: 5 } }), { BTC: history(again) });
    assert.deepEqual([refused(daily, 'daily_loss'), daily.openAtEnd[0]!.openedAt], [1, T0 + 101 * QUARTER]);
    const twice = setup(200, 3, { 6: [100, 100, 97, 97], 10: [99.9, 100, 99.9, 100], 12: [100, 100, 97, 97], 14: [99.9, 100, 99.9, 100], 40: [99.9, 100, 99.9, 100] });
    const pause = test(card({ ...lossy, limits: { maxPositions: 1, pauseAfterLosses: 2, pauseHours: 5 } }), { BTC: history(twice) });
    assert.deepEqual([pause.trades.length, refused(pause, 'loss_pause'), pause.openAtEnd[0]!.openedAt], [2, 1, T0 + 41 * QUARTER]);
  });
  it('names every signal that did not become a trade, once for each stretch', () => {
    const up = (at: number[]) => { const out = flat(20); for (const i of at) out[i] = [out[i]![0], 99.9, 100, 99.9, 100]; return out; };
    const r = test(card({ symbols: ['BTC', 'ETH'], sizing: { marginPct: 10, leverage: 1 } }), { BTC: history(up([3, 4])), ETH: history(up([3, 4, 5, 9])) });
    const at = (i: number) => T0 + (i + 1) * QUARTER;
    // BTC is open since the bar before: its second signal says nothing new and is no row.
    assert.deepEqual(r.skipped, [
      { symbol: 'ETH', side: 'long', reason: 'slots', from: at(3), to: at(5), bars: 3 },
      { symbol: 'ETH', side: 'long', reason: 'slots', from: at(9), to: at(9), bars: 1 },
    ]);
    assert.equal(skippedFact(r), '2 signals not taken: 2 no free place.');
    assert.equal(skippedFact(test(card(), { BTC: history(up([3])) })), null);
  });
  it('stops the run at the drawdown limit after a stop loss too, when nothing is open any more', () => {
    const spec = card({ exit: { unit: 'price', stop: { pct: 5 } }, sizing: { marginPct: 95, leverage: 5 }, limits: { maxPositions: 1, drawdownStopPct: 20 } });
    const r = test(spec, { BTC: history(setup(60, 3, { 6: [100, 100, 95, 95], 7: [95, 95, 95, 95], 20: [94, 95, 94, 95] })) });
    assert.deepEqual([r.trades.map((t) => t.reason), r.ended], [['stop'], { reason: 'drawdown_stop', at: T0 + 7 * QUARTER }]);
    near(r.holdPct!, -5, 'the comparison ends with the run');
  });
  it('stops the run at the drawdown limit', () => {
    const spec = card({ sizing: { marginPct: 95, leverage: 5 }, limits: { maxPositions: 1, drawdownStopPct: 20 } });
    const r = test(spec, { BTC: history(setup(60, 3, { 6: [100, 100, 95, 95], 7: [95, 95, 95, 95] })) });
    assert.deepEqual([r.trades.map((t) => t.reason), r.ended], [['drawdown_stop'], { reason: 'drawdown_stop', at: T0 + 7 * QUARTER }]);
  });
});

describe('strategy engine: scans', () => {
  it('ranks once a day on the numbers of the day before', () => {
    const days = 4, count = days * 96;
    const t = Float64Array.from({ length: days }, (_, i) => T0 + i * DAY);
    const up = flat(count).map((k, i): Candle => (i % 8 === 0 ? [k[0], 99.9, 100, 99.9, 100] : k as unknown as Candle));
    const coin = (usd: number[]) => history(up, { volume: { '1d': { t, usd: Float64Array.from(usd) } } });
    const data = { BTC: coin([9e6, 1e6, 9e6, 9e6]), ETH: coin([5e6, 8e6, 5e6, 5e6]), SOL: coin([1e6, 1e6, 1e6, 1e6]) };
    const spec: Spec = { ...card({ exit: { unit: 'price', maxHoldHours: 1 }, sizing: { marginPct: 30, leverage: 1 } }), universe: { kind: 'scan', top: 1, rankBy: 'volume', minVolumeUsd: 2e6, minOpenInterestUsd: 1 } };
    const r = test(spec, data);
    const byDay = new Map<number, Set<string>>();
    for (const x of r.trades) { const d = Math.floor((x.openedAt - T0) / DAY); byDay.set(d, (byDay.get(d) ?? new Set()).add(x.symbol)); }
    assert.deepEqual([...byDay].map(([d, s]) => [d, [...s]]), [[1, ['BTC']], [2, ['ETH']], [3, ['BTC']]]);
    assert.equal(r.daysWithoutOpenInterest, 4);
    assert.ok(backtestFacts(spec, data, r).includes('Open interest filter not applied on 4 days without data.'));
    assert.equal(test({ ...spec, universe: { ...spec.universe, minVolumeUsd: 1e9 } as Spec['universe'] }, data).trades.length, 0);
  });
});

describe('strategy engine: whole runs', () => {
  const from = Date.UTC(2026, 1, 1), coins = ['BTC', 'ETH', 'SOL', 'ZEC', 'HYPE', 'NEAR', 'PUMP', 'ENA', 'ONDO', 'GOLD', 'NVDA'] as const;
  const costs = Object.fromEntries(coins.map((s, i) => [s, [[1000, 1 + i], [5000, 2 + 2 * i]]])) as Costs;
  const world = (seed: number, swing: number): Histories => Object.fromEntries(coins.map((s, i) => {
    const count = 96 * 40;
    return [s, history(walk(seed * 100 + i, count, from, 100, swing), { funding: { t: Float64Array.from({ length: count / 4 }, (_, k) => from + (k + 1) * HOUR), rate: Float64Array.from({ length: count / 4 }, (_, k) => 0.0002 * Math.sin(k / 5 + i)) } })];
  }));
  const any = (seed: number): Spec => {
    const next = random(seed), pick = <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)]!;
    const leverage = pick([1, 3, 5, 5]), maxPositions = pick([1, 2, 4]);
    const risk = next() < 0.3;
    return card({
      symbols: coins, timeframe: pick(['15m', '1h', '4h']), direction: pick(['long', 'short', 'both']),
      entry: [[pick([c('breakout', { bars: 10, mode: 'with' }), c('rsi_turn', { period: 7, low: 30, high: 70 }), c('candle', {}), c('ma_cross', { ma: 'ema', fast: 3, slow: 9 })])]],
      exit: {
        unit: pick(['price', 'margin']), ...(risk || next() < 0.25 ? { stop: pick([{ pct: 2 }, { atr: 2 }, { pct: 30 }]) } : {}), ...(next() < 0.4 ? { takeProfit: 4 } : {}),
        ...(next() < 0.4 ? { trail: { pct: 1.5, after: 2 } } : {}), ...(next() < 0.4 ? { locks: [{ at: 2, keep: 30 }, { at: 5, keep: 70 }] } : {}), ...(next() < 0.6 ? { maxHoldHours: 36 } : {}),
        ...(next() < 0.3 ? { when: [{ ...c('candle', {}), is: 'opposite' as const }] } : {}),
      },
      sizing: risk ? { riskPct: 3, maxLeverage: leverage } : { marginPct: 95 / maxPositions, leverage },
      limits: { maxPositions, ...(next() < 0.3 ? { cooldownHours: 3 } : {}), ...(next() < 0.3 ? { drawdownStopPct: 40 } : {}), ...(next() < 0.5 ? { marketHours: 'always' as const } : {}) },
    });
  };
  it('accounts for every dollar in 60 random runs', () => {
    let trades = 0, liquidations = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const spec = any(seed), data = world(seed % 5, seed % 2 ? 0.006 : 0.06);
      const r = test(spec, data, costs);
      const label = `seed ${seed}`;
      near(r.endEquity, 1000 + r.trades.reduce((s, t) => s + t.pnl, 0) + r.openAtEnd.reduce((s, p) => s + p.gain, 0), label);
      assert.ok(r.endEquity >= 0 && r.maxDrawdownPct >= 0 && r.maxDrawdownPct <= 100, label);
      assert.ok(r.maxDrawdownPct >= -r.returnPct - 1e-9, label);
      near(r.quarters.reduce((x, q) => x * (1 + q.returnPct / 100), 1000), r.endEquity, label);
      assert.ok(r.trades.every((t) => t.closedAt > t.openedAt || t.reason === 'signal'), label);
      const max = spec.limits.maxPositions;
      for (const t of r.trades) assert.ok(r.trades.filter((x) => x.openedAt <= t.openedAt && x.closedAt > t.openedAt).length <= max, label);
      assert.deepEqual(test(spec, data, costs), r, 'the same card gives the same result');
      trades += r.trades.length; liquidations += r.liquidations;
    }
    assert.ok(trades > 5000 && liquidations > 5, `${trades} trades, ${liquidations} liquidations`);
  });
  it('agrees with a second, simpler walk over one market', () => {
    // Written apart from the engine: one coin, one position, 15m card, whole account, exits and money by hand.
    let seen = 0, liquidations = 0;
    for (let seed = 1; seed <= 120; seed++) {
      const next = random(seed * 31), L = [1, 3, 5][seed % 3]!, unit = seed % 2 ? 'price' as const : 'margin' as const;
      let stop = next() < 0.6 ? 1 + next() * 6 : 0; const target = next() < 0.5 ? 1 + next() * 8 : 0, hold = next() < 0.5 ? Math.ceil(next() * 60) / 4 : 0; let trail = next() < 0.4 ? 0.5 + next() * 2 : 0;
      const locks = next() < 0.4 ? [{ at: 1, keep: 0 }, { at: 3, keep: 60 }] : [];
      if (seed % 6 === 2) { stop = 0; trail = 0; locks.length = 0; } // 5x and nothing against a loss
      const candles = walk(seed, 3000, T0, 100, seed % 2 ? 0.004 : 0.03);
      const rates = candles.filter((x) => x[0] % HOUR === 0).map((x) => [x[0], 0.0003 * (next() - 0.4)] as const);
      const spec = card({
        symbols: ['HYPE'], direction: 'both', sizing: { marginPct: 90, leverage: L },
        exit: { unit, ...(stop ? { stop: { pct: stop } } : {}), ...(target ? { takeProfit: target } : {}), ...(trail ? { trail: { pct: trail } } : {}), ...(locks.length ? { locks } : {}), ...(hold ? { maxHoldHours: hold } : {}) },
        entry: [[c('price_move', { pct: 0.3, hours: 0.5, mode: 'with' })]], limits: { maxPositions: 1 },
      });
      const got = test(spec, { HYPE: history(candles, { funding: { t: Float64Array.from(rates, (x) => x[0]), rate: Float64Array.from(rates, (x) => x[1]) } }) }, { HYPE: [[1, 6]] });

      const scale = unit === 'margin' ? L : 1, slip = 6 / 1e4, rate = new Map(rates);
      let money = 1000;
      let pos: { d: number; size: number; entry: number; at: number; stop: number; target: number; best: number; paid: number; kind: string } | null = null;
      const expected: [number, number, string, number][] = [];
      const out = (price: number, at: number, why: string, charge = FEE, slips = slip) => {
        const p = pos!, x = price * (1 - p.d * slips), fee = p.size * x * charge;
        const gain = p.d * p.size * (x - p.entry);
        const kept = Math.max(0, money + gain - fee);
        expected.push([p.at, at, why, x]);
        money = kept; pos = null;
      };
      for (let i = 2; i < candles.length && money >= 10; i++) {
        const [t, o, h, l, close] = candles[i]!, end = t + QUARTER;
        if (pos && t % HOUR === 0) money -= pos.d * pos.size * candles[i - 1]![4] * rate.get(t)!;
        if (pos && money + pos.d * pos.size * (o - pos.entry) < (pos.size * o) / 20) out(o, t, 'liquidation', 10 / 1e4, 0);
        let waits = 0; // after an exit by time the same side waits for the next candle
        if (pos && hold && t - pos.at >= hold * HOUR) { waits = pos.d; out(o, t, 'max_hold'); }
        const move = i >= 3 ? candles[i - 1]![4] / candles[i - 3]![4] - 1 : 0, d = move >= 0.003 ? 1 : move <= -0.003 ? -1 : 0;
        if (!pos && d && d !== waits && money >= 10) {
          const margin = Math.min(money * 0.9, money / (1 + L * (FEE + slip))), entry = o * (1 + d * slip), size = (margin * L) / entry;
          if (margin >= 10) {
            money -= margin * L * FEE;
            pos = { d, size, entry, at: t, stop: stop ? entry * (1 - (d * stop) / scale / 100) : Number.NaN, target: target ? entry * (1 + (d * target) / scale / 100) : Number.NaN, best: entry, paid: 0, kind: 'stop' };
            const first = entry * (1 - (d * trail) / scale / 100);
            if (trail && !(d * (first - pos.stop) <= 0)) { pos.stop = first; pos.kind = 'trail'; }
          }
        }
        if (!pos) continue;
        const bad = pos.d > 0 ? l : h, good = pos.d > 0 ? h : l;
        const hit = pos.d * (bad - pos.stop) <= 0;
        const stopAt = pos.d * (o - pos.stop) < 0 ? o : pos.stop;
        const worst = hit ? stopAt : bad;
        if (money + pos.d * pos.size * (worst - pos.entry) < (pos.size * worst) / 20) { out(worst, end, 'liquidation', 10 / 1e4, 0); continue; }
        if (hit) { out(stopAt, end, pos.kind); continue; }
        if (pos.d * (good - pos.target) >= 0) { out(pos.target, end, 'target'); continue; }
        if (pos.d * (good - pos.best) > 0) pos.best = good;
        const gain = (pos.d * (pos.best - pos.entry)) / pos.entry * 100 * scale;
        for (const lock of locks) if (gain + 1e-9 >= lock.at) {
          const price = pos.entry * (1 + (pos.d * gain * lock.keep) / 100 / scale / 100);
          if (!(pos.d * (price - pos.stop) <= 0)) { pos.stop = price; pos.kind = 'lock'; }
        }
        if (trail) { const price = pos.best * (1 - (pos.d * trail) / scale / 100); if (!(pos.d * (price - pos.stop) <= 0)) { pos.stop = price; pos.kind = 'trail'; } }
        if (money + pos.d * pos.size * (close - pos.entry) < 10) break;
      }
      const label = `seed ${seed}`;
      const real = got.trades.filter((x) => x.reason !== 'out_of_funds');
      assert.deepEqual(real.map((x) => [x.openedAt, x.closedAt, x.reason]), expected.map((x) => x.slice(0, 3)), label);
      real.forEach((x, i) => near(x.exit, expected[i]![3], label));
      if (!got.openAtEnd.length && real.length === got.trades.length) near(got.endEquity, money, label);
      seen += real.length; liquidations += got.liquidations;
    }
    assert.ok(seen > 5000 && liquidations > 10, `${seen} trades, ${liquidations} liquidations`);
  });
  it('runs the nine tested strategies, each with trades and accounts that add up', () => {
    // The seven templates and the two that compare markets.
    const compare = (id: string, more: Parameters<typeof card>[0]) => ({ id, spec: card({ exit: { unit: 'margin', stop: { pct: 8 }, maxHoldHours: 96 }, ...more }) });
    const nine = [
      ...TEMPLATES,
      compare('leader-rotation', { symbols: ['BTC', 'ETH', 'SOL', 'HYPE'], timeframe: '4h', entry: [[c('leader', { hours: 64, minMovePct: 1, minLeadPct: 1.5 })]], sizing: { marginPct: 20, leverage: 3 }, limits: { maxPositions: 1 } }),
      compare('strong-vs-weak', { symbols: NINE, timeframe: '1h', direction: 'both', entry: [[c('vs_basket', { hours: 6, gapPct: 3 })]], sizing: { marginPct: 10, leverage: 5 }, limits: { maxPositions: 8 } }),
    ];
    assert.equal(nine.length, 9);
    const from = Date.UTC(2025, 9, 1), days = 200;
    // Market League ranks all coins. The first nine are those the others trade.
    const data: Histories = Object.fromEntries([...NINE, ...COINS.filter((m) => !(NINE as readonly string[]).includes(m))].map((symbol, i) => {
      const next = random(i + 900), hours = days * 24;
      const usd = Float64Array.from({ length: hours }, () => 1e6 * (next() < 0.15 ? 4 : 0.5 + next()));
      return [symbol, history(walk(i + 70, days * 96, from, 100, 0.012), { volume: { '1h': { t: usd.map((_, k) => from + k * HOUR), usd } } })];
    }));
    for (const { id, spec } of nine) {
      const parsed = parseSpec(spec);
      assert.ok(parsed.ok, id);
      const r = test(parsed.spec, data, Object.fromEntries(COINS.map((m) => [m, [[1000, 3]]])));
      assert.ok(r.trades.length >= 3, `${id}: ${r.trades.length} trades`);
      near(r.endEquity, 1000 + r.trades.reduce((sum, t) => sum + t.pnl, 0) + r.openAtEnd.reduce((sum, p) => sum + p.gain, 0), id);
      assert.ok(r.maxDrawdownPct >= -r.returnPct - 1e-9 && r.maxDrawdownPct <= 100, id);
      assert.ok(r.feesUsd > 0 && r.slippageUsd > 0, id);
      assert.deepEqual(r.markets.map((m) => m.readyAt !== null), r.markets.map(() => true), id);
    }
  });
  it('Trend Keeper stays in every market and turns at the moment the averages do', () => {
    const { spec } = TEMPLATES.find((t) => t.id === 'trend-keeper')!, markets = ['BTC', 'ETH', 'SOL'] as const;
    const r = test(spec, Object.fromEntries(markets.map((m, i) => [m, history(walk(i + 40, 96 * 150, T0, 100, 0.006))])));
    for (const m of markets) {
      const mine = r.trades.filter((t) => t.symbol === m).sort((a, b) => a.openedAt - b.openedAt), last = r.openAtEnd.filter((p) => p.symbol === m);
      assert.ok(mine.length >= 5, `${m}: ${mine.length} trades`); assert.equal(last.length, 1, m);
      const all = [...mine, ...last];
      mine.forEach((t, i) => { assert.equal(t.reason, 'signal', m); assert.equal(all[i + 1]!.openedAt, t.closedAt, `${m} ${i}: no gap`); assert.notEqual(all[i + 1]!.side, t.side, `${m} ${i}: the other side`); });
    }
  });
  it('states the facts', () => {
    const from = T0 - 29 * DAY;
    const data = world(3, 0.006);
    const spec = card({ symbols: ['BTC', 'ETH'] });
    const some: Histories = { BTC: { ...data.BTC!, outside: [{ name: 'Binance', from: from - 9 * DAY, until: from + 5 * DAY }] } };
    const r = test(spec, some, costs);
    assert.deepEqual(backtestFacts(spec, some, r), [
      'Backtest, 1 Feb 2026 to 13 Mar 2026. Fees, slippage and funding included.', 'ETH has not enough history and took no part.', 'BTC prices before 6 Feb 2026 from Binance.',
    ]);
    const none = test(spec, {}, costs);
    assert.deepEqual([none.period, none.returnPct, none.trades.length], [null, 0, 0]);
  });
});

describe('a closing time', () => {
  const run = (params: Spec['entry'][number][number]['params']) => runBacktest(card({
    entry: [[c('price_vs_ma', { ma: 'ema', period: 20 })]], exit: { unit: 'price', stop: { pct: 5 }, when: [{ ...c('session', params), is: 'gone' }] },
  }), { BTC: history(walk(7, 96 * 21)) }, { from: T0 + DAY, to: T0 + 21 * DAY, costs: FREE });
  const all = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

  it('closes once and does not open again before the hours are over', () => {
    const r = run({ days: all.filter((d) => d !== 'fri'), fromHour: 0, toHour: 24, zone: 'utc' });
    assert.ok(r.trades.length > 0 && r.skipped.some((x) => x.reason === 'closing'));
    // The bar that closes at midnight ends Thursday and starts Friday.
    assert.deepEqual(r.trades.filter((t) => new Date(t.openedAt).getUTCDay() === 5), []);
    assert.ok(r.trades.every((t) => t.closedAt - t.openedAt > QUARTER || t.reason !== 'signal' || new Date(t.closedAt).getUTCDay() === 5));
  });
  it('an hour of the day', () => {
    const r = run({ days: all, fromHour: 22, toHour: 21, zone: 'utc' });
    assert.ok(r.trades.length > 0);
    assert.deepEqual(r.trades.filter((t) => new Date(t.openedAt).getUTCHours() === 21), []);
    assert.ok(r.trades.some((t) => t.reason === 'signal' && new Date(t.closedAt).getUTCHours() === 21 && new Date(t.closedAt).getUTCMinutes() === 0));
  });
});
