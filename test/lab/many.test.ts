// Three hundred simulations at once: how much is asked of Phoenix, and how long a look takes.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HOUR, MARKET_SYMBOLS, QUARTER, type MarketSymbol, type Spec } from '../../packages/strategy-engine/index.ts';
import { BURST, createSource, PER_MINUTE, PHOENIX } from '../../src/lab/source.ts';
import type { LabStore, Run } from '../../src/lab/store.ts';
import { c, card } from '../strategy-engine/support.ts';
import { begin, createMemoryStore, createRunner, createWorld, MINUTE } from './world.ts';

const START = Date.UTC(2026, 5, 1, 12), LETTERS = [...'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz123456789', '1A', '2B', '3C'];
/** Sixty owners with five runs each. */
async function fill(store: LabStore, at: number, specOf: (owner: number, k: number) => Spec): Promise<Run[]> {
  const runs: Run[] = [];
  for (let i = 0; i < 60; i++) for (let k = 0; k < 5; k++) runs.push(await begin(store, specOf(i, k), at, LETTERS[i]!.repeat(43).slice(0, 43), `c${k}`));
  return runs;
}
const spec = (symbols: readonly MarketSymbol[], stop: number, more: Partial<Spec> = {}) => card({ symbols, direction: 'both', entry: [[c('candle', {})]], exit: { unit: 'price', stop: { pct: stop } }, sizing: { marginPct: 30, leverage: 2 }, limits: { maxPositions: 3, marketHours: 'always' }, ...more });

describe('three hundred at once', () => {
  it('shares books and signals, gives the same card the same result, and is quick', async () => {
    const symbols: MarketSymbol[] = ['BTC', 'ETH', 'SOL', 'ZEC', 'HYPE', 'NEAR'], world = createWorld(symbols, START, 1, 5), store = createMemoryStore(), runner = createRunner(world.options(store));
    const runs = await fill(store, START, (_, k) => spec(symbols.slice(0, k + 2), 0.5 + k / 10));
    await assert.rejects(begin(store, spec(['BTC'], 1), START, 'z'.repeat(42)), /full/);
    const t = performance.now(), until = START + 2 * QUARTER + MINUTE, looks = (until - START) / 5_000; await world.run(runner, until);
    const each = (performance.now() - t) / looks;
    assert.ok(each < 250, `${Math.round(each)} ms for a look at 300 runs`);
    assert.ok(world.calls.books <= symbols.length * 32, `${world.calls.books} books: one a minute for a market at most`); assert.ok(world.calls.signals <= 3, `${world.calls.signals} batches: five cards, two closes`);
    const docs = new Map((await store.load(runs.map((r) => r.id))).map((r) => [r.id, r.doc]));
    assert.ok([...docs.values()].every((d) => d.bar === START + 2 * QUARTER) && [...docs.values()].some((d) => d.trades > 0));
    assert.equal(docs.get(runs[0]!.id)!.equity, docs.get(runs[295]!.id)!.equity);
    await runner.close();
  });
  it('stays inside the calls Phoenix may see, at the turn of an hour, with every market in play', async () => {
    // Half an hour before the turn, so that positions are open when it comes.
    const half = START + HOUR / 2, world = createWorld(MARKET_SYMBOLS, half, 1, 5), store = createMemoryStore(), sent: number[] = []; let clock = 0, unanswered = 0;
    // Time in the source runs with the test's clock, and ahead of it while something waits for its turn.
    const now = () => (clock = Math.max(clock, world.now));
    const source = createSource({ now, later: (ms, work) => { setImmediate(() => { clock += ms; work(); }); }, fetch: (async () => { sent.push(now()); return Response.json({}); }) as typeof fetch });
    const runner = createRunner(world.options(store, {
      book: async (s, want) => { try { await source.read(`${PHOENIX}/book/${s}`, { want }); } catch (err) { unanswered++; throw err; } const p = world.priceAt(s, world.now); return { bids: [[p, 1e9]], asks: [[p, 1e9]] }; },
    }));
    const runs = await fill(store, half, (i, k) => spec([0, 1, 2].map((j) => MARKET_SYMBOLS[(i * 5 + k + j * 6) % MARKET_SYMBOLS.length]!), 0.3 + ((i * 5 + k) % 50) / 100));
    const recorder = new Set<number>();
    while (world.now < START + HOUR + 4 * MINUTE) {
      const close = Math.floor(world.now / QUARTER) * QUARTER;
      // What the recorder reads after each close: every candle, and on the hour all funding.
      if (world.now - close === 5_000 && !recorder.has(close)) { recorder.add(close); for (let i = 0; i < (close % HOUR ? 1 : 2) * MARKET_SYMBOLS.length; i++) void source.read(`${PHOENIX}/r${i}`, { want: 'candles' }).catch(() => undefined); }
      await world.run(runner, world.now + 5_000);
    }
    const busiest = (keep: (at: number) => boolean) => Math.max(0, ...sent.filter(keep).map((x) => sent.filter((y) => y >= x && y < x + MINUTE).length));
    assert.ok(busiest(() => true) <= BURST, `${busiest(() => true)} calls in a minute`);
    assert.ok(busiest((x) => x % QUARTER >= MINUTE && x % QUARTER < QUARTER - MINUTE) <= PER_MINUTE);
    const docs = await store.load(runs.map((r) => r.id));
    assert.ok(docs.every((r) => r.doc.bar === START + HOUR && r.note === null), 'every run has decided the hour');
    const orders = docs.reduce((n, r) => n + r.doc.trades * 2 + r.doc.state.account.positions.length, 0);
    assert.ok(orders > 400, String(orders)); assert.ok(sent.length < orders / 2, `${sent.length} calls for ${orders} orders, ${unanswered} books not answered`);
    await runner.close();
  });
});
