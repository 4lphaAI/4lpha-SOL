import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { adx, atr, deviation, ema, macd, previousExtreme, rsi, sma, windowStat } from '../../packages/strategy-engine/indicators.ts';
import { buildBars, series, type Candle } from '../../packages/strategy-engine/bars.ts';
import { evaluate, type BlockInput } from '../../packages/strategy-engine/evaluate.ts';
import { BLOCKS, blockDef, computeSignals, DAYS, outside, type BlockName, type Params } from '../../packages/strategy-engine/index.ts';
import { c, card, HOUR, history, QUARTER, T0, walk } from './support.ts';

const close = (a: number, b: number, message?: string) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${message ?? ''} ${a} against ${b}`);
const f = (...x: number[]) => Float64Array.from(x);
/** Candles from closes; the body starts at the close before. */
const closes = (...x: number[]): Candle[] => x.map((v, i) => { const o = x[i - 1] ?? v; return [T0 + i * QUARTER, o, Math.max(o, v), Math.min(o, v), v]; });
const run = (block: BlockName, params: Params, candles: readonly Candle[], more: Partial<BlockInput> = {}) => {
  const bars = buildBars('crypto', 'open', '15m', { fine: series(candles) });
  const full = Object.fromEntries(Object.entries(blockDef(block).params).map(([k, d]) => [k, d.def]));
  return evaluate(block, { ...full, ...params }, { bars, barHours: 0.25, ...more });
};
const on = (x: Uint8Array) => [...x].flatMap((v, i) => (v ? [i] : []));

describe('strategy engine: indicators', () => {
  const candles = walk(7, 400), [h, l, x] = [2, 3, 4].map((i) => Float64Array.from(candles, (k) => k[i]!)) as [Float64Array, Float64Array, Float64Array];
  it('matches plain definitions', () => {
    close(ema(f(1, 2, 3), 3)[2]!, 2.25);
    assert.deepEqual([...sma(f(1, 2, 3, 4), 2)], [Number.NaN, 1.5, 2.5, 3.5]);
    close(deviation(f(2, 4, 4, 4, 5, 5, 7, 9), 8)[7]!, 2);
    const at = 200, n = 30;
    close(sma(x, n)[at]!, x.slice(at - n + 1, at + 1).reduce((a, b) => a + b) / n);
    close(previousExtreme(h, n, true)[at]!, Math.max(...h.slice(at - n, at)));
    close(previousExtreme(l, n, false)[at]!, Math.min(...l.slice(at - n, at)));
    for (const size of [30, 31]) {
      const w = [...x.slice(at - size + 1, at + 1)].sort((a, b) => a - b);
      close(windowStat(x, size, 'median')[at]!, size % 2 ? w[15]! : (w[14]! + w[15]!) / 2);
      close(windowStat(x, size, 'lowest')[at]!, w[0]!);
    }
    const m = macd(x, 12, 26, 9);
    close(m.line[at]!, ema(x, 12)[at]! - ema(x, 26)[at]!);
    close(m.signal[at]!, ema(m.line, 9)[at]!);
  });
  it('gives RSI, ATR and ADX as Wilder defines them', () => {
    assert.ok(Number.isNaN(rsi(x, 14)[13]!) && !Number.isNaN(rsi(x, 14)[14]!));
    assert.equal(rsi(f(1, 2, 3, 4, 5), 3)[4], 100);
    assert.equal(rsi(f(5, 4, 3, 2, 1), 3)[4], 0);
    assert.equal(rsi(f(1, 1, 1, 1, 1), 3)[4], 50);
    // Changes +2, -1, +2, then -1: averages 4/3 and 1/3, then 8/9 and 5/9.
    close(rsi(f(10, 12, 11, 13, 12), 3)[3]!, 80);
    close(rsi(f(10, 12, 11, 13, 12), 3)[4]!, 100 - 100 / (1 + 8 / 5));
    // Ranges 2, 2, 3 (gap up from 10 to 13), then 1.
    const [hh, ll, cc] = [f(11, 11, 13, 13), f(9, 9, 12, 12), f(10, 10, 13, 12.5)];
    close(atr(hh, ll, cc, 3)[2]!, 7 / 3);
    close(atr(hh, ll, cc, 3)[3]!, ((7 / 3) * 2 + 1) / 3);
    const up = Float64Array.from({ length: 60 }, (_, i) => 100 + i);
    close(adx(up.map((v) => v + 1), up.map((v) => v - 1), up, 14).at(-1)!, 100);
  });
});

describe('strategy engine: blocks', () => {
  it('reads averages', () => {
    const rise = closes(...Array.from({ length: 40 }, () => 100), ...Array.from({ length: 10 }, (_, i) => 101 + i));
    const cross = run('ma_cross', { ma: 'sma', fast: 2, slow: 5 }, rise);
    assert.deepEqual(on(cross.long), [40]);
    assert.deepEqual(on(cross.short), []);
    assert.deepEqual(on(run('ma_order', { ma: 'sma', fast: 2, slow: 5 }, rise).long), [40, 41, 42, 43, 44, 45, 46, 47, 48, 49]);
    assert.deepEqual(on(run('price_vs_ma', { ma: 'sma', period: 5 }, closes(5, 5, 5, 5, 5, 4, 6)).short), [5]);
    assert.deepEqual(on(run('price_vs_ma', { ma: 'sma', period: 5 }, closes(5, 5, 5, 5, 5, 4, 6)).long), [6]);
    assert.deepEqual(on(run('macd_cross', { fast: 2, slow: 5, signal: 2 }, rise).long), [40]);
    assert.ok(run('macd_side', { fast: 2, slow: 5, signal: 2 }, rise).long[41]);
  });
  it('reads RSI turns, extremes and room', () => {
    const path = closes(100, 99, 98, 97, 96, 95, 94, 93, 92, 91, 95, 99, 103, 107, 103, 99);
    const p = { period: 2, low: 30, high: 70 };
    const turn = run('rsi_turn', p, path);
    assert.deepEqual(on(turn.long), [10]);
    assert.deepEqual(on(turn.short), [14]);
    const level = run('rsi_level', { ...p, mode: 'extreme' }, path);
    assert.deepEqual(on(level.long), [9, 15]);
    assert.deepEqual(on(level.short), [10, 11, 12, 13]);
    const room = run('rsi_level', { ...p, mode: 'room' }, path);
    assert.deepEqual(on(room.long), [9, 14, 15]);
    assert.deepEqual(on(room.short), [10, 11, 12, 13, 14]);
  });
  it('reads breaks of a range and of a band, to follow or to fade', () => {
    const path = closes(10, 11, 10, 11, 12, 12, 9);
    const p = { bars: 3 };
    assert.deepEqual(on(run('breakout', p, path).long), [4]);
    assert.deepEqual(on(run('breakout', p, path).short), [6]);
    assert.deepEqual(on(run('breakout', { ...p, mode: 'against' }, path).short), [4]);
    const band = closes(10, 11, 10, 11, 10, 11.1, 11.6);
    // Band of the five bars before: middle 10.4, deviation 0.49.
    assert.deepEqual(on(run('band_break', { period: 5, width: 1 }, band).long), [5, 6]);
    assert.deepEqual(on(run('band_break', { period: 5, width: 2 }, band).long), []);
    assert.deepEqual(on(run('band_break', { period: 5, width: 1, mode: 'against' }, band).short), [5, 6]);
  });
  it('reads calm markets, trend strength and volume', () => {
    const wide = Array.from({ length: 40 }, (_, i) => 100 + (i % 2) * 4), calm = Array.from({ length: 10 }, (_, i) => 100 + (i % 2) * 0.5);
    const path = closes(...wide, ...calm);
    const squeeze = run('band_squeeze', { period: 5, bars: 20, against: 'median', ratio: 0.5 }, path);
    assert.deepEqual(on(squeeze.long), [44, 45, 46, 47, 48, 49]);
    assert.deepEqual(squeeze.long, squeeze.short);
    assert.ok(on(run('band_squeeze', { period: 5, bars: 20, against: 'lowest', ratio: 1 }, path).long).includes(44));
    const calmBars = on(run('atr_calm', { period: 5, bars: 20, ratio: 0.7 }, path).long);
    assert.ok(calmBars.length && Math.min(...calmBars) > 40);
    const trend = closes(...Array.from({ length: 40 }, (_, i) => 100 + i));
    assert.ok(on(run('adx', { period: 5, min: 90, max: 100 }, trend).long).includes(39));
    assert.deepEqual(on(run('adx', { period: 5, min: 0, max: 50 }, trend).long), []);
    const t = Float64Array.from(trend, (k) => k[0]), usd = Float64Array.from(trend, (_, i) => (i === 30 ? 200 : 100));
    assert.deepEqual(on(run('volume_spike', { bars: 5, ratio: 2 }, trend, { volume: { t, usd } }).long), [30]);
    const late = run('volume_spike', { bars: 5, ratio: 1.1 }, trend, { volume: { t: t.slice(10), usd: usd.slice(10) } });
    assert.equal(late.ready, 15);
    assert.equal(run('volume_spike', { bars: 5, ratio: 2 }, trend).ready, 40, 'no volume, never ready');
  });
  it('reads a candle, a move and swings', () => {
    const path = closes(100, 101, 101, 100);
    assert.deepEqual(on(run('candle', {}, path).long), [1]);
    assert.deepEqual(on(run('candle', {}, path).short), [3]);
    const move = closes(100, 100, 105, 106, 100, 95);
    assert.deepEqual(on(run('price_move', { pct: 5, hours: 0.5 }, move).long), [2, 3]);
    assert.deepEqual(on(run('price_move', { pct: 5, hours: 0.5 }, move).short), [5]);
    assert.deepEqual(on(run('price_move', { pct: 5, hours: 0.5, mode: 'against' }, move).short), [2, 3]);
    const steps = (lows: number[], highs: number[]): Candle[] => lows.map((v, i) => [T0 + i * QUARTER, v, highs[i]!, v, v]);
    const p = { bars: 4, steps: 2 };
    assert.deepEqual([...run('swing_trend', p, steps([1, 2, 3, 3], [9, 9, 9, 9])).long], [0, 0, 0, 1]);
    assert.deepEqual([...run('swing_trend', p, steps([1, 1, 1, 1], [9, 8, 7, 7])).short], [0, 0, 0, 1]);
    // Both patterns at once count as up.
    assert.deepEqual([...run('swing_trend', p, steps([1, 2, 3, 3], [9, 8, 7, 7])).short], [0, 0, 0, 0]);
    const open = run('swing_trend', { ...p, mode: 'not_against' }, steps([1, 1, 1, 1], [9, 9, 9, 9]));
    assert.deepEqual([open.long[3], open.short[3]], [1, 1]);
  });
  it('reads funding against or with the crowd, from the first full window', () => {
    const path = closes(...Array.from({ length: 24 }, () => 100));
    const t = f(T0 + HOUR, T0 + 2 * HOUR, T0 + 3 * HOUR, T0 + 4 * HOUR, T0 + 5 * HOUR);
    const rate = f(0.0001, 0.0001, 0.0001, -0.0002, -0.0002);
    const p = { annualPct: 80, avgHours: 2 };
    const against = run('funding', p, path, { funding: { t, rate } });
    // Bars close at 0:15, 0:30 ...; two rates are known at 2:00, which is bar 7.
    assert.equal(against.ready, 7);
    assert.deepEqual(on(against.short), [7, 8, 9, 10, 11, 12, 13, 14]);
    assert.deepEqual(on(against.long), [19, 20, 21, 22, 23]);
    assert.deepEqual(on(run('funding', { ...p, mode: 'with' }, path, { funding: { t, rate } }).long), [7, 8, 9, 10, 11, 12, 13, 14]);
    assert.equal(run('funding', p, path).ready, 24);
  });
  it('reads a time window at the close of the bar', () => {
    const path = closes(...Array.from({ length: 96 }, () => 100));
    const p = { days: ['mon'], fromHour: 9, toHour: 10, zone: 'utc' };
    assert.deepEqual(on(run('session', p, path).long), [35, 36, 37, 38]);
    assert.deepEqual(on(run('session', { ...p, days: ['tue'] }, path).long), []);
    // Sunday 22:00 to 02:00 holds early on Monday because the window began on Sunday.
    assert.equal(on(run('session', { ...p, days: ['sun'], fromHour: 22, toHour: 2 }, path).long).length, 7);
    assert.deepEqual(on(run('session', { ...p, fromHour: 9.5, toHour: 9.75, zone: 'new_york' }, path).long), [57]);
  });
  it('knows the rest of the week of a window, when it is one window', () => {
    const path = closes(...Array.from({ length: 96 * 8 }, () => 100));
    const all = { days: [...DAYS], fromHour: 9, toHour: 10, zone: 'utc' };
    for (const p of [all, { ...all, fromHour: 22, toHour: 2 }, { ...all, fromHour: 0, toHour: 8 }, { ...all, fromHour: 16, toHour: 24 }, { ...all, days: ['fri'], fromHour: 0, toHour: 24 }] as Params[]) {
      const inside = run('session', p, path).long, rest = run('session', outside(p)!, path).long;
      assert.ok(inside.every((x, i) => x + rest[i]! === 1), JSON.stringify(p));
    }
    assert.equal(outside({ ...all, days: ['fri'] }), null);
    assert.equal(outside({ ...all, fromHour: 0, toHour: 24 }), null);
  });
  it('compares the markets of the card', () => {
    const lines = { BTC: [100, 100, 110], ETH: [100, 100, 104], SOL: [100, 100, 90] };
    const data = Object.fromEntries(Object.entries(lines).map(([s, x]) => [s, history(closes(...x))]));
    const entries = (block: 'leader' | 'vs_basket', params: Params) => Object.fromEntries(computeSignals(card({ symbols: ['BTC', 'ETH', 'SOL'], direction: 'both', entry: [[c(block, params)]] }), data).map((s) => [s.symbol, s.entry[2]]));
    assert.deepEqual(entries('leader', { hours: 0.25, minMovePct: 1, minLeadPct: 5 }), { BTC: 1, ETH: 0, SOL: -1 });
    assert.deepEqual(entries('leader', { hours: 0.25, minMovePct: 1, minLeadPct: 7 }), { BTC: 0, ETH: 0, SOL: -1 });
    assert.deepEqual(entries('vs_basket', { hours: 0.25, gapPct: 3 }), { BTC: 1, ETH: 0, SOL: -1 });
  });
  it('covers every block of the table in this file', () => assert.equal(Object.keys(BLOCKS).length, 21, 'top_bottom has a file of its own'));
});
