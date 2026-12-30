// A market that stops while the others go on: Phoenix may halt one or take it off, and with fifty markets that is a matter of time.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { COINS, DAY, HALT_SETTLES_MS, HOUR, newRun, QUARTER, recordedDesk, scan, walk, type Condition, type Histories, type MarketSymbol, type Spec } from '../../packages/strategy-engine/index.ts';
import { activity, NoData } from '../../src/lab/jobs.ts';
import { liveRead, missingIn, NOBODY_QUIET, quietOf, reachOf, silentIn, type Quiet } from '../../src/lab/live.ts';
import type { RunnerOptions } from '../../src/lab/runner.ts';
import { viewOf } from '../../src/lab/view.ts';
import { c, card } from '../strategy-engine/support.ts';
import { begin, createMemoryStore, createRunner, createWorld, MINUTE, OWNER, type World } from './world.ts';

const START = Date.UTC(2026, 5, 1), THREE: MarketSymbol[] = ['BTC', 'ETH', 'SOL'], CANDLE = c('candle', {}), LEADER = c('leader', { hours: 4, minMovePct: 0, minLeadPct: 0 });
const make = (universe: Spec['universe'], entry: Condition[] = [CANDLE]): Spec => ({ ...card({ entry: [entry], timeframe: '1h', exit: { unit: 'price', stop: { pct: 30 } } }), universe });
const list = (...symbols: MarketSymbol[]): Spec['universe'] => ({ kind: 'list', symbols }), all: Spec['universe'] = { kind: 'scan', top: COINS.length, rankBy: 'change' };
const SOL_QUIET: Quiet = { prices: ['SOL'], volume: [] };
/** The world's prices, with those of SOL only until `at`. */
const without = (data: Histories, at: number): Histories => { const f = data.SOL!.fine!, n = f.t.filter((t) => t < at).length; return { ...data, SOL: { ...data.SOL!, fine: { t: f.t.slice(0, n), o: f.o.slice(0, n), h: f.h.slice(0, n), l: f.l.slice(0, n), c: f.c.slice(0, n) } } }; };

