// A basket of the strongest and the weakest in a running simulation (docs/specs/strategy-builder.md section 22.5): the lab
// ranks as the backtest does, goes on without a market that has stopped, and makes up for a reading that it missed.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DAY, HOUR, QUARTER, runBacktest, type ExitCondition, type Histories, type MarketSymbol, type Spec } from '../../packages/strategy-engine/index.ts';
import { liveRead, NOBODY_QUIET, reachOf, silentIn, type Quiet } from '../../src/lab/live.ts';
import { closingOnly, type RunnerOptions } from '../../src/lab/runner.ts';
import { c, card } from '../strategy-engine/support.ts';
import { begin, createMemoryStore, createRunner, createWorld, MINUTE, OWNER, type World } from './world.ts';

const START = Date.UTC(2026, 5, 1), SIX: MarketSymbol[] = ['BTC', 'ETH', 'SOL', 'ZEC', 'HYPE', 'NEAR'];
const params = (count: number) => ({ count, hours: 72, measure: 'move', mode: 'with' }), leaves = (count: number): ExitCondition => ({ block: 'top_bottom', params: params(count), is: 'gone' });
const basket = (into = 2, out = into, more: Partial<Spec> = {}): Spec => card({
  symbols: SIX, timeframe: '4h', direction: 'both', entry: [[c('top_bottom', params(into))]], exit: { unit: 'price', when: [leaves(out)] },
  sizing: { marginPct: 20, leverage: 1 }, limits: { maxPositions: 2 * into, maxSameSide: into }, ...more,
});
/** Loud enough for the order of the six to change from day to day. */
const loud = (days: number, seed = 7) => createWorld(SIX, START, days, seed, { swing: 0.004 });
const cut = (data: Histories, symbol: MarketSymbol, at: number): Histories => { const f = data[symbol]!.fine!, n = f.t.filter((t) => t < at).length; return { ...data, [symbol]: { ...data[symbol]!, fine: { t: f.t.slice(0, n), o: f.o.slice(0, n), h: f.h.slice(0, n), l: f.l.slice(0, n), c: f.c.slice(0, n) } } }; };
type Store = ReturnType<typeof createMemoryStore>;
const load = async (store: Store, id: string) => (await store.load([id]))[0]!;
const held = async (store: Store, id: string) => (await load(store, id)).doc.state.account.positions.map((p) => `${p.side > 0 ? 'long' : 'short'} ${p.symbol}`).sort();
/** What the ranking of the backtest holds at a moment. */
const wanted = (world: World, spec: Spec, at: number) => runBacktest(spec, world.histories(at + QUARTER), { from: START, to: at + QUARTER, costs: world.costs }).openAtEnd.map((p) => `${p.side} ${p.symbol}`).sort();

