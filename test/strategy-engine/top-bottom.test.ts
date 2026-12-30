// The ranking of the strongest and the weakest markets (docs/specs/strategy-builder.md section 22).
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  cardFacts, cardSentence, COINS, computeSignals, describeCard, parseSpec, recordKey, runBacktest,
  type Candle, type ExitCondition, type Histories, type MarketSignals, type MarketSymbol, type Params, type Spec, type Timeframe,
} from '../../packages/strategy-engine/index.ts';
import { strongest } from '../../packages/strategy-engine/signals.ts';
import { c, card, DAY, FREE, history, QUARTER, T0, walk } from './support.ts';

const FREE_ALL = { ...FREE, ...Object.fromEntries(COINS.map((s) => [s, [[1000, 0]] as const])) };
const rank = (count: number, more: Params = {}): Params => ({ count, hours: 48, measure: 'move', mode: 'with', ...more });
const leaves = (params: Params): ExitCondition => ({ block: 'top_bottom', params, is: 'gone' });
const problems = (spec: Spec) => { const r = parseSpec(spec); return r.ok ? [] : r.problems.map((p) => [p.path, p.nearest]); };

/** One price a day, reached at 00:00 UTC: `closes[0]` at T0 + 1 day. A null is a day without a single candle. */
const daily = (closes: readonly (number | null)[]): Candle[] => closes.flatMap((x, d) => (x === null ? [] : Array.from({ length: 96 }, (_, i): Candle => [T0 + d * DAY + i * QUARTER, x, x, x, x])));
const world = (lines: Partial<Record<MarketSymbol, readonly (number | null)[]>>): Histories => Object.fromEntries(Object.entries(lines).map(([s, x]) => [s, history(daily(x))]));
/** What each market is at the close of the card's bar that ends so many days after T0. */
const at = (signals: readonly MarketSignals[], days: number) => Object.fromEntries(signals.map((s) => { const i = s.bars.end.indexOf(T0 + days * DAY); return [s.symbol, i < 0 ? null : s.entry[i]!]; }));
const groups = (signals: readonly MarketSignals[], days: number) => { const x = Object.entries(at(signals, days)); return [x.filter(([, v]) => v === 1).map(([s]) => s), x.filter(([, v]) => v === -1).map(([s]) => s)]; };

describe('the order of a ranking', () => {
  const closes = (x: readonly number[]) => new Map(x.map((v, i) => [i * DAY, v]));
  it('is by the change in percent, or by steady moves', () => {
    // BTC: +21 % in two equal steps is the steadier one, ETH: +30 % in one jump, SOL: falls.
    const rows = [['BTC', closes([100, 109, 121])], ['ETH', closes([100, 100, 130])], ['SOL', closes([100, 90, 95])]] as const;
    assert.deepEqual(strongest(rows, 2 * DAY, 2, false), ['ETH', 'BTC', 'SOL']);
    assert.deepEqual(strongest(rows, 2 * DAY, 2, true), ['BTC', 'ETH', 'SOL']);
  });
  it('worked out by hand: the sum of the daily log changes over their deviation', () => {
    const moves = { BTC: [0.03, 0.01, 0.02], ETH: [0.09, -0.03, 0.03], SOL: [-0.02, -0.03, -0.01], HYPE: [0.05, 0.05, -0.04] };
    // BTC 0.06 / 0.00816 = 7.35, ETH 0.09 / 0.04899 = 1.84, HYPE 0.06 / 0.04243 = 1.41, SOL -0.06 / 0.00816 = -7.35.
    const rows = Object.entries(moves).map(([s, m]) => [s as MarketSymbol, closes(m.reduce((out, x) => [...out, out.at(-1)! * Math.exp(x)], [100]))] as const);
    assert.deepEqual(strongest(rows, 3 * DAY, 3, true), ['BTC', 'ETH', 'HYPE', 'SOL']);
  });
  it('keeps the order of the card where two are equal, and leaves out what never moved or misses a day', () => {
    const flat = closes([5, 5, 5]), up = closes([1, 2, 3]), gap = new Map([[0, 1], [2 * DAY, 9]]), young = new Map([[DAY, 1], [2 * DAY, 9]]);
    assert.deepEqual(strongest([['ETH', up], ['BTC', up], ['SOL', flat], ['HYPE', gap], ['ZEC', young]], 2 * DAY, 2, false), ['ETH', 'BTC', 'SOL']);
    assert.deepEqual(strongest([['BTC', up], ['ETH', up], ['SOL', flat]], 2 * DAY, 2, true), ['BTC', 'ETH']);
  });
});

