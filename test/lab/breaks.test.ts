// What the review of 2026-12-25 found: slow answers, late funding, a run that ends during a break, limits on an account
// without positions, and prices that do not come back.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HOUR, QUARTER, runBacktest, type Spec } from '../../packages/strategy-engine/index.ts';
import type { Runner } from '../../src/lab/runner.ts';
import { LIMITS, type LabStore, type Run } from '../../src/lab/store.ts';
import { viewOf } from '../../src/lab/view.ts';
import { c, card } from '../strategy-engine/support.ts';
import { begin, createMemoryStore, createRunner, createWorld, MINUTE, OWNER, type World } from './world.ts';

const START = Date.UTC(2026, 5, 1), CANDLE = c('candle', {});
const always = (more: Partial<Spec> = {}) => card({ entry: [[CANDLE]], exit: { unit: 'price', stop: { pct: 30 } }, sizing: { marginPct: 90, leverage: 2 }, ...more });
const set = (days: number, more: Parameters<typeof createWorld>[4] = {}) => ({ world: createWorld(['BTC', 'ETH', 'SOL'], START, days, 11, more), store: createMemoryStore() });
const read = async (store: LabStore, run: Run) => (await store.run(OWNER, run.id))!;
async function open(world: World, runner: Runner, store: LabStore, run: Run, positions = 1): Promise<void> {
  for (let i = 0; i < 400 && (await read(store, run)).doc.state.account.positions.length < positions; i++) await world.run(runner, world.now + MINUTE);
  assert.equal((await read(store, run)).doc.state.account.positions.length, positions);
}
/** What the hours after `from` cost at the settled rates, at the prices of those hours. */
const due = (world: World, size: number, from: number, to: number): number => { const f = world.histories().BTC!.funding!; return [...f.t].reduce((s, t, i) => (t > from && t <= to ? s - f.rate[i]! * size * world.priceAt('BTC', t) : s), 0); };

describe('minutes that are slow, or do not come', () => {
  it('uses an answer that took longer than half a minute, and asks once', async () => {
    const { world, store } = set(3), one = createRunner(world.options(store)), run = await begin(store, always(), START); await open(world, one, store, run); await one.close();
    world.now += 2 * HOUR; world.minutesTake = 90_000; const two = createRunner(world.options(store)); await world.run(two, world.now + 3 * MINUTE);
    const now = await read(store, run); assert.deepEqual([now.note, world.calls.minutes], [null, 1]); assert.ok(world.now - now.doc.seen <= MINUTE); await two.close();
  });
  it('works out a long break as far as the minutes go, then the rest', async () => {
    const { world, store } = set(3), one = createRunner(world.options(store)), run = await begin(store, always(), START); await open(world, one, store, run); await one.close();
    const left = world.now; world.now += 4 * HOUR; world.minutesEnd = { BTC: left + 2 * HOUR }; const two = createRunner(world.options(store, { mark: () => null })); await world.run(two, world.now + MINUTE);
    const half = await read(store, run); assert.equal(half.note?.kind, 'catching_up'); assert.ok(Math.abs(half.doc.seen - left - 2 * HOUR) <= MINUTE);
    world.minutesEnd = {}; await world.run(two, world.now + 2 * MINUTE); assert.ok(world.now - (await read(store, run)).doc.seen <= 4 * MINUTE); await two.close();
  });
  it('gives up on a market without minutes after ten, so that the other stops work again', async () => {
    const { world, store } = set(3), one = createRunner(world.options(store)), spec = always({ universe: { kind: 'list', symbols: ['BTC', 'ETH'] }, sizing: { marginPct: 45, leverage: 2 }, limits: { maxPositions: 2 } }), run = await begin(store, spec, START);
    await open(world, one, store, run, 2); world.minutesEnd = { ETH: world.now }; world.blindFrom = world.now; world.blindUntil = world.now + 2 * MINUTE;
    await world.run(one, world.now + 8 * MINUTE); assert.equal((await read(store, run)).note?.kind, 'catching_up');
    await world.run(one, world.now + 8 * MINUTE); const now = await read(store, run); assert.equal(now.note, null); assert.ok(world.now - now.doc.seen <= MINUTE); await one.close();
  });
});

