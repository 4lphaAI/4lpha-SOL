// The service behind Sigma Lab and 4lphaSim (docs/specs/strategy-builder.md sections 8, 10 and 14). It reads public prices,
// answers the web server, and keeps simulations going on virtual USDC. No key, no wallet, no order; it refuses to start
// next to a signer's secrets.
//   npm run lab
// Environment: LAB_PORT (4500), LAB_HOST (127.0.0.1), LAB_TOKEN (needed on any other host), LAB_DATA_DIR (.strategy-data/),
// LAB_RECORD_ENABLED=1 (adds new candles every 15 minutes; off by default, because Phoenix limits requests per address and
// the live workers may share it), LAB_SIM_ENABLED=1 (saved strategies and simulations; off by default, needs the recorder),
// LAB_PUBLISH_ENABLED=1 (the Community list: publish and copy; off by default, needs the simulations),
// LAB_DATABASE_URL (their Postgres, schema `lab`; without it, and only on this machine, they are kept in a file).
import { serve } from '@hono/node-server';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DAY, HOUR, MARKET_SYMBOLS, MARKETS, QUARTER, type CostCurve, type Costs, type MarketSymbol } from '../packages/strategy-engine/index.ts';
import { createLab, type MarketStatus } from '../src/lab/app.ts';
import { createFeed, type Feed } from '../src/lab/feed.ts';
import { NOBODY_QUIET, quietOf, type Quiet } from '../src/lab/live.ts';
import type { Prices } from '../src/lab/performance.ts';
import { createPool } from '../src/lab/pool.ts';
import { check, DATA_DIR, minutes, MONTHS_KEPT, openInterest, readBook, record, stored, update, updateVolume } from '../src/lab/record.ts';
import { BEAT_MS, createRunner, type Runner } from '../src/lab/runner.ts';
import { createSource } from '../src/lab/source.ts';
import { createPostgresLabStore } from '../src/lab/store-postgres.ts';
import { createMemoryStore, type LabStore } from '../src/lab/store.ts';

const { env } = process;
const say = (event: string, detail = '') => console.log(JSON.stringify({ t: new Date().toISOString(), event, ...(detail ? { detail } : {}) }));
const refuse = (why: string): never => { console.error(`lab: ${why}`); process.exit(1); };
const reason = (err: unknown) => (err instanceof Error ? err.message : 'unknown');

const SECRETS = ['PRIVY_APP_SECRET', 'PRIVY_AUTHORIZATION_KEY', 'FEE_PAYER_SECRET', 'PHOENIX_SESSION_KEY', 'PHOENIX_SESSION_KEY_PREVIOUS', 'GATE_OWNER_KEYPAIR', 'GATE_AGENT_KEYPAIR', 'GATE_FEE_PAYER_KEYPAIR', 'SESSION_SECRET', 'DATABASE_URL', 'LLM_API_KEY'];
const found = SECRETS.filter((name) => env[name]);
if (found.length) refuse(`start it without ${found.join(', ')}: this service must not be able to reach a key or a user`);
const host = env.LAB_HOST?.trim() || '127.0.0.1', port = Number(env.LAB_PORT?.trim() || 4_500), token = env.LAB_TOKEN?.trim() || null;
if (!Number.isInteger(port) || port < 1 || port > 65_535) refuse('LAB_PORT is not a port');
const here = ['127.0.0.1', '::1', 'localhost'].includes(host);
if (!here && (token?.length ?? 0) < 32) refuse('LAB_TOKEN of at least 32 characters is needed when LAB_HOST is not this machine');
const dir = env.LAB_DATA_DIR?.trim() ? pathToFileURL(`${resolve(env.LAB_DATA_DIR.trim())}/`) : DATA_DIR;
const recording = env.LAB_RECORD_ENABLED === '1', simulating = env.LAB_SIM_ENABLED === '1', publishing = env.LAB_PUBLISH_ENABLED === '1', database = env.LAB_DATABASE_URL?.trim() || null;
if (simulating && !recording) refuse('LAB_SIM_ENABLED needs LAB_RECORD_ENABLED=1: a simulation lives on candles that keep coming');
if (publishing && !simulating) refuse('LAB_PUBLISH_ENABLED needs LAB_SIM_ENABLED=1: an entry of the Community list is a simulation');
if (simulating && !database && !here) refuse('LAB_DATABASE_URL is needed when LAB_HOST is not this machine: simulations must survive a restart');

