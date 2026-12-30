// "Long the 5 strongest, short the 5 weakest", "rổ 5 mạnh 5 yếu": groups of markets with a number, what is done with them and
// how often they are ranked, read by code from the user's own words (docs/specs/strategy-builder.md section 22.6). Nothing
// here asks a model. A number counts only next to a word for a group of markets; "3 losers in a row" and "3 strong green
// candles" are none.
import { find, type Text } from "./text";

type Span = { start: number; end: number };
type End = "strong" | "weak";
type Verb = "buy" | "sell" | null;
/** `open`: bought or sold. `leave`: a position closes when it is not in this group any more. `reach`: when it gets into it. `drop`: left out. */
type Role = "open" | "leave" | "reach" | "drop" | "none";
/** `split`: a word about closing stands in front and one about opening as well: "khi EMA 20 cắt lên EMA 50 và coin thuộc 2 coin mạnh nhất thì mua". */
type Mention = Span & { which: End; count: number; loose: boolean; role: Role; split: boolean };
/** Which words the model quoted for a rule to open on, and which for a way out. */
export type Quotes = { opens: readonly Span[]; closes: readonly Span[] };
/** A group that is left out. `sure`: told to go ("remove the 5 weakest"). `state`: "not one of the 8 strongest", which may be about leaving as well. */
export type Drop = Out & { which: End; sure: boolean; state: boolean };
export type Groups = Span & {
  /** How many of each, or null where that group is not named. */
  strong: number | null; weak: number | null;
  /** The verbs say it the other way round: the strong are sold, the weak are bought. */
  against: boolean;
  /** Both groups have a verb of their own, so there is no doubt which one is bought. */
  sure: boolean;
  /** Only "top gainers" and the like, which a scan can mean as well. */
  loose: boolean;
};
/** `which`: null for "out of the top 8", which names a place and no group. `count`: null for "when it leaves the group". */
export type Out = Span & { count: number | null; which: End | null };
export type Basket = { open: Groups | null; leave: Out | null; reach: Out | null; drop: Drop | null; /** Words and model disagree about whether it opens or closes. `is`: what the words say, or null when they open. */ doubt: (Out & { is: "leave" | "reach" | null }) | null; /** Every group that was named, those that another one took the place of too. */ named: readonly Span[] };

/**
 * The text without accents, for the patterns below, except where that would make another word of it: "đồng" (a coin) is not
 * "đóng" (close), "rồi" (then) not "rời" (leave), "bộ" (a set) not "bỏ" (drop). Each keeps its length, so places stay the
 * same, and stands for the same thing: "mà" is no coin ("mã").
 */
const OTHERS: Readonly<Record<string, string>> = { đồng: "coin", rồi: "and", bộ: "ro", bạn: "you", đúng: "just", dùng: "used", mà: "ya" };
/** "Không bán non mà chỉ bán khi": what follows is said, what stands before it is not. "Nếu mà", "con nào mà" start nothing new. */
const BUT = /(?<!\p{L})(?:không|chẳng|đừng|chớ)(?!\p{L})[^,.;:\n]*(?<!(?<!\p{L})(?:nếu|khi|lúc|hễ|nào|cái) )$/u;
const cache = new WeakMap<Text, string>();
function words(t: Text): string {
  let out = cache.get(t);
  if (out === undefined) cache.set(t, out = t.bare ? t.folded : t.plain.replace(/\p{L}+/gu, (w, at: number) => (w === "mà" && BUT.test(t.plain.slice(0, at)) ? "; " : OTHERS[w]) ?? t.folded.slice(at, at + w.length)));
  return out;
}

