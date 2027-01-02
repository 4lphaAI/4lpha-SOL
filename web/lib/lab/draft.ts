// A strategy card in the making: the spec's fields, where each one came from, and what still has to be asked. Every change
// is an `Edit` that code applies; a tap in the chat names an edit by its id and never carries a value.
import { groupsOf } from "./groups";
import { read } from "./text";
import {
  BLOCKS, blockDef, candidates, COINS, conditionText, describeCard, EXIT_PRESETS, isBlock, leverageOf, MARKETS, MAX_LEVERAGE, MAX_POSITIONS, parseSpec, presetLine, presetOf, turned, withLeverage, withPreset,
  type BlockName, type Condition, type Direction, type Exit, type ExitCondition, type Lang, type Limits, type Parsed, type Problem, type Sizing, type Spec, type Timeframe, type Universe,
} from "@4lpha/strategy-engine";

/** `you`: in the user's words. `sigma`: the model's idea, off until accepted. `tap`: picked on the card. */
export type Source = "copied" | "you" | "default" | "sigma" | "template" | "tap" | "preset";
type Origin = { source: Source; words?: string; /** Settings the user did not give: "period 14". */ assumed?: readonly string[] };
/**
 * `carried`: the card trades the other way now, and whether this rule turns around with it is still asked.
 * `wrote`: it kept its words when the card changed sides; this is the side they were written for.
 */
type Carried = { carried?: true; wrote?: Direction };
export type DraftCondition = { condition: Condition; on: boolean } & Origin & Carried;
export type DraftSignal = { condition: ExitCondition } & Origin & Carried;

export type Edit =
  | { set: "universe"; value: Universe } | { set: "timeframe"; value: Timeframe } | { set: "direction"; value: Direction; /** What the words say about the rules: see turnTo. */ rules?: "turned" | "written" | "ask" }
  /** The answer for the rules that a card took along when it changed sides. */
  | { rules: "turned" | "written" }
  /** Percent of price; the card's own unit is worked out from it. */
  | { set: "stop" | "takeProfit" | "trail"; pct: number }
  | { set: "leverage"; value: number } | { set: "sizing"; value: Sizing } | { set: "marginPct"; value: number }
  | { set: "limits"; value: Partial<Limits> } | { set: "exit"; value: Partial<Omit<Exit, "when" | "unit">> } | { set: "preset"; id: string }
  | { set: "at"; path: string; value: number | string | readonly string[] }
  | { add: Condition } | { addExit: ExitCondition } | { accept: string; assumed?: string } | { drop: string } | { clear: keyof Omit<Exit, "unit"> } | { settle: string }
  /** The rules were about closing, not opening. */
  | { toExit: true };
export type Option = { id: string; label: string; edits: readonly Edit[] };
export type Question = { id: string; text: string; options: readonly Option[] };
export type Gap = { id: string; words: string; name: string; near?: { label: string; condition: Condition } };

export type Draft = {
  id: string;
  version: number;
  name: string;
  universe: Universe | null;
  timeframe: Timeframe;
  direction: Direction | null;
  /** How the rules were read while the direction is still asked ("bán khi RSI trên 70"). */
  leaning?: Direction;
  entry: DraftCondition[][];
  exit: Omit<Exit, "when">;
  signals: DraftSignal[];
  sizing: Sizing;
  limits: Limits;
  /** By the paths of the spec: `universe`, `exit.stop`, `sizing`, `limits.maxPositions`. */
  origin: Record<string, Origin>;
  gaps: Gap[];
  /** Asked because of the user's words; what the card itself lacks is worked out by `lacks`. */
  questions: Question[];
  settled: string[];
  /** `follows`: only reads differently because something else changed, like the price move of a stop at another leverage. */
  changes: { label: string; before: string; after: string; follows?: true }[];
  template?: string;
};

export const MOST_POSITIONS = 3;
const DEFAULT_MARGIN = 30;
/** A share for each position that fits, with room for fees. */
export const fairShare = (positions: number) => Math.min(DEFAULT_MARGIN, Math.floor(95 / positions));

// ---- The strongest and the weakest few (section 22) ----

