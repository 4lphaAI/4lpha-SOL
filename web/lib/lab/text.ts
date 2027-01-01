// What the user wrote, read by code (docs/specs/strategy-builder.md section 4): numbers with their unit, the number next to
// a keyword, markets, long or short, and the ideas named. English and Vietnamese, with or without accents. The model's
// draft is checked against this; nothing here asks a model.
import { COINS, MARKET_SYMBOLS, MARKETS, STOCKS, type BlockName, type MarketSymbol, type Timeframe } from "@4lpha/strategy-engine";

/** One text in two spellings of the same length, so that a place in one is the same place in the other. */
export type Text = { original: string; plain: string; folded: string; bare: boolean };

const foldChar = (c: string) => (c === "đ" ? "d" : (c.normalize("NFD")[0] ?? c));
const fold = (s: string) => s.replace(/[^\x00-\x7f]/g, foldChar);
export function read(input: string): Text {
  const original = input.normalize("NFC").replace(/[‘’]/g, "'").replace(/(?<=\p{Script=Han})(?=[A-Za-z0-9$])|(?<=[A-Za-z0-9%])(?=\p{Script=Han})/gu, " ").replace(/\s+/g, " ").trim();
  // Lower case can change a letter's length in a few alphabets; those letters stay as they are.
  const plain = original.replace(/./gsu, (c) => (c.toLowerCase().length === c.length ? c.toLowerCase() : c));
  const folded = fold(plain);
  return { original, plain, folded, bare: plain === folded };
}

