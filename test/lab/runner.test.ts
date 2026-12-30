// Simulations on a made-up market with a made-up clock: next to the backtest of the same bars, through crashes, blind
// stretches and late candles, and three hundred at once.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DAY, HOUR, QUARTER, runBacktest, type MarketSymbol, type SkippedSignal, type Spec } from '../../packages/strategy-engine/index.ts';
import type { Runner } from '../../src/lab/runner.ts';
import { LIMITS, type EquityPoint, type LabStore, type Run, type RunEvent, type RunTrade } from '../../src/lab/store.ts';
import { entryView } from '../../src/lab/community.ts';
import { summaryOf, viewOf } from '../../src/lab/view.ts';
import { c, card } from '../strategy-engine/support.ts';
import { begin, createMemoryStore, createRunner, createWorld, MINUTE, OTHER, OWNER, type World } from './world.ts';

const START = Date.UTC(2026, 5, 1);
const CROSS = c('ma_cross', { ma: 'ema', fast: 5, slow: 13 }), CANDLE = c('candle', {});
const busy = (more: Partial<Spec> & { symbols?: readonly MarketSymbol[] } = {}): Spec => card({ symbols: ['BTC', 'ETH', 'SOL'], direction: 'both', entry: [[CROSS]], exit: { unit: 'price', stop: { pct: 0.8 }, takeProfit: 2, when: [{ ...CROSS, is: 'opposite' }] }, sizing: { marginPct: 30, leverage: 3 }, limits: { maxPositions: 2 }, ...more });
const always = (more: Partial<Spec> = {}) => card({ entry: [[CANDLE]], exit: { unit: 'price', stop: { pct: 1.2 } }, sizing: { marginPct: 90, leverage: 2 }, ...more });
const trades = async (store: LabStore, run: Run) => [...await store.trades(run.id, 1e6)].reverse();
const read = async (store: LabStore, run: Run) => (await store.run(OWNER, run.id))!;
/** The cash of a run is its start and what every trade and open position did to it, to the cent. */
async function adds(store: LabStore, run: Run): Promise<void> {
  const { doc } = await read(store, run), list = await trades(store, run), { cash, positions } = doc.state.account;
  const sum = 1_000 + list.reduce((s, t) => s + t.pnl, 0) + positions.reduce((s, p) => s - p.fees + p.funding, 0);
  assert.ok(Math.abs(sum - cash) < 1e-6, `${sum} is not ${cash}`);
  assert.equal(new Set([...list, ...positions].map((t) => `${t.symbol} ${t.openedAt}`)).size, list.length + positions.length, 'one order for a market and a bar');
}
const set = (days: number, seed = 11, more: Parameters<typeof createWorld>[4] = {}, symbols: readonly MarketSymbol[] = ['BTC', 'ETH', 'SOL']) => { const world = createWorld(symbols, START, days, seed, more), store = createMemoryStore(); return { world, store }; };
/** What everybody sees of a public one. */
const seen = (run: Run, world: World, trades: readonly RunTrade[], equity: readonly EquityPoint[] = [], skips: readonly SkippedSignal[] = [], events: readonly RunEvent[] = []) => entryView({ id: 'e_1', name: 'x', copies: 0, origin: null, run, shown: run.doc.shown!, person: { id: 'u_1', nickname: 'x' } }, { latest: (r) => r }, (s) => world.priceAt(s, world.now), world.now, { trades, equity, skips, events }, new Map());
/** Until a position is open. */
async function open(world: World, runner: Runner, store: LabStore, run: Run): Promise<void> {
  for (let i = 0; i < 400 && !(await read(store, run)).doc.state.account.positions.length; i++) await world.run(runner, world.now + MINUTE);
  assert.equal((await read(store, run)).doc.state.account.positions.length, 1);
}

