// One worker thread: keeps the recorded prices in memory and runs one job at a time. The pool ends the thread when a job
// takes too long, so nothing here has to watch the time.
import { parentPort, workerData } from 'node:worker_threads';
import { MARKET_SYMBOLS, type Costs, type Histories, type History, type MarketSymbol } from '../../packages/strategy-engine/index.ts';
import { activity, habits, live, NoData, type Job, type Loaded } from './jobs.ts';
import type { LiveRead } from './live.ts';
import { stored, toHistory } from './record.ts';
import type { Activity, Habits } from '../../packages/strategy-engine/index.ts';

export type Ask = { readonly id: number; readonly job: Job | { readonly kind: 'load' } };
export type Answer = { readonly id: number } & (
  | { readonly ok: true; readonly result: Activity | Habits | readonly (LiveRead | null)[] | null }
  | { readonly ok: false; readonly error: 'no_data' | 'failed'; readonly symbols?: readonly MarketSymbol[]; readonly detail: string });

const dir = new URL((workerData as { dir: string }).dir);
const kept = new Map<MarketSymbol, { savedAt: number; history: History; cost: Costs[MarketSymbol] }>();

async function load(): Promise<void> {
  for (const symbol of MARKET_SYMBOLS) {
    // A file that cannot be read costs one market, not all of them.
    const file = await stored(symbol, dir).catch(() => null);
    if (!file || kept.get(symbol)?.savedAt === file.savedAt) continue;
    // Prices that Phoenix took from Binance are left out (docs/specs/strategy-builder.md section 5.1).
    kept.set(symbol, { savedAt: file.savedAt, history: toHistory(file, false), cost: file.cost });
  }
}
function loaded(): Loaded {
  const data: Partial<Record<MarketSymbol, History>> = {}, costs: Partial<Record<MarketSymbol, Costs[MarketSymbol]>> = {};
  for (const [symbol, x] of kept) { data[symbol] = x.history; if (x.cost) costs[symbol] = x.cost; }
  return { data: data as Histories, costs: costs as Costs };
}

parentPort!.on('message', (ask: Ask) => {
  const { id, job } = ask;
  const answer = (x: Answer) => parentPort!.postMessage(x);
  const failed = (err: unknown) => answer(err instanceof NoData
    ? { id, ok: false, error: 'no_data', symbols: err.symbols, detail: err.message }
    : { id, ok: false, error: 'failed', detail: err instanceof Error ? err.message : 'unknown' });
  if (job.kind === 'load') { load().then(() => answer({ id, ok: true, result: null }), failed); return; }
  try {
    answer({ id, ok: true, result: job.kind === 'activity' ? activity(job.spec, loaded()) : job.kind === 'habits' ? habits(job.trades, job.until, loaded()) : live(job.specs, job.after, job.until, loaded(), job.quiet) });
  } catch (err) { failed(err); }
});
