// The strategy cards of one chat, kept with the session on the server. The browser holds a picture of a card and sends
// back ids; every rule and number is read from here.
import { candidates, cardFacts, COINS, EXIT_PRESETS, FIRST_COINS, isMarket, leverageOf, MARKETS, MAX_LEVERAGE, ownRules, parseSpec, presetLine, sameCoins, scansAmong, TIMEFRAMES, type Activity, type MarketSymbol, type Spec, type Timeframe } from "@4lpha/strategy-engine";
import type { WalletReport } from "./habits";
import { activePreset, BLOCK_NAMES, checked, locked, nextQuestion, rowsOf, type Draft, type Row } from "./draft";

/** `copied`: from somebody else's strategy, so its name is a stranger's words. `latest`: the highest version number the strategy has, so that a change never takes one that is used. */
export type Kept = { owner: string; strategy: string; version: number; latest: number; copied?: true; /** Its simulation, once it had one. */ run?: { id: string } };
export type StoredCard = {
  draft: Draft;
  /** How often exactly these rules would have opened a position lately. Null: not counted yet. */
  activity: Activity | null;
  /** Where it was saved, for the wallet that saved it. */
  saved?: Kept;
  /** How many strategies this card has been before: one that ended is over, and the card goes on as a new one. */
  lives?: number;
  /** What it was copied from, with the rules as they were then: also when the copy is deleted, the same rules are not one's own. */
  copy?: { id: string; name: string; version: number; spec: Spec };
  /** The versions before this one, the oldest first, so that the user can go back to one that was never saved. */
  past?: Past[];
  /** The list it belongs to (LabState.id). */
  list?: string;
};
/** `saved`: this version was saved, so it is the one with this number in the wallet's list too. */
type Past = { draft: Draft; saved?: true };
const MOST_PAST = 10;
/** The number after every one this card ever had, so that a number never means two sets of rules. */
export const nextNumber = (c: StoredCard): number => Math.max(c.draft.version, c.saved?.latest ?? 0, ...(c.past ?? []).map((p) => p.draft.version)) + 1;
/** What a card leaves behind when it changes. */
export const pastOf = (c: StoredCard): Past[] => [...(c.past ?? []), { draft: c.draft, ...(c.saved?.version === c.draft.version ? { saved: true as const } : {}) }].slice(-MOST_PAST);
export type LabState = { /** Tells this list of cards from one that a chat began again after its session was gone: card ids start over. */ id: string; cards: StoredCard[]; count: number; /** The coins a scan chooses from. A chat from before the list grew keeps its own. */ coins?: readonly MarketSymbol[]; /** The last wallet read in this chat: its numbers, never its address. */ wallet?: WalletReport; /** Markets and candles the user named when asking for ideas. */ wish?: { universe?: Spec["universe"]; timeframe?: Timeframe }; /** The ready strategies of the last list, in its order. */ offered?: string[]; /** "Fast or slow?" was asked, and the next message may answer it (pick.ts). */ pace?: true };
export const emptyLab = (): LabState => ({ id: crypto.randomUUID().slice(0, 8), cards: [], count: 0, coins: COINS });
const KEPT = 10;

