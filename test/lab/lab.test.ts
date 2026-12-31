// The backtest service: what it records, its threads, its HTTP face, and what it may import.
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, describe, it } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DAY, HOUR, QUARTER, TEMPLATES, type Activity, type Candle, type Spec } from '../../packages/strategy-engine/index.ts';
import { cardKey, createLab, type LabOptions } from '../../src/lab/app.ts';
import { live, PERIOD } from '../../src/lab/jobs.ts';
import { createPool, PoolFailure, type Pool } from '../../src/lab/pool.ts';
import { check, extend, MONTHS_KEPT, stored, update, usualCost, type Recorded } from '../../src/lab/record.ts';
import { SourceError } from '../../src/lab/source.ts';
import { card, history, walk } from '../strategy-engine/support.ts';

const dirs: string[] = [];
const folder = () => { const d = mkdtempSync(join(tmpdir(), 'lab-')); dirs.push(d); return pathToFileURL(`${d}/`); };
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }); });
const T0 = Date.UTC(2026, 2, 2);
const recorded = (seed: number, days: number, more: Partial<Recorded> = {}): Recorded => ({
  savedAt: T0 + days * DAY, fine: walk(seed, days * 96, T0), coarse: [], outside: [], funding: [], outsideFunding: [], volume: {}, cost: [[1000, 5], [5000, 9]], ...more,
});

describe('recording in steps', () => {
  it('adds only newer rows and drops what is too old for any backtest', () => {
    const now = T0 + 500 * DAY, keep = Math.floor((now - MONTHS_KEPT * 30.5 * DAY) / DAY) * DAY;
    const old: Recorded = { ...recorded(1, 2), coarse: [[T0, 1, 1, 1, 1], [keep, 1, 1, 1, 1]], funding: [[T0, 0.1], [T0 + HOUR, 0.2]], outside: [{ name: 'x', from: T0, until: T0 + HOUR }] };
    const last = old.fine.at(-1)![0];
    const got = extend(old, {
      now, fine: { bars: [[last, 9, 9, 9, 9], [now - 2 * QUARTER, 2, 2, 2, 2], [now - QUARTER, 3, 3, 3, 3]], outside: [{ name: 'y', from: now - QUARTER, until: now }] },
      funding: [[T0 + HOUR, 9], [now - HOUR, 0.3]], volume: {}, cost: null,
    });
    assert.deepEqual(got.fine.map((x) => x[1]), [2, 3], 'the old bars are out of the window, the repeated one is not taken');
    assert.deepEqual(got.coarse.map((x) => x[0]), [keep]);
    assert.deepEqual(got.funding, [[now - HOUR, 0.3]]);
    assert.deepEqual(got.outside.map((x) => x.name), ['y']);
    assert.deepEqual(got.cost, old.cost);
    const soon = extend(old, { now: last + HOUR, fine: { bars: [[last, 9, 9, 9, 9], [last + QUARTER, 2, 2, 2, 2]], outside: [] }, funding: [], volume: {}, cost: null });
    assert.equal(soon.fine.length, old.fine.length + 1);
    assert.deepEqual(soon.fine.at(-2), old.fine.at(-1));
  });
  it('takes the middle of the latest day of order book readings', () => {
    const reading = (bps: number) => ({ cost: [[1000, bps], [5000, bps * 2]] as const });
    assert.deepEqual(usualCost([reading(5), reading(90), reading(6)]), [[1000, 6], [5000, 12]]);
    let r = recorded(1, 1);
    for (let i = 0; i < 40; i++) r = extend(r, { now: T0 + DAY + i * HOUR, fine: { bars: [], outside: [] }, funding: [], volume: {}, cost: [[1000, i], [5000, i]] });
    assert.equal(r.costReadings!.length, 24);
    assert.deepEqual(r.cost, [[1000, 27], [5000, 27]]);
  });
});