type Span = { start: number; end: number };
const cache = new Map<string, RegExp>();
const bounded = (source: string) => {
  let re = cache.get(source);
  if (!re) cache.set(source, (re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${source})(?![\\p{L}\\p{N}])`, "gu")));
  return re;
};
/**
 * Places of any of the terms. A single Vietnamese word with accents must be written with them, unless the whole text has
 * none: "vâng" is not "vàng" and "bạn" is not "bán". A word without accents is never one with them: "lòng" is not "long",
 * "ơi" is not "oi". Longer phrases match without accents too. A few words mean too many things without accents ("ban",
 * "nen", "vang"); there only the phrases that hold them count.
 */
const NEEDS_ACCENTS: ReadonlySet<string> = new Set(["bán", "vàng", "nén", "dầu", "bạc", "âm", "đỏ", "múc"]);
export function find(t: Text, terms: readonly string[]): Span[] {
  const out: Span[] = [];
  for (const term of terms) {
    const accented = /[^\x00-\x7f]/.test(term), folded = accented ? fold(term.normalize("NFC")) : term;
    if (t.bare && NEEDS_ACCENTS.has(term)) continue;
    const strict = !accented || (!term.includes(" ") && !t.bare);
    for (const m of (strict ? t.plain : t.folded).matchAll(bounded(strict ? term : folded))) out.push({ start: m.index, end: m.index + m[0].length });
  }
  return out.sort((a, b) => a.start - b.start || b.end - a.end);
}
export const says = (t: Text, terms: readonly string[]): boolean => find(t, terms).length > 0;

/** "Never short", "not 5x", "không long": the words right before a place turn it down. */
const DENIED = /(?<![\p{L}\p{N}])(?:never|not?|don'?t|do not|without|avoid|không|đừng|chẳng|khong)(?: (?:ever|go|going|open|opening|use|using|take|taking|trade|trading|want|to|any|a|an|the|at|with|bao giờ|bao gio|đánh|danh|vào|vao|mở|mo|lệnh|lenh|muốn|muon|được|duoc|cần|can|có|co|dùng|dung|cho))* ?\$?$/u;
export const denied = (t: Text, s: Span): boolean => DENIED.test(t.plain.slice(Math.max(0, s.start - 40), s.start));

// ---- Numbers ----

export type Unit = "pct" | "times" | "atr" | "usd" | "minutes" | "hours" | "days" | "bars" | "clock" | null;
export type NumberToken = Span & {
  raw: string;
  /** Every value a field may hold for this number: "15m" can be 15 minutes or 15 million. */
  values: readonly number[];
  unit: Unit;
  /** The length of time it names, in hours. */
  hours?: number;
  /** Spelled without digits ("a week", "gấp đôi"): it may back up a value but nobody is asked about it. */
  quiet?: true;
};

const DIGITS = String.raw`\d{1,3}(?:[.,]\d{3})+(?![.,]?\d)|\d+(?:[.,]\d+)?`;
const UNITS: ReadonlyArray<readonly [Unit, string, number?]> = [
  ["pct", String.raw`%|percent|pct|phan tram`],
  ["atr", String.raw`x? ?(?:the )?atr|lan atr`],
  ["usd", String.raw`usdc|usdt|usd|dollars?|\$|do(?: la)?|u`],
  ["times", String.raw`x|times|lan`],
  ["bars", String.raw`-?(?:bars?|candles?|periods?|nen|phien)`],
  ["clock", String.raw`am|pm`],
  ["minutes", String.raw`minutes?|mins?|phut`, 1 / 60],
  ["hours", String.raw`-?(?:hours?|hrs?|h|gio|tieng)`, 1],
  ["days", String.raw`-?(?:days?|d|ngay)`, 24],
  ["days", String.raw`-?(?:weeks?|w|tuan)`, 168],
  ["days", String.raw`-?(?:months?|thang)`, 720],
];
const NUMBER = new RegExp(String.raw`(?<![\d.,])(\$ ?)?(${DIGITS})(?: ?(k|mm|million|mil|trieu|tr|m|billion|bn|b|ty)(?![\p{L}\p{N}]))?(?:(?! [hdm]\d) ?(${UNITS.map((u) => u[1]).join("|")})(?![\p{L}]))?`, "gu");
const scale: Record<string, number> = { k: 1e3, mm: 1e6, million: 1e6, mil: 1e6, trieu: 1e6, tr: 1e6, m: 1e6, billion: 1e9, bn: 1e9, b: 1e9, ty: 1e9 };

function valuesOf(raw: string): number[] {
  const groups = raw.split(/[.,]/);
  const decimal = Number(raw.replace(",", "."));
  if (groups.length > 1 && groups.slice(1).every((g) => g.length === 3) && groups[0] !== "0") {
    const whole = Number(groups.join(""));
    // "1.000" is a thousand to a Vietnamese reader and one to an English one.
    return groups.length === 2 && raw.includes(".") ? [whole, decimal] : [whole];
  }
  return [decimal];
}
/** The moments a stock market is known by; code knows their hours, so nobody has to write them. */
const US = "(?:us|american|new york|ny|nyse|wall street)(?: stock)?(?: market| session| trading)?", MY = "(?:mỹ|hoa kỳ|new york|ny|wall street|phố wall)", FLOOR = "(?:phiên|giờ|sàn|thị trường)(?: giao dịch)?(?: chứng khoán)?";
const PART = "(?:(?:\\d+|one|two|three|half an?|few) ?)?(?:minutes?|mins?|hours?|half hour|bars?|candles?)";
export const US_OPEN = [US + "(?: (?:has )?just)? open(?:s|ed|ing(?! hours| times))?", "market open(?:s|ing(?! hours| times))?", "opening bell", "(?:open(?:ing)?|start|beginning|first " + PART + ") of (?:the )?" + US,
  MY + " (?:(?:vừa|mới|bắt đầu) ){0,2}mở(?: (?:cửa|phiên))?(?! rộng)", "(?:đầu|mở(?: cửa| đầu)?|bắt đầu) " + FLOOR + " " + MY, "mở cửa " + MY];
export const US_SESSION = [US + "(?: market| trading)? (?:session|hours)", US + " is open", "phiên(?: giao dịch)?(?: chứng khoán)? " + MY, "giờ (?:giao dịch|làm việc|hành chính)(?: chứng khoán| thị trường)? " + MY, MY + " đang mở(?: cửa)?"];
export const US_CLOSE = [US + " (?:closes?|closing|ends?|is over)", "market clos(?:es?|ing)", "closing bell", "(?:close|closing|end|(?:last|final) " + PART + ") of (?:the )?" + US,
  MY + " (?:(?:sắp|chuẩn bị|gần) ){0,2}(?:đóng|kết thúc|hết)(?: (?:cửa|phiên))?", "(?:cuối|đóng(?: cửa)?|kết thúc|hết) " + FLOOR + " " + MY];
/** Halves of the US session: 09:30 to 12:45 and 12:45 to 16:00. */
export const US_HALVES = { first: ["(?:first|1st|opening) half of (?:the )?" + US, "nửa (?:đầu|trước) (?:của )?" + FLOOR + " " + MY], second: ["(?:second|2nd|last|latter|final|other|back) half of (?:the )?" + US, "nửa (?:cuối|sau) (?:của )?" + FLOOR + " " + MY] } as const;
const DAY_NAME = "(?:mon|tues|wednes|thurs|fri|satur|sun)days?", THU = "(?:thứ (?:hai|ba|tư|năm|sáu|bảy|[2-7])|t[2-7]|chủ nhật|cn)";
/** The open or the close of a market that is not named: "at the Friday close", "vào cuối phiên". Whose it is depends on what the card trades. "Close on Friday" is only the verb. */
export const ITS_CLOSE = ["(?:(?:at|by|into|before|after|near|until) (?:the )?|the )(?:(?:" + DAY_NAME + "|day)(?:'s)? )?close(?! (?:to|above|below|over|under|when|if)| of (?:the |a |each |every )?(?:candle|bar|\\d))", DAY_NAME + "(?:'s)? close(?! (?:to|above|below|over|under|when|if|all|every|it|the|my|out))", "close of (?:the )?(?:day|trading|session|business|" + DAY_NAME + ")", "end of (?:the |each |every )?(?:trading day|session|trading)", "(?:cuối|hết|kết thúc) phiên", "giờ đóng cửa", "(?:lúc|khi|trước(?: khi)?) (?:thị trường |sàn |phiên )?đóng cửa"];
export const ITS_OPEN = ["(?:(?:at|from|after|before|near|until) (?:the )?|the )(?:" + DAY_NAME + "(?:'s)? )?open(?! (?:position|trade|order|interest|above|below))", DAY_NAME + "(?:'s)? open(?! (?:position|trade|order|interest|a|the))", "(?:đầu|mở|bắt đầu) phiên", "giờ mở cửa", "(?:lúc|khi|trước(?: khi)?) (?:thị trường |sàn |phiên )?mở cửa"];
/** Days that come once a month or every other week: the calendar of a card has only the seven days of a week. */
export const NOT_WEEKLY = ["(?:first|last|second|third|fourth|1st|2nd|3rd|4th|final) (?:(?:trading|business|working) )?(?:day|week|weekend|" + DAY_NAME + ")s? (?:of|in) (?:the |a |each |every )?(?:month|quarter|year)", "every (?:other|second|third|2nd|3rd) (?:day|week|weekend|" + DAY_NAME + ")", "alternat(?:e|ing) (?:days?|weeks?|" + DAY_NAME + ")", "(?:start|beginning|end|middle|turn) of (?:the |a |each |every )?(?:month|quarter|year)", "month[ -]?end", "(?:once|twice) a (?:month|quarter)",
  "(?:" + THU + "|ngày|tuần|phiên|cuối tuần) (?:đầu|cuối)(?: tiên| cùng)? (?:của |trong )?(?:mỗi |hàng |hằng |các )?(?:tháng|quý|năm)", "(?:đầu|cuối|giữa) (?:mỗi |hàng |hằng )?(?:tháng|quý)", "cách (?:ngày|tuần)", "(?:2|hai) (?:tuần|ngày) (?:một|1) lần"];
/** Which piece of a day or a session is meant, when nothing says its hours. */
export const SOME_PIECE = ["half(?!(?: an)?[ -]hours?)", "halfway(?: through)?", "mid(?:dle|way)?", "early", "late(?! than)", "nửa(?! (?:tiếng|giờ|đêm))", "giữa", "sớm", "muộn"];
/** Words for a part of the day whose hours nobody has said. */
export const PART_OF_DAY = ["(?:sáng|trưa|chiều|tối|đêm) (?:các |mỗi )?" + THU, "(?:vào|mỗi|hàng|hằng|các|về) (?:sáng|trưa|tối|đêm)(?! (?:đa|thiểu|ưu))", "rạng sáng", "(?:pre|after)[ -]?(?:market|hours)", "mornings?(?! star)", "evenings?(?! star)", "afternoons?", "nights?", "(?:first|last|opening) hours? of (?:the )?(?:trading|day|session)", "đầu giờ(?: sáng| chiều)?", "ban đêm", "qua đêm", "overnight", "buổi (?:sáng|trưa|tối|chiều)",
  "(?:asian?|european?|london|tokyo) (?:session|open|close|hours|morning)", "phiên (?:á|âu|châu á|châu âu|london|tokyo)"];
const QUIET: ReadonlyArray<readonly [readonly string[], Partial<NumberToken> & { values: readonly number[] }]> = [
  [["twice", "double", "doubles", "gấp đôi", "gap doi", "hai lần"], { values: [2], unit: "times" }],
  [["triple", "gấp ba", "ba lần"], { values: [3], unit: "times" }],
  [["half", "một nửa", "nửa"], { values: [50, 0.5], unit: null }],
  [["break ?even", "hòa vốn", "hoà vốn", "về giá vào", "entry price"], { values: [0], unit: null }],
  [["daily", "a day", "one day", "per day", "một ngày", "hàng ngày", "mỗi ngày", "trong ngày"], { values: [1], unit: "days", hours: 24 }],
  [["weekly", "a week", "one week", "một tuần", "tuần qua"], { values: [1, 7], unit: "days", hours: 168 }],
  [["monthly", "a month", "one month", "một tháng", "tháng qua"], { values: [1, 30], unit: "days", hours: 720 }],
  [["hourly", "an hour", "one hour", "một giờ", "một tiếng"], { values: [1], unit: "hours", hours: 1 }],
  [["two hours", "hai (?:tiếng|giờ (?:đầu|cuối))"], { values: [2], unit: "hours", hours: 2 }], [["three hours", "ba (?:tiếng|giờ (?:đầu|cuối))"], { values: [3], unit: "hours", hours: 3 }],
  [["half (?:an )?hour", "nửa (?:tiếng|giờ)"], { values: [0.5, 30], unit: "hours", hours: 0.5 }],
  [["(?:first|last|final|opening) hour", "(?:giờ|tiếng) (?:đầu|cuối)(?: tiên| cùng)?"], { values: [1], unit: "hours", hours: 1 }],
  [["one", "một"], { values: [1], unit: null }], [["two", "hai"], { values: [2], unit: null }], [["three"], { values: [3], unit: null }],
  [["four", "bốn"], { values: [4], unit: null }], [["five"], { values: [5], unit: null }],
  // Known times and lengths that need no number in the text.
  [US_OPEN, { values: [9.5, 9.75, 10, 10.5], unit: "clock" }],
  [US_CLOSE, { values: [16, 15.75], unit: "clock" }],
  [[...US_SESSION, "giờ mỹ"], { values: [9.5, 16], unit: "clock" }],
  [["golden cross", "death cross", "giao cắt vàng", "giao cắt tử thần"], { values: [50, 200], unit: null }],
  [["turtle"], { values: [20], unit: "days", hours: 480 }],
];

const NO_AMOUNT = "(?! ?(?:%|h(?![a-z])|giờ|tiếng|nến|lệnh|x(?![a-z])|:\\d)|[.]?\\d)", NEXT_DAY = ` ?(?:,|/|&|\\+|-|–|và|đến|tới) ?(?:thứ |t)?[2-7]${NO_AMOUNT}`;
/** Parts of the text whose digits are not amounts: names, "24/7", "2 chiều", "thứ 2" (Monday). */
const NOT_AMOUNTS = [`(?:thứ |t)[2-7](?:${NEXT_DAY})*${NO_AMOUNT}`, String.raw`s ?& ?p ?500`, "sp ?500", "us[15]00", "nas(?:daq)?[ -]?100", "mag(?:nificent)? ?(?:7|seven)", String.raw`24 ?\/ ?7`, "2 (?:chiều|ways?|sides?|directions?)", "web ?3", "4lpha", "100 ?% (?:sure|chắc)",
  // A day's volume is what every filter and scan reads.
  "24 ?(?:h|hours?|hrs?) (?:trading )?(?:volume|vol)", "(?:volume|vol) (?:(?:in|over|of|the|last) )*24 ?(?:h|hours?|hrs?)", "khối lượng (?:giao dịch )?(?:trong )?24 ?(?:h|giờ|tiếng)"];

/** "US 100" and "US 500" are indexes, "give us 100 USDC" is an amount: only in capitals, after a word
 * for trading or in a list, and never with a currency or as the size of a trade. */
const US_INDEX = /(?<=^|(?<!\p{L})(?:buy|sell|long|short|trade|trading|the|on|and|or|mua|bán|đánh|và|hoặc) |, ?)US ([15])00(?![\p{L}\p{N}%]|[.,]\d| ?(?:usd[ct]?|dollars?|\$|đô|do|u|%|per|each|a trade|mỗi|moi)(?!\p{L}))/giu;
const usIndexes = (t: Text): (Span & { symbol: MarketSymbol })[] => [...t.original.matchAll(US_INDEX)].filter((m) => m[0].startsWith("US")).map((m) => ({ symbol: m[1] === "1" ? "QQQ" : "SPY", start: m.index, end: m.index + m[0].length }));

/** The half of the day behind an hour: "2:30pm", "8h30 tối". Without accents only the two words that mean nothing else. */
const HALF = /^ ?(am|pm|sáng|trưa|chiều(?! (?:long|short|mua|bán|tăng|giảm|lên|xuống|dài|đánh))|tối(?! (?:đa|thiểu|ưu))|đêm)(?!\p{L})/u, HALF_BARE = /^ ?(trua|chieu(?! (?:long|short|mua|ban|tang|giam|len|xuong|dai|danh))|(?:toi|dem)(?= (?:gio|den|thoi|nhe|utc)(?!\p{L})| ?[-,.;]| ?$))(?!\p{L})/u;
const halfOf = (t: Text, at: number): string | undefined => HALF.exec(t.original.slice(at).toLowerCase())?.[1] ?? (t.bare ? HALF_BARE.exec(t.folded.slice(at))?.[1] : undefined);
/** An hour that says no half of the day: "10 to 3", "until 2". */
export function bareHour(t: Text, x: NumberToken): boolean {
  const v = x.values[0]!, tail = t.folded.slice(x.start).match(/^\d+(?:(?::|h|g)[0-5]\d)? ?(?:h|gio|o'?clock)?(?!\p{L})/u);
  return !x.quiet && x.values.length === 1 && v >= 1 && v < 12 && tail !== null && !/^0/.test(x.raw) && !/[ap]\.?m\.?$/i.test(x.raw) && (x.unit === "clock" || x.unit === null || (x.unit === "hours" && /^\d+ ?(?:h|giờ|gio)$/i.test(x.raw)))
    && halfOf(t, x.start + tail[0].trimEnd().length) === undefined && !/^ ?(?:[ap]\.?m|in the morning)/.test(t.folded.slice(x.start + tail[0].length)) && !/(?:sáng|mornings?)(?: \p{L}+){0,3} ?$/iu.test(t.original.slice(Math.max(0, x.start - 24), x.start));
}
const inHalf = (h: number, said: string | undefined, half = said === "toi" ? "tối" : said === "dem" ? "đêm" : said): number[] => half === undefined || h >= 13 ? [h]
  : half === "am" ? [h >= 12 ? h - 12 : h]
  // "12h đêm" is midnight: the start of a day and the end of one.
  : (half === "đêm" || half === "tối") && h >= 12 ? (h === 12 ? [0, 24] : [h - 12])
  : h < 12 && (half === "pm" || half === "chiều" || half === "chieu" || half === "tối" || (half === "đêm" && h >= 6) || ((half === "trưa" || half === "trua") && h < 4)) ? [h + 12] : [h];

/** "x3", but not the end of "max 3". */
const TIMES_BEFORE = /(?<![\p{L}\p{N}])[x×] ?$/u;

export function numbersOf(t: Text): NumberToken[] {
  const names = [...find(t, NOT_AMOUNTS), ...usIndexes(t)], out: NumberToken[] = [];
  for (const m of t.folded.matchAll(NUMBER)) {
    const [all, dollar, digits, size, word] = m, start = m.index;
    let end = start + all.trimEnd().length;
    if (names.some((n) => start < n.end && end > n.start)) continue;
    // "x3": the multiplier stands before the number.
    const before = TIMES_BEFORE.test(t.folded.slice(Math.max(0, start - 3), start));
    // "15m candles" is a timeframe, not fifteen million bars.
    const frame = size === "m" && word !== undefined && /^-?(?:bars?|candles?|nen|phien|gio|ngay)$/.test(word);
    if (frame) { const text = `${digits}m`; out.push({ start, end: start + text.length, raw: t.original.slice(start, start + text.length), values: valuesOf(digits!), unit: "minutes", hours: Number(digits) / 60 }); continue; }
    const found = word ? UNITS.find((u) => new RegExp(`^(?:${u[1]})$`, "u").test(word)) : undefined;
    let unit: Unit = dollar ? "usd" : found?.[0] ?? (before ? "times" : null), values = valuesOf(digits!), hours: number | undefined;
    if (found?.[2] && !dollar) hours = values[0]! * found[2];
    if (size) {
      const big = values.map((v) => v * scale[size]!);
      // Without a money sign "15m" is a time first, and maybe millions.
      if (size === "m" && !dollar && !word) { unit = "minutes"; hours = values[0]! / 60; values = [...values, ...big]; } else { values = big; unit ??= dollar ? "usd" : null; }
    }
    if (word === "pm") values = values.map((v) => (v < 12 ? v + 12 : v));
    if (word === "am") values = values.flatMap((v) => (v === 12 ? [0, 24] : [v]));
    // "9 rưỡi tối", "4 giờ rưỡi", "1 tiếng rưỡi": half an hour more.
    const half = !size && !dollar && (word === undefined || word === "h" || word === "gio" || word === "tieng") && Number.isInteger(values[0]!) && values[0]! < 24 ? /^ ?ruoi(?![\p{L}\p{N}])/u.exec(t.folded.slice(end)) : null;
    if (half) { end += half[0].length; if (word === "tieng") { values = [values[0]! + 0.5]; hours = values[0]!; } }
    // "20:30", "20h30": the minutes belong to the hour.
    const clock = /^(?::|h|g)([0-5]\d)(?!\d)/.exec(t.folded.slice(start + (dollar?.length ?? 0) + digits!.length));
    if (clock && values[0]! < 24) { values = inHalf(values[0]! + Number(clock[1]) / 60, halfOf(t, start + (dollar?.length ?? 0) + digits!.length + clock[0].length)); unit = "clock"; hours = undefined; }
    // "Từ 9h30 đến 10h", "lúc 14h", "8h tối", "10h giờ New York": an hour of the day, not a length of time or a candle.
    else if (!dollar && !size && (unit === null || word === "h" || word === "gio") && Number.isInteger(values[0]!) && values[0]! <= 24) {
      const left = t.folded.slice(Math.max(0, start - 24), start), right = t.folded.slice(end).replace(/^ ?utc(?= (?:candles?|bars?|chart))/, ""), last = out.at(-1), part = halfOf(t, end);
      const candles = /(?:khung|timeframe|time frame|tf|chart|nen|candles?(?: of)?|bars?(?: of)?|giu|hold|after|doi|chuyen) ?(?:tu |from )?$/.test(left) || /^ ?(?:khung|timeframe|tf|chart|candles?|bars?|nen|close|dong)(?![\p{L}])/u.test(right);
      const second = last?.unit === "clock" && !last.quiet && /^(?:(?:h|g|:)?[0-5]\d)? ?(?:am|pm|sang|trua|chieu|toi|dem)? ?(?:den|toi|to|until|till|and|va|-|–) ?$/.test(t.folded.slice(last.end, start));
      const zoned = word !== undefined && /^ ?(?:sang|trua|chieu|toi|dem)? ?(?:den|toi|-|–) ?\d{1,2} ?(?:h|gio)? ?(?:sang |trua |chieu |toi |dem )?(?:utc|gmt|(?:gio )?(?:new york|ny|viet nam|vn)|gio my)(?![\p{L}])/u.test(right)
        // "Giờ Việt Nam: 20h đến 23h".
        || (word !== undefined && /(?:utc|gmt|viet nam|vn|new york|ny|gio my) ?:? ?$/.test(left) && /^ ?(?:den|toi|-|–) ?\d{1,2} ?(?:h|gio)(?![\p{L}])/u.test(right));
      const first = /(?:^|[^\p{L}])(?:tu|from|between) ?$/u.test(left) && word !== undefined && /^ ?(?:sang|trua|chieu|toi|dem)? ?(?:den|toi|to|until|till|and|-|–) ?(?:\d{1,2} ?(?:h|gio)|nua dem|(?:giua )?trua|(?:khi |luc )?(?:my |san |thi truong |phien )*(?:dong|mo))/.test(right) && !/^[14] ?h ?\S+ ?[14] ?h(?!\d)/.test(t.folded.slice(start));
      const zone = /^ ?(?:sang |trua |chieu |toi |dem )?(?:utc|gmt|(?:gio )?(?:new york|ny|viet nam|vn)|gio my|new york time|et)(?![\p{L}])/u.test(right);
      // "Between 8 and noon", "từ 9 rưỡi tối": the other end or the half says that it is an hour.
      const beside = /^ ?(?:to|till|until|and|-|–|den|toi) ?(?:noon|midday|midnight|nua dem|(?:giua )?trua)(?!\p{L})/u.test(right) || /(?:noon|midday|midnight|nua dem|trua|(?<!(?:when|after|if|for) (?:the |an? )?)(?:open|opening|bell)|mo cua) ?(?:to|till|until|and|-|–|den|toi) ?$/.test(left);
      if (half && !candles) values = [values[0]! + 0.5];
      if (!candles && (second || beside || half !== null || (word !== undefined && (first || zoned || zone || part || /luc ?$/.test(left))))) { unit = "clock"; hours = undefined; if (word !== "am" && word !== "pm") values = inHalf(values[0]!, part); }
    }
    if (/^:[0-5]\d/.test(t.folded.slice(start - 3, start)) || (out.at(-1)?.unit === "clock" && /[:hg]$/.test(t.folded.slice(0, start)) && digits!.length === 2 && start - out.at(-1)!.start <= 3)) continue;
    out.push({ start, end, raw: t.original.slice(start, end), values, unit, ...(hours === undefined ? {} : { hours }) });
  }
  // Hours that are written as a word. Midnight is the start of a day and the end of one.
  for (const [terms, values] of [[["noon", "midday", "mid-day", "giữa trưa", "chính ngọ", "(?<=(?:từ|đến|tới|trước|sau) )trưa"], [12]], [["midnight", "nửa đêm"], [0, 24]]] as const) for (const s of find(t, terms)) if (!out.some((x) => x.unit === "clock" && x.end >= s.start - 1 && x.start < s.end)) out.push({ ...s, raw: t.original.slice(s.start, s.end), values, unit: "clock" });
  out.sort((a, b) => a.start - b.start);
  // "1 to 3:30", "10 to 11:30": an hour before an hour with minutes is one too.
  for (let i = 1; i < out.length; i++) {
    const a = out[i - 1]!, b = out[i]!, v = a.values[0]!, join = b.unit === "clock" ? /^ ?(to|till|until|and|thru|through|-|–|den|toi) ?$/.exec(t.folded.slice(a.end, b.start))?.[1] : undefined;
    if (a.unit === null && a.values.length === 1 && Number.isInteger(v) && v <= 24 && join && (join !== "and" || /between ?$/.test(t.folded.slice(0, a.start)))) out[i - 1] = { ...a, unit: "clock", values: inHalf(v, undefined) };
  }
  // "Between 2 and 4pm", "từ 2h đến 4h chiều": the half of the day behind the second hour is said for both, and the window is the short one.
  for (let i = 1; i < out.length; i++) {
    const a = out[i - 1]!, b = out[i]!, v = a.values[0]!, tail = /^(?:(?::|h|g)[0-5]\d)? ?(?:h|gio)?/.exec(t.folded.slice(b.start + /^\d*/.exec(t.folded.slice(b.start))![0].length))![0];
    const half = b.unit === "clock" && (/[ap]m$/i.test(b.raw) || halfOf(t, b.start + /^\d*/.exec(t.folded.slice(b.start))![0].length + tail.length) !== undefined);
    const join = /^(?:(?::|h|g)?[0-5]\d)? ?(to|till|until|and|thru|through|-|–|den|toi) ?$/.exec(t.folded.slice(a.end, b.start))?.[1];
    // "8am to 10pm": the first hour has its own.
    if (!half || !join || /[ap]m$/i.test(a.raw) || (join === "and" && !/between[^,;]*$/.test(t.folded.slice(0, a.start))) || /^0/.test(a.raw) || v < 1 || v >= 13 || !(a.unit === "clock" || (a.unit === null && Number.isInteger(v)) || (a.unit === "hours" && /^\d+ ?(?:h|giờ|gio)$/i.test(a.raw)))) continue;
    const end = b.values.at(-1)!, starts = [v % 12, (v % 12) + 12], { hours: _length, ...rest } = a;
    out[i - 1] = { ...rest, unit: "clock", values: [starts.filter((x) => x < end).at(-1) ?? starts[1]!] };
  }
  // "Buổi chiều từ 1h đến 5h", "evenings 8:00 to 11:00": the half stands before both.
  for (const [i, a] of out.entries()) {
    const lead = /(?:^|[^\p{L}])(sáng|trưa|chiều|tối|đêm|afternoons?|evenings?)(?: (?:các |mỗi |on )?(?:thứ \S+|t[2-7]|chủ nhật|cn|\p{L}+days?))?(?:,? (?:các |mỗi )?(?:từ|lúc|khoảng|from|between|tu|luc))? ?$/iu.exec(t.original.slice(Math.max(0, a.start - 40), a.start))?.[1]?.toLowerCase(), b = out[i + 1], next = b?.unit === "clock" && b.start - a.end <= 12;
    if (!lead || a.unit !== "clock" || a.values.length > 1 || a.values[0]! >= 12 || /[ap]m$/i.test(a.raw) || (b && next && (/[ap]m$/i.test(b.raw) || b.values[0]! >= 12))) continue;
    const from = inHalf(a.values[0]!, /^after/.test(lead) ? "chiều" : /^even/.test(lead) ? "tối" : lead)[0]!;
    if (from === a.values[0]) continue;
    out[i] = { ...a, values: [from] };
    if (b && next && b.values[0]! + 12 > from) out[i + 1] = { ...b, values: [b.values[0]! + 12] };
  }
  for (const [terms, x] of QUIET) for (const s of find(t, terms)) out.push({ unit: null, ...x, ...s, raw: t.original.slice(s.start, s.end), quiet: true });
  return out;
}

// ---- The number next to a keyword ----

export type ReadingField = "stop" | "takeProfit" | "trail" | "leverage" | "marginPct" | "marginUsd" | "riskPct" | "positions" | "maxEntriesPerDay" | "dailyLossPct" | "drawdownStopPct";
/** A stop, target or trail with `unit: null` ("sl 2") has no percent sign: it needs a second opinion. */
export type Reading = { field: ReadingField; value: number; unit: Unit; token: NumberToken };

const FILL = String.raw`(?:[ :=~-]|(?:at|of|is|a|an|the|to|about|around|la|o|muc|tai|khoang|cach|duoi|tren|loss|gia|toi da|max|when|khi|neu|if|price|it|falls?|drops?|rises?|giam|tang|lo|loi|down|up|by|roi|lai|cho|set|dat|with|from entry|(?:no|not) more than|at most|only|khong qua|nhieu nhat|theo|hits?|reaches|exceeds|over|above|cham|qua|vuot)(?![\p{L}\p{N}]))*`;
const KEYWORDS: ReadonlyArray<readonly [ReadingField, string]> = [
  ["drawdownStopPct", String.raw`(?:draw ?down|dd)(?: (?:stop|limit))?|sut giam(?: toi da)?`],
  ["dailyLossPct", String.raw`daily (?:loss(?:es)?|stop)(?: (?:limit|stop))?|loss(?:es)? (?:a|per|in a|each) day|lo (?:toi da )?(?:trong |moi |mot |hang )+ngay`],
  ["trail", String.raw`trail(?:s|ing)? (?:the |my |your |that )?(?:fixed )?stop(?:[ -]?loss)?|trailing(?: stop)?(?: loss)?|stop(?:[ -]?loss)? (?:(?:to|should|that|will|must) )?trail(?:s|ing)?|trail|stop (?:dong|truot|bam)|(?:cat|dung) lo (?:dong|truot|(?:bam|chay theo|di theo|truot theo|theo)(?: gia)?)|bam gia`],
  ["stop", String.raw`stop[ -]?loss|stoploss|stop|sl|cut ?loss|cat lo|dung lo`],
  ["takeProfit", String.raw`take[ -]?profits?|profit target|target|tp|chot loi|chot lai|muc tieu`],
  ["leverage", String.raw`leverage|lev|don bay`],
  ["riskPct", String.raw`risk(?:ing)?|rui ro`],
];
const near = KEYWORDS.map(([field, words]) => ({
  field,
  after: new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${words})(?![\p{L}])${FILL}$`, "u"),
  before: new RegExp(String.raw`^ ?(?:price |gia |move |trailing )?(?:a |the |for |cho |la )?(?:${words})(?![\p{L}])`, "u"),
}));

