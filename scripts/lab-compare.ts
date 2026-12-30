// Puts every simulation of the lab's store next to the backtest of the same bars and prints how far they are apart
// (docs/specs/strategy-builder.md section 6). Reads only; needs the lab's own LAB_DATABASE_URL or the file it keeps.
//   npm run lab:compare
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { MARKET_SYMBOLS, marketsOf, type Costs, type Histories } from '../packages/strategy-engine/index.ts';
import { compareRun, spread, type Pair } from '../src/lab/compare.ts';
import { DATA_DIR, stored, toHistory } from '../src/lab/record.ts';
import { createPostgresLabStore } from '../src/lab/store-postgres.ts';
import { createMemoryStore } from '../src/lab/store.ts';

const { env } = process, dir = env.LAB_DATA_DIR?.trim() ? pathToFileURL(`${resolve(env.LAB_DATA_DIR.trim())}/`) : DATA_DIR;
const store = env.LAB_DATABASE_URL ? await createPostgresLabStore(env.LAB_DATABASE_URL) : createMemoryStore(fileURLToPath(new URL('simulations.json', dir)));
const data: { -readonly [K in keyof Histories]: Histories[K] } = {}, costs: { -readonly [K in keyof Costs]: Costs[K] } = {};
for (const s of MARKET_SYMBOLS) { const f = await stored(s, dir); if (f) { data[s] = toHistory(f, false); costs[s] = f.cost; } }

const all: Pair[] = [];
let missing = 0, extra = 0;
for (const run of await store.load((await store.running()).map((r) => r.id))) {
  if (marketsOf(run.spec).some((s) => !data[s])) continue;
  const c = compareRun(run.spec, data, costs, run.startedAt, run.doc.bar, await store.trades(run.id, 100_000), run.doc.state.account.positions);
  all.push(...c.pairs); missing += c.onlyBacktest.length; extra += c.onlySimulation.length;
  console.log(`${run.name.padEnd(16)} ${String(c.pairs.length).padStart(4)} in both, ${c.pairs.filter((p) => p.sameExit).length} closed alike, ${c.onlyBacktest.length} only in the backtest, ${c.onlySimulation.length} only in the simulation`);
}
const entry = spread(all.map((p) => p.entryBps)), exit = spread(all.filter((p) => p.sameExit).map((p) => p.exitBps)), bias = all.reduce((s, p) => s + p.entryBps, 0) / (all.length || 1);
console.log(`${all.length} trades in both (${all.filter((p) => p.sameExit).length} closed alike), ${missing} only in the backtest, ${extra} only in the simulation.`);
console.log(`Entry apart by ${entry.middle.toFixed(1)} bps in the middle, ${entry.p95.toFixed(1)} at the 95th; the simulation pays ${bias.toFixed(1)} bps more on average. Exit, closed alike: ${exit.middle.toFixed(1)} and ${exit.p95.toFixed(1)} bps.`);
await store.close();
