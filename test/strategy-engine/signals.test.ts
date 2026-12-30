import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BLOCKS, computeSignals, parseSpec, runBacktest, series, type BlockName, type Condition, type Histories, type History, type MarketSignals, type Params, type Spec } from '../../packages/strategy-engine/index.ts';
import { c, card, DAY, flat, FREE, history, HOUR, QUARTER, T0, walk, type Candle } from './support.ts';

const on = (s: MarketSignals, side = 1) => [...s.entry].flatMap((v, i) => (v === side ? [(s.bars.end[i]! - T0) / QUARTER] : []));
const one = (spec: Spec, data: Histories) => computeSignals(spec, data)[0]!;
/** Flat at 100 with some closes changed, by candle number. */
const path = (count: number, changes: Record<number, number>): Candle[] => {
  const out = flat(count);
  for (const [i, v] of Object.entries(changes)) { const k = out[Number(i)]!; k[4] = v; k[2] = Math.max(k[1], v); k[3] = Math.min(k[1], v); }
  return out;
};
const breakout = (bars: number, more: Partial<Condition> = {}) => c('breakout', { bars, mode: 'with' }, more);

describe('strategy engine: how a card reads its conditions', () => {
  it('keeps an event for the bars of `within`, until the opposite event', () => {
    const data = { BTC: history(path(30, { 10: 101 })) };
    assert.deepEqual(on(one(card({ entry: [[breakout(3)]] }), data)), [11]);
    assert.deepEqual(on(one(card({ entry: [[breakout(3, { within: 2 })]] }), data)), [11, 12, 13]);
    const turned = { BTC: history(path(30, { 10: 101, 11: 99 })) };
    const s = one(card({ direction: 'both', entry: [[breakout(3, { within: 2 })]] }), turned);
    assert.deepEqual([on(s), on(s, -1)], [[11], [12, 13, 14]]);
  });

  it('counts an event of a higher timeframe once, on the card bar that closes with it', () => {
    const data = { BTC: history(path(64, { 23: 101 })) };
    // The 1h bar 5:00 to 6:00 closes above the three before it, at candle 24.
    assert.deepEqual(on(one(card({ entry: [[breakout(3, { timeframe: '1h' })]] }), data)), [24]);
    assert.deepEqual(on(one(card({ entry: [[breakout(3, { timeframe: '1h', within: 1 })]] }), data)), [24, 25, 26, 27, 28]);
    // A state of the higher timeframe holds until its next bar closes.
    assert.deepEqual(on(one(card({ entry: [[c('candle', {}, { timeframe: '1h' })]] }), data)), [24, 25, 26, 27]);
  });

  it('takes an event that fell just before a card bar, and forgets one from a closed weekend', () => {
    const from = Date.UTC(2026, 0, 9); // Friday; the stock sleeps from Saturday 01:00 UTC to Monday 01:00 UTC
    const entries = (jump: number, more: Partial<Condition>) => {
      const btc = flat(96 * 4, 100, from);
      for (let i = jump; i < btc.length; i++) btc[i] = [btc[i]![0], 101, 101, 101, 101];
      const s = one(card({ symbols: ['NVDA'], entry: [[breakout(3, { symbol: 'BTC', ...more })]] }), { NVDA: history(flat(96 * 4, 50, from)), BTC: history(btc) });
      return [...s.entry].flatMap((v, i) => (v ? [new Date(s.bars.end[i]!).toISOString().slice(0, 16)] : []));
    };
    const monday = 3 * 96;
    assert.deepEqual(entries(96 + 40, {}), [], 'Saturday');
    assert.deepEqual(entries(96 + 40, { timeframe: '4h' }), []);
    assert.deepEqual(entries(96 + 40, { timeframe: '4h', within: 5 }), []);
    assert.deepEqual(entries(monday + 2, { timeframe: '1h' }), ['2026-01-12T01:15'], 'closed at 01:00, the first stock bar at 01:15');
    assert.deepEqual(entries(monday + 2, {}), [], 'closed at 00:45, more than one 15m bar before');
    assert.deepEqual(entries(monday + 2, { within: 2 }), ['2026-01-12T01:15']);
  });
  it('does not take an event from before the first bar of a market', () => {
    const btc = flat(96 * 3, 100);
    for (let i = 50; i < btc.length; i++) btc[i] = [btc[i]![0], 101, 101, 101, 101];
    const at = (first: number) => on(one(card({ symbols: ['ETH'], entry: [[breakout(3, { symbol: 'BTC', timeframe: '4h' })]] }), { ETH: history(flat(96, 50, T0 + first * QUARTER)), BTC: history(btc) }));
    // The 4h bar with the jump closes after 64 quarter hours.
    assert.deepEqual([at(96), at(64), at(63)], [[], [], [64]]);
  });

  it('reads another market for all markets of the card', () => {
    const data = { ETH: history(path(10, { 3: 101 })), SOL: history(path(10, { 3: 99 })), BTC: history(path(10, { 3: 101 })) };
    const s = computeSignals(card({ symbols: ['ETH', 'SOL'], entry: [[c('candle', {}, { symbol: 'BTC' })]] }), data);
    assert.deepEqual(s.map((x) => on(x)), [[4], [4]]);
  });

  it('lets the first setup that fires decide, and needs one side only', () => {
    const data = { BTC: history(path(10, { 5: 101 })) };
    const follow = [c('candle', {})], fade = [c('price_move', { pct: 0.5, hours: 0.25, mode: 'against' })];
    assert.deepEqual(on(one(card({ direction: 'both', entry: [follow, fade] }), data)), [6, 7]);
    assert.deepEqual(on(one(card({ direction: 'both', entry: [fade, follow] }), data), -1), [6]);
  });

  it('waits until every block has its history', () => {
    const data = { BTC: history(walk(1, 200)) };
    const s = one(card({ entry: [[c('candle', {})], [c('price_vs_ma', { ma: 'sma', period: 50 })]] }), data);
    assert.equal(s.ready, 49);
    assert.ok(!s.entry.slice(0, 49).some(Boolean));
  });
});

