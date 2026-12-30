// How a simulation is measured against the backtest of the same bars.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { runBacktest, type Trade } from '../../packages/strategy-engine/index.ts';
import { compareRun, spread } from '../../src/lab/compare.ts';
import { c, card, DAY, FREE, history, QUARTER, T0, walk } from '../strategy-engine/support.ts';

describe('a run next to its backtest', () => {
  const spec = card({ direction: 'both', entry: [[c('ma_cross', { ma: 'ema', fast: 5, slow: 13 })]], exit: { unit: 'price', stop: { pct: 1 }, takeProfit: 1.5 }, sizing: { marginPct: 50, leverage: 2 } });
  const data = { BTC: history(walk(9, 30 * 96, T0, 100, 0.006)) }, started = T0 + 10 * DAY + 100_000, until = T0 + 30 * DAY;
  const want = runBacktest(spec, data, { from: T0 + 10 * DAY + QUARTER, to: until, costs: FREE }).trades;
  it('finds nothing apart in the same trades', () => {
    const got = compareRun(spec, data, FREE, started, until, want, []);
    assert.ok(want.length > 5); assert.deepEqual([got.pairs.length, got.onlyBacktest.length, got.onlySimulation.length], [want.length, 0, 0]);
    assert.ok(got.pairs.every((p) => p.sameExit && p.entryBps === 0 && p.exitBps === 0));
  });
  it('counts what is dearer against the simulation, on both sides, and names what is missing', () => {
    const dearer = want.slice(1).map((t): Trade => { const s = t.side === 'long' ? 1 : -1; return { ...t, entry: t.entry * (1 + s * 0.0005), exit: t.exit * (1 - s * 0.001) }; }), odd = { ...want[0]!, openedAt: want[0]!.openedAt + QUARTER };
    const got = compareRun(spec, data, FREE, started, until, [...dearer, odd], []);
    assert.ok(got.pairs.every((p) => Math.abs(p.entryBps - 5) < 1e-6 && Math.abs(p.exitBps - 10) < 1e-6));
    assert.deepEqual([got.onlyBacktest, got.onlySimulation], [[want[0]], [odd]]);
  });
  it('does not miss a trade that the simulation still holds, and sees another reason or another bar', () => {
    const [first, second, third, ...rest] = want;
    const got = compareRun(spec, data, FREE, started, until, [{ ...second!, reason: 'signal' }, { ...third!, closedAt: third!.closedAt - QUARTER }, ...rest], [{ symbol: 'BTC', side: first!.side === 'long' ? 1 : -1, openedAt: first!.openedAt }]);
    assert.deepEqual([got.onlyBacktest.length, got.pairs.filter((p) => !p.sameExit).length], [0, 2]);
  });
  it('gives the middle and the far end', () => assert.deepEqual([spread([]), spread([3, -1, 2]), spread(Array.from({ length: 100 }, (_, i) => i))], [{ middle: 0, p95: 0 }, { middle: 2, p95: 3 }, { middle: 49, p95: 95 }]));
});
