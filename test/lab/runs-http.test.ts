// Saved strategies and simulations over HTTP: whose they are, what a double click does, what is refused.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import type { Spec } from '../../packages/strategy-engine/index.ts';
import { createLab } from '../../src/lab/app.ts';
import type { Pool } from '../../src/lab/pool.ts';
import { card } from '../strategy-engine/support.ts';
import { LIMITS } from '../../src/lab/store.ts';
import { createMemoryStore, createRunner, createWorld, MINUTE, OTHER, OWNER } from './world.ts';

const START = Date.UTC(2026, 5, 1), HOUR = 60 * MINUTE;
const pool = {} as Pool;
type Answer = { status: number; data: any; error?: { code: string; symbols?: string[] }; meta?: { fresh: boolean } }; // eslint-disable-line
function lab(token: string | null = null) {
  const world = createWorld(['BTC', 'ETH', 'SOL'], START, 2, 11), store = createMemoryStore(), runner = createRunner(world.options(store));
  const markets = () => ['BTC', 'ETH', 'SOL'].map((symbol) => ({ symbol: symbol as 'BTC', from: 0, to: START }));
  const app = createLab({ pool, token, markets, recording: true, runs: { store, runner, now: () => world.now, mark: (s) => world.priceAt(s, world.now) } });
  const call = async (method: string, path: string, body?: unknown, owner: string | null = OWNER, headers: Record<string, string> = {}): Promise<Answer> => {
    const res = await app.request(`/v1/lab/${path}`, { method, headers: { ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...(owner ? { 'x-lab-owner': owner } : {}), ...headers }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    return { status: res.status, ...(await res.json() as Omit<Answer, 'status'>) };
  };
  const save = (spec: Spec = card(), more: Record<string, unknown> = {}, owner = OWNER) => call('POST', 'strategies', { ref: 'chat-1:c1', version: 1, spec, card: { id: 'c1' }, ...more }, owner);
  return { world, store, runner, app, call, save };
}

describe('saved strategies', () => {
  it('saves a card, adds what changed as a version, and lists both with their runs', async () => {
    const { call, save } = lab(), one = await save(), two = await save(card({ timeframe: '1h' }), { strategy: one.data.strategy, version: 2 });
    assert.deepEqual([one.status, one.data.version, two.data], [200, 1, { strategy: one.data.strategy, version: 2 }]);
    assert.equal((await call('GET', 'strategies')).data.strategies[0].run, null); await call('POST', 'runs', { strategy: one.data.strategy });
    const { data } = await call('GET', 'strategies');
    assert.deepEqual([data.strategies.length, data.strategies[0].versions.map((v: { version: number }) => v.version), data.strategies[0].run.version, data.running, data.most], [1, [2, 1], 2, 1, LIMITS.runsPerOwner]);
    assert.equal('card' in data.strategies[0].versions[0], false, 'the list stays small');
    assert.deepEqual((await call('GET', `strategies/${one.data.strategy}`)).data.versions[1].card, { id: 'c1' });
  });
  it('says what each edit changed, and changes the simulation that runs', async () => {
    const { call, save } = lab(), stop = (pct: number, more: object = {}) => card({ exit: { unit: 'price', stop: { pct } }, ...more }), { data: { strategy } } = await save(stop(8)), { data: { id } } = await call('POST', 'runs', { strategy }); await save(stop(5), { strategy, version: 2 });
    const s = (await call('GET', 'strategies')).data.strategies[0]; assert.deepEqual(s.versions.map((v: { changes: unknown }) => v.changes), [[{ path: 'exit.stop', before: '8 % of price', after: '5 % of price' }], null]);
    assert.deepEqual([s.run.id, s.run.version, s.run.changing, s.run.editedAt, s.run.winPct], [id, 2, false, START, null], 'at once, when nothing is in the way');
    const got = await save(stop(5, { universe: { kind: 'list', symbols: ['BTC', 'ZEC'] } }), { strategy, version: 3 }); assert.deepEqual([got.status, got.error?.code, got.error?.symbols], [422, 'no_data', ['ZEC']]); assert.equal((await call('GET', 'strategies')).data.strategies[0].versions.length, 2, 'rules that cannot run do not reach one that runs');
  });
  it('refuses a card that cannot run and a request that is not whole', async () => {
    const { call, save } = lab();
    for (const more of [{ spec: { ...card(), timeframe: '5m' } }, { ref: '../x' }, { ref: 1 }, { version: 0 }, { version: 1.5 }, { strategy: 'x' }, { private: 'no' }, { after: '1' }, { from: { id: 'e_1' } }, { card: 'y'.repeat(70_000) }, { card: 'a\u0000b' }, { card: 'a\ud800b' }]) assert.equal((await save(card(), more)).error?.code, 'validation_failed', JSON.stringify(more).slice(0, 60));
    assert.equal((await call('POST', 'strategies', { spec: card() }, OWNER, { 'content-type': 'text/plain' })).status, 400);
  });
  it('needs to know whose request it is, and answers 404 for the work of others', async () => {
    const { call, save } = lab(), { data } = await save(), run = (await call('POST', 'runs', { strategy: data.strategy })).data;
    for (const owner of [null, 'short', `${OWNER}0`, 'O'.repeat(43)]) assert.equal((await call('GET', 'strategies', undefined, owner)).status, 401);
    for (const [method, path] of [['GET', `strategies/${data.strategy}`], ['DELETE', `strategies/${data.strategy}`], ['GET', `runs/${run.id}`], ['POST', `strategies/${data.strategy}/private`]] as const) assert.equal((await call(method, path, method === 'POST' ? { private: true } : undefined, OTHER)).status, 404, path);
    assert.equal((await call('POST', 'runs', { strategy: data.strategy }, OTHER)).status, 404);
    for (const id of ['x', '..%2f', `r_${'0'.repeat(36)}`]) assert.equal((await call('GET', `runs/${id}`)).status, 404);
    assert.equal((await call('GET', 'strategies')).data.strategies[0].run.status, 'running');
  });
  it('is shut without the token, and off without a store', async () => {
    const token = 't'.repeat(40), { call } = lab(token);
    assert.equal((await call('GET', 'strategies')).status, 401);
    assert.equal((await call('GET', 'strategies', undefined, OWNER, { authorization: `Bearer ${token}` })).status, 200);
    const app = createLab({ pool, token: null, markets: () => [], recording: false });
    for (const [method, path] of [['GET', 'strategies'], ['POST', 'runs'], ['GET', 'runs/x'], ['DELETE', 'strategies/x']] as const) assert.equal((await app.request(`/v1/lab/${path}`, { method, headers: { 'content-type': 'application/json', 'x-lab-owner': OWNER } })).status, 503);
  });
});

describe('simulations', () => {
  it('starts once on a double click, runs, and ends for good', async () => {
    const { world, store, runner, call, save } = lab(), { data: { strategy } } = await save(card({ exit: { unit: 'price', stop: { pct: 5 } } }));
    const [a, b] = await Promise.all([1, 2].map(() => call('POST', 'runs', { strategy })));
    assert.deepEqual([a!.data.id === b!.data.id, [a!.meta!.fresh, b!.meta!.fresh].sort()], [true, [false, true]]);
    assert.deepEqual([a!.data.equity, a!.data.trades, a!.data.checkedAt, a!.data.nextAt], [1_000, 0, null, START + 15 * MINUTE]);
    await world.run(runner, START + 3 * HOUR);
    const { data } = await call('GET', `runs/${a!.data.id}`);
    assert.ok(data.positions.length === 1 && data.positions[0].stop > 0 && data.rules.length > 3 && data.line.length >= 3);
    assert.equal((await call('POST', `runs/${a!.data.id}/stop`, {})).status, 404, 'to stop is to delete');
    await store.visited(OWNER, world.now - LIMITS.unvisitedMs - 1); await runner.beat(); const over = (await call('GET', `runs/${a!.data.id}`)).data; assert.deepEqual([over.status, over.endedBy, over.open, over.nextAt], ['ended', 'unvisited', 0, null]);
    for (const got of [await call('POST', 'runs', { strategy }), await save(card({ timeframe: '1h' }), { strategy, version: 2 })]) assert.deepEqual([got.status, got.error?.code], [409, 'ended']);
  });
  it('refuses one more than a wallet may run, an unknown strategy, and a market that is not recorded', async () => {
    const { call, save } = lab();
    for (let i = 1; i <= LIMITS.runsPerOwner + 1; i++) {
      const { data: { strategy } } = await save(card({ exit: { unit: 'price', takeProfit: i } }), { ref: `c${i}` }), got = await call('POST', 'runs', { strategy });
      assert.deepEqual([got.status, got.error?.code], i <= LIMITS.runsPerOwner ? [200, undefined] : [409, 'too_many_runs']);
    }
    assert.equal((await call('POST', 'runs', { strategy: `s_${'0'.repeat(36)}` })).status, 404); assert.equal((await call('POST', 'runs', {})).status, 400);
    const got = await save(card({ symbols: ['BTC', 'ZEC'] }), { ref: 'zec' });
    assert.deepEqual([got.status, got.error], [422, { code: 'no_data', message: 'There are no recorded prices for this market yet.', symbols: ['ZEC'] }]);
  });
  it('deletes a strategy with everything in it', async () => {
    const { world, runner, call, save } = lab(), { data: { strategy } } = await save(), { data: { id } } = await call('POST', 'runs', { strategy });
    await world.run(runner, START + HOUR); assert.equal((await call('DELETE', `strategies/${strategy}`)).status, 200); await world.run(runner, START + 2 * HOUR);
    assert.deepEqual([(await call('GET', `runs/${id}`)).status, (await call('GET', 'strategies')).data.strategies, runner.status().runs, (await call('DELETE', `strategies/${strategy}`)).status], [404, [], 0, 404]);
  });
});

it('no part of the lab can sign, send or read a user', () => {
  const dir = new URL('../../src/lab/', import.meta.url);
  for (const name of readdirSync(dir)) {
    const text = readFileSync(new URL(name, dir), 'utf8');
    for (const m of text.matchAll(/from '([^']+)'/g)) assert.match(m[1]!, /^(?:node:(?:crypto|fs|fs\/promises|path|worker_threads)|hono(?:\/body-limit)?|pg|\.\/[a-z-]+\.ts|\.\.\/\.\.\/packages\/strategy-engine\/(?:index|blocks)\.ts)$/, `${name} imports ${m[1]}`);
    assert.doesNotMatch(text, /process\.env|privy|signer|sendTransaction|DATABASE_URL/i, name);
  }
});