describe('a basket in a running simulation', () => {
  it('trades what the backtest trades, at the same closes', async () => {
    const world = loud(8), store = createMemoryStore(), runner = createRunner(world.options(store)), spec = basket(1, 2), run = await begin(store, spec, START - MINUTE), end = START + 7 * DAY + HOUR;
    await world.run(runner, end, 60_000);
    const key = (x: { symbol: string; side: string; openedAt: number; closedAt: number }) => `${x.side} ${x.symbol} ${(x.openedAt - START) / HOUR} ${(x.closedAt - START) / HOUR}`;
    const live = (await store.trades(run.id, 500)).map(key).sort(), past = runBacktest(spec, world.histories(end), { from: START, to: end, costs: world.costs });
    assert.ok(live.length >= 4, `${live.length} trades`); assert.deepEqual(live, past.trades.map(key).sort());
    assert.ok(live.every((x) => x.split(' ').slice(2).every((h) => Number(h) % 24 === 0)), 'only at 00:00 UTC'); assert.deepEqual(await held(store, run.id), past.openAtEnd.map((p) => `${p.side} ${p.symbol}`).sort());
    assert.equal((await load(store, run.id)).doc.state.account.positions.length, 2); await runner.close();
  });

  const STOPS = START + 5 * HOUR + 20 * MINUTE, QUIET: Quiet = { prices: ['SOL'], volume: [] };
  it('is not held up by a market that has stopped, but by one that is only late', () => {
    const world = loud(3), now = START + 2 * DAY, gone = cut(world.histories(now), 'SOL', STOPS), spec = basket();
    assert.deepEqual([...silentIn(spec, gone, QUIET)], ['SOL']); assert.equal(reachOf(spec, gone, now, 0, QUIET), now);
    assert.ok(reachOf(spec, gone, now) < STOPS + QUARTER, 'nobody has asked again yet: it may hold the close that is missing');
    const leader = basket(2, 2, { entry: [[c('leader', { hours: 24, minMovePct: 0, minLeadPct: 0 })]] }); assert.deepEqual([...silentIn(leader, gone, QUIET)], [], 'the strongest one of a list is another one without it');
    const read = liveRead(spec, now - DAY - HOUR, now, gone, QUIET), at = (end: number) => read.signals.filter((s) => s.end === end);
    assert.ok(at(now).length === 5 && !at(now).some((s) => s.symbol === 'SOL')); assert.deepEqual([1, -1].map((side) => at(now).filter((s) => s.entry === side).length), [2, 2], 'both groups are full without it');
  });
  /** SOL gives nothing any more from STOPS on; three hours later the lab knows. */
  const halting = (world: World, store: Store): RunnerOptions => {
    const real = world.options(store), gone = () => world.now >= STOPS, known = () => world.now >= STOPS + 3 * HOUR + QUARTER, last = Math.floor(STOPS / QUARTER) * QUARTER;
    return {
      ...real, version: () => Math.floor((world.now - world.delay) / QUARTER) * 2 + (known() ? 1 : 0), halted: () => new Map(known() ? [['SOL', last]] : []), mark: (s) => (s === 'SOL' && gone() ? { price: world.priceAt(s, STOPS), at: STOPS } : real.mark(s)),
      signals: async (specs, after, until) => { const d = world.histories(Math.floor((world.now - world.delay) / QUARTER) * QUARTER), seen = gone() ? cut(d, 'SOL', last) : d; return specs.map((s) => liveRead(s, after, until, seen, known() ? QUIET : NOBODY_QUIET)); },
      minutes: async (s, from, to) => (await real.minutes(s, from, to)).filter((x) => s !== 'SOL' || x[0] < STOPS),
    };
  };
  it('goes on while a market it holds has stopped, never with more than its number on a side', async () => {
    // A seed for which SOL is held when it stops.
    for (let seed = 1; ; seed++) {
      assert.ok(seed < 40, 'no seed holds SOL'); const world = loud(4, seed); if (!wanted(world, basket(), START).some((x) => x.endsWith('SOL'))) continue;
      const store = createMemoryStore(), runner = createRunner(halting(world, store)), run = await begin(store, basket(), START - MINUTE); await world.run(runner, START + DAY + 5 * MINUTE, 30_000);
      const now = await load(store, run.id), open = now.doc.state.account.positions; assert.equal(now.note, null); assert.equal(now.doc.bar, START + DAY, 'the day is decided at once');
      assert.ok(open.some((p) => p.symbol === 'SOL')); assert.ok([1, -1].every((side) => open.filter((p) => p.side === side).length <= 2));
      const without = liveRead(basket(), START + DAY - 1, START + DAY, cut(world.histories(START + DAY), 'SOL', STOPS), QUIET).signals;
      for (const p of open.filter((x) => x.symbol !== 'SOL')) assert.equal(without.find((s) => s.symbol === p.symbol)!.entry, p.side, `${p.symbol} is in the ranking of the five`);
      await world.run(runner, STOPS + DAY + HOUR, 60_000); const trades = await store.trades(run.id, 500); assert.deepEqual(trades.filter((x) => x.symbol === 'SOL').map((x) => x.reason), ['halted']);
      await world.run(runner, START + 2 * DAY + 5 * MINUTE, 60_000); assert.equal((await load(store, run.id)).doc.state.account.positions.length, 4, 'the free place is filled'); await runner.close(); return;
    }
  });

  it('is off at 00:00 UTC: what left its group is closed then, what came in opens four hours later', async () => {
    for (let seed = 1; ; seed++) {
      assert.ok(seed < 40, 'no seed changes its groups'); const world = loud(4, seed), before = wanted(world, basket(), START + DAY - HOUR), after = wanted(world, basket(), START + DAY); if (before.join() === after.join()) continue;
      const store = createMemoryStore(), one = createRunner(world.options(store)), run = await begin(store, basket(), START - MINUTE); await world.run(one, START + DAY - 10 * MINUTE, 60_000); assert.deepEqual(await held(store, run.id), before); await one.close();
      world.now = START + DAY + 30 * MINUTE; const two = createRunner(world.options(store)); await world.run(two, START + DAY + HOUR, 20_000);
      const stay = before.filter((x) => after.includes(x)); assert.deepEqual(await held(store, run.id), stay, 'only those that stay'); assert.ok((await store.trades(run.id, 500)).every((x) => x.closedAt === START + DAY));
      await world.run(two, START + DAY + 4 * HOUR + MINUTE, 60_000); assert.deepEqual(await held(store, run.id), after, 'complete again at 04:00');
      const late = (await store.skips(run.id, 50)).filter((x) => x.reason === 'late'); assert.equal(late.length, after.length - stay.length); await two.close(); return;
    }
  });

  it('lets what is open leave by the ranking it was opened with, also after a restart', async () => {
    assert.deepEqual(closingOnly(basket(), ['SOL']), basket(), 'the whole list is ranked, not only what is held');
    const world = loud(8, 3), store = createMemoryStore(), one = createRunner(world.options(store)), first = basket(2, 3), run = await begin(store, first, START - MINUTE); await world.run(one, START + 2 * HOUR, 60_000);
    const opened = await held(store, run.id); assert.equal(opened.length, 4);
    await store.save({ owner: OWNER, ref: 'x', strategy: (await load(store, run.id)).strategy, version: 2, name: 'Two', spec: basket(1), card: null, at: world.now, private: null }); await world.run(one, START + 3 * HOUR, 60_000);
    assert.equal((await load(store, run.id)).version, 2); assert.deepEqual(await held(store, run.id), opened, 'an edit closes nothing'); await one.close();
    const two = createRunner(world.options(store)), end = START + 7 * DAY + HOUR; await world.run(two, end, 60_000);
    // By the first rules each of the four would have closed at these moments.
    const past = runBacktest(first, world.histories(end), { from: START, to: end, costs: world.costs }).trades.filter((x) => x.openedAt === START), live = (await store.trades(run.id, 500)).filter((x) => x.openedAt === START);
    assert.ok(past.length > 0); assert.deepEqual(live.map((x) => [x.symbol, x.closedAt]).sort(), past.map((x) => [x.symbol, x.closedAt]).sort()); await two.close();
  });
});