const NUMBERS: Readonly<Record<string, number>> = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, hai: 2, ba: 3, bốn: 4, năm: 5, sáu: 6, bảy: 7, bẩy: 7, tám: 8, chín: 9, mười: 10 };
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gu, "d");
const FOLDED: Readonly<Record<string, number>> = Object.fromEntries(Object.entries(NUMBERS).map(([k, v]) => [fold(k), v]));
const NUM = `(\\d{1,2}|${Object.keys(FOLDED).join("|")})`, DIGITS = "(\\d{1,2})";
const KIND = "(?:coins?|cryptos?|altcoins?|alts?|markets?|stocks?|tokens?|names?|con|dong|ma|co phieu|cp)", SMALL = `(?:(?:of|the|top|most|biggest|cac|dang|van|bi|co|gia|that|which|are|were|have|had|been|currently|right now|now|${KIND}) ){0,5}`;
/** A length of time or an amount, not a number of coins: "strongest 24h", "mạnh nhất 7 ngày". */
const NO_UNIT = "(?![\\p{L}\\p{N}]|[.,]\\d| ?(?:%|x|usd|\\$|/|days?|hours?|h|weeks?|months?|bars?|candles?|ngay|gio|tieng|tuan|thang|nen|phien)(?!\\p{L}))";
/** "The 3 strongest support levels", "3 strong green candles": the words after it are about something else than markets. */
const NOT_MARKETS = "(?! ?(?:(?:green|red|bullish|bearish|daily|weekly|hourly|big|small) )?(?:support|resistance|levels?|candles?|bars?|signals?|trends?|days?|weeks?|months?|hours?|indicators?|set ?ups?|moves?|closes?|breakouts?|trades?|zones?|nen|muc|vung|ho tro|khang cu|tin hieu|phien|cay|lenh|ones|positions?|orders?|entries|wallets?|traders?|vi the)(?!\\p{L}))";
/** After a bare "strong" or "mạnh" only a few words may follow, or it describes something ("5 mạnh mẽ"). */
const BARE = "(?= ?$| ?[,.;:/|&+)-]| (?:coins?|markets?|stocks?|tokens?|and|vs|versus|or|over|in|on|for|by|long|short|buy|sell|to|over|coin|con|dong|ma|va|thi|de|trong|qua|mua|ban|theo|voi|thanh|sang|into|xuong|len|roi|con|nhe|nha|di|thoi|cho|khi|when|nhung|but|except|tru|ngoai|khong|moi|luon|cung|every|each|daily|\\d|two|three|four|five|hai|ba|bon|nam)(?!\\p{L}))";
const STRONG = "strongest|steadiest|(?<!giam )(?<!giam gia )(?<!yeu )manh nhat|khoe nhat|tang (?:gia )?deu(?: dan)? nhat|(?:rose|gained|climbed|rallied|went up|up|risen|grew) (?:the )?most|best performing|best(?= (?:coins|markets|stocks|performers))", WEAK = "weakest|yeu nhat|te nhat|giam (?:gia )?(?:manh|nhieu|sau|deu) nhat|(?:fell|dropped|lost|declined|went down|down|fallen|crashed) (?:the )?most|worst performing|worst(?= (?:coins|markets|stocks|performers))";
/** What a scan by the last day's change is called too. "Losers" alone may be trades: they need "top" or the like. */
const GAIN = "tang (?:gia )?(?:manh|nhieu|tot|khoe) nhat", MOVERS = (word: string) => [`(?:top|biggest|best|worst) ${NUM} (?:${KIND} )?${word}`, `${NUM} (?:top|biggest|best|worst|largest) (?:${KIND} )?${word}`];
const compile = (source: string) => new RegExp(`(?<![\\p{L}\\p{N}.,])(?:${source})(?!\\p{L})`, "gu");
type Pattern = { which: End; loose: boolean; re: RegExp };
const beside = (which: End, word: string, loose = false): Pattern[] => [`${NUM} ${SMALL}(?:${word})${NOT_MARKETS}`, `(?:${word}) (?:${KIND} )?${DIGITS}${NO_UNIT}${NOT_MARKETS}`].map((s) => ({ which, loose, re: compile(s) }));
const ONE: readonly Pattern[] = [
  ...beside("strong", STRONG), ...beside("weak", WEAK), ...beside("strong", GAIN, true),
  ...MOVERS("(?:gainers|winners)").map((s) => ({ which: "strong" as const, loose: true, re: compile(s) })), ...MOVERS("(?:losers|laggards)").map((s) => ({ which: "weak" as const, loose: false, re: compile(s) })),
  // "The 5 coins with the smoothest uptrend".
  { which: "strong", loose: false, re: compile(`${NUM} (?:${KIND} ){1,2}(?:(?:with|that have|having) (?:the )?(?:strongest|steadiest|smoothest|best|highest) (?:up ?trends?|trends?|gains?|momentum|returns?|performance|climbs?)|co (?:xu huong|da) tang (?:manh|deu|on dinh|tot) nhat)`) },
];
/** "Top 10 coins by volume" is a scan. */
const NOT_BY = `(?!(?: ${KIND})? (?:by|theo) (?:24 ?h )?(?:volume|vol|khoi luong|open interest|oi|funding|market|liquidity|thanh khoan|von hoa))`;
/** These mean a ranking only together: "5 mạnh 5 yếu", "top 5 and bottom 5", "4 con đầu bảng, 4 con cuối bảng". */
const PAIRS: readonly (readonly [RegExp, RegExp])[] = [
  [`${NUM} (?:${KIND} ){0,2}(?:strong|manh|khoe)${BARE}`, `${NUM} (?:${KIND} ){0,2}(?:weak|yeu)${BARE}`], [`top ${NUM}${NO_UNIT}${NOT_BY}`, `bottom ${NUM}${NO_UNIT}${NOT_BY}`], [`${NUM} (?:${KIND} ){0,2}(?:dau bang|dung dau|top dau)`, `${NUM} (?:${KIND} ){0,2}(?:cuoi bang|dung cuoi|bet bang|doi so)`],
].map(([a, b]) => [compile(a!), compile(b!)] as const);