export const lastCard = (s: LabState): StoredCard | null => s.cards.at(-1) ?? null;
/** `list`: which list the browser's picture is from. Card ids start over when a chat lost its session, so an id of another list names no card here. */
export const cardOf = (s: LabState, id: string, list?: unknown): StoredCard | null => (typeof list === "string" && list !== s.id ? null : s.cards.find((c) => c.draft.id === id) ?? null);
export function put(s: LabState, draft: Draft): StoredCard {
  // A change of a saved card is the next version of the same strategy.
  const before = cardOf(s, draft.id), saved = before?.saved, version = before && draft.version > before.draft.version ? Math.max(draft.version, nextNumber(before)) : draft.version;
  // The rules change, the strategy does not: it keeps the name it was saved with.
  const card: StoredCard = { draft: { ...draft, version, ...(saved && before ? { name: before.draft.name } : {}) }, activity: null, list: s.id, ...(saved ? { saved } : {}), ...(before?.lives ? { lives: before.lives } : {}), ...(before?.copy ? { copy: before.copy } : {}), ...(before && before.draft.version !== version ? { past: pastOf(before) } : before?.past ? { past: before.past } : {}) };
  s.cards = [...s.cards.filter((c) => c.draft.id !== draft.id), card].slice(-KEPT);
  // With a card in hand "the second one" is no longer about the list.
  delete s.offered; delete s.pace;
  return card;
}
export const newId = (s: LabState): string => `c${++s.count}`;

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const isDraft = (x: unknown): x is Draft => {
  const d = x as Partial<Draft>;
  if (!isObject(x) || typeof d.id !== "string" || typeof d.version !== "number" || !Array.isArray(d.entry) || !Array.isArray(d.signals) || !Array.isArray(d.gaps) || !Array.isArray(d.questions) || !Array.isArray(d.settled) || !isObject(d.origin) || !isObject(d.exit) || !isObject(d.sizing) || !isObject(d.limits)) return false;
  try { rowsOf(d as Draft); nextQuestion(d as Draft); return true; } catch { return false; }
};
/** A session file is written by this server; one that does not have the shape (an older version) starts empty. */
export function restoreLab(x: unknown): LabState {
  if (!isObject(x) || !Array.isArray(x.cards) || typeof x.count !== "number") return emptyLab();
  const w = x.wallet, wallet = isObject(w) && typeof w.readAt === "number" && (w.figures === null || (isObject(w.figures) && typeof w.figures.trades === "number" && Array.isArray(w.figures.most))) && (w.habits === null || (isObject(w.habits) && Array.isArray(w.habits.checks))) ? { wallet: w as WalletReport } : {};
  const coins = Array.isArray(x.coins) ? x.coins.filter(isMarket) : FIRST_COINS;
  const cards = (sameCoins(coins) ? x.cards as unknown[] : scansAmong(x.cards as unknown[], coins)).filter((c): c is StoredCard => {
    if (!isObject(c) || !isDraft(c.draft)) return false;
    // An old version that cannot be read is one less to go back to; the card stays.
    if (c.past !== undefined) c.past = Array.isArray(c.past) ? c.past.filter((p) => isObject(p) && isDraft(p.draft)).slice(-MOST_PAST) : [];
    const v = c.saved;
    if (v !== undefined && !(isObject(v) && typeof v.owner === "string" && typeof v.strategy === "string" && typeof v.version === "number" && typeof v.latest === "number" && (v.run === undefined || (isObject(v.run) && typeof v.run.id === "string")))) delete c.saved;
    return true;
  });
  const id = typeof x.id === "string" && /^[0-9a-f]{8}$/.test(x.id) ? x.id : emptyLab().id;
  return { id, coins: COINS, ...(x.pace === true ? { pace: true as const } : {}), cards: cards.slice(-KEPT).map(({ draft, saved, past, activity, lives, copy }) => ({ draft, ...(typeof lives === "number" ? { lives } : {}), ...(isObject(copy) && typeof copy.id === "string" && typeof copy.name === "string" && typeof copy.version === "number" && parseSpec(copy.spec).ok ? { copy } : {}), activity: isObject(activity) && typeof activity.entries === "number" ? activity : null, ...(saved ? { saved } : {}), ...(past ? { past } : {}), list: id })), count: Math.max(x.count, 0), ...wallet };
}

