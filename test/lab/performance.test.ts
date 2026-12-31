// The chart on top of 4lphaSim: its numbers are those of the list and of the pages, nothing is drawn where nobody looked, and
// nothing of what is private is in it.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { ChartPoint, Performance, PublicEntry, Spec } from '../../packages/strategy-engine/index.ts';
import { createLab } from '../../src/lab/app.ts';
import type { Standing } from '../../src/lab/community.ts';
import { MOST_LINES, MOST_POINTS, partsOf, performanceOf, thin, type Prices } from '../../src/lab/performance.ts';
import type { Pool } from '../../src/lab/pool.ts';
import { card } from '../strategy-engine/support.ts';
import { createMemoryStore, createRunner, createWorld, MINUTE, OTHER, OWNER } from './world.ts';

const START = Date.UTC(2026, 5, 1), HOUR = 60 * MINUTE, QUARTER = 15 * MINUTE, DAY = 24 * HOUR;
const quick = (stop = 0.4) => card({ exit: { unit: 'price', stop: { pct: stop } }, sizing: { marginPct: 90, leverage: 5 } });
function lab({ publishing = true }: { publishing?: boolean } = {}) {
  const world = createWorld(['BTC', 'ETH', 'SOL'], START, 12, 11), store = createMemoryStore(), runner = createRunner(world.options(store));
  const prices = (): Prices => Array.from({ length: Math.floor((world.now - START) / QUARTER) + 5 }, (_, i) => { const at = START - HOUR + i * QUARTER; return [at, world.priceAt('BTC', at)] as const; });
  const app = createLab({ pool: {} as Pool, token: null, markets: () => (['BTC', 'ETH', 'SOL'] as const).map((symbol) => ({ symbol, from: 0, to: START })), recording: true, runs: { store, runner, publishing, prices, now: () => world.now, mark: (s) => world.priceAt(s, world.now) } });
  const call = async (method: string, path: string, body?: unknown, owner: string | null = OWNER) => {
    const res = await app.request(`/v1/lab/${path}`, { method, headers: { ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...(owner ? { 'x-lab-owner': owner } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    return { status: res.status, ...(await res.json() as { data: any; error?: { code: string } }) }; // eslint-disable-line
  };
  let n = 0;
  const run = async (spec: Spec, more: Record<string, unknown> = {}, owner = OWNER) => {
    const { data } = await call('POST', 'strategies', { ref: `chat:${++n}`, version: 1, spec: { ...spec, name: `Name ${n}` }, card: null, ...more }, owner), started = await call('POST', 'runs', { strategy: data.strategy }, owner);
    assert.equal(started.status, 200);
    return { strategy: data.strategy as string, run: started.data.id as string, id: (await store.strategies(owner)).find((s) => s.id === data.strategy)!.entry };
  };
  const chart = async (range = ''): Promise<Performance> => (await call('GET', `community/chart${range && `?range=${range}`}`, undefined, null)).data;
  const list = async (): Promise<PublicEntry[]> => (await call('GET', 'community', undefined, null)).data.entries;
  return { world, store, runner, call, run, chart, list };
}
const flat = (p: Performance, i = 0): ChartPoint[] => p.lines[i]!.parts.flat();

describe('the chart of 4lphaSim', () => {
  it('ends every line on the return in the list and goes through the account of its page', async () => {
    const { world, runner, run, chart, list, call } = lab();
    const idle = await run(card({ timeframe: '1d' }));
    for (const stop of [0.3, 0.9]) await run(quick(stop), {}, stop > 0.5 ? OTHER : OWNER);
    await world.run(runner, START + 7 * HOUR); world.now += 6_000;
    const p = await chart(), entries = await list(), traded = entries.filter((e) => e.trades + e.open > 0);
    assert.ok(traded.length === 2 && traded.every((e) => e.returnPct !== 0));
    assert.deepEqual(p.lines.map((x) => x.entry), traded, 'the same entries with the same figures, in the same order'); assert.ok(!p.lines.some((x) => x.entry.id === idle.id), 'what never traded has no line');
    for (const [i, { entry }] of p.lines.entries()) {
      const points = flat(p, i), page = (await call('GET', `community/${entry.id}`, undefined, null)).data.live;
      assert.deepEqual([points[0], points.at(-1), p.lines[i]!.parts.length], [[entry.since, 0], [world.now, entry.returnPct], 1]);
      assert.ok(points.length > 25, 'a point each quarter hour on the first day');
      assert.deepEqual(points.map((x) => x[0]), page.line.map((x: [number, number]) => x[0]));
      for (const [k, [, usd]] of page.line.entries()) assert.ok(Math.abs(points[k]![1] - (usd / page.startEquity - 1) * 100) < 0.002, 'and with the value of its page');
    }
    const r = traded.map((e) => e.returnPct); assert.deepEqual([p.total, p.traded, p.positive, p.medianPct], [3, 2, r.filter((x) => x > 0).length, (r[0]! + r[1]!) / 2]);
  });
  it('moves on while they run', async () => {
    const { world, runner, run, chart } = lab(); await run(quick()); await world.run(runner, START + 5 * HOUR); const a = await chart(); await world.run(runner, world.now + 2 * HOUR); const b = await chart();
    assert.ok(flat(b).length > flat(a).length && b.at > a.at); assert.deepEqual(flat(b).slice(0, flat(a).length - 1), flat(a).slice(0, -1), 'what was drawn stays');
  });
  it('loses a strategy at the moment it turns private, and says nothing about whose it is', async () => {
    const { world, runner, run, chart, call, store } = lab(), p = await run(quick()), q = await run(quick(0.9), {}, OTHER); await world.run(runner, START + 5 * HOUR);
    const said = JSON.stringify(await chart()); assert.ok(said.includes(p.id) && said.includes(q.id)); for (const secret of [OWNER, OTHER, p.strategy, p.run, '"s_', '"r_', 'usd', 'owner']) assert.ok(!said.includes(secret), secret);
    await call('POST', `strategies/${p.strategy}/private`, { private: true }); const now = JSON.stringify(await chart()); assert.ok(!now.includes(p.id) && !now.includes('Name 1') && now.includes(q.id)); assert.equal((await chart()).total, 1);
    await call('DELETE', `strategies/${q.strategy}`, undefined, OTHER); const none = await chart(); assert.deepEqual([none.lines, none.total, none.benchmark, none.medianPct], [[], 0, null, null]); assert.equal((await store.runs(OWNER)).length, 1);
  });
  it('counts one that was private from the moment it is not', async () => {
    const { world, runner, run, chart, call, store } = lab(), p = await run(quick(), { private: true }); await world.run(runner, START + 8 * HOUR); assert.equal((await chart()).total, 0);
    await call('POST', `strategies/${p.strategy}/private`, { private: false }); const from = world.now, before = (await store.run(OWNER, p.run))!.doc.shown!; assert.notEqual(before.equity, 1_000);
    await world.run(runner, from + 6 * HOUR); const c = await chart(), points = flat(c), e = c.lines[0]!.entry; assert.deepEqual([points[0], c.begins, points.at(-1)![1]], [[from, 0], from, e.returnPct]);
    const kept = (await store.equity(p.run)).filter((x) => x.at > from); assert.ok(kept.length > 20); for (const x of kept) { const at = points.find((y) => y[0] === x.at); if (at && x.at < world.now) assert.ok(Math.abs(at[1] - (x.usd / before.equity - 1) * 100) < 1e-3); }
  });
  it('leaves a hole where nobody looked', async () => {
    const { world, store, runner, run, chart } = lab(); await run(quick()); await world.run(runner, START + 5 * HOUR + MINUTE); await runner.close(); const from = world.now; world.now += 3 * HOUR;
    const next = createRunner(world.options(store)); await world.run(next, world.now + 2 * HOUR);
    const { parts } = (await chart()).lines[0]!; assert.ok(parts.length >= 2); const holes = parts.slice(1).map((x, i) => [parts[i]!.at(-1)![0], x[0]![0]] as const); assert.ok(holes.some(([a, b]) => a <= from && b >= from + 3 * HOUR - MINUTE)); assert.ok(!parts.flat().some((x) => x[0] > from + MINUTE && x[0] < from + 3 * HOUR - MINUTE)); await next.close();
  });
  it('is not taken for an entry, shut with the list, and refuses what it does not know', async () => {
    const { call } = lab(); assert.equal((await call('GET', 'community/chart', undefined, null)).status, 200); for (const r of ['1h', 'x', '1d,7d']) assert.equal((await call('GET', `community/chart?range=${r}`, undefined, null)).status, 400);
    assert.equal((await lab({ publishing: false }).call('GET', 'community/chart', undefined, null)).error?.code, 'off');
  });
  it('holds BTC against them from where the first line begins', async () => {
    const { world, runner, run, chart } = lab(); await run(quick()); await world.run(runner, START + 5 * HOUR); const { benchmark: b, begins, at } = await chart(); assert.ok(b);
    const base = world.priceAt('BTC', begins); assert.deepEqual([b.parts[0]![0], b.parts.length], [[begins, 0], 1]); assert.ok(Math.abs(b.returnPct - (world.priceAt('BTC', at) / base - 1) * 100) < 1e-3); assert.equal(b.parts.at(-1)!.at(-1)![1], b.returnPct);
  });
});

describe('what is drawn of a long list', () => {
  const NOW = START + 60 * DAY, entry = (n: number, more: Partial<PublicEntry> = {}): PublicEntry => ({ id: `e_${n}`, returnPct: 20 - n, trades: 1, open: 0, note: null, ...more } as PublicEntry);
  const stand = (n: number, days = 60, more: Partial<PublicEntry> = {}): Standing => ({ entry: entry(n, more), run: { id: `r_${n}`, startedAt: NOW - (days + 1) * DAY }, shown: { at: NOW - days * DAY, equity: 1_000 } } as unknown as Standing);
  const hours = (days: number, usd: (i: number) => number) => ({ events: [], equity: Array.from({ length: days * 24 - 1 }, (_, i) => ({ at: NOW - days * DAY + (i + 1) * HOUR, usd: usd(i), low: 0 })) });
  const none = { prices: [], live: null };
  it('takes the ten that lead and counts them all', () => {
    const all = [...Array.from({ length: 14 }, (_, i) => stand(i + 7)), stand(30, 1, { trades: 0, returnPct: 0 })], p = performanceOf(all, new Map(), none, 'all', NOW);
    assert.deepEqual(p.lines.map((x) => x.entry.id), all.slice(0, MOST_LINES).map((x) => x.entry.id)); assert.deepEqual([p.total, p.traded, p.positive, p.medianPct], [15, 14, 13, 6.5]);
  });
  it('sends points that were there, with the peaks, and no more than a screen can show', () => {
    const w = hours(60, (i) => 1_000 + (i === 777 ? 400 : i === 900 ? -300 : Math.sin(i / 9) * 20)), p = performanceOf([stand(1)], new Map([['r_1', w]]), none, 'all', NOW), points = flat(p), real = new Map(w.equity.map((x) => [x.at, x.usd]));
    assert.ok(points.length <= MOST_POINTS + 4 && points.length > 200 && p.lines[0]!.parts.length <= 2); for (const [at, pct] of points) if (at !== NOW && at !== p.begins) assert.ok(Math.abs(pct - (real.get(at)! / 10 - 100)) < 1e-3);
    assert.deepEqual([Math.max(...points.map((x) => x[1])), Math.min(...points.map((x) => x[1]))], [40, -30]); assert.deepEqual(points.map((x) => x[0]), [...points.map((x) => x[0])].sort((a, b) => a - b));
  });
  it('zooms with a range and moves no value', () => {
    const w = new Map([['r_1', hours(60, (i) => 1_000 + i / 10)]]), all = performanceOf([stand(1)], w, none, 'all', NOW), week = performanceOf([stand(1)], w, none, '7d', NOW), few = flat(week);
    assert.deepEqual([week.from, week.begins, few[0]![0] >= NOW - 7 * DAY, few.length > 150], [NOW - 7 * DAY, all.begins, true, true]); const x = few[10]!; assert.ok(Math.abs(x[1] - ((x[0] - all.begins) / HOUR - 1) / 100) < 1e-3); assert.equal(performanceOf([stand(1, 2)], new Map(), none, '30d', NOW).from, NOW - 2 * DAY);
  });
  it('drops what was written while no price came, and ends where a wait began', () => {
    const w = hours(3, () => 1_010), from = NOW - 40 * HOUR, gap = { ...w, events: [{ kind: 'gap' as const, from, at: NOW - 30 * HOUR }] }, since = NOW - 5 * HOUR;
    const p = performanceOf([stand(1, 3, { note: { kind: 'waiting_prices', since } })], new Map([['r_1', gap]]), none, 'all', NOW), points = flat(p);
    assert.ok(!points.some((x) => x[0] > from + MINUTE && x[0] < NOW - 30 * HOUR)); assert.equal(points.at(-1)![0], since);
  });
  it('cuts after a whole step without a point, not after a late one', () => {
    const at = (m: number): ChartPoint => [m * MINUTE, m]; assert.equal(partsOf([at(0), at(15), at(43), at(60)], () => QUARTER).length, 1); assert.deepEqual(partsOf([at(0), at(15), at(60)], () => QUARTER).map((x) => x.length), [2, 1]); assert.deepEqual(thin([at(1)], 1), [at(1)]);
  });
});