describe('the last close', () => {
  const to = Math.floor(Date.now() / QUARTER) * QUARTER, hour = Math.floor(Date.now() / HOUR) * HOUR, bar = (t: number, c: number): Candle => [t, 100, 101, 99, c];
  const file = async (dir: URL, more: Partial<Recorded> = {}) => { writeFileSync(new URL('SPY.json', dir), JSON.stringify({ savedAt: to - 2 * HOUR, fine: [bar(to - 3 * QUARTER, 1), bar(to - 2 * QUARTER, 2)], coarse: [], outside: [], funding: [[hour - 2 * HOUR, 0.1], [hour - HOUR, 0.2]], outsideFunding: [], volume: {}, cost: [[1000, 5], [5000, 9]], ...more })); };
  const never = async () => { throw new Error('Phoenix was asked'); };
  it('comes from the live feed, without a call', async () => {
    const dir = folder(); await file(dir);
    assert.equal(await update('SPY', dir, { read: never, seen: { bar: (s, t) => (s === 'SPY' && t === to - QUARTER ? bar(t, 3) : null), rate: (_, h) => (h === hour ? 0.3 : null) } }), true);
    const got = (await stored('SPY', dir))!; assert.deepEqual([got.fine.map((x) => x[4]), got.funding], [[1, 2, 3], [[hour - 2 * HOUR, 0.1], [hour - HOUR, 0.2], [hour, 0.3]]]);
    assert.equal(await update('SPY', dir, { read: never }), false, 'nothing is missing any more');
  });
  it('gives the feed a moment, then asks', async () => {
    const dir = folder(), asked: string[] = [], blind = { bar: () => null, rate: () => null }; await file(dir);
    assert.equal(await update('SPY', dir, { read: never, seen: blind, wait: true }), false);
    const read = async (url: string) => { asked.push(url); return url.includes('candles') ? { bars: [{ time: to - QUARTER, markOpen: 1, markHigh: 1, markLow: 1, markClose: 7, isFinal: true }] } : { rates: [] }; };
    assert.equal(await update('SPY', dir, { read, seen: blind }), true); assert.deepEqual([asked.length, (await stored('SPY', dir))!.fine.at(-1)![4]], [2, 7]);
  });
  it('says when Phoenix was asked and has nothing, which a refusal does not say', async () => {
    const dir = folder(), blind = { bar: () => null, rate: () => null }; let nothing = 0; const empty = () => { nothing++; }; await file(dir);
    await update('SPY', dir, { read: async (url) => (url.includes('candles') ? { bars: [] } : { rates: [] }), seen: blind, empty }); assert.equal(nothing, 1);
    await assert.rejects(update('SPY', dir, { read: async (url) => { if (url.includes('candles')) throw new Error('HTTP 429'); return { rates: [] }; }, seen: blind, empty })); await update('SPY', dir, { read: never, seen: blind, wait: true, empty }); assert.equal(nothing, 1);
    // No such market is an answer too; being turned away is none.
    assert.equal(await update('SPY', dir, { read: async () => { throw new SourceError('HTTP 404', 404); }, seen: blind, empty }), false); assert.equal(nothing, 2);
    await assert.rejects(update('SPY', dir, { read: async () => { throw new SourceError('HTTP 403', 403); }, seen: blind, empty })); assert.equal(nothing, 2);
  });
  it('takes every missing candle and hour the feed has, and asks only for what comes after', async () => {
    const dir = folder(), asked: string[] = [], old = { fine: [bar(to - 5 * QUARTER, 1)], funding: [[hour - 3 * HOUR, 0.1]] as [number, number][] }; await file(dir, old);
    assert.equal(await update('SPY', dir, { read: never, seen: { bar: (_, t) => bar(t, 3), rate: () => 0.3 } }), true);
    let got = (await stored('SPY', dir))!; assert.deepEqual([got.fine.length, got.fine.at(-1)![0], got.funding.length], [5, to - QUARTER, 4]);
    await file(dir, old); await update('SPY', dir, { read: async (url) => { asked.push(url); throw new Error('HTTP 429'); }, seen: { bar: (_, t) => (t < to - 2 * QUARTER ? bar(t, 3) : null), rate: () => 0.3 } });
    got = (await stored('SPY', dir))!; assert.deepEqual([got.fine.length, asked.length, asked[0]!.includes(`from=${to - 2 * QUARTER}&`)], [3, 1, true], 'what the feed had is kept although Phoenix refused');
  });
  it('loses nothing when a check and a new candle meet in one file', async () => {
    const dir = folder(); await file(dir, { fine: [bar(to - 3 * QUARTER, 1), bar(to - 2 * QUARTER, 2)] });
    const slow = async (url: string) => { await new Promise((r) => setTimeout(r, 5)); return url.includes('orderbook') ? { bids: [[99, 1e6]], asks: [[101, 1e6]] } : url.includes('candles') ? { bars: [{ time: to - 3 * QUARTER, markOpen: 5, markHigh: 5, markLow: 5, markClose: 5, isFinal: true }] } : { rates: [] }; };
    await Promise.all([check('SPY', dir, slow), update('SPY', dir, { read: never, seen: { bar: (_, t) => bar(t, 3), rate: () => 0.3 } })]);
    const got = (await stored('SPY', dir))!; assert.deepEqual([got.fine.map((x) => x[4]), got.funding.length, got.costReadings!.length], [[5, 2, 3], 3, 2]);
  });
  it('drops an hour of funding that the final history does not have', async () => {
    const dir = folder(); await file(dir, { funding: [[hour - 3 * HOUR, 0.1], [hour - 2 * HOUR, 0.2], [hour - HOUR, 0.3]] });
    await check('SPY', dir, async (url) => (url.includes('rates') ? { rates: [hour - 3 * HOUR, hour - HOUR].map((t) => ({ timestamp: t / 1000, fundingRatePercentage: '10' })) } : { bars: [] }));
    assert.deepEqual((await stored('SPY', dir))!.funding, [[hour - 3 * HOUR, 0.1], [hour - HOUR, 0.1]]);
  });
  it('is checked once an hour: other numbers take the place of the first ones', async () => {
    const dir = folder(); await file(dir);
    const read = async (url: string) => (url.includes('orderbook') ? { bids: [[99, 1e6]], asks: [[101, 1e6]] } : url.includes('candles') ? { bars: [{ time: to - 2 * QUARTER, markOpen: 5, markHigh: 5, markLow: 5, markClose: 5, isFinal: true }, { time: to - 9 * QUARTER, markOpen: 5, markHigh: 5, markLow: 5, markClose: 5, isFinal: true }] } : { rates: [{ timestamp: (hour - HOUR) / 1000, fundingRatePercentage: '40' }] });
    assert.equal(await check('SPY', dir, read), true);
    const got = (await stored('SPY', dir))!; assert.deepEqual([got.fine.map((x) => x[4]), got.funding.map((x) => x[1]), got.costReadings!.length], [[1, 5], [0.1, 0.4], 2]);
    assert.equal(await check('SPY', dir, never), false, 'not twice in an hour');
  });
});

