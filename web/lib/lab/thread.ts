// Where a strategy card stands in a chat, and what is left of it when it changes (docs/specs/strategy-builder.md section
// 17.1). Pure: the chat hands its items in and gets them back.
import type { Item } from "@/components/copilot/Copilot";
import type { LabTap } from "@/components/strategy/LabCard";
import type { LabCardData } from "./state";

type Block = Extract<Item, { kind: "block" }>;
export type LabLog = Extract<Item, { kind: "lab_log" }>;
const isCard = (x: Item | undefined): x is Block => x?.kind === "block" && x.blockType === "lab_card";
/** A card that this browser kept from an older build gets the fields it does not have yet. */
export const cardIn = (x: Item | undefined): LabCardData | null => { const d = isCard(x) ? (x.data as LabCardData) : null; return d && (d.saved === undefined || d.activity === undefined) ? { ...d, saved: d.saved ?? null, activity: d.activity ?? null, same: d.same ?? false } : d; };
/** Card ids start over when a chat lost its session on the server, so the list they are from belongs to them. */
export const keyOf = (d: LabCardData): string => `${d.list ?? ""}/${d.id}`;
const sameCard = (a: LabCardData, b: LabCardData): boolean => a.id === b.id && (a.list === undefined || b.list === undefined || a.list === b.list);
export const cardsIn = (items: readonly Item[]): LabCardData[] => items.flatMap((x) => cardIn(x) ?? []);
/** The card on show: the one that was opened, else the last one of the chat. */
export const cardShown = (items: readonly Item[], key: string | null): LabCardData | null => {
  const cards = cardsIn(items);
  return cards.findLast((d) => keyOf(d) === key) ?? cards.at(-1) ?? null;
};

/** `turn`: the message of the user it belongs to; a tap moves the card, not this. */
const block = (id: string, data: LabCardData, turn?: string): Item => ({ id, kind: "block", namespace: "sigma", blockType: "lab_card", version: 1, data, ...(turn ? { turn } : {}) });
const turnNow = (items: readonly Item[]): string | undefined => items.findLast((x) => x.kind === "user")?.id;
/** What only this browser knows of a card stays with it: the switch, and what was counted for the same version. */
const joined = (next: LabCardData, old: LabCardData): LabCardData => ({ ...next, activity: next.activity ?? (next.version === old.version ? old.activity : null), ...((next.hide ?? old.hide) === undefined ? {} : { hide: next.hide ?? old.hide }) });
/** Sigma's sentence about a card goes above it: the card is what the user goes on with. */
export function withText(items: readonly Item[], text: Item): Item[] {
  return isCard(items.at(-1)) ? [...items.slice(0, -1), text, items.at(-1)!] : [...items, text];
}
/** A card from Sigma's answer. The same card moves down to the message that changed it. */
export function withCard(items: readonly Item[], data: LabCardData, id: string): Item[] {
  const old = cardsIn(items).findLast((d) => sameCard(d, data));
  return [...items.filter((x) => { const d = cardIn(x); return !d || !sameCard(d, data); }), block(id, old ? joined(data, old) : data, turnNow(items))];
}
/** The chat up to a message that is written again. A card from before it was only moved down by a tap, so it stays. */
export function cutAfter(items: readonly Item[], at: number): Item[] {
  const before = new Set(items.slice(0, at).filter((x) => x.kind === "user").map((x) => x.id));
  return [...items.slice(0, at + 1), ...items.slice(at + 1).filter((x) => isCard(x) && x.turn !== undefined && before.has(x.turn))];
}

export type Tapped = { card?: LabCardData; error?: string; /** Nothing was done, the picture was an old one. */ stale?: boolean };
/** The answer to a tap. A new version goes to the end of the chat, with a line for what was picked, so that no sentence above it speaks of an older state. */
export function withTap(items: readonly Item[], card: LabCardData, { card: next, error, stale }: Tapped, picked: string | null, ids: { log: string; card: string }): Item[] {
  const at = items.findLastIndex((x) => { const d = cardIn(x); return d !== null && sameCard(d, card); }), old = cardIn(items[at]);
  if (!old) return [...items];
  const here = (data: LabCardData) => items.map((x, i) => (i === at ? { ...(x as Block), data } : x));
  if (!next) return here({ ...old, error: error ?? null });
  // A change typed in the chat meanwhile is newer than the answer to this tap.
  if (next.version < old.version) return [...items];
  if (next.version === old.version) return here(joined(next, old));
  if (stale) return here(joined(next, old));
  return [...items.slice(0, at), ...items.slice(at + 1), ...(picked ? [{ id: ids.log, kind: "lab_log" as const, card: old.id, text: picked }] : []), block(ids.card, joined(next, old), (items[at] as Block).turn ?? turnNow(items.slice(0, at)))];
}
/** A card that was saved or simulated: the same card with where it is kept. */
export function withKept(items: readonly Item[], card: LabCardData): Item[] {
  return items.map((x) => {
    const old = cardIn(x);
    if (!old || !sameCard(old, card) || card.version < old.version) return x;
    return { ...(x as Block), data: joined(card, old) };
  });
}
/** What was found out about a card, or set on it, after it was drawn. Only for the version it is about. */
export const withMore = (items: readonly Item[], card: LabCardData, more: Pick<Partial<LabCardData>, "activity" | "hide">): Item[] => items.map((x) => {
  const old = cardIn(x);
  return old && sameCard(old, card) && old.version === card.version ? { ...(x as Block), data: { ...old, ...more } } : x;
});
/** A saved strategy that was put into the chat. One that is there already as it is only comes on show. `said`: the message that the server wrote down for it, null when it has that one already. */
export function withOpened(items: readonly Item[], card: LabCardData, said: string | null, ids: { user: string; card: string }): Item[] {
  const here = cardsIn(items).findLast((d) => d.version === card.version && d.saved?.strategy !== undefined && d.saved.strategy === card.saved?.strategy && d.saved.version === card.version);
  if (here && sameCard(here, card) && said === null) return withKept(items, card);
  // There is one card for a strategy.
  return [...items.filter((x) => { const old = cardIn(x); return !(old?.saved?.strategy !== undefined && old.saved.strategy === card.saved?.strategy); }), ...(said === null ? [] : [{ id: ids.user, kind: "user" as const, text: said }]), block(ids.card, here ? joined(card, here) : card, said === null ? turnNow(items) : ids.user)];
}

/** What a tap did, in the words that stood on the button. Null for one that makes no new version. */
export function pickedText(card: LabCardData, tap: LabTap): string | null {
  const row = card.rows.find((r) => r.path === tap.path), gap = card.gaps.find((g) => g.id === tap.gap);
  switch (tap.action) {
    // "Swing: Stop at 8 %, ..." is on the card a line further down.
    case "answer": { const o = card.question?.options.find((x) => x.id === tap.option); return o ? `You picked ${o.label.split(": ")[0]}` : null; }
    case "gap": return !gap ? null : tap.nearest && gap.near ? `You picked ${gap.near}` : `You left out "${gap.words}"`;
    case "add": { const i = card.ideas.find((x) => x.path === tap.path); return i ? `You added: ${i.text}` : null; }
    case "remove": return row ? `You removed ${row.label}: ${row.text}` : null;
    case "preset": { const p = card.presets.find((x) => x.id === tap.preset); return p ? `You picked ${p.name}` : null; }
    case "timeframe": return `You picked ${String(tap.timeframe)} candles`;
    case "leverage": return `You picked ${String(tap.leverage)}x leverage`;
    case "back": return "You went back to earlier rules";
    default: return null;
  }
}