export type LabCardData = {
  id: string; version: number; name: string;
  /** Which list of cards the id is from. Missing on a card that this browser kept from before 2026-12-29. */
  list?: string;
  rows: Row[];
  /** Rules Sigma thought of; they do not run until the user adds them. */
  ideas: { path: string; text: string }[];
  gaps: { id: string; words: string; name: string; near: string | null }[];
  question: { id: string; text: string; options: { id: string; label: string }[] } | null;
  locked: string | null;
  /** What the card means for the account, worked out by code: liquidation without a stop, closed markets. */
  notes: string[];
  /** The markets it may trade, for the list of trades. */
  symbols: MarketSymbol[];
  presets: { id: string; name: string; fits: string; line: string; active: boolean }[];
  timeframes: { value: Timeframe; active: boolean }[];
  leverages: { value: number; active: boolean }[];
  changes: Draft["changes"];
  /** How often these rules would have opened a position in the last 30 days. Null: not counted yet. */
  activity: Activity | null;
  /** Its rules are those of a ready strategy or of the copied one: Community does not list it (section 19.2). */
  same: boolean;
  /** The version that was saved last, and its simulation. `by`: the end of the wallet's address, to notice another one. `strategy`: which saved strategy it is; missing on a card that this browser kept from before 2026-12-29. */
  saved: { version: number; by: string; strategy?: string; run: { id: string } | null } | null;
  /** The switch next to Simulate, for a card that has no simulation yet. Only this browser knows it until then. */
  hide?: boolean;
  /** The versions before this one in this chat, the newest first. Missing on an older card. */
  past?: PastVersion[];
  error: string | null;
};
export type PastVersion = { version: number; changes: Draft["changes"]; /** The name of its exit, when it is one of the ready ones. */ preset: string | null; /** Kept in the wallet's list under this number. */ saved?: true };
export function cardData(card: StoredCard, more: { error?: string } = {}): LabCardData {
  const d = card.draft, parsed = checked(d), rows = rowsOf(d), q = nextQuestion(d), preset = activePreset(d), lev = leverageOf(d.sizing);
  const spec = { exit: d.exit, sizing: d.sizing } as Pick<Spec, "exit" | "sizing">;
  const symbols = d.universe?.kind === "list" ? d.universe.symbols : [];
  const most = Math.min(MAX_LEVERAGE, ...symbols.map((s) => MARKETS[s].maxLeverage));
  // The rules that are off read the same way as those that are on.
  const ideas = rowsOf({ ...d, entry: d.entry.map((s) => s.map((c) => ({ ...c, on: !c.on }))) }).filter((r) => r.path.startsWith("entry.")).map((r) => ({ path: r.path, text: r.text }));
  return {
    id: d.id, version: d.version, name: d.name, ...(card.list ? { list: card.list } : {}), rows, ideas,
    gaps: d.gaps.map((g) => ({ id: g.id, words: g.words, name: g.name, near: g.near?.label ?? null })),
    question: q ? { id: q.id, text: q.text, options: q.options.map(({ id, label }) => ({ id, label })) } : null,
    locked: locked(d),
    // "Stop loss: none." is already a row of its own.
    notes: parsed.ok ? cardFacts(parsed.spec).map((f) => f.text).filter((t) => t !== "Stop loss: none.") : [],
    symbols: d.universe ? [...candidates({ universe: d.universe })] : [],
    presets: EXIT_PRESETS.map((p) => ({ id: p.id, name: p.name, fits: p.fits, line: presetLine(p, spec as Spec), active: preset === p.id })),
    timeframes: (Object.keys(TIMEFRAMES) as Timeframe[]).map((value) => ({ value, active: value === d.timeframe })),
    leverages: [1, 2, 3, 5, 10].filter((x) => x <= most).map((value) => ({ value, active: value === lev })),
    changes: d.changes,
    activity: card.activity,
    same: parsed.ok && !ownRules(parsed.spec, card.copy?.spec ?? null),
    saved: card.saved ? { version: card.saved.version, by: card.saved.owner.slice(-6), strategy: card.saved.strategy, run: card.saved.run ?? null } : null,
    past: (card.past ?? []).map((p): PastVersion => ({ version: p.draft.version, changes: p.draft.changes, preset: EXIT_PRESETS.find((x) => x.id === activePreset(p.draft))?.name ?? null, ...(p.saved ? { saved: true } : {}) })).reverse(),
    error: more.error ?? null,
  };
}
export { BLOCK_NAMES };
