// What the lab keeps about people's strategies and simulations (docs/specs/strategy-builder.md sections 8 and 10):
// strategies with versions that never change, runs, and what happened in them. Every read and write names the owner.
// Web requests add rows and ask for a stop; the state of a run is written by the runner alone, one revision at a time.
import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { COINS, FIRST_COINS, foldName, gainAt, newRun, publicName, sameCoins, scansAmong, START_EQUITY, suggestName, type Ended, type MarketSymbol, type OlderRules, type Position, type RunState, type SimEvent, type SimNote, type SkippedSignal, type Spec, type Trade } from '../../packages/strategy-engine/index.ts';
import { cardKey, ownRules } from './live.ts';
import { anyNickname } from './nicknames.ts';

/** Proposed limits, section 8.3 (10 a wallet and 300 in all are ruled). */
export const LIMITS = { runsPerOwner: 10, runs: 300, strategies: 50, versions: 100, skips: 500, unvisitedMs: 60 * 86_400_000 } as const;

export interface Version {
  readonly version: number;
  readonly name: string;
  readonly spec: Spec;
  /** The card as the chat had it, so that it can go on from there. The lab only keeps it. */
  readonly card: unknown;
  readonly createdAt: number;
  /** Not the rules of a ready strategy, and not those it was copied with: only these are listed (section 19.2). */
  readonly own: boolean;
}
export interface Strategy {
  readonly id: string;
  readonly name: string;
  readonly createdAt: number;
  readonly updatedAt: number;
  /** The public strategy it was copied from. */
  readonly origin: Origin | null;
  /** Its owner keeps it off the list, or an operator does. */
  readonly private: boolean;
  readonly hidden: boolean;
  /** Its id in public. */
  readonly entry: string;
  /** The newest first. */
  readonly versions: readonly Version[];
}
/** The entry a strategy was copied from, as it was called then. */
export interface Origin { readonly id: string; readonly name: string; readonly version: number }
export type Note = SimNote;
/** The account of a run and how far it has been worked out. Plain data. */
export interface RunDoc {
  readonly state: RunState;
  /** The last quarter hour that was decided. */
  bar: number;
  /** The last moment at which the prices of every open position were known. */
  seen: number;
  /** The last bar of the card that was read. */
  checked: number | null;
  /** Rows written so far, and what the closed trades add up to. */
  trades: number;
  events: number;
  won: number;
  costUsd: number;
  fundingUsd: number;
  /** Equity at the last look, and the lowest one since the last point of the chart. */
  equity: number;
  /** Rules from before an edit, as long as a position is open that was opened with them. */
  older: readonly OlderRules[];
  /** When the rules were last changed while the account went on. */
  editedAt: number | null;
  /** The account at the moment others could see it for the first time; what is public counts from here. */
  shown: Shown | null;
  slot: { readonly at: number; low: number };
  /** Markets with an open position and no price any more, and since when. */
  halted: Partial<Record<MarketSymbol, number>>;
}
/**
 * The account when it became public. The counts are those of trades that began before: `held` were open at that moment, with
 * what they had gained by then, and what they come to is added to the counts when they close.
 */
