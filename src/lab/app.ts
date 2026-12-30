// HTTP face of the lab (docs/specs/strategy-builder.md section 10.1): saved strategies, their simulations and the Community list. It holds no key, knows no
// user and places no order; the web server is its only caller. Limits per person live there.
import { createHash, timingSafeEqual } from 'node:crypto';
import { Hono, type Context } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { parseSpec, type Activity, type Habits, type HabitTrade, type MarketSymbol, type Problem } from '../../packages/strategy-engine/index.ts';
import { cardKey } from './live.ts';
import { PoolFailure, type Pool } from './pool.ts';
import { addCommunity } from './community-http.ts';
import { addRuns, type RunsOptions } from './runs-http.ts';
import type { StoreRefusal } from './store.ts';

export interface MarketStatus { readonly symbol: MarketSymbol; readonly from: number; readonly to: number }
export interface LabOptions {
  readonly pool: Pool;
  /** Required on every route but /health when set. */
  readonly token: string | null;
  /** What is recorded now. A change of it empties the memory of earlier runs. */
  readonly markets: () => readonly MarketStatus[];
  readonly recording: boolean;
  /** Saved strategies and simulations. Without it their routes say that they are off. */
  readonly runs?: RunsOptions;
  readonly log?: (event: string, detail: string) => void;
}
type Failure = 'validation_failed' | 'unauthorized' | 'not_found' | 'busy' | 'too_slow' | 'no_data' | 'internal' | 'off' | StoreRefusal;
const STATUS = { validation_failed: 400, unauthorized: 401, not_found: 404, busy: 503, too_slow: 422, no_data: 422, internal: 500, off: 503, too_many_strategies: 409, too_many_versions: 409, too_many_runs: 409, full: 503, ended: 409, changed: 409, nickname_taken: 409 } as const;
const MESSAGE: Record<Failure, string> = {
  validation_failed: 'The card cannot run.', unauthorized: 'Not allowed.', not_found: 'Not found.', busy: 'Too many requests are waiting. Try again in a moment.',
  too_slow: 'This card takes too long. Use fewer markets or a longer timeframe.', no_data: 'There are no recorded prices for this market yet.', internal: 'Something went wrong on our side.',
  off: 'Simulations are turned off.', too_many_strategies: 'Too many saved strategies.', too_many_versions: 'Too many versions of this strategy.', too_many_runs: 'Too many simulations are running for this wallet.', full: 'All places for simulations are taken.',
  ended: 'This simulation has ended.', changed: 'This strategy has newer rules.', nickname_taken: 'This nickname is taken.',
};
const REMEMBERED = 400;
/** Closed positions of one wallet, the latest ones (section 16.3). */
export const MOST_TRADES = 300;

/** Rows for the habit check. Anything else in them, such as whose they are, is left behind here. */
export function readTrades(x: unknown): HabitTrade[] | null {
  if (!Array.isArray(x) || !x.length || x.length > MOST_TRADES) return null;
  const out: HabitTrade[] = [];
  for (const y of x as unknown[]) {
    if (typeof y !== 'object' || y === null) return null;
    const { symbol, long, open, close, net, cost, flipped, turned } = y as Record<string, unknown>, number = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n), flag = (b: unknown): b is boolean => typeof b === 'boolean';
    if (typeof symbol !== 'string' || !/^[A-Za-z0-9]{1,16}$/.test(symbol) || !number(open) || !number(close) || !number(net) || !number(cost) || !flag(long) || !flag(flipped) || !flag(turned) || open <= 0 || close < open) return null;
    out.push({ symbol, long, open, close, net, cost, flipped, turned });
  }
  return out;
}

export { cardKey };

export type Fail = (c: Context, code: Failure, more?: { problems?: readonly Problem[]; symbols?: readonly MarketSymbol[] }) => Response;