type Ranked = { path: string; count: number; condition: Condition; words?: string };
/** The ranking a card opens by. */
export function rankingOf(d: Pick<Draft, "entry">): Ranked | null {
  for (const [i, s] of d.entry.entries()) for (const [j, c] of s.entries()) if (c.on && c.condition.block === "top_bottom") return { path: `entry.${i}.${j}`, count: Number(c.condition.params.count), condition: c.condition, ...(c.words ? { words: c.words } : {}) };
  return null;
}
const MOST_RANKED = 15;
/** Enter in the first 5, leave after the first 8: half as many more, as far as the markets go. */
export function wider(count: number, d: Pick<Draft, "universe">): number {
  const half = d.universe ? Math.floor((d.universe.kind === "scan" ? Math.min(d.universe.top, candidates({ universe: d.universe }).length) : d.universe.symbols.length) / 2) : MOST_RANKED;
  return Math.max(count, Math.min(MOST_RANKED, half, count + Math.ceil(count / 2)));
}
const placesFor = (count: number, side: Direction | null): Pick<Limits, "maxPositions" | "maxSameSide"> => (side === "both" ? { maxPositions: Math.min(MAX_POSITIONS, 2 * count), maxSameSide: Math.min(MAX_POSITIONS / 2, count) } : { maxPositions: Math.min(MAX_POSITIONS, count) });
const besideCount = (c: Condition): string => { const { count: _, ...rest } = c.params; return JSON.stringify(rest, Object.keys(rest).sort()); };
/** "Short the 5 strongest" sells the strong. Where the words name one group, the side of the card says which way it runs. */
export function aim(c: Condition, words: string | undefined, side: Direction): Condition {
  const g = c.block === "top_bottom" && words ? groupsOf(read(words)) : null;
  if (!g) return c;
  const mode = side === "both" ? (g.strong !== null && g.weak !== null ? g.against : c.params.mode === "against") : (g.strong !== null && g.weak !== null) ? g.against : (g.strong !== null) !== (side === "long");
  return { ...c, params: { ...c.params, mode: mode ? "against" : "with" } };
}
/**
 * A ranking stands on a card more than once: as the rule to open, as the rule to close, as the number of places. What was
 * worked out from it, or was left as it was, goes along when it changes; what the user set otherwise stays.
 */
export function followRanking(before: Draft, d: Draft): Draft {
  const was = rankingOf(before), now = rankingOf(d);
  if (!now) return d;
  const old = was && placesFor(was.count, before.direction), places = placesFor(now.count, d.direction), limits: { -readonly [K in keyof Limits]: Limits[K] } = { ...d.limits }, free = d.origin["limits.maxPositions"]?.source === "default";
  if (free || (old && before.limits.maxPositions === old.maxPositions && d.limits.maxPositions === old.maxPositions)) limits.maxPositions = places.maxPositions;
  // Half of the places for each side, also when the user gave another number of them.
  const own = d.origin["limits.maxSameSide"]?.source;
  if (d.limits.maxSameSide === undefined ? own === undefined : own === "default" || (old !== null && before.limits.maxSameSide === old.maxSameSide && d.limits.maxSameSide === old.maxSameSide)) {
    if (places.maxSameSide === undefined) { delete limits.maxSameSide; delete d.origin["limits.maxSameSide"]; }
    else { limits.maxSameSide = Math.min(places.maxSameSide, Math.ceil(limits.maxPositions / 2)); d.origin["limits.maxSameSide"] ??= { source: "default" }; }
  }
  d.limits = limits;
  if (was) d.signals = d.signals.map((s) => {
    if (s.condition.block !== "top_bottom" || s.condition.is !== "gone" || besideCount(s.condition) !== besideCount(was.condition)) return s;
    // "Make it 3 and 3, and leave after the top 5": that five was said just now.
    const own = Number(s.condition.params.count), fresh = s.source === "you" && s.words !== undefined && !before.signals.some((x) => x.words === s.words), count = fresh ? Math.max(own, now.count) : own === was.count ? now.count : own === wider(was.count, before) ? wider(now.count, d) : Math.max(own, now.count);
    return { ...s, condition: { ...s.condition, params: { ...now.condition.params, count } } };
  });
  refit(d);
  return d;
}

export function emptyDraft(id: string): Draft {
  return {
    id, version: 1, name: "Strategy", universe: null, timeframe: "4h", direction: null, entry: [], exit: { unit: "price" }, signals: [],
    sizing: { marginPct: DEFAULT_MARGIN, leverage: 1 }, limits: { maxPositions: MOST_POSITIONS },
    origin: { timeframe: { source: "default" }, sizing: { source: "default" }, "limits.maxPositions": { source: "default" } }, gaps: [], questions: [], settled: [], changes: [],
  };
}
export function draftOf(spec: Spec, id: string, source: Source, template?: string): Draft {
  const { when, ...exit } = spec.exit;
  const origin: Record<string, Origin> = {};
  for (const { path } of describeCard(spec)) if (!/^(entry|exit\.when)\./.test(path)) origin[path] = { source };
  return {
    ...emptyDraft(id), name: spec.name, universe: spec.universe, timeframe: spec.timeframe, direction: spec.direction, exit, sizing: spec.sizing, limits: spec.limits, origin,
    entry: spec.entry.map((s) => s.map((condition) => ({ condition, on: true, source }))), signals: (when ?? []).map((condition) => ({ condition, source })), ...(template ? { template } : {}),
  };
}