const EXITS: readonly ReadingField[] = ["stop", "takeProfit", "trail"];
const LIMITS: readonly ReadingField[] = ["drawdownStopPct", "dailyLossPct"];
/** Above this a number without a percent sign is a price, not a percent. */
const BARE_PERCENT = 50;
const takes = (field: ReadingField, x: NumberToken): boolean => field === "leverage" ? x.unit === "times" || x.unit === null
  : x.unit === "pct" || (x.unit === "usd" && EXITS.includes(field)) || (x.unit === "atr" && (field === "stop" || field === "trail")) || (x.unit === null && EXITS.includes(field) && x.values[0]! <= BARE_PERCENT);

const TOGETHER = /^ ?(?:coins?|markets?|positions?|trades?|orders?|lenh|vi the|ma|coin)? ?(?:open |mo )?(?:at once|at a time|at the same time|together|cung luc|dong thoi|cung mot luc|mot luc|moi luc)/;
const AT_MOST = /(?:max(?:imum)?|at most|up to|only|moi luc|toi da|khong qua|nhieu nhat|chi)(?: (?:of|hold|have|open|co|mo|giu|duoc))* ?$/;
const OPEN = /^ ?(?:open )?(?:positions?|trades?|lenh|vi the)(?! (?:a|per|each|every|moi|mot|trong) |\/| ?\/)/;
const A_DAY = /^ ?(?:new )?(?:trades?|entries|orders?|positions?|lenh|vi the) ?(?:a|per|each|every|\/|moi|mot|trong)(?: mot)? ?(?:day|ngay)/;
/** "Mỗi ngày tối đa 3 lệnh", "each day at most 3 trades": the day stands before the number. */
const DAY_FIRST = /(?<!\p{L})(?:(?:moi|mot|trong|hang) ?ngay|(?:each|every|per|a|one) day),? (?:(?:chi|toi da|khong qua|nhieu nhat|duoc|mo|vao|danh|trade|em|cho|only|at most|max(?:imum)?|up to|no more than|open|take|just|of) )*$/u;
const SOME_TRADES = /^ ?(?:new )?(?:trades?|entries|orders?|positions?|lenh|vi the)(?!\p{L})/u;
function counted(t: Text, token: NumberToken): Reading | null {
  const left = t.folded.slice(Math.max(0, token.start - 40), token.start), right = t.folded.slice(token.end, token.end + 32), value = token.values[0]!;
  if (token.unit !== null || !Number.isInteger(value)) return null;
  if (A_DAY.test(right) || (DAY_FIRST.test(left) && SOME_TRADES.test(right) && !TOGETHER.test(right))) return { field: "maxEntriesPerDay", value, unit: null, token };
  return TOGETHER.test(right) || (AT_MOST.test(left) && OPEN.test(right)) ? { field: "positions", value, unit: null, token } : null;
}

/** What a number of times multiplies, where it is no leverage: "2x ATR", "1.5x its 20 candle average". */
const MULTIPLIED = /^ ?(?:(?:the |its |cua )?(?:atr|average|avg|normal|usual|volume|vol|khoi luong|trung binh|muc|binh thuong|stop|sl|risk|r(?![a-z])|cat lo|dung lo|rui ro)|(?:the|its) (?:last |previous |past )?\d+[ -]?(?:candles?|bars?|days?|hours?|periods?|[mhd])?[ -](?:average|avg|mean))/;
/** "Volume must be at least", "khối lượng phải lớn hơn": the number that follows belongs to the volume. */
const VOLUME_IS = /(?<![\p{L}])(?:volume|vol|khoi luong)(?: (?:that|which|must|should|has|have|needs?|to|be|is|are|was|at|least|above|over|more|higher|greater|bigger|than|or|equal|a|minimum|of|phai|can|nen|dat|duoc|lon|cao|nhieu|hon|hoac|bang|it|nhat|toi|thieu|tren|tu))* ?$/u;
/** Only readings that leave no doubt: a keyword right before or right after the number. */
export function readingsOf(t: Text, tokens = numbersOf(t)): Reading[] {
  const out: Reading[] = [];
  const digits = tokens.filter((x) => !x.quiet && !denied(t, x));
  // The part of the sentence each number stands in.
  const from: number[] = [];
  for (const [i, token] of digits.entries()) {
    const last = i ? digits[i - 1]!.end : 0, lead = t.folded.slice(last, token.start);
    const cut = Math.max(...[", ", ";", ". ", "\n"].map((x) => lead.lastIndexOf(x)), ...["and", "va", "then", "roi", "with"].map((w) => lead.lastIndexOf(` ${w} `)));
    from.push(cut >= 0 ? last + cut : i ? from[i - 1]! : 0);
  }
  for (const [i, token] of digits.entries()) {
    const clause = from[i]!, first = digits[from.indexOf(clause)]!, last = digits[from.lastIndexOf(clause)]!, next = digits[i + 1];
    // "3% stop 10% target": a part that begins with a number and ends with a word gives each number to the word after it.
    const numberFirst = !near.some((k) => k.after.test(t.folded.slice(clause, first.start))) && near.some((k) => k.before.test(t.folded.slice(last.end, last.end + 24)));
    const left = t.folded.slice(Math.max(0, token.start - 40, clause), token.start), right = t.folded.slice(token.end, token.end + 24);
    // "Drops 5% stop loss 3%": the word after the first number belongs to the second one.
    const taken = (k: (typeof near)[number]) => !numberFirst && next !== undefined && takes(k.field, next) && k.after.test(t.folded.slice(token.end, next.start));
    const pre = near.find((k) => k.after.test(left)), after = near.find((k) => k.before.test(right)), post = after && !taken(after) ? after : undefined;
    // "Stop at 20 % drawdown" is about the drawdown.
    // "Change the stop to a 4% trailing stop" is about the trailing one.
    const hit = post && (LIMITS.includes(post.field) || (post.field === "trail" && pre?.field === "stop")) ? post : numberFirst ? (post ?? pre) : (pre ?? post);
    if (hit && takes(hit.field, token)) { out.push({ field: hit.field, value: token.values[0]!, unit: token.unit, token }); continue; }
    // "3x" alone is leverage, unless it multiplies something ("2x ATR", "gấp 3 lần khối lượng").
    if (token.unit === "times" && (/x$/.test(t.folded.slice(token.start, token.end)) || TIMES_BEFORE.test(t.folded.slice(Math.max(0, token.start - 3), token.start))) && !MULTIPLIED.test(t.folded.slice(token.end, token.end + 48)) && !/(?:volume|vol|khoi luong|gap|atr|width|do rong)[^,.;]{0,16}$/.test(left) && !VOLUME_IS.test(left)) {
      out.push({ field: "leverage", value: token.values[0]!, unit: "times", token }); continue;
    }
    const many = counted(t, token);
    if (many) { out.push(many); continue; }
    const each = /^ ?(?:of (?:the |my )?(?:equity|account|balance|capital|money|funds?|margin)|equity|cua (?:tai khoan|von)|von|tai khoan|per (?:trade|position|order)|each|a trade|(?:cho )?moi lenh|\/ ?lenh|margin|ky quy)/.test(right) || /(?:each (?:trade|position|order)|moi lenh|per trade|size|position size|vao lenh|di lenh|danh)(?: (?:is|of|la|uses?|dung|with|voi|:))? ?$/.test(left);
    // "Lose at most 2% of the account per trade" is a risk, whatever stands after the number.
    const risks = /(?<![\p{L}])(?:risk(?:s|ing)?|los(?:e|es|ing)|rui ro|mat|thua|(?<!(?:cat|dung) )lo)(?![\p{L}])/u.test(t.folded.slice(Math.max(token.start - 40, clause, i ? digits[i - 1]!.end : 0), token.start));
    if (each && token.unit === "pct" && risks) { if (!/(?:day|ngay)/.test(right)) out.push({ field: "riskPct", value: token.values[0]!, unit: "pct", token }); }
    else if (each && token.unit === "pct") out.push({ field: "marginPct", value: token.values[0]!, unit: "pct", token });
    else if (each && token.unit === "usd") out.push({ field: "marginUsd", value: token.values[0]!, unit: "usd", token });
  }
  // "One position at a time" is a number too.
  for (const token of tokens) { const many = token.quiet && !denied(t, token) ? counted(t, token) : null; if (many) out.push(many); }
  return out;
}

// ---- Markets ----