export function createLab(options: LabOptions): Hono {
  const { pool, token, markets, recording, runs, log = () => undefined } = options;
  const app = new Hono();
  const fail: Fail = (c, code, more = {}) =>
    c.json({ data: null, error: { code, message: MESSAGE[code], ...more } }, STATUS[code]);

  // Results of earlier runs on the same prices. A run that is going on is shared, a failed one is forgotten.
  const memory = new Map<string, Promise<unknown>>();
  let priced = '';
  const remember = async <T>(what: string, run: () => Promise<T>): Promise<{ result: T; cached: boolean }> => {
    const now = markets().map((m) => `${m.symbol}${m.to}`).join();
    if (now !== priced) { memory.clear(); priced = now; }
    const key = createHash('sha256').update(what).digest('base64');
    const known = memory.get(key) as Promise<T> | undefined;
    if (known) {
      memory.delete(key); memory.set(key, known);
      return { result: await known, cached: true };
    }
    const fresh = run();
    memory.set(key, fresh);
    fresh.catch(() => { if (memory.get(key) === fresh) memory.delete(key); });
    if (memory.size > REMEMBERED) memory.delete(memory.keys().next().value!);
    return { result: await fresh, cached: false };
  };
  const answer = async <T>(c: Context, what: string, run: () => Promise<T>, shape: (x: T) => unknown = (x) => x) => {
    try {
      const { result, cached } = await remember(what, run);
      return c.json({ data: shape(result), meta: { cached } });
    } catch (err) {
      const reason = err instanceof PoolFailure ? err.reason : 'failed';
      if (reason === 'failed') log('run_failed', err instanceof Error ? err.message : 'unknown');
      return fail(c, reason === 'failed' ? 'internal' : reason === 'closed' ? 'busy' : reason, err instanceof PoolFailure && err.symbols.length ? { symbols: err.symbols } : {});
    }
  };
  const body = async (c: Context): Promise<Record<string, unknown> | null> => {
    const x: unknown = await c.req.json().catch(() => null);
    return typeof x === 'object' && x !== null && !Array.isArray(x) ? (x as Record<string, unknown>) : null;
  };

  app.get('/health', (c) => c.json({ data: { ok: true } }));
  app.use('/v1/*', async (c, next) => {
    if (token !== null) {
      const digest = (x: string) => createHash('sha256').update(x).digest();
      const given = /^Bearer (.+)$/.exec(c.req.header('authorization') ?? '')?.[1] ?? '';
      if (!timingSafeEqual(digest(given), digest(token))) return fail(c, 'unauthorized');
    }
    // A page in a browser cannot send this type to another origin without asking first.
    if (c.req.method === 'POST' && !/^application\/json\b/.test(c.req.header('content-type') ?? '')) return fail(c, 'validation_failed');
    return next();
  });
  app.use('/v1/*', bodyLimit({ maxSize: 128 * 1024, onError: (c) => fail(c, 'validation_failed') }));

  app.get('/v1/lab/status', (c) => c.json({ data: { recording, simulating: runs !== undefined, publishing: runs?.publishing === true, ...(runs ? { runner: runs.runner.status() } : {}), markets: markets() } }));
  app.post('/v1/lab/activity', async (c) => {
    const parsed = parseSpec((await body(c))?.spec);
    if (!parsed.ok) return fail(c, 'validation_failed', { problems: parsed.problems });
    const { spec } = parsed;
    return answer<Activity>(c, `activity ${cardKey(spec)}`, () => pool.activity({ spec }));
  });
  app.post('/v1/lab/habits', async (c) => {
    const given = await body(c), list = readTrades(given?.trades), until = given?.until;
    if (!list || typeof until !== 'number' || !Number.isFinite(until)) return fail(c, 'validation_failed');
    return answer<Habits>(c, `habits ${until} ${JSON.stringify(list)}`, () => pool.habits({ trades: list, until }));
  });
  if (runs) {
    let forget = () => {};
    addRuns(app, runs, fail, () => markets().map((m) => m.symbol), body, () => forget());
    ({ forget } = addCommunity(app, runs, fail, body));
  } else for (const path of ['strategies', 'strategies/:id', 'strategies/:id/private', 'runs', 'runs/:id', 'community', 'community/:id', 'community/:id/copy', 'creators/:id', 'profile'].map((x) => `/v1/lab/${x}`)) app.all(path, (c) => fail(c, 'off'));
  app.notFound((c) => fail(c, 'not_found'));
  app.onError((err, c) => { log('request_failed', err.message); return fail(c, 'internal'); });
  return app;
}