/** The spec as it stands, for the validator: conditions that are off are left out. */
export function rawSpec(d: Draft): unknown {
  const entry = d.entry.map((s) => s.filter((c) => c.on).map((c) => c.condition)).filter((s) => s.length);
  return { schema: 1, name: d.name, universe: d.universe, timeframe: d.timeframe, direction: d.direction, entry, exit: { ...d.exit, ...(d.signals.length ? { when: d.signals.map((s) => s.condition) } : {}) }, sizing: d.sizing, limits: d.limits };
}
export const checked = (d: Draft): Parsed => parseSpec(rawSpec(d));
/** For words only: what is missing is filled with something that reads well and never runs. */
const readable = (d: Draft): Spec => ({ ...(rawSpec(d) as Spec), universe: d.universe ?? { kind: "list", symbols: ["BTC"] }, direction: d.direction ?? d.leaning ?? "long" });

export const closes = (d: Draft) => Boolean(d.exit.stop || d.exit.takeProfit !== undefined || d.exit.trail || d.exit.locks || d.exit.maxHoldHours !== undefined || d.exit.closeIfFlatHours !== undefined || d.signals.length);
const list = (...symbols: ("BTC" | "ETH" | "SOL")[]): Edit => ({ set: "universe", value: { kind: "list", symbols } });

const FIELD: Record<string, string> = {
  "universe.top": "Number of coins", "limits.maxPositions": "Positions at once", "exit.stop.pct": "Stop loss", "exit.stop.atr": "Stop loss", "exit.takeProfit": "Take profit", "exit.trail.pct": "Trailing stop",
  "sizing.leverage": "Leverage", "sizing.maxLeverage": "Leverage", "sizing.marginPct": "Size of each position", "sizing.marginUsd": "Size of each position", "sizing.riskPct": "Risk of each position",
};
function askAbout(p: Problem, d: Draft): Question {
  const setting = /\.params\.(\w+)$/.exec(p.path)?.[1], at = /^entry\.(\d+)\.(\d+)/.exec(p.path);
  // Paths count only the conditions that are on; the draft also holds the others.
  const setups = d.entry.map((s, i) => ({ i, on: s.flatMap((c, j) => (c.on ? [j] : [])) })).filter((s) => s.on.length);
  const setup = at ? setups[Number(at[1])] : undefined, place = setup ? `entry.${setup.i}.${setup.on[Number(at![2])]}` : null;
  const path = place && at ? place + p.path.slice(at[0].length) : p.path;
  const signal = /^exit\.when\.(\d+)/.exec(p.path);
  const block = place ? d.entry[setup!.i]![setup!.on[Number(at![2])]!]!.condition.block : signal ? d.signals[Number(signal[1])]?.condition.block ?? null : null;
  const options: Option[] = [];
  if (p.nearest !== undefined) {
    // A window that no bar closes in needs a shorter timeframe for the whole card.
    const whole = block === "session" && /^\d+[mhd]$/.test(String(p.nearest));
    options.push({ id: "nearest", label: `Use ${p.nearest}`, edits: [whole ? { set: "timeframe", value: p.nearest as Timeframe } : { set: "at", path, value: p.nearest }] });
  }
  if (p.path === "sizing.riskPct" && !d.exit.stop) options.push(...[3, 5].map((pct): Option => ({ id: `stop${pct}`, label: `Stop at ${pct} %`, edits: [{ set: "stop", pct }] })), { id: "plain", label: `${fairShare(d.limits.maxPositions)} % of equity each instead`, edits: [{ set: "sizing", value: { marginPct: fairShare(d.limits.maxPositions), leverage: 1 } }] });
  // Volume is not recorded for stocks and gold: the rule stays and they go. A card without any coin gets all of them.
  const coins = block === "volume_spike" && !setting && d.universe?.kind === "list" ? d.universe.symbols.filter((x) => MARKETS[x].kind === "crypto") : [];
  const watches = place ? d.entry[setup!.i]![setup!.on[Number(at![2])]!]!.condition.symbol : signal ? d.signals[Number(signal[1])]?.condition.symbol : undefined;
  if (block === "volume_spike" && !setting && watches === undefined) options.push({ id: "coins", label: !coins.length ? `Trade all ${COINS.length} coins instead` : coins.length > 4 ? `Trade only the ${coins.length} coins` : `Trade only ${coins.join(", ")}`, edits: [{ set: "universe", value: { kind: "list", symbols: coins.length ? coins : [...COINS] } }] });
  if (place) options.push({ id: "drop", label: "Remove this rule", edits: [{ drop: place }] });
  if (signal) options.push({ id: "drop", label: "Remove this signal", edits: [{ drop: `exit.when.${signal[1]}` }] });
  if (p.path === "exit.stop.pct" || p.path === "exit.stop.atr") options.push({ id: "none", label: "No stop", edits: [{ clear: "stop" }] });
  const what = FIELD[p.path] ?? (block ? `${upper(BLOCK_NAMES[block])}${setting ? `, ${setting}` : ""}` : "This card");
  return { id: `fix:${p.path}`, text: `${what}: ${p.message}.`, options };
}
const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const BLOCK_NAMES: Record<BlockName, string> = {
  ma_cross: "average cross", ma_order: "average trend", price_vs_ma: "price against average", swing_trend: "highs and lows", macd_cross: "MACD cross", macd_side: "MACD side", rsi_turn: "RSI turn",
  rsi_level: "RSI level", breakout: "breakout", band_break: "band break", band_squeeze: "squeeze", atr_calm: "calm market", adx: "ADX", volume_spike: "volume spike", candle: "candle", price_move: "price move",
  leader: "strongest market", top_bottom: "strongest and weakest", vs_basket: "strength against the group", funding: "funding", session: "time window",
};