describe('the strongest and the weakest of a card', () => {
  const LINES = { BTC: [100, 100, 110, 110, 90], ETH: [100, 100, 105, 120, 120], SOL: [100, 100, 95, 70, 100], ZEC: [100, 100, 90, 90, 91] };
  const spec = (more: Parameters<typeof card>[0] = {}) => card({ symbols: ['BTC', 'ETH', 'SOL', 'ZEC'], timeframe: '4h', direction: 'both', entry: [[c('top_bottom', rank(1))]], exit: { unit: 'price', when: [leaves(rank(1))] }, sizing: { marginPct: 20, leverage: 1 }, limits: { maxPositions: 4 }, ...more });

  it('is read once a day at 00:00 UTC and stays until the next reading', () => {
    const s = computeSignals(spec(), world(LINES));
    // Three closes are needed for two days: the first reading is at the end of day 3.
    assert.deepEqual([groups(s, 2), groups(s, 3), groups(s, 4), groups(s, 5)], [[[], []], [['BTC'], ['ZEC']], [['ETH'], ['SOL']], [['ETH'], ['BTC']]]);
    for (const x of s) for (let i = 1; i < x.bars.length; i++) if (x.bars.end[i]! % DAY !== 0) assert.equal(x.entry[i], x.entry[i - 1], 'nothing changes between two readings');
  });
  it('says the same on every timeframe', () => {
    const data = Object.fromEntries((['BTC', 'ETH', 'SOL', 'ZEC', 'HYPE', 'NEAR'] as const).map((s, i) => [s, history(walk(40 + i, 96 * 30))]));
    const days = (timeframe: Timeframe) => { const s = computeSignals(spec({ symbols: ['BTC', 'ETH', 'SOL', 'ZEC', 'HYPE', 'NEAR'], timeframe, entry: [[c('top_bottom', rank(2, { hours: 168, measure: 'steady' }))]], exit: { unit: 'price', when: [leaves(rank(3, { hours: 168, measure: 'steady' }))] } }), data); return Array.from({ length: 30 }, (_, d) => groups(s, d + 1)); };
    const first = days('4h');
    assert.ok(first.slice(7).every(([a, b]) => a!.length === 2 && b!.length === 2) && first.slice(0, 7).every(([a, b]) => !a!.length && !b!.length));
    assert.ok(new Set(first.map((x) => JSON.stringify(x))).size > 3, 'the groups change');
    for (const tf of ['15m', '1h', '1d'] as const) assert.deepEqual(days(tf), first, tf);
  });
  it('against: buys the weak and sells the strong', () => {
    assert.deepEqual(groups(computeSignals(spec({ entry: [[c('top_bottom', rank(1, { mode: 'against' }))]] }), world(LINES)), 3), [['ZEC'], ['BTC']]);
  });
  it('one side alone takes its own group only', () => {
    assert.deepEqual(groups(computeSignals(spec({ direction: 'long' }), world(LINES)), 3), [['BTC'], []]);
    assert.deepEqual(groups(computeSignals(spec({ direction: 'short' }), world(LINES)), 3), [[], ['ZEC']]);
  });

  it('a position stays while it is in the wider group, and leaves when it is not', () => {
    const lines = { BTC: [100, 100, 110, 110, 108, 100], ETH: [100, 100, 105, 120, 120, 120], SOL: [100, 100, 95, 90, 80, 81], ZEC: [100, 100, 90, 85, 70, 60], HYPE: [100, 100, 104, 104, 104, 111], NEAR: [100, 100, 100, 100, 100, 100] };
    const out = (count: number) => {
      const s = spec({ symbols: ['BTC', 'ETH', 'SOL', 'ZEC', 'HYPE', 'NEAR'], entry: [[c('top_bottom', rank(1))]], exit: { unit: 'price', when: [leaves(rank(count))] }, direction: 'long' });
      assert.deepEqual(problems(s), []);
      return runBacktest(s, world(lines), { from: 0, to: Infinity, costs: FREE_ALL }).trades.filter((t) => t.symbol === 'BTC').map((t) => (t.closedAt - T0) / DAY);
    };
    // Two days back: BTC is first on day 3, second on day 4 (after ETH), fourth on day 5.
    assert.deepEqual(out(1), [4]);
    assert.deepEqual(out(2), [5]);
  });
  it('fills both sides evenly when places are short', () => {
    const lines = Object.fromEntries((['BTC', 'ETH', 'SOL', 'ZEC', 'HYPE', 'NEAR'] as const).map((s, i) => [s, [100, 100, 130 - 10 * i, 130 - 10 * i]]));
    const s = spec({ symbols: ['BTC', 'ETH', 'SOL', 'ZEC', 'HYPE', 'NEAR'], entry: [[c('top_bottom', rank(3))]], exit: { unit: 'price', when: [leaves(rank(3))] } });
    const r = runBacktest(s, world(lines), { from: 0, to: Infinity, costs: FREE_ALL });
    assert.deepEqual(r.openAtEnd.map((p) => `${p.side} ${p.symbol}`), ['long BTC', 'short NEAR', 'long ETH', 'short HYPE']);
    assert.deepEqual(r.skipped.map((x) => [x.symbol, x.reason]), [['SOL', 'slots'], ['ZEC', 'slots']]);
  });
});