describe('a market that stops', () => {
  const world = createWorld(THREE, START, 2), now = START + DAY, data = world.histories(now), halted = START + DAY / 2;
  it('is one that was asked and had nothing, hours after its last price, while others go on', () => {
    const last = { BTC: now, ETH: now, SOL: halted } as Partial<Record<MarketSymbol, number>>, of = (asked: Partial<Record<MarketSymbol, number>>, until = last) => quietOf(new Map(Object.entries(asked) as [MarketSymbol, number][]), (s) => until[s], THREE);
    assert.deepEqual(of({}), [], 'after a break of the lab nobody has asked yet, and its candles are on their way'); assert.deepEqual(of({ SOL: now }), ['SOL']);
    assert.deepEqual(of({ SOL: halted + MINUTE }), [], 'asked too early, and then the lab was off'); assert.deepEqual(of({ BTC: now, ETH: now, SOL: now }, { BTC: halted, ETH: halted, SOL: halted }), [], 'a break of all of Phoenix is no halt');
    assert.deepEqual(of({ SOL: now }, { ...last, SOL: now }), [], 'it came back'); assert.deepEqual(of({ SOL: now - MINUTE }), [], 'at every close it is asked again: it may be back, and its candle may hold a signal');
  });
  it('is waited for until it is known to have stopped', () => {
    const spec = make(list(...THREE)), gone = without(data, halted);
    // The run comes back after hours; one file is not up to date yet. Its signals of that time may close a position.
    assert.equal(reachOf(spec, gone, now), halted); assert.equal(liveRead(spec, halted, now, gone).reach, halted);
    assert.equal(reachOf(spec, gone, now, 0, SOL_QUIET), now); assert.equal(reachOf(make(all), gone, now, 0, SOL_QUIET), now, 'the coins without any prices are not waited for either');
    const read = liveRead(spec, now - 2 * HOUR, now, gone, SOL_QUIET); assert.equal(read.reach, now); assert.ok(read.signals.length > 0 && read.signals.every((s) => s.symbol !== 'SOL'));
  });
  it('is waited for all the same when a rule names it, when a list is compared, and when the card has nothing else', () => {
    const gone = without(data, halted), reach = (spec: Spec) => reachOf(spec, gone, now, 0, SOL_QUIET);
    assert.equal(reach(make(list('BTC', 'SOL'), [{ ...CANDLE, symbol: 'SOL' }])), halted); assert.equal(reach(make(list(...THREE), [LEADER])), halted);
    assert.equal(reach(make(all, [LEADER])), now, 'a scan compares the coins there are');
    assert.equal(reach(make(list('SOL'))), halted); assert.deepEqual([...silentIn(make(list('SOL')), gone, SOL_QUIET)], []);
  });
  it('takes no place in a scan on the days without a price, whatever it trades elsewhere', () => {
    const t = Float64Array.from([START - DAY, START, START + DAY]), of = (usd: number) => ({ '1d': { t, usd: Float64Array.from([usd, usd, usd]) } });
    const more = world.histories(START + 2 * DAY), full = { ...more, BTC: { ...more.BTC!, volume: of(1) }, ETH: { ...more.ETH!, volume: of(2) }, SOL: { ...without(more, START).SOL!, volume: of(3) } } as Histories;
    const got = scan(make({ kind: 'scan', top: 1, rankBy: 'volume' }), full)!.days; assert.deepEqual([[...got.get(START)!], [...got.get(START + DAY)!]], [['SOL'], ['ETH']]);
  });
  it('is not waited for either when only its volume has stopped', () => {
    const rows = (...x: number[]) => ({ t: Float64Array.from(x), usd: Float64Array.from(x, () => 5) }), at = START + DAY, spike = make(list(...THREE), [c('volume_spike', { bars: 20, ratio: 2 })]);
    const of = (day: number, hour: number) => ({ '1d': rows(day), '1h': rows(hour) }), full = { BTC: { ...data.BTC!, volume: of(START, at - HOUR) }, ETH: { ...data.ETH!, volume: of(START, at - HOUR) }, SOL: { ...data.SOL!, volume: of(START - 2 * DAY, START) } } as Histories;
    const noVolume: Quiet = { prices: [], volume: ['SOL'] };
    for (const spec of [spike, make({ kind: 'scan', top: 2, rankBy: 'volume' }), make({ kind: 'scan', top: 2, rankBy: 'change', minVolumeUsd: 1 })]) { assert.ok(reachOf(spec, full, at) < at); assert.equal(reachOf(spec, full, at, 0, noVolume), at); }
    assert.ok(reachOf(make(list('SOL'), [c('volume_spike', { bars: 20, ratio: 2 })]), full, at, 0, noVolume) < at, 'the only market of a card is waited for');
  });
  it('does not keep the strength of a card from being counted, unless the card names it', () => {
    const costs = world.costs; assert.ok(activity(make(all), { data, costs }).entries > 0);
    assert.throws(() => activity(make(list('BTC', 'DOGE')), { data, costs }), (e) => e instanceof NoData && e.symbols.join() === 'DOGE');
    assert.throws(() => activity(make(all, [CANDLE, { ...CANDLE, symbol: 'DOGE' }]), { data, costs }), NoData); assert.throws(() => activity(make(all), { data: {}, costs }), NoData);
    assert.deepEqual([missingIn(make(all), (s) => s !== 'DOGE'), missingIn(make(list('BTC', 'DOGE')), (s) => s !== 'DOGE')], [[], ['DOGE']], 'the same for saving and starting');
  });
  it('does not stop a simulation of several markets', async () => {
    const own = createWorld(THREE, START, 2), store = createMemoryStore(), stops = START + 2 * HOUR, options = own.options(store);
    const runner = createRunner({ ...options, signals: async (specs, after, until) => { const d = own.histories(Math.floor((own.now - own.delay) / (15 * MINUTE)) * 15 * MINUTE); return specs.map((s) => liveRead(s, after, until, without(d, stops), own.now >= stops + 4 * HOUR ? SOL_QUIET : NOBODY_QUIET)); }, version: () => Math.floor(own.now / (5 * MINUTE)) });
    const run = await begin(store, { ...make(list(...THREE)), exit: { unit: 'price', maxHoldHours: 1 } }, START); await own.run(runner, stops + 5 * HOUR, 20_000); assert.deepEqual([...runner.reads()], THREE);
    const { doc, note } = (await store.load([run.id]))[0]!; assert.equal(note, null); assert.equal(doc.bar, stops + 5 * HOUR - (doc.bar === stops + 5 * HOUR ? 0 : 15 * MINUTE)); assert.ok(doc.trades > 0); await runner.close();
  });
});

