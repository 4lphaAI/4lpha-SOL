// The Community list as everybody sees it (docs/specs/strategy-builder.md sections 9 and 19.2): which strategies are in it,
// in which order, and what is left out: whose wallet it is, and what the account did before others could see it.
import { bySort, cardSentence, DAY, leverageOf, recordKey, type CommunityPage, type MarketSymbol, type PublicEntry, type PublicEntryView, type PublicLine, type SimSort, type SkippedSignal } from '../../packages/strategy-engine/index.ts';
import type { Runner } from './runner.ts';
import { foldName, heldThen, isLive, type Entry, type EquityPoint, type LabStore, type Origin, type Run, type RunEvent, type RunTrade, type Shown } from './store.ts';
import { gainNow, summaryOf, viewOf } from './view.ts';

export const PAGE = 12;
type Mark = (symbol: MarketSymbol) => number | null;
/** `gone`: deleted, private or hidden. Neither its name nor its owner's is repeated anywhere then. `by`: what its owner is called now. */
export type Origins = ReadonlyMap<string, { readonly state: 'live' | 'left' | 'gone'; readonly by: string | null }>;
const GONE = { state: 'gone', by: null } as const;
export const originIn = (origins: Origins, { id }: Origin) => origins.get(id) ?? GONE;
/** What became of the strategies that others were copied from. `known`: entries that are at hand already. */
export async function originsOf(store: Pick<LabStore, 'entry'>, origins: readonly (Origin | null)[], known: readonly Entry[] = []): Promise<Origins> {
  const have = new Map(known.map((e) => [e.id, e]));
  return new Map(await Promise.all([...new Set(origins.flatMap((o) => (o ? [o.id] : [])))].map(async (id) => { const e = have.get(id) ?? await store.entry(id); return [id, e ? { state: isLive(e) ? 'live' as const : 'left' as const, by: e.person.nickname } : GONE] as const; })));
}
/** Everything since others could see it: the return, the drop, the trades. */
export function sinceShown({ run, shown }: Pick<Entry, 'run' | 'shown'>, mark: Mark, now: number) {
  const s = summaryOf(run, mark, now), { doc } = run, { peak, worstDrop } = doc.state.since ?? { peak: shown.equity, worstDrop: 0 }, trades = doc.trades - shown.trades;
  // What was open already counts from what it had gained by then.
  const open = run.doc.state.account.positions.reduce((sum, p) => sum + gainNow(run, p, mark) - (heldThen(shown, p)?.gain ?? 0), 0);
  return { s, openPct: (100 * open) / shown.equity, trades, returnPct: (s.equity / shown.equity - 1) * 100, maxDrawdownPct: Math.max(worstDrop, (peak - s.equity) / peak) * 100, winPct: trades ? (100 * (doc.won - shown.won)) / trades : null, liquidations: s.liquidations - shown.liquidations };
}
const cents = (x: number): number => Math.round(x * 100) / 100;
const isCopy = ({ id, origin }: Entry): boolean => origin !== null && origin.id !== id;
function liveOf(e: Entry, mark: Mark, now: number, origins: Origins, number: number): PublicEntry {
  const { run, origin, shown, person } = e, { spec } = run, { s, ...figures } = sinceShown(e, mark, now), was = origin && isCopy(e) ? originIn(origins, origin) : null;
  return {
    id: e.id, name: e.name, number, by: { id: person.id, nickname: person.nickname }, symbols: s.symbols, timeframe: spec.timeframe, direction: spec.direction, leverage: leverageOf(spec.sizing),
    since: shown.at, days: Math.floor((now - shown.at) / DAY), editedAt: s.editedAt !== null && s.editedAt > shown.at ? s.editedAt : null, equity: cents(s.equity), ...figures,
    open: s.open, note: s.note, copies: e.copies,
    from: origin && was ? { id: was.state === 'live' ? origin.id : null, name: was.state === 'gone' ? null : origin.name, by: was.by } : null,
  };
}
/** One line for a public one that ended. */
export function lineOf(e: Entry): PublicLine | null {
  if (isLive(e)) return null;
  const { returnPct, trades, liquidations } = sinceShown(e, () => null, 0), { doc, endedAt } = e.run;
  return { name: e.name, since: e.shown.at, endedAt: endedAt ?? doc.seen, endedBy: doc.state.ended?.reason ?? 'stopped', returnPct, trades, liquidations };
}