describe('a simulation next to the backtest of the same bars', () => {
  const cards: [string, Spec][] = [
    ['signals close', busy()],
    ['locks, a trailing stop and a time limit', busy({ exit: { unit: 'price', stop: { pct: 0.7 }, trail: { pct: 0.6, after: 0.8 }, locks: [{ at: 1.5, keep: 50 }], maxHoldHours: 5 }, limits: { maxPositions: 3, cooldownHours: 0.5, pauseAfterLosses: 3, pauseHours: 2 } })],
    ['hourly, sized by risk', busy({ timeframe: '1h', exit: { unit: 'price', stop: { atr: 1.5 }, takeProfit: 3 }, sizing: { riskPct: 2, maxLeverage: 5 } })],
  ];
  it('opens on the same bars, closes for the same reasons within a bar, at prices a few basis points apart', async () => {
    const { world, store } = set(3, 11, { costBps: 3 }), runner = createRunner(world.options(store)), runs: Run[] = [], to = START + 2 * DAY;
    for (const [name, spec] of cards) runs.push(await begin(store, { ...spec, name: name.slice(0, 20) }, START, OWNER, name.slice(0, 8)));
    await world.run(runner, to + MINUTE, 10_000);
    let all = 0, sameExit = 0;
    for (const [i, [name, spec]] of cards.entries()) {
      const want = runBacktest(spec, world.histories(), { from: START + QUARTER, to, costs: world.costs }), got = (await trades(store, runs[i]!)).filter((t) => t.closedAt <= to);
      await adds(store, runs[i]!);
      const key = (t: { symbol: string; side: string; openedAt: number }) => `${t.symbol} ${t.side} ${t.openedAt}`, mine = new Map(got.map((t) => [key(t), t]));
      const both = want.trades.flatMap((w) => { const g = mine.get(key(w)); return g ? [{ w, g }] : []; });
      assert.ok(want.trades.length >= 5, name);
      assert.ok(both.length >= 0.9 * Math.max(want.trades.length, got.length), `${name}: ${both.length} of ${want.trades.length} and ${got.length}`);
      for (const { w, g } of both) {
        all++;
        if (g.reason === w.reason && w.closedAt - g.closedAt >= 0 && w.closedAt - g.closedAt < QUARTER) sameExit++;
        assert.ok(Math.abs(g.entry / w.entry - 1) < 0.002, `${name}: entry ${g.entry} and ${w.entry}`);
      }
      assert.ok(Math.abs((await read(store, runs[i]!)).doc.equity - want.endEquity) < 15, name);
    }
    assert.ok(sameExit >= 0.9 * all, `${sameExit} of ${all} exits`);
    await runner.close();
  });
  it('begins with the first close after its start', async () => {
    const { world, store } = set(1); world.now = START + 7 * MINUTE;
    const runner = createRunner(world.options(store)), run = await begin(store, always(), world.now);
    await world.run(runner, START + QUARTER - 5_000);
    assert.deepEqual([(await read(store, run)).doc.checked, (await read(store, run)).doc.state.skips], [null, 0]);
    await open(world, runner, store, run);
    const [p] = (await read(store, run)).doc.state.account.positions;
    assert.ok(p!.openedAt >= START + QUARTER && p!.filledAt! - p!.openedAt <= 15_000);
    await runner.close();
  });
});