describe('a position in a market that stops, its live price too', () => {
  const STOPS = START + 5 * HOUR + 20 * MINUTE, NONE = { trades: [], equity: [], skips: [], events: [] };
  /** Books of SOL that were asked for while it stood still. */
  const wrong: number[] = [];
  /** SOL gives no candle, no minute and no price from `stops` to `back`; three hours later the lab knows that it has stopped. */
  function halting(world: World, store: ReturnType<typeof createMemoryStore>, { stops = STOPS, back = Number.POSITIVE_INFINITY, mark = true } = {}): RunnerOptions {
    const real = world.options(store), gone = () => world.now >= stops && world.now < back, known = () => gone() && world.now >= Math.floor(stops / QUARTER) * QUARTER + 3 * HOUR + QUARTER;
    const candles = () => { const d = world.histories(Math.floor((world.now - world.delay) / QUARTER) * QUARTER); if (!gone()) return d; const cut = without(d, Math.floor(stops / QUARTER) * QUARTER), f = cut.SOL!.funding!, n = f.t.filter((x) => x < stops).length; return { ...cut, SOL: { ...cut.SOL!, funding: { t: f.t.slice(0, n), rate: f.rate.slice(0, n) } } }; };
    return {
      ...real, version: () => Math.floor((world.now - world.delay) / QUARTER) * 2 + (known() ? 1 : 0), halted: () => new Map(known() ? [['SOL', Math.floor(stops / QUARTER) * QUARTER]] : []),
      mark: (s) => (s === 'SOL' && gone() ? (mark ? { price: world.priceAt(s, stops), at: stops } : null) : real.mark(s)),
      book: async (s, want) => { if (s === 'SOL' && known()) wrong.push(world.now); return real.book(s, want); },
      signals: async (specs, after, until) => { const d = candles(); return specs.map((s) => liveRead(s, after, until, d, known() ? SOL_QUIET : NOBODY_QUIET)); },
      minutes: async (s, from, to) => (await real.minutes(s, from, to)).filter((x) => s !== 'SOL' || x[0] < stops || x[0] >= back),
    };
  }
  /** Positions of three hours, both ways: from 05:00 on each market has one that was opened at 04:00 or 05:00. */
  const busy = (universe: Spec['universe'], more: Partial<Spec> = {}): Spec => ({ ...make(universe), direction: 'both', exit: { unit: 'price', maxHoldHours: 3 }, sizing: { marginPct: 20, leverage: 2 }, limits: { maxPositions: 3 }, ...more });
  const doc = async (store: ReturnType<typeof createMemoryStore>, id: string) => (await store.load([id]))[0]!, held = async (store: ReturnType<typeof createMemoryStore>, id: string) => (await doc(store, id)).doc.state.account.positions.map((p) => p.symbol).sort();

  it('stays open while the rest goes on, says so, and closes at the last price after a day', async () => {
    const world = createWorld(THREE, START, 3), store = createMemoryStore(), runner = createRunner(halting(world, store)), run = await begin(store, busy(list(...THREE)), START);
    await world.run(runner, STOPS + HOUR, 20_000); assert.ok((await held(store, run.id)).includes('SOL'));
    await world.run(runner, STOPS + 4 * HOUR, 20_000); const four = await doc(store, run.id), sol = four.doc.state.account.positions.find((p) => p.symbol === 'SOL')!;
    assert.equal(four.note, null); assert.ok(world.now - four.doc.bar < QUARTER, 'closes are decided again'); assert.ok(sol.openedAt < STOPS);
    const since = STOPS, shown = viewOf(four, () => null, world.now, NONE).positions.find((p) => p.symbol === 'SOL')!; assert.deepEqual([shown.halted, shown.mark], [{ since, until: since + DAY }, four.doc.state.markets.SOL!.mark]);
    const hour = START + 10 * HOUR; await world.run(runner, hour + 90_000, 10_000); assert.equal((await doc(store, run.id)).doc.bar, hour, 'no decision waits for its funding');
    await world.run(runner, since + HALT_SETTLES_MS - 5 * MINUTE, 60_000); assert.ok((await held(store, run.id)).includes('SOL'));
    const trades = await store.trades(run.id, 500); assert.ok(trades.filter((x) => x.symbol !== 'SOL' && x.closedAt > since + 4 * HOUR).length > 8, 'the others go on trading');
    await world.run(runner, since + HALT_SETTLES_MS + 5 * MINUTE, 20_000); const end = await doc(store, run.id), last = (await store.trades(run.id, 500)).find((x) => x.reason === 'halted')!;
    assert.deepEqual([last.symbol, last.openedAt, end.status, end.doc.halted], ['SOL', sol.openedAt, 'running', {}]); assert.ok(Math.abs(last.exit / world.priceAt('SOL', STOPS) - 1) < 0.002); assert.equal(last.funding, sol.funding, 'it pays no funding while it stands still');
    assert.equal(end.doc.state.owed.length, 0); assert.ok(!end.doc.state.account.positions.some((p) => p.symbol === 'SOL')); assert.deepEqual(wrong, [], 'nobody asks for the book of a market that has stopped'); await runner.close();
  });
  it('goes on by its rules when the market comes back within the day', async () => {
    const world = createWorld(THREE, START, 3), store = createMemoryStore(), back = STOPS + 8 * HOUR, runner = createRunner(halting(world, store, { back })), run = await begin(store, busy(list(...THREE)), START);
    await world.run(runner, back - MINUTE, 30_000); const opened = (await doc(store, run.id)).doc.state.account.positions.find((p) => p.symbol === 'SOL')!.openedAt;
    await world.run(runner, back + 2 * HOUR, 30_000); const trade = (await store.trades(run.id, 500)).find((x) => x.symbol === 'SOL' && x.openedAt === opened)!; assert.equal(trade.reason, 'max_hold'); assert.ok((trade.leftAt ?? trade.closedAt) >= back);
    assert.deepEqual((await doc(store, run.id)).doc.halted, {}); assert.ok(!(await store.trades(run.id, 500)).some((x) => x.reason === 'halted')); await runner.close();
  });
  it('is closed also when it is all that the simulation trades', async () => {
    const world = createWorld(THREE, START, 3), store = createMemoryStore(), runner = createRunner(halting(world, store)), run = await begin(store, busy(list('SOL')), START);
    await world.run(runner, STOPS + 20 * HOUR, 60_000); assert.deepEqual(await held(store, run.id), ['SOL']);
    await world.run(runner, STOPS + 25 * HOUR, 60_000); const end = await doc(store, run.id); assert.deepEqual([end.doc.state.account.positions.length, end.status, end.note?.kind, (await store.trades(run.id, 9))[0]!.reason], [0, 'running', 'held', 'halted']); assert.equal(end.doc.state.owed.length, 0, 'no hour of that time is owed'); await runner.close();
  });
  it('is found again after a restart, without any price to begin with', async () => {
    const world = createWorld(THREE, START, 3), store = createMemoryStore(), one = createRunner(halting(world, store)), run = await begin(store, busy(list(...THREE)), START);
    await world.run(one, STOPS + 30 * MINUTE, 20_000); await one.close(); world.now += 9 * HOUR; const two = createRunner(halting(world, store, { mark: false })); await world.run(two, world.now + 4 * MINUTE, 10_000);
    const now = await doc(store, run.id); assert.equal(now.note, null); assert.ok(world.now - now.doc.bar < QUARTER && (await held(store, run.id)).includes('SOL')); assert.ok(Number.isFinite(now.doc.equity));
    await world.run(two, STOPS + 25 * HOUR, 60_000); assert.equal((await store.trades(run.id, 500)).filter((x) => x.reason === 'halted').length, 1); await two.close();
  });
  it('closes by its rules when they came first, while nobody looked', async () => {
    const world = createWorld(THREE, START, 3), store = createMemoryStore(), stops = START + 12 * HOUR + 20 * MINUTE, one = createRunner(halting(world, store, { stops })), run = await begin(store, busy(list(...THREE)), START);
    await world.run(one, STOPS, 20_000); const open = (await doc(store, run.id)).doc.state.account.positions.find((p) => p.symbol === 'SOL')!; assert.ok(open.openedAt + 3 * HOUR < stops); await one.close();
    world.now = stops + 6 * HOUR; const two = createRunner(halting(world, store, { stops, mark: false })); await world.run(two, world.now + 20 * MINUTE, 20_000);
    const trade = (await store.trades(run.id, 500)).find((x) => x.symbol === 'SOL' && x.openedAt === open.openedAt)!; assert.deepEqual([trade.reason, trade.closedAt, trade.history], ['max_hold', open.openedAt + 3 * HOUR, true]); await two.close();
  });
  it('does not keep new rules from beginning', async () => {
    const world = createWorld(THREE, START, 3), store = createMemoryStore(), runner = createRunner(halting(world, store)), run = await begin(store, busy(list(...THREE), { exit: { unit: 'price', maxHoldHours: 3, when: [{ ...c('price_move', { pct: 50, hours: 4, mode: 'with' }), is: 'opposite' }] } }), START);
    await world.run(runner, STOPS + 5 * HOUR, 30_000); const before = await doc(store, run.id); assert.ok((await held(store, run.id)).includes('SOL'));
    await store.save({ owner: OWNER, ref: 'x', strategy: before.strategy, version: 2, name: 'Two', spec: busy(list('BTC', 'ETH')), card: null, at: world.now, private: null });
    await world.run(runner, world.now + 3 * HOUR, 30_000); const after = await doc(store, run.id); assert.deepEqual([after.version, after.note], [2, null]); assert.ok(world.now - after.doc.bar < QUARTER, 'the rules of the position that stands still hold nothing up');
    // Read again from the store, the old rules are asked about that one market only.
    await runner.close(); const next = createRunner(halting(world, store)); await world.run(next, world.now + 2 * HOUR, 20_000); assert.ok(world.now - (await doc(store, run.id)).doc.bar < QUARTER);
    await world.run(next, STOPS + 25 * HOUR, 60_000); assert.equal((await store.trades(run.id, 500)).filter((x) => x.reason === 'halted').length, 1); await next.close();
  });
  /** From `back` on SOL costs a fifth more. */
  const dearer = (world: World, back: number) => { world.minutes.SOL!.forEach((x, i) => { if (x[0] >= back) world.minutes.SOL![i] = [x[0], x[1] * 1.2, x[2] * 1.2, x[3] * 1.2, x[4] * 1.2]; }); };
  it('never closes at a price from before the stop once there are prices again', async () => {
    for (const { stops, back, off } of [{ stops: START + 6 * HOUR + 20 * MINUTE, back: START + 8 * HOUR + 20 * MINUTE, off: null }, { stops: STOPS, back: START + 13 * HOUR + 20 * MINUTE, off: START + 12 * HOUR }, { stops: STOPS, back: START + 13 * HOUR + 20 * MINUTE, off: null }]) {
      const world = createWorld(THREE, START, 2); dearer(world, back); const store = createMemoryStore(); let runner = createRunner(halting(world, store, { stops, back })); const run = await begin(store, busy(list(...THREE)), START);
      await world.run(runner, stops + MINUTE, 20_000); const at = (await doc(store, run.id)).doc.state.account.positions.find((p) => p.symbol === 'SOL')!.openedAt;
      if (off) { await world.run(runner, off, 60_000); await runner.close(); world.now = back + 40 * MINUTE; runner = createRunner(halting(world, store, { stops, back })); }
      await world.run(runner, Math.max(world.now, back) + 25 * MINUTE, 10_000); const trade = (await store.trades(run.id, 500)).find((x) => x.symbol === 'SOL' && x.openedAt === at)!;
      assert.equal(trade.reason, 'max_hold'); assert.ok(Math.abs(trade.exit / world.priceAt('SOL', back) - 1) < 0.02, `${trade.exit} and ${world.priceAt('SOL', back)}`); await runner.close();
    }
  });
  it('keeps a signal of older rules from before the stop, read only afterwards', async () => {
    let seen = 0;
    for (const seed of [7, 10, 11]) {
      const world = createWorld(THREE, START, 2, seed), store = createMemoryStore(), stops = START + 14 * HOUR + 20 * MINUTE, options = () => halting(world, store, { stops, mark: false }), when = [{ ...c('price_move', { pct: 0.4, hours: 2, mode: 'with' }), is: 'opposite' as const }];
      const one = createRunner(options()), run = await begin(store, { ...busy(list('SOL')), exit: { unit: 'price', when } }, START); await world.run(one, START + 4 * HOUR + 10 * MINUTE, 20_000);
      await store.save({ owner: OWNER, ref: 'x', strategy: (await doc(store, run.id)).strategy, version: 2, name: 'Two', spec: busy(list('BTC', 'ETH')), card: null, at: world.now, private: null });
      await world.run(one, STOPS, 20_000); const p = (await doc(store, run.id)).doc.state.account.positions.find((x) => x.symbol === 'SOL'); await one.close(); if (!p) continue;
      world.now = START + 20 * HOUR; const two = createRunner(options()); await world.run(two, world.now + 5 * MINUTE, 10_000); seen++;
      const trade = (await store.trades(run.id, 500)).find((x) => x.symbol === 'SOL' && x.openedAt === p.openedAt); assert.deepEqual([trade?.reason, trade && trade.closedAt < stops], ['signal', true], String(seed)); await two.close();
    }
    assert.equal(seen, 3);
  });
  it('is freed by an edit also when the older rules compared the markets', async () => {
    const world = createWorld(THREE, START, 3), store = createMemoryStore(), runner = createRunner(halting(world, store)), run = await begin(store, busy(list(...THREE), { exit: { unit: 'price', maxHoldHours: 14, when: [{ ...c('leader', { hours: 4, minMovePct: 50, minLeadPct: 0 }), is: 'opposite' }] } }), START);
    await world.run(runner, STOPS + 4 * HOUR, 30_000); assert.equal((await held(store, run.id)).length, 3);
    await store.save({ owner: OWNER, ref: 'x', strategy: (await doc(store, run.id)).strategy, version: 2, name: 'Two', spec: busy(list('BTC', 'ETH')), card: null, at: world.now, private: null });
    await world.run(runner, STOPS + 15 * HOUR, 30_000); const now = await doc(store, run.id); assert.ok(world.now - now.doc.bar < QUARTER);
    assert.deepEqual(now.doc.state.account.positions.filter((p) => p.rules === 1).map((p) => p.symbol), ['SOL'], 'their time limits count all the same'); assert.ok(now.doc.trades >= 2); await runner.close();
  });
  it('counts the day from the last price that was seen, on the feed or in the minutes', async () => {
    // The candles stop and the live price goes on; a day later the feed is gone for a minute and a half.
    const world = createWorld(THREE, START, 3), store = createMemoryStore(), real = world.options(store), runner = createRunner({ ...halting(world, store), mark: real.mark, minutes: real.minutes }), run = await begin(store, { ...busy(list(...THREE)), exit: { unit: 'price', stop: { pct: 30 } } }, START);
    await world.run(runner, STOPS + 30 * HOUR, 60_000); world.blindFrom = world.now; world.blindUntil = world.now + 90_000; await world.run(runner, world.now + 5 * MINUTE, 5_000); assert.equal((await held(store, run.id)).length, 3); await runner.close();
    // The machine sleeps from ten to eight the next morning. The process still has the old halt in mind, the first look comes before the first price.
    const asleep = createWorld(THREE, START, 3), kept = createMemoryStore(), back = START + 13 * HOUR + 20 * MINUTE, wake = START + 32 * HOUR, base = halting(asleep, kept, { back }), late = () => asleep.now >= wake && asleep.now < wake + 30_000;
    const other = createRunner({ ...base, halted: () => (late() ? new Map([['SOL', STOPS - 5 * MINUTE]]) : base.halted!()), mark: (s) => (s === 'SOL' && late() ? null : base.mark(s)) }), two = await begin(kept, { ...busy(list(...THREE)), exit: { unit: 'price', stop: { pct: 30 } } }, START);
    await asleep.run(other, START + 10 * HOUR, 30_000); asleep.now = wake; await asleep.run(other, wake + 5 * MINUTE, 5_000); assert.equal((await held(kept, two.id)).length, 3); await other.close();
  });
  it('is not closed by a stop or by time while it stands still, but at the first price after it', () => {
    const desk = recordedDesk({ SOL: [[1_000, 0]], BTC: [[1_000, 0]] }), open = () => { const state = newRun(1_000), w = walk(busy(list('SOL', 'BTC')), state, ['SOL', 'BTC'], desk); w.decide({ at: START, now: START, late: false, mark: () => 100, rate: () => 0, signals: (['SOL', 'BTC'] as const).map((symbol) => ({ symbol, end: START, prev: START - HOUR, entry: 1, rank: 0, exitLong: false, exitShort: false, atr: null })) as never }); assert.equal(state.account.positions.length, 2); return { state, w }; };
    const sol = (s: MarketSymbol) => s === 'SOL', one = open(); one.state.account.positions[0]!.stop = 101; one.w.tick(START + MINUTE, () => 100, sol); assert.deepEqual(one.state.account.positions.map((p) => p.symbol), ['SOL', 'BTC']); one.w.tick(START + 2 * MINUTE, () => 100); assert.equal(one.state.account.trades[0]!.reason, 'stop');
    const two = open(); two.w.decide({ at: START + 3 * HOUR, now: START + 3 * HOUR, late: false, mark: () => 100, rate: () => 0, signals: [], halted: sol }); assert.deepEqual(two.state.account.positions.map((p) => [p.symbol, p.due]), [['SOL', 'max_hold']]);
    two.w.tick(START + 5 * HOUR, () => 120); assert.deepEqual(two.state.account.trades.map((x) => [x.symbol, x.reason, x.exit]), [['BTC', 'max_hold', 100], ['SOL', 'max_hold', 120]]);
  });
});