describe('worker threads', () => {
  const fake = { dir: folder(), script: new URL('./fixtures-worker.mjs', import.meta.url), threads: 1, runMs: 400 };
  const named = (name: string): { spec: Spec } => ({ spec: { ...card(), name } });
  const why = (reason: string) => (err: unknown) => err instanceof PoolFailure && err.reason === reason;
  it('ends a run that takes too long and goes on with a new thread', async () => {
    const pool = createPool(fake);
    try {
      const first = await pool.activity(named('ok')) as unknown as { threadId: number };
      await assert.rejects(pool.activity(named('hang')), why('too_slow'));
      const next = await pool.activity(named('ok')) as unknown as { threadId: number; loads: number };
      assert.notEqual(next.threadId, first.threadId);
      assert.equal(next.loads, 1, 'the new thread has read the prices');
    } finally { await pool.close(); }
  });
  it('survives a crash and an exit', async () => {
    const pool = createPool(fake);
    try {
      await assert.rejects(pool.activity(named('crash')), why('failed'));
      await assert.rejects(pool.activity(named('exit')), why('failed'));
      assert.ok(await pool.activity(named('ok')));
    } finally { await pool.close(); }
  });
  it('reads again when it was told to while it was reading', async () => {
    const pool = createPool({ ...fake, runMs: 2_000 });
    try {
      const first = pool.activity(named('ok')); pool.reload();
      await first; const next = await pool.activity(named('ok')) as unknown as { loads: number }; assert.ok(next.loads >= 2, String(next.loads));
    } finally { await pool.close(); }
  });
  it('begins with a question and ends when nobody asks, where it is told to', async () => {
    const seen: number[] = [], pool = createPool({ ...fake, threads: 2, runMs: 2_000, idleMs: 300, onThreads: (n) => seen.push(n) });
    const until = async (n: number) => { for (let i = 0; i < 200 && seen.at(-1) !== n; i++) await new Promise((r) => setTimeout(r, 25)); assert.equal(seen.at(-1), n); };
    type Said = { threadId: number; loads: number };
    try {
      pool.reload(); await new Promise((r) => setTimeout(r, 50)); assert.deepEqual(seen, [], 'new prices wake nobody');
      const first = await pool.activity(named('ok')) as unknown as Said; assert.deepEqual([seen, first.loads], [[1], 1]);
      const again = await pool.activity(named('ok')) as unknown as Said; assert.deepEqual([seen, again.threadId], [[1], first.threadId], 'one that is there answers before a new one begins');
      // Longer than it may be idle, and new prices on the way: a question at work is never cut off.
      const [x, y] = await Promise.all([pool.activity(named('slow')), pool.activity(named('slow'))]) as unknown as Said[]; assert.notEqual(x!.threadId, y!.threadId); assert.equal(seen.at(-1), 2);
      const asked = Date.now(); for (let i = 0; i < 4; i++) { pool.reload(); await new Promise((r) => setTimeout(r, 40)); }
      await until(0); assert.ok(Date.now() - asked < 3_000, 'new prices are no question'); assert.deepEqual(seen, [1, 2, 1, 0]);
      const later = await pool.activity(named('ok')) as unknown as Said; assert.deepEqual([seen.at(-1), later.loads], [1, 1], 'a new thread has read the prices'); assert.notEqual(later.threadId, first.threadId);
      await assert.rejects(pool.activity(named('crash')), why('failed')); assert.ok(await pool.activity(named('ok'))); await until(0);
    } finally { await pool.close(); }
  });
  it('lets nobody go who is at work longer than the idle time', async () => {
    const pool = createPool({ ...fake, runMs: 2_000, idleMs: 20 });
    try { for (let i = 0; i < 3; i++) assert.ok(await pool.activity(named('slow'))); const all = await Promise.all(['slow', 'ok', 'slow', 'ok'].map((n) => pool.activity(named(n)))); assert.equal(all.length, 4); } finally { await pool.close(); }
  });
  it('gives the other cards of a batch their answer when one fails', () => {
    const data = { BTC: history(recorded(5, 20).fine) }, spec = card(), [bad, good] = live([{ ...spec, entry: [[{ block: 'nothing' as 'candle', params: {} }]] }, spec], T0 + 19 * DAY, T0 + 20 * DAY, { data, costs: {} });
    assert.equal(bad, null); assert.ok(good!.signals.length > 50);
  });
  it('refuses when too many wait, and answers those that wait when it stops', async () => {
    const pool = createPool({ ...fake, waiting: 1 });
    try {
      await pool.activity(named('ok')); // the prices are read
      const going = pool.activity(named('slow')), waits = pool.activity(named('slow'));
      await assert.rejects(pool.activity(named('ok')), why('busy'));
      await Promise.all([going, waits]);
      const ends = [pool.activity(named('slow')), pool.activity(named('ok'))].map((x) => assert.rejects(x));
      await pool.close();
      await Promise.all(ends);
      await assert.rejects(pool.activity(named('ok')), why('closed'));
    } finally { await pool.close(); }
  });
  it('runs a card on the files, reads them again when told, and names a market without prices', async () => {
    const dir = folder(), write = (r: Recorded) => writeFileSync(new URL('BTC.json', dir), JSON.stringify(r));
    write(recorded(5, 45));
    writeFileSync(new URL('ETH.json', dir), '{ broken');
    const pool = createPool({ dir, threads: 1 });
    try {
      const spec = card({ exit: { unit: 'price', stop: { pct: 0.6 }, takeProfit: 0.9 } });
      const got = await pool.activity({ spec }); assert.ok(got.entries > 10); assert.deepEqual([got.to, got.to - got.from], [T0 + 45 * DAY, PERIOD]);
      const trade = (symbol: string) => ({ symbol, long: true, open: T0 + 5 * DAY, close: T0 + 6 * DAY, net: 1, cost: 0, flipped: false, turned: false }), habits = await pool.habits({ trades: [trade('BTC'), trade('ETH')], until: T0 + 20 * DAY });
      assert.deepEqual([habits.priced, habits.entries, habits.checks.length], [1, 2, 4], 'a market without prices is left out, not an error');
      write(recorded(5, 50));
      pool.reload();
      assert.equal((await pool.activity({ spec })).to, T0 + 50 * DAY);
      assert.equal((await pool.activity({ spec: { ...spec, entry: [[{ block: 'price_move', params: { hours: 1, pct: 40, mode: 'with' } }]] } })).entries, 0, 'a rule that never fires');
      await assert.rejects(pool.activity({ spec: { ...spec, universe: { kind: 'list', symbols: ['BTC', 'ETH'] } } }), (err: unknown) => why('no_data')(err) && (err as PoolFailure).symbols.join() === 'ETH');
    } finally { await pool.close(); }
  });
});

