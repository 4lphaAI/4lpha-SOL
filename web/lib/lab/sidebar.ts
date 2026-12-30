// What the sidebar lists: the strategies of the signed-in wallet and of this browser, and the chats about something else.
import type { SavedStrategies } from "@4lpha/strategy-engine";
import type { LabCardData } from "./state";

export type ChatEntry = { id: string; title: string; updatedAt: number; cards: readonly LabCardData[] };
export type StrategyEntry = {
  key: string;
  name: string;
  /** Of the simulation that stands for it on its page. */
  returnPct: number | null;
  note: string | null;
  live: boolean;
  saved: { id: string; version: number } | null;
  /** The chat of this browser where it was worked on last. */
  chat: string | null;
  at: number;
};
const isOf = (d: LabCardData, s: SavedStrategies["strategies"][number]) => Boolean(d.saved) && (d.saved!.strategy === s.id || (s.run !== null && s.run.id === d.saved!.run?.id));

export function sidebarOf(chats: readonly ChatEntry[], mine: SavedStrategies | null): { strategies: StrategyEntry[]; chats: ChatEntry[] } {
  const sorted = [...chats].sort((a, b) => b.updatedAt - a.updatedAt), used = new Set<string>();
  const strategies = (mine?.strategies ?? []).map((s): StrategyEntry => {
    const newest = s.versions[0]!, { run } = s, chat = sorted.find((c) => c.cards.some((d) => isOf(d, s)));
    if (chat) used.add(chat.id);
    return { key: s.id, name: s.name, returnPct: run?.status === "running" ? run.returnPct : null, note: run ? (run.status === "ended" ? "ended" : null) : "saved", live: run?.status === "running", saved: { id: s.id, version: newest.version }, chat: chat?.id ?? null, at: Math.max(s.updatedAt, chat?.updatedAt ?? 0) };
  });
  const drafts = sorted.flatMap((c): StrategyEntry[] => {
    const last = c.cards.at(-1);
    // A chat about a strategy that is listed above; an older one about the same strategy stays a chat.
    if (!last || used.has(c.id) || mine?.strategies.some((s) => isOf(last, s))) return [];
    used.add(c.id);
    // Without a wallet nothing is known of what was saved.
    return [{ key: c.id, name: last.name, returnPct: null, note: last.saved && !mine ? "saved" : "draft", live: false, saved: null, chat: c.id, at: c.updatedAt }];
  });
  // What was worked on last comes first.
  return { strategies: [...drafts, ...strategies].sort((a, b) => b.at - a.at), chats: sorted.filter((c) => !used.has(c.id)) };
}