describe('a break', () => {
  it('works out from recorded minutes what it missed, and lists the entries that came too late', async () => {
    const { world, store } = set(2), one = createRunner(world.options(store)), run = await begin(store, always({ exit: { unit: 'price', stop: { pct: 0.5 } } }), START);
    await open(world, one, store, run); await one.close();
    const before = await read(store, run), p = before.doc.state.account.positions[0]!;
    world.now += 5 * HOUR + 3 * MINUTE;
    const two = createRunner(world.options(store));
    await world.run(two, world.now + 20_000);
    const after = await read(store, run), [t] = await trades(store, run), events = await store.events(run.id, 9);
    assert.deepEqual([t!.history, t!.reason], [true, 'stop']);
    assert.ok(Math.abs(t!.exit / p.stop! - 1) < 1e-9, 'filled at the stop, as a backtest does');
    const missed = await store.skips(run.id, 99), first = world.minutes.BTC!.find((m) => m[0] >= before.doc.seen && m[3] <= p.stop!)!;
    assert.ok(t!.closedAt - first[0] <= QUARTER && t!.closedAt >= first[0]);
    assert.ok(missed.some((s) => s.reason === 'late'), 'late entries are listed');
    assert.deepEqual([events[0]!.kind, after.doc.bar], ['gap', Math.floor(world.now / QUARTER) * QUARTER]);
    assert.equal(after.doc.state.markets.BTC!.missingFunding, 0);
    await adds(store, run); await two.close();
  });
  it('pays the funding of the hours it was away', async () => {
    const { world, store } = set(2, 11, { funding: 0.0001 }), one = createRunner(world.options(store)), run = await begin(store, always({ exit: { unit: 'price', stop: { pct: 30 } } }), START);
    await open(world, one, store, run);
    const opened = (await read(store, run)).doc.state.account.positions[0]!.openedAt; await one.close();
    world.now += 6 * HOUR;
    const two = createRunner(world.options(store)); await world.run(two, world.now + 20_000);
    const [p] = (await read(store, run)).doc.state.account.positions, rates = world.histories().BTC!.funding!;
    const want = [...rates.t].reduce((s, t, i) => (t > opened && t <= world.now ? s - rates.rate[i]! * p!.size * world.priceAt('BTC', t) : s), 0);
    assert.ok(Math.abs(p!.funding / want - 1) < 0.02, `${p!.funding} and ${want}`);
    await two.close();
  });
  it('does not mind a restart of half a minute', async () => {
    const { world, store } = set(1), run = await begin(store, always({ exit: { unit: 'price', stop: { pct: 5 } } }), START);
    let runner = createRunner(world.options(store)); await open(world, runner, store, run);
    for (let i = 0; i < 5; i++) { await runner.close(); world.now += 30_000; runner = createRunner(world.options(store)); await world.run(runner, world.now + 4 * MINUTE); }
    assert.deepEqual([(await store.events(run.id, 9)).length, world.calls.minutes, (await trades(store, run)).length], [0, 0, 0]);
    await runner.close();
  });
  it('waits when prices stop, says so, and catches up when they are back', async () => {
    const { world, store } = set(1), runner = createRunner(world.options(store)), run = await begin(store, always({ exit: { unit: 'price', stop: { pct: 0.25 } } }), START);
    await open(world, runner, store, run);
    world.minutesDown = true; world.blindFrom = world.now; world.blindUntil = world.now + 100 * MINUTE;
    await world.run(runner, world.now + 95 * MINUTE);
    let now = await read(store, run);
    assert.equal(now.note?.kind, 'catching_up'); assert.equal((await trades(store, run)).length, 0, 'no fill at a price nobody has seen');
    await world.run(runner, world.now + 8 * MINUTE); world.minutesDown = false;
    await world.run(runner, world.now + MINUTE);
    now = await read(store, run);
    assert.deepEqual([now.note, now.doc.bar, (await store.events(run.id, 9)).map((e) => e.kind)], [null, Math.floor(world.now / QUARTER) * QUARTER - (world.now % QUARTER ? 0 : QUARTER), ['gap']]);
    assert.ok(world.calls.minutes < 110 * 2, `${world.calls.minutes} reads: a failed one is not repeated at every look`);
    await adds(store, run); await runner.close();
  });
  it('is on hold after three hours without candles, and goes on by itself', async () => {
    const { world, store } = set(2), runner = createRunner(world.options(store)), run = await begin(store, always({ exit: { unit: 'price', stop: { pct: 9 } } }), START);
    await world.run(runner, START + HOUR);
    world.delay = 1e12;
    await world.run(runner, START + HOUR + 40 * MINUTE, 15_000); assert.equal((await read(store, run)).note?.kind, 'waiting_prices');
    await world.run(runner, START + 5 * HOUR, 30_000);
    assert.equal((await read(store, run)).note?.kind, 'held');
    world.delay = 5_000; await world.run(runner, world.now + 2 * MINUTE);
    const now = await read(store, run);
    assert.deepEqual([now.note, now.doc.bar, (await store.events(run.id, 9)).map((e) => e.kind)], [null, START + 5 * HOUR, ['resumed', 'held']]);
    await runner.close();
  });
  it('still opens four minutes after a close of 15m bars, and not after seven', async () => {
    for (const [delay, want] of [[4 * MINUTE, 'open'], [7 * MINUTE, 'late']] as const) {
      const { world, store } = set(1); world.delay = delay;
      const runner = createRunner(world.options(store)), run = await begin(store, always(), START);
      await world.run(runner, START + 3 * HOUR, 20_000);
      const { doc } = await read(store, run), n = doc.trades + doc.state.account.positions.length;
      if (want === 'open') assert.ok(n > 0); else { assert.equal(n, 0); assert.ok((await store.skips(run.id, 99)).every((s) => s.reason === 'late')); }
      await runner.close();
    }
  });
});