describe('the HTTP face', () => {
  const view: Activity = { from: T0, to: T0 + DAY, entries: 3 };
  const setup = (more: Partial<LabOptions> = {}, fail?: () => PoolFailure) => {
    const calls: Spec[] = [], asked: unknown[] = [];
    const pool: Pool = {
      activity: async (job) => { calls.push(job.spec); if (fail) throw fail(); return view; }, habits: async (job) => { asked.push(job); return { checks: [], priced: 0, entries: job.trades.length }; }, live: async () => [], reload: () => undefined, close: async () => undefined,
    };
    const app = createLab({ pool, token: null, markets: () => [{ symbol: 'BTC', from: T0, to: T0 + DAY }], recording: false, ...more });
    const post = async (path: string, body: unknown, headers: Record<string, string> = {}) => {
      const res = await app.request(`/v1/lab/${path}`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
      return { status: res.status, body: await res.json() as { data: unknown; error?: { code: string; problems?: unknown[]; symbols?: string[] }; meta?: { cached: boolean } } };
    };
    return { app, post, calls, asked };
  };
  const { spec } = TEMPLATES[0]!;
  it('checks the card again and says what is wrong with it', async () => {
    const { post, calls } = setup();
    for (const [path, body] of [['activity', {}], ['activity', 'x{'], ['activity', { spec: { ...spec, timeframe: '5m' } }]] as const) {
      const got = await post(path, body);
      assert.deepEqual([got.status, got.body.error?.code], [400, 'validation_failed'], path);
    }
    assert.ok((await post('activity', { spec: { ...spec, timeframe: '5m' } })).body.error!.problems!.length > 0);
    assert.equal((await post('activity', { spec }, { 'content-type': 'text/plain' })).status, 400);
    assert.ok([400, 413].includes((await post('activity', { spec, more: 'x'.repeat(200_000) })).status));
    assert.equal(calls.length, 0);
  });
  it('runs the same rules once, whatever the name, until the prices change', async () => {
    let to = T0 + DAY;
    const { post, calls } = setup({ markets: () => [{ symbol: 'BTC', from: T0, to }] });
    assert.deepEqual((await post('activity', { spec })).body, { data: view, meta: { cached: false } });
    assert.equal((await post('activity', { spec: { ...spec, name: 'Another name' } })).body.meta!.cached, true);
    assert.equal((await post('activity', { spec: { ...spec, timeframe: '1h' } })).body.meta!.cached, false);
    to += QUARTER;
    assert.equal((await post('activity', { spec })).body.meta!.cached, false);
    assert.equal(calls.length, 3);
    assert.notEqual(cardKey(spec), cardKey({ ...spec, timeframe: '1h' }));
  });
  it('gives each failure its own code, keeps the inside to itself and tries again', async () => {
    const seen: string[] = [];
    for (const [reason, status, code] of [['busy', 503, 'busy'], ['too_slow', 422, 'too_slow'], ['no_data', 422, 'no_data'], ['failed', 500, 'internal'], ['closed', 503, 'busy']] as const) {
      const { post, calls } = setup({ log: (e) => { seen.push(e); } }, () => new PoolFailure(reason, 'secret detail', reason === 'no_data' ? ['ETH'] : []));
      const got = await post('activity', { spec });
      assert.deepEqual([got.status, got.body.error?.code], [status, code]);
      assert.doesNotMatch(JSON.stringify(got.body), /secret detail/);
      if (reason === 'no_data') assert.deepEqual(got.body.error!.symbols, ['ETH']);
      await post('activity', { spec });
      assert.equal(calls.length, 2);
    }
    assert.deepEqual([...new Set(seen)], ['run_failed']);
  });
  it('takes the trades of a wallet, and drops whatever tells whose they are', async () => {
    const { post, asked } = setup(), row = { symbol: 'BTC', long: true, open: T0, close: T0 + HOUR, net: -1.5, cost: 0.0007, flipped: false, turned: false };
    const got = await post('habits', { trades: [{ ...row, wallet: 'someone' }], until: T0 + DAY, owner: 'someone' });
    assert.deepEqual([got.status, (got.body.data as { entries: number }).entries], [200, 1]);
    assert.deepEqual(asked, [{ trades: [row], until: T0 + DAY }]);
    for (const body of [{}, { trades: [], until: 1 }, { trades: [row] }, { trades: Array(301).fill(row), until: 1 }, ...[{ symbol: 'B C' }, { open: '1' }, { close: T0 - 1 }, { net: null }, { long: 1 }, { cost: 'x' }].map((x) => ({ trades: [{ ...row, ...x }], until: 1 }))]) {
      assert.equal((await post('habits', body)).status, 400, JSON.stringify(body).slice(0, 120));
    }
    assert.equal(asked.length, 1);
  });
  it('asks for its token on every route but the health check', async () => {
    const { app, post } = setup({ token: 'a'.repeat(32) });
    assert.equal((await app.request('/health')).status, 200);
    assert.equal((await app.request('/v1/lab/status')).status, 401);
    assert.equal((await post('activity', { spec }, { authorization: 'Bearer nope' })).status, 401);
    assert.equal((await post('activity', { spec }, { authorization: `Bearer ${'a'.repeat(32)}` })).status, 200);
  });
});

describe('what the lab can reach', () => {
  it('imports nothing that signs, sends, reads a chain, a user or a secret', () => {
    const seen = new Set<string>(), packages = new Set<string>();
    const visit = (file: string): void => {
      if (seen.has(file) || !existsSync(file)) return;
      seen.add(file);
      const text = readFileSync(file, 'utf8');
      for (const [, name] of text.matchAll(/(?:from|import)\s*\(?\s*'([^']+)'/g)) {
        if (name!.startsWith('.')) visit(join(dirname(file), name!)); else packages.add(name!);
      }
      for (const [, name] of text.matchAll(/new URL\('(\.[^']+\.ts)'/g)) visit(join(dirname(file), name!));
    };
    visit(fileURLToPath(new URL('../../scripts/lab-server.ts', import.meta.url)));
    const root = fileURLToPath(new URL('../../', import.meta.url));
    const own = [...seen].map((f) => f.slice(root.length).replaceAll('\\', '/'));
    assert.ok(own.includes('src/lab/worker.ts') && own.includes('packages/strategy-engine/backtest.ts'));
    assert.deepEqual(own.filter((f) => !/^(scripts\/lab-server\.ts|src\/lab\/|packages\/strategy-engine\/)/.test(f)), []);
    assert.deepEqual([...packages].filter((p) => !p.startsWith('node:')).sort(), ['@hono/node-server', 'hono', 'hono/body-limit', 'pg'], 'pg: its own schema, by LAB_DATABASE_URL; the service refuses to start with DATABASE_URL');
  });
  it('has no recorded file for an unknown folder', async () => { assert.equal(await stored('BTC', folder()), null); });
});