export interface Shown { readonly at: number; readonly equity: number; readonly trades: number; readonly won: number; readonly costUsd: number; readonly fundingUsd: number; readonly liquidations: number; readonly skips: number; readonly held: readonly { readonly symbol: MarketSymbol; readonly openedAt: number; readonly gain: number }[] }
export const heldThen = (shown: Shown, x: { readonly symbol: MarketSymbol; readonly openedAt: number }) => shown.held.find((h) => h.symbol === x.symbol && h.openedAt === x.openedAt);
/** The simulation of a strategy. There is one, and it follows the newest saved rules (section 19.1). */
export interface Run {
  readonly id: string;
  readonly owner: string;
  readonly strategy: string;
  /** The rules it runs by, and the newest ones there are: the runner changes over when it can. */
  readonly version: number;
  readonly newest: number;
  readonly name: string;
  readonly spec: Spec;
  readonly status: 'running' | 'ended';
  readonly startedAt: number;
  readonly endedAt: number | null;
  readonly visitedAt: number;
  readonly rev: number;
  readonly doc: RunDoc;
  readonly note: Note | null;
  readonly entry: string;
  /** Everybody may see it: neither private nor hidden, and with rules of its own. */
  readonly public: boolean;
}
/** `history`: worked out afterwards from recorded prices, because nobody was looking. */
export type RunTrade = Trade & { readonly history?: true };
export type RunEvent = SimEvent;
/** `low`: the lowest equity since the point before. */
export interface EquityPoint { readonly at: number; readonly usd: number; readonly low: number }
/** What the runner writes about one run at once. */
export interface Change {
  readonly id: string;
  /** The revision it was worked out from. */
  readonly rev: number;
  /** The run goes on by the rules of this version. */
  readonly version?: number;
  readonly doc: RunDoc;
  readonly note: Note | null;
  readonly trades: readonly { readonly n: number; readonly trade: RunTrade }[];
  readonly equity: readonly EquityPoint[];
  readonly skips: readonly { readonly n: number; readonly row: SkippedSignal }[];
  readonly events: readonly { readonly n: number; readonly event: RunEvent }[];
  readonly ended: Ended | null;
}
export interface Lock {
  /** Throws when the lock is gone. */
  check(): Promise<void>;
  release(): Promise<void>;
}
export type StoreRefusal = 'not_found' | 'too_many_strategies' | 'too_many_versions' | 'too_many_runs' | 'full' | 'ended' | 'changed' | 'nickname_taken';
export class StoreRefused extends Error {
  override readonly name = 'StoreRefused';
  readonly reason: StoreRefusal;
  constructor(reason: StoreRefusal) { super(reason); this.reason = reason; }
}
export interface SaveInput {
  readonly owner: string;
  /** Where the card lives in the chat: saving it again adds to the same strategy. */
  readonly ref: string;
  readonly strategy: string | null;
  readonly version: number;
  readonly name: string;
  readonly spec: Spec;
  readonly card: unknown;
  /** Null leaves it as it is, and a new one as `quiet` says. */
  readonly private: boolean | null;
  /** Nobody could tell its owner that it would be public, so a new one is not. */
  readonly quiet?: boolean;
  /** The newest version that whoever saves knows of. With a newer one there the save is refused. */
  readonly after?: number | null;
  /** The card is a copy, so a new strategy begins as one: with the rules of the original as its first version. */
  readonly from?: { readonly origin: Origin; readonly spec: Spec } | null;
  readonly at: number;
}
// ---- Community (sections 9 and 19.2) ----

