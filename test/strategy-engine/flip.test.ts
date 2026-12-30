// "Make it short, same rules": a short card whose rules keep their words. The same bars and the same text as the long card.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BLOCKS, blockDef, computeSignals, conditionText, describeCard, parseSpec, turned, type BlockName, type Condition, type ExitCondition, type Params } from '../../packages/strategy-engine/index.ts';
import { c, card, history, HOUR, T0, walk } from './support.ts';

const SYMBOLS = ['BTC', 'ETH', 'SOL'] as const, COUNT = 96 * 30;
const hours = Array.from({ length: COUNT / 4 }, (_, i) => i);
const data = Object.fromEntries(SYMBOLS.map((s, n) => [s, history(walk(11 + n, COUNT), {
  funding: { t: Float64Array.from(hours, (i) => T0 + i * HOUR), rate: Float64Array.from(hours, (i) => Math.sin(i / 9 + n) * 1e-4) },
})]));
/** Settings loose enough for the walk above to reach both sides. */
const LOOSE: Partial<Record<BlockName, Params>> = {
  ma_cross: { ma: 'ema', fast: 5, slow: 20 }, ma_order: { ma: 'ema', fast: 5, slow: 20 }, price_vs_ma: { ma: 'ema', period: 20 }, price_move: { pct: 1, hours: 2 }, leader: { hours: 6, minMovePct: 0, minLeadPct: 0 }, top_bottom: { count: 1, hours: 48, measure: 'move' },
  vs_basket: { hours: 6, gapPct: 0.5 }, funding: { annualPct: 10, avgHours: 1 }, rsi_turn: { period: 7, low: 30, high: 70 }, rsi_level: { period: 7, low: 30, high: 60 }, breakout: { bars: 6 }, band_break: { period: 20, width: 1.5 },
};
const RULES: [string, Condition][] = (Object.keys(BLOCKS) as BlockName[]).filter((b) => blockDef(b).sides).flatMap((block) => {
  const def = blockDef(block), params = { ...Object.fromEntries(Object.entries(def.params).map(([k, p]) => [k, p.def])), ...LOOSE[block] } as Params, mode = def.params.mode;
  return (mode?.type === 'option' ? mode.options.map((m) => ({ ...params, mode: m })) : [params]).map((p): [string, Condition] => [`${block}${p.mode ? ` ${String(p.mode)}` : ''}`, c(block, p)]);
});
const spec = (direction: 'long' | 'short', rule: Condition, when: ExitCondition[]) => card({ symbols: SYMBOLS, direction, entry: [[rule]], exit: { unit: 'price', stop: { pct: 5 }, ...(when.length ? { when } : {}) }, limits: { maxPositions: 3 }, sizing: { marginPct: 30, leverage: 1 } });

describe('a rule that keeps its words on a short card', () => {
  for (const [name, rule] of RULES) it(name, () => {
    const def = blockDef(rule.block), other = turned(rule);
    const ways = [...(def.decides(rule.params) ? ['opposite'] as const : []), ...(def.kind === 'state' ? ['gone'] as const : [])];
    const long = spec('long', rule, ways.map((is) => ({ ...rule, is }))), short = spec('short', other, ways.map((is) => ({ ...other, is })));
    assert.deepEqual([parseSpec(long).ok, parseSpec(short).ok], [true, true]);
    const a = computeSignals(long, data), b = computeSignals(short, data), plain = computeSignals(spec('short', rule, []), data);
    assert.ok(a.some((x) => x.entry.includes(1)) && b.some((x) => x.entry.includes(-1)) && !b.some((x) => x.entry.includes(1)), 'the rule fires, long here and short there');
    a.forEach((x, i) => {
      assert.deepEqual(Array.from(b[i]!.entry, Math.abs), Array.from(x.entry, Math.abs), 'opens on the same bars');
      assert.deepEqual(b[i]!.exitShort, x.exitLong, 'closes on the same bars');
      assert.deepEqual([b[i]!.rank, b[i]!.held, b[i]!.ready], [x.rank, x.held, x.ready]);
    });
    assert.ok(plain.some((x, i) => x.entry.some((v, j) => (v !== 0) !== (a[i]!.entry[j] !== 0))), 'without it the rule turns around');
    const lines = (s: typeof long, lang: 'en' | 'vi') => describeCard(s, lang).filter((l) => /^(entry|exit\.when)/.test(l.path));
    for (const lang of ['en', 'vi'] as const) assert.deepEqual(lines(short, lang), lines(long, lang));
    assert.deepEqual(turned(other), rule, 'twice is the rule itself');
  });
  it('a two-way card names both sides the way they run', () => {
    const rule = c('price_vs_ma', { ma: 'ema', period: 20 });
    assert.equal(conditionText(turned(rule), { timeframe: '1h', direction: 'both' }), 'the price is below EMA 20 (short: the price is above EMA 20)');
  });
  it('is refused where it says nothing or where the block has a mode for it', () => {
    const problems = (condition: object) => { const r = parseSpec(card({ entry: [[condition as Condition]] })); return r.ok ? [] : r.problems.map((p) => `${p.path}: ${p.message}`); };
    assert.deepEqual(problems({ ...c('adx', { period: 14, min: 20, max: 100 }), flip: true }), ['entry.0.0.flip: this block takes no sides']);
    assert.deepEqual(problems({ ...c('breakout', { bars: 20, mode: 'with' }), flip: true }), ['entry.0.0.flip: use mode for this block']);
    assert.deepEqual(problems({ ...c('candle', {}), flip: false }), ['entry.0.0.flip: must be true']);
    assert.deepEqual(problems({ ...c('candle', {}), flip: true }), []);
    const filter = c('adx', { period: 14, min: 20, max: 100 });
    assert.equal(turned(filter), filter);
  });
});