describe('minutes that take long', () => {
  it('are waited for as long as they are on their way, so that no stop in the break is forgotten', async () => {
    // The second time ETH has no minutes at all, and is given up after ten.
    for (const [k, lost] of [0, 1, 2, 3, 4, 5].flatMap((x) => [[x, false], [x, true]] as const)) {
      const world = createWorld(THREE, START, 1, 7 + k), stops = START + 7 * HOUR + 20 * MINUTE, back = START + 9 * HOUR + k * MINUTE + k * 3_000; world.minutesTake = 7_000; if (lost) world.minutesEnd = { ETH: stops }; world.now = START + (k * 700) % 5_000;
      world.minutes.BTC!.forEach((x, i) => { if (x[0] >= START + 8 * HOUR + 30 * MINUTE && x[0] < START + 8 * HOUR + 32 * MINUTE) world.minutes.BTC![i] = [x[0], x[1], x[2] * 1.3, x[3] * 0.7, x[4]]; });
      const store = createMemoryStore(), real = world.options(store), gone = () => world.now >= stops && world.now < back, runner = createRunner({ ...real, mark: (s) => (s === 'SOL' && gone() ? { price: world.priceAt(s, stops), at: stops } : real.mark(s)) });
      const run = await begin(store, { ...make(list(...THREE)), direction: 'both', exit: { unit: 'price', stop: { pct: 5 } }, sizing: { marginPct: 20, leverage: 2 }, limits: { maxPositions: 3 } }, START); await world.run(runner, stops, 20_000);
      const p = (await store.load([run.id]))[0]!.doc.state.account.positions.find((x) => x.symbol === 'BTC')!; await world.run(runner, START + 9 * HOUR + 50 * MINUTE, 5_000);
      assert.equal((await store.trades(run.id, 500)).find((x) => x.symbol === 'BTC' && x.openedAt === p.openedAt)?.reason, 'stop', `${k} ${lost}`); await runner.close();
    }
  });
});
