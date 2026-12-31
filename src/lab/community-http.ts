// The Community list over HTTP (docs/specs/strategy-builder.md sections 9 and 19.2): reading it needs nobody, the switch,
// copying and the nickname need the owner that the web server names.
import { type Context, type Hono } from 'hono';
import { isChartRange, isMarket, isSimSort, publicName, type MarketSymbol, type PublicEntry, type PublicProfile, type SimSort } from '../../packages/strategy-engine/index.ts';
import type { Fail } from './app.ts';
import { entryView, lineOf, originsOf, pageOf, rank, type Standing } from './community.ts';
import { chosen, performanceOf, type Written } from './performance.ts';
import { ID, OWNER, OWNER_HEADER, type RunsOptions } from './runs-http.ts';
import { isLive, StoreRefused } from './store.ts';
import { MOST_ROWS } from './view.ts';

/** One list for everybody, worked out this often. */
const LIST_MS = 5_000, MOST_TRADES = 100;
/** What was written about a line of the chart is read again this often: a point is added each quarter hour at most. */
const WRITTEN_MS = 60_000, CHART_EVENTS = 500;

export function addCommunity(app: Hono, { store, runner, mark, prices = () => [], now = Date.now, publishing = false }: RunsOptions, fail: Fail, body: (c: Context) => Promise<Record<string, unknown> | null>): { /** What it shows is worked out again. */ readonly forget: () => void } {
  let list: { readonly at: number; readonly got: Promise<readonly Standing[]> } | null = null;
  const standing = () => {
    if (!list || now() - list.at >= LIST_MS) {
      const at = now(), mine = { at, got: rank(store, runner, mark, at) };
      list = mine;
      mine.got.catch(() => { if (list === mine) list = null; });
    }
    return list;
  };
  const ranked = async (): Promise<readonly PublicEntry[]> => (await standing().got).map((x) => x.entry);
  const written = new Map<string, { readonly at: number; readonly got: Promise<Written> }>();
  const writtenOf = (id: string): Promise<Written> => {
    const known = written.get(id);
    if (known && now() - known.at < WRITTEN_MS) return known.got;
    const mine = { at: now(), got: Promise.all([store.equity(id), store.events(id, CHART_EVENTS)]).then(([equity, events]) => ({ equity, events })) };
    written.set(id, mine);
    mine.got.catch(() => { if (written.get(id) === mine) written.delete(id); });
    return mine.got;
  };
  const idOf = (c: Context, kind: 'e' | 'u' | 's'): string | null => { const x = c.req.param('id') ?? ''; return x.startsWith(`${kind}_`) && ID.test(x) ? x : null; };
  /** `always`: also with the list closed, so that what is public can be taken back. */
  const owned = async (c: Context, work: (owner: string) => Promise<Response>, always = false): Promise<Response> => {
    const owner = c.req.header(OWNER_HEADER) ?? '';
    if (!OWNER.test(owner)) return fail(c, 'unauthorized');
    if (!publishing && !always) return fail(c, 'off');
    try { return await work(owner); } catch (err) {
      if (err instanceof StoreRefused) return fail(c, err.reason);
      throw err;
    } finally { list = null; }
  };
  const open = (work: (c: Context) => Promise<Response>) => (c: Context) => (publishing ? work(c) : fail(c, 'off'));

  app.get('/v1/lab/community', open(async (c) => {
    const page = Number(c.req.query('page') ?? 1), market = c.req.query('market') || null, by = c.req.query('sort') || null, dir = c.req.query('dir') || 'down';
    if (!Number.isInteger(page) || page < 1 || page > 1_000 || (market !== null && !isMarket(market)) || (by !== null && !isSimSort(by)) || !['up', 'down'].includes(dir)) return fail(c, 'validation_failed');
    return c.json({ data: pageOf(await ranked(), page, market as MarketSymbol | null, by === null ? null : { by: by as SimSort, up: dir === 'up' }) });
  }));
  // Before the route of one entry, which would take its name for an id. Who is in it is asked of the list every time, so that
  // a strategy that turned private is gone from here at the same moment.
  app.get('/v1/lab/community/chart', open(async (c) => {
    const range = c.req.query('range') || 'all';
    if (!isChartRange(range)) return fail(c, 'validation_failed');
    const { got, at } = standing(), all = await got, ids = chosen(all).map((x) => x.run.id), rows = await Promise.all(ids.map(writtenOf));
    for (const id of written.keys()) if (!ids.includes(id)) written.delete(id);
    return c.json({ data: performanceOf(all, new Map(ids.map((id, i) => [id, rows[i]!])), { prices: prices(), live: mark('BTC') }, range, at) });
  }));
  app.get('/v1/lab/community/:id', open(async (c) => {
    const id = idOf(c, 'e'), e = id ? await store.entry(id) : null;
    if (!e) return fail(c, 'not_found');
    const by = { id: e.person.id, nickname: e.person.nickname };
    if (!isLive(e)) return c.json({ data: { live: null, ended: lineOf(e), by } });
    const [trades, equity, skips, events, origins] = await Promise.all([store.trades(e.run.id, MOST_TRADES), store.equity(e.run.id), store.skips(e.run.id, MOST_ROWS.skips), store.events(e.run.id, MOST_ROWS.events), originsOf(store, [e.origin])]);
    return c.json({ data: { live: entryView(e, runner, mark, now(), { trades, equity, skips, events }, origins), ended: null, by } });
  }));
  app.get('/v1/lab/creators/:id', open(async (c) => {
    const id = idOf(c, 'u'), person = id ? await store.profileOf(id) : null;
    if (!person) return fail(c, 'not_found');
    const [entries, all] = await Promise.all([store.entriesOf(person.id), ranked()]), data: PublicProfile = { id: person.id, nickname: person.nickname, live: all.filter((x) => x.by.id === person.id), ended: entries.flatMap((e) => lineOf(e) ?? []) };
    return c.json({ data });
  }));

  app.post('/v1/lab/strategies/:id/private', (c) => owned(c, async (owner) => {
    const id = idOf(c, 's'), on = (await body(c))?.private;
    if (typeof on !== 'boolean') return fail(c, 'validation_failed');
    if (!id || !await store.setPrivate(owner, id, on)) return fail(c, 'not_found');
    // From this look on others see the account, if they never did before.
    if (!on) await runner.beat();
    return c.json({ data: { private: on } });
  }, true));
  app.post('/v1/lab/community/:id/copy', (c) => owned(c, async (owner) => {
    const id = idOf(c, 'e');
    if (!id) return fail(c, 'not_found');
    const { strategy, version, fresh } = await store.copy(owner, id, now());
    return c.json({ data: { strategy, version }, meta: { fresh } });
  }));
  app.get('/v1/lab/profile', (c) => owned(c, async (owner) => c.json({ data: await store.nameProfile(owner, null) }), true));
  app.post('/v1/lab/profile', (c) => owned(c, async (owner) => {
    const person = publicName((await body(c))?.nickname);
    return person.ok ? c.json({ data: await store.nameProfile(owner, person.name) }) : fail(c, 'validation_failed');
  }, true));
  app.delete('/v1/lab/profile', (c) => owned(c, async (owner) => {
    return await store.eraseProfile(owner) ? c.json({ data: { removed: true } }) : fail(c, 'not_found');
  }, true));
  return { forget: () => { list = null; } };
}