const BUYS = ["long", "longs", "longing", "buy", "buys", "buying", "mua"], SELLS = ["short", "shorts", "shorting", "sell", "sells", "selling", "bán", "bán khống"];
/** Where a new part of a sentence begins. */
const BREAKS = /[,.;:\n]|(?<!\p{L})(?:but|then|nhung|roi(?= (?:mua|ban|long|short|dong|thoat|moi))|con lai)(?!\p{L})/gu;
const leadOf = (t: Text, at: number): string => { const cut = [...words(t).slice(0, at).matchAll(BREAKS)].at(-1); return words(t).slice(cut ? cut.index + cut[0].length : 0, at); };
/** The part before it as well, for "close it, when it is no longer one of the 8 strongest". */
const tailOf = (t: Text, at: number): string => { const rest = words(t).slice(at), cut = /[.;\n]/.exec(rest); return cut ? rest.slice(0, cut.index) : rest; };

const LEFT_OUT = /(?<!\p{L})(?:skip|skipping|except(?: for)?|avoid|avoiding|without|exclud(?:e|es|ing)|drop|remove|delete|ignore|leave out|take out|get rid of|tru|ngoai tru|bo|bo qua|loai|loai bo|tranh|xoa|(?:stop|quit|no more) (?:buying|longing|shorting|selling|trading)|(?:khong|dung|khoi|chang|ngung|thoi) (?:mua|long|short|ban khong|ban|choi|danh|trade|vao|dung|used|can)|instead of|rather than|thay vi|thay cho|(?:do not|don'?t|never|not|no) (?:buy|buying|long|longing|short|shorting|trade|trading|sell|selling|touch|use|want))(?: (?:the|any|all|of|cac|nhom|phan|trong|het|di))* ?$/u;
/** "Use 3 instead of the 5 strongest" is about the number: the group stays. */
const SWAPPED = new RegExp(`(?<![\\p{L}\\p{N}.,])${NUM}(?: ${KIND})? (?:instead of|rather than|thay vi|thay cho)(?: (?:the|cac|nhom))* ?$`, "u"), TOLD = /(?<!\p{L})(?:instead of|rather than|thay vi|thay cho)(?: (?:the|cac|nhom))* ?$/u;
const LEAVING = "leaves?|leaving|(?:drops?|falls?|goes|gets?|slips?)(?: \\p{L}+)? (?:out of|out|below)|out of|outside(?: of)?|no longer|not|isn'?t|aren'?t|stops? being|roi(?: khoi)?|rot(?: khoi| ra khoi| ra ngoai)?|ra khoi|ra ngoai|(?:tut|rot|roi) (?:xuong )?duoi|tut(?: khoi)?|van(?:g)? khoi|khong con|khong nam|khong thuoc|khong o|khong phai|het nam|mat cho";
const LEFT_BY = new RegExp(`(?<!\\p{L})(?:${LEAVING})(?: (?:in|one|of|the|a|part|among|any|more|its|group|top|first|being|la|trong|nam|thuoc|o|nhom|ro|top|khoi|mot|so|cac|nua)){0,6} ?$`, "u");
const CLOSING = /(?<!\p{L})(?:close[sd]?|closing|exit(?:s|ing)?|sells?(?! (?:\p{L}+ )?short)|get out|out|take profits?|cover(?:s|ing)?|buy ?back|mua lai|dong|thoat|ban(?! khong)|chot|cat)(?!\p{L})/u, WHEN = /(?<!\p{L})(?:when|if|once|until|till|as soon as|whenever|khi|neu|luc|den khi|toi khi|ngay khi)(?!\p{L})/u;
const CLOSES_AFTER = /^(?: \p{L}+){0,4}?(?: ?,)? ?(?:thi |then |la )?(?:(?:sell|close|exit) (?:it|them|that|one|the position)|(?:gets?|is|are|be) (?:sold|closed)|(?:se )?(?:dong|thoat|chot|ban)(?! khong)(?: \p{L}+)?(?= ?$| ?[,.;]| (?:di|luon|ngay|lenh|no|het|and|roi|va)(?!\p{L})))/u;
/** "Khi coin nào thuộc 5 coin mạnh nhất thì mua", "when a coin is one of the 5 weakest, sell it short": a position opens. */
const AGAIN_ONE = "(?! (?:\\p{L}+ ){0,2}(?:next|another|new|other|khac|moi|thay|ke tiep|tiep theo)(?!\\p{L}))", OPENING = "(?:mua(?! lai)|long|buy|short|ban khong|sell (?:it |them |that )?short|go (?:long|short)|vao (?:lenh|long|short)|mo (?:lenh|vi the|long|short)|open|enter)(?!\\p{L})" + AGAIN_ONE, OPENS_THEN = new RegExp(`^(?:,? [\\p{L}\\p{N}]+){0,5}?,? (?:thi|then) (?:la |minh |se )?${OPENING}`, "u"), OPENS_NEXT = new RegExp(`^(?: [\\p{L}\\p{N}]+){0,4}?,? ${OPENING}`, "u"), OPENS_WHEN = new RegExp(`(?<!\\p{L})${OPENING}[^,;]*${WHEN.source}`, "u");
/** Typed without accents "dong" is a coin or closes, and "roi" is then or leaves. */
const EITHER = /(?<!\p{L})(?:dong|roi)(?!\p{L})/gu;
/** "Don't close when it leaves the top 8 any more". */
const NOT_CLOSING = /(?<!\p{L})(?:don'?t|do not|never|stop|no longer|no|khong|dung|thoi|ngung|khoi)(?: (?:can|phai|co|to|any|the))* (?:close|closing|exit|exiting|sell|selling|dong|thoat|ban(?! khong)|chot)(?!\p{L})(?!.*(?<!\p{L})(?:until|till|unless|(?:den|toi|tru) khi)(?!\p{L}))/u;
/** A plain "not" says nothing about closing: "but not the 3 weakest" leaves them out. */
const PLAIN_NOT = /(?<!\p{L})(?:not|isn'?t|aren'?t|khong phai|khong o|khong nam|khong thuoc)(?: \p{L}+){0,6} ?$/u;
const MEMBER = /(?<!\p{L})(?:becomes?|is|gets? into|enters?|joins?|(?:falls?|drops?|sinks?|slips?|goes) (?:in)?to|(?:tut|rot|roi) xuong(?: nhom)?|tro thanh|thuoc|nam trong|lot vao|roi vao|vao nhom|la)(?: (?:one|of|the|a|part|among|in|into|mot|trong|so|nhom|top|cac)){0,5} ?$/u;

/** "Hold while it is among the 8 strongest", "giữ khi còn trong top 8" is leaving, said from the other side. */
const WHILE = "(?:hold(?:s|ing)?|keep(?:s|ing)?|stays?|staying|giu|om)(?: \\p{L}+){0,4} (?:while|as long as|so long as|khi (?:van )?con|mien (?:la|con)|chung nao(?: con)?|(?:den|toi) khi (?:no )?(?:het|khong con))", STAYS = new RegExp(`(?<!\\p{L})${WHILE}(?: \\p{L}+){0,6} ?$`, "u");

function roleOf(t: Text, x: Span): Role {
  const lead = leadOf(t, x.start), after = tailOf(t, x.end);
  if (LEFT_OUT.test(lead)) return SWAPPED.test(lead) ? "none" : "drop";
  const waits = WHEN.test(lead), closes = CLOSING.test(lead), left = LEFT_BY.test(lead), buys = OPENS_WHEN.test(lead), firm = t.bare ? lead.replace(EITHER, "~") : lead;
  // A word about closing before the group says more than one about opening behind it: "sell when it is one of the 5 weakest, then buy".
  if (!CLOSING.test(firm) && !LEFT_BY.test(firm) && (buys || OPENS_THEN.test(after) || (waits && !closes && !left && OPENS_NEXT.test(after)))) return "open";
  if (NOT_CLOSING.test(lead)) return "none";
  if (left || STAYS.test(lead)) return !STAYS.test(lead) && PLAIN_NOT.test(lead) && !closes && !CLOSES_AFTER.test(after) && !/^(?: \p{L}+){0,3} (?:any ?more|nua)(?!\p{L})/u.test(after) ? "drop" : "leave";
  if (waits && MEMBER.test(lead) && (closes || CLOSES_AFTER.test(after))) return "reach";
  return "open";
}

const overlaps = (a: Span, b: Span) => a.start < b.end && a.end > b.start;
const hits = (t: Text, re: RegExp): (Span & { count: number })[] => [...words(t).matchAll(re)].flatMap((m) => {
  const word = m.slice(1).find((x) => x !== undefined)!, at = m.index + m[0].indexOf(word), written = t.plain.slice(at, at + word.length);
  // "Mạnh nhất năm nay" has no five in it, and "sau" is "after": with accents in the text a number word needs its own.
  const count = /^\d/.test(word) ? Number(word) : t.bare ? FOLDED[word] : NUMBERS[written];
  return count !== undefined && count >= 2 ? [{ start: m.index, end: m.index + m[0].length, count }] : [];
});
function mentionsOf(t: Text): Mention[] {
  const out: Mention[] = [], add = (x: Span & { count: number }, which: End, loose: boolean) => {
    const i = out.findIndex((y) => overlaps(x, y));
    // The longer phrase holds the shorter one: "top 5 coin giảm mạnh nhất" is one group, not a top 5 as well.
    if (i >= 0) { if (out[i]!.end - out[i]!.start >= x.end - x.start) return; out.splice(i, 1); }
    const role = roleOf(t, x); out.push({ ...x, which, loose, role, split: role === "reach" && (OPENS_WHEN.test(leadOf(t, x.start)) || OPENS_THEN.test(tailOf(t, x.end))) });
  };
  for (const p of ONE) for (const x of hits(t, p.re)) add(x, p.which, p.loose);
  for (const [up, down] of PAIRS) {
    const a = hits(t, up).filter((x) => !out.some((y) => overlaps(x, y))), b = hits(t, down).filter((x) => !out.some((y) => overlaps(x, y)));
    // "Top 5 coins by volume" has no other end.
    if ((a.length || out.some((x) => x.which === "strong")) && (b.length || out.some((x) => x.which === "weak"))) { for (const x of a) add(x, "strong", false); for (const x of b) add(x, "weak", false); }
  }
  // "Long the strongest coin, short the 3 weakest": the end without a number is one.
  const ends = new Set(out.filter((x) => x.role === "open").map((x) => x.which));
  if (ends.size === 1) { const other: End = ends.has("strong") ? "weak" : "strong", re = compile(`(?:the |con |dong |coin )?(?:${other === "strong" ? "strongest|steadiest|(?<!giam )(?<!giam gia )(?<!yeu )manh nhat|khoe nhat" : "weakest|yeu nhat|te nhat"})(?: ${KIND})?${NOT_MARKETS}`); for (const m of words(t).matchAll(re)) { const x = { start: m.index, end: m.index + m[0].length, count: 1 }; if (!out.some((y) => overlaps(x, y)) && roleOf(t, x) === "open") add(x, other, false); } }
  out.sort((a, b) => a.start - b.start);
  // "When it leaves the 8 strongest or the 8 weakest": the second one has no word of its own, not behind it either, and goes with the first.
  for (const [i, x] of out.entries()) if (i && x.role === "open" && (/^ ?(?:[,.;:\n]|$|(?:any ?more|nua)(?!\p{L}))/u.test(words(t).slice(x.end)) || CLOSES_AFTER.test(tailOf(t, x.end))) && out[i - 1]!.role !== "open" && /^ ?(?:\/|&|or|and|hoac|va|hay|nor) ?(?:(?:the|top|cac|nhom) )*$/u.test(words(t).slice(out[i - 1]!.end, x.start))) x.role = out[i - 1]!.role;
  return out;
}

/** The one verb in a stretch of the text; none when both are there, as before "long/short 5 mạnh 5 yếu". */
const verbIn = (t: Text, from: number, to: number): Verb => { const has = (list: readonly string[]) => find(t, list).some((s) => s.start >= from && s.end <= to), b = has(BUYS), s = has(SELLS); return b === s ? null : b ? "buy" : "sell"; };
/**
 * What is done with each group. A verb stands before its group ("long the 5 strongest, short the 5 weakest") or after it
 * ("5 strongest long, 5 weakest short"): one between the two belongs to the side of the comma it stands on.
 */
function verbs(t: Text, first: Span, second: Span, closing: boolean): [Verb, Verb] {
  const stop = /[.;\n]/.exec(words(t).slice(second.end)), before = verbIn(t, Math.max(0, words(t).lastIndexOf(". ", first.start)), first.start), after = verbIn(t, second.end, stop ? second.end + stop.index : words(t).length);
  const seam = [...words(t).slice(first.end, second.start).matchAll(/[,;|\\/+&]|(?<!\p{L})(?:and|then|while|but|va|con|roi)(?!\p{L})/gu)].at(-1);
  if (!seam) { const between = verbIn(t, first.end, second.start); return before || !after ? [before, between] : [between, after]; }
  // "Buy the 5 strongest, sell when they leave the 8 strongest and short the 5 weakest": that sell is not about opening.
  const at = first.end + seam.index, left = closing ? null : verbIn(t, first.end, at), right = verbIn(t, at, second.start);
  return [left ?? before, right ?? (left || !before ? after : null)];
}

/** "Đổi 5 mạnh 5 yếu thành 3 mạnh 3 yếu", "change the 5 strongest to 3": what stands after the arrow counts. */
const INTO = /(?<!\p{L})(?:to|into|thanh|sang|xuong|len)(?!\p{L})|->|→/gu;
export function basketOf(t: Text, model: Quotes = { opens: [], closes: [] }): Basket {
  const all = mentionsOf(t), by = (list: readonly Span[], x: Span) => list.some((q) => overlaps(q, x));
  // A quote of the whole sentence says nothing about one of its groups.
  const opened = (x: Mention) => !by(model.closes, x) && model.opens.some((q) => overlaps(q, x) && !all.some((y) => y !== x && y.role === "open" && overlaps(q, y))), top = outOfTop(t), closes = (x: Mention) => !by(model.opens, x) && model.closes.some((q) => overlaps(q, x) && !all.some((y) => y !== x && overlaps(q, y)) && !(top && !overlaps(top, x) && overlaps(q, top)));
  // Where the words say both, the model decides. Where it says something else than the words, or nothing about words that say both, the user is asked.
  for (const x of all) if (x.split && opened(x)) x.role = "open";
  const unsure = all.find((x) => (x.role === "leave" && opened(x)) || (x.role === "reach" && (x.split ? !by(model.closes, x) : opened(x))));
  // A verb right before the group is no matter of doubt.
  const doubted = all.filter((x) => x.role === "open" && closes(x) && !/(?<!\p{L})(?:buy|long|short|mua|ban khong)(?: (?:the|top|cac|nhom|only|chi))* ?$/u.test(leadOf(t, x.start))), doubt = unsure ?? doubted[0], last = [...words(t).matchAll(INTO)].map((m) => m.index).filter((i) => all.some((x) => x.role === "open" && x.end <= i && /^(?: \p{L}+){0,2} ?$/u.test(words(t).slice(x.end, i)))).at(-1);
  let open = all.filter((x) => x.role === "open" && !doubted.includes(x));
  if (last !== undefined) {
    const later = open.filter((x) => x.start >= last), bare = new RegExp(`^(?:->|→|\\p{L}+) (?:(?:the|just|only|chi|con) )*${DIGITS}${NO_UNIT}`, "u").exec(words(t).slice(last));
    if (later.length) open = later; else if (bare && Number(bare[1]) >= 2) open = open.map((x, i, list) => ({ ...x, count: Number(bare[1]), end: i === list.length - 1 ? last + bare[0].length : x.end }));
  }
  const strong = open.find((x) => x.which === "strong"), weak = open.find((x) => x.which === "weak"), among = (x: Span, y: Span) => all.some((z) => (z.role === "leave" || z.role === "reach") && z.start > x.end && z.end < y.start), [a, b] = strong && weak ? (strong.start < weak.start ? verbs(t, strong, weak, among(strong, weak)) : [...verbs(t, weak, strong, among(weak, strong))].reverse()) : [null, null];
  const start = Math.min(strong?.start ?? Infinity, weak?.start ?? Infinity), end = Math.max(strong?.end ?? 0, weak?.end ?? 0), of = (role: Role) => all.find((x) => x.role === role), left = of("leave"), reach = of("reach"), drop = of("drop"), out = left ? null : top;
  return {
    open: strong || weak ? { start, end, strong: strong?.count ?? null, weak: weak?.count ?? null, against: (a === "sell" && b !== "sell") || (b === "buy" && a !== "buy"), sure: a !== null && b !== null, loose: !weak && strong!.loose } : null,
    leave: left ? { start: left.start, end: left.end, count: left.count, which: left.which } : out && !(strong && overlaps(out, strong)) && !(weak && overlaps(out, weak)) ? out : null,
    reach: reach ? { start: reach.start, end: reach.end, count: reach.count, which: reach.which } : null, drop: drop ? { start: drop.start, end: drop.end, count: drop.count, which: drop.which, sure: LEFT_OUT.test(leadOf(t, drop.start)) && !TOLD.test(leadOf(t, drop.start)), state: /(?<!\p{L})(?:one of|in|among|part of|thuoc|nam|o)(?!\p{L})[^,;]*$/u.test(leadOf(t, drop.start)) } : null,
    doubt: doubt ? { start: doubt.start, end: doubt.end, count: doubt.count, which: doubt.which, is: doubt.role === "leave" || doubt.role === "reach" ? doubt.role : null } : null, named: all,
  };
}
export const groupsOf = (t: Text): Groups | null => basketOf(t).open;

/** "Close when it drops out of the top 8", "rớt top 10 thì bán", "khi nó rời nhóm". "Out of the top 20 by volume" is where the coins come from. */
const TOP = `(?:(?:the|its|top|first|best|nhom|ro) ){0,3}(?:top |first |best |nhom |ro )(?:(?:the|coins?|con) )?${DIGITS}${NO_UNIT}(?! (?:(?:coins?|markets?|con|dong) )?(?:by|theo|most|giao dich|largest|biggest|von hoa))`, OUT_WORDS = LEAVING;
const OUT_TOP = new RegExp(`(?<!\\p{L})(${OUT_WORDS}|${WHILE})(?: (?:it|is|still|no|van|con|in|one|of|part|after|among|trong|thuoc|nam|o|khoi)){0,5} ${TOP}`, "gu"), OUT_GROUP = new RegExp(`(?<!\\p{L})(${OUT_WORDS})(?: (?:in|one|of|part|trong|thuoc|nam|khoi)){0,3} (?:the |its |this |that )?(?:group|ranking|list|nhom|ro|bang xep hang|top)(?! ?\\d)(?!\\p{L})`, "gu");
const LOOSE_OUT = /^(?:out of|outside(?: of)?|not|isn'?t|aren'?t|khong phai|khong o|khong nam|khong thuoc)$/u;
function outOfTop(t: Text): Out | null {
  for (const re of [OUT_TOP, OUT_GROUP]) for (const m of words(t).matchAll(re)) {
    const lead = leadOf(t, m.index);
    // "Out of" alone says nothing about closing: "the 5 strongest out of the top 20".
    if (LOOSE_OUT.test(m[1]!) && !(CLOSING.test(lead) || WHEN.test(lead) || /^(?: \p{L}+){0,2} (?:any ?more|nua)(?!\p{L})/u.test(words(t).slice(m.index + m[0].length)))) continue;
    if (NOT_CLOSING.test(lead) || (t.bare && /^roi/.test(m[1]!) && OPENS_THEN.test(tailOf(t, m.index + m[0].length)))) continue;
    return { start: m.index, end: m.index + m[0].length, count: m[2] ? Number(m[2]) : null, which: null };
  }
  return null;
}

/** The words that ask for steady climbs and not for the largest jump. */
export const STEADY = ["steady", "steadily", "steadiest", "smooth(?:ly|est)?", "risk[ -]?adjusted", "sharpe", "tăng đều", "giảm đều", "đều đặn", "đi đều", "ổn định", "mượt"];
/** How far back, in a word: "of the past week", "tháng qua". Not "every week", which says how often. */
const BACK: readonly (readonly [number, readonly string[]])[] = [
  [168, ["(?:past|last|this|previous|of the) week", "week's", "weekly (?:returns?|gains?|performance|change|moves?)", "tuần (?:qua|này|trước|vừa rồi)", "trong tuần"]],
  [720, ["(?:past|last|this|previous|of the) month", "month's", "monthly (?:returns?|gains?|performance|change|moves?)", "tháng (?:qua|này|trước|vừa rồi)", "trong tháng"]],
  [24, ["today", "(?:past|last|previous|of the) day", "daily (?:returns?|gains?|performance|change|moves?)", "hôm nay", "hôm qua", "trong ngày"]],
];
/** "Lợi nhuận ổn định", "a steady income" is a wish about the money, not about the coins. */
export const steadyIn = (t: Text): boolean => find(t, STEADY).some((s) => !/(?<!\p{L})(?:incomes?|profits?|earn(?:s|ings?)?|money|loi nhuan|thu nhap|lai|tien|kiem)(?!\p{L})/u.test(leadOf(t, s.start) + (/^[^,.;:\n]*/.exec(words(t).slice(s.start))?.[0] ?? "")));
/** "For 3 days, then close", "3 ngày thì bán": how long it is held. "Then sell when" speaks of something else. */
const THEN_CLOSES = /^(?: ?,)?(?: (?:and|then|thi|roi|la|se))+ (?:sell|close|exit|get out|dong|ban|chot|thoat)(?: (?:it|them|all|everything|out|het|di|luon|ra|no|chung|lenh))*(?= ?$| ?[,.;])|^(?: ?,)? (?:dong|ban|chot|thoat)(?= ?$| ?[,.;])/u;
export const thenCloses = (t: Text, x: Span): boolean => THEN_CLOSES.test(words(t).slice(x.end));
const LENGTH = new RegExp(`(?<![\\p{L}\\p{N}])(${Object.keys(FOLDED).join("|")}) (days?|weeks?|months?|ngay|tuan|thang)(?!\\p{L})`, "gu");
export function backOf(t: Text): (Span & { hours: number }) | null {
  // "Over two weeks", "ba tuần qua": the reader of numbers knows only digits.
  for (const m of words(t).matchAll(LENGTH)) {
    const n = t.bare ? FOLDED[m[1]!] : NUMBERS[t.plain.slice(m.index, m.index + m[1]!.length)], unit = /^(?:w|tu)/.test(m[2]!) ? 168 : /^(?:m|th)/.test(m[2]!) ? 720 : 24, x = { start: m.index, end: m.index + m[0].length };
    if (n !== undefined && !/(?<!\p{L})(?:every|each|moi|after|sau|hold|giu|wait|cho|cooldown)(?: \p{L}+)? ?$/u.test(words(t).slice(0, m.index)) && !/^ ?(?:sau|later)(?!\p{L})/u.test(words(t).slice(x.end))) return { ...x, hours: n * unit };
  }
  for (const [hours, words] of BACK) { const s = find(t, words)[0]; if (s) return { ...s, hours }; }
  return null;
}
const BETWEEN = new Set("over in of for during within from across measured ranked ranking based on by the a last past previous recent trong qua theo tinh xep hang xet dua tren cua suot vong gan nhat coin coins market markets stock stocks con dong ma co phieu trailing return returns performance look looks looking back lookback window period khung chu ky".split(" "));
const between = (t: Text, g: Span, x: Span): string[] => words(t).slice(g.end, x.start).split(/[ ,]+/u).filter(Boolean);
/** "Over 7 days", "of the past 7 days", "7 ngày qua": nothing else than how far back. */
export const looksBack = (t: Text, g: Span, x: Span): boolean => /(?<!\p{L})(?:over|last|past|previous|trailing|ranked|xet|theo)(?: (?:the|by|last|past|previous))* ?$/u.test(words(t).slice(0, x.start)) || (x.start >= g.end && /^ (?:qua|gan day|vua roi)(?!\p{L})/u.test(words(t).slice(x.end)));
/** Is a length of time beside the groups how far back they look? Only right next to them, or after "over", "in the last", "ranked by". */
export function isBack(t: Text, g: Span, x: Span): boolean {
  if (x.start >= g.end) return between(t, g, x).every((w) => BETWEEN.has(w)) && !/^ ?-?(?:days?|d)? ?(?:sau|later|high|highs|low|lows|ema|sma|ma|average|moving|dinh|trung binh|moi (?:vao|mua|dong|ban)|cooldown|hold)(?!\p{L})/u.test(words(t).slice(x.end));
  // "5 coin mạnh nhất 7 ngày thì long, 5 coin yếu nhất thì short": right behind the first of the two.
  if (x.start > g.start && /(?<!\p{L})(?:strongest|weakest|steadiest|best performing|worst performing|(?:manh|yeu|khoe|te|nhieu|sau|deu|tot) nhat)(?: (?:coins?|markets?|stocks?|con|dong|ma|co phieu|trong|qua))* ?$/u.test(words(t).slice(0, x.start)) && !/^ ?-?(?:sau|later|high|low|ema|sma|ma|average|dinh)(?!\p{L})/u.test(words(t).slice(x.end))) return true;
  return /(?<!\p{L})(?:over|in|within|for|by|ranked|ranking|last|past|trong|theo|qua|xet|tren)(?: (?:the|by|on|last|past|previous|a|trong|vong))* ?$/u.test(words(t).slice(0, x.start)) && !/(?:hold|cooldown|wait|giu|cho|nghi|moving|average|ema|sma)/u.test(leadOf(t, x.start)) && !/(?:high|low|ema|sma|average|dinh|day(?= )|trung binh)/u.test(words(t).slice(x.end, g.start));
}

/** Ranked again, whatever else is said about when. */
const AGAIN = ["re-?rank(?:s|ed|ing)?", "re-?balanc(?:e|es|ed|ing)", "rank(?:s|ed|ing)?(?: them| it)? again", "re-?pick(?:s|ed|ing)?", "pick(?:s|ed|ing)?(?: them)? again", "rotat(?:e|es|ed|ing)", "refresh(?:es|ed|ing)?", "xếp hạng lại", "xếp lại", "chọn lại", "lọc lại", "cân bằng lại", "cân lại", "tái cân bằng", "cơ cấu lại", "đảo (?:rổ|danh mục|hàng)", "đổi rổ", "thay rổ"];
const PER: Readonly<Record<string, number>> = { hour: 1 / 24, gio: 1 / 24, tieng: 1 / 24, day: 1, ngay: 1, week: 7, tuan: 7, month: 30, thang: 30 };
const EVERY = /(?<![\p{L}\p{N}])(?:(?:every|each|moi|hang|cu)(?: (\d{1,2}|other))? (hour|day|week|month|gio|tieng|ngay|tuan|thang)s?|(daily|weekly|monthly|hourly)(?! (?:returns?|gains?|performance|change|moves?|candles?|bars?|close|high|low|loss|stop|trend))|(\d{1,2}) (ngay|tuan|thang) (?:mot|1) lan|once an? (day|week|month)|(ngay|tuan) nao cung)(?!\p{L})/gu;
/** "At most 3 trades a day", "lose 5 % every day": the day belongs to a limit. */
const LIMIT = /(?:lenh|trades?|entries|orders?|positions?|vi the|%|lo|loss|lose|losers?)(?: (?:moi|a|per|in))? ?$/u;
/** `days`: how often, or null when only "rank again" is said. */
/** "Each week at most 5 trades" is a limit too. */
const LIMIT_AFTER = /^,? ?(?:(?:open|trade|take|mo|vao|danh) )?(?:at most|max(?:imum)?|up to|no more than|only|not more than|toi da|khong qua|nhieu nhat|chi)(?: \p{L}+)? \d+ (?:new )?(?:trades?|entries|orders?|positions?|lenh|vi the)/u;
export type Rhythm = { days: number | null; again: boolean; spans: readonly Span[] };
export function rhythmOf(t: Text): Rhythm | null {
  const again = find(t, AGAIN), every = [...words(t).matchAll(EVERY)].filter((m) => !LIMIT.test(words(t).slice(Math.max(0, m.index - 24), m.index)) && !LIMIT_AFTER.test(words(t).slice(m.index + m[0].length)));
  if (!again.length && !every.length) return null;
  const m = every[0], unit = m && (m[2] ?? m[5] ?? m[6] ?? m[7]), word = m?.[3], times = m?.[1] === "other" ? 2 : Number(m?.[1] ?? m?.[4] ?? 1);
  return { days: !m ? null : word ? { hourly: 1 / 24, daily: 1, weekly: 7, monthly: 30 }[word]! : PER[unit!]! * times, again: again.length > 0, spans: [...again, ...every.map((x) => ({ start: x.index, end: x.index + x[0].length }))] };
}
