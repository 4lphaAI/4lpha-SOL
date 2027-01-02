// The name that the user gives a strategy, read by code from their own words: "called Gold Trend", "đổi tên thành Vàng 1h".
// It stands in public on 4lphaSim, so only what engine/names.ts lets through is used: letters, digits and spaces.
import { publicName, suggestName, TEMPLATES, type NameProblem } from "@4lpha/strategy-engine";

export type Named = { /** Null: what the user wrote may not stand in public. */ name: string | null; why?: NameProblem; /** The words about the name in the message, which are no rule, no number and no market. */ start: number; end: number; /** "The strategy called X" and not "call it X": a new one gets that name, a card in hand is only spoken of. */ of?: true };

const THING = "(?:the |this |my )?(?:strategy|strat|card|bot|one)|it|this", VI_THING = "(?:nó|no|(?:chiến lược|chien luoc|thẻ|the|strat|strategy|bot|cái|cai)(?: này| nay)?)";
/** What stands before a name. `plain`: only a word like "name", so that the name itself has to look like one. */
const BEFORE: readonly { readonly words: RegExp; readonly plain?: true; readonly of?: true }[] = [
  { words: /(?<=(?<!\p{L})(?:strategy|strat|bot|card|setup|system|one|it|this)),? (?:is |be |to be )?(?:called|named|titled)(?: as)?:? /giu, of: true },
  { words: new RegExp(`(?<!\\p{L})(?:(?:and|then|please) )?(?:call|name|rename|title) (?:${THING})(?: (?:to|as|into))?:? `, "giu") },
  { words: /(?<!\p{L})(?:change|set|make|update|edit) (?:(?:the|its|my|this) )?(?:(?:strategy|card)(?:'s)? )?name(?: of (?:it|(?:the|this|my) (?:strategy|strat|card|bot)))?(?: (?:to|as|into)|:) /giu },
  { words: /(?<!\p{L})(?:with|under|using) (?:the|a) name(?: of)?:? /giu, plain: true },
  { words: /(?<=^|[.;,\n] ?)(?:(?:the|its) )?(?:strategy )?name(?: is| =|:) ?/giu },
  { words: new RegExp(`(?<!\\p{L})(?:đặt|đổi|sửa|dat|doi|sua)(?: lại| lai)?(?: cho ${VI_THING})? (?:tên|ten)(?: (?:cho )?${VI_THING})?(?: lại| lai)?(?: (?:thành|thanh|là|la|sang))?:? `, "giu") },
  { words: /(?<=(?:chiến lược|chien luoc|thẻ|strategy|strat|bot))(?: này| nay)?,? (?:có |co )?(?:tên|ten)(?: (?:là|la))?:? /giu, of: true },
  { words: /(?<=^|[.;,\n] ?)(?:tên|ten)(?: (?:là|la)|:) ?/giu },
  { words: new RegExp(`(?<!\\p{L})(?:gọi|goi) ${VI_THING} (?:là|la) `, "giu") },
];
const NOT = /(?:don'?t|do not|never|not|đừng|dung|không|khong) ?$/iu;
const QUOTED = /^["“”'‘«`]([^"“”'’»`\n]{1,200})["“”'’»`]/u;
/** An unquoted name goes up to the end of its sentence, or to a small word that goes on with something else. */
const GOES_ON = /,|[.!?](?=\s|$)|[;:\n()]| [-–] | (?:that|which|who|with|on|for|when|whenever|if|while|using|then|trading|trades?|buying|selling|long|short|buy|sell|and|instead|please|pls|thanks|now|khi|nếu|neu|với|voi|cho|rồi|roi|thì|thi|mua|bán|ban|đánh|danh|trên|tren|khung|để|de|và|va|nhé|nhe|nha|đi|di|giúp|giup|luôn|luon|ạ)(?![\p{L}\p{N}])| \d+ ?(?:m|min|h|d|phút|phut|giờ|gio)(?![\p{L}\p{N}])/u;
/** "Call it a day", "đặt tên giúp tôi": no name. */
const NO_NAME = /^(?:a|an|the (?:same|best)|whatever|something|anything|yourself|how|what|for|me|to|you|after|by|better|off|out|up|gì|gi|giúp|giup|sao|như|nhu|nhé|nhe|đi|di|cho|hộ|ho|lại|lai|khác|khac|mới|moi|luôn|luon|hay|đẹp|dep|nào|nao|được|duoc)(?![\p{L}\p{N}])/u;
const MOST = 40;

/** `given`: the name as the model read it. It only tells where an unquoted one ends; the words are the user's. */
export function nameIn(text: string, given?: unknown): Named | null {
  const model = typeof given === "string" ? given.trim() : "", found: Named[] = [];
  for (const { words, plain, of } of BEFORE) for (const m of text.matchAll(words)) {
    const start = m.index, from = start + m[0].length, left = text.slice(from, from + 300);
    if (NOT.test(text.slice(Math.max(0, start - 12), start))) continue;
    const quoted = QUOTED.exec(left), stop = GOES_ON.exec(left);
    const same = !quoted && model && left.toLowerCase().startsWith(model.toLowerCase()) && !/^[\p{L}\p{N}]/u.test(left.slice(model.length));
    let raw = quoted ? quoted[1]! : same ? left.slice(0, model.length) : left.slice(0, stop ? stop.index : undefined);
    if (!quoted && (NO_NAME.test(raw) || (plain && !/^[\p{Lu}\p{N}]/u.test(raw)))) continue;
    if (raw.trim().length > MOST && !quoted && !same && raw.trim().split(/\s+/).length > 8) continue;
    const end = from + (quoted ? quoted[0].length : raw.trimEnd().length);
    raw = raw.trim();
    if (raw.length > MOST) raw = raw.slice(0, MOST + 1).replace(/\s+\S*$/u, "").slice(0, MOST);
    if (!/[\p{L}\p{N}]/u.test(raw)) continue;
    // "The strategy called Trend Rider" is the ready one.
    if (of && TEMPLATES.some((x) => x.spec.name.toLowerCase() === raw.toLowerCase())) continue;
    const as = publicName(raw), name = as.ok ? as.name : as.why === "characters" ? suggestName(raw) : "";
    found.push({ start, end, ...(of ? { of } : {}), ...(name ? { name: name.charAt(0).toUpperCase() + name.slice(1) } : { name: null, why: as.ok ? "characters" : as.why }) });
  }
  // The same place read by two patterns: the one that begins first has more of the words around the name.
  return found.sort((a, b) => a.start - b.start || b.end - a.end)[0] ?? null;
}
/** The message without the words about the name. */
export const withoutName = (text: string, { start, end }: Named): string => `${text.slice(0, start).trimEnd()} ${text.slice(end).trimStart()}`.replace(/ ([.,;:!?])/g, "$1").trim();
