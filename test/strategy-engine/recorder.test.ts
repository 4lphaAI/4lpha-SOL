// The parts of the recorder that work without the network.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HOUR, QUARTER } from '../../packages/strategy-engine/index.ts';
import { bookCost, toCandles, toHistory, type Recorded } from '../../src/lab/record.ts';

const T0 = Date.UTC(2026, 0, 5);
const bar = (i: number, extra: Record<string, unknown> = {}) => ({ time: T0 + i * QUARTER, open: 1, high: 1, low: 1, close: 1, markOpen: 10 + i, markHigh: 12 + i, markLow: 9 + i, markClose: 11 + i, isFinal: true, ...extra });

describe('strategy recorder', () => {
  it('keeps closed mark price candles once, in order, and names what came from another venue', () => {
    const page = (...bars: unknown[]) => ({ bars });
    const got = toCandles([
      page(bar(2), bar(0, { externalSource: 'binance' }), bar(1, { externalSource: 'binance' })),
      page(bar(2), bar(3), bar(4, { externalSource: 'hyperliquid' }), bar(5), bar(6, { isFinal: false }), { ...bar(7), time: T0 + 7 * QUARTER + 1 }, bar(9), null),
      null, { bars: 'none' },
    ], QUARTER, T0, T0 + 9 * QUARTER);
    assert.deepEqual(got.bars.map((x) => (x[0] - T0) / QUARTER), [0, 1, 2, 3, 4, 5]);
    assert.deepEqual(got.bars[2], [T0 + 2 * QUARTER, 12, 14, 11, 13]);
    assert.deepEqual(got.outside, [
      { name: 'binance', from: T0, until: T0 + 2 * QUARTER }, { name: 'hyperliquid', from: T0 + 4 * QUARTER, until: T0 + 5 * QUARTER },
    ]);
    assert.throws(() => toCandles([page(bar(0, { markLow: 0 }))], QUARTER, T0, T0 + HOUR), /bad number/);
    assert.throws(() => toCandles([page(bar(0, { markClose: undefined }))], QUARTER, T0, T0 + HOUR), /bad number/);
  });
  it('measures an order against the middle of the book, on the dearer side', () => {
    // Middle 100. Selling 1,000 USD stays at 99.9; buying takes 500 USD at 100.1 and the rest at 100.6.
    const book = { bids: [[99.9, 1000], [99, 1000]], asks: [[100.6, 1000], [100.1, 500 / 100.1]] };
    const bought = 500 / 100.1 + 500 / 100.6;
    const [small, large] = bookCost('X', book);
    assert.deepEqual([small![0], large![0]], [1_000, 5_000]);
    assert.equal(small![1], Math.round((1_000 / bought / 100 - 1) * 1e6) / 100);
    assert.ok(large![1] > small![1]);
    assert.throws(() => bookCost('X', { bids: [[99.9, 1]], asks: [[100.1, 1000]] }), /too thin/);
    assert.throws(() => bookCost('X', { bids: [], asks: [] }), /empty/);
    assert.throws(() => bookCost('X', null), /no order book/);
  });
  it('leaves out Binance prices unless asked, and names every other venue', () => {
    const recorded: Recorded = {
      savedAt: T0, coarse: [[T0 - 2 * HOUR, 1, 1, 1, 1]], fine: [0, 1, 2, 3].map((i) => [T0 + i * QUARTER, 1, 1, 1, 1] as const),
      outside: [{ name: 'binance', from: T0 - 2 * HOUR, until: T0 + QUARTER }, { name: 'hyperliquid', from: T0 + 2 * QUARTER, until: T0 + 3 * QUARTER }],
      funding: [[T0 + HOUR, 0.1]], outsideFunding: [[T0, 0.2]], volume: { '1h': [[T0, 5]] }, cost: [[1_000, 1]],
    };
    const own = toHistory(recorded, false), all = toHistory(recorded, true);
    assert.deepEqual([...own.fine!.t], [T0 + QUARTER, T0 + 2 * QUARTER, T0 + 3 * QUARTER]);
    assert.equal(own.coarse, undefined);
    assert.deepEqual(own.outside, [recorded.outside[1]]);
    const split = [{ name: 'lighter', from: T0, until: T0 + HOUR }, { name: 'lighter', from: T0 + HOUR, until: T0 + 2 * HOUR }];
    assert.deepEqual(toHistory({ ...recorded, outside: split }, false).outside, [{ name: 'lighter', from: T0, until: T0 + 2 * HOUR }]);
    assert.deepEqual([[...own.funding!.rate], [...all.funding!.rate]], [[0.2, 0.1], [0.2, 0.1]]);
    assert.deepEqual([all.fine!.t.length, all.coarse!.t.length, all.outside!.length, all.ownFundingFrom], [4, 1, 2, T0 + HOUR]);
    assert.deepEqual([...own.volume!['1h']!.usd], [5]);
  });
});
