// Saved strategies and simulations over HTTP. The web server is the only caller and says whose request it is; an owner is
// never taken from a browser, and what belongs to somebody else does not exist (404).
import { type Context, type Hono } from 'hono';
import { cardSentence, parseSpec, ruleChanges, type MarketSymbol, type Place, type SavedStrategies, type Spec } from '../../packages/strategy-engine/index.ts';
import type { Fail } from './app.ts';
import { originsOf, sinceShown } from './community.ts';
import { missingIn } from './live.ts';
import type { Prices } from './performance.ts';
import type { Runner } from './runner.ts';
import { LIMITS, StoreRefused, type LabStore, type Origin, type Run, type Strategy } from './store.ts';
import { MOST_ROWS, summaryOf, viewOf } from './view.ts';

export interface RunsOptions {
  readonly store: LabStore;
  readonly runner: Runner;
  readonly mark: (symbol: MarketSymbol) => number | null;
  /** Recorded prices of BTC, for the chart on top of the Community list. */
  readonly prices?: () => Prices;
  readonly now?: () => number;
  /** The Community list is open. The switch and the nickname work without it. */
  readonly publishing?: boolean;
}
export const OWNER_HEADER = 'x-lab-owner';
export const OWNER = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/, ID = /^[srue]_[0-9a-f-]{36}$/;
const REF = /^[A-Za-z0-9:_-]{1,120}$/;
const MOST_CARD = 64 * 1024, VISIT_MS = 3_600_000;
/** Text that Postgres cannot keep: a NUL, or half of a character. */
const UNKEPT = /\\u0000|\\ud[89a-f][0-9a-f]{2}/i;

/** What a card was copied from, as the web server kept it when the copy was opened. */
function readOrigin(x: unknown): { origin: Origin; spec: Spec } | null {
  const { id, name, version, spec } = (typeof x === 'object' && x !== null ? x : {}) as Record<string, unknown>, parsed = parseSpec(spec);
  return parsed.ok && typeof id === 'string' && ID.test(id) && typeof name === 'string' && name.length <= 200 && typeof version === 'number' ? { origin: { id, name, version }, spec: parsed.spec } : null;
}