describe('a crash', () => {
  /** A store that dies at a commit with a trade or a new position in it: before it is written, or right after. */
  const dying = (store: LabStore, when: 'before' | 'after'): LabStore & { died: boolean } => {
    const out = Object.assign(Object.create(null) as LabStore, store, { died: false });
    let had = 0;
    out.commit = async (change) => {
      const now = change.doc.state.account.positions.length + change.trades.length, fills = now > 0 && now !== had;
      had = change.doc.state.account.positions.length;
      if (!fills) return store.commit(change);
      if (when === 'after') await store.commit(change);
      out.died = true;
      throw new Error('connection lost');
    };
    return out;
  };
  for (const when of ['before', 'after'] as const) {
    it(`never trades twice when it dies ${when} the write`, async () => {
      const { world, store } = set(2), run = await begin(store, busy(), START);
      let died = 0;
      while (world.now < START + DAY) {
        const broken = dying(store, when), one = createRunner(world.options(broken));
        for (let i = 0; i < 12 * 90 && !broken.died; i++) await world.run(one, world.now + 5_000);
        await one.close(); world.now += 25_000;
        const two = createRunner(world.options(store)); await world.run(two, world.now + 40 * MINUTE); await two.close();
        if (broken.died) died++;
      }
      assert.ok(died >= 5, String(died));
      assert.ok((await trades(store, run)).length >= 5);
      await adds(store, run);
    });
  }
  it('lets only one of two services work, and the other take over', async () => {
    const { world, store } = set(1), run = await begin(store, always(), START), one = createRunner(world.options(store)), two = createRunner(world.options(store));
    await one.beat(); await two.beat();
    assert.deepEqual([one.status().active, two.status().active], [true, false]);
    await open(world, one, store, run); await one.close(); await two.beat();
    assert.equal(two.status().active, true); await world.run(two, world.now + HOUR); await adds(store, run); await two.close();
  });
  it('stops writing when it has lost the lock', async () => {
    const { world, store } = set(1), run = await begin(store, always(), START); let lost = false;
    const shaky: LabStore = { ...store, lock: async () => { const lock = await store.lock(); return lock && { ...lock, check: async () => { if (lost) throw new Error('lab_lock_lost'); return lock.check(); } }; } };
    const one = createRunner(world.options(shaky)); await open(world, one, store, run); lost = true;
    const { rev } = await read(store, run); await world.run(one, world.now + HOUR);
    assert.equal((await read(store, run)).rev, rev); await one.close();
  });
  it('lets one broken run be, and goes on with the others', async () => {
    const { world, store } = set(1), bad = await begin(store, always(), START, OWNER, 'bad'), good = await begin(store, always({ universe: { kind: 'list', symbols: ['ETH'] } }), START, OWNER, 'good'), logs: string[] = [];
    const odd: LabStore = { ...store, commit: (change) => (change.id === bad.id ? Promise.reject(new Error('odd')) : store.commit(change)) }, runner = createRunner(world.options(odd, { log: (event) => logs.push(event) }));
    await world.run(runner, START + 2 * HOUR);
    assert.deepEqual([(await read(store, good)).doc.bar, (await read(store, bad)).rev], [START + 2 * HOUR - QUARTER, 0]);
    assert.ok(logs.filter((x) => x === 'run_failed').length < 130, 'not at every look'); await runner.close();
  });
});

describe('the end of a run', () => {
  it('closes what is open, and never writes again', async () => {
    const { world, store } = set(1), runner = createRunner(world.options(store)), run = await begin(store, always({ exit: { unit: 'price', stop: { pct: 9 } } }), START);
    await open(world, runner, store, run); await store.visited(OWNER, world.now - LIMITS.unvisitedMs - 1); await world.run(runner, world.now + 5_000);
    const end = await read(store, run), [t] = await trades(store, run);
    assert.deepEqual([end.status, end.doc.state.ended?.reason, t!.reason, end.doc.state.account.positions.length], ['ended', 'unvisited', 'stopped', 0]);
    await world.run(runner, world.now + HOUR); assert.equal((await read(store, run)).rev, end.rev); await adds(store, run); await runner.close();
  });
  it('ends a run that nobody has looked at for sixty days', async () => {
    const { world, store } = set(62, 3, {}, ['BTC']), runner = createRunner(world.options(store)), run = await begin(store, always({ timeframe: '1d', exit: { unit: 'price', stop: { pct: 50 } } }), START), seen = await begin(store, always({ timeframe: '1d', exit: { unit: 'price', stop: { pct: 40 } } }), START, OTHER, 'seen');
    await runner.beat(); world.now = START + LIMITS.unvisitedMs - DAY; await store.visited(OTHER, world.now); await runner.beat();
    assert.equal((await read(store, run)).status, 'running');
    world.now += 2 * DAY; for (let i = 0; i < 6; i++) await world.run(runner, world.now + 5_000);
    assert.deepEqual([(await read(store, run)).doc.state.ended?.reason, (await store.run(OTHER, seen.id))!.status], ['unvisited', 'running']);
    await runner.close();
  });
  it('forgets a run whose strategy was deleted', async () => {
    const { world, store } = set(1), runner = createRunner(world.options(store)), run = await begin(store, always(), START);
    await open(world, runner, store, run); await store.remove(OWNER, run.strategy); await world.run(runner, world.now + MINUTE);
    assert.equal(runner.status().runs, 0); await runner.close();
  });
});