describe('a market that cannot be ranked', () => {
  const four = { BTC: [100, 101, 110, 115, 120, 125, 130, 135], ETH: [100, 100, 100, 100, 100, 100, 100, 100], SOL: [100, 99, 95, 90, 85, 80, 75, 70], ZEC: [100, 98, 90, 84, 78, 70, 60, 50] };
  const spec = card({ symbols: ['BTC', 'ETH', 'SOL', 'ZEC', 'HYPE'], timeframe: '4h', direction: 'both', entry: [[c('top_bottom', rank(1))]], exit: { unit: 'price', when: [leaves(rank(2))] }, sizing: { marginPct: 20, leverage: 1 }, limits: { maxPositions: 4 } });
  it('sits out while it is new', () => {
    const s = computeSignals(spec, world({ ...four, HYPE: [null, null, 1, 5, 9, 20] }));
    assert.deepEqual([groups(s, 3)[0], groups(s, 4)[0], groups(s, 5)[0]], [['BTC'], ['BTC'], ['HYPE']]);
  });
  it('closes at its next price when it was held and misses a day, and comes back when it has all days again', () => {
    const data = world({ ...four, HYPE: [1, 2, 3, 4, null, 20, 40, 90] }), s = computeSignals(spec, data), r = runBacktest(spec, data, { from: 0, to: Infinity, costs: FREE_ALL });
    assert.deepEqual([3, 4, 5, 6, 7, 8].map((d) => groups(s, d)[0]), [['HYPE'], ['HYPE'], ['BTC'], ['BTC'], ['BTC'], ['HYPE']], 'no candle on day 5, so no price at its end');
    const hype = r.trades.filter((t) => t.symbol === 'HYPE');
    assert.deepEqual(hype.map((t) => [t.side, (t.openedAt - T0) / DAY, t.reason]), [['long', 3, 'signal']]);
    assert.ok(hype[0]!.closedAt >= T0 + 5 * DAY && hype[0]!.closedAt <= T0 + 5 * DAY + DAY / 6, 'the first bar after the gap');
  });
  it('is not ranked by a price from before it stopped, whatever the candles of the card', () => {
    // SOL trades until 20:30 on day 4 and again from 05:00 on day 5: the bar of 4h or a day that ends at 00:00 holds only its first hours.
    const data = world({ ...four, SOL: [100, 120, 150, 200, 260, 300, 310, 320] }), f = data.SOL!.fine!, keep = Array.from(f.t, (_, i) => i).filter((i) => f.t[i]! < T0 + 4 * DAY - 14 * QUARTER || f.t[i]! >= T0 + 4 * DAY + 20 * QUARTER), pick = (x: Float64Array) => Float64Array.from(keep, (i) => x[i]!);
    const gap: Histories = { ...data, SOL: history([]), HYPE: history([]) }; Object.assign(gap.SOL!, { fine: { t: pick(f.t), o: pick(f.o), h: pick(f.h), l: pick(f.l), c: pick(f.c) } });
    for (const timeframe of ['15m', '1h', '4h', '1d'] as const) { const s = computeSignals({ ...spec, timeframe, exit: { unit: 'price', stop: { pct: 5 } } }, gap); assert.deepEqual([groups(s, 3)[0], groups(s, 4)[0], groups(s, 5)[0]], [['SOL'], ['BTC'], ['BTC']], timeframe); }
  });
  it('keeps the last reading while fewer than twice the largest number are left', () => {
    // The exit asks for two at each end, so four have to be ranked, for the entry too.
    const s = computeSignals(spec, world({ BTC: four.BTC, ETH: four.ETH, SOL: four.SOL, ZEC: [100, 98, 90], HYPE: [100, 100, 101] }));
    assert.deepEqual(groups(s, 3), [['BTC'], ['ZEC']]);
    for (const x of s.filter((y) => y.symbol !== 'ZEC' && y.symbol !== 'HYPE')) for (const d of [4, 5, 6]) assert.equal(x.entry[x.bars.end.indexOf(T0 + d * DAY)], x.symbol === 'BTC' ? 1 : 0, `${x.symbol} day ${d}`);
  });
});

