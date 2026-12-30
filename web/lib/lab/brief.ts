// A strategy in a few lines, and what a version changed in a few words (docs/specs/strategy-builder.md section 17.1). Made
// from the rows and changes that code wrote, so a card this browser kept from before reads like a new one.
import type { RuleChange } from "@4lpha/strategy-engine";
import { ruleLabel } from "./draft";
import type { LabCardData } from "./state";

const NOT_YET = "Not chosen yet";
/** "At most 2" goes on in a sentence as "at most 2"; "RSI 14" and "SOL" stay. */
const inside = (s: string): string => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
/** Leaves out the side notes in brackets: the mirrored rule for shorts, how long a rule still counts, the share of margin. */
export function bare(text: string): string {
  let out = "", depth = 0, skip = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "(") { depth++; if (!skip && /^\((?:short: |still counts|[\d.,]+ % of margin)/.test(text.slice(i))) { skip = depth; out = out.trimEnd(); } }
    if (!skip) out += text[i];
    if (text[i] === ")") { if (skip === depth) skip = 0; depth--; }
  }
  return out;
}

export type BriefLine = { label: string; text: string; /** Nothing chosen here yet. */ open?: true };
export function brief(data: Pick<LabCardData, "rows" | "presets" | "question"> & Partial<Pick<LabCardData, "symbols">>): BriefLine[] {
  const row = (path: string) => data.rows.find((r) => r.path === path)?.text;
  const setups: string[][] = [];
  for (const r of data.rows) if (r.path.startsWith("entry.")) { const text = inside(bare(r.text)); if (r.label === "And" && setups.length) setups.at(-1)!.push(text); else setups.push([text]); }
  const side = row("direction"), all = row("universe") ?? NOT_YET, names = all.split(", "), kinds = /(?:^| )all (?:\d+ )?(?:markets|coins|stocks)(?!\p{L})/iu.test(all), candles = row("timeframe");
  const markets = all === NOT_YET ? "a market not chosen yet" : all.startsWith("Top ") ? inside(names[0]!) : kinds ? (all.length > 60 && data.symbols ? `${data.symbols.length} markets` : all) : names.length > 4 ? `${names.length} markets` : all;
  const when = setups.map((s) => s.join(" and ")).join("; or ");
  // The other end of a ranking has a name: "shorts the 5 weakest". With a second rule, that one is mirrored too.
  const other = side === "Long and short" && setups.length === 1 && setups[0]!.length === 1 ? data.rows.filter((r) => r.path.startsWith("entry.")).map((r) => /\(short: (?:one of )?(the(?: \d+)? (?:strongest|weakest))\)/.exec(r.text)?.[1]).find((x) => x !== undefined) : undefined;
  const lines: BriefLine[] = [{
    label: side === "Long only" ? "Buys" : side === "Short only" ? "Shorts" : "Trades",
    text: `${markets}${when ? ` when ${when}` : ", opening rule not chosen yet"}${candles ? `, on ${candles} candles` : ""}${other ? `; shorts ${other}` : side === "Long and short" ? "; shorts on the opposite" : ""}`,
    ...(all === NOT_YET || !when || side === NOT_YET ? { open: true as const } : {}),
  }];

  const preset = data.presets.find((p) => p.active), exit = (name: string) => { const t = row(`exit.${name}`); return t === undefined ? undefined : bare(t).replace(/ of price$/, ""); };
  const stop = exit("stop"), stops = stop !== undefined && stop !== "None", locks = exit("locks"), target = exit("takeProfit"), trail = exit("trail"), longest = exit("maxHoldHours"), flat = exit("closeIfFlatHours"), first = /up ([\d.]+)/.exec(locks ?? "")?.[1];
  const ways = [
    ...(stops ? [`stop ${stop}`] : []), ...(target ? [`take profit ${target}`] : []), ...(trail ? [`trailing stop ${trail.replace(" of price", "")}`] : []),
    ...(locks ? [first ? (locks.includes("entry price") ? `stop to the entry price at +${first} %` : `keeps gains from +${first} %`) : "keeps gains"] : []),
    ...(longest ? [`out ${inside(longest)}`] : []), ...(flat ? [`out if ${inside(flat)}`] : []), ...data.rows.filter((r) => r.path.startsWith("exit.when")).map((r) => `closes when ${inside(bare(r.text))}`),
  ];
  lines.push(preset ? { label: "Exits", text: `${preset.name}: ${inside(preset.line)}` }
    : ways.length ? { label: "Exits", text: `${ways.join(", ")}${stops ? "" : ", no stop loss"}`.replace(/^./, (x) => x.toUpperCase()) }
    // Asked now, or right after what is asked now.
    : data.question ? { label: "Exits", text: NOT_YET, open: true } : { label: "Exits", text: "Nothing closes a position by itself" });
  const size = row("sizing"), most = row("limits.maxPositions");
  if (size) lines.push({ label: "Size", text: `${size.replace(" leverage", "")}${most ? `, ${inside(most)}` : ""}` });
  return lines;
}

/** One thing a version changed. Without `to`: the words are too long for a line, or the rule is gone (`gone`). */
export type Change = { label: string; from?: string; to?: string; gone?: true };
const LONG = 30;
const change = (label: string, before: string | null, after: string | null): Change => {
  if (after === null) return { label, gone: true };
  // "30 % of equity each, 1x leverage" to "..., 3x leverage" is one number.
  const lever = (s: string | null) => /^(.*?)([\d.]+x) leverage$/.exec(s ?? ""), a = lever(before), b = lever(after);
  if (label === "Size" && a && b && a[1] === b[1]) return { label: "Leverage", from: a[2]!, to: b[2]! };
  const plain = (s: string) => bare(s).replace(/ of price$/, "").replace(/^After /, ""), from = before === null ? undefined : plain(before), to = plain(after);
  return to.length > LONG ? { label } : { label, ...(from !== undefined && from.length <= LONG ? { from } : {}), to };
};
const EXITS = new Set(["Stop loss", "Take profit", "Trailing stop", "Keep gains", "Close after", "Close if flat", "Close when"]);
/** What a card of the chat says about its last change. `preset`: the name of the exit it has now; taking one is one change, not three. */
export function changesOfCard(list: LabCardData["changes"], preset: string | null = null): Change[] {
  const exits = list.filter((c) => EXITS.has(c.label));
  if (preset && exits.length > 1) return [{ label: "Exits", to: preset }, ...changesOfCard(list.filter((c) => !EXITS.has(c.label)))];
  const own = list.filter((c) => !c.follows);
  return (own.length ? own : list).map((c) => change(c.label, c.before === "None" ? null : c.before, c.after === "Removed" || c.after === "None" ? null : c.after));
}
/** What the lab says about a saved version. */
export const changesOfRules = (list: readonly RuleChange[]): Change[] => list.map((c) => change(ruleLabel(c.path), c.before === "None" ? null : c.before, c.after === "None" ? null : c.after));
export const changeText = (c: Change): string => (c.gone ? `${c.label} removed` : c.to === undefined ? `${c.label} changed` : c.from === undefined ? `${c.label} ${c.to}` : `${c.label} ${c.from} to ${c.to}`);
