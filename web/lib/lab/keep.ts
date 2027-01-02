// Keeping a card of the chat: as a version of a strategy that belongs to a wallet, and as its simulation
// (docs/specs/strategy-builder.md sections 3.5, 8 and 19.1). The rules come from the chat's session on the server.
import { COINS, type SimSummary } from "@4lpha/strategy-engine";
import { refundHourly, spendHourly } from "../copilot/http";
import { change, type Tap } from "./actions";
import { LabError, listSaved, readSaved, saveVersion, startSim, type StoredVersion } from "./client";
import { changesBetween, checked, draftOf, locked } from "./draft";
import { cardData, cardOf, newId, pastOf, put, restoreLab, type LabCardData, type LabState, type StoredCard } from "./state";

/** Simulations started in an hour, for a wallet and for an address (proposed, section 8.3). */
export const HOURLY_STARTS = { wallet: 10, ip: 20 };

/** The card on screen, or why it cannot be kept. */
export function keepable(state: LabState, id: unknown, version: unknown, list?: unknown): StoredCard {
  const card = typeof id === "string" ? cardOf(state, id, list) : null;
  if (!card) throw new LabError("not_found", "This card is from an older chat. Describe the strategy again to rebuild it.");
  if (card.draft.version !== version) throw new LabError("busy", "This card had changed. Look at the latest version and try again.");
  const lock = locked(card.draft);
  if (lock || !checked(card.draft).ok) throw new LabError("locked", lock ?? "This card cannot run as it is.");
  return card;
}

/** Saves the version on the card; a simulation that runs goes over to it. `hide`: what the switch says, when it was on the card. From here on the card shows the number under which it was saved. Gives back the card as it is after that: the chat may have changed it meanwhile. */
export async function keep(sessionId: string, state: LabState, card: StoredCard, owner: string, hide: boolean | null = null): Promise<{ kept: { strategy: string; version: number }; now: StoredCard }> {
  const parsed = checked(card.draft);
  if (!parsed.ok) throw new LabError("locked", "This card cannot run as it is.");
  const { draft } = card;
  let before = card.saved?.owner === owner ? card.saved : undefined, got: { strategy: string; version: number } | null = null;
  // A strategy whose simulation has ended is over: the same card begins a new one.
  for (let tries = 0; !got; tries++) try {
    got = await saveVersion(owner, { ref: `chat:${sessionId}:${state.id}:${draft.id}${card.lives ? `:${card.lives}` : ""}`, strategy: before?.strategy ?? null, version: draft.version, spec: parsed.spec, card: draft, private: hide, ...(before ? { after: before.latest } : {}), ...(card.copy ? { from: card.copy } : {}) });
  } catch (e) {
    if (!(e instanceof LabError && e.code === "ended") || tries > 2) throw e;
    before = undefined; card.lives = (card.lives ?? 0) + 1;
  }
  const now = cardOf(state, draft.id) ?? card, latest = Math.max(got.version, before?.strategy === got.strategy ? before.latest : 0);
  // A change made while it was being saved is a version of its own, after this one.
  now.draft = { ...now.draft, version: now.draft === draft ? got.version : Math.max(now.draft.version, latest + 1) };
  now.saved = { owner, ...got, latest, // Once a stranger's name, always one: also when the copy was deleted meanwhile, or another wallet saves this card.
    ...(card.saved?.copied ? { copied: true as const } : {}), ...(before?.run && before.strategy === got.strategy ? { run: before.run } : {}) };
  return { kept: got, now };
}

/** Does something that is counted by the hour, for the wallet and for the address. What fails is not counted. */
export async function hourly<T>(what: "sim" | "copy" | "nickname" | "edit", owner: string, ip: string, most: { wallet: number; ip: number }, said: (n: number) => string, work: () => Promise<T>): Promise<T> {
  const spent: string[] = [], back = () => { for (const k of spent) refundHourly(k, 1); };
  for (const [key, n] of [[`${what}:o:${owner}`, most.wallet], [`${what}:ip:${ip}`, most.ip]] as const) {
    if (!spendHourly(key, 1, n)) { back(); throw new LabError("limit", said(n)); }
    spent.push(key);
  }
  try { return await work(); } catch (e) { back(); throw e; }
}
export const simulate = (owner: string, ip: string, strategy: string): Promise<SimSummary> =>
  hourly("sim", owner, ip, HOURLY_STARTS, (n) => `That is ${n} simulations started in an hour. Try again a little later.`, () => startSim(owner, strategy));

