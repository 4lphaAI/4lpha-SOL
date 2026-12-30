import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cardFacts, liquidationMove, parseSpec, TEMPLATES, type Problem, type Spec } from '../../packages/strategy-engine/index.ts';
import { c, card } from './support.ts';

type Loose = Record<string, unknown>;
const good = (): Loose => structuredClone(TEMPLATES[0]!.spec) as unknown as Loose;
const problems = (input: unknown): readonly Problem[] => { const r = parseSpec(input); return r.ok ? [] : r.problems; };
const refused = (change: Loose, path: string, nearest?: number | string) => {
  const list = problems({ ...good(), ...change });
  const hit = list.find((p) => p.path === path);
  assert.ok(hit, `${path} in ${JSON.stringify(list)}`);
  if (nearest !== undefined) assert.equal(hit.nearest, nearest);
};
const entry = (block: string, params: Loose, more: Loose = {}) => ({ entry: [[{ block, params, ...more }]] });
const cross = { ma: 'ema', fast: 20, slow: 50 };

describe('strategy engine: validator', () => {
  it('accepts every template and returns its own copy', () => {
    for (const t of TEMPLATES) {
      const r = parseSpec(t.spec);
      assert.ok(r.ok, `${t.id}: ${JSON.stringify(r)}`);
      assert.deepEqual(r.spec, t.spec);
      assert.notEqual(r.spec, t.spec);
    }
  });
  it('refuses anything that is not a card', () => {
    for (const x of [null, undefined, 1, 'x', [], {}, { schema: 1 }]) assert.ok(problems(x).length);
    refused({ schema: 2 }, 'schema');
    refused({ script: 'x' }, 'card');
    assert.ok(problems(JSON.parse(JSON.stringify(good()).replace('{', '{"__proto__":{"a":1},'))).length);
    refused({ name: '<b>x</b>' }, 'name');
    refused({ name: 'x'.repeat(41) }, 'name');
    refused({ name: 'see x.co' }, 'name');
    assert.equal(problems({ ...good(), name: 'EMA 20/50 + RSI' }).length, 0);
    assert.equal(problems({ ...good(), name: 'Cắt lỗ 3%' }).length, 0);
  });
  it('checks markets', () => {
    refused({ universe: { kind: 'list', symbols: [] } }, 'universe.symbols');
    refused({ universe: { kind: 'list', symbols: ['SHIB'] } }, 'universe.symbols');
    refused({ universe: { kind: 'list', symbols: ['BTC', 'BTC'] } }, 'universe.symbols');
    refused({ universe: { kind: 'list', symbols: ['toString'] } }, 'universe.symbols');
    refused({ universe: { kind: 'scan', top: 0, rankBy: 'volume' } }, 'universe.top', 1);
    refused({ universe: { kind: 'scan', top: 5, rankBy: 'hype' } }, 'universe.rankBy');
    assert.equal(problems({ ...good(), universe: { kind: 'scan', top: 15, rankBy: 'volume', minVolumeUsd: 15e6, minOpenInterestUsd: 5e6 } }).length, 0);
  });
  it('checks conditions and offers the nearest value', () => {
    refused(entry('ma_cross', { ...cross, slow: 900 }), 'entry.0.0.params.slow', 300);
    refused(entry('ma_cross', { ...cross, fast: 20.5 }), 'entry.0.0.params.fast', 21);
    refused(entry('ma_cross', { ...cross, fast: 60 }), 'entry.0.0.params.fast');
    refused(entry('ma_cross', { ma: 'ema', fast: 20 }), 'entry.0.0.params.slow');
    refused(entry('ma_cross', { ...cross, extra: 1 }), 'entry.0.0.params');
    refused(entry('eval', {}), 'entry.0.0.block');
    refused(entry('constructor', {}), 'entry.0.0.block');
    refused(entry('ma_cross', cross, { timeframe: '1h' }), 'entry.0.0.timeframe', '4h');
    refused(entry('ma_cross', cross, { within: 6 }), 'entry.0.0.within', 5);
    refused(entry('ma_cross', cross, { is: 'gone' }), 'entry.0.0');
    refused(entry('price_move', { pct: 5, hours: 6, mode: 'with' }), 'entry.0.0.params.hours', 8);
    refused(entry('price_move', { pct: 5, hours: 8, mode: 'with' }, { timeframe: '1d' }), 'entry.0.0.timeframe');
    refused(entry('adx', { period: 14, min: 40, max: 30 }), 'entry.0.0.params.min');
    refused(entry('swing_trend', { bars: 5, steps: 5, mode: 'with' }), 'entry.0.0.params.steps', 4);
    refused({ universe: { kind: 'list', symbols: ['BTC'] }, ...entry('leader', { hours: 64, minMovePct: 1, minLeadPct: 1 }) }, 'entry.0.0');
    const lead = entry('leader', { hours: 64, minMovePct: 1, minLeadPct: 1 });
    const scan = (top: number) => ({ universe: { kind: 'scan', top, rankBy: 'volume' }, ...lead });
    refused(scan(1), 'entry.0.0');
    assert.equal(problems({ ...good(), ...scan(2) }).length, 0);
    // Coins, gold and stocks close their bars at different times unless every hour counts.
    const mixed = { universe: { kind: 'list', symbols: ['BTC', 'GOLD'] }, ...lead };
    refused(mixed, 'entry.0.0');
    assert.equal(problems({ ...good(), ...mixed, limits: { maxPositions: 2, marketHours: 'always' } }).length, 0);
    refused({ universe: { kind: 'list', symbols: ['BTC', 'NVDA'] }, ...entry('volume_spike', { bars: 20, ratio: 2 }) }, 'entry.0.0');
    refused({ entry: [] }, 'entry');
    refused({ entry: [[], []] }, 'entry.0');
  });
  it('needs something that says long or short when a card trades both ways', () => {
    refused(entry('adx', { period: 14, min: 20, max: 100 }), 'entry.0');
    refused(entry('rsi_level', { period: 14, low: 30, high: 70, mode: 'room' }), 'entry.0');
    refused(entry('swing_trend', { bars: 6, steps: 3, mode: 'not_against' }), 'entry.0');
    assert.equal(problems({ ...good(), direction: 'long', ...entry('rsi_level', { period: 14, low: 30, high: 70, mode: 'room' }) }).length, 0);
  });
  it('refuses a time window that no bar of the card closes in', () => {
    const window = (fromHour: number, toHour: number, more: Loose = {}) => ({ days: ['mon', 'tue', 'wed', 'thu', 'fri'], fromHour, toHour, zone: 'new_york', ...more });
    const base = { universe: { kind: 'list', symbols: ['TSLA'] }, direction: 'long' };
    refused({ ...base, ...entry('session', window(9.5, 9.75)) }, 'entry.0.0', '15m');
    refused({ ...base, ...entry('session', window(9.5, 10.5)) }, 'entry.0.0', '1h');
    assert.equal(problems({ ...good(), ...base, ...entry('session', window(9.5, 13)) }).length, 0, 'a 4h bar of a stock closes at 12:00');
    assert.equal(problems({ ...good(), ...base, timeframe: '15m', ...entry('session', window(9.5, 9.75)) }).length, 0);
    // On coins the 4h grid is UTC: 12:00 UTC is 7:00 in winter and 8:00 in summer.
    refused({ direction: 'long', ...entry('session', window(7, 8)) }, 'entry.0.0', '1h');
    refused({ ...base, ...entry('session', window(9, 9)) }, 'entry.0.0.params.toHour');
    refused({ ...base, ...entry('session', window(9.1, 17)) }, 'entry.0.0.params.fromHour', 9);
    refused({ ...base, ...entry('session', window(9, 17), { within: 1 }) }, 'entry.0.0');
    refused({ ...base, ...entry('session', window(9, 17, { days: ['mon', 'mon'] })) }, 'entry.0.0.params.days');
  });
  it('refuses a closing time that no bar of the card reaches', () => {
    const gone = (fromHour: number, toHour: number) => ({ ...entry('ma_cross', cross), universe: { kind: 'list', symbols: ['TSLA'] }, direction: 'long', exit: { unit: 'price', stop: { pct: 2 }, when: [{ block: 'session', params: { days: ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'], fromHour, toHour, zone: 'new_york' }, is: 'gone' }] } });
    refused(gone(16, 15.75), 'exit.when.0', '15m');
    assert.equal(problems({ ...good(), ...gone(16, 15.75), timeframe: '15m' }).length, 0);
  });
  it('checks exits', () => {
    const exit = (x: Loose) => ({ exit: { unit: 'price', ...x }, sizing: { marginPct: 20, leverage: 2 } });
    assert.equal(problems({ ...good(), ...exit({}) }).length, 0, 'no stop is needed');
    refused(exit({ unit: 'usd' }), 'exit.unit');
    refused(exit({ stop: { pct: 2, atr: 2 } }), 'exit.stop');
    refused(exit({ stop: {} }), 'exit.stop');
    refused(exit({ stop: { pct: 0.1 } }), 'exit.stop.pct', 0.2);
    refused(exit({ locks: [{ at: 10, keep: 20 }, { at: 10, keep: 30 }] }), 'exit.locks.1.at');
    refused(exit({ trail: { after: 2 } }), 'exit.trail.pct');
    refused(exit({ takeProfit: '5' }), 'exit.takeProfit');
    refused(exit({ takeProfit: Number.NaN }), 'exit.takeProfit');
    const short = (unit: string, takeProfit: number) => ({ direction: 'short', sizing: { marginPct: 20, leverage: 3 }, exit: { unit, takeProfit } });
    refused(short('price', 100), 'exit.takeProfit', 99);
    refused(short('margin', 300), 'exit.takeProfit', 299);
    assert.equal(problems({ ...good(), ...short('margin', 299) }).length, 0);
    refused(exit({ when: [{ block: 'ma_cross', params: cross, is: 'gone' }] }), 'exit.when.0.is', 'opposite');
    refused(exit({ when: [{ block: 'adx', params: { period: 14, min: 20, max: 100 }, is: 'opposite' }] }), 'exit.when.0.is', 'holds');
    refused(exit({ when: [{ block: 'macd_side', params: { fast: 12, slow: 26, signal: 9 }, is: 'holds' }] }), 'exit.when.0.is', 'opposite');
    for (const is of ['holds', 'gone']) assert.equal(problems({ ...good(), ...exit({ when: [{ block: 'adx', params: { period: 14, min: 20, max: 100 }, is }] }) }).length, 0);
    refused(exit({ when: [{ block: 'ma_cross', params: cross }] }), 'exit.when.0.is');
    assert.equal(problems({ ...good(), ...exit({ when: [{ block: 'ma_cross', params: cross, is: 'opposite' }] }) }).length, 0);
  });
  it('checks size and limits', () => {
    refused({ sizing: { marginPct: 40, leverage: 2 } }, 'sizing.marginPct', 31.66);
    refused({ sizing: { marginPct: 20, marginUsd: 50, leverage: 2 } }, 'sizing');
    refused({ sizing: { marginPct: 20, leverage: 6 } }, 'sizing.leverage', 5);
    refused({ sizing: { marginPct: 20, leverage: 2, maxLeverage: 3 } }, 'sizing.maxLeverage');
    refused({ sizing: { riskPct: 2, maxLeverage: 5 }, exit: { unit: 'price', takeProfit: 5 } }, 'sizing.riskPct');
    refused({ limits: {} }, 'limits.maxPositions');
    refused({ limits: { maxPositions: 3, pauseHours: 5 } }, 'limits.pauseHours');
    refused({ limits: { maxPositions: 3, drawdownStopPct: 2 } }, 'limits.drawdownStopPct', 5);
    refused({ limits: { maxPositions: 3, marketHours: 'weekend' } }, 'limits.marketHours');
  });
});

describe('strategy engine: what a card states', () => {
  const at = (more: Partial<Spec> & { symbols?: readonly ('HYPE' | 'BTC' | 'GOLD' | 'NVDA')[] }) => card({ symbols: ['HYPE'], timeframe: '4h', ...more });
  it('works out the liquidation distance', () => {
    const spec = at({ sizing: { marginPct: 95, leverage: 5 } });
    assert.ok(Math.abs(liquidationMove(spec, 'HYPE', 'long')! - 0.16898) < 1e-4);
    assert.ok(Math.abs(liquidationMove(spec, 'HYPE', 'short')! - 0.15288) < 1e-4);
    assert.equal(liquidationMove(at({}), 'HYPE', 'long'), null, 'a long at 1x is not liquidated');
    // Gold lives on its own margin, however small its share of the account.
    const gold = at({ symbols: ['GOLD'], sizing: { marginPct: 10, leverage: 5 } });
    assert.ok(Math.abs(liquidationMove(gold, 'GOLD', 'long')! - 0.9 / (5 * 0.98)) < 1e-9);
  });
  it('says what is missing and what comes first', () => {
    const codes = (s: Spec) => cardFacts(s).map((f) => f.code);
    assert.deepEqual(codes(at({ sizing: { marginPct: 95, leverage: 5 } })), ['no_stop', 'never_closes', 'liquidation']);
    assert.match(cardFacts(at({ sizing: { marginPct: 95, leverage: 5 } }))[2]!.text, /a fall of about 17 % in HYPE/);
    assert.deepEqual(codes(at({ exit: { unit: 'margin', stop: { pct: 80 }, takeProfit: 50 }, sizing: { marginPct: 95, leverage: 5 } })), []);
    assert.deepEqual(codes(at({ exit: { unit: 'price', stop: { pct: 20 }, maxHoldHours: 48 }, sizing: { marginPct: 95, leverage: 5 } })), ['liquidation_before_stop']);
    assert.deepEqual(codes(at({ symbols: ['NVDA'], exit: { unit: 'price', stop: { pct: 5 }, trail: { pct: 5 } } })), ['market_hours']);
    assert.deepEqual(codes(at({ exit: { unit: 'price', stop: { pct: 5 } } })), ['only_stop']);
    assert.ok(codes({ ...at({ exit: { unit: 'price', stop: { pct: 5 } } }), universe: { kind: 'scan', top: 30, rankBy: 'volume', exclude: ['BTC'] } }).includes('scan_size'));
    assert.ok(c);
  });
});
