// The Community list over HTTP: what is in it, in which order, what nobody may see, and from when on it counts.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { describe, it } from 'node:test';
import { foldName, publicName, suggestName, TEMPLATES, type Spec } from '../../packages/strategy-engine/index.ts';
import { createLab } from '../../src/lab/app.ts';
import { ownRules, recordKey } from '../../src/lab/live.ts';
import type { Pool } from '../../src/lab/pool.ts';
import { LIMITS, type RunDoc } from '../../src/lab/store.ts';
import { c, card } from '../strategy-engine/support.ts';
import { createMemoryStore, createRunner, createWorld, MINUTE, OTHER, OWNER } from './world.ts';

const START = Date.UTC(2026, 5, 1), HOUR = 60 * MINUTE;
type Answer = { status: number; data: any; error?: { code: string } }; // eslint-disable-line
const TYPED = 'my secret words about the moon';
function lab({ publishing = true }: { publishing?: boolean } = {}) {
  const world = createWorld(['BTC', 'ETH', 'SOL'], START, 12, 11), store = createMemoryStore(), runner = createRunner(world.options(store));
  const app = createLab({ pool: {} as Pool, token: null, markets: () => ['BTC', 'ETH', 'SOL'].map((symbol) => ({ symbol: symbol as 'BTC', from: 0, to: START })), recording: true, runs: { store, runner, publishing, now: () => world.now, mark: (s) => world.priceAt(s, world.now) } });
  const call = async (method: string, path: string, body?: unknown, owner: string | null = OWNER): Promise<Answer> => {
    const res = await app.request(`/v1/lab/${path}`, { method, headers: { ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...(owner ? { 'x-lab-owner': owner } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    return { status: res.status, ...(await res.json() as Omit<Answer, 'status'>) };
  };
  let n = 0;
  /** A strategy that runs. Its public id is what everybody calls it by. */
  const run = async (spec: Spec = card(), more: Record<string, unknown> = {}, owner = OWNER) => {
    const { data } = await call('POST', 'strategies', { ref: `chat:${++n}`, version: 1, spec: { ...spec, name: `Name ${n}` }, card: { words: TYPED }, ...more }, owner), started = await call('POST', 'runs', { strategy: data.strategy }, owner);
    return { strategy: data.strategy as string, id: (await store.strategies(owner)).find((s) => s.id === data.strategy)!.entry, run: started.data?.id as string, status: started.status };
  };
  const list = async (query = '') => (await call('GET', `community${query}`, undefined, null)).data, entry = async (id: string) => await call('GET', `community/${id}`, undefined, null), mine = async (owner = OWNER) => (await call('GET', 'strategies', undefined, owner)).data.strategies;
  const hide = (strategy: string, on: boolean, owner = OWNER) => call('POST', `strategies/${strategy}/private`, { private: on }, owner);
  /** Nobody has looked at the simulations of OWNER for sixty days. */
  const over = async () => { await store.visited(OWNER, world.now - LIMITS.unvisitedMs - 1); await runner.beat(); world.now += 6_000; };
  return { world, store, runner, call, run, list, entry, mine, hide, over };
}
const with9 = (n: number, more: Partial<Spec> = {}) => card({ exit: { unit: 'price', takeProfit: 90 + n }, ...more });

const quick = (stop = 0.4) => card({ exit: { unit: 'price', stop: { pct: stop } }, sizing: { marginPct: 90, leverage: 5 } });

describe('the list', () => {
  it('has a strategy as soon as it runs, for everybody, and says nothing about whose wallet it is', async () => {
    const { run, list, entry, call, world, runner } = lab(), p = await run(quick()); assert.equal((await list()).total, 1); await call('POST', 'profile', { nickname: 'Bao Tram' });
    await world.run(runner, START + 6 * HOUR); const page = await list(), one = (await entry(p.id)).data, who = (await call('GET', `creators/${page.entries[0].by.id}`, undefined, null)).data, e = page.entries[0];
    assert.deepEqual([page.total, page.pages, e.name, e.by.nickname, e.days, e.since, e.editedAt], [1, 1, 'Name 1', 'Bao Tram', 0, START, null]); assert.ok(e.trades > 0 && e.winPct !== null && !('backtest' in e));
    assert.ok(one.live.rows.length > 0 && one.live.rules.length > 3 && one.live.line.length > 4); assert.deepEqual([one.live.positions.length, one.live.status, one.live.startedAt, one.live.startEquity, Array.isArray(one.live.skipped.rows)], [one.live.open, 'running', START, 1_000, true]); assert.equal(who.live.length, 1);
    const said = JSON.stringify([page, one, who]);
    for (const secret of [OWNER, OWNER.slice(-6), p.strategy, TYPED, '"s_', '"r_', 'rev', 'owner', 'equityUsd']) assert.ok(!said.includes(secret), secret);
  });
  it('is sorted by return, the older one first when equal, and those that have not traded come last', async () => {
    const { run, list, world, runner } = lab(), idle = with9(3, { timeframe: '1d' });
    for (const [spec, owner] of [[idle, OWNER], [quick(0.3), OWNER], [with9(1, { direction: 'short' }), OWNER], [with9(2), OTHER], [with9(4, { timeframe: '1d' }), OTHER]] as const) { assert.equal((await run(spec, {}, owner)).status, 200); await world.run(runner, world.now + 10_000); }
    await world.run(runner, START + 5 * HOUR); world.now += 6_000; const { entries } = await list(), traded = entries.filter((e: { trades: number; open: number }) => e.trades + e.open > 0); assert.equal(entries.length, 5); assert.ok(traded.some((e: { returnPct: number }) => e.returnPct < 0), 'one that lost');
    assert.deepEqual(entries.map((e: { trades: number; open: number }) => e.trades + e.open > 0), [true, true, true, false, false]);
    for (let i = 1; i < entries.length; i++) if (i !== 3) assert.ok(entries[i - 1].returnPct > entries[i].returnPct || (entries[i - 1].returnPct === entries[i].returnPct && entries[i - 1].since <= entries[i].since));
  });
  it('goes by a column when one is asked for, over all pages', async () => {
    const { run, list, world, runner } = lab(); for (const spec of [quick(0.3), with9(1, { direction: 'short' }), with9(3, { timeframe: '1d' })]) { assert.equal((await run(spec)).status, 200); await world.run(runner, world.now + 60_000); }
    await world.run(runner, START + 5 * HOUR); type E = { id: string; equity: number; returnPct: number; winPct: number | null; maxDrawdownPct: number; trades: number; open: number; since: number };
    const own: E[] = (await list()).entries, of: Record<string, (e: E) => number | null> = { value: (e) => e.equity, return: (e) => e.returnPct, win: (e) => e.winPct, drop: (e) => -e.maxDrawdownPct, trades: (e) => e.trades, open: (e) => e.open, time: (e) => -e.since };
    assert.ok(own.every((e) => Math.abs(e.equity - 1_000 * (1 + e.returnPct / 100)) < 0.01), 'the value goes with the return'); assert.ok(own.some((e) => e.winPct === null));
    for (const [by, read] of Object.entries(of)) for (const dir of ['down', 'up']) {
      const got: E[] = (await list(`?sort=${by}&dir=${dir}`)).entries, seen = got.map(read), some = seen.filter((x) => x !== null) as number[];
      assert.deepEqual(some, [...some].sort((a, b) => (dir === 'up' ? a - b : b - a)), `${by} ${dir}`); assert.ok(seen.indexOf(null) < 0 || seen.slice(seen.indexOf(null)).every((x) => x === null), 'nothing to compare comes last both ways'); assert.deepEqual(new Set(got.map((e) => e.id)), new Set(own.map((e) => e.id)));
    }
    const { call } = lab(); for (const q of ['?sort=name', '?sort=return&dir=x']) assert.equal((await call('GET', `community${q}`, undefined, null)).status, 400);
  });
  it('comes in pages, and for one market', async () => {
    const { list, store, world, run } = lab(), letters = 'ABCDEFGHJKLMN'; assert.ok(run);
    for (let i = 0; i < 13; i++) { const spec = i ? with9(i) : card({ symbols: ['SOL'] }), owner = letters[i]!.repeat(43), s = await store.save({ owner, ref: 'a', strategy: null, version: 1, name: `Nr ${i}`, spec, card: null, private: null, at: START }); await store.start(owner, s.strategy, world.now); }
    const [a, b, far, sol] = [await list(), await list('?page=2'), await list('?page=9'), await list('?market=SOL')];
    assert.deepEqual([a.entries.length, a.total, a.pages, b.entries.length, far.page, sol.total, sol.entries[0].symbols], [12, 13, 2, 1, 2, 1, ['SOL']]); assert.equal(new Set([...a.entries, ...b.entries].map((x) => x.id)).size, 13);
    const { call } = lab(); for (const q of ['?page=0', '?page=x', '?market=SHIB']) assert.equal((await call('GET', `community${q}`, undefined, null)).status, 400);
  });
  it('is shut when publishing is off, except for the switch and the name', async () => {
    const { call, run, hide, mine } = lab({ publishing: false }); for (const path of ['community', `community/e_${'0'.repeat(36)}`, `creators/u_${'0'.repeat(36)}`]) assert.equal((await call('GET', path, undefined, null)).error?.code, 'off');
    const p = await run(); assert.deepEqual([(await mine())[0].entry, (await mine())[0].private], [null, true], 'nobody was told that others would see it'); assert.equal((await hide(p.strategy, true)).status, 200); assert.equal((await call('POST', 'profile', { nickname: 'Bao Tram' })).data.nickname, 'Bao Tram'); assert.equal((await call('DELETE', 'profile')).status, 200); assert.equal((await call('GET', 'strategies')).data.community.on, false);
  });
});

describe('the switch', () => {
  it('needs its owner, and takes a strategy off at once, without a line that stays', async () => {
    const { run, hide, list, entry, call, mine } = lab(), p = await run(), who = (await list()).entries[0].by.id; assert.equal((await hide(p.strategy, true, OTHER)).status, 404); assert.equal((await call('POST', `strategies/${p.strategy}/private`, { private: 'yes' })).status, 400); assert.equal((await call('POST', `strategies/${p.strategy}/private`, { private: true }, null)).status, 401);
    assert.deepEqual([(await mine())[0].place, (await mine())[0].entry.id], ['public', p.id]); await hide(p.strategy, true); assert.deepEqual([(await list()).total, (await entry(p.id)).status, (await mine())[0].place, (await mine())[0].entry, (await mine())[0].run.status], [0, 404, 'private', null, 'running']);
    const page = (await call('GET', `creators/${who}`, undefined, null)).data; assert.deepEqual([page.live, page.ended], [[], []]);
  });
  it('a strategy that was private counts from the moment it is not, and never anew', async () => {
    const { world, runner, run, hide, list, entry, store } = lab(), p = await run(quick(), { private: true }); await world.run(runner, START + 8 * HOUR); assert.equal((await list()).total, 0); const before = (await store.run(OWNER, p.run))!; assert.ok(before.doc.trades > 1 && before.doc.equity !== 1_000);
    await hide(p.strategy, false); const e = (await list()).entries[0]; assert.deepEqual([e.trades, e.since, e.winPct, Math.abs(e.returnPct) < 0.5, e.maxDrawdownPct < 0.5], [0, world.now, null, true, true]); const from = world.now;
    await world.run(runner, world.now + 6 * HOUR); await hide(p.strategy, true); await world.run(runner, world.now + HOUR); await hide(p.strategy, false); world.now += 6_000; await runner.beat();
    const now = (await list()).entries[0], view = (await entry(p.id)).data.live, run2 = (await store.run(OWNER, p.run))!; assert.deepEqual([now.since, now.trades, view.rows.length, view.line[0][0]], [from, run2.doc.trades - run2.doc.shown!.trades, now.trades, from]);
    assert.ok(Math.abs(now.returnPct - (run2.doc.equity / before.doc.equity - 1) * 100) < 0.6); assert.ok(view.rows.every((r: { closedAt: number }) => r.closedAt >= from) && view.costUsd < run2.doc.costUsd);
  });
  it('lists a ready strategy as it is, and numbers those with the same name and rules', async () => {
    const { run, list, mine, entry, world, hide, runner } = lab(), ready = { ...TEMPLATES[0]!.spec, universe: { kind: 'list' as const, symbols: ['BTC', 'ETH', 'SOL'] as const } }; assert.equal(ownRules(ready, null), false, 'the test needs a ready one on these markets');
    const p = await run(ready), named = 'Name 1'; assert.deepEqual([(await list()).total, (await mine())[0].place], [1, 'public']);
    const later = async (spec: Spec, owner: string) => { world.now += MINUTE; return run(spec, { spec }, owner); }, THIRD = 'C'.repeat(43), numbers = async (query = '') => Object.fromEntries((await list(query)).entries.map((e: { id: string; name: string; number: number }) => [e.id, [e.name, e.number]]));
    const q = await later({ ...ready, name: named }, OTHER), r = await later({ ...ready, name: named }, THIRD), other = await later({ ...ready, name: named, timeframe: '1h' }, OTHER), renamed = await later({ ...ready, name: 'Mine now' }, THIRD);
    const all = await numbers(); assert.deepEqual([all[q.id], all[r.id], all[other.id], all[renamed.id]], [[named, 2], [named, 3], [named, 1], ['Mine now', 1]]); assert.deepEqual(all[p.id], [named, 1]);
    for (const query of ['?sort=time', '?sort=time&dir=up', '?market=SOL']) assert.deepEqual(await numbers(query), all, query);
    assert.equal((await entry(r.id)).data.live.number, 3, 'its own page has the number of the list');
    await hide(q.strategy, true, OTHER); world.now += 6_000; assert.deepEqual((await numbers())[r.id], [named, 2], 'the next one moves up'); await runner.close();
  });
  it('lists one that ran unlisted until now, and nothing of what was before', async () => {
    const { run, list, entry, store, world, runner } = lab(), p = await run(quick()); await world.run(runner, START + 7 * HOUR + MINUTE); await runner.close();
    const [was] = await store.load([p.run]), { since: _, ...state } = was!.doc.state; assert.ok(was!.doc.trades > 0);
    assert.equal(await store.commit({ id: p.run, rev: was!.rev, doc: { ...was!.doc, state, shown: null } as unknown as RunDoc, note: null, trades: [], equity: [], skips: [], events: [], ended: null }), true); world.now += 6_000; assert.equal((await list()).total, 0);
    const next = createRunner(world.options(store)); await next.beat(); world.now += 6_000; const e = (await list()).entries[0]; assert.deepEqual([e.id, e.trades, e.since > START + 7 * HOUR], [p.id, 0, true]); assert.ok(Math.abs(e.returnPct) < 0.5); assert.equal((await entry(p.id)).data.live.rows.length, 0); await next.close();
  });
});

describe('an edit', () => {
  it('is the same entry with the new rules, which says when they were changed', async () => {
    const { world, runner, call, run, list, entry, mine } = lab(), p = await run(quick()); await world.run(runner, START + 7 * HOUR + MINUTE); const was = (await list()).entries[0]; assert.ok(was.trades > 0);
    assert.equal((await call('POST', 'strategies', { ref: 'x', strategy: p.strategy, version: 2, spec: { ...quick(0.9), name: 'Name 1' }, card: null })).status, 200);
    const now = (await list()).entries[0], own = (await mine())[0]; assert.deepEqual([now.id, now.since, now.trades, now.editedAt, now.name], [p.id, START, was.trades, world.now, 'Name 1']); assert.ok(Math.abs(now.returnPct - was.returnPct) < 1);
    assert.match(JSON.stringify((await entry(p.id)).data.live.rules), /0\.9 % of price/); assert.deepEqual([own.run.id, own.run.version, own.run.changing, own.run.editedAt, own.versions.length], [p.run, 2, false, world.now, 2]);
  });
});

describe('an end', () => {
  it('leaves one line on the page of its creator', async () => {
    const { world, runner, call, run, list, entry, over } = lab(), p = await run(quick()); await world.run(runner, START + 9 * HOUR); const before = (await list()).entries[0]; await over(); assert.equal((await list()).total, 0);
    const gone = (await entry(p.id)).data, who = async () => (await call('GET', `creators/${before.by.id}`, undefined, null)).data; assert.deepEqual([gone.live, gone.ended.endedBy, gone.ended.since, (await who()).live.length, (await who()).ended.length, Object.keys(gone.ended).sort()], [null, 'unvisited', START, 0, 1, ['endedAt', 'endedBy', 'liquidations', 'name', 'returnPct', 'since', 'trades']]);
  });
  it('a deleted one is gone at once, also while it runs', async () => {
    const { call, run, list, entry } = lab(), p = await run(); assert.equal((await list()).total, 1); assert.equal((await call('DELETE', `strategies/${p.strategy}`)).status, 200); assert.deepEqual([(await list()).total, (await entry(p.id)).status], [0, 404]);
  });
});

describe('the nickname', () => {
  it('is given at random, can be changed, and goes with everything public', async () => {
    const { call, run, list, mine } = lab(), given = (await call('GET', 'profile')).data; assert.equal(publicName(given.nickname).ok, true); assert.deepEqual((await call('GET', 'profile')).data, given); assert.equal((await call('GET', 'profile', undefined, null)).status, 401);
    await run(); assert.equal((await list()).entries[0].by.nickname, given.nickname); assert.equal((await call('POST', 'profile', { nickname: '  Đường   Dài 2 ' })).data.nickname, 'Đường Dài 2'); assert.equal((await list()).entries[0].by.nickname, 'Đường Dài 2');
    for (const nickname of ['ab', '', 'x'.repeat(41), 'www.site.com', 'Buy <b>', 'Мой бот', '4 LPHA pick', 'Officiaı 0fficial', 'Sígma', 'a\u202Eb c', 12, null]) assert.equal((await call('POST', 'profile', { nickname })).status, 400, String(nickname)); assert.equal((await call('POST', 'profile', { nickname: 'duong dai 2' }, OTHER)).error?.code, 'nickname_taken');
    assert.equal((await call('DELETE', 'profile')).status, 200); assert.deepEqual([(await list()).total, (await mine())[0].place, (await mine())[0].run.status], [0, 'private', 'running']); assert.notEqual((await call('GET', 'profile')).data.id, given.id);
  });
});

describe('copying', () => {
  it('gives the copier a strategy that later changes of the original do not reach', async () => {
    const { call, run, list, store, mine, hide, over } = lab(), p = await run(with9(1)), copy = await call('POST', `community/${p.id}/copy`, {}, OTHER), again = await call('POST', `community/${p.id}/copy`, {}, OTHER); assert.deepEqual(copy.data, again.data);
    const full = (await call('GET', `strategies/${copy.data.strategy}`, undefined, OTHER)).data; assert.deepEqual([full.versions[0].card, full.versions[0].spec.name], [null, 'Name 1']); assert.ok(!JSON.stringify(full).includes(TYPED) && !JSON.stringify(full).includes(OWNER));
    const from = async () => (await mine(OTHER))[0].from; assert.deepEqual(await from(), { id: p.id, name: 'Name 1', by: (await call('GET', 'profile')).data.nickname, state: 'live' }); assert.equal((await list()).entries[0].copies, 1);
    await over(); assert.equal((await from()).state, 'left'); await hide(p.strategy, true); assert.deepEqual([(await from()).state, (await from()).by], ['gone', null]);
    assert.equal((await store.strategies(OTHER))[0]!.versions.length, 1); assert.equal((await call('POST', `community/${p.id}/copy`, {}, OTHER)).status, 404); assert.equal((await call('POST', `community/${p.id}/copy`, {}, null)).status, 401);
  });
  it('a copy says what it was copied from and whose that is, as long as that is public', async () => {
    const { call, run, list, world, hide, runner, over } = lab(), p = await run(with9(1)), { data } = await call('POST', `community/${p.id}/copy`, {}, OTHER); world.now += MINUTE; await call('POST', 'runs', data, OTHER); const nickname = (await call('GET', 'profile')).data.nickname, both = (await list()).entries; assert.deepEqual(both.map((e: { number: number; from: unknown }) => [e.number, e.from]).sort(), [[1, null], [1, { id: p.id, name: 'Name 1', by: nickname }]], 'unchanged, and listed too, without a number');
    const third = await run(with9(1), { spec: { ...with9(1), name: 'Name 1' } }, 'C'.repeat(43)); world.now += 6_000; assert.equal((await list()).entries.find((e: { id: string }) => e.id === third.id).number, 2, 'copies are not counted');
    await call('POST', 'strategies', { ref: 'x', strategy: data.strategy, version: 2, spec: { ...with9(7), name: 'My turn' }, card: null }, OTHER); await runner.beat(); const shown = async () => (await list()).entries.find((e: { name: string }) => e.name === 'My turn').from; assert.deepEqual(await shown(), { id: p.id, name: 'Name 1', by: nickname }); await call('POST', 'profile', { nickname: 'New Name' }); assert.equal((await shown()).by, 'New Name');
    await over(); assert.deepEqual(await shown(), { id: null, name: 'Name 1', by: 'New Name' }); await hide(p.strategy, true); world.now += 6_000; assert.deepEqual(await shown(), { id: null, name: null, by: null }, 'nobody and nothing that is not public is named');
  });
});

describe('the same rules', () => {
  const base = card({ symbols: ['BTC', 'ETH'], entry: [[c('candle', {}), c('ma_cross', { ma: 'ema', fast: 5, slow: 13 })], [c('breakout', { bars: 5, mode: 'with' })]], exit: { unit: 'price', stop: { pct: 3 }, when: [{ ...c('candle', {}), is: 'opposite' }] }, limits: { maxPositions: 2 } });
  it('are found under another name, order, spelling or doubled', () => {
    const [a, b] = base.entry as [Spec['entry'][number], Spec['entry'][number]];
    for (const same of [{ ...base, name: 'Other' }, { ...base, universe: { kind: 'list' as const, symbols: ['BTC', 'ETH', 'BTC'] as const } }, { ...base, entry: [b, a] }, { ...base, entry: [[a[1]!, a[0]!], b, b] }, { ...base, entry: [[...a, a[0]!], b] }, { ...base, entry: [a, [{ ...b[0]!, timeframe: base.timeframe }]] }, { ...base, limits: { marketHours: 'open' as const, maxPositions: 2 } }, Object.fromEntries(Object.entries(base).reverse()) as unknown as Spec]) assert.equal(recordKey(same), recordKey(base), JSON.stringify(same));
  });
  it('are found when only something is added that changes nothing', () => {
    const one = card({ symbols: ['BTC'], exit: { unit: 'price', stop: { pct: 1 }, takeProfit: 2, trail: { pct: 1.5 }, locks: [{ at: 1, keep: 50 }] }, sizing: { marginPct: 30, leverage: 5 }, limits: { maxPositions: 1, pauseAfterLosses: 3 } }), [a] = one.entry[0]!;
    for (const same of [{ ...one, limits: { ...one.limits, maxPositions: 3 } }, { ...one, limits: { ...one.limits, maxSameSide: 1 } }, { ...one, limits: { ...one.limits, cooldownHours: 0 } }, { ...one, limits: { ...one.limits, pauseHours: 24 } }, { ...one, limits: { ...one.limits, marketHours: 'always' as const } }, { ...one, entry: [[{ ...a!, symbol: 'BTC' as const, within: 0 }]] },
      { ...one, exit: { unit: 'margin' as const, stop: { pct: 5 }, takeProfit: 10, trail: { pct: 7.5, after: 0 }, locks: [{ at: 5, keep: 50 }] } }, { ...one, timeframe: '1d' as const, limits: { ...one.limits, maxEntriesPerDay: 4 } }]) assert.equal(recordKey(same), recordKey({ ...one, timeframe: same.timeframe }), JSON.stringify(same));
    const gold = card({ symbols: ['GOLD'] }), risky = card({ exit: { unit: 'price', stop: { pct: 1 } }, sizing: { riskPct: 1, maxLeverage: 5 } }); assert.notEqual(recordKey({ ...gold, limits: { ...gold.limits, marketHours: 'always' } }), recordKey(gold)); assert.notEqual(recordKey({ ...risky, limits: { maxPositions: 3 } }), recordKey(risky), 'here the places set the size');
  });
  it('are others when anything trades differently', () => {
    const keys = [base, { ...base, timeframe: '1h' as const }, { ...base, direction: 'short' as const }, { ...base, exit: { ...base.exit, stop: { pct: 3.1 } } }, { ...base, entry: [base.entry[0]!] }, { ...base, entry: [base.entry.flat()] }, { ...base, sizing: { marginPct: 95, leverage: 2 } }, { ...base, limits: { maxPositions: 1 } }, { ...base, limits: { maxPositions: 2, cooldownHours: 1 } }, ...TEMPLATES.map((t) => t.spec)].map(recordKey); assert.equal(new Set(keys).size, keys.length);
  });
  it('are others when it cannot be ruled out that they trade differently', () => {
    const scan = card({ universe: { kind: 'scan', top: 2, rankBy: 'change' }, limits: { maxPositions: 2 } } as unknown as Partial<Spec>), nvda = card({ symbols: ['BTC'], entry: [[c('price_move', { hours: 4, pct: 2, mode: 'with' }, { symbol: 'NVDA' })]] }), [a, b] = base.entry as [Spec['entry'][number], Spec['entry'][number]], both = { ...base, direction: 'both' as const };
    for (const [why, x, y] of [
      ['a scan keeps coins that left its top', scan, { ...scan, limits: { maxPositions: 4 } }], ['a rule on a stock reads its hours', nvda, { ...nvda, limits: { ...nvda.limits, marketHours: 'always' as const } }],
      ['the first setup decides the side', both, { ...both, entry: [b, a] }], ['the first market gets the last place', base, { ...base, universe: { kind: 'list' as const, symbols: ['ETH', 'BTC'] as const } }],
      ...[c('leader', { hours: 24, minMovePct: 1, minLeadPct: 0 }), c('vs_basket', { hours: 24, gapPct: 1 })].map((x) => ['the first setup gives the strength', { ...base, entry: [a, [x]] }, { ...base, entry: [[x], a] }]),
    ] as [string, Spec, Spec][]) assert.notEqual(recordKey(x), recordKey(y), why);
    assert.equal(recordKey({ ...both, entry: [a, b, a] }), recordKey(both)); assert.equal(recordKey({ ...scan, limits: { maxPositions: 50 } }), recordKey({ ...scan, limits: { maxPositions: 60 } }));
  });
  it('are written down in one form', () => {
    assert.equal(createHash('sha256').update(recordKey(base)).digest('hex').slice(0, 16), '4a03f1edc89aa8fe');
  });
  it('of a ready strategy or of the original are not rules of one\'s own', () => {
    for (const t of TEMPLATES) assert.deepEqual([ownRules({ ...t.spec, name: 'Mine' }, null), ownRules({ ...t.spec, direction: 'long' }, null)], [false, true], t.id);
    assert.deepEqual([ownRules(base, base), ownRules({ ...base, timeframe: '1d' }, base), ownRules(base, null)], [false, true, true]);
  });
});

it('names that read the same are the same', () => {
  assert.equal(foldName('Bảo Trâm'), foldName('BAO  TRAM')); assert.equal(foldName('Trader 1O1'), foldName('trader l0l')); assert.deepEqual([publicName('4Ipha'), publicName('4lpha Fan')].map((x) => x.ok), [false, false]);
  for (const fake of ['S\u0131gma', 'S\u026Agma', 'si\u0261ma team', 'Adm\u0131n One', 'Off\u0131c\u0131al', '\u00F8fficial', '4lph\u0251', 'Tr\u0251der 4821']) assert.equal(publicName(fake).ok, false, fake); assert.deepEqual([publicName('Søren Łuk').ok, foldName('Søren')], [true, foldName('Soren')]);
  assert.deepEqual([suggestName('RSI level, BTC, SOL'), suggestName('4lpha pick'), suggestName('%%')], ['RSI level BTC SOL', '', '']); assert.equal(publicName('Alpha Trend').ok, true);
});