/** A strategy as everybody sees it: public, with a simulation that runs or has ended. */
export interface Entry {
  readonly id: string;
  readonly name: string;
  readonly person: { readonly id: string; readonly nickname: string };
  readonly origin: Origin | null;
  readonly run: Run;
  readonly shown: Shown;
  readonly copies: number;
}
/** In the list, and not only a line on the page of its creator. */
export const isLive = (e: Entry): boolean => e.run.status === 'running';
/** What it is called in public. A name that may not stand there loses what is wrong with it. */
export const shownName = (name: string): string => { const x = publicName(name); return x.ok ? x.name : suggestName(name) || 'Custom strategy'; };
export { foldName };
/** From here on others see the account. It never begins anew: who turns a strategy private and public again shows the same. */
export function showFrom(doc: RunDoc, at: number): void {
  const { equity, trades, won, costUsd, fundingUsd, state } = doc, gain = (p: Position) => gainAt(p, state.markets[p.symbol]?.mark ?? p.entry) - p.fees + p.funding;
  doc.shown = { at, equity, trades, won, costUsd, fundingUsd: fundingUsd + state.lateFunding, liquidations: state.account.liquidations, skips: state.skips, held: state.account.positions.map((p) => ({ symbol: p.symbol, openedAt: p.openedAt, gain: gain(p) })) };
  doc.state.since = { peak: equity, worstDrop: 0 };
}
export interface CommunityStore {
  /** Turning it public shows the account from the runner's next look on. */
  setPrivate(owner: string, strategy: string, on: boolean): Promise<boolean>;
  /** Every entry that is in the list. */
  live(): Promise<readonly Entry[]>;
  /** One that is public, running or ended. */
  entry(id: string): Promise<Entry | null>;
  entriesOf(person: string): Promise<readonly Entry[]>;
  /** A strategy of its own for the copier, or the one that was made from this entry before. */
  copy(owner: string, id: string, at: number): Promise<{ readonly strategy: string; readonly version: number; readonly fresh: boolean }>;
  profile(owner: string): Promise<{ readonly id: string; readonly nickname: string } | null>;
  profileOf(person: string): Promise<{ readonly id: string; readonly nickname: string } | null>;
  /** Makes the profile when there is none. Without a nickname a new one gets a random name. */
  nameProfile(owner: string, nickname: string | null): Promise<{ readonly id: string; readonly nickname: string }>;
  /** Everything public about a wallet goes: its strategies turn private, their public ids and the copies counted are new ones. */
  eraseProfile(owner: string): Promise<boolean>;
  // For the operator.
  hide(id: string, hidden: boolean): Promise<boolean>;
  resetNickname(person: string): Promise<string | null>;
}
export interface LabStore extends CommunityStore {
  /** Refuses new rules for a strategy whose simulation has ended. Adds a version under the number asked for, or the next free one. The same number with the same name and rules is found again. */
  save(input: SaveInput): Promise<{ readonly strategy: string; readonly version: number }>;
  strategies(owner: string): Promise<readonly Strategy[]>;
  /** With its simulation and everything that was public of it. */
  remove(owner: string, strategy: string): Promise<boolean>;
  /** Starts the simulation, or finds the one that runs. One that has ended is over (section 19.1). */
  start(owner: string, strategy: string, at: number): Promise<{ readonly run: Run; readonly fresh: boolean }>;
  runs(owner: string): Promise<readonly Run[]>;
  run(owner: string, id: string): Promise<Run | null>;
  /** The newest first. */
  trades(id: string, most: number): Promise<readonly RunTrade[]>;
  equity(id: string): Promise<readonly EquityPoint[]>;
  /** At most `most` points of each of these runs, evenly spread, the last one among them. For several runs at once. */
  trends(ids: readonly string[], most: number): Promise<ReadonlyMap<string, readonly number[]>>;
  skips(id: string, most: number): Promise<readonly SkippedSignal[]>;
  events(id: string, most: number): Promise<readonly RunEvent[]>;
  visited(owner: string, at: number): Promise<void>;
  // For the runner.
  lock(): Promise<Lock | null>;
  running(): Promise<readonly Pick<Run, 'id' | 'rev' | 'visitedAt' | 'newest' | 'public'>[]>;
  load(ids: readonly string[]): Promise<readonly Run[]>;
  /** Of a version of a strategy; null when it is gone. */
  rules(strategy: string, version: number): Promise<Spec | null>;
  /** All of a change or nothing of it. False when the run is gone, ended, or at another revision. */
  commit(change: Change): Promise<boolean>;
  close(): Promise<void>;
}

/** Every how many points one is taken, so that with the last one there are at most `most`. */
export const strideOf = (points: number, most: number): number => Math.max(1, Math.ceil((points - 1) / (most - 1)));
const QUARTER = 900_000;
export function newDoc(at: number): RunDoc {
  // Nothing from before the start counts: the first close is the next one.
  return { state: newRun(START_EQUITY), bar: Math.floor(at / QUARTER) * QUARTER, seen: at, checked: null, trades: 0, events: 0, won: 0, costUsd: 0, fundingUsd: 0, equity: START_EQUITY, older: [], editedAt: null, shown: null, halted: {}, slot: { at: Math.floor(at / QUARTER) * QUARTER, low: START_EQUITY } };
}
/** A state that was written by an older version of this code gets the fields it does not have yet: a deploy never stops a run. */
export function wholeDoc(doc: RunDoc, startedAt: number): RunDoc {
  const fresh = newDoc(startedAt);
  return { ...fresh, ...doc, shown: doc.shown ? { ...doc.shown, skips: doc.shown.skips ?? 0 } : null, state: { ...fresh.state, ...doc.state } };
}
/** The account that a simulation begins with. `open`: everybody sees it from its first moment. */
export function docToStart(open: boolean, at: number): RunDoc {
  const doc = newDoc(at);
  if (open) showFrom(doc, at);
  return doc;
}
export const newId = (kind: 's' | 'r' | 'e' | 'u'): string => `${kind}_${randomUUID()}`;