describe('other rules while the account goes on', () => {
  const edit = async (store: LabStore, run: Run, spec: Spec, version: number, owner = OWNER) => store.save({ owner, ref: 'x', strategy: run.strategy, version, name: spec.name, spec, card: null, private: null, at: 0 });
  const wide = { unit: 'price', stop: { pct: 9 } } as const;
  it('keeps the money, the trades and the line, and opens the next position by the new rules', async () => {
    const { world, store } = set(3), runner = createRunner(world.options(store)), run = await begin(store, always({ exit: { unit: 'price', stop: { pct: 0.4 } } }), START);
    await world.run(runner, START + 6 * HOUR); await open(world, runner, store, run);
    const before = await read(store, run), n = before.doc.trades, held = before.doc.state.account.positions[0]!, points = (await store.equity(run.id)).length; assert.ok(n > 1);
    await edit(store, run, always({ universe: { kind: 'list', symbols: ['ETH'] }, exit: { unit: 'price', stop: { pct: 0.7 } }, sizing: { marginPct: 30, leverage: 3 } }), 2); await world.run(runner, world.now + 5_000);
    const now = await read(store, run); assert.deepEqual([now.id, now.version, now.doc.trades, now.doc.editedAt, now.startedAt, now.doc.state.worstDrop >= before.doc.state.worstDrop], [run.id, 2, n, world.now, START, true]); assert.ok(Math.abs(now.doc.equity - before.doc.equity) < 60);
    assert.deepEqual([now.doc.state.account.positions[0]!.stop, now.doc.state.account.positions[0]!.rules, now.doc.older.map((x) => x.version)], [held.stop, 1, [1]], 'what is open keeps its stop');
    await world.run(runner, world.now + 9 * HOUR); const later = await read(store, run), all = await trades(store, run), next = all.slice(n + 1); assert.deepEqual([all[n]!.symbol, all[n]!.openedAt], ['BTC', held.openedAt]);
    assert.ok(next.length > 0 && next.every((t) => t.symbol === 'ETH')); assert.ok(next.some((t) => t.reason === 'stop' && Math.abs(Math.abs(t.exit / t.entry - 1) - 0.007) < 0.001)); assert.deepEqual([later.doc.older, later.doc.state.account.positions.every((p) => p.rules === undefined)], [[], true], 'the old rules go with the last position of theirs');
    assert.ok((await store.equity(run.id)).length > points); assert.deepEqual((await store.events(run.id, 9)).map((e) => e.kind), ['edited']); await adds(store, run); await runner.close();
  });
  it('closes an open position when the rules it was opened with say so, on their candles, also through a restart', async () => {
    const turn = { ...CROSS, is: 'opposite' as const }, first = busy({ symbols: ['BTC'], exit: { unit: 'price', when: [turn] } }), next = busy({ symbols: ['SOL'], timeframe: '4h', exit: { unit: 'price', stop: { pct: 40 } } });
    const { world, store } = set(4), alone = await begin(store, first, START, OTHER), run = await begin(store, first, START); let runner = createRunner(world.options(store)); await world.run(runner, START + 9 * HOUR, 10_000); await open(world, runner, store, run);
    const p = (await read(store, run)).doc.state.account.positions[0]!; await edit(store, run, next, 2); await world.run(runner, world.now + 10_000); assert.equal((await read(store, run)).version, 2); await runner.close(); runner = createRunner(world.options(store)); await world.run(runner, world.now + DAY, 10_000);
    const mine = (await trades(store, run)).find((t) => t.symbol === 'BTC' && t.openedAt === p.openedAt)!, theirs = (await trades(store, alone)).find((t) => t.openedAt === p.openedAt)!; assert.deepEqual([mine.reason, mine.closedAt, mine.exit], ['signal', theirs.closedAt, theirs.exit], 'as the one next to it that was not changed');
    assert.ok(!(await trades(store, run)).some((t) => t.symbol === 'BTC' && t.openedAt > p.openedAt)); await adds(store, run); await runner.close();
  });
  it('pays the funding of a market that the new rules do not trade', async () => {
    const { world, store } = set(2, 11, { funding: 0.0001 }), runner = createRunner(world.options(store)), run = await begin(store, always({ exit: wide }), START); await open(world, runner, store, run);
    await edit(store, run, always({ universe: { kind: 'list', symbols: ['ETH'] }, exit: wide, limits: { maxPositions: 1 } }), 2); await world.run(runner, world.now + 5 * HOUR, 10_000);
    const { doc } = await read(store, run), p = doc.state.account.positions[0]!, rates = world.histories().BTC!.funding!, want = [...rates.t].reduce((x, t, i) => (t > p.openedAt && t <= world.now ? x - rates.rate[i]! * p.size * world.priceAt('BTC', t) : x), 0); assert.equal(p.symbol, 'BTC'); assert.ok(Math.abs(p.funding / want - 1) < 0.02, `${p.funding} and ${want}`); assert.deepEqual([doc.state.owed, doc.state.markets.BTC!.missingFunding], [[], 0]); await runner.close();
  });
  it('counts a drawdown limit that was changed from the moment of the change, and the largest drop from the start', async () => {
    const { world, store } = set(2), runner = createRunner(world.options(store)), run = await begin(store, always({ exit: { unit: 'price', stop: { pct: 0.3 } }, sizing: { marginPct: 95, leverage: 5 } }), START); await world.run(runner, START + 8 * HOUR, 10_000);
    const was = await read(store, run); assert.ok(was.doc.state.worstDrop > 0.03, String(was.doc.state.worstDrop)); assert.ok(was.doc.equity < was.doc.state.peak * 0.98);
    await edit(store, run, always({ exit: wide, limits: { ...card().limits, drawdownStopPct: 2 } }), 2); await world.run(runner, world.now + 5_000);
    const now = await read(store, run); assert.deepEqual([now.status, now.version], ['running', 2], 'what was lost before does not end it at once'); assert.ok(now.doc.state.limitPeak! < now.doc.state.peak); assert.ok(now.doc.state.worstDrop >= was.doc.state.worstDrop); await runner.close();
  });
  it('waits for prices, and says that a change is on its way', async () => {
    const { world, store } = set(1), runner = createRunner(world.options(store)), run = await begin(store, always({ exit: wide }), START); await open(world, runner, store, run);
    world.minutesDown = true; world.blindFrom = world.now; world.blindUntil = world.now + HOUR; await world.run(runner, world.now + 5 * MINUTE); await edit(store, run, always({ exit: { unit: 'price', stop: { pct: 3 } } }), 2); await world.run(runner, world.now + 20 * MINUTE);
    const waits = await read(store, run); assert.deepEqual([waits.version, summaryOf(waits, () => null, world.now).changing], [1, true]); world.now = world.blindUntil; world.minutesDown = false; await world.run(runner, world.now + 2 * MINUTE);
    const now = await read(store, run); assert.deepEqual([now.version, summaryOf(now, () => null, world.now).changing], [2, false]); await adds(store, run); await runner.close();
  });
  it('shows others the account from the moment it is public, with its own drop', async () => {
    const { world, store } = set(2), runner = createRunner(world.options(store)), run = await begin(store, always({ exit: { unit: 'price', stop: { pct: 0.3 } }, sizing: { marginPct: 95, leverage: 5 } }), START); await store.setPrivate(OWNER, run.strategy, true);
    await world.run(runner, START + 6 * HOUR, 10_000); const hidden = await read(store, run); assert.equal(hidden.doc.shown?.at, START, 'it was public when it began'); await runner.close();
    const again = set(2), two = createRunner(again.world.options(again.store)), { strategy } = await again.store.save({ owner: OWNER, ref: 'p', strategy: null, version: 1, name: 'x', spec: always({ exit: { unit: 'price', stop: { pct: 0.3 } }, sizing: { marginPct: 95, leverage: 5 } }), card: null, private: true, at: START }), { run: quiet } = await again.store.start(OWNER, strategy, START);
    await again.world.run(two, START + 6 * HOUR, 10_000); assert.equal((await read(again.store, quiet)).doc.shown, null); await again.store.setPrivate(OWNER, strategy, false); await again.world.run(two, again.world.now + 5_000);
    const { doc } = await read(again.store, quiet); assert.deepEqual([doc.shown!.at, doc.shown!.trades], [again.world.now, doc.trades]); assert.ok(doc.shown!.equity !== 1_000 && doc.state.since!.worstDrop < 0.001 && doc.state.worstDrop > 0.02);
    await again.world.run(two, again.world.now + 3 * HOUR, 10_000); const later = (await read(again.store, quiet)).doc; assert.deepEqual([later.shown!.at, later.shown!.equity, later.shown!.held], [doc.shown!.at, doc.shown!.equity, doc.shown!.held]); assert.ok(later.state.since!.worstDrop > doc.state.since!.worstDrop && later.state.since!.worstDrop <= later.state.worstDrop); await two.close();
  });
  it('does not hand the gains and trades of positions from before to those who see it since', async () => {
    const { world, store } = set(3), runner = createRunner(world.options(store)), spec = always({ exit: { unit: 'price', stop: { pct: 0.6 }, takeProfit: 0.9 }, sizing: { marginPct: 90, leverage: 5 } }), { strategy } = await store.save({ owner: OWNER, ref: 'p', strategy: null, version: 1, name: 'x', spec, card: null, private: true, at: START }), { run } = await store.start(OWNER, strategy, START);
    const mark = (s: MarketSymbol) => world.priceAt(s, world.now), entry = async () => seen(await read(store, run), world, await store.trades(run.id, 300));
    // Until a position is well up, or well down: that part is nobody else's business.
    let far = false; for (let i = 0; i < 4_000 && !far; i++) { await world.run(runner, world.now + MINUTE); const s = summaryOf(await read(store, run), mark, world.now); far = s.open === 1 && Math.abs(s.openPct) > 1.5; } assert.ok(far);
    await store.setPrivate(OWNER, strategy, false); await world.run(runner, world.now + 5_000); const at = await read(store, run), first = await entry(), held = at.doc.state.account.positions[0]!; assert.deepEqual([at.doc.shown!.at, at.doc.shown!.held.map((h) => [h.symbol, h.openedAt])], [world.now, [[held.symbol, held.openedAt]]]);
    assert.ok(Math.abs(first.openPct) < 0.01 && Math.abs(first.returnPct) < 0.01, JSON.stringify([first.openPct, first.returnPct])); assert.deepEqual([first.open, first.trades, first.winPct, first.costUsd, first.fundingUsd], [1, 0, null, 0, 0]);
    // The position is there, marked, with what it gained since: together with the account it adds up.
    assert.deepEqual([first.positions.length, first.positions[0]!.earlier, first.positions[0]!.entry, first.startEquity, first.startedAt], [1, true, held.entry, first.equity, world.now]); assert.ok(Math.abs(first.positions[0]!.gain) < 0.02 && Math.abs(first.positions[0]!.gainPct) < 0.02, String(first.positions[0]!.gain));
    for (let i = 0; i < 2_000 && (await read(store, run)).doc.trades === at.doc.trades; i++) await world.run(runner, world.now + MINUTE);
    const over = await read(store, run), then = seen({ ...over, doc: { ...over.doc, state: { ...over.doc.state, account: { ...over.doc.state.account, positions: [] } } } }, world, []); assert.deepEqual([then.costUsd, then.fundingUsd], [0, 0]); assert.equal(over.doc.trades, at.doc.trades + 1); assert.deepEqual([then.trades, then.winPct, over.doc.shown!.trades, over.doc.shown!.equity], [0, null, at.doc.trades + 1, at.doc.shown!.equity], 'its trade is not in the count, and the money still is'); assert.ok(Math.abs(then.returnPct - (summaryOf(over, mark, world.now).equity / at.doc.shown!.equity - 1) * 100) < 0.05);
    await world.run(runner, world.now + 9 * HOUR, 10_000); const later = await read(store, run), full = seen(later, world, await store.trades(run.id, 300), await store.equity(run.id), await store.skips(run.id, 99), await store.events(run.id, 99));
    assert.ok(full.positions.every((x) => x.earlier === undefined)); assert.equal(full.skipped.total, later.doc.state.skips - later.doc.shown!.skips); assert.ok(full.skipped.rows.every((x) => x.from >= at.doc.shown!.at) && full.skipped.rows.length <= full.skipped.total); assert.ok(Math.abs(full.equity - full.startEquity - full.rows.reduce((s, r) => s + r.pnl, 0) - full.positions.reduce((s, x) => s + x.gain, 0) - (over.doc.equity - at.doc.shown!.equity)) < 1, 'what it gained, trade by trade');
    assert.ok(full.trades > 0); assert.equal(full.rows.length, full.trades); assert.ok(full.rows.every((r) => r.openedAt >= at.doc.shown!.at)); assert.ok(Math.abs(full.winPct! - (100 * full.rows.filter((r) => r.pnl > 0).length) / full.trades) < 0.51); await runner.close();
  });
  it('does not show a trade from before that closes between two reads', async () => {
    const { world, store } = set(3), runner = createRunner(world.options(store)), { strategy } = await store.save({ owner: OWNER, ref: 'p', strategy: null, version: 1, name: 'x', spec: always({ exit: { unit: 'price', stop: { pct: 0.3 } } }), card: null, private: true, at: START }), { run } = await store.start(OWNER, strategy, START);
    await world.run(runner, START + 6 * HOUR, 10_000); await store.setPrivate(OWNER, strategy, false); await world.run(runner, world.now + 5_000); const was = await store.trades(run.id, 300); await world.run(runner, world.now + 8 * HOUR, 10_000); const now = await read(store, run), all = await store.trades(run.id, 300); assert.ok(now.doc.trades > was.length + 1);
    // The state is newer than the rows, or older.
    for (const rows of [was, all]) assert.ok(seen(now, world, rows).rows.every((r) => r.openedAt >= now.doc.shown!.at)); await runner.close();
  });
  it('lets an edit take out a market whose prices no longer come', async () => {
    const { world, store } = set(2), quiet = { ...world.options(store) }, only = START + HOUR, runner = createRunner({ ...quiet, signals: async (specs, after, until) => (await quiet.signals(specs, after, until)).map((r, i) => { const { universe } = specs[i]!; return r && universe.kind === 'list' && universe.symbols.includes('ETH') ? { ...r, reach: Math.min(r.reach, only), loose: Math.min(r.loose, only) } : r; }) });
    const slow = (symbols: readonly MarketSymbol[]) => card({ symbols, exit: wide }), run = await begin(store, slow(['BTC', 'ETH']), START); await world.run(runner, START + 5 * HOUR, 10_000); const stuck = await read(store, run); assert.deepEqual([stuck.note?.kind, stuck.doc.bar], ['held', only]);
    await edit(store, run, slow(['BTC']), 2); await world.run(runner, world.now + MINUTE); const now = await read(store, run); assert.deepEqual([now.version, now.note, now.doc.bar >= world.now - 2 * QUARTER], [2, null, true]); await world.run(runner, world.now + HOUR); const on = await read(store, run); assert.ok(on.doc.bar > now.doc.bar); assert.equal(on.note, null); await runner.close();
  });
  it('pays an hour that was owed when its position closed after the edit', async () => {
    const { world, store } = set(2, 11, { funding: 0.0001 }), runner = createRunner(world.options(store)), run = await begin(store, always({ exit: { unit: 'price', stop: { pct: 0.5 } } }), START); await open(world, runner, store, run); world.fundingLate = DAY;
    const p = (await read(store, run)).doc.state.account.positions[0]!, hour = Math.ceil((world.now + 1) / HOUR) * HOUR; await world.run(runner, hour + 5 * MINUTE); await edit(store, run, always({ universe: { kind: 'list', symbols: ['ETH'] }, exit: wide }), 2); await world.run(runner, world.now + 5 * MINUTE);
    for (let i = 0; i < 900 && (await read(store, run)).doc.state.account.positions.some((x) => x.symbol === 'BTC'); i++) await world.run(runner, world.now + MINUTE); const closed = await read(store, run); assert.ok(closed.doc.state.owed.some((x) => x.symbol === 'BTC') && closed.doc.older.length === 1); const cash = closed.doc.fundingUsd;
    world.fundingLate = 0; await world.run(runner, world.now + 40 * MINUTE); const now = await read(store, run); assert.deepEqual([now.doc.state.owed.filter((x) => x.symbol === 'BTC').length, now.doc.state.markets.BTC!.missingFunding, now.doc.older.length], [0, 0, 0]); assert.ok(now.doc.state.account.cash !== closed.doc.state.account.cash || now.doc.fundingUsd !== cash, String(p.size)); await runner.close();
  });
});