export function addRuns(app: Hono, { store, runner, mark, now = Date.now, publishing = false }: RunsOptions, fail: Fail, recorded: () => readonly MarketSymbol[], body: (c: Context) => Promise<Record<string, unknown> | null>, changed: () => void): void {
  const visits = new Map<string, number>();
  const ownerOf = (c: Context): string | null => { const x = c.req.header(OWNER_HEADER) ?? ''; return OWNER.test(x) ? x : null; };
  const idOf = (c: Context): string | null => { const x = c.req.param('id') ?? ''; return ID.test(x) ? x : null; };
  /** Whose work is looked at keeps running (section 8.3). */
  const visit = async (owner: string) => {
    const t = now();
    if (t - (visits.get(owner) ?? 0) < VISIT_MS) return;
    if (visits.size > 5_000) visits.clear();
    visits.set(owner, t);
    await store.visited(owner, t);
  };
  const missingOf = (spec: Spec) => { const have = recorded(); return missingIn(spec, (s) => have.includes(s)); };
  const placeOf = (s: Strategy): Place => (s.hidden ? 'hidden' : s.private ? 'private' : s.versions[0]!.own ? 'public' : 'same');
  /** Its page in Community, once there is one. */
  const entryOf = (s: Strategy, last: Run | undefined) => {
    const run = last && runner.latest(last), shown = run?.doc.shown;
    return publishing && run?.public && shown ? { id: s.entry, since: shown.at, returnPct: sinceShown({ run, shown }, mark, now()).returnPct } : null;
  };
  const summary = (run: Run) => summaryOf(runner.latest(run), mark, now());
  const guarded = async (c: Context, work: (owner: string) => Promise<Response>): Promise<Response> => {
    const owner = ownerOf(c);
    if (!owner) return fail(c, 'unauthorized');
    try { return await work(owner); } catch (err) { if (err instanceof StoreRefused) return fail(c, err.reason); throw err; }
  };

  app.get('/v1/lab/strategies', (c) => guarded(c, async (owner) => {
    const [strategies, runs] = await Promise.all([store.strategies(owner), store.runs(owner)]), runOf = new Map(runs.map((r) => [r.strategy, r]));
    await visit(owner);
    // Whether what was copied is still there to look at.
    const origins = await originsOf(store, strategies.map((s) => s.origin));
    const data: SavedStrategies = {
      strategies: strategies.map((s) => {
        const run = runOf.get(s.id);
        return {
          id: s.id, name: s.name, createdAt: s.createdAt, updatedAt: s.updatedAt, private: s.private, place: placeOf(s), entry: entryOf(s, run), run: run ? summary(run) : null,
          versions: s.versions.map((v, i) => ({ version: v.version, name: v.name, createdAt: v.createdAt, text: cardSentence(v.spec), changes: s.versions[i + 1] ? ruleChanges(s.versions[i + 1]!.spec, v.spec) : null })),
          from: s.origin ? { id: s.origin.id, name: s.origin.name, state: origins.get(s.origin.id) ?? 'gone' } : null,
        };
      }),
      running: runs.filter((r) => r.status === 'running').length, most: LIMITS.runsPerOwner, community: { on: publishing },
    };
    return c.json({ data });
  }));
  app.get('/v1/lab/strategies/:id', (c) => guarded(c, async (owner) => {
    const id = idOf(c), found = id && (await store.strategies(owner)).find((s) => s.id === id);
    return found ? c.json({ data: found }) : fail(c, 'not_found');
  }));
  app.post('/v1/lab/strategies', (c) => guarded(c, async (owner) => {
    const x = await body(c), parsed = parseSpec(x?.spec), { ref, strategy = null, version, card = null, private: hide = null, after = null, from = null } = x ?? {}, origin = readOrigin(from);
    if (!parsed.ok) return fail(c, 'validation_failed', { problems: parsed.problems });
    if (typeof ref !== 'string' || !REF.test(ref) || !(strategy === null || (typeof strategy === 'string' && ID.test(strategy))) || typeof version !== 'number' || !Number.isInteger(version) || version < 1 || version > 1_000_000 || !(hide === null || typeof hide === 'boolean') || !(after === null || (typeof after === 'number' && Number.isInteger(after))) || (from !== null && !origin) || JSON.stringify(card).length > MOST_CARD || UNKEPT.test(JSON.stringify([card, parsed.spec.name]))) return fail(c, 'validation_failed');
    const { spec } = parsed, missing = missingOf(spec);
    if (missing.length) return fail(c, 'no_data', { symbols: missing });
    const saved = await store.save({ owner, ref, strategy, version, name: spec.name, spec, card, private: hide, quiet: !publishing, after, from: origin, at: now() });
    // A simulation that runs goes over to the new rules at this look, when nothing is in its way.
    await runner.beat(); changed();
    return c.json({ data: saved });
  }));
  app.delete('/v1/lab/strategies/:id', (c) => guarded(c, async (owner) => {
    const id = idOf(c);
    if (!id || !await store.remove(owner, id)) return fail(c, 'not_found');
    changed();
    void runner.beat();
    return c.json({ data: { removed: true } });
  }));
  app.post('/v1/lab/runs', (c) => guarded(c, async (owner) => {
    const { strategy } = await body(c) ?? {};
    if (typeof strategy !== 'string' || !ID.test(strategy)) return fail(c, 'validation_failed');
    const spec = (await store.strategies(owner)).find((s) => s.id === strategy)?.versions[0]?.spec;
    if (!spec) return fail(c, 'not_found');
    const missing = missingOf(spec);
    if (missing.length) return fail(c, 'no_data', { symbols: missing });
    const { run, fresh } = await store.start(owner, strategy, now());
    changed();
    void runner.beat();
    return c.json({ data: summary(run), meta: { fresh } });
  }));
  app.get('/v1/lab/runs/:id', (c) => guarded(c, async (owner) => {
    const id = idOf(c), run = id ? await store.run(owner, id) : null;
    if (!run) return fail(c, 'not_found');
    const [trades, equity, skips, events] = await Promise.all([store.trades(run.id, MOST_ROWS.trades), store.equity(run.id), store.skips(run.id, MOST_ROWS.skips), store.events(run.id, MOST_ROWS.events)]);
    await visit(owner);
    return c.json({ data: viewOf(runner.latest(run), mark, now(), { trades, equity, skips, events }) });
  }));
}
