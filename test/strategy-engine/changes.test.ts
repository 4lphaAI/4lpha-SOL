// What a version changed against the one before it: the list on the page of the strategies.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { EXIT_PRESETS, ruleChanges, withPreset, type Spec } from '../../packages/strategy-engine/index.ts';
import { c, card } from './support.ts';

const low = c('rsi_level', { period: 14, low: 30 }), cross = c('ma_cross', { ma: 'ema', fast: 20, slow: 50 });
const base = card({ entry: [[low]], exit: { unit: 'price', stop: { pct: 8 } } }), preset = (id: string, spec: Spec = base) => withPreset(spec, EXIT_PRESETS.find((p) => p.id === id)!);
const say = (a: Spec, b: Spec) => ruleChanges(a, b).map((x) => `${x.path}: ${x.before} > ${x.after}`);

describe('what changed between two versions', () => {
  it('is nothing for the same rules, also under another name', () => { assert.deepEqual(say(base, { ...base, name: 'Other' }), []); });
  it('names one rule with its old and its new words', () => {
    assert.deepEqual(say(base, { ...base, exit: { unit: 'price', stop: { pct: 5 } } }), ['exit.stop: 8 % of price > 5 % of price']);
    assert.deepEqual(say(base, { ...base, timeframe: '4h' }), ['timeframe: 15m > 4h']);
    assert.deepEqual(say(base, { ...base, exit: { unit: 'price', stop: { pct: 8 }, takeProfit: 6 } }), ['exit.takeProfit: null > 6 % of price']);
    assert.deepEqual(say({ ...base, exit: { unit: 'price', stop: { pct: 8 }, takeProfit: 6 } }, base), ['exit.takeProfit: 6 % of price > null']);
    assert.deepEqual(say(base, { ...base, universe: { kind: 'list', symbols: ['BTC', 'SOL'] } }), ['universe: BTC > BTC, SOL']);
  });
  it('compares opening rules by what they say, not by their place', () => {
    const two = { ...base, entry: [[cross, low]] }, one = say(base, two);
    assert.equal(one.length, 1); assert.match(one[0]!, /^entry\.0\.0: null > EMA 20/i);
    assert.match(say(two, base)[0]!, /^entry\.0\.0: EMA 20.* > null$/i);
    assert.deepEqual(say(base, { ...base, entry: [[c('rsi_level', { period: 14, low: 25 })]] }), ['entry.0.0: RSI 14 is below 30 > RSI 14 is below 25']);
  });
  it('sees rules that are asked for together instead of one by one, and a longer pause', () => {
    const both = { ...base, entry: [[low, cross]] }, any = { ...base, entry: [[low], [cross]] };
    assert.equal(say(both, any).length, 1); assert.match(say(both, any)[0]!, /^entry: RSI .* and EMA .* > RSI .*; or EMA /); assert.match(say(any, both)[0]!, /; or .* > .* and /);
    const pause = (pauseHours?: number) => ({ ...base, limits: { maxPositions: 1, pauseAfterLosses: 3, ...(pauseHours ? { pauseHours } : {}) } });
    assert.equal(say(pause(6), pause(48)).length, 1); assert.match(say(pause(6), pause(48))[0]!, /^limits\.pauseAfterLosses: Pauses 6 hours .* > Pauses 2 days /);
  });
  it('takes a preset for one change, by its name', () => {
    assert.deepEqual(say(base, preset('swing')), ['exit: null > Swing']); assert.deepEqual(say(preset('swing'), preset('quick-bounce')), ['exit: Swing > Quick bounce']);
    // Away from a preset there is no name for what it is now.
    assert.ok(say(preset('swing'), base).every((x) => x.startsWith('exit.')) && say(preset('swing'), base).length > 1);
  });
  it('does not list rules that only read differently because of another one', () => {
    const a = preset('swing');
    assert.deepEqual(say(a, { ...a, sizing: { marginPct: 95, leverage: 5 } }), ['sizing: 95 % of equity each, 1x leverage > 95 % of equity each, 5x leverage']);
    assert.deepEqual(say(base, { ...base, direction: 'short' }), ['direction: Long only > Short only']);
  });
});