/** A saved version as a card. */
function storedCard(v: StoredVersion): StoredCard {
  const [card] = restoreLab({ cards: [{ draft: v.card ?? draftOf(v.spec, "c0", "copied") }], count: 1, coins: COINS }).cards;
  if (!card) throw new LabError("locked", "This strategy was saved by an older app and cannot be changed any more. It can still be simulated.");
  return card;
}
/** What the page of a strategy may change by itself. The rest goes through Sigma. */
export const EDITS = ["preset", "timeframe", "leverage"] as const;
/**
 * Changes a saved strategy without a chat: the same taps as on its card. With `save` they become its next version, and its
 * simulation goes over to it; without, the card only shows what they would make of it.
 */
export async function editSaved(owner: string, ip: string, strategy: string, version: number, taps: readonly Tap[], save: boolean): Promise<LabCardData> {
  const [found] = (await readSaved(owner, strategy)).versions;
  if (!found || found.version !== version) throw new LabError("busy", "This strategy had changed. Here is how it is now.");
  const card = storedCard(found), before = card.draft;
  for (const tap of taps) { const next = change(card, tap); if (!next) throw new LabError("validation_failed", "That choice is not there any more."); card.draft = next; }
  const changes = changesBetween(before, card.draft), after = { ...card.draft, name: found.name, version: version + (save ? 1 : 0), changes }, parsed = checked(after);
  if (!parsed.ok) throw new LabError("locked", "The strategy cannot run like that.");
  card.draft = after;
  if (save && changes.length) await hourly("edit", owner, ip, { wallet: 60, ip: 120 }, (n) => `That is ${n} edits in an hour. Try again a little later.`, () => saveVersion(owner, { ref: `page:${strategy}`, strategy, version: version + 1, spec: parsed.spec, card: after, private: null, after: version }));
  return cardData(card);
}

/**
 * Puts a saved strategy into a chat as it is now, where it can be changed. `back`: with the rules of an earlier version, as a
 * change that is not saved yet, since its simulation runs by the newest ones.
 */
export async function reopen(state: LabState, owner: string, strategy: string, back: number | null = null): Promise<LabCardData> {
  const [full, all] = await Promise.all([readSaved(owner, strategy), listSaved(owner)]), [newest] = full.versions, found = back === null ? newest : full.versions.find((v) => v.version === back);
  if (!found || !newest) throw new LabError("not_found", "These rules are not there any more.");
  const item = all.strategies.find((x) => x.id === strategy), { version } = newest, old = found !== newest, hide = item?.private === true;
  // A copy has no card, only its rules. What comes back is read like a session file: a card of an older shape is refused, not guessed at.
  const card = storedCard(found);
  const known = state.cards.find((c) => c.saved?.strategy === strategy && c.saved.owner === owner && c.saved.version === version && c.draft.version === version);
  if (known && !old) return { ...cardData(known), hide };
  // One card for a strategy: the version that was in hand becomes one to go back to, and its numbers stay taken.
  const before = state.cards.filter((c) => c.saved?.strategy === strategy && c.saved.owner === owner), left = before.flatMap(pastOf).filter((p) => !(p.saved && p.draft.version === version)).sort((a, b) => a.draft.version - b.draft.version);
  // Another chat may have saved other rules under a number that was only in use here: those here move behind every number there is.
  let free = Math.max(...full.versions.map((v) => v.version), ...left.map((p) => p.draft.version));
  const past = left.map((p) => (!p.saved && full.versions.some((v) => v.version === p.draft.version) ? { ...p, draft: { ...p.draft, version: ++free } } : p)).sort((a, b) => a.draft.version - b.draft.version);
  state.cards = state.cards.filter((c) => !before.includes(c));
  const rules = old ? { ...card.draft, name: full.name, version: free + 1, changes: changesBetween({ ...storedCard(newest).draft, name: full.name }, { ...card.draft, name: full.name }) } : { ...card.draft, version, changes: [] }, made = put(state, { ...rules, id: newId(state) });
  if (old) { past.push({ draft: { ...storedCard(newest).draft, version }, saved: true }); past.sort((a, b) => a.draft.version - b.draft.version); }
  if (past.length) made.past = past.slice(-10);
  const first = full.versions.at(-1)!;
  if (item?.from) made.copy = { id: item.from.id, name: item.from.name, version: first.version, spec: first.spec };
  // One that has ended is over: its rules are here for a new strategy.
  if (item?.run?.status === "ended") return { ...cardData(made), hide };
  made.saved = { owner, strategy, version, latest: Math.max(...full.versions.map((v) => v.version)), ...(item?.from ? { copied: true as const } : {}), ...(item?.run ? { run: { id: item.run.id } } : {}) };
  return { ...cardData(made), hide };
}
