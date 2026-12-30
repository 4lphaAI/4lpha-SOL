// "Bạn chọn giúp tôi đi", "up to you": Sigma asks one thing, fast or slow, and puts the ready strategy that fits on a card
// (docs/specs/strategy-builder.md section 23.7, ruled 2026-12-30). Code asks and code picks: a model may not call a strategy
// good, and which one it would take is not for it to decide. Anything else in the message goes on to the model.
import { MARKETS, marketNames, TEMPLATES } from "@4lpha/strategy-engine";
import { detectLanguage, languageText } from "../copilot/language";
import type { ChatMessage } from "../llm";
import { trades, useTemplate } from "./actions";
import { lastCard, type LabState, type StoredCard } from "./state";
import { marketsOf, numbersOf, read, says, timeframesOf, type Text } from "./text";
import type { LabIdeas } from "./tools";

export type Pace = "fast" | "slow";
/** The ready strategy for each answer. Volume Burst is the only one on 1h candles that Sigma may bring up (section 12). */
export const PACES: Readonly<Record<Pace, string>> = { fast: "volume-burst", slow: "trend-rider" };

const re = (s: string) => new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${s})(?![\p{L}\p{N}])`, "gu");
/** Compared without accents. */
const ASKS = String.raw`(?:chon|lay|quyet(?: dinh)?|kiem|tim)(?: (?:mot|1|cai|con|mau|chien luoc|nao|do|dai))* (?:giup|ho|dum|gium|dua)(?: (?:cho|voi))?(?: (?:toi|tao|minh|em|t|m|anh|chi))?|(?:ban|may|m|sigma|ong|ad)(?: (?:tu|cu))? chon(?: (?:di|cho|het))?|(?:tuy|tuy y)(?: (?:ban|may|m|sigma|ong|ad))|(?:cai|mau|con|chien luoc) nao cung (?:duoc|dc)|sao cung (?:duoc|dc)|(?:khong|ko|k|chua) biet(?: nen)? chon(?: (?:cai|mau|con|chien luoc))?(?: (?:gi|nao))?|(?:pick|choose|decide|select)(?: (?:one|a|the|any|it|something|strategy|ready))* for me|you (?:pick|choose|decide)(?: (?:one|it))?|(?:it'?s |its )?(?:up to you|your (?:choice|pick|call))|surprise me|whatever you (?:like|think|want|prefer)|any(?:thing| one)?(?: of them)? (?:is fine|works|will do)|(?:i )?(?:don'?t|do not) know (?:which|what)(?: one| strategy)?(?: to)? (?:pick|choose|use|take)`;
const FAST = String.raw`nhanh|le|luot(?: song)?|scalp(?:ing)?|ngan(?: han)?|lien tuc|nhieu lenh|khung nho|fast(?:er)?|quick(?:ly|er)?|often|active|short[- ]term|frequent(?:ly)?`, SLOW = String.raw`cham|cham rai|tu tu|dai(?: han)?|thong tha|it lenh|khung lon|slow(?:er|ly)?|relaxed|long[- ]term|swing|calm|patient`;
/** "Không nhanh quá" is no answer. */
const NOT_BEFORE = new RegExp(String.raw`(?<![\p{L}\p{N}])(?:khong|ko|k|dung|cha|not|don'?t|no|never|neither|nor)(?: \p{L}+){0,2} (?:${FAST}|${SLOW})(?![\p{L}\p{N}])`, "u");
const FILL = re(String.raw`toi|tao|minh|em|t|m|anh|chi|ban|may|ong|sigma|ad|a|ah|oi|o|u|um|uh|ok|okay|oke|yes|yeah|well|hmm|thi|di|nhe|nha|nhi|luon|thoi|vay|the|duoc|dc|khong|ko|k|hay|hoac|va|cho|voi|dum|giup|ho|gium|thich|muon|chon|lay|danh|trade|choi|chay|kieu|loai|cai|mau|con|mot|1|nao|gi|do|dai|hon|chut|xiu|it|chien luoc|tren|khung|nen|chi|please|pls|i|i'?d|id|like|want|prefer|would|to|one|the|and|or|on|with|for|me|my|just|only|strategy|strategies|style|trading|trades|candles?|something|rather|more|let'?s|go|can|could|you|then|so|is|it|that|this`);

const left = (t: Text, ...take: RegExp[]): string => {
  let s = t.folded.replace(/’/g, "'");
  for (const m of marketsOf(t).named) s = s.slice(0, m.start) + " ".repeat(m.end - m.start) + s.slice(m.end);
  for (const x of timeframesOf(t, numbersOf(t))) if (x.token) s = s.slice(0, x.token.start) + " ".repeat(x.token.end - x.token.start) + s.slice(x.token.end);
  for (const x of take) s = s.replace(x, (w) => " ".repeat(w.length));
  return s.replace(/[^\p{L}\p{N}]+/gu, " ").trim();
};
/** Fast, slow, or neither: "nhanh hay chậm đều được" and "không nhanh quá" say nothing that code may act on. */
export function paceOf(text: string): Pace | null {
  const t = read(text), s = t.folded.replace(/’/g, "'").replace(re(ASKS), " "), fast = re(FAST).test(s), slow = re(SLOW).test(s);
  if (fast !== slow) return NOT_BEFORE.test(s) ? null : fast ? "fast" : "slow";
  if (fast) return null;
  const frame = timeframesOf(t, numbersOf(t)).find((x) => x.value)?.value;
  return !frame ? null : frame === "15m" || frame === "1h" ? "fast" : "slow";
}
/** The user leaves the choice to Sigma, and says nothing that code cannot read. */
export function leavesIt(text: string): boolean { const t = read(text); return re(ASKS).test(t.folded.replace(/’/g, "'")) && left(t, re(ASKS), re(`${FAST}|${SLOW}`), FILL) === ""; }

const TEXT: Readonly<Record<Pace, { name: string; text: string }>> = {
  fast: { name: "Fast", text: "Hourly candles, opens and closes more often." },
  slow: { name: "Slow", text: "4 hour candles, stays with a trend for longer." },
};
/** The question as a card: two buttons, each with the strategy it brings. */
export function paceCard(state: LabState): LabIdeas {
  return { question: "Do you like to trade fast or slow?", note: "A place to start, not advice. You can change every part of it, and Simulate runs it on virtual USDC.", prompts: [], templates: (["fast", "slow"] as const).map((pace) => {
    const { id, spec } = TEMPLATES.find((x) => x.id === PACES[pace])!, universe = state.wish?.universe && trades(spec, state.wish.universe) ? state.wish.universe : spec.universe;
    return { id, ...TEXT[pace], facts: `${spec.name}, ${universe.kind === "scan" ? `top ${universe.top} coins` : universe.symbols.length > 3 ? `${universe.symbols.length} markets` : marketNames(universe.symbols)}, ${spec.timeframe} candles` };
  }) };
}

export type Picked = { say: string; ask?: LabIdeas; card?: StoredCard; /** There is more in the message than the pick: the model goes on with it. */ more?: true };
/**
 * What code does with this message, or null when it is not about a pick. The question is good for one answer: a message that
 * is none leaves it, and "you choose" once more takes the slow one, so nobody is asked twice.
 */
export function pickTurn(state: LabState, text: string, messages: ChatMessage[]): Picked | null {
  const asked = state.pace === true, t = read(text), pace = paceOf(text), leaves = leavesIt(text), card = lastCard(state);
  delete state.pace;
  const about = (state.offered?.length ?? 0) > 0 || (card !== null && !card.saved && !card.draft.entry.flat().length) || (!card && says(t, ["chiến lược", "strateg(?:y|ies)", "simulat(?:e|ion)", "mô phỏng"]));
  if (!asked && !(leaves && about)) return null;
  // "15m" and "scalping" are no language: an answer is given in the one that the question was asked in.
  const said = [languageText(messages), ...(asked ? messages.filter((m) => m.role === "user").slice(-3).map((m) => String(m.content ?? "")) : [])], vi = said.some((x) => detectLanguage(x) === "Vietnamese"), named = [...new Set(marketsOf(t).named.map((m) => m.symbol))];
  // Stocks and gold have no volume for the fast one: the model goes on with the list of strategies that can run there.
  if (named.some((x) => MARKETS[x].kind !== "crypto")) return null;
  const plain = left(t, re(ASKS), re(`${FAST}|${SLOW}`), FILL) === "", choice: Pace | null = pace ?? (asked && leaves ? "slow" : null);
  if (asked && !choice) return null;
  const frame = timeframesOf(t, numbersOf(t)).find((x) => x.value)?.value, wish = { ...(named.length ? { universe: { kind: "list" as const, symbols: named } } : {}), ...(frame ? { timeframe: frame } : {}) };
  if (named.length || frame || !asked) state.wish = wish;
  if (!choice) {
    state.pace = true; state.offered = [PACES.fast, PACES.slow];
    return { ask: paceCard(state), say: vi ? "Bạn thích đánh nhanh hay chậm? Nhanh là nến 1h, vào ra thường xuyên hơn. Chậm là nến 4h, đi theo xu hướng lâu hơn. Bấm một ô ở trên hoặc nhắn \"nhanh\" hay \"chậm\"." : "Do you like to trade fast or slow? Fast is hourly candles that open and close more often. Slow is 4 hour candles that stay with a trend for longer. Press one above, or type \"fast\" or \"slow\"." };
  }
  const made = useTemplate(state, PACES[choice])!, { name, timeframe } = made.draft;
  return { card: made, ...(plain ? {} : { more: true as const }), say: vi ? `Đây là ${name}, mẫu ${choice === "fast" ? "đánh nhanh" : "đánh chậm"} trên nến ${timeframe}. Đây là điểm bắt đầu, không phải lời khuyên: đổi phần nào cũng được, hoặc bấm Simulate để thử bằng tiền ảo.` : `This is ${name}, a ${choice} one on ${timeframe} candles. It is a place to start, not advice: change any part of it, or press Simulate to try it on virtual USDC.` };
}