describe('funding that comes late', () => {
  it('is paid for every hour of a break when it comes, once', async () => {
    const { world, store } = set(3, { funding: 0.0001 }), one = createRunner(world.options(store)), run = await begin(store, always(), START); await open(world, one, store, run); const [p] = (await read(store, run)).doc.state.account.positions; await one.close();
    // Nothing of the five hours is known when the runner is back.
    world.now += 5 * HOUR; world.fundingLate = 5 * HOUR + 20 * MINUTE; const two = createRunner(world.options(store)); await world.run(two, world.now + MINUTE);
    const before = await read(store, run); assert.ok(before.doc.state.owed.length >= 4, String(before.doc.state.owed.length)); assert.equal(viewOf(before, () => null, world.now, { trades: [], equity: [], skips: [], events: [] }).fundingMissedHours, before.doc.state.owed.length);
    world.fundingLate = 0; await world.run(two, world.now + 40 * MINUTE);
    const after = await read(store, run), [q] = after.doc.state.account.positions, want = due(world, p!.size, p!.openedAt, world.now);
    assert.deepEqual([after.doc.state.owed, after.doc.state.markets.BTC!.missingFunding], [[], 0]); assert.ok(Math.abs(q!.funding / want - 1) < 0.02, `${q!.funding} and ${want}`); await two.close();
  });
  it('does not hold up a decision for more than three minutes', async () => {
    const { world, store } = set(2, { funding: 0.0001 }), one = createRunner(world.options(store)), run = await begin(store, always(), START); world.fundingLate = 6 * MINUTE; await open(world, one, store, run);
    const [p] = (await read(store, run)).doc.state.account.positions, hour = Math.ceil((world.now + 1) / HOUR) * HOUR; await world.run(one, hour + 2 * MINUTE); assert.equal((await read(store, run)).doc.bar, hour - QUARTER);
    await world.run(one, hour + 4 * MINUTE); const now = await read(store, run); assert.deepEqual([now.doc.bar, now.doc.state.owed.length], [hour, 1]);
    await world.run(one, hour + 3 * HOUR + 20 * MINUTE); const [q] = (await read(store, run)).doc.state.account.positions, want = due(world, p!.size, p!.openedAt, world.now); assert.ok(Math.abs(q!.funding / want - 1) < 0.02, `${q!.funding} and ${want}`); await one.close();
  });
  it('is paid by a position that closed after the hour and before its decision', async () => {
    const { world, store } = set(2, { funding: 0.01 }), one = createRunner(world.options(store)), run = await begin(store, always({ exit: { unit: 'price', stop: { pct: 0.4 } } }), START); world.delay = 40_000; await open(world, one, store, run);
    let paid = 0;
    for (let i = 0; i < 40 && !paid; i++) {
      // The stop is hit in the first seconds of an hour: the price falls right after it strikes.
      const hour = Math.ceil((world.now + 1) / HOUR) * HOUR; await world.run(one, hour - 5_000); const doc = (await read(store, run)).doc, [p] = doc.state.account.positions; if (!p) continue;
      const real = world.priceAt; world.priceAt = (s, at) => (at > hour && at < hour + 20_000 && s === 'BTC' ? p.stop! * 0.999 : real(s, at)); await world.run(one, hour + 5 * MINUTE); world.priceAt = real; await world.run(one, hour + 20 * MINUTE);
      const { state } = (await read(store, run)).doc; assert.equal(state.owed.length, 0); paid = state.lateFunding; assert.ok(Math.abs(Math.abs(paid) / (0.01 * p.size * p.entry) - 1) < 0.02 || Math.abs(Math.abs(paid) / (0.02 * p.size * p.entry) - 1) < 0.02, String(paid));
    }
    assert.notEqual(paid, 0); await one.close();
  });
});

describe('a deploy that changes the state of a run', () => {
  it('fills in what an older version did not write, and every run goes on', async () => {
    const { world, store } = set(2), one = createRunner(world.options(store)), old = await begin(store, always(), START, OWNER, 'old'), well = await begin(store, always({ exit: { unit: 'price', stop: { pct: 20 } } }), START, OWNER, 'well'); await open(world, one, store, old); await one.close();
    const now = await read(store, old), { owed: _o, fundedTo: _f, lateFunding: _l, ...state } = now.doc.state, { slot: _s, ...doc } = now.doc;
    assert.equal(await store.commit({ id: old.id, rev: now.rev, doc: { ...doc, state } as unknown as typeof now.doc, note: null, trades: [], equity: [], skips: [], events: [], ended: null }), true);
    const logs: string[] = [], two = createRunner(world.options(store, { log: (e) => logs.push(e) })); world.now += 30 * MINUTE; await world.run(two, world.now + HOUR);
    for (const run of [old, well]) { const r = await read(store, run); assert.ok(world.now - r.doc.bar <= QUARTER, run.id); assert.ok(Number.isFinite(r.doc.equity)); }
    assert.ok(!logs.includes('run_failed') && !logs.includes('runner_failed'), logs.join()); await two.close();
  });
  it('and one that cannot be read at all stops only itself', async () => {
    const { world, store } = set(1), bad = await begin(store, always(), START, OWNER, 'bad'), good = await begin(store, always({ exit: { unit: 'price', stop: { pct: 20 } } }), START, OWNER, 'good');
    const broken: LabStore = { ...store, load: async (ids) => (await store.load(ids)).map((r) => (r.id === bad.id ? { ...r, doc: { ...r.doc, state: { ...r.doc.state, owed: null as never } } } : r)) }, one = createRunner(world.options(broken));
    await world.run(one, START + 2 * HOUR); assert.ok((await read(store, good)).doc.bar >= START + 2 * HOUR - QUARTER); assert.equal((await read(store, bad)).rev, 0); await one.close();
  });
});