/** What the card itself still needs before it can run, most basic first. */
export function lacks(d: Draft): Question | null {
  if (!d.universe && rankingOf(d)) return { id: "universe", text: "Which markets should it rank? Pick all coins, or type their names.", options: [{ id: "all", label: `All ${COINS.length} coins`, edits: [{ set: "universe", value: { kind: "list", symbols: [...COINS] } }] }] };
  if (!d.universe) return { id: "universe", text: "Which market should it trade?", options: [
    { id: "btc", label: "BTC", edits: [list("BTC")] }, { id: "eth", label: "ETH", edits: [list("ETH")] }, { id: "sol", label: "SOL", edits: [list("SOL")] },
    { id: "three", label: "BTC, ETH and SOL", edits: [list("BTC", "ETH", "SOL")] }, { id: "all", label: `All ${COINS.length} coins`, edits: [{ set: "universe", value: { kind: "scan", top: COINS.length, rankBy: "volume" } }] },
  ] };
  if (!d.direction) return { id: "direction", text: "Which way should it trade?", options: [
    { id: "long", label: "Long only", edits: [{ set: "direction", value: "long" }] }, { id: "short", label: "Short only", edits: [{ set: "direction", value: "short" }] }, { id: "both", label: "Both ways", edits: [{ set: "direction", value: "both" }] },
  ] };
  if (!d.entry.some((s) => s.some((c) => c.on))) return { id: "entry", text: "When should it open a position?", options: d.entry.flatMap((s, i) => s.map((c, j): Option => ({ id: `use${i}${j}`, label: `When ${conditionText(c.condition, readable(d))}`, edits: [{ accept: `entry.${i}.${j}` }] }))).slice(0, 4) };
  const ranked = rankingOf(d);
  // A coin that is no longer one of the strongest would stay until its stop, and keep the place of the next one.
  const stopOnly = ranked !== null && !d.signals.length && d.exit.stop !== undefined && Object.keys(d.exit).every((k) => k === "unit" || k === "stop");
  if ((!closes(d) || stopOnly) && !d.settled.includes("close")) {
    const first = d.entry.flat().find((c) => c.on && blockDef(c.condition.block).decides(c.condition.params));
    const out = ranked && wider(ranked.count, d);
    return { id: "close", text: "When should it close a position?", options: [
      ...(ranked ? [{ id: "leaves", label: `When it leaves the ${leftBy(out!, ranked.condition, d.direction)}`, edits: [{ addExit: { ...ranked.condition, params: { ...ranked.condition.params, count: out! }, is: "gone" as const } }] }] : []),
      // A preset would take the place of the stop that the user wrote.
      ...(stopOnly ? [] : EXIT_PRESETS.map((p): Option => ({ id: p.id, label: `${p.name}: ${presetLine(p, d)}`, edits: [{ set: "preset", id: p.id }] }))),
      ...(first && !ranked ? [{ id: "opposite", label: "On the opposite signal", edits: [{ addExit: { ...first.condition, is: "opposite" as const } }] }] : []),
      { id: "never", label: stopOnly ? "Only by its stop loss" : "Never", edits: [{ settle: "close" }] },
    ] };
  }
  const parsed = checked(d);
  return parsed.ok ? null : askAbout(parsed.problems[0]!, d);
}
/** The group a position is in. What follows a colon stands smaller on the button. */
function leftBy(count: number, c: Condition, side: Direction): string {
  const [long, short] = (c.params.mode === "against" ? ["weakest", "strongest"] : ["strongest", "weakest"]).map((x) => (count === 1 ? x : `${count} ${x}`));
  return side === "both" ? `${long}: a short when it leaves the ${short}` : side === "short" ? short! : long!;
}
export const nextQuestion = (d: Draft): Question | null => turning(d) ?? d.questions[0] ?? lacks(d);

