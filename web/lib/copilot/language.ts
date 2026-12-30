// The answer language: the language of the user's latest typed message. Buttons send fixed English
// text written by code (buildAction in cards.ts, the agent card's Set up, the survey answers), so a
// button click never changes the language.
import type { ChatMessage } from "../llm";
import { WALLET_PLACE } from "../lab/place";
import { SURVEY_ANSWER_PREFIX } from "./survey";

const CHOSEN_NOTE = /\n\[Chosen on the agent card: [^\]\n]*\]\s*$/;
const PREFIXES = ["[Interjection] ", "[Queued interjection] "];

const BUTTON_TEXTS: RegExp[] = [
  /^Set up .{1,60} on [A-Za-z0-9]{1,16}$/,
  /^I want to deposit and run .{1,60} on [A-Za-z0-9]{1,16}$/,
  /^Show the .{1,60} history on [A-Za-z0-9]{1,16}$/,
  /^Is the Arbitrage entry signal on for [A-Za-z0-9]{1,16} now\?$/,
  /^How does (?:Arbitrage|Grid|Smart Switch) work\?$/,
  /^What can the agent do with my funds\?$/,
];

/** True for the fixed English text a UI button sends (not something the user typed). */
export function isButtonPayload(text: string): boolean {
  const t = text.trim();
  // A pasted address alone has no language either.
  return t === WALLET_PLACE || t.startsWith(SURVEY_ANSWER_PREFIX) || BUTTON_TEXTS.some((re) => re.test(t));
}

/**
 * The text whose language the answer takes: the user's most recent typed message. When the latest
 * message came from a button, the most recent typed message before it. With no typed message at all,
 * the latest message.
 */
export function languageText(messages: ChatMessage[]): string {
  let latest = "";
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i]!;
    if (m.role !== "user" || typeof m.content !== "string") continue;
    let c = m.content;
    for (const p of PREFIXES) if (c.startsWith(p)) c = c.slice(p.length);
    c = c.replace(CHOSEN_NOTE, "");
    if (!latest) latest = c;
    if (!isButtonPayload(c)) return c;
  }
  return latest;
}

const VIETNAMESE = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
const ENGLISH_WORDS = new Set(
  "the a an is are was what how why when which should can could do does i my me you it this that to of on in for and or with now buy sell long short show tell explain worth".split(" "),
);

/** Vietnamese typed without its accents: three of these words, none of which is an English one. */
const UNACCENTED = new Set("khi neu thi duoi tren khung lenh gia nguong mua vao toi khong duoc nao nhieu nay cua minh trong mot voi va chien luoc giam tang lai".split(" "));

/** Two words that are Vietnamese only next to each other ("cat lo 4%"): the pair counts as two of the three. */
const UNACCENTED_PAIR = /\b(?:cat lo|dung lo|chot (?:loi|lai)|don bay|qua (?:ban|mua)|dong lenh|dong het|phien my|toi muon|muon mua|giup (?:toi|minh)|dieu kien|gap doi|chien luoc|khung gio|doi khung|chay thu|thu lai|vao lenh|bo di|them dieu)\b/g;
/** "Long btc 100$ don bay 5", "thoi bo volume di": no English sentence has these. */
const LEVERAGE = /\bdon bay (?:x ?)?\d|^(?:thoi )?bo (?:[a-z0-9]+ ){1,3}di$/i;

/** Vietnamese (diacritics, or three common words without them), English (ASCII with common English words), or null when code cannot tell. */
export function detectLanguage(text: string): "Vietnamese" | "English" | null {
  if (VIETNAMESE.test(text)) return "Vietnamese";
  if (!/^[\x00-\x7F]*$/.test(text)) return null;
  if (LEVERAGE.test(text)) return "Vietnamese";
  const words = text.toLowerCase().match(/[a-z']+/g) ?? [];
  const pairs = new Set(text.toLowerCase().match(UNACCENTED_PAIR) ?? []);
  if (new Set(words.filter((w) => UNACCENTED.has(w))).size + 2 * pairs.size >= 3) return "Vietnamese";
  return words.some((w) => ENGLISH_WORDS.has(w)) ? "English" : null;
}

/** A code-written system line naming the answer language, or "" when code cannot tell. */
export function answerLanguageLine(messages: ChatMessage[]): string {
  const lang = detectLanguage(languageText(messages));
  return lang ? `Answer language (code-provided, from the user's latest typed message): ${lang}. Button clicks do not change it.` : "";
}

/** The latest user message, without code prefixes and notes. */
function latestUserText(messages: ChatMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i]!;
    if (m.role !== "user" || typeof m.content !== "string") continue;
    let c = m.content;
    for (const p of PREFIXES) if (c.startsWith(p)) c = c.slice(p.length);
    return c.replace(CHOSEN_NOTE, "");
  }
  return "";
}

/**
 * The code-chosen answer language as a final system instruction, sent after the conversation so the
 * English text of a button cannot outweigh it. Empty when code cannot tell the language.
 */
export function languageInstruction(messages: ChatMessage[]): string {
  const lang = detectLanguage(languageText(messages));
  if (!lang) return "";
  const button = isButtonPayload(latestUserText(messages)) && languageText(messages) !== latestUserText(messages);
  return `Answer language (code-chosen): write the entire answer in ${lang}, headings included.${button ? ` The latest message is fixed English text from a button; it does not change the language. The user writes in ${lang}.` : ""}`;
}