/** Two weeks in which every block can fire, with volume, funding and a stock. */
const world = (): Histories => {
  const from = Date.UTC(2026, 0, 4), count = 96 * 28;
  const make = (seed: number, start: number): History => {
    const candles = walk(seed, count, from, start, 0.006);
    const hours = count / 4;
    const usd = (step: number) => { const every = step / QUARTER; const t = Float64Array.from({ length: count / every }, (_, i) => from + i * step); return { t, usd: t.map((_, i) => 1e6 * (1 + ((i * 7919 + seed) % 13))) }; };
    return history(candles, {
      funding: { t: Float64Array.from({ length: hours }, (_, i) => from + (i + 1) * HOUR), rate: Float64Array.from({ length: hours }, (_, i) => 0.00004 * Math.sin((i + seed) / 9)) },
      volume: { '15m': usd(QUARTER), '1h': usd(HOUR), '4h': usd(4 * HOUR), '1d': usd(DAY) },
    });
  };
  return { BTC: make(11, 100), ETH: make(12, 50), SOL: make(13, 10), NVDA: make(14, 200) };
};
const cut = (data: Histories, known: number): Histories => Object.fromEntries(Object.entries(data).map(([s, d]) => {
  const f = d.fine!, n = f.t.filter((t) => t + QUARTER <= known).length;
  const m = d.funding!.t.filter((t) => t <= known).length;
  return [s, {
    fine: { t: f.t.slice(0, n), o: f.o.slice(0, n), h: f.h.slice(0, n), l: f.l.slice(0, n), c: f.c.slice(0, n) },
    funding: { t: d.funding!.t.slice(0, m), rate: d.funding!.rate.slice(0, m) },
    volume: Object.fromEntries(Object.entries(d.volume!).map(([tf, v]) => { const size = { '15m': QUARTER, '1h': HOUR, '4h': 4 * HOUR, '1d': DAY }[tf]!; const k = v.t.filter((t) => t + size <= known).length; return [tf, { t: v.t.slice(0, k), usd: v.usd.slice(0, k) }]; })),
  }];
}));
const small: Partial<Record<BlockName, Params>> = {
  ma_cross: { ma: 'ema', fast: 3, slow: 8 }, ma_order: { ma: 'sma', fast: 3, slow: 8 }, price_vs_ma: { ma: 'ema', period: 10 }, macd_cross: { fast: 3, slow: 8, signal: 3 }, macd_side: { fast: 3, slow: 8, signal: 3 },
  rsi_turn: { period: 5, low: 40, high: 60 }, rsi_level: { period: 5, low: 40, high: 60, mode: 'extreme' }, breakout: { bars: 5, mode: 'with' }, band_break: { period: 8, width: 1, mode: 'against' },
  band_squeeze: { period: 5, bars: 20, against: 'median', ratio: 0.8 }, atr_calm: { period: 5, bars: 20, ratio: 0.95 }, adx: { period: 5, min: 25, max: 100 }, volume_spike: { bars: 5, ratio: 1.3 },
  price_move: { pct: 0.5, hours: 4, mode: 'with' }, leader: { hours: 4, minMovePct: 0.2, minLeadPct: 0 }, top_bottom: { count: 1, hours: 48, measure: 'move', mode: 'with' }, vs_basket: { hours: 4, gapPct: 0.5 }, funding: { annualPct: 20, avgHours: 6, mode: 'against' }, swing_trend: { bars: 5, steps: 3, mode: 'with' },
};
const params = (block: BlockName): Params => small[block] ?? Object.fromEntries(Object.entries(BLOCKS[block].params).map(([k, d]) => [k, d.def]));