/** Every rule of the card that reads one way for a long and another for a short, those that are off too. */
const sided = (d: Draft) => [...d.entry.flat(), ...d.signals].filter((c) => blockDef(c.condition.block).sides);
/**
 * The card trades the other way now. Its rules turn around with it, unless the user said "same rules": that can mean the
 * same words or the same idea the other way round, so it is asked (ruled 2026-12-25). A rule that kept its words comes
 * back as it was when the card goes back to the side it was written for.
 */
export function turnTo(d: Draft, to: Direction, how?: "turned" | "written" | "ask"): void {
  const from = d.direction;
  d.direction = to;
  if (!from) for (const c of sided(d)) (c as { condition: Condition }).condition = aim(c.condition, c.words, to);
  if (!from || from === to) return;
  for (const c of sided(d)) {
    const asked = c.carried, home = c.wrote === to;
    delete c.carried; delete c.wrote;
    // Still asked: it reads as it did before the card turned. Both ways: each side has its own reading.
    if (asked || from === "both" || to === "both" || how === "turned") continue;
    if (home || how === "written") { reword(c); if (!home) c.wrote = from; }
    else if (how === "ask") c.carried = true;
  }
  reread(d);
}
const reword = (c: DraftCondition | DraftSignal): void => { (c as { condition: Condition }).condition = turned(c.condition); };
/** "Here this rule reads: ... Keep it?" was written before the card turned. It says what the rule says now. */
function reread(d: Draft): void {
  const rows = rowsOf(d);
  d.questions = d.questions.map((q) => {
    const path = q.options.flatMap((o) => o.edits).flatMap((e) => ("drop" in e ? [e.drop] : []))[0], row = rows.find((r) => r.path === path), p = path ? at(path) : undefined;
    const block = p ? d.entry[p[0]]?.[p[1]]?.condition.block : d.signals[Number(/^exit\.when\.(\d+)$/.exec(path ?? "")?.[1] ?? -1)]?.condition.block;
    return row && block && blockDef(block).sides ? { ...q, text: q.text.replace(/(?<=Here this rule reads: ).*(?=\. Keep it\?$)/, () => row.text) } : q;
  });
}
/** Worked out from the rules that came along, so one that was removed or written anew since is no part of it. */
function turning(d: Draft): Question | null {
  if (!sided(d).some((c) => c.carried && !("on" in c && !c.on))) return null;
  const now = rowsOf(d), kept = rowsOf(apply(d, { rules: "written" })), pairs = now.flatMap((r, i) => (r.text === kept[i]!.text ? [] : [[r.text, kept[i]!.text] as const]));
  const say = (i: 0 | 1) => pairs.slice(0, 2).map((p) => p[i]).join("; ") + (pairs.length > 2 ? `; and ${pairs.length - 2} more` : "");
  return { id: "turn", text: `This card trades ${d.direction} now. Do its rules turn around, or stay as written?`, options: [
    { id: "turned", label: `Turn around: ${say(0)}`, edits: [{ rules: "turned" }] }, { id: "written", label: `As written: ${say(1)}`, edits: [{ rules: "written" }] },
  ] };
}

/** Why the card cannot run, or null. The same check guards the button and the chat. */
export function locked(d: Draft, lang: Lang = "en"): string | null {
  const vi = lang === "vi", near = d.gaps.some((g) => g.near);
  if (d.gaps.length) return vi ? `Một phần ý của bạn chưa có quy tắc ở đây. Bỏ phần đó ra${near ? " hoặc dùng quy tắc gần nhất" : ""} trên thẻ rồi chạy nhé.` : `Part of your idea has no rule here yet. Leave it out${near ? " or use the nearest rule" : ""} on the card.`;
  return nextQuestion(d) ? (vi ? "Thẻ còn một câu hỏi, trả lời xong là chạy được." : "Answer the question first.") : null;
}

// ---- Edits ----

export const inUnit = (pctOfPrice: number, d: Pick<Draft, "exit" | "sizing">): number => (d.exit.unit === "margin" ? Math.round(pctOfPrice * leverageOf(d.sizing) * 1000) / 1000 : pctOfPrice);
const at = (path: string) => /^entry\.(\d+)\.(\d+)$/.exec(path)?.slice(1).map(Number) as [number, number] | undefined;