describe('what a card with a ranking may be', () => {
  const league = (more: Partial<Spec> = {}, into: Params = {}, out: Params = {}): Spec => card({
    symbols: COINS, timeframe: '4h', direction: 'both', entry: [[c('top_bottom', { count: 5, hours: 336, measure: 'steady', mode: 'with', ...into })]],
    exit: { unit: 'price', when: [leaves({ count: 8, hours: 336, measure: 'steady', mode: 'with', ...out })] }, sizing: { marginPct: 9, leverage: 1 }, limits: { maxPositions: 10, maxSameSide: 5 }, ...more,
  });
  it('takes the card of the design and ten places, not eleven', () => {
    assert.deepEqual(problems(league()), []);
    assert.deepEqual(problems(league({ limits: { maxPositions: 11 }, sizing: { marginPct: 5, leverage: 1 } })), [['limits.maxPositions', 10]]);
  });
  it('refuses what it could not do, with the nearest value', () => {
    assert.deepEqual(problems(league({}, { hours: 30 })), [['entry.0.0.params.hours', 24]]);
    assert.deepEqual(problems(league({}, { hours: 72 })), [['entry.0.0.params.hours', 168]]);
    assert.deepEqual(problems(league({}, { hours: 72, measure: 'move' })), []);
    assert.deepEqual(problems(league({ universe: { kind: 'list', symbols: COINS.slice(0, 15) } })), [['exit.when.0.params.count', 7]]);
    assert.deepEqual(problems(league({ universe: { kind: 'scan', top: 12, rankBy: 'volume' } })), [['exit.when.0.params.count', 6]]);
    assert.deepEqual(problems(league({ universe: { kind: 'list', symbols: ['BTC'] } })).map(([path]) => path), ['entry.0.0', 'exit.when.0']);
    assert.deepEqual(problems(league({}, {}, { count: 3 })), [['exit.when.0.params.count', 5]]);
    assert.deepEqual(problems(league({}, {}, { count: 3, hours: 168 })), [], 'another ranking may be narrower');
    // The same ranking the other way round would close at once whatever opens.
    assert.deepEqual(problems(league({}, {}, { mode: 'against' })).map(([path]) => path), ['exit.when.0']);
    const reach = (count: number, mode: string): Spec => league({ exit: { unit: 'price', when: [{ block: 'top_bottom', params: { count, hours: 336, measure: 'steady', mode }, is: 'opposite' }] } });
    assert.deepEqual([problems(reach(5, 'with')), problems(reach(3, 'against'))], [[], []], 'closes when it reaches the other end, or the very top'); assert.deepEqual(problems(reach(5, 'against')).map(([path]) => path), ['exit.when.0']);
    assert.deepEqual(problems(league({ entry: [[c('top_bottom', { count: 5, hours: 336, measure: 'steady', mode: 'with' }, { flip: true })]] })), [['entry.0.0.flip', undefined]]);
  });
  it('ranks stocks and gold only when their days end at 00:00 UTC', () => {
    const mixed = { universe: { kind: 'list' as const, symbols: [...COINS.slice(0, 16), 'NVDA' as const] } };
    assert.deepEqual(problems(league(mixed)).map(([path]) => path), ['entry.0.0', 'exit.when.0']);
    assert.deepEqual(problems(league({ ...mixed, limits: { maxPositions: 10, marketHours: 'always' } })), []);
  });
  it('may have fewer places than its groups are large: then it is a filter', () => {
    assert.deepEqual(problems(league({ direction: 'long', limits: { maxPositions: 3 }, entry: [[c('top_bottom', { count: 8, hours: 336, measure: 'move', mode: 'with' }), c('rsi_level', { period: 14, low: 30, high: 70, mode: 'extreme' })]] })), []);
  });
  it('is put into words in both languages', () => {
    const lines = (s: Spec, lang: 'en' | 'vi') => Object.fromEntries(describeCard(s, lang).map((l) => [l.path, l.text])), long = league({ direction: 'long' });
    assert.equal(lines(long, 'en')['entry.0.0'], 'it is one of the 5 strongest over 14 days (steady moves count more), ranked daily at 00:00 UTC');
    assert.equal(lines(long, 'en')['exit.when.0'], 'it is no longer one of the 8 strongest over 14 days (steady moves count more)');
    assert.equal(lines(long, 'vi')['entry.0.0'], 'thuộc 5 mã mạnh nhất qua 14 ngày (đi đều được tính cao hơn), xếp hạng mỗi ngày lúc 00:00 UTC');
    assert.equal(lines(long, 'vi')['exit.when.0'], 'không còn thuộc 8 mã mạnh nhất qua 14 ngày (đi đều được tính cao hơn)');
    const plain = { measure: 'move', hours: 24 }, one = league({ direction: 'short' }, { ...plain, count: 1 }, { ...plain, count: 2 });
    assert.equal(lines(one, 'en')['entry.0.0'], 'it is the weakest over 1 day, ranked daily at 00:00 UTC');
    assert.equal(lines(one, 'vi')['exit.when.0'], 'không còn thuộc 2 mã yếu nhất qua 1 ngày');
    assert.match(lines(league({}, { mode: 'against' }, { mode: 'against' }), 'en')['entry.0.0']!, /^it is one of the 5 weakest .* \(short: one of the 5 strongest\)$/);
    assert.match(lines(league(), 'en')['exit.when.0']!, /^it is no longer one of the 8 strongest over 14 days \(steady moves count more\) \(short: one of the 8 weakest\)$/);
    assert.match(cardSentence(league()), /^Buys any of 30 markets when it is one of the 5 strongest .*, ranked daily at 00:00 UTC; shorts the 5 weakest, on 4h bars\. Exit: when it is no longer one of the 8 strongest /);
    assert.ok(cardFacts(league()).some((f) => /With 10 positions going wrong together, liquidation comes after a rise of about 92 %/.test(f.text)));
  });
  it('counts as another strategy when its setups change places, as for the other rankings', () => {
    const a = c('top_bottom', { count: 5, hours: 336, measure: 'move', mode: 'with' }), b = c('candle', {}), two = (entry: Spec['entry']) => recordKey(league({ direction: 'long', entry }));
    assert.notEqual(two([[a], [b]]), two([[b], [a]]));
  });
});

describe('signals that were not missed', () => {
  it('a signal for the side that is open already is no row, one for the other side is', () => {
    const data = world({ BTC: [100, 101, 102, 90, 80] });
    const r = runBacktest(card({ timeframe: '1d', direction: 'both', entry: [[c('price_move', { pct: 0.5, hours: 24, mode: 'with' })]], sizing: { marginPct: 20, leverage: 1 } }), data, { from: 0, to: Infinity, costs: FREE });
    assert.deepEqual(r.openAtEnd.map((p) => p.side), ['long']);
    assert.deepEqual(r.skipped.map((x) => [x.side, x.reason]), [['short', 'position_open']]);
  });
});