describe('a card that cannot be read', () => {
  it('does not hold up the others of its batch, and is not asked for at every look', async () => {
    const { world, store } = set(1), runs: Run[] = []; let calls = 0;
    for (let i = 0; i < 5; i++) runs.push(await begin(store, always({ exit: { unit: 'price', stop: { pct: 5 + i } } }), START, OWNER, `c${i}`));
    const real = world.options(store), one = createRunner({ ...real, signals: async (specs, after, until) => { calls++; if (specs.some((s) => s.exit.stop && 'pct' in s.exit.stop && s.exit.stop.pct === 7)) throw new Error('thread ended'); return real.signals(specs, after, until); } });
    await world.run(one, START + 2 * HOUR); const bars = await Promise.all(runs.map(async (r) => (await read(store, r)).doc.bar));
    assert.deepEqual(bars.map((b) => b >= START + 2 * HOUR - QUARTER), [true, true, false, true, true]); assert.ok(calls < 250, String(calls)); await one.close();
  });
});

describe('ending a run', () => {
  it('that nobody visits any more works within a minute after a break', async () => {
    const { world, store } = set(2), one = createRunner(world.options(store)), run = await begin(store, always(), START); await open(world, one, store, run);
    world.minutesDown = true; world.blindFrom = world.now; world.blindUntil = world.now + 40 * MINUTE; await world.run(one, world.now + 5 * MINUTE); await store.visited(OWNER, world.now - LIMITS.unvisitedMs - 1); await world.run(one, world.now + 35 * MINUTE); assert.equal((await read(store, run)).status, 'running');
    world.minutesDown = false; await world.run(one, world.now + MINUTE); const end = await read(store, run); assert.deepEqual([end.status, end.doc.state.ended?.reason], ['ended', 'unvisited']); await one.close();
  });
  it('without any price uses the last one known, and never a number that is none', async () => {
    const { world, store } = set(2), one = createRunner(world.options(store)), run = await begin(store, always(), START); await open(world, one, store, run); await one.close(); await store.visited(OWNER, world.now - LIMITS.unvisitedMs - 1);
    world.now += 4 * HOUR; world.minutesDown = true; const two = createRunner(world.options(store, { mark: () => null })); await world.run(two, world.now + MINUTE);
    const end = await read(store, run), [t] = await store.trades(run.id, 9); assert.equal(end.status, 'ended'); assert.ok([end.doc.equity, end.doc.state.account.cash, t!.exit, t!.pnl].every(Number.isFinite), JSON.stringify([end.doc.equity, t])); assert.equal(world.calls.books, 1, 'only the entry read a book'); await two.close();
  });
});

describe('limits of an account', () => {
  const spec = always({ exit: { unit: 'price', maxHoldHours: 0.25 }, sizing: { marginPct: 95, leverage: 5 }, limits: { maxPositions: 1, drawdownStopPct: 5 } });
  it('end it also when the costs of a closing cross them and nothing is open, as in the backtest', async () => {
    const { world, store } = set(2, { costBps: 25 }), one = createRunner(world.options(store)), run = await begin(store, spec, START); await world.run(one, START + 8 * HOUR);
    const end = await read(store, run), want = runBacktest(spec, world.histories(), { from: START + QUARTER, to: START + 8 * HOUR, costs: world.costs });
    assert.deepEqual([end.status, end.doc.state.ended?.reason, want.ended?.reason], ['ended', 'drawdown_stop', 'drawdown_stop']); assert.equal(end.doc.trades, want.trades.length); assert.ok(Math.abs(end.doc.state.ended!.at - want.ended!.at) <= QUARTER, `${new Date(end.doc.state.ended!.at).toISOString()} and ${new Date(want.ended!.at).toISOString()}`);
    assert.ok(end.doc.state.worstDrop >= 0.05); await one.close();
  });
});
