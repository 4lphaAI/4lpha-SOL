// The lab's own Postgres schema, `lab` (docs/specs/strategy-builder.md section 10). It shares nothing with the plane's
// tables. The account that connects needs rights on this schema only.
import pg from 'pg';
import type { SkippedSignal, Spec } from '../../packages/strategy-engine/index.ts';
import { cardKey, ownRules } from './live.ts';
import { anyNickname } from './nicknames.ts';
import { docToStart, foldName, isLive, LIMITS, newId, shownName, StoreRefused, wholeDoc, type Entry, type EquityPoint, type LabStore, type Note, type Origin, type Run, type RunDoc, type RunEvent, type RunTrade, type Strategy, type Version } from './store.ts';

/** The shape since section 19: one run for a strategy, and what is public hangs on the strategy. No database of an earlier shape was ever put to use. */
export const LAB_SCHEMA_SQL = `
CREATE SCHEMA IF NOT EXISTS lab;
CREATE TABLE IF NOT EXISTS lab.strategies (
  id text PRIMARY KEY, owner text NOT NULL, ref text NOT NULL, name text NOT NULL, created_ms bigint NOT NULL, updated_ms bigint NOT NULL,
  origin jsonb, private boolean NOT NULL DEFAULT false, hidden boolean NOT NULL DEFAULT false, entry_id text NOT NULL UNIQUE, UNIQUE (owner, ref)
);
CREATE TABLE IF NOT EXISTS lab.strategy_versions (
  strategy_id text NOT NULL REFERENCES lab.strategies ON DELETE CASCADE, version integer NOT NULL CHECK (version > 0), name text NOT NULL,
  card_key text NOT NULL, spec jsonb NOT NULL, card jsonb, own boolean NOT NULL, created_ms bigint NOT NULL, PRIMARY KEY (strategy_id, version)
);
CREATE TABLE IF NOT EXISTS lab.runs (
  id text PRIMARY KEY, owner text NOT NULL, strategy_id text NOT NULL UNIQUE, version integer NOT NULL,
  status text NOT NULL CHECK (status IN ('running', 'ended')), started_ms bigint NOT NULL, ended_ms bigint, visited_ms bigint NOT NULL,
  rev integer NOT NULL DEFAULT 0, doc jsonb NOT NULL, note jsonb,
  FOREIGN KEY (strategy_id, version) REFERENCES lab.strategy_versions ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS lab.profiles (id text PRIMARY KEY, owner text NOT NULL UNIQUE, nickname text NOT NULL, folded text NOT NULL UNIQUE);
-- One row for the same rules of the same wallet, for ever. mark is a fingerprint of both: after a profile is deleted it is all that tells them again.
CREATE TABLE IF NOT EXISTS lab.copies (entry_id text NOT NULL REFERENCES lab.strategies (entry_id) ON DELETE CASCADE ON UPDATE CASCADE, owner text NOT NULL, PRIMARY KEY (entry_id, owner));
CREATE INDEX IF NOT EXISTS runs_owner ON lab.runs (owner, started_ms DESC);
CREATE INDEX IF NOT EXISTS runs_running ON lab.runs (id) WHERE status = 'running';
CREATE TABLE IF NOT EXISTS lab.run_trades (run_id text NOT NULL REFERENCES lab.runs ON DELETE CASCADE, n integer NOT NULL, trade jsonb NOT NULL, PRIMARY KEY (run_id, n));
CREATE TABLE IF NOT EXISTS lab.run_equity (run_id text NOT NULL REFERENCES lab.runs ON DELETE CASCADE, at_ms bigint NOT NULL, usd double precision NOT NULL, low double precision NOT NULL, PRIMARY KEY (run_id, at_ms));
CREATE TABLE IF NOT EXISTS lab.run_skips (run_id text NOT NULL REFERENCES lab.runs ON DELETE CASCADE, n integer NOT NULL, skip jsonb NOT NULL, PRIMARY KEY (run_id, n));
CREATE TABLE IF NOT EXISTS lab.run_events (run_id text NOT NULL REFERENCES lab.runs ON DELETE CASCADE, n integer NOT NULL, event jsonb NOT NULL, PRIMARY KEY (run_id, n));
`;