const NAMES: ReadonlyArray<readonly [MarketSymbol, readonly string[]]> = [
  ["BTC", ["btc", "bitcoin", "xbt"]], ["ETH", ["eth", "ether", "ethereum"]], ["SOL", ["sol", "solana"]], ["ZEC", ["zec", "zcash"]],
  ["HYPE", ["hyperliquid"]], ["NEAR", ["near protocol"]], ["PUMP", ["pump\\.?fun"]], ["ENA", ["ena", "ethena"]], ["ONDO", ["ondo"]],
  ["GOLD", ["gold", "xau(?:usdt?)?", "vàng", "(?:mua|bán|giá|long|short|trade|đánh) vàng", "vàng khi"]], ["SPY", ["s ?& ?p(?: ?500)?", "sp ?500", "us500", "spx"]], ["NVDA", ["nvda", "nvidia"]], ["TSLA", ["tsla", "tesla"]],
  ["AAPL", ["aapl", "apple"]], ["GOOGL", ["googl?", "google", "alphabet"]], ["AMZN", ["amzn", "amazon"]], ["MSFT", ["msft", "microsoft"]], ["META", ["facebook"]],
  ["XRP", ["xrp"]], ["DOGE", ["doge", "dogecoin"]], ["BNB", ["bnb", "binance coin"]], ["ADA", ["ada", "cardano"]], ["LINK", ["chainlink"]], ["SUI", ["sui"]], ["AVAX", ["avax"]], ["LTC", ["ltc", "litecoin"]], ["TRX", ["trx"]],
  ["AAVE", ["aave"]], ["JUP", ["jup"]], ["WLD", ["wld", "world ?coin"]], ["CRV", ["crv", "curve (?:dao|finance)"]], ["MORPHO", ["morpho"]], ["MON", ["monad"]], ["VVV", ["vvv"]],
  ["FARTCOIN", ["fart ?coin"]], ["kPEPE", ["k?pepe"]],
  ["QQQ", ["qqq", "nas(?:daq)?[ -]?100", "us100", "ndx"]], ["COIN", ["coin(?:base)? stocks?", "cổ phiếu coin(?:base)?"]], ["MSTR", ["mstr", "microstrategy"]], ["HOOD", ["robinhood stocks?", "cổ phiếu robinhood"]], ["CRCL", ["crcl"]], ["PLTR", ["pltr", "palantir"]],
  ["AMD", ["amd"]], ["INTC", ["intc"]], ["MU", ["micron"]], ["TSM", ["tsmc?"]], ["NFLX", ["nflx", "netflix"]], ["ORCL", ["orcl"]],
];
/** Tickers that are also ordinary words: they count only in capitals or after "$" (the order parser's rule). */
const WORD_TICKERS: readonly MarketSymbol[] = ["HYPE", "NEAR", "PUMP", "SPY", "META", "LINK", "UNI", "ARB", "MON", "LIT", "HOOD", "MU"];
/** Of these, the ones that mean little else next to another market or after "except": "SOL, link and uni", "all coins except link". */
const ALSO_SMALL: ReadonlySet<MarketSymbol> = new Set(["LINK", "UNI", "ARB", "LIT", "HOOD", "MU"]);
const JOINS = /^ ?(?:,|&|\/|\+|and|or|và|hoặc|hay|với|va|hoac|voi)(?: (?:and|or|và|va))? ?\$?$/u;
/** What may follow a name in a list. "BTC, link the stop to 2 ATR" goes on with something else. */
const ENDS = /^ ?(?:$|[,.;:!?)&/+]|(?:and|or|when|if|on|at|with|for|in|long|short|only|khi|nếu|neu|và|va|hoặc|hoac|với|voi|trên|tren|khung|vào|vao|ở|thì|thi|mỗi|moi)(?!\p{L}))/u;
/** Names of a venue or a company as much as of a market ("the price on Coinbase"): a market right after "buy", or when the model read it so, else one to ask about. */
const VENUES: ReadonlyArray<readonly [MarketSymbol, string]> = [["QQQ", "nasdaq"], ["COIN", "coinbase"], ["HOOD", "robinhood"], ["XRP", "ripple"], ["ARB", "arbitrum"], ["UNI", "uniswap"], ["MSTR", "micro strategy"]];
const BOUGHT = /(?<!\p{L})(?:buy|sell|long|short|mua|bán|đánh|danh)(?: (?:the|cổ phiếu|co phieu))? $/u;
/** "At the Nasdaq close", "while Coinbase is open", "giờ sàn nasdaq": the hours of a venue, never a market. */
const HOURS_AFTER = /^(?:'s)? ?(?:(?:stock )?(?:market|exchange) )?(?:is |are |has )?(?:opens?|opened|opening|closes?|closed|closing|hours?|sessions?|trading hours|mở|đóng|mo cua|dong cua|phiên|phien)(?!\p{L})/u, HOURS_BEFORE = /(?:giờ|gio|phiên|phien)(?: (?:sàn|san|của|cua|giao dịch|giao dich|mở cửa|mo cua|đóng cửa|dong cua)){0,2} $/u;
/** Names that are ordinary words too: they count only when the model read that market in the message. */
const WORD_NAMES: ReadonlyArray<readonly [MarketSymbol, string]> = [
  ["TRX", "tron"], ["AVAX", "avalanche"], ["JUP", "jupiter"], ["CRV", "curve"], ["LIT", "lighter"], ["VVV", "venice"], ["CRCL", "circle"], ["INTC", "intel"], ["ORCL", "oracle"],
];
/** Kinds of markets. `said`: the word means the markets only after "all" or their number ("all markets", "cả 51 mã"). */
const KINDS: ReadonlyArray<{ words: readonly string[]; all: readonly MarketSymbol[]; said?: true }> = [
  { words: ["(?:markets?|tickers?|symbols?|pairs|perps)", "(?:mã|thị trường|cặp)(?: giao dịch)?"], all: MARKET_SYMBOLS, said: true },
  { words: ["tokens?", "đồng"], all: COINS, said: true },
  { words: ["(?:mã |đồng )?(?:coins?|cryptos?|cryptocurrenc(?:y|ies))(?: (?:markets|pairs|tickers|coins?|perps))?"], all: COINS },
  { words: ["(?:us |american )?(?:stocks?|equities)(?: (?:markets|tickers|perps))?", "(?:mã )?(?:cổ phiếu|chứng khoán)(?: mỹ)?"], all: STOCKS },
  { words: ["mag(?:nificent)? ?(?:7|seven)", "tech stocks", "big tech", "cổ phiếu công nghệ"], all: ["NVDA", "TSLA", "AAPL", "GOOGL", "AMZN", "MSFT", "META"] },
  { words: ["(?:chip|semiconductor) stocks?", "chip ?makers", "semiconductors", "cổ phiếu (?:chip|bán dẫn)"], all: ["NVDA", "AMD", "INTC", "MU", "TSM"] },
  { words: ["crypto(?:-related)? stocks?", "cổ phiếu (?:crypto|tiền số|tiền điện tử)"], all: ["COIN", "MSTR", "HOOD", "CRCL"] },
  { words: ["majors", "big coins", "coin lớn", "coin to", "bluechips?"], all: ["BTC", "ETH", "SOL"] },
  { words: ["alts?", "altcoins?"], all: COINS.filter((s) => s !== "BTC") },
];
/** "All", and the number behind it: "all 30 coins", "cả 51 mã". "Mỗi coin" is each coin, not all of them. */
const ALL_WORDS = /(?<![\p{L}\p{N}])(all(?: of)?|every(?: single)?|any|the (?:whole|entire|full)|tất cả(?: các| mọi| những)?|toàn bộ(?: các)?|mọi|hết(?: các)?|cả(?: các)?|tat ca(?: cac| moi| nhung)?|toan bo(?: cac)?)(?: (?:the|my|your|these|those|other|available|supported|listed|phoenix|con|số))*(?: ?(\d+))?(?: (?:the|other|available|supported|listed|phoenix|con|loại))* ?$/u;
const ALL_BARE = /(?<![\p{L}\p{N}])(moi|het(?: cac)?|ca(?: cac)?)(?: con)? ?(\d+)? ?$/u, VIETNAMESE_ALL = /^(?:tat|toan|moi|het|ca)(?!\p{L})/u;
/** "Run it on 30 coins": their number without "all", and nothing that makes it a limit or a choice among them. */
const HOW_MANY = /(\d+) ?$/, NOT_ALL = /(?<!\p{L})(?:top|best|worst|first|last|next|max|maximum|most|least|up to|under|over|about|only|strongest|weakest|tối đa|ít nhất|nhiều nhất|khoảng|dưới|đầu|toi da|it nhat|khoang) $/u;
/** The hours of the stock market are no market to trade: "when the stock market opens", "khi chứng khoán Mỹ mở cửa". */
const ITS_HOURS = /^(?:'s)? ?(?:(?:stock )?(?:markets?|exchanges?) )?(?:is |are |has |have )?(?:opens?|opened|opening|closes?|closed|closing|hours?|sessions?|trading hours|mở cửa|đóng cửa|phiên|mo cua|dong cua)(?!\p{L})/u;
const IN_TIME = /(?<!\p{L})(?:when|while|until|till|at|after|before|once|if|during|in|as|khi|lúc|trong|sau|trước|đến|giờ|phiên|thị trường|luc|truoc|den|gio|phien|thi truong)(?: (?:the|us|american|thị trường|thi truong|sàn|san))* $/u;
/** What a market does in a rule: "when all coins are up", "khi giá BTC trên". It says when, not what to trade, until a word for trading follows: "when BTC is up buy all coins". */
const WHEN = /(?<!\p{L})(?:when|whenever|while|if|once|as long as|because|since|until|till|unless|during|khi|nếu|lúc|miễn|chừng nào|vì|neu|luc|mien)(?!\p{L})/gu, THEN = /(?<!\p{L})(?:then|buy|sell|long|short|trade|run|thì|mua|bán|đánh|chạy|vào lệnh|thi|ban|danh|chay)(?!\p{L})/u;
const inARule = (t: Text, x: Span): boolean => {
  const clause = t.plain.slice(0, x.start).split(/[.,;!?]/).at(-1)!, at = [...clause.matchAll(WHEN)].at(-1);
  if (!at || THEN.test(clause.slice(at.index + at[0].length))) return false;
  // "When RSI is below 30 on all coins" ends with the list.
  return !(/(?<!\p{L})(?:on|across|over|for|trên|cho|với|tren|voi)(?: the)? $/u.test(clause) && /^ ?(?:$|[,.;:!?)]|(?:with|using|at|and (?:stop|close)|nhé|nha|đi)(?!\p{L}))/u.test(t.plain.slice(x.end)));
};
const MARKET_STATE = /^ (?:conditions?|phases?|regimes?|orders?|moves?|cap|caps|structure|crash|days?|makers?)(?!\p{L})/u;

/** Things people trade that are not among the markets. */
const OTHERS = ["shib", "bonk", "wif", "apt", "ton", "bittensor", "xlm", "polkadot", "hbar", "bch", "xaut", "silver", "bạc", "oil", "crude", "wti", "dầu", "dow jones", "eur ?\\/? ?usd", "forex", "broadcom", "avgo", "alibaba", "paypal", "disney"];

/** "All coins except BTC", "not ETH", "bỏ HYPE": the market that follows is left out. */
const LEAVE_OUT = String.raw`(?:all|everything|anything|every coin|any coin|all coins) but|except(?: for)?|exclud(?:e|es|ing)|leave out|remove|drop|delete|skip|trừ|ngoại trừ|loại(?: trừ| bỏ)?|bỏ|xóa|xoá|tru|ngoai tru|loai(?: tru| bo)?|bo|xoa`;
const FILLER = String.raw`(?: (?:the|a|any|to|on|in|with|for|buy|buying|long|short|trade|trading|touch|use|coin|mua|bán|ban|đánh|danh|chơi|choi|lấy|lay|tính|tinh|gồm|gom|có|co|phải|phai|cả|ca|con|đồng|dong|mã|ma))* ?\$?$`;
const LISTED_OUT = new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${LEAVE_OUT})${FILLER}`, "u"), NOT_THIS = new RegExp(String.raw`(?<![\p{L}\p{N}])(?:never|not?|don'?t|do not|without|avoid|không|đừng|khỏi|khong)${FILLER}`, "u");

/** One mention of a kind of market. */
type Kind = Span & { all: readonly MarketSymbol[]; /** "All" of them, or their number. */ every: boolean; /** The number that says how many there are. */ count: Span | null; /** "Cả cổ phiếu": on a card with markets that is "stocks too". */ too: boolean };
/** The kinds of markets a text names. The longest phrase counts: "crypto stocks" is neither crypto nor stocks. */
function kindsOf(t: Text, names: readonly Span[]): Kind[] {
  const found: Kind[] = [];
  for (const { words, all, said } of KINDS) for (const s of find(t, words)) {
    // "Coin" and "stock" in "coin stock" are part of a name.
    if (names.some((x) => x.start <= s.start && x.end >= s.end)) continue;
    const left = t.plain.slice(Math.max(0, s.start - 40), s.start), right = t.plain.slice(s.end), word = ALL_WORDS.exec(left) ?? (t.bare ? ALL_BARE.exec(left) : null), number = word?.[2] ?? HOW_MANY.exec(left)?.[1];
    const digits = number ? { start: s.start - (left.length - left.lastIndexOf(number)), end: s.start - (left.length - left.lastIndexOf(number)) + number.length } : null, exact = Number(number) === all.length;
    const every = word ? !number || exact : exact && !NOT_ALL.test(left.slice(0, left.lastIndexOf(number!))) && ENDS.test(right);
    // "Any MA cross" has no market in it, and "in all market conditions" neither.
    // "Buy every market dip", "cả thị trường đỏ": what the market does. "Tất cả market khả dụng" ends there.
    const one = /^(?:market|thị trường|thi truong)$/.test(t.plain.slice(s.start, s.end)) && !LIST_ENDS.test(right) && !BEHIND.has(/^ ?([\p{L}]+)/u.exec(right)?.[1] ?? "");
    if (said && (!every || one || MARKET_STATE.test(right) || (t.bare && t.plain.slice(s.start, s.end) === "ma" && !(word && VIETNAMESE_ALL.test(word[1]!))))) continue;
    if (/^ (?:trading )?(?:hours?|sessions?|phiên)(?!\p{L})/u.test(right)) continue;
    if (ITS_HOURS.test(right) && (/^(?:'s)? ?(?:stock )?(?:market|exchange)/.test(right) || IN_TIME.test(left) || said)) continue;
    const start = word && (every || !number) ? s.start - left.length + word.index : every ? digits!.start : s.start;
    // "BTC, COIN": in capitals it may be Coinbase, which the names above decide.
    if (!every && t.original.slice(s.start, s.end) === "COIN" && names.some((x) => JOINS.test(t.plain.slice(x.end, s.start)) || JOINS.test(t.plain.slice(s.end, x.start)))) continue;
    found.push({ start, end: s.end, all, every, count: every ? digits : null, too: !number && !!word && /^(?:cả|ca)/.test(word[1]!) });
  }
  // "Everything except stocks" begins with everything there is. "Everything except the RSI" names no market.
  for (const s of find(t, ["everything", "anything", "all", "tất cả", "mọi thứ", "hết"])) { const cut = EXCEPT.exec(t.plain.slice(s.end)), next = cut ? s.end + cut[0].length : -1; if (cut && !CLOSES.test(t.plain.slice(0, s.start)) && [...(t.plain.slice(s.start, s.end) === "all" ? [] : names), ...found].some((x) => x.start >= next && /^ ?(?:(?:for|the|any|các|cac|con|mã|ma|đồng|dong|coin) )*$/u.test(t.plain.slice(next, x.start)))) found.push({ ...s, all: MARKET_SYMBOLS, every: true, count: null, too: false }); }
  const size = (x: Span) => x.end - x.start;
  return found.filter((x, i) => !found.some((y, j) => j !== i && y.start < x.end && y.end > x.start && (size(y) > size(x) || (size(y) === size(x) && j < i)))).sort((a, b) => a.start - b.start);
}
/** Said of each market, or of none: "10% per coin", "never buy coins that fell". */
const NOT_THE_LIST = /(?<!\p{L})(?:per|each|a|one|mỗi|một|từng|moi|mot|tung)(?: \p{L}+)? $/u;
export const besideTheList = (t: Text, at: Span): boolean => { const left = t.plain.slice(Math.max(0, at.start - 40), at.start); return NOT_THE_LIST.test(left) || NO_KIND.test(left) || inARule(t, at); };
/** "Close all stocks at the bell" on a card says when to close, not what to trade. */
export const closesKind = (t: Text, at: Span): boolean => CLOSES.test(t.plain.slice(Math.max(0, at.start - 40), at.start));
const EXCEPT = /^ ?,? ?(?:but(?! (?:also|only|not|with|at|in|on)(?!\p{L}))|except|besides|other than|apart from|excluding|minus|less|trừ|ngoại trừ|ngoài|tru|ngoai tru|ngoai)(?!\p{L})/u, CLOSES = /(?<!\p{L})(?:close|closing|sell(?! short)|exit|dump|flatten|đóng|thoát|chốt|dong|thoat|chot|bán(?! khống)|ban(?! khong))(?: out)?(?: of)?(?: \p{L}+)? $/u;
const NEG = "never|not|don'?t|do not|doesn'?t|won'?t|will not|can'?t|cannot|shouldn'?t|không|ko|k|kg|hok|hông|đừng|chẳng|chớ|khong|dung(?= (?:mua|ban|trade|chay|choi|danh|them|dung|vao|giao dich|bo|xoa|tat))";
const TAKES_OUT = "leave out|remove|drop|delete|skip|kill|exclude|take (?:out|off)|turn off|get rid of|(?<!(?:các|cac|mọi|moi|những|nhung|vài|một|mot) )(?:loại|loai)(?: bỏ| bo)?|bỏ|xóa|xoá|gỡ|tắt|dẹp|bo|xoa|tat|dep";
const BETWEEN = "(?: (?:the|a|any|my|these|those|more|of|to|on|in|for|buy|buying|trade|trading|touch|use|using|run|running|want|need|include|including|add|con|những|nhung|hết|het|mấy cái|mua|bán|ban|đánh|danh|chơi|choi|chạy|chay|dùng|lấy|lay|tính|tinh|gồm|gom|bao gồm|bao gom|có|co|cần|can|muốn|muon|thêm|them|vào|vao|được|duoc|nên|nen|phải|phai|giao dịch|giao dich|các|cac|mấy|may|mã|ma))*";
/** A kind that is left out: always after "except", and after "no", "without" or "remove" only where the thought ends: "don't buy coins that fell" leaves no coin out. */
const EXCEPT_KIND = /(?<!\p{L})(?:except(?: for)?|exclud(?:e|es|ing)|minus|everything but|instead of|in place of|rather than|trừ|ngoại trừ|loại trừ|thay (?:cho|vì|thế)|tru|ngoai tru|loai tru|thay (?:vi|the))(?: (?:the|any|các|cac|mấy|may))* ?$/u;
/** "All markets but stocks" leaves them out; "besides coins, also trade stocks" does not. */
const BUT = /^ ?,? ?(?:but|besides|other than|apart from|less|ngoài|ngoai)(?: (?:for|the|các|cac))? ?$/u, BESIDES = /(?<!\p{L})(?:besides|other than|apart from|in addition to|on top of|ngoài|ngoai)(?: (?:the|các|cac|mấy|may))* ?$/u;
const NO_KIND = new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${NEG}|no|without|avoid|${TAKES_OUT})${BETWEEN} ?$`, "u"), NOT_TAKEN_OUT = new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${NEG})(?: \p{L}+){0,2} (?:${TAKES_OUT})${BETWEEN} ?$`, "u");
const THOUGHT_ENDS = /^ ?(?:$|[,.;:!?)]|(?:(?:on|in|off) (?:the|my|this) (?:list|card)|(?:trong|ở|khỏi|tren|trên) (?:thẻ|danh sách|list|the|danh sach)|then|rồi|roi|xong|được|duoc|đc|dc|hộ|giùm|thêm|them|add|and|or|but|please|pls|at all|any ?more|for now|from|out|instead|and|và|hoặc|nhưng|đi|nhé|nha|nữa|ra|khỏi|đâu|thôi|luôn|hết|giúp|va|hoac|nhung|di|nhe|nua|khoi|dau|thoi|luon|giup)(?!\p{L}))/u;
/** "Cổ phiếu thì không", "take the stocks out". */
const NOT_BEHIND = /^ ?(?:thì|thi) (?:không|khong|ko|bỏ|bo|khỏi|khoi|thôi|thoi)(?!\p{L})/u, TAKE_OUT = /(?<!\p{L})take(?: (?:the|all|all the|my|those))? $/u, OUT_BEHIND = /^ (?:out|off)(?!\p{L})/u;
/** "Keep the stocks", "giữ coin": they stay, and nothing is said of the others. "Only keep the stocks" is a list. */
const KEEPS_KIND = /(?<!(?:only|just|chỉ|chi) )(?<!\p{L})(?:keep|leave|giữ|giữ lại|để lại|giu|giu lai|de lai)(?: (?:the|my|all|các|mấy|cac|may|con))* $/u;
/** Kinds that no list here knows: "meme coins", "cổ phiếu ngân hàng". */
const SECTOR = "meme|ai|defi|gaming|privacy|rwa|layer ?[12]|l[12]|bank(?:ing)?|energy|oil|ev|defen[cs]e|pharma|healthcare|airline|retail|dividend|penny|small[- ]?cap|mid[- ]?cap|growth|value", OF_SECTOR = new RegExp(String.raw`(?<!\p{L})(?:${SECTOR}) $`, "u"), SECTOR_BEHIND = /^ (?:meme|ngân hàng|năng lượng|dầu khí|dược|bất động sản|quốc phòng|hàng không|bán lẻ|ngan hang|nang luong|dau khi|duoc pham|bat dong san)(?!\p{L})/u;
/** What stands between two markets of one list. */
const IN_LIST = /^ ?(?:[,;]|[.](?= ?(?:also|plus|and|thêm|và|them|va)(?!\p{L})))? ?(?:(?:&|\/|\+|and|or|plus|also|as well as|including|incl\.?|thêm|gồm cả|kể cả|them|gom ca|ke ca|và|hoặc|hay|với|lẫn|cùng(?: với)?|cộng|va|hoac|voi|lan|cung(?: voi)?|cong)(?: (?:also|then|cả|ca|thêm|them))?)? ?(?:the |some |con |mã |đồng |mấy |các |những |may |cac |nhung )*\$?$/u, ADDED = /(?<!\p{L})(?:also|plus|thêm|them)(?!\p{L})/u, NO_LIST = /^ ?$/;
/** A kind without "all" that stands in a list ends there: "BTC, stocks are falling" is no list. */
const LIST_ENDS = /^ ?(?:$|[,.;:!?)&/+(]|(?:and|or|plus|when|whenever|if|on|at|with|for|in|using|long|short|only|too|also|as well|both|together|please|instead|that|where|except|but|over|by|khi|nếu|và|hoặc|với|lẫn|cùng|trên|khung|vào|ở|thì|mỗi|cả|nữa|luôn|đi|nhé|trừ|theo|có|neu|va|hoac|voi|lan|cung|tren|vao|o|thi|moi|ca|nua|luon|di|nhe|tru)(?!\p{L}))/u;

export type MarketsRead = {
  /** The markets named, without those the user leaves out. */
  named: readonly (Span & { symbol: MarketSymbol })[];
  excluded: readonly MarketSymbol[];
  /** Named as the ones another market takes the place of. */
  swapped: readonly MarketSymbol[];
  /** Everything the user's words allow, groups included. */
  allowed: ReadonlySet<MarketSymbol>;
  /** Written in small letters as an ordinary word ("near"): maybe the market, so it is asked. */
  maybe: readonly MarketSymbol[];
  others: readonly string[];
  /** The markets of the kinds that are meant to be traded ("all coins", "gold and stocks"), with the names of the same list and without those left out. */
  group: readonly MarketSymbol[] | null;
  /** The group is only "coins", so which ones is open. */
  coins: boolean;
  groupAt: Span | null;
  /** "All" of a kind, or a list with more than one thing in it: the whole group is meant, not just a kind of market. */
  every: boolean;
  /** Every name belongs to the list of the group or to a rule ("when BTC is up"). `false`: the words do not tell whether the names or the group are traded. */
  over: boolean;
  /** What else is named beside the group when `over` is false. */
  rest: readonly MarketSymbol[];
  /** Nothing but words for running on a list stands around the group: on a new card, and on one that has markets, where a rule about "any coin" must not touch them. */
  plain: { fresh: boolean; changed: boolean };
  /** Every kind that is mentioned, whatever is said of it. */
  kinds: readonly (readonly MarketSymbol[])[];
  /** The whole message is one plain list: then the words count more than any list of the model. */
  sole: boolean;
  /** One list, and no market or kind is named anywhere else. */
  lone: boolean;
  /** What is left out in words that no list here knows ("trừ coin meme"). */
  odd: readonly Span[];
  /** Names that only stand in a rule, next to a group. */
  about: readonly MarketSymbol[];
  /** Two kinds, and nothing says which one is traded ("buy coins when stocks rise"). */
  either: readonly (readonly MarketSymbol[])[];
  /** Kinds that make room for another ("swap the coins for stocks") or are left out ("no stocks"). */
  gone: readonly MarketSymbol[];
  /** Numbers that only say how many there are ("all 30 coins"). */
  counts: readonly Span[];
  /** "Cả cổ phiếu": stocks too. */
  too: boolean;
};
/** "Near the low" is a place, not the coin. */
const NEAR_PLACE = /^ (?:the|its|a|an|\d|ema|sma|ma|vwap|support|resistance|highs?|lows?|upper|lower|top|bottom)(?![\p{L}])/u;
/** "Mon to Fri", "Sat, Sun and Mon" are days, not the coin. */
const DAY_AFTER = /^\.? ?(?:\d{1,2}(?::\d\d)? ?(?:am|pm|h|g|giờ|gio|to|until|đến|den|-|–)(?!\p{L})|\d{1,2}:\d\d|at |noon|mornings?|afternoons?|evenings?|nights?|open|close|sáng|trưa|chiều|tối|sang|trua|chieu|toi)/u, DAY_BEFORE = /(?:every|each|on|skip|until|by|from|since|next|last|this|before|after|mỗi|mọi|vào|moi|vao) $/u;
const DAYS_AFTER = /^\.? ?(?:-|–|to|through|thru|till|until|and|or|&|\/|,)? ?(?:mon|tue|wed|thu|fri|sat|sun)/u, DAYS_BEFORE = /(?:tue|wed|thu|fri|sat|sun)[a-z]*\.? ?(?:-|–|to|through|thru|till|until|and|or|&|\/|,)? ?$/u;
/** `listed`: markets the model read in the message. A name that is also a word ("hype") counts in small letters when it is one of them; order chat never passes it. */
export function marketsOf(t: Text, listed: readonly unknown[] = []): MarketsRead {
  const named: (Span & { symbol: MarketSymbol })[] = [], maybe: MarketSymbol[] = [];
  const crosses = find(t, ["giao cắt vàng", "cắt vàng"]);
  for (const [symbol, words] of NAMES) for (const s of find(t, words)) if (!crosses.some((c) => s.start < c.end && s.end > c.start)) named.push({ symbol, ...s });
  named.push(...usIndexes(t));
  // Without accents "vang" may be "vâng"; right behind "thêm" or in a list it is gold.
  if (t.bare) for (const s of find(t, ["(?<=(?:them|bo|tru|chay|gom|(?:coin|crypto|phieu|btc|eth|sol) va) )vang", "vang(?= (?:va|voi) (?:tat ca|co phieu|chung khoan|cac|coins?|crypto|stocks?|btc|eth|sol)(?!\\p{L}))"])) if (!named.some((x) => x.start <= s.start && x.end >= s.end)) named.push({ symbol: "GOLD", ...s });
  /** Names that are ordinary words too, where the model did not read the market: one that is left out by name is meant all the same. */
  const spoken: (Span & { symbol: MarketSymbol })[] = [];
  for (const [symbol, word] of WORD_NAMES) for (const s of find(t, [word])) (listed.includes(symbol) ? named : spoken).push({ symbol, ...s });
  const small: (Span & { symbol: MarketSymbol })[] = [];
  for (const [symbol, word] of VENUES) for (const s of find(t, [word])) if (!HOURS_AFTER.test(t.plain.slice(s.end)) && !HOURS_BEFORE.test(t.plain.slice(0, s.start)) && !named.some((x) => x.start <= s.start && x.end >= s.end)) (listed.includes(symbol) || (BOUGHT.test(t.plain.slice(0, s.start)) && ENDS.test(t.plain.slice(s.end))) ? named : small).push({ symbol, ...s });
  // Everybody writes "coin", some in capitals: it is Coinbase after "$", or in capitals where the model read it so too.
  for (const s of find(t, ["coin"])) { const big = t.original.slice(s.start, s.end) === "COIN"; if (big && t.original[s.start - 1] !== "$" && ALL_WORDS.test(t.plain.slice(Math.max(0, s.start - 40), s.start))) continue; if (t.original[s.start - 1] === "$" || (big && listed.includes("COIN"))) named.push({ symbol: "COIN", ...s }); else if (big) spoken.push({ symbol: "COIN", ...s }); }
  for (const symbol of WORD_TICKERS) {
    for (const s of find(t, [symbol.toLowerCase()])) {
      if (symbol === "MON" && (DAYS_AFTER.test(t.folded.slice(s.end)) || DAYS_BEFORE.test(t.folded.slice(0, s.start)))) continue;
      const written = t.original.slice(s.start, s.end);
      if (symbol === "MON" && t.original[s.start - 1] !== "$" && !(written === symbol && listed.includes(symbol)) && (DAY_AFTER.test(t.plain.slice(s.end)) || DAY_BEFORE.test(t.plain.slice(0, s.start)))) continue;
      if (written === symbol || t.original[s.start - 1] === "$" || (listed.includes(symbol) && !(symbol === "NEAR" && NEAR_PLACE.test(t.folded.slice(s.end))))) named.push({ symbol, ...s }); else small.push({ symbol, ...s });
    }
  }
  /** After "except", or in the list that begins there. */
  const dropped = new Set<Span>(), leaves = (x: Span): boolean => {
    if (LISTED_OUT.test(t.plain.slice(Math.max(0, x.start - 40), x.start))) return true;
    return [...named, ...dropped].some((y) => y !== x && y.end <= x.start && JOINS.test(t.plain.slice(y.end, x.start)) && (dropped.has(y) || LISTED_OUT.test(t.plain.slice(Math.max(0, y.start - 40), y.start))));
  };
  for (let more = true; more;) {
    more = false;
    for (const x of [...named]) if (!dropped.has(x) && leaves(x)) { dropped.add(x); more = true; }
    for (const x of [...spoken, ...small]) if (!named.includes(x) && ENDS.test(t.plain.slice(x.end)) && (leaves(x) || NOT_THIS.test(t.plain.slice(Math.max(0, x.start - 40), x.start)))) { named.push(x); dropped.add(x); more = true; }
    for (const x of small) {
      const before = t.plain.slice(Math.max(0, x.start - 40), x.start), joined = named.some((y) => (y.end <= x.start ? JOINS.test(t.plain.slice(y.end, x.start)) : JOINS.test(t.plain.slice(x.end, y.start))));
      if (ALSO_SMALL.has(x.symbol) && !named.includes(x) && x.symbol.length === x.end - x.start && ENDS.test(t.plain.slice(x.end)) && (joined || LISTED_OUT.test(before) || NOT_THIS.test(before))) { named.push(x); more = true; }
    }
  }
  // "NVDA, COIN và MSTR": in capitals in a list of markets. Next to a coin only when the rest of the text is not in capitals too.
  const mixedCase = /\p{Ll}/u.test(t.original);
  for (const x of spoken) if (x.symbol === "COIN" && !named.includes(x) && ENDS.test(t.plain.slice(x.end)) && named.some((y) => (mixedCase || MARKETS[y.symbol].kind === "stock") && (y.end <= x.start ? JOINS.test(t.plain.slice(y.end, x.start)) : JOINS.test(t.plain.slice(x.end, y.start))))) named.push(x);
  for (const x of small) if (!named.includes(x) && !maybe.includes(x.symbol)) maybe.push(x.symbol);
  const sorted = named.sort((a, b) => a.start - b.start).filter((x, i, all) => !all.some((y, j) => j < i && y.symbol === x.symbol && y.end > x.start) && !all.some((y, j) => j !== i && y.start <= x.start && y.end >= x.end && (y.end - y.start > x.end - x.start || j < i)));
  const out: (typeof sorted)[number][] = [];
  let list = false;
  for (const [i, x] of sorted.entries()) {
    const before = t.plain.slice(Math.max(0, x.start - 40), x.start), was = sorted[i - 1], between = was && out.includes(was) ? t.plain.slice(was.end, x.start) : null;
    const fresh = LISTED_OUT.test(before) ? "list" : NOT_THIS.test(before) ? "one" : null;
    // "Except BTC, ETH and SOL" leaves out all three; "not ETH, BTC" only the first.
    if (fresh || (between !== null && (/^ ?,? ?(?:and|or|nor|và|hoặc|va|hoac|&|\/) ?$/.test(between) || (list && /^ ?, ?$/.test(between))))) { out.push(x); if (fresh) list = fresh === "list"; }
  }
  const kept = sorted.filter((x) => !out.includes(x)), kinds = kindsOf(t, sorted), dead = new Set<Span>(), spared = new Set<Span>();
  const odd: Span[] = [], spokenOf = new Set<Span>(), clauseEnd = (from: number) => { const cut = t.plain.slice(from).search(/[,.;!?]|(?<!\p{L})(?:when|if|khi|nếu|neu|and|và|va)(?!\p{L})/u); return cut < 0 ? t.plain.length : from + cut; };
  for (const k of kinds) {
    const whole = kinds.findLast((x) => x.end <= k.start && x.every);
    if (whole && !dead.has(whole) && BUT.test(t.plain.slice(whole.end, k.start))) { dead.add(k); continue; }
    if ((!k.every && BESIDES.test(t.plain.slice(Math.max(0, k.start - 40), k.start))) || NOT_TAKEN_OUT.test(t.plain.slice(Math.max(0, k.start - 60), k.start))) { spokenOf.add(k); continue; }
    const lead = t.plain.slice(Math.max(0, k.start - 40), k.start), sector = OF_SECTOR.exec(lead), tail = t.plain.slice(k.end), broad = k.all === STOCKS || k.all === COINS;
    if (broad && (sector || SECTOR_BEHIND.test(tail)) && (k.all === STOCKS || EXCEPT_KIND.test(sector ? lead.slice(0, sector.index) : lead))) {
      const except = EXCEPT_KIND.exec(sector ? lead.slice(0, sector.index) : lead); odd.push({ start: k.start - (lead.length - (except?.index ?? sector?.index ?? lead.length)), end: k.end + (SECTOR_BEHIND.exec(tail)?.[0].length ?? 0) }); spokenOf.add(k); continue;
    }
    if (KEEPS_KIND.test(lead)) { spokenOf.add(k); continue; }
    if (NOT_BEHIND.test(tail) || (TAKE_OUT.test(lead) && OUT_BEHIND.test(tail))) { dead.add(k); continue; }
    const before = t.plain.slice(Math.max(0, k.start - 40), k.start), was = [...sorted, ...kinds].filter((x) => x.end <= k.start).sort((a, b) => b.end - a.end)[0];
    const follows = was !== undefined && (out.includes(was as (typeof sorted)[number]) || dead.has(was)) && IN_LIST.test(t.plain.slice(was.end, k.start)) && !ADDED.test(t.plain.slice(was.end, k.start)) && !NO_LIST.test(t.plain.slice(was.end, k.start));
    // "Remove all coins except BTC", "bỏ hết trừ BTC": BTC stays, and the others go.
    if (NO_KIND.test(before) && EXCEPT.test(t.plain.slice(k.end))) {
      dead.add(k);
      const from = k.end + EXCEPT.exec(t.plain.slice(k.end))![0].length, stays = out.filter((x) => x.start >= from);
      for (const x of stays) { out.splice(out.indexOf(x), 1); kept.push(x); }
      for (const other of kinds) if (other.start >= from) spared.add(other);
      continue;
    }
    if (spared.has(k)) { dead.delete(k); continue; }
    // "All coins except coin meme": a part of a kind that no list here knows.
    const except = EXCEPT_KIND.exec(before);
    if (except && !LIST_ENDS.test(t.plain.slice(k.end))) { odd.push({ start: k.start - (before.length - except.index), end: clauseEnd(k.end) }); spokenOf.add(k); continue; }
    if (except || ((NO_KIND.test(before) || follows) && THOUGHT_ENDS.test(t.plain.slice(k.end)))) dead.add(k);
  }
  // "All coins except memecoins": one word, and no list here knows them.
  for (const k of kinds) { const cut = /^ ?,? ?(?:but|except(?: for)?|excluding|minus|trừ|ngoại trừ|tru|ngoai tru)(?: (?:the|all|any|mấy|các|may|cac|con))* (?:meme ?coins?|shit ?coins?|stable ?coins?)(?!\p{L})/u.exec(t.plain.slice(k.end)); if (cut) odd.push({ start: k.end + cut[0].search(/\p{L}/u), end: k.end + cut[0].length }); }
  // "Remove stocks and gold": a name in the list of a kind that goes.
  for (const x of [...kept]) if (kinds.some((k) => dead.has(k) && k.end <= x.start && IN_LIST.test(t.plain.slice(k.end, x.start)) && !ADDED.test(t.plain.slice(k.end, x.start)) && !NO_LIST.test(t.plain.slice(k.end, x.start)))) { kept.splice(kept.indexOf(x), 1); out.push(x); }
  // "Swap ETH for HYPE", "thay ETH bằng BTC", "HYPE instead of BTC": the ones that make room. Every name is one mark, so a list reads as a list.
  let marked = "", at = 0;
  const marks = [...sorted, ...kinds].sort((a, b) => a.start - b.start);
  for (const [i, x] of marks.entries()) { if (x.start < at) continue; marked += t.plain.slice(at, x.start) + `§${i}§`; at = x.end; }
  marked += t.plain.slice(at);
  const LIST = "((?:the |con |đồng |mã |cả )*§\\d+§(?:(?: ?, ?| ?& ?| (?:and|or|và|va) )(?:the )?§\\d+§)*)", INTO = "(?: [\\p{L}]+){0,2}? §";
  const makeRoom = [...new Set([`(?:swap|replace|switch|change|exchange|substitute|trade(?= [^.;!?]* for ))(?: out)?(?: from)? ${LIST}(?: out)?,? (?:for|with|to|into|by)${INTO}`, `(?:thay|đổi|chuyển|bỏ|doi|chuyen|bo)(?: từ| tu)? ${LIST},? ?(?:(?:và |rồi |va |roi )?(?:thay|đổi|doi) )?(?:bằng|thành|sang|lấy|qua|bang|thanh|lay)${INTO}`, `(?:instead of|in place of|rather than|thay (?:cho|vì|thế|vi|the)) ${LIST}`]
    .flatMap((p) => [...marked.matchAll(new RegExp(`(?<!\\p{L})${p}`, "gu"))]).flatMap((m) => [...m[1]!.matchAll(/§(\d+)§/g)].map((x) => marks[Number(x[1])]!)))], isName = (x: Span): x is (typeof sorted)[number] => "symbol" in x;
  const swapped = [...new Set(makeRoom.flatMap((x) => (isName(x) ? [x.symbol] : (x as Kind).all)))];
  for (const k of kinds) if (makeRoom.includes(k)) dead.add(k);
  const live = kinds.filter((k) => !dead.has(k) && !spokenOf.has(k)), group = groupOf(t, kept.filter((x) => !swapped.includes(x.symbol)), live);
  const gone = [...new Set(kinds.filter((k) => dead.has(k)).flatMap((k) => k.all))].filter((s) => !kept.some((x) => x.symbol === s) && ![...spared].some((k) => (k as Kind).all.includes(s))), excluded = [...new Set([...out.map((x) => x.symbol), ...gone])];
  const meant = group.symbols?.filter((s) => !excluded.includes(s)) ?? [];
  const allowed = [...kept.map((x) => x.symbol), ...live.flatMap((g) => g.all.filter((s) => !excluded.includes(s)))];
  const left = (s: Span) => { const before = t.plain.slice(Math.max(0, s.start - 40), s.start); return LISTED_OUT.test(before) || NOT_THIS.test(before); };
  return {
    named: kept, excluded, swapped, maybe, allowed: new Set(allowed), others: [...new Set(find(t, OTHERS).filter((s) => !left(s)).map((s) => t.original.slice(s.start, s.end)))],
    group: meant.length ? meant : null, plain: group.at ? plainAround(t, group.at, [...sorted, ...kinds], group.every) : { fresh: false, changed: false }, kinds: kinds.map((k) => k.all), sole: !group.rest.length && !spokenOf.size && !odd.length && onlyList(t, [...sorted, ...kinds]),
    lone: !group.rest.length && !spokenOf.size && !odd.length && !dead.size && !group.about.length && kept.every((x) => meant.includes(x.symbol)), rest: group.rest.filter((s) => !excluded.includes(s)), odd, coins: group.coins, groupAt: group.at, every: group.every, over: group.over, about: group.about, either: group.either, gone, counts: group.counts, too: group.too,
  };
}

const words = (list: string) => { const all = list.split(" "); return new Set([...all, ...all.map(fold)]); };
/** Everything that may stand around a list in a message that is about the list. A word that is not here ("max", "stop", "risk", "ko") makes it about something else. */
const RUNS_ON = words("run runs trade trades trading use using put set make try apply move switch change turn go it this that them the card strategy bot to on with for into a please pls ok okay yes now just only let lets let's me i i'd id want would like you can could and also add adding include including buy long short sell plus or either all both instead so then keep hold leave still swap replace exchange substitute out of from hey sigma said told pick choose select open positions market markets back chạy trade đánh dùng xài lấy chọn cho tôi t tao mình tớ em anh bạn mày muốn trên với đổi chuyển sang thành qua thêm nó thẻ này chiến lược hãy giúp giùm hộ luôn rồi vào mua bán cả hết và lẫn cộng hoặc hay chỉ thay bằng giữ lại còn để mở rộng ra bảo thử để con mã được ừ vâng nhé đi khống lệnh từ");
const BEHIND = words("too also as well please pls now only instead together both available supported you have support offer there are is phoenix for me then at once khả dụng hiện có có sẵn đi nhé nha luôn nữa thôi giúp giùm hộ cho tôi t mình mà với ạ hết cùng lúc ko không k nhỉ hả à dc được vào thẻ này nó đó into card strategy and và the on trên của you're offering");
const EXCEPTS = words("except excluding minus but without no not trừ ngoại trừ không ko loại");
const onlyList = (t: Text, known: readonly Span[]): boolean => { let text = t.plain; for (const x of known) text = text.slice(0, x.start) + " ".repeat(x.end - x.start) + text.slice(x.end); return (text.match(/[\p{L}\p{N}%$']+/gu) ?? []).every((w) => RUNS_ON.has(w) || BEHIND.has(w) || EXCEPTS.has(w)); };
function plainAround(t: Text, at: Span, known: readonly Span[], every: boolean): { fresh: boolean; changed: boolean } {
  let text = t.plain; for (const x of known) text = text.slice(0, x.start) + " ".repeat(x.end - x.start) + text.slice(x.end);
  const BOUND = /[,.;:!?()]|(?<!\p{L})(?:when|whenever|while|if|once|until|khi|nếu|lúc|nhưng|but|minus|then|thì|except|trừ|neu|luc|nhung|thi|tru)(?!\p{L})/gu;
  const left = text.slice(0, at.start), right = text.slice(at.end), cut = [...left.matchAll(BOUND)].at(-1), said = cut ? left.slice(cut.index + cut[0].length) : left, acts = cut && new RegExp(WHEN.source, "u").test(cut[0]) ? THEN.exec(said) : null, lead = acts ? said.slice(acts.index) : said, end = [...right.matchAll(BOUND)][0], tail = end ? right.slice(0, end.index) : right;
  const only = (part: string, set: ReadonlySet<string>) => (part.match(/[\p{L}\p{N}%$']+/gu) ?? []).every((w) => set.has(w));
  // "Run it on all coins with a 5% stop on 4h": what follows is another thought. A kind without "all" has to end there.
  const behind = only(tail, BEHIND) || (every && /^ ?(?:with|on|at|using|in|by|as|với|khung|nến|voi|nen)(?!\p{L})/u.test(tail) && !/^ ?(?:hours?|sessions?)/u.test(tail));
  return { changed: only(lead, RUNS_ON) && behind, fresh: (only(lead, RUNS_ON) || /(?<!\p{L})(?:on|across|over|for|trên|cho|tren)(?: the)? $/u.test(left)) && behind };
}

/** Which of the kinds in a text are traded, and with which of the names. */
function groupOf(t: Text, names: readonly (Span & { symbol: MarketSymbol })[], kinds: readonly Kind[]): { symbols: readonly MarketSymbol[] | null; at: Span | null } & Pick<MarketsRead, "coins" | "every" | "over" | "rest" | "about" | "either" | "counts" | "too"> {
  const none = { symbols: null, at: null, coins: false, every: false, over: true, rest: [], about: [], either: [], counts: [], too: false };
  if (!kinds.length) return none;
  type Item = Span & { symbol?: MarketSymbol; kind?: Kind };
  const items: Item[] = [...names.map((x) => ({ start: x.start, end: x.end, symbol: x.symbol })), ...kinds.map((k) => ({ start: k.start, end: k.end, kind: k }))].sort((a, b) => a.start - b.start);
  // The lists of the text: "BTC, ETH and all stocks", "coin, vàng và cổ phiếu".
  const lists: Item[][] = [];
  for (const x of items) {
    const last = lists.at(-1)?.at(-1), between = last ? t.plain.slice(last.end, x.start) : "";
    if (last && !NO_LIST.test(between) && IN_LIST.test(between) && (x.kind?.every || x.symbol || LIST_ENDS.test(t.plain.slice(x.end)))) lists.at(-1)!.push(x); else lists.push([x]);
  }
  const symbolsOf = (list: readonly Item[]) => list.flatMap((x) => (x.symbol ? [x.symbol] : []));
  // "Cổ phiếu NVDA và TSLA", "BTC and coins like it": a word for what the names are, unless it says "all".
  const meant = (l: readonly Item[]) => l.flatMap((x) => (x.kind && (x.kind.every || (l.length > 1 && !symbolsOf(l).some((s) => x.kind!.all.includes(s)))) ? [x.kind] : []));
  const inRules = lists.filter((l) => inARule(t, { start: l[0]!.start, end: l.at(-1)!.end })), ruled = inRules.length < lists.length ? inRules : [], free = lists.filter((l) => !ruled.includes(l)), about = symbolsOf(ruled.flat()).filter((s) => !symbolsOf(free.flat()).includes(s));
  const traded = free.filter((l) => meant(l).length > 0);
  if (traded.length) {
    const own = symbolsOf(traded.flat()), all = traded.flatMap(meant), first = traded[0]![0]!, symbols = MARKET_SYMBOLS.filter((s) => own.includes(s) || all.some((k) => k.all.includes(s)));
    // What else is named, in another place. A word for what the names are says nothing of its own.
    const others = free.filter((l) => !traded.includes(l)), besides = symbolsOf(others.flat()), rest = MARKET_SYMBOLS.filter((s) => (besides.includes(s) && !own.includes(s)) || others.some((l) => l.some((x) => x.kind && !x.kind.all.every((y) => symbols.includes(y)) && !besides.some((y) => x.kind!.all.includes(y)) && x.kind.all.includes(s))) || others.some((l) => l.some((x) => x.kind && x.kind.all.length < symbols.length && !all.some((k) => k.all === x.kind!.all) && x.kind.all.includes(s) && symbols.length > x.kind.all.length && !besides.length)));
    return { ...none, symbols, rest, at: { start: first.start, end: traded.at(-1)!.at(-1)!.end }, every: true, over: !rest.length, about, counts: all.flatMap((k) => (k.count ? [k.count] : [])), too: items.length === 1 && first.kind!.too };
  }
  if (symbolsOf(free.flat()).length) return { ...none, about };
  // Only words for a kind, or one that stands in a rule: "buy when any coin breaks out". Of two, one may be there for a rule about the other.
  const words = (free.length ? free : lists).flatMap((l) => l.flatMap((x) => (x.kind ? [x.kind] : []))), groups = [...new Set(words.map((k) => k.all))].filter((a, _, all) => !all.some((b) => b !== a && b.length < a.length && b.every((s) => a.includes(s))));
  if (groups.length !== 1) return { ...none, either: groups };
  const one = words.find((k) => k.all === groups[0] && k.every) ?? words.find((k) => k.all === groups[0])!;
  return { ...none, symbols: one.all, at: { start: one.start, end: one.end }, coins: one.all === COINS && !one.every, every: one.every, about, counts: one.count ? [one.count] : [], too: one.too };
}

/** `loose`: "daily" on its own ("golden cross on ETH daily"); it names the candles only when the model read it that way too. */
export type Frame = { value: Timeframe | null; raw: string; token: NumberToken | null; loose?: true; /** A word for candles stands with it: "khung 1h", not "từ 1h". */ framed: boolean };
/** Timeframes the user named: "khung 4h", "15m candles", "daily". */
export function timeframesOf(t: Text, tokens = numbersOf(t)): Frame[] {
  const out: Frame[] = [];
  const known: Record<string, Timeframe> = { "0.25": "15m", "1": "1h", "4": "4h", "24": "1d" };
  for (const x of tokens) {
    if (x.quiet || x.hours === undefined || x.unit === "days" && x.hours !== 24) continue;
    const short = /^\d+ ?(?:m|h|d)$/.test(t.folded.slice(x.start, x.end)), left = t.folded.slice(Math.max(0, x.start - 18), x.start), right = t.folded.slice(x.end, x.end + 14);
    const framed = /(?:khung|timeframe|time frame|tf|chart|nen|on(?: the| an?)?|candles? of|bars? of|do thi)(?: thoi gian)?(?: is| la|:)? ?$/.test(left) || /^ ?(?:khung|timeframe|time frame|tf|chart|candles?|bars?|nen|do thi)/.test(right);
    // "Wait 1h between trades" is a length of time and "volume above 15m" an amount, not candles.
    const length = /(?:in|over|after|for|within|trong|sau|qua|giu|every|moi|last|cho|wait|hold|pause|cooldown|nghi|cach(?: nhau)?|max|at most|toi da|toi thieu) ?(?:the )?$|(?:volume|vol|khoi luong)[^,.;]{0,16}$/.test(left) || /^ ?(?:between(?= (?:the |each |two |my )?(?:trades?|entries|positions?|orders?|buys|signals?))|apart|cooldown|pause|break|later|giua|cach)(?![\p{L}])/u.test(right);
    // "Weakest 24h", "tăng 5% 24h": a day written in hours is a span unless it stands next to a word for candles.
    if (framed || (short && !length && !/^24 ?h/.test(t.folded.slice(x.start, x.end)))) out.push({ value: known[String(x.hours)] ?? null, raw: x.raw, token: x, framed });
  }
  for (const s of find(t, ["h4", "h1", "m15", "d1"])) out.push({ value: ({ h4: "4h", h1: "1h", m15: "15m", d1: "1d" } as const)[t.folded.slice(s.start, s.end) as "h4"], raw: t.original.slice(s.start, s.end), token: tokens.find((x) => x.start >= s.start && x.end <= s.end) ?? null, framed: true });
  if (says(t, ["daily (?:chart|bars?|candles?|timeframe)", "on the daily", "khung ngày", "nến ngày", "đồ thị ngày", "swing trade"])) out.push({ value: "1d", raw: "daily", token: null, framed: true });
  else if (says(t, ["daily(?! (?:loss(?:es)?|limit|stop|highs?|lows?|profits?|returns?|gains?|volume|vol|trades?|entries|range)(?![a-z]))"])) out.push({ value: "1d", raw: "daily", token: null, loose: true, framed: true });
  if (says(t, ["hourly (?:chart|bars?|candles?|timeframe)", "on the hourly", "khung giờ", "nến giờ"])) out.push({ value: "1h", raw: "hourly", token: null, framed: true });
  return out;
}

// ---- Long or short ----

const RATIO = "long ?\\/ ?short ratio";
/** `mixed`: both words are there and nothing says that both sides are meant. `noShort`: "never short". */
export type SideRead = { long: boolean; short: boolean; both: boolean; mixed: boolean; sell: boolean; noLong: boolean; noShort: boolean };
export function sidesOf(t: Text): SideRead {
  const spans = (terms: readonly string[], not: readonly string[]) => { const skip = find(t, not); return find(t, terms).filter((s) => !skip.some((x) => s.start < x.end && s.end > x.start)); };
  const over = (terms: readonly string[], not: readonly string[]) => spans(terms, not).some((s) => !denied(t, s));
  const LONG = ["long", "longs", "buy", "buys", "buying", "mua", "vào long", "múc", "bắt đáy", "ap(?:e|es|ed|ing) (?:in|into)"], NOT_LONG = ["how long", "as long as", "long[ -]?term", "long enough", "so long", "quá mua", "over ?buying", RATIO];
  const SHORT = ["short", "shorts", "shorting", "bán khống", "sell short"], NOT_SHORT = ["short[ -]?term", "short squeeze", RATIO];
  const long = over(LONG, NOT_LONG), short = over(SHORT, NOT_SHORT);
  const each = (word: string) => says(t, [`(?:${word})(?: \\S+){0,3}? (?:when|if|khi|nếu)`]);
  const both = over(["both (?:ways|directions|sides)", "either (?:way|direction)", "hai chiều", "2 chiều", "cả hai chiều", "long ?(?:\\/|&|and|or|và|hoặc) ?short"], [RATIO]) || (long && short && each("long|buy|mua") && each("short"));
  const sell = over(["sell", "sells", "selling", "bán", "bán (?:khi|nếu|lúc|ở|btc|eth|sol|vàng|short)"], ["bán khống", "sell short", "quá bán", "sell ?off", "bán tháo"]);
  return { long, short, both, mixed: long && short && !both, sell, noLong: !long && spans(LONG, NOT_LONG).length > 0, noShort: !short && spans(SHORT, NOT_SHORT).length > 0 };
}

/** "above 30" or "dưới 70" right before a number after a word such as RSI. */
export function comparison(words: string): { up: boolean; down: boolean; turned: boolean } {
  const t = read(words);
  // "Not above 40" is below it, "no longer below 30" is above.
  const turned = (s: Span): boolean => /(?:^| )(?:not|no longer|isn'?t|never|khong|chua)(?: (?:be|been|yet|go|going|con|phai|o|bi))* $/.test(t.folded.slice(Math.max(0, s.start - 30), s.start));
  const up = find(t, ["outperform(?:s|ed|ing)?", "gained", "above", "over(?! (?:the )?(?:last |past )?\\d+ ?(?:hours?|h|days?|d|weeks?|w|bars?|candles?|months?)(?![\\p{L}])(?! (?:high|low|ema|sma|ma|average|moving)))", "up", "higher", "rises?", "rising", "rose", "gains?", "greater", "exceeds?", "pumps?", "pumped", "jumps?", "jumped", "rall(?:y|ies)", "bullish", "green", "positive", "strong(?:est|er)", "trên(?! (?:khung|nến|chart|đồ thị|biểu đồ|tf)(?![\\p{L}]))", "vượt", "lên", "tăng", "xanh", "dương", "funding dương", "cao hơn", "lớn hơn", "mạnh (?:nhất|hơn)", "phá đỉnh", "golden cross", "giao cắt vàng"]);
  const down = find(t, ["underperform(?:s|ed|ing)?", "below", "under", "down", "lower", "falls?", "falling", "fell", "drops?", "dropped", "dips?", "dumps?", "dumped", "crash(?:es|ed)?", "less", "bearish", "red", "negative", "weak(?:est|er)", "dưới", "xuống", "giảm", "đỏ", "nến đỏ", "âm", "funding âm", "thủng", "rơi", "rớt", "tụt", "sụt", "sập", "thấp hơn", "nhỏ hơn", "yếu (?:nhất|hơn)", "phá đáy", "death cross"]);
  return { up: />/.test(t.folded) || up.some((s) => !turned(s)) || down.some(turned), down: /</.test(t.folded) || down.some((s) => !turned(s)) || up.some(turned), turned: up.some(turned) || down.some(turned) };
}

/** "Make it short, same rules": the words that leave the rules alone. "Giữ nguyên stop" is about the stop. */
const RULES = "(?:rules?|conditions?|set ?ups?|signals?|entry|entries|criteria|logic|triggers?)", LUAT = "(?:luật|điều kiện|quy tắc|tín hiệu|rules?)";
export const SAME_RULES: readonly string[] = [
  `(?:the |exact |all )*same (?:exact |entry |exit |trading )?(?:${RULES}|everything|thing|strategy)`, `(?:keep|keeping|leave|leaving) (?:the |my |its |all |all the |those |these )?(?:same |other |entry |exit )?(?:${RULES}|everything|the rest|rest)`,
  `(?:${RULES}|everything(?: else)?|(?:the )?rest) (?:(?:should |must |can )?(?:stays?|remains?|is|are|be) )?(?:exactly )?(?:the same|unchanged|as is|as (?:it is|they are))`,
  `(?:don'?t|do not|without|not) (?:touch(?:ing)?|chang(?:e|ing)) (?:the |my |any |any of the |its )?(?:${RULES}|anything(?: else)?|the rest|rest)`,
  "giữ nguyên(?! (?:cái |mức |cả |các )?(?:stop|sl|tp|target|trail|cắt|dừng|chốt|đòn|lev|size|ký|khung|coin|nến|mục))", `(?:cùng|vẫn|y|như|giữ|giữ y)(?: các| mấy| bộ| những)? ${LUAT}`, `${LUAT}(?: \\p{L}+)? (?:như cũ|y (?:cũ|nguyên|chang)|không đổi|như vậy)`,
  `(?:không|đừng|khỏi) (?:đổi|sửa|đụng)(?: \\p{L}+)? ${LUAT}`, "như cũ", "y nguyên", "y chang",
];
/** The rules by name: "keep the rules and make it 3x". "Keep the rest" next to another change is about the card as it stands. */
const NAMED = "(?:rules?|conditions?)";
const KEEP_RULES: readonly string[] = [
  `(?:keep|keeping|leave|leaving) (?:the |my |its |all |those |these )*(?:same |entry |exit )?${NAMED}`, `(?:the |all )*same (?:exact )?${NAMED}`,
  `${NAMED} (?:(?:should |must |can )?(?:stays?|remains?|is|are|be) )?(?:exactly )?(?:the same|unchanged|as is|as (?:it is|they are|written))`,
  `(?:don'?t|do not|without|not) (?:touch(?:ing)?|chang(?:e|ing)) (?:the |my |any |any of the |its )?${NAMED}`,
  `(?:cùng|vẫn|giữ|giữ y|giữ nguyên)(?: các| mấy| bộ| những)? ${LUAT}`, `${LUAT}(?: \\p{L}+)? (?:như cũ|y (?:cũ|nguyên|chang)|không đổi)`, `(?:không|đừng|khỏi) (?:đổi|sửa|đụng)(?: \\p{L}+)? ${LUAT}`,
];
const KEEPS = ["keep(?:ing)?", "leave", "stay(?:s|ing)?", "as (?:they are|it is|is|written|before)", "same", "unchanged", "original", "word for word", "(?:don'?t|do not) change", "giữ", "giữ nguyên", "như cũ", "để (?:nguyên|y)", "không đổi"];
const TURNS = ["turn(?:ed|ing)?(?: (?:it|them|those|the rules|the conditions))?(?: all)? (?:around|over|round)", "flip(?:ped|ping)?", "mirror(?:ed)?", "revers(?:e|ed)", "invert(?:ed)?", "opposite", "other way(?: a?round)?", "đảo", "đảo (?:ngược|lại)", "lật", "ngược", "ngược lại"];
/** "Flip the rules and make it 3x": about the rules, whatever else the message says. */
export const TURN_RULES: readonly string[] = [`(?:turn|flip|mirror|reverse|invert)(?: around)? (?:the |all |all the |my |its )?${RULES}`, `(?:đảo|lật)(?: ngược)?(?: hết| cả| các)? ${LUAT}`];
const said = (t: Text, terms: readonly string[]) => { const at = find(t, terms), no = at.filter((s) => denied(t, s)); return { yes: at.some((s) => !no.some((n) => n.start < s.end && n.end > s.start)), no: no.length > 0 }; };
/**
 * An answer to "do the rules turn around, or stay as written?", when the words say one of the two. "Don't flip them" keeps them.
 * `only`: the message says nothing else. Next to another change only words about the rules by name count: a false hit would
 * change every rule. "Keep it" is as much about the card on the screen as about its first words.
 */
export function turnAnswer(t: Text, only: boolean): "turned" | "written" | null {
  if (only && /(?<!\p{L})(?:keep|keeping|leave|leaving) (?:it|this|that)(?!\p{L})(?! as (?:written|before|it was)(?!\p{L}))/iu.test(t.original)) return null;
  const keep = said(t, only ? KEEPS : KEEP_RULES), turn = said(t, only ? TURNS : TURN_RULES);
  // "Same rules but reversed": both ideas are there, whatever the word order.
  if (!only && keep.yes && said(t, TURNS).yes) return null;
  const written = keep.yes || turn.no, turned = turn.yes || (only && keep.no);
  return written === turned ? null : written ? "written" : "turned";
}
const DENIES = /(?<!\p{L})(?:\p{L}+n['’]t|dont|wont|cant|not|never|no|without|unless|wrong|đừng|không|khỏi|chẳng)(?!\p{L})/iu;
/** What a message that changes the side says about the rules. Without a word about them they turn around with it. */
export function rulesOnTurn(t: Text): "turned" | "written" | "ask" | undefined {
  const turn = said(t, TURN_RULES);
  if (turn.no && !turn.yes) return "written";
  // "Without flipping the rules", "I don't want you to flip the rules": a denial further off than `denied` looks.
  if (says(t, TURNS) && says(t, [RULES, LUAT]) && DENIES.test(t.original)) return "ask";
  return turn.yes && !turn.no ? "turned" : says(t, SAME_RULES) ? "ask" : undefined;
}

// ---- Ideas ----

/** `blocks`: any of them expresses the idea. `also`: other parts of a card that do. */
export type Idea = { id: string; name: string; terms: readonly string[]; blocks: readonly BlockName[]; also?: readonly ("stop" | "takeProfit" | "trail" | "locks" | "scan" | "limits" | "when")[] };
const AVERAGES = ["ma_cross", "ma_order", "price_vs_ma"] as const;
export const IDEAS: readonly Idea[] = [
  { id: "average", name: "moving average", blocks: AVERAGES, terms: ["[es]?ma ?\\d+", "ema", "sma", "moving averages?", "đường trung bình", "golden cross", "death cross", "giao cắt vàng"] },
  { id: "macd", name: "MACD", blocks: ["macd_cross", "macd_side"], terms: ["macd"] },
  { id: "rsi", name: "RSI", blocks: ["rsi_turn", "rsi_level"], terms: ["rsi", "rsi ?\\d+"] },
  { id: "extreme", name: "oversold or overbought", blocks: ["rsi_turn", "rsi_level", "band_break", "price_move"], terms: ["over ?sold", "over ?bought", "quá bán", "quá mua"] },
  { id: "breakout", name: "breakout", blocks: ["breakout", "band_break"], terms: ["break ?outs?", "breaks? (?:out|above|below)", "donchian", "turtle", "new (?:highs?|lows?)", "\\d+[ -](?:day|bar|hour|week)s? (?:high|low)s?", "phá (?:vỡ|đỉnh|đáy)", "vượt đỉnh", "thủng đáy", "đỉnh \\d+", "đáy \\d+", "bứt phá"] },
  { id: "bands", name: "Bollinger bands", blocks: ["band_break", "band_squeeze"], terms: ["bollinger", "bb"] },
  { id: "calm", name: "a calm or narrow market", blocks: ["band_squeeze", "atr_calm", "adx"], terms: ["squeeze", "low volatility", "biến động thấp", "nén", "nén (?:giá|lại)", "co thắt", "ít biến động"] },
  { id: "adx", name: "ADX", blocks: ["adx"], terms: ["adx", "adx ?\\d+"] },
  { id: "volume", name: "volume", blocks: ["volume_spike"], also: ["scan"], terms: ["volume", "khối lượng", "liquid(?:ity)?", "thanh khoản"] },
  { id: "interest", name: "open interest", blocks: [], also: ["scan"], terms: ["open interest", "oi"] },
  { id: "leader", name: "the strongest or weakest market", blocks: ["leader", "vs_basket", "top_bottom"], also: ["scan"], terms: ["strongest", "weakest", "whichever(?: \\p{L}+){0,3} (?:stronger|weaker)", "(?:stronger|weaker) (?:one|coin|market|of the two)", "whichever (?:(?:has|is|was) )?(?:gained|(?:moved|went|gone|going) (?:up|down)|rose|risen|fell|fallen|dropped) (?:the )?(?:more|most)", "underperform(?:s|ed|ing)?", "(?:con|đồng|coin) nào (?:mạnh|yếu)(?: hơn)?", "mạnh nhất", "yếu nhất", "outperform(?:s|ed|ing)?", "relative strength", "top gainers?", "tăng mạnh nhất"] },
  { id: "funding", name: "funding", blocks: ["funding"], also: ["scan"], terms: ["funding"] },
  { id: "trend", name: "the trend", blocks: ["swing_trend", "adx", "macd_side", "macd_cross", ...AVERAGES], terms: ["up ?trend", "down ?trend", "higher (?:lows?|highs?)", "lower (?:lows?|highs?)", "xu hướng", "đáy cao (?:hơn|dần)", "đỉnh thấp (?:hơn|dần)", "trend[ -]?following", "trend is (?:up|down)", "(?:daily|weekly|hourly|\\d+ ?[hd]|main|overall|bigger|higher time ?frame) trend"] },
  { id: "hours", name: "a time of day or week", blocks: ["session"], also: ["limits"], terms: ["(?:mon|tues|wednes|thurs|fri|satur|sun)days?", "weekends?", "weekdays?", "cuối tuần", "chủ nhật", "thứ (?:hai|ba|tư|năm|sáu|bảy|[2-7])", ...US_OPEN, ...US_CLOSE, ...US_SESSION, ...PART_OF_DAY, "phiên (?:mỹ|á|âu)", "(?:asian?|european?|london|tokyo|new york|american) (?:session|open|hours)", "giờ (?:mỹ|new york|việt nam)", "(?:từ|lúc) \\d+(?:h|g|:)\\d*", "\\d+(?:h|g|:)?\\d* ?(?:utc|gmt)", "\\d+ ?(?:am|pm)", "ban đêm", "buổi (?:sáng|tối|chiều)"] },
  { id: "move", name: "a price move", blocks: ["price_move", "breakout", "leader"], also: ["stop", "takeProfit", "trail", "locks", "limits"], terms: ["(?:rises?|rose|gains?|jumps?|pumps?|up|drops?|falls?|fell|dips?|dumps?|crash(?:es)?|down|tăng|giảm|rơi|rớt|tụt|sập|sụt)(?: \\p{L}+){0,3} \\d+(?:[.,]\\d+)? ?%"] },
  { id: "dip", name: "buying a dip", blocks: ["price_move", "rsi_turn", "rsi_level", "band_break", "breakout"], terms: ["buy (?:the |a )?dips?", "bắt đáy", "mua khi (?:giảm|rớt)"] },
  { id: "trail", name: "a stop that follows the price", blocks: [], also: ["trail", "locks"], terms: ["trailing(?: stop)?", "stop động", "(?:cắt|dừng) lỗ (?:động|trượt|theo giá)", "bám giá"] },
  { id: "even", name: "moving the stop to the entry", blocks: [], also: ["locks"], terms: ["break ?even", "hòa vốn", "hoà vốn", "về giá vào"] },
];
/** Words that say there should be no stop: then a missing stop is what the user wants. */
export const NO_STOP = ["no stop(?: loss)?", "without (?:a )?stop(?: loss)?", "không (?:cần |đặt |có )*(?:cắt lỗ|stop(?: loss)?|sl)", "khỏi cắt lỗ"];
/** The same for a target. */
export const NO_TARGET = ["no (?:take ?profit|target|tp)", "without (?:a )?(?:take ?profit|target|tp)", "không (?:cần |đặt |có )*(?:chốt lời|chốt lãi|tp)", "khỏi chốt lời"];

export type Unsupported = {
  id: string; name: string; terms: readonly string[];
  /** The nearest block, written as the change it would make. */
  near?: { label: string; block: BlockName; params?: Readonly<Record<string, number | string>> };
};
export const UNSUPPORTED: readonly Unsupported[] = [
  { id: "promise", name: "a promised return", terms: ["\\d+(?:[.,]\\d+)? ?% ?(?:profit |return |lãi |lời )?(?:a|per|each|every|mỗi|một|\\/) ?(?:day|week|month|ngày|tuần|tháng)", "guaranteed", "risk[ -]?free", "cam kết (?:lãi|lời)", "chắc chắn (?:lãi|lời)", "chắc thắng", "không (?:bao giờ )?(?:thua|lỗ)"] },
  { id: "news", name: "news and social posts", terms: ["news", "headlines?", "tweets?", "twitter", "sentiment", "fear (?:and|&) greed", "tin tức", "theo tin", "ra tin"] },
  { id: "copy", name: "copying a wallet or trader", terms: ["copy(?:ing)? (?:a |the |other )?(?:wallets?|traders?|trades?|whales?)", "whales?", "smart money", "cá voi", "copy ví", "theo ví"] },
  { id: "repeat", name: "buying again on a schedule", terms: ["dca", "every (?:week|month)", "buy (?:\\S+ ){0,4}every (?:day|\\d+ (?:days|hours))", "mua (?:\\S+ ){0,4}(?:mỗi|hàng) ngày", "each (?:week|month)", "mỗi (?:tuần|tháng)", "hàng (?:tuần|tháng)", "định kỳ", "recurring"] },
  { id: "add", name: "adding to a position or doubling after a loss", terms: ["martingale", "doubl(?:e|ing) (?:down|after|the size|my size|position)", "averag(?:e|ing) down", "gấp thếp", "gấp đôi (?:lệnh|vốn|vị thế|sau)", "nhồi", "nhồi lệnh", "pyramid(?:ing)?", "scal(?:e|ing) in", "add(?:ing)? to (?:the |my )?(?:position|winners?|losers?)", "trung bình giá (?:xuống|vào)"] },
  { id: "partial", name: "closing in parts", terms: ["take half", "half (?:off|out)", "partial(?:ly)?(?: close| profit| take)?", "scal(?:e|ing) out", "chốt (?:một )?(?:nửa|phần)", "tp ?[12][ :=]+\\$?\\d[\\d.,]*(?![\\d.,])(?! ?[xhmd](?![a-z]))", "đóng một phần"] },
  { id: "points", name: "a points rule", terms: ["at least \\d (?:of|out of) \\d", "\\d (?:of|out of) (?:the )?\\d (?:conditions?|signals?)", "ít nhất \\d (?:trong|trên) \\d"] },
  { id: "grid", name: "a grid of orders", terms: ["grid", "lưới"] },
  { id: "elliott", name: "Elliott waves", terms: ["elliot{1,2}(?: waves?)?", "sóng elliot{1,2}"] },
  { id: "fibonacci", name: "Fibonacci levels", terms: ["fib(?:o|onacci)?"] },
  { id: "ichimoku", name: "Ichimoku", terms: ["ichimoku", "kumo"], near: { label: "price above or below EMA 50", block: "price_vs_ma", params: { period: 50 } } },
  { id: "stochastic", name: "Stochastic", terms: ["stoch(?:astic)?(?: rsi)?"], near: { label: "RSI below 30 or above 70", block: "rsi_level" } },
  { id: "vwap", name: "VWAP", terms: ["vwap"], near: { label: "price above or below EMA 20", block: "price_vs_ma", params: { period: 20 } } },
  { id: "supertrend", name: "Supertrend or parabolic SAR", terms: ["super ?trend", "parabolic(?: sar)?", "psar"], near: { label: "EMA 20 above or below EMA 50", block: "ma_order" } },
  { id: "oscillators", name: "CCI, MFI, OBV or Williams %R", terms: ["cci", "mfi", "obv", "williams"], near: { label: "RSI below 30 or above 70", block: "rsi_level" } },
  { id: "heikin", name: "Heikin Ashi candles", terms: ["heikin[ -]?ashi"], near: { label: "a bar that closes above its open", block: "candle" } },
  { id: "smc", name: "order blocks and liquidity zones", terms: ["order ?blocks?", "fvg", "fair value gaps?", "smc", "liquidity (?:sweeps?|grabs?|zones?)", "quét thanh khoản", "vùng thanh khoản"] },
  { id: "levels", name: "support and resistance", terms: ["resistance", "support (?:levels?|zones?|lines?|and)", "(?:at|near|off|to|from) support", "kháng cự", "(?:vùng|mức|chạm|ngưỡng) hỗ trợ"], near: { label: "a close beyond the last 20 bars", block: "breakout" } },
  { id: "divergence", name: "divergence", terms: ["divergences?", "phân kỳ"] },
  { id: "patterns", name: "chart patterns", terms: ["head and shoulders", "vai đầu vai", "double (?:top|bottom)s?", "(?:hai|2) (?:đỉnh|đáy)", "triangles?", "tam giác", "wedges?", "cờ đuôi nheo", "cup and handle", "trend ?lines?"], near: { label: "a close beyond the last 20 bars", block: "breakout" } },
  { id: "candles", name: "candle patterns", terms: ["engulfing", "doji", "hammers?", "pin ?bars?", "nến (?:búa|nhấn chìm)", "nhấn chìm"], near: { label: "a bar that closes above its open", block: "candle" } },
  { id: "chain", name: "onchain or liquidation data", terms: ["on-?chain", "liquidations? (?:map|heatmap|spikes?|cascades?|data)", "long ?\\/ ?short ratio", "order ?flow", "order ?book"] },
  { id: "model", name: "a prediction by AI", terms: ["machine learning", "ai predict(?:s|ion)?", "ai (?:tự )?(?:dự đoán|quyết định)", "neural"] },
];
