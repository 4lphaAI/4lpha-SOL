// What can happen to a card, from a tap or from the chat: one place for the lock, the hourly limits and what is counted.
import { parseSpec, TEMPLATES, TIMEFRAMES, type Activity, type Spec, type Timeframe } from "@4lpha/strategy-engine";
import { spendHourly, refundHourly } from "../copilot/http";
import { fetchActivity, LabError } from "./client";
import { answer, apply, changesBetween, checked, closeGap, draftOf, locked, nameFor, type Draft, type Edit } from "./draft";
import { cardData, cardOf, newId, nextNumber, pastOf, put, type LabCardData, type LabState, type StoredCard } from "./state";

/** Cards walked over the last 30 days an hour, for a person and for an address: one for each change of a card. */
export const HOURLY = 120;
/** Reading a wallet is up to seven requests to Phoenix. */
export const HOURLY_WALLETS = 10;
const LIMITS = { runs: ["lab", HOURLY, "cards"], wallets: ["lab:w", HOURLY_WALLETS, "wallets"] } as const;
/** Whose limit it counts for: the signed-in wallet or the chat, and the address behind it. */
export type Who = { person: string; ip: string };
export async function counted<T>(who: Who, runs: number, work: () => Promise<{ data: T; cached: boolean }>, of: keyof typeof LIMITS = "runs"): Promise<T> {
  const [kind, most, things] = LIMITS[of];
  const spent: string[] = [], back = () => { for (const k of spent) refundHourly(k, runs); };
  for (const k of [`${kind}:p:${who.person}`, `${kind}:ip:${who.ip}`]) {
    if (!spendHourly(k, runs, most)) { back(); throw new LabError("limit", `That is ${most} ${things} in an hour. Try again a little later.`); }
    spent.push(k);
  }
  // A result that was already known, or one that never started, costs nothing. One that ran over its time does.
  try { const { data, cached } = await work(); if (cached) back(); return data; } catch (e) { if (!(e instanceof LabError && (e.code === "too_slow" || e.code === "timeout"))) back(); throw e; }
}
/** How often the rules on a card would have opened a position in the last 30 days. Null when that cannot be said. */
export async function activity(state: LabState, card: StoredCard, who: Who): Promise<Activity | null> {
  const { draft } = card, parsed = checked(draft);
  if (card.activity) return card.activity;
  if (locked(draft) || !parsed.ok) return null;
  try {
    const got = await counted(who, 1, () => fetchActivity(parsed.spec));
    // The card may have changed meanwhile, in place or by a new one from the chat.
    if ((cardOf(state, draft.id) ?? card).draft === draft) card.activity = got;
    return got;
  } catch { return null; }
}

export type Tap =
  | { action: "answer"; question: string; option: string } | { action: "gap"; gap: string; nearest: boolean } | { action: "add" | "remove"; path: string }
  | { action: "preset"; preset: string } | { action: "timeframe"; timeframe: Timeframe } | { action: "leverage"; leverage: number }
  | /** Back to the rules of a version before this one. */ { action: "back"; to: number };

const TAPPED_LEVERAGE = [1, 2, 3, 5, 10];
/** Reads a tap from the browser. Everything in it is an id or one of a few fixed choices. */
export function readTap(x: Record<string, unknown>): Tap | null {
  const id = (v: unknown): v is string => typeof v === "string" && v.length > 0 && v.length <= 120;
  switch (x.action) {
    case "answer": return id(x.question) && id(x.option) ? { action: "answer", question: x.question, option: x.option } : null;
    case "gap": return id(x.gap) ? { action: "gap", gap: x.gap, nearest: x.nearest === true } : null;
    case "add": case "remove": return id(x.path) && /^(?:entry\.\d\.\d|exit\.when\.\d|exit\.(?:stop|takeProfit|trail|locks|maxHoldHours|closeIfFlatHours))$/.test(x.path) ? { action: x.action, path: x.path } : null;
    case "preset": return id(x.preset) ? { action: "preset", preset: x.preset } : null;
    case "timeframe": return typeof x.timeframe === "string" && Object.hasOwn(TIMEFRAMES, x.timeframe) ? { action: "timeframe", timeframe: x.timeframe as Timeframe } : null;
    case "leverage": return typeof x.leverage === "number" && TAPPED_LEVERAGE.includes(x.leverage) ? { action: "leverage", leverage: x.leverage } : null;
    case "back": return typeof x.to === "number" && Number.isInteger(x.to) ? { action: "back", to: x.to } : null;
    default: return null;
  }
}

export function change(card: Pick<StoredCard, "draft" | "past">, tap: Tap): Draft | null {
  const d = card.draft, one = (e: Edit, by: "tap" | "preset" = "tap") => apply(d, e, by);
  switch (tap.action) {
    case "answer": return answer(d, tap.question, tap.option);
    case "gap": return closeGap(d, tap.gap, tap.nearest);
    case "add": return one({ accept: tap.path });
    case "remove": return one(tap.path.startsWith("exit.") && !tap.path.startsWith("exit.when") ? { clear: tap.path.slice(5) as "stop" } : { drop: tap.path });
    case "preset": return one({ set: "preset", id: tap.preset }, "preset");
    case "timeframe": return one({ set: "timeframe", value: tap.timeframe });
    case "leverage": return one({ set: "leverage", value: tap.leverage });
    case "back": { const p = card.past?.find((x) => x.draft.version === tap.to); return p ? { ...structuredClone(p.draft), id: d.id } : null; }
  }
}

/** One tap on a card. Null when the card is not known any more. */
export function tapCard(state: LabState, id: string, version: number, tap: Tap, list?: unknown): { card: LabCardData; /** Nothing was done: the picture was an old one. */ stale?: true } | null {
  const card = cardOf(state, id, list);
  if (!card) return null;
  // The picture in the browser is older than the card: show the card as it is instead of changing something unseen.
  if (card.draft.version !== version) return { card: cardData(card, { error: "This card had changed. Here is the latest version." }), stale: true };
  const next = change(card, tap);
  if (!next) return { card: cardData(card, { error: "That choice is not on this card any more." }) };
  const named = tap.action === "back" || card.saved || card.draft.name !== nameFor(card.draft) ? (card.saved ? card.draft.name : next.name) : nameFor(next);
  const after: Draft = { ...next, name: named, version: nextNumber(card), changes: changesBetween(card.draft, { ...next, name: named }) };
  card.past = pastOf(card);
  card.draft = after; card.activity = null;
  return { card: cardData(card) };
}

/** A ranking of five and five cannot be made of BTC and ETH: it keeps its own markets. */
export const trades = (spec: Spec, universe: Spec["universe"]): boolean => !spec.entry.flat().some((c) => c.block === "top_bottom") || parseSpec({ ...spec, universe }).ok;
/** A ready strategy as a new card, with the markets and candles the user asked for. */
export function useTemplate(state: LabState, templateId: string): StoredCard | null {
  const found = TEMPLATES.find((t) => t.id === templateId);
  if (!found) return null;
  let d = draftOf(found.spec, newId(state), "template", found.id);
  if (state.wish?.universe && trades(found.spec, state.wish.universe)) d = apply(d, { set: "universe", value: state.wish.universe }, "you");
  if (state.wish?.timeframe) d = apply(d, { set: "timeframe", value: state.wish.timeframe }, "you");
  return put(state, d);
}