interface RunRow { id: string; owner: string; strategy_id: string; version: number; newest: number; name: string; spec: Spec; status: 'running' | 'ended'; started_ms: string; ended_ms: string | null; visited_ms: string; rev: number; doc: RunDoc; note: Note | null; entry_id: string; public: boolean }
const toRun = (r: RunRow): Run => ({
  id: r.id, owner: r.owner, strategy: r.strategy_id, version: r.version, newest: r.newest, name: r.name, spec: r.spec, status: r.status, startedAt: Number(r.started_ms), endedAt: r.ended_ms === null ? null : Number(r.ended_ms),
  visitedAt: Number(r.visited_ms), rev: r.rev, doc: wholeDoc(r.doc, Number(r.started_ms)), note: r.note, entry: r.entry_id, public: r.public,
});
const OPEN = 'NOT s.private AND NOT s.hidden AND v.own', NEWEST = '(SELECT max(x.version) FROM lab.strategy_versions x WHERE x.strategy_id = r.strategy_id)';
const FROM = 'FROM lab.runs r JOIN lab.strategies s ON s.id = r.strategy_id JOIN lab.strategy_versions v ON v.strategy_id = r.strategy_id AND v.version = r.version';
const RUN = `SELECT r.*, s.name, s.entry_id, v.spec, ${OPEN} AS public, ${NEWEST} AS newest ${FROM}`;
type EntryRow = RunRow & { origin: Origin | null; person_id: string; nickname: string; copies: number };
const toEntry = (e: EntryRow): Entry[] => { const run = toRun(e); return run.doc.shown ? [{ id: e.entry_id, name: shownName(e.name), person: { id: e.person_id, nickname: e.nickname }, origin: e.origin, run, shown: run.doc.shown, copies: e.copies }] : []; };
/** Only what everybody may see. */
const ENTRY = `SELECT r.*, s.name, s.entry_id, s.origin, v.spec, true AS public, ${NEWEST} AS newest, u.id AS person_id, u.nickname, (SELECT count(*)::int FROM lab.copies c WHERE c.entry_id = s.entry_id) AS copies
  ${FROM} JOIN lab.profiles u ON u.owner = s.owner WHERE ${OPEN}`;

