// The edits of a strategy for the list in its panel: those of this chat next to those that were saved.
import type { SavedStrategy } from "@4lpha/strategy-engine";
import { changesOfCard, changesOfRules, type Change } from "./brief";
import type { LabCardData } from "./state";

export type VersionRow = {
  version: number;
  changes: Change[];
  saved: boolean;
  /** When it was saved, as far as that is known. */
  at: number | null;
  /** `use`: the old rules as the next edit. `open`: what was saved, as it was. */
  act: "now" | "use" | "open";
};
/** `foreign`: another wallet saved this card, so for the one that is connected nothing of it is saved. */
export function versionRows(data: LabCardData, strategy: SavedStrategy | null, foreign = false): VersionRow[] {
  const saved = !foreign && data.saved?.version === data.version;
  const rows: VersionRow[] = [
    { version: data.version, changes: changesOfCard(data.changes, data.presets.find((p) => p.active)?.name), saved, at: null, act: "now" },
    ...(data.past ?? []).map((p): VersionRow => { const own = !foreign && p.saved === true; return { version: p.version, changes: changesOfCard(p.changes, p.preset), saved: own, at: null, act: own ? "open" : "use" }; }),
  ];
  for (const v of strategy?.versions ?? []) {
    // Another chat may have saved other rules under a number that is only in use here: only what is saved here is the same one.
    const here = rows.find((r) => r.saved && r.version === v.version);
    if (here) { if (v.changes?.length) here.changes = changesOfRules(v.changes); here.at = v.createdAt; } else rows.push({ version: v.version, changes: changesOfRules(v.changes ?? []), saved: true, at: v.createdAt, act: "open" });
  }
  const order = { now: 0, use: 1, open: 2 } as const;
  return rows.sort((a, b) => b.version - a.version || order[a.act] - order[b.act]);
}