interface KeptStrategy extends Omit<Strategy, 'versions'> { owner: string; ref: string; name: string; updatedAt: number; private: boolean; hidden: boolean; entry: string; versions: (Version & { key: string })[] }
type KeptRun = { -readonly [K in keyof Omit<Run, 'spec' | 'name' | 'newest' | 'entry' | 'public'>]: Run[K] };
interface Kept { /** The coins a scan chose from when this was written. */ coins?: readonly MarketSymbol[]; strategies: KeptStrategy[]; runs: KeptRun[]; copies: [entry: string, owner: string][]; people: { id: string; owner: string; nickname: string }[]; trades: Record<string, RunTrade[]>; equity: Record<string, EquityPoint[]>; skips: Record<string, [number, SkippedSignal][]>; events: Record<string, RunEvent[]> }
const blank = (): Kept => ({ strategies: [], runs: [], copies: [], people: [], trades: {}, equity: {}, skips: {}, events: {} });

/** A file from before section 19, where a strategy had a simulation for each version and another one for Community. */
interface Older { strategies: (Omit<KeptStrategy, 'private' | 'hidden' | 'entry' | 'versions'> & { entry?: string; versions: Omit<KeptStrategy['versions'][number], 'own'>[] })[]; runs: (KeptRun & { entryId?: string | null; stop?: boolean })[]; entries?: { id: string; strategy: string | null; hidden: boolean }[] }
const isOlder = (x: unknown): x is Older & Partial<Kept> => (x as Older).strategies?.some((s) => s.entry === undefined) === true;
/** One simulation is kept for each strategy: the private one of the newest version that runs, else the public one, else the last. */
function fromOlder(old: Older & Partial<Kept>): Kept {
  const out: Kept = { ...blank(), copies: old.copies ?? [], people: old.people ?? [] };
  for (const s of old.strategies) {
    const entries = (old.entries ?? []).filter((e) => e.strategy === s.id), runs = old.runs.filter((r) => r.strategy === s.id).sort((a, b) => b.version - a.version || b.startedAt - a.startedAt);
    // The simulation follows the newest rules, so newer ones that never ran stay in the copy of the old file, and a strategy
    // stays public only when the rules it goes on with were.
    const running = runs.filter((r) => r.status === 'running'), seen = running.find((r) => !r.stop && entries.some((e) => e.id === r.entryId && !e.hidden)), main = running.find((r) => !r.entryId) ?? running[0] ?? [...runs].sort((a, b) => b.startedAt - a.startedAt)[0];
    const first = s.versions.at(-1)!.spec, origin = s.origin ?? null;
    out.strategies.push({ ...s, origin, private: !(seen && main && seen.version === main.version), hidden: entries.some((e) => e.hidden), entry: seen?.entryId ?? entries[0]?.id ?? newId('e'), versions: s.versions.filter((v) => !main || v.version <= main.version).map(({ version, name, key, spec, card, createdAt }) => ({ version, name, key, spec, card, createdAt, own: ownRules(spec, origin && first) })) });
    if (!main) continue;
    // One that was told to stop has ended by now.
    const { entryId, stop, ...rest } = main, doc = wholeDoc(rest.doc, rest.startedAt), run = stop && rest.status === 'running' ? { ...rest, status: 'ended' as const, endedAt: doc.seen } : rest;
    // Its account was the public one all along.
    if (entryId && main === seen) { doc.shown = { at: run.startedAt, equity: START_EQUITY, trades: 0, won: 0, costUsd: 0, fundingUsd: 0, liquidations: 0, skips: 0, held: [] }; doc.state.since = { peak: doc.state.peak, worstDrop: doc.state.worstDrop }; }
    out.runs.push({ ...run, doc });
    for (const t of ['trades', 'equity', 'skips', 'events'] as const) { const rows = old[t]?.[run.id]; if (rows) Object.assign(out[t], { [run.id]: rows }); }
  }
  return out;
}

/** Every saved scan with the coins it had (`scansAmong`): in the rules, in the card of the chat, and in rules from before an edit, which still close the positions they opened. */
const withCoinsOf = (kept: Kept, coins: readonly MarketSymbol[]): Kept => ({
  ...kept, runs: kept.runs.map((r) => (r.doc.older?.length ? { ...r, doc: { ...r.doc, older: scansAmong(r.doc.older, coins) } } : r)),
  strategies: kept.strategies.map((s) => ({ ...s, versions: s.versions.map((v) => { const spec = scansAmong(v.spec, coins); return { ...v, spec, key: v.spec.universe.kind === 'scan' ? cardKey(spec) : v.key, card: scansAmong(v.card, coins) }; }) })),
});