export async function createPostgresLabStore(url: string, onError: (name: string) => void = () => undefined): Promise<LabStore> {
  // `query_timeout` is the client's own: a connection that died without a word must not hold up every run.
  const pool = new pg.Pool({ connectionString: url, max: 8, connectionTimeoutMillis: 10_000, statement_timeout: 20_000, query_timeout: 25_000 });
  pool.on('error', (err) => onError(err.name));
  await pool.query(LAB_SCHEMA_SQL);

  const inTransaction = async <T>(work: (c: pg.PoolClient) => Promise<T>): Promise<T> => {
    const c = await pool.connect();
    try {
      await c.query('BEGIN');
      const out = await work(c);
      await c.query('COMMIT');
      c.release();
      return out;
    } catch (err) {
      // A connection whose transaction could not be ended is not used again.
      const clean = await c.query('ROLLBACK').then(() => true, () => false);
      c.release(!clean);
      throw err;
    }
  };
  /** One at a time for one owner, or for all starts: counting and adding have to be one step. */
  const alone = (c: pg.PoolClient, what: string) => c.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [`lab:${what}`]);
  type Person = { id: string; nickname: string };
  /** The profile of a wallet, made when there is none. */
  const person = async (c: pg.PoolClient, owner: string): Promise<Person> => {
    for (let i = 0; ; i++) {
      const known = await c.query<Person>('SELECT id, nickname FROM lab.profiles WHERE owner = $1', [owner]);
      if (known.rows[0]) return known.rows[0];
      const name = anyNickname(i);
      await c.query('INSERT INTO lab.profiles (id, owner, nickname, folded) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING', [newId('u'), owner, name, foldName(name)]);
    }
  };
  const entryIn = async (c: pg.PoolClient, id: string): Promise<Entry | null> => { const got = await c.query<EntryRow>(`${ENTRY} AND s.entry_id = $1`, [id]); return got.rows.flatMap(toEntry)[0] ?? null; };
  const rows = async <T>(sql: string, values: unknown[]): Promise<T[]> => (await pool.query(sql, values)).rows as T[];

  return {
    save: ({ owner, ref, strategy, version, name, spec, card, at, private: hide, quiet = false, after = null, from = null }) => inTransaction(async (c) => {
      await alone(c, `owner:${owner}`);
      const key = cardKey(spec), found = await c.query<{ id: string; origin: Origin | null }>(strategy ? 'SELECT id, origin FROM lab.strategies WHERE owner = $1 AND id = $2' : 'SELECT id, origin FROM lab.strategies WHERE owner = $1 AND ref = $2', [owner, strategy ?? ref]);
      let id = found.rows[0]?.id, copied = found.rows[0]?.origin !== undefined && found.rows[0].origin !== null;
      if (!id) {
        const count = await c.query<{ n: number }>('SELECT count(*)::int AS n FROM lab.strategies WHERE owner = $1', [owner]);
        if (count.rows[0]!.n >= LIMITS.strategies) throw new StoreRefused('too_many_strategies');
        id = newId('s');
        // A strategy that was deleted since then begins again as a new one.
        await c.query('INSERT INTO lab.strategies (id, owner, ref, name, created_ms, updated_ms, entry_id, private, origin) VALUES ($1, $2, $3, $4, $5, $5, $6, $7, $8::jsonb)', [id, owner, strategy ? `${ref} ${at}` : ref, name, at, newId('e'), quiet, from ? JSON.stringify(from.origin) : null]);
        copied = from !== null;
        if (from) await c.query('INSERT INTO lab.strategy_versions (strategy_id, version, name, card_key, spec, card, own, created_ms) VALUES ($1, 1, $2, $3, $4::jsonb, NULL, false, $5)', [id, from.spec.name, cardKey(from.spec), JSON.stringify(from.spec), at]);
      }
      if ((await c.query("SELECT 1 FROM lab.runs WHERE strategy_id = $1 AND status = 'ended'", [id])).rows.length) throw new StoreRefused('ended');
      const have = await c.query<{ version: number; same: boolean }>('SELECT version, (version = $4 AND card_key = $2 AND name = $3) AS same FROM lab.strategy_versions WHERE strategy_id = $1 ORDER BY version DESC', [id, key, name, version]);
      const same = have.rows.find((x) => x.same), newest = have.rows[0]?.version ?? 0;
      if (!same && have.rows.length >= LIMITS.versions) throw new StoreRefused('too_many_versions');
      if (after !== null && newest > after && same?.version !== newest) throw new StoreRefused('changed');
      if (hide !== null) await c.query('UPDATE lab.strategies SET private = $2 WHERE id = $1', [id, hide]);
      if (same) return { strategy: id, version: same.version };
      const number = Math.max(version, newest + 1), first = copied ? (await c.query<{ spec: Spec }>('SELECT spec FROM lab.strategy_versions WHERE strategy_id = $1 ORDER BY version LIMIT 1', [id])).rows[0]?.spec ?? null : null;
      await c.query('INSERT INTO lab.strategy_versions (strategy_id, version, name, card_key, spec, card, own, created_ms) VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7, $8)', [id, number, name, key, JSON.stringify(spec), JSON.stringify(card ?? null), ownRules(spec, first), at]);
      await c.query('UPDATE lab.strategies SET name = $2, updated_ms = $3 WHERE id = $1', [id, name, at]);
      return { strategy: id, version: number };
    }),
    async strategies(owner) {
      const list = await rows<{ id: string; name: string; created_ms: string; updated_ms: string; origin: Origin | null; private: boolean; hidden: boolean; entry_id: string; versions: Version[] }>(`
        SELECT s.id, s.name, s.created_ms, s.updated_ms, s.origin, s.private, s.hidden, s.entry_id, jsonb_agg(jsonb_build_object('version', v.version, 'name', v.name, 'spec', v.spec, 'card', v.card, 'own', v.own, 'createdAt', v.created_ms) ORDER BY v.version DESC) AS versions
        FROM lab.strategies s JOIN lab.strategy_versions v ON v.strategy_id = s.id WHERE s.owner = $1 GROUP BY s.id ORDER BY s.updated_ms DESC, s.id`, [owner]);
      return list.map((s): Strategy => ({ id: s.id, name: s.name, createdAt: Number(s.created_ms), updatedAt: Number(s.updated_ms), origin: s.origin, private: s.private, hidden: s.hidden, entry: s.entry_id, versions: s.versions }));
    },
    remove: (owner, id) => inTransaction(async (c) => {
      // Who copied is kept as long as the copy.
      await c.query("DELETE FROM lab.copies c USING lab.strategies s WHERE s.id = $1 AND s.owner = $2 AND c.owner = s.owner AND c.entry_id = s.origin->>'id'", [id, owner]);
      return (await c.query('DELETE FROM lab.strategies WHERE id = $1 AND owner = $2', [id, owner])).rowCount === 1;
    }),
    start: (owner, strategy, at) => inTransaction(async (c) => {
      await alone(c, 'start');
      const one = await c.query<{ version: number; open: boolean }>(`SELECT v.version, ${OPEN} AS open FROM lab.strategies s JOIN lab.strategy_versions v ON v.strategy_id = s.id WHERE s.owner = $1 AND s.id = $2 ORDER BY v.version DESC LIMIT 1`, [owner, strategy]);
      if (!one.rows[0]) throw new StoreRefused('not_found');
      const { version, open } = one.rows[0], known = await c.query<RunRow>(`${RUN} WHERE r.strategy_id = $1`, [strategy]), had = known.rows[0] ? toRun(known.rows[0]) : null;
      if (had?.status === 'running') return { run: had, fresh: false };
      if (had) throw new StoreRefused('ended');
      const count = await c.query<{ mine: number; all: number }>("SELECT count(*) FILTER (WHERE owner = $1)::int AS mine, count(*)::int AS all FROM lab.runs WHERE status = 'running'", [owner]);
      if (count.rows[0]!.mine >= LIMITS.runsPerOwner) throw new StoreRefused('too_many_runs');
      if (count.rows[0]!.all >= LIMITS.runs) throw new StoreRefused('full');
      const id = newId('r');
      await c.query("INSERT INTO lab.runs (id, owner, strategy_id, version, status, started_ms, visited_ms, doc) VALUES ($1, $2, $3, $4, 'running', $5, $5, $6::jsonb)", [id, owner, strategy, version, at, JSON.stringify(docToStart(open, at))]);
      await person(c, owner);
      return { run: toRun((await c.query<RunRow>(`${RUN} WHERE r.id = $1`, [id])).rows[0]!), fresh: true };
    }),
    async runs(owner) { return (await rows<RunRow>(`${RUN} WHERE r.owner = $1 ORDER BY r.started_ms DESC, r.id`, [owner])).map(toRun); },
    async run(owner, id) { const [r] = await rows<RunRow>(`${RUN} WHERE r.owner = $1 AND r.id = $2`, [owner, id]); return r ? toRun(r) : null; },
    async trades(id, most) { return (await rows<{ trade: RunTrade }>('SELECT trade FROM lab.run_trades WHERE run_id = $1 ORDER BY n DESC LIMIT $2', [id, most])).map((x) => x.trade); },
    async equity(id) { return (await rows<{ at_ms: string; usd: number; low: number }>('SELECT at_ms, usd, low FROM lab.run_equity WHERE run_id = $1 ORDER BY at_ms', [id])).map((x): EquityPoint => ({ at: Number(x.at_ms), usd: x.usd, low: x.low })); },
    async trends(ids, most) {
      const out = new Map<string, number[]>(ids.map((id) => [id, []]));
      if (!ids.length) return out;
      const got = await rows<{ run_id: string; usd: number }>(`SELECT run_id, usd FROM (
          SELECT run_id, at_ms, usd, row_number() OVER (PARTITION BY run_id ORDER BY at_ms) - 1 AS i, count(*) OVER (PARTITION BY run_id) AS n FROM lab.run_equity WHERE run_id = ANY($1)
        ) x WHERE i = n - 1 OR i % GREATEST(1, ceil((n - 1)::numeric / ($2::int - 1)))::bigint = 0 ORDER BY run_id, at_ms`, [ids, most]);
      for (const r of got) out.get(r.run_id)!.push(r.usd);
      return out;
    },
    async skips(id, most) { return (await rows<{ skip: SkippedSignal }>('SELECT skip FROM lab.run_skips WHERE run_id = $1 ORDER BY n DESC LIMIT $2', [id, most])).map((x) => x.skip); },
    async events(id, most) { return (await rows<{ event: RunEvent }>('SELECT event FROM lab.run_events WHERE run_id = $1 ORDER BY n DESC LIMIT $2', [id, most])).map((x) => x.event); },
    async visited(owner, at) { await pool.query('UPDATE lab.runs SET visited_ms = $2 WHERE owner = $1', [owner, at]); },

    setPrivate: (owner, id, on) => inTransaction(async (c) => {
      const done = (await c.query('UPDATE lab.strategies SET private = $3 WHERE owner = $1 AND id = $2', [owner, id, on])).rowCount === 1;
      if (done && !on) await person(c, owner);
      return done;
    }),
    async live() { return (await rows<EntryRow>(`${ENTRY} AND r.status = 'running'`, [])).flatMap(toEntry); },
    async entry(id) { return (await rows<EntryRow>(`${ENTRY} AND s.entry_id = $1`, [id])).flatMap(toEntry)[0] ?? null; },
    async entriesOf(id) { return (await rows<EntryRow>(`${ENTRY} AND u.id = $1`, [id])).flatMap(toEntry).sort((a, b) => b.shown.at - a.shown.at); },
    copy: (owner, id, at) => inTransaction(async (c) => {
      await alone(c, `owner:${owner}`);
      // Its creator may be deleting it or the profile at this moment: one of the two waits.
      const from = await c.query<{ owner: string }>('SELECT owner FROM lab.strategies WHERE entry_id = $1 FOR KEY SHARE', [id]);
      const e = await entryIn(c, id), ref = `copy:${id}`;
      if (!e || !isLive(e)) throw new StoreRefused('not_found');
      const had = await c.query<{ id: string; version: number }>('SELECT s.id, max(v.version) AS version FROM lab.strategies s JOIN lab.strategy_versions v ON v.strategy_id = s.id WHERE s.owner = $1 AND s.ref = $2 GROUP BY s.id', [owner, ref]);
      if (had.rows[0]) return { strategy: had.rows[0].id, version: had.rows[0].version, fresh: false };
      const count = await c.query<{ n: number }>('SELECT count(*)::int AS n FROM lab.strategies WHERE owner = $1', [owner]);
      if (count.rows[0]!.n >= LIMITS.strategies) throw new StoreRefused('too_many_strategies');
      const strategy = newId('s'), spec = { ...e.run.spec, name: e.name }, origin: Origin = { id, name: e.name, version: e.run.version };
      await c.query('INSERT INTO lab.strategies (id, owner, ref, name, created_ms, updated_ms, origin, entry_id) VALUES ($1, $2, $3, $4, $5, $5, $6::jsonb, $7)', [strategy, owner, ref, e.name, at, JSON.stringify(origin), newId('e')]);
      // Only the rules, never the card: the card holds what its owner typed in the chat.
      await c.query('INSERT INTO lab.strategy_versions (strategy_id, version, name, card_key, spec, card, own, created_ms) VALUES ($1, 1, $2, $3, $4::jsonb, NULL, false, $5)', [strategy, e.name, cardKey(spec), JSON.stringify(spec), at]);
      if (from.rows[0]!.owner !== owner) await c.query('INSERT INTO lab.copies (entry_id, owner) VALUES ($1, $2) ON CONFLICT DO NOTHING', [id, owner]);
      return { strategy, version: 1, fresh: true };
    }),
    async profile(owner) { return (await rows<Person>('SELECT id, nickname FROM lab.profiles WHERE owner = $1', [owner]))[0] ?? null; },
    async profileOf(id) { return (await rows<Person>('SELECT id, nickname FROM lab.profiles WHERE id = $1', [id]))[0] ?? null; },
    nameProfile: (owner, nickname) => inTransaction(async (c) => {
      await alone(c, 'names');
      const p = await person(c, owner);
      if (nickname === null) return p;
      const folded = foldName(nickname);
      if ((await c.query('SELECT 1 FROM lab.profiles WHERE folded = $1 AND id <> $2', [folded, p.id])).rows.length) throw new StoreRefused('nickname_taken');
      await c.query('UPDATE lab.profiles SET nickname = $2, folded = $3 WHERE id = $1', [p.id, nickname, folded]);
      return { id: p.id, nickname };
    }),
    eraseProfile: (owner) => inTransaction(async (c) => {
      // Starts wait, so that none of them makes a new person in between.
      await alone(c, 'start');
      if ((await c.query('DELETE FROM lab.profiles WHERE owner = $1', [owner])).rowCount !== 1) return false;
      for (const { id, entry_id: old } of (await c.query<{ id: string; entry_id: string }>('SELECT id, entry_id FROM lab.strategies WHERE owner = $1 ORDER BY id FOR UPDATE', [owner])).rows) {
        await c.query('DELETE FROM lab.copies WHERE entry_id = $1', [old]);
        await c.query('UPDATE lab.strategies SET private = true, entry_id = $2 WHERE id = $1', [id, newId('e')]);
      }
      return true;
    }),
    async hide(id, hidden) { return (await pool.query('UPDATE lab.strategies SET hidden = $2 WHERE entry_id = $1', [id, hidden])).rowCount === 1; },
    resetNickname: (id) => inTransaction(async (c) => {
      await alone(c, 'names');
      for (let i = 0; ; i++) {
        const name = anyNickname(i), folded = foldName(name);
        if ((await c.query('SELECT 1 FROM lab.profiles WHERE folded = $1', [folded])).rows.length) continue;
        return (await c.query('UPDATE lab.profiles SET nickname = $2, folded = $3 WHERE id = $1', [id, name, folded])).rowCount === 1 ? name : null;
      }
    }),

    async lock() {
      // A connection of its own, as lockCarry in src/store/postgres.ts: closing it gives the lock back.
      const client = await pool.connect();
      let lost = false, released = false;
      const disconnect = () => { lost = true; };
      client.on('error', disconnect); client.on('end', disconnect);
      const release = () => {
        if (released) return;
        released = true;
        client.removeListener('error', disconnect); client.removeListener('end', disconnect);
        client.release(true);
      };
      try {
        const got = await client.query<{ ok: boolean }>('SELECT pg_try_advisory_lock(hashtextextended($1, 0)) AS ok', ['lab:runner']);
        if (!got.rows[0]?.ok) { release(); return null; }
        return {
          async check() {
            if (lost || released) throw new Error('lab_lock_lost');
            try { await client.query('SELECT 1'); } catch { lost = true; throw new Error('lab_lock_lost'); }
          },
          async release() { release(); },
        };
      } catch (err) { release(); throw err; }
    },
    async running() {
      const list = await rows<{ id: string; rev: number; visited_ms: string; newest: number; public: boolean }>(`SELECT r.id, r.rev, r.visited_ms, ${NEWEST} AS newest, ${OPEN} AS public ${FROM} WHERE r.status = 'running' ORDER BY r.started_ms, r.id`, []);
      return list.map((r) => ({ id: r.id, rev: r.rev, visitedAt: Number(r.visited_ms), newest: r.newest, public: r.public }));
    },
    async load(ids) { return ids.length ? (await rows<RunRow>(`${RUN} WHERE r.id = ANY($1)`, [ids])).map(toRun) : []; },
    async rules(id, version) { return (await rows<{ spec: Spec }>('SELECT spec FROM lab.strategy_versions WHERE strategy_id = $1 AND version = $2', [id, version]))[0]?.spec ?? null; },
    async commit(c) {
      // One statement, so all of it or nothing. A trade number that exists already is an error and undoes the rest.
      const done = await pool.query(`WITH changed AS (
        UPDATE lab.runs SET rev = rev + 1, version = COALESCE($11::integer, version), doc = $3::jsonb, note = $4::jsonb, status = CASE WHEN $5::bigint IS NULL THEN status ELSE 'ended' END, ended_ms = $5
        WHERE id = $1 AND rev = $2 AND status = 'running' RETURNING id
      ), t AS (
        INSERT INTO lab.run_trades (run_id, n, trade) SELECT changed.id, x.n, x.trade FROM changed, jsonb_to_recordset($6::jsonb) AS x(n integer, trade jsonb)
      ), e AS (
        INSERT INTO lab.run_equity (run_id, at_ms, usd, low) SELECT changed.id, x.at, x.usd, x.low FROM changed, jsonb_to_recordset($7::jsonb) AS x(at bigint, usd double precision, low double precision)
        ON CONFLICT (run_id, at_ms) DO UPDATE SET usd = EXCLUDED.usd, low = EXCLUDED.low
      ), s AS (
        INSERT INTO lab.run_skips (run_id, n, skip) SELECT changed.id, x.n, x."row" FROM changed, jsonb_to_recordset($8::jsonb) AS x(n integer, "row" jsonb)
        ON CONFLICT (run_id, n) DO UPDATE SET skip = EXCLUDED.skip
      ), o AS (
        DELETE FROM lab.run_skips USING changed WHERE run_id = changed.id AND n < $9
      ), v AS (
        INSERT INTO lab.run_events (run_id, n, event) SELECT changed.id, x.n, x.event FROM changed, jsonb_to_recordset($10::jsonb) AS x(n integer, event jsonb)
      ) SELECT id FROM changed`, [
        c.id, c.rev, JSON.stringify(c.doc), c.note ? JSON.stringify(c.note) : null, c.ended?.at ?? null,
        JSON.stringify(c.trades), JSON.stringify(c.equity), JSON.stringify(c.skips), c.doc.state.skips - LIMITS.skips, JSON.stringify(c.events), c.version ?? null,
      ]);
      return done.rowCount === 1;
    },
    async close() { await pool.end(); },
  };
}