export function apply(before: Draft, edit: Edit, by: Source = "tap"): Draft {
  const d = structuredClone(before), mark = (path: string) => { d.origin[path] = { source: by }; };
  if ("set" in edit) {
    switch (edit.set) {
      case "universe": {
        d.universe = edit.value; mark("universe");
        if (d.origin["limits.maxPositions"]?.source === "default") d.limits = { ...d.limits, maxPositions: Math.min(MOST_POSITIONS, Math.max(1, candidates({ universe: edit.value }).length)) };
        refit(d);
        break;
      }
      case "timeframe": {
        d.timeframe = edit.value; mark("timeframe");
        // A condition may read a higher timeframe than the card's, never a lower one.
        const rank = ["15m", "1h", "4h", "1d"], low = rank.indexOf(edit.value);
        for (const c of [...d.entry.flat(), ...d.signals]) if (c.condition.timeframe && rank.indexOf(c.condition.timeframe) <= low) { const { timeframe: _, ...rest } = c.condition; (c as { condition: Condition }).condition = rest; }
        break;
      }
      case "direction": turnTo(d, edit.value, edit.rules); mark("direction"); break;
      case "stop": d.exit = { ...d.exit, stop: { pct: inUnit(edit.pct, d) } }; mark("exit.stop"); break;
      case "takeProfit": d.exit = { ...d.exit, takeProfit: inUnit(edit.pct, d) }; mark("exit.takeProfit"); break;
      case "trail": d.exit = { ...d.exit, trail: { pct: inUnit(edit.pct, d) } }; mark("exit.trail"); break;
      case "leverage": d.sizing = withLeverage(d.sizing, edit.value); mark("sizing"); break;
      case "marginPct": d.sizing = { marginPct: edit.value, leverage: leverageOf(d.sizing) }; mark("sizing"); refit(d); break;
      case "sizing": d.sizing = edit.value; mark("sizing"); break;
      case "limits": d.limits = { ...d.limits, ...edit.value }; for (const k of Object.keys(edit.value)) mark(`limits.${k}`); refit(d); break;
      case "exit": d.exit = { ...d.exit, ...edit.value }; for (const k of Object.keys(edit.value)) mark(`exit.${k}`); break;
      case "preset": {
        const preset = EXIT_PRESETS.find((p) => p.id === edit.id);
        if (!preset) break;
        d.exit = withPreset({ exit: d.exit } as unknown as Spec, preset).exit;
        d.signals = [];
        for (const k of ["stop", "takeProfit", "trail", "locks", "maxHoldHours", "closeIfFlatHours"]) delete d.origin[`exit.${k}`];
        for (const k of Object.keys(preset.exit)) if (k !== "unit") d.origin[`exit.${k}`] = { source: "preset" };
        break;
      }
      case "at": setAt(d, edit.path, edit.value); mark(edit.path.startsWith("sizing") ? "sizing" : edit.path.split(".").slice(0, 2).join(".")); break;
    }
  } else if ("rules" in edit) {
    for (const c of sided(d)) if (c.carried) { delete c.carried; if (edit.rules === "written") { reword(c); c.wrote = d.direction === "short" ? "long" : "short"; } }
    reread(d);
  } else if ("add" in edit) {
    const setup = d.entry[0] ?? (d.entry[0] = []);
    if (setup.length < 5) setup.push({ condition: edit.add, on: true, source: by });
  } else if ("addExit" in edit) { if (d.signals.length < 3) d.signals.push({ condition: edit.addExit, source: by }); }
  else if ("accept" in edit) { const p = at(edit.accept), c = p && d.entry[p[0]]?.[p[1]]; if (c) { c.on = true; c.source = by; if (edit.assumed && !c.assumed?.includes(edit.assumed)) c.assumed = [...(c.assumed ?? []), edit.assumed]; } }
  else if ("drop" in edit) {
    const p = at(edit.drop), signal = /^exit\.when\.(\d+)$/.exec(edit.drop);
    if (p) { d.entry[p[0]]?.splice(p[1], 1); const gone = d.entry[p[0]]?.length === 0; d.entry = d.entry.filter((s) => s.length); follow(d, "entry", p[0], p[1], gone); }
    else if (signal) { d.signals.splice(Number(signal[1]), 1); follow(d, "exit", null, Number(signal[1]), false); }
  } else if ("clear" in edit) { if (edit.clear === "when") d.signals = []; else { const { [edit.clear]: _, ...rest } = d.exit; d.exit = rest as Draft["exit"]; delete d.origin[`exit.${edit.clear}`]; } }
  else if ("toExit" in edit) {
    for (const c of d.entry.flat()) if (c.on && d.signals.length < 3) {
      // A filter without sides ("at 21:00", "when volume spikes") closes while it is true.
      const def = blockDef(c.condition.block);
      d.signals.push({ ...c, condition: { ...c.condition, is: def.decides(c.condition.params) ? "opposite" : def.sides ? "gone" : "holds" } });
    }
    d.questions = d.questions.filter((q) => !q.options.some((o) => o.edits.some((e) => "drop" in e && e.drop.startsWith("entry."))));
    d.entry = [];
  } else if ("settle" in edit && !d.settled.includes(edit.settle)) d.settled.push(edit.settle);
  return followRanking(before, d);
}
/** Open questions hold the place of their rule. When a rule goes, its questions go with it and those behind it move up. */
function follow(d: Draft, list: "entry" | "exit", setup: number | null, index: number, emptied: boolean): void {
  const move = (path: string): string | null => {
    const m = (list === "entry" ? /^entry\.(\d+)\.(\d+)(.*)$/ : /^exit\.when()\.(\d+)(.*)$/).exec(path);
    if (!m) return path;
    let i = Number(m[1]), j = Number(m[2]);
    if (setup === null || i === setup) { if (j === index) return null; if (j > index) j--; } else if (emptied && i > setup) i--;
    return list === "entry" ? `entry.${i}.${j}${m[3]}` : `exit.when.${j}${m[3]}`;
  };
  d.questions = d.questions.flatMap((q) => {
    let lost = false;
    const place = (path: string) => { const to = move(path); if (to === null) lost = true; return to ?? path; };
    const options = q.options.map((o) => ({ ...o, edits: o.edits.map((e): Edit => ("drop" in e ? { drop: place(e.drop) } : "accept" in e ? { ...e, accept: place(e.accept) } : "set" in e && e.set === "at" ? { ...e, path: place(e.path) } : e)) }));
    return lost ? [] : [{ ...q, options }];
  });
}
/** The default size follows the number of positions; a size the user chose does not. */
function refit(d: Draft): void {
  if (d.origin.sizing?.source === "default" && "marginPct" in d.sizing) d.sizing = { ...d.sizing, marginPct: fairShare(d.limits.maxPositions) };
}
/** Only for a value the validator itself named as the nearest one; the validator reads the result again. */
function setAt(d: Draft, path: string, value: number | string | readonly string[]): void {
  const steps = path.split("."), own = at(steps.slice(0, 3).join(".")), signal = /^exit\.when\.(\d+)$/.exec(steps.slice(0, 3).join("."));
  let target: unknown = own ? d.entry[own[0]]?.[own[1]]?.condition : signal ? d.signals[Number(signal[1])]?.condition : d;
  const rest = own || signal ? steps.slice(3) : steps;
  for (const step of rest.slice(0, -1)) target = typeof target === "object" && target !== null && Object.hasOwn(target, step) ? (target as Record<string, unknown>)[step] : undefined;
  const last = rest.at(-1);
  if (typeof target === "object" && target !== null && last && Object.hasOwn(target, last)) (target as Record<string, unknown>)[last] = value;
}