describe('what a screen gets', () => {
  it('adds up, shows real times, and moves with the price between two looks', async () => {
    const { world, store } = set(2), runner = createRunner(world.options(store)), run = await begin(store, busy(), START); await world.run(runner, START + DAY, 10_000);
    const now = await read(store, run), price = (s: MarketSymbol) => world.priceAt(s, world.now), list: readonly RunTrade[] = await store.trades(run.id, 300);
    const v = viewOf(runner.latest(now), price, world.now, { trades: list, equity: await store.equity(run.id), skips: await store.skips(run.id, 9), events: [] });
    assert.deepEqual([v.trades, v.rows.length, v.status, v.nextAt], [list.length, list.length, 'running', START + DAY + QUARTER]);
    assert.ok(Math.abs(v.returnPct - (v.equity / 10 - 100)) < 0.01); assert.ok(v.line.length >= 24); assert.ok(v.line.every((p, i) => i === 0 || p[0] > v.line[i - 1]![0]));
    assert.deepEqual([v.line[0], v.line.at(-1)], [[START, 1_000], [world.now, v.equity]]);
    assert.ok(v.maxDrawdownPct >= Math.max(0, ...v.line.map((p) => 100 - p[1] / 10)) - 0.01 || v.maxDrawdownPct > 0);
    assert.ok(v.rows.every((r) => r.openedAt % QUARTER > 0), 'when the order was filled, not when the bar closed');
    if (v.open) { const up = summaryOf(now, (s) => price(s) * 1.01, world.now); assert.notEqual(up.equity, v.equity); }
    await runner.close();
  });
});