const idle = (e: PublicEntry): number => (e.trades + e.open ? 0 : 1);
/** By return, the older one first when equal. One that has not traded yet has no result to compare: those come last. */
const byReturn = (a: PublicEntry, b: PublicEntry): number => idle(a) - idle(b) || b.returnPct - a.returnPct || a.since - b.since || (a.id < b.id ? -1 : 1);
/**
 * Which one it is of those with the same name and the same rules. The one that others could see first has number 1. Copies are
 * told apart by who copied them, so they are not counted. */
export function numbersOf(live: readonly Entry[]): ReadonlyMap<string, number> {
  const seen = new Map<string, number>(), out = new Map<string, number>();
  for (const e of live.filter((x) => !isCopy(x)).sort((a, b) => a.shown.at - b.shown.at || a.run.startedAt - b.run.startedAt || (a.id < b.id ? -1 : 1))) {
    const key = `${foldName(e.name)} ${recordKey(e.run.spec)}`, n = (seen.get(key) ?? 0) + 1;
    seen.set(key, n); out.set(e.id, n);
  }
  return out;
}
/** An entry as everybody sees it, with the account it comes from, which stays here. */
export interface Standing { readonly entry: PublicEntry; readonly run: Run; readonly shown: Shown }
export async function rank(store: LabStore, runner: Pick<Runner, 'latest'>, mark: Mark, now: number): Promise<readonly Standing[]> {
  const live = await store.live(), origins = await originsOf(store, live.map((e) => e.origin), live), numbers = numbersOf(live);
  return live.map((e) => { const run = runner.latest(e.run); return { entry: liveOf({ ...e, run }, mark, now, origins, numbers.get(e.id) ?? 1), run, shown: e.shown }; }).sort((a, b) => byReturn(a.entry, b.entry));
}
/** `sort`: a column that the reader pressed. Without one the list keeps its own order, and equal ones keep it with one too. */
export function pageOf(ranked: readonly PublicEntry[], page: number, market: MarketSymbol | null, sort: { readonly by: SimSort; readonly up: boolean } | null = null): CommunityPage {
  const kept = market ? ranked.filter((e) => e.symbols.includes(market)) : ranked, some = sort ? [...kept].sort(bySort(sort.by, sort.up)) : kept, pages = Math.max(1, Math.ceil(some.length / PAGE)), at = Math.min(Math.max(1, page), pages);
  return { entries: some.slice((at - 1) * PAGE, at * PAGE), total: some.length, page: at, pages };
}
/** Nothing from before it was public is in what comes out, however the account was read. */
export function entryView(entry: Entry, runner: Pick<Runner, 'latest'>, mark: Mark, now: number, rows: { readonly trades: readonly RunTrade[]; readonly equity: readonly EquityPoint[]; readonly skips: readonly SkippedSignal[]; readonly events: readonly RunEvent[] }, origins: Origins, number = 1): PublicEntryView {
  const e = { ...entry, run: runner.latest(entry.run) }, { shown, run } = e, { spec } = run, v = viewOf(run, mark, now, { trades: rows.trades.filter((t) => (t.leftAt ?? t.closedAt) > shown.at && !heldThen(shown, t)), equity: rows.equity.filter((p) => p.at > shown.at), skips: rows.skips.filter((x) => x.from >= shown.at), events: rows.events.filter((x) => x.at > shown.at && x.kind !== 'edited') });
  // Of what was open already nothing is in these sums, before it closes and after.
  const { doc } = run, since = doc.state.account.positions.filter((p) => !heldThen(shown, p)), paid = since.reduce((s, p) => s + p.fees + p.slippage, doc.costUsd - shown.costUsd), funded = since.reduce((s, p) => s + p.funding, doc.fundingUsd + doc.state.lateFunding - shown.fundingUsd);
  const positions = v.positions.map((x, i) => {
    const before = heldThen(shown, doc.state.account.positions[i]!), gain = before ? cents(x.gain - before.gain) : x.gain;
    return before ? { ...x, gain, gainPct: (100 * gain) / x.valueUsd, earlier: true as const } : x;
  });
  return {
    ...liveOf(e, mark, now, origins, number), text: cardSentence(spec), status: 'running', startedAt: shown.at, endedAt: null, equity: v.equity, startEquity: cents(shown.equity), rules: v.rules, fundingMissedHours: doc.state.owed.filter((x) => x.hour > shown.at).length,
    positions, skipped: { total: Math.max(0, v.skipped.total - shown.skips), rows: v.skipped.rows }, events: v.events, costUsd: Math.max(0, cents(paid)), fundingUsd: cents(funded), line: [[shown.at, cents(shown.equity)], ...v.line.filter(([at]) => at > shown.at)], rows: v.rows,
  };
}