/** Answers the question on the card. Null when that question or option is not there (an old tap). */
export function answer(d: Draft, questionId: string, optionId: string): Draft | null {
  const q = nextQuestion(d), option = q?.id === questionId ? q.options.find((o) => o.id === optionId) : undefined;
  if (!q || !option) return null;
  const next = option.edits.reduce((x, e) => apply(x, e), d);
  return { ...next, questions: next.questions.filter((x) => x.id !== questionId) };
}
/** Leaves out a part no block can express, or takes the nearest block for it. */
export function closeGap(d: Draft, id: string, nearest: boolean): Draft | null {
  const gap = d.gaps.find((g) => g.id === id);
  if (!gap || (nearest && !gap.near)) return null;
  const next = nearest ? apply(d, { add: gap.near!.condition }) : d;
  return { ...next, gaps: next.gaps.filter((g) => g.id !== id) };
}

// ---- Words ----

export type Row = { path: string; label: string; text: string } & Origin;
export const LABELS: Record<string, string> = {
  exit: "Exits", entry: "Opening rules", universe: "Markets", timeframe: "Candles", direction: "Direction", "exit.stop": "Stop loss", "exit.takeProfit": "Take profit", "exit.trail": "Trailing stop", "exit.locks": "Keep gains", "exit.maxHoldHours": "Close after",
  "exit.closeIfFlatHours": "Close if flat", sizing: "Size", "limits.maxPositions": "Positions", "limits.maxSameSide": "Same side", "limits.maxEntriesPerDay": "Per day", "limits.cooldownHours": "Cooldown", "limits.dailyLossPct": "Daily loss",
  "limits.drawdownStopPct": "Drawdown stop", "limits.pauseAfterLosses": "Pause", "limits.marketHours": "Market hours",
};
/** The rules as code reads them, one line each. Conditions that are off are not rules yet. */
export function rowsOf(d: Draft, lang: Lang = "en"): Row[] {
  const spec = readable(d), rows: Row[] = [];
  const lines = describeCard({ ...spec, entry: [], exit: d.exit }, lang);
  const push = (path: string, text: string, label = LABELS[path] ?? path, origin: Origin = d.origin[path] ?? { source: "default" }) => rows.push({ path, label, text, source: origin.source, ...(origin.words ? { words: origin.words } : {}), ...(origin.assumed?.length ? { assumed: origin.assumed } : {}) });
  for (const l of lines) {
    if (l.path === "exit.stop") {
      const setups = d.entry.map((s, i) => s.flatMap((c, j) => (c.on ? [{ c, j, i }] : []))).filter((s) => s.length);
      setups.forEach((s, n) => s.forEach(({ c, i, j }, k) => push(`entry.${i}.${j}`, upper(conditionText(c.condition, spec, lang)), k ? "And" : n ? "Or open when" : "Open when", c)));
    }
    if (l.path === "universe" && !d.universe) push(l.path, "Not chosen yet");
    else if (l.path === "direction" && !d.direction) push(l.path, "Not chosen yet");
    else if (l.path === "sizing") { signals(); push(l.path, l.text); } else push(l.path, l.text);
  }
  function signals() {
    const words = describeCard({ ...spec, entry: [], exit: { unit: "price", ...(d.signals.length ? { when: d.signals.map((s) => s.condition) } : {}) } }, lang).filter((x) => x.path.startsWith("exit.when"));
    words.forEach((x, i) => push(x.path, upper(x.text), "Close when", d.signals[i]));
  }
  return rows;
}
/** What a change did, line by line. */
export function changesBetween(before: Draft, after: Draft): Draft["changes"] {
  // A rule keeps its line when others come or go, so entry lines are compared by their words.
  const key = (r: Row) => (/^(entry|exit\.when)/.test(r.path) ? `${r.path.split(".")[0]} ${r.text}` : r.path);
  const a = new Map(rowsOf(before).map((r) => [key(r), r])), b = new Map(rowsOf(after).map((r) => [key(r), r]));
  const gone = [...a].filter(([k, r]) => b.get(k)?.text !== r.text), come = [...b].filter(([k, r]) => a.get(k)?.text !== r.text);
  const out: Draft["changes"] = [], exit = (d: Draft, path: string) => JSON.stringify([d.exit.unit, d.exit[path.slice(5) as keyof Draft["exit"]] ?? null]);
  // The same condition in other words, because the candles or the side of the card changed.
  const rule = (d: Draft, r: Row) => { const p = at(r.path); return JSON.stringify(p ? d.entry[p[0]]?.[p[1]]?.condition ?? null : d.signals[Number(/(\d+)$/.exec(r.path)?.[1] ?? -1)]?.condition ?? null); };
  const told = (d: Draft) => new Set(rowsOf(d).filter((r) => /^(entry|exit\.when)/.test(r.path)).map((r) => rule(d, r))), was = told(before), is = told(after);
  for (const [k, r] of gone) out.push({ label: r.label, before: r.text, after: b.get(k)?.text ?? "Removed", ...(/^exit\.(?!when)/.test(k) && b.has(k) && exit(before, k) === exit(after, k) ? { follows: true as const } : /^(entry|exit\.when)/.test(r.path) && is.has(rule(before, r)) ? { follows: true as const } : {}) });
  for (const [k, r] of come) if (!a.has(k)) out.push({ label: r.label === "And" ? "Open when" : r.label, before: "None", after: r.text, ...(/^(entry|exit\.when)/.test(r.path) && was.has(rule(after, r)) ? { follows: true as const } : {}) });
  // One rule in, one rule out under the same heading reads better as one line.
  const merged: Draft["changes"] = [];
  for (const x of out) {
    const pair = merged.find((y) => y.label === x.label && ((y.after === "Removed" && x.before === "None") || (y.label === "And" && x.label === "Open when")));
    if (pair) { pair.after = x.after; if (!x.follows) delete pair.follows; } else merged.push({ ...x, label: x.label === "And" ? "Open when" : x.label });
  }
  // A name that code gives changes along with the rules and is no change of its own.
  if (before.name !== after.name && after.name !== nameFor(after)) merged.unshift({ label: "Name", before: before.name, after: after.name });
  return merged;
}