const source = createSource();
const known = new Map<MarketSymbol, { status: MarketStatus; cost: CostCurve; paidTo: number; tradedTo: number }>();
let version = 0;
/** What BTC cost at each hour, and at each quarter hour of the last two days, for the chart of 4lphaSim. */
let btc: Prices = [];
async function look(symbol: MarketSymbol): Promise<void> {
  const file = await stored(symbol, dir).catch(() => null), first = file?.coarse[0] ?? file?.fine[0], last = file?.fine.at(-1);
  if (symbol === 'BTC' && file && last) btc = file.fine.flatMap((x) => { const at = x[0] + QUARTER; return at % HOUR === 0 || at > last[0] - 2 * DAY ? [[at, x[4]] as const] : []; });
  if (file && first && last) known.set(symbol, { status: { symbol, from: first[0], to: last[0] + QUARTER }, cost: file.cost, paidTo: file.funding.at(-1)?.[0] ?? 0, tradedTo: (file.volume['15m']?.at(-1)?.[0] ?? 0) + QUARTER });
}
/** When a market was asked for and had nothing new, on Phoenix and on the venue of the volume. */
const noPrices = new Map<MarketSymbol, number>(), noVolume = new Map<MarketSymbol, number>();
const quiet = (): Quiet => { const all = [...known.keys()]; return { prices: quietOf(noPrices, (s) => known.get(s)?.status.to, all), volume: quietOf(noVolume, (s) => known.get(s)?.tradedTo, all.filter((s) => MARKETS[s].kind === 'crypto')) }; };
/** Markets that were found to have stopped, and when their last candle ended, until they have a new one. */
const halts = new Map<MarketSymbol, number>();
const halted = (): ReadonlyMap<MarketSymbol, number> => {
  const before = [...halts.keys()].join();
  for (const s of quiet().prices) halts.set(s, known.get(s)!.status.to);
  for (const [s, to] of halts) if (known.get(s)?.status.to !== to) halts.delete(s);
  if ([...halts.keys()].join() !== before) say('halted', [...halts.keys()].join() || 'none');
  return new Map(halts);
};
const markets = (): MarketStatus[] => MARKET_SYMBOLS.flatMap((s) => { const x = known.get(s); return x ? [x.status] : []; });
const costs = (): Costs => Object.fromEntries([...known].map(([s, x]) => [s, x.cost]));

for (const symbol of MARKET_SYMBOLS) await look(symbol);
/** The chat asks now and then: its threads begin with a question and end after so long without one. */
const CHAT_IDLE_MS = 10 * 60_000;
const pool = createPool({ dir, idleMs: CHAT_IDLE_MS, onThreads: (count) => say('chat_threads', String(count)) });

// Simulations have a thread of their own, so that backtests do not hold them up.
let store: LabStore | null = null, runner: Runner | null = null, feed: Feed | null = null;
const runnerPool = simulating ? createPool({ dir, threads: 1, waiting: 200 }) : null;
if (simulating && runnerPool) {
  store = database ? await createPostgresLabStore(database, (name) => say('store_error', name)) : createMemoryStore(fileURLToPath(new URL('simulations.json', dir)));
  const live: Feed = feed = createFeed({ read: source.read, wanted: () => runner?.busy() ?? false, log: say });
  runner = createRunner({
    store, mark: live.mark, costs, halted, version: () => version, log: say,
    signals: (specs, after, until) => runnerPool.live({ specs, after, until, quiet: quiet() }),
    book: (symbol, want) => readBook(source.read, symbol, want),
    minutes: (symbol, from, to) => minutes(source.read, symbol, from, to),
  });
}
const runs = store && runner && feed ? { store, runner, publishing, prices: () => btc, mark: (symbol: MarketSymbol) => { const m = feed!.mark(symbol); return m && Date.now() - m.at < 5 * 60_000 ? m.price : null; } } : undefined;
const app = createLab({ pool, token, markets, recording, log: say, ...(runs ? { runs } : {}) });
const server = serve({ fetch: app.fetch, hostname: host, port }, () => say('lab_ready', `${host}:${port}, ${known.size} markets, recording ${recording ? 'on' : 'off'}, simulations ${simulating ? (database ? 'in Postgres' : 'in a file') : 'off'}, community ${publishing ? 'on' : 'off'}`));