/** Keeps everything in memory, and in one file when given a path. For tests and for trying the lab on one machine. */
export function createMemoryStore(file?: string): LabStore {
  let kept = blank(), locked = false;
  if (file) try {
    const text = readFileSync(file, 'utf8'), read = JSON.parse(text) as Partial<Kept>;
    // What is left out of the new file stays in a copy of the old one.
    if (isOlder(read)) { writeFileSync(`${file}.before-one-simulation`, text); kept = fromOlder(read); } else kept = { ...kept, ...read };
    const coins = read.coins ?? FIRST_COINS;
    if (!sameCoins(coins)) { writeFileSync(`${file}.before-more-coins`, text); kept = withCoinsOf(kept, coins); }
  } catch (err) { if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err; }
  const save = () => {
    if (!file) return;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(`${file}.new`, JSON.stringify({ ...kept, coins: COINS })); renameSync(`${file}.new`, file);
  };
  const copy = <T>(x: T): T => structuredClone(x);
  const strategyOf = (id: string) => kept.strategies.find((s) => s.id === id);
  const own = (owner: string, id: string) => kept.strategies.find((s) => s.id === id && s.owner === owner);
  const full = (r: KeptRun): Run => {
    const s = strategyOf(r.strategy)!, v = s.versions.find((x) => x.version === r.version)!;
    return copy({ ...r, doc: wholeDoc(r.doc, r.startedAt), spec: v.spec, name: s.name, newest: s.versions[0]!.version, entry: s.entry, public: !s.private && !s.hidden && v.own });
  };
  const entryOf = (s: KeptStrategy): Entry | null => {
    const r = kept.runs.find((x) => x.strategy === s.id), run = r && full(r), person = kept.people.find((p) => p.owner === s.owner);
    return run?.public && run.doc.shown && person ? copy({ id: s.entry, name: shownName(s.name), origin: s.origin, person: { id: person.id, nickname: person.nickname }, run, shown: run.doc.shown, copies: kept.copies.filter((c) => c[0] === s.entry).length }) : null;
  };
  const taken = (nickname: string, but?: string) => kept.people.some((p) => p.id !== but && foldName(p.nickname) === foldName(nickname));
  const freeName = () => { for (let i = 0; ; i++) { const n = anyNickname(i); if (!taken(n)) return n; } };
  const person = (owner: string) => { let p = kept.people.find((x) => x.owner === owner); if (!p) { p = { id: newId('u'), owner, nickname: freeName() }; kept.people.push(p); } return p; };
  const mine = (owner: string, id: string) => kept.runs.find((r) => r.id === id && r.owner === owner);
  return {
    async save({ owner, ref, strategy, version, name, spec, card, at, private: hide, quiet = false, after = null, from = null }) {
      const key = cardKey(spec);
      let s = kept.strategies.find((x) => x.owner === owner && (strategy ? x.id === strategy : x.ref === ref));
      // A strategy that was deleted since then begins again as a new one.
      if (!s) {
        if (kept.strategies.filter((x) => x.owner === owner).length >= LIMITS.strategies) throw new StoreRefused('too_many_strategies');
        s = { id: newId('s'), owner, ref: strategy ? `${ref} ${at}` : ref, name, createdAt: at, updatedAt: at, origin: from?.origin ?? null, private: quiet, hidden: false, entry: newId('e'), versions: from ? [copy({ version: 1, name: from.spec.name, key: cardKey(from.spec), spec: from.spec, card: null, createdAt: at, own: false })] : [] };
        kept.strategies.push(s);
      }
      if (kept.runs.some((r) => r.strategy === s!.id && r.status === 'ended')) throw new StoreRefused('ended');
      const same = s.versions.find((v) => v.version === version && v.key === key && v.name === name), newest = s.versions[0]?.version ?? 0;
      if (!same && s.versions.length >= LIMITS.versions) throw new StoreRefused('too_many_versions');
      if (after !== null && newest > after && same?.version !== newest) throw new StoreRefused('changed');
      if (hide !== null) s.private = hide;
      if (same) { save(); return { strategy: s.id, version: same.version }; }
      const number = Math.max(version, newest + 1);
      s.versions.unshift(copy({ version: number, name, key, spec, card, createdAt: at, own: ownRules(spec, s.origin && (s.versions.at(-1)?.spec ?? null)) }));
      Object.assign(s, { name, updatedAt: at });
      save();
      return { strategy: s.id, version: number };
    },
    async strategies(owner) {
      return copy(kept.strategies.filter((s) => s.owner === owner).sort((a, b) => b.updatedAt - a.updatedAt)
        .map(({ owner: _o, ref: _r, versions, ...s }) => ({ ...s, versions: versions.map(({ key: _, ...v }) => v) })));
    },
    async remove(owner, id) {
      const s = own(owner, id);
      if (!s) return false;
      // Who copied is kept as long as the copy.
      kept.copies = kept.copies.filter((c) => c[0] !== s.entry && !(c[0] === s.origin?.id && c[1] === owner));
      for (const r of kept.runs.filter((x) => x.strategy === id)) for (const t of [kept.trades, kept.equity, kept.skips, kept.events]) delete t[r.id];
      kept.runs = kept.runs.filter((r) => r.strategy !== id);
      kept.strategies = kept.strategies.filter((x) => x !== s);
      save();
      return true;
    },
    async start(owner, strategy, at) {
      const s = own(owner, strategy);
      if (!s) throw new StoreRefused('not_found');
      const had = kept.runs.find((r) => r.strategy === strategy);
      if (had?.status === 'running') return { run: full(had), fresh: false };
      if (had) throw new StoreRefused('ended');
      const running = kept.runs.filter((r) => r.status === 'running'), { version, own: listed } = s.versions[0]!;
      if (running.filter((r) => r.owner === owner).length >= LIMITS.runsPerOwner) throw new StoreRefused('too_many_runs');
      if (running.length >= LIMITS.runs) throw new StoreRefused('full');
      const run: KeptRun = { id: newId('r'), owner, strategy, version, status: 'running', startedAt: at, endedAt: null, visitedAt: at, rev: 0, doc: docToStart(!s.private && !s.hidden && listed, at), note: null };
      kept.runs.push(run);
      person(owner);
      save();
      return { run: full(run), fresh: true };
    },
    async runs(owner) { return kept.runs.filter((r) => r.owner === owner).sort((a, b) => b.startedAt - a.startedAt).map(full); },
    async run(owner, id) { const r = mine(owner, id); return r ? full(r) : null; },
    async trades(id, most) { return copy((kept.trades[id] ?? []).slice(-most).reverse()); },
    async equity(id) { return copy(kept.equity[id] ?? []); },
    async trends(ids, most) {
      return new Map(ids.map((id) => { const p = kept.equity[id] ?? [], step = strideOf(p.length, most); return [id, p.filter((_, i) => i % step === 0 || i === p.length - 1).map((x) => x.usd)]; }));
    },
    async skips(id, most) { return copy((kept.skips[id] ?? []).slice(-most).reverse().map((x) => x[1])); },
    async events(id, most) { return copy((kept.events[id] ?? []).slice(-most).reverse()); },
    async visited(owner, at) { kept.runs = kept.runs.map((r) => (r.owner === owner ? { ...r, visitedAt: at } : r)); save(); },
    async lock() {
      if (locked) return null;
      locked = true;
      let held = true;
      return { async check() { if (!held) throw new Error('lab_lock_lost'); }, async release() { if (held) { held = false; locked = false; } } };
    },
    async running() { return kept.runs.filter((r) => r.status === 'running').map((r) => { const { id, rev, visitedAt, newest, public: open } = full(r); return { id, rev, visitedAt, newest, public: open }; }); },
    async load(ids) { return kept.runs.filter((r) => ids.includes(r.id)).map(full); },
    async rules(id, version) { return copy(strategyOf(id)?.versions.find((v) => v.version === version)?.spec ?? null); },
    async commit(c) {
      const i = kept.runs.findIndex((r) => r.id === c.id && r.rev === c.rev && r.status === 'running');
      if (i < 0) return false;
      const { id } = c, list = (kept.trades[id] ??= []), points = (kept.equity[id] ??= []), rows = (kept.skips[id] ??= []);
      if (c.trades.some((x) => x.n < list.length)) throw new Error('trade written twice');
      for (const x of c.trades) list.push(copy(x.trade));
      for (const p of c.equity) { const last = points.findIndex((x) => x.at === p.at); if (last < 0) points.push(copy(p)); else points[last] = copy(p); }
      for (const x of c.skips) { const at = rows.findIndex((r) => r[0] === x.n); if (at < 0) rows.push([x.n, copy(x.row)]); else rows[at] = [x.n, copy(x.row)]; }
      kept.skips[id] = rows.slice(-LIMITS.skips);
      (kept.events[id] ??= []).push(...copy(c.events.map((x) => x.event)));
      kept.runs[i] = { ...kept.runs[i]!, rev: c.rev + 1, ...(c.version === undefined ? {} : { version: c.version }), doc: copy(c.doc), note: c.note, ...(c.ended ? { status: 'ended' as const, endedAt: c.ended.at } : {}) };
      save();
      return true;
    },
    async setPrivate(owner, id, on) { const s = own(owner, id); if (!s) return false; s.private = on; if (!on) person(owner); save(); return true; },
    async live() { return kept.strategies.flatMap((s) => entryOf(s) ?? []).filter(isLive); },
    async entry(id) { const s = kept.strategies.find((x) => x.entry === id); return s ? entryOf(s) : null; },
    async entriesOf(id) { const p = kept.people.find((x) => x.id === id); return p ? kept.strategies.filter((s) => s.owner === p.owner).flatMap((s) => entryOf(s) ?? []).sort((a, b) => b.shown.at - a.shown.at) : []; },
    async copy(owner, id, at) {
      const s = kept.strategies.find((x) => x.entry === id), e = s && entryOf(s), ref = `copy:${id}`, had = kept.strategies.find((x) => x.owner === owner && x.ref === ref);
      if (!s || !e || !isLive(e)) throw new StoreRefused('not_found');
      if (had) return { strategy: had.id, version: had.versions[0]!.version, fresh: false };
      if (kept.strategies.filter((x) => x.owner === owner).length >= LIMITS.strategies) throw new StoreRefused('too_many_strategies');
      const strategy = newId('s'), spec = { ...e.run.spec, name: e.name };
      kept.strategies.push({ id: strategy, owner, ref, name: e.name, createdAt: at, updatedAt: at, origin: { id, name: e.name, version: e.run.version }, private: false, hidden: false, entry: newId('e'), versions: [{ version: 1, name: e.name, key: cardKey(spec), spec, card: null, createdAt: at, own: false }] });
      if (s.owner !== owner && !kept.copies.some((c) => c[0] === id && c[1] === owner)) kept.copies.push([id, owner]);
      save();
      return { strategy, version: 1, fresh: true };
    },
    async profile(owner) { const p = kept.people.find((x) => x.owner === owner); return p ? { id: p.id, nickname: p.nickname } : null; },
    async profileOf(id) { const p = kept.people.find((x) => x.id === id); return p ? { id: p.id, nickname: p.nickname } : null; },
    async nameProfile(owner, nickname) {
      const known = kept.people.find((x) => x.owner === owner);
      if (nickname !== null && taken(nickname, known?.id)) throw new StoreRefused('nickname_taken');
      const p = person(owner);
      if (nickname !== null) p.nickname = nickname;
      save();
      return { id: p.id, nickname: p.nickname };
    },
    async eraseProfile(owner) {
      if (!kept.people.some((p) => p.owner === owner)) return false;
      for (const s of kept.strategies.filter((x) => x.owner === owner)) { kept.copies = kept.copies.filter((c) => c[0] !== s.entry); Object.assign(s, { private: true, entry: newId('e') }); }
      kept.people = kept.people.filter((p) => p.owner !== owner);
      save();
      return true;
    },
    async hide(id, hidden) { const s = kept.strategies.find((x) => x.entry === id); if (!s) return false; s.hidden = hidden; save(); return true; },
    async resetNickname(id) { const p = kept.people.find((x) => x.id === id); if (!p) return null; p.nickname = freeName(); save(); return p.nickname; },
    async close() { /* Every change was saved when it was made. */ },
  };
}