describe('strategy engine: no look ahead', () => {
  const data = world();
  for (const block of Object.keys(BLOCKS) as BlockName[]) {
    it(`${block} says the same when later data does not exist`, () => {
      const across = 'across' in BLOCKS[block], coinsOnly = block === 'volume_spike' || across;
      const higher = 'hours' in BLOCKS[block].params || block === 'session' ? {} : { timeframe: '4h' as const, within: 1 };
      const spec = card({
        symbols: coinsOnly ? ['BTC', 'ETH', 'SOL'] : ['BTC', 'ETH', 'SOL', 'NVDA'], timeframe: '1h', direction: 'both',
        entry: [[c(block, params(block)), ...(BLOCKS[block].sides ? [] : [c('candle', {})])], [c(block, params(block), higher), c('candle', {})]],
        exit: { unit: 'price', stop: { atr: 2 }, when: [{ ...c('macd_side', params('macd_side')), is: 'gone' }] },
        sizing: { marginPct: 20, leverage: 3 }, limits: { maxPositions: 4 },
      });
      assert.deepEqual(parseSpec(spec), { ok: true, spec });
      const all = computeSignals(spec, data);
      assert.ok(all.some((s) => s.entry.some(Boolean)), 'the block fires at least once');
      const whole = runBacktest(spec, data, { from: 0, to: Infinity, costs: FREE });
      for (const known of [Date.UTC(2026, 0, 18, 7), Date.UTC(2026, 0, 23, 21), Date.UTC(2026, 0, 27, 3)]) {
        const part = cut(data, known);
        for (const s of computeSignals(spec, part)) {
          const full = all.find((x) => x.symbol === s.symbol)!, n = s.bars.length;
          assert.ok(n > 24 && n <= full.bars.length);
          for (const key of ['entry', 'rank', 'exitLong', 'exitShort', 'atr'] as const) assert.deepEqual(s[key], full[key]!.slice(0, n), `${s.symbol} ${key}`);
        }
        const early = runBacktest(spec, part, { from: 0, to: Infinity, costs: FREE });
        // An order given at the very end of the data has no bar to fill in, so trades at that instant are left out.
        const before = (x: typeof whole) => x.trades.filter((t) => t.closedAt < known);
        assert.deepEqual(before(early), before(whole), 'the same trades up to then');
      }
    });
  }

  it('changes when the future leaks in, so the check above can fail', () => {
    const spec = card({ symbols: ['BTC'], timeframe: '1h', entry: [[c('candle', {})]] });
    const known = Date.UTC(2026, 0, 18, 7);
    const honest = computeSignals(spec, cut(data, known))[0]!;
    // Each candle carries the price of one hour later.
    const later = walk(11, 96 * 28, Date.UTC(2026, 0, 4) - HOUR, 100, 0.006).slice(4);
    const shifted: Histories = { BTC: { fine: series(later) } };
    const leaking = computeSignals(spec, shifted)[0]!;
    assert.notDeepEqual(honest.entry, leaking.entry.slice(0, honest.bars.length));
  });
});