let stopping = false, timer: NodeJS.Timeout | undefined, checking = false;
const COINS_ONLY = MARKET_SYMBOLS.filter((s) => MARKETS[s].kind === 'crypto');
/** Markets with a file. One that is new to the list has to be downloaded whole first, which takes a minute or more: no close waits for that. */
const recorded = () => MARKET_SYMBOLS.filter((s) => known.has(s));
/** Whether every market has the candle that closed last and the funding that settled last, those that stopped left aside. */
const complete = () => {
  const last = Math.floor(Date.now() / QUARTER) * QUARTER, hour = Math.floor(Date.now() / HOUR) * HOUR;
  const { prices } = quiet();
  return recorded().filter((s) => !prices.includes(s)).every((s) => { const x = known.get(s)!; return x.status.to >= last && x.paidTo >= hour; });
};
/** Threads first: a run that starts after this reads the new files, and the new list then empties the memory. */
const spread = () => { pool.reload(); runnerPool?.reload(); version++; void runner?.beat(); };
/** One step for many markets at once; the source keeps the pace. True when a file changed. */
async function each(symbols: readonly MarketSymbol[], work: (symbol: MarketSymbol) => Promise<boolean>): Promise<boolean> {
  const done = await Promise.all(symbols.map(async (symbol) => {
    if (stopping) return false;
    try { if (!await work(symbol)) return false; await look(symbol); return true; } catch (err) { say('record_failed', `${symbol}: ${reason(err)}`); return false; }
  }));
  return done.includes(true);
}
/** The markets that simulations read first, then the others: with a silent feed all of them take minutes, and no decision waits for a market it does not need. */
async function usedFirst(symbols: readonly MarketSymbol[], work: (symbol: MarketSymbol) => Promise<boolean>): Promise<void> {
  const used = runner?.reads() ?? new Set<MarketSymbol>();
  for (const some of [symbols.filter((s) => used.has(s)), symbols.filter((s) => !used.has(s))]) if (some.length && await each(some, work)) spread();
}
/** What closed since the last visit. `wait`: take what the feed has, ask for nothing yet. */
const catchUp = (s: MarketSymbol, wait = false) => update(s, dir, { read: source.read, wait, empty: () => noPrices.set(s, Date.now()), ...(feed ? { seen: feed } : {}) });
let stopped = JSON.stringify(NOBODY_QUIET);
async function round(wait = false): Promise<void> {
  await usedFirst(recorded(), (s) => catchUp(s, wait));
  // At every close one that stopped is asked again before anybody decides without it.
  const now = JSON.stringify(quiet());
  if (now !== stopped) { stopped = now; spread(); }
}
let filling = false;
/** The history of markets that have no file yet, one after the other. What fails is tried again after the next close. */
async function fill(): Promise<void> {
  if (filling) return;
  filling = true;
  try {
    for (const symbol of MARKET_SYMBOLS) if (!stopping && !known.has(symbol) && await each([symbol], async (s) => { say('market_recorded', await record(s, MONTHS_KEPT, dir, source.read)); return true; })) spread();
  } finally { filling = false; }
}
/** Volume and open interest come from another venue: no candle waits for them, and they have tries of their own. */
async function volumes(begin: number): Promise<void> {
  const interest = begin % HOUR === 0 ? await openInterest(source.read).catch(() => null) : null;
  for (const after of [0, 5_000, 20_000, 60_000, 180_000]) {
    if (after) await new Promise((next) => { setTimeout(next, after).unref(); });
    const coins = COINS_ONLY.filter((s) => known.has(s)), still = quiet().volume, late = coins.filter((s) => !still.includes(s) && known.get(s)!.tradedTo < begin);
    if (stopping || Date.now() >= begin + QUARTER || (!late.length && after)) return;
    await usedFirst(after ? late : coins, (s) => updateVolume(s, dir, source.read, after ? undefined : interest?.get(s), () => noVolume.set(s, Date.now())));
  }
}
/** Costs, and the last hours once more. Market after market, and never in the way of a close. */
async function checks(): Promise<void> {
  if (checking) return;
  checking = true;
  try {
    for (const symbol of recorded()) await each([symbol], (s) => check(s, dir, source.read));
  } finally { checking = false; }
}
/** After each quarter hour: at once for simulations, whose signals wait for it, else a minute later. Late candles are asked for again. */
const TRIES = simulating ? [2_800, 4_500, 8_000, 20_000, 40_000, 90_000, 180_000, 360_000, 600_000] : [60_000];
/** The feed gets this many of them before Phoenix is asked. */
const FOR_THE_FEED = simulating ? 2 : 0;
async function quarter(begin: number): Promise<void> {
  for (const [i, after] of TRIES.entries()) {
    const wait = begin + after - Date.now();
    if (wait > 0) await new Promise((next) => { timer = setTimeout(next, wait); });
    if (stopping || Date.now() >= begin + QUARTER) return;
    if (!complete()) await round(i < FOR_THE_FEED);
    if (i === 0) void volumes(begin);
    if (i >= FOR_THE_FEED && complete()) break;
  }
  void checks();
  void fill();
}
/** Close after close. One that took longer than a quarter hour is followed at once by the one that is due by then. */
function follow(begin: number): void {
  void quarter(begin).catch((err: unknown) => say('record_failed', reason(err))).finally(() => {
    if (stopping) return;
    const next = Math.max(begin + QUARTER, Math.floor(Date.now() / QUARTER) * QUARTER);
    timer = setTimeout(() => follow(next), Math.max(0, next - Date.now()) + 50);
  });
}
// At the start the current close is caught up with like any other, once it is known which markets are in use.
if (recording) void (runner?.beat() ?? Promise.resolve()).finally(() => { if (!stopping) follow(Math.floor(Date.now() / QUARTER) * QUARTER); });
const beats = runner && feed ? [setInterval(() => feed!.check(), 1_000), setInterval(() => void runner!.beat(), BEAT_MS)] : [];

const stop = () => {
  if (stopping) return;
  stopping = true;
  clearTimeout(timer); for (const x of beats) clearInterval(x);
  server.close();
  // The runner first: it finishes what it is writing and gives the lock to the next one.
  void (async () => { await runner?.close(); feed?.close(); await store?.close(); await Promise.all([pool.close(), runnerPool?.close()]); })().finally(() => process.exit(0));
};
process.on('SIGINT', stop); process.on('SIGTERM', stop);