/** A short name made by code: the first rule and the markets. */
export function nameFor(d: Draft): string {
  const first = d.entry.flat().find((c) => c.on)?.condition;
  const what = !first ? "Strategy" : first.block.startsWith("ma_") || first.block === "price_vs_ma" ? `${String(first.params.ma).toUpperCase()} ${first.block === "ma_cross" ? "cross" : "trend"}` : BLOCK_NAMES[first.block];
  const markets = !d.universe ? "" : d.universe.kind === "scan" ? `top ${d.universe.top} coins` : d.universe.symbols.length > 2 ? `${d.universe.symbols.length} markets` : d.universe.symbols.join(", ");
  return upper(`${what}${markets ? `, ${markets}` : ""}`).slice(0, 40);
}

export const activePreset = (d: Draft): string | null => (d.signals.length ? null : presetOf(d.exit)?.id ?? null);
export { BLOCKS, isBlock, MARKETS, MAX_LEVERAGE };
/** What a line of the rules is about: "Stop loss", "Open when". */
export const ruleLabel = (path: string): string => LABELS[path] ?? (path.startsWith("entry.") ? (/\.[1-9]$/.test(path) && path.split(".").length === 3 ? "And" : /^entry\.[1-9]/.test(path) ? "Or open when" : "Open when") : path.startsWith("exit.when") ? "Close when" : path);
