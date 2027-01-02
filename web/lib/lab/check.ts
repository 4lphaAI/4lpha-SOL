// From the model's fields and the user's own words to a draft card (docs/specs/strategy-builder.md section 4). The model
// proposes; code keeps a number only when the user wrote it, a rule only when the user named it, and asks about the rest.
import {
  BLOCKS, blockDef, candidates, COINS, conditionText, DAYS, isBlock, isMarket, leverageOf, MARKET_SYMBOLS, marketNames, MARKETS, MAX_LEVERAGE, MAX_POSITIONS, outside, span, STOCKS, TIMEFRAMES, turned,
  type BlockName, type Condition, type Direction, type ExitCondition, type MarketSymbol, type Params, type Sizing, type Timeframe,
} from "@4lpha/strategy-engine";
import { apply, BLOCK_NAMES, changesBetween, emptyDraft, fairShare, followRanking, inUnit, nameFor, nextQuestion, rankingOf, rowsOf, turnTo, wider, type Draft, type DraftCondition, type DraftSignal, type Edit, type Gap, type Option, type Question } from "./draft";
import { backOf, basketOf, isBack, looksBack, rhythmOf, STEADY, steadyIn, thenCloses, type Basket, type Groups, type Rhythm } from "./groups";
import { isQuestion } from "../copilot/order/parse";
import { nameIn, withoutName, type Named } from "./name";
import { bareHour, besideTheList, closesKind, comparison, denied, find, IDEAS, ITS_CLOSE, ITS_OPEN, marketsOf, NO_STOP, NO_TARGET, NOT_WEEKLY, numbersOf, PART_OF_DAY, read, readingsOf, rulesOnTurn, says, sidesOf, SOME_PIECE, timeframesOf, turnAnswer, UNSUPPORTED, US_CLOSE, US_HALVES, US_OPEN, US_SESSION, type NumberToken, type Reading, type Text } from "./text";

type Fields = Record<string, unknown>;
const isFields = (x: unknown): x is Fields => typeof x === "object" && x !== null && !Array.isArray(x);
const items = (x: unknown): Fields[] => (Array.isArray(x) ? x.filter(isFields) : []);
const numberIn = (x: unknown): number | undefined => { const n = typeof x === "string" ? Number(x.replace(/[%x$, ]/gi, "")) : x; return typeof n === "number" && Number.isFinite(n) && x !== "" ? n : undefined; };
const HOURS = (tf: Timeframe) => TIMEFRAMES[tf] / 3_600_000;
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;

type Kind = "pct" | "times" | "usd" | "hours" | "bars" | "count" | "atr" | "level" | "clock";
const FITS: Record<Kind, readonly NumberToken["unit"][]> = {
  pct: ["pct"], times: ["times", null], usd: ["usd", null], hours: [], bars: ["bars", null], count: [null, "bars"], atr: ["atr", "times"], level: [null, "pct", "bars"], clock: ["clock", "hours", null],
};
const PARAM_KIND: Record<string, Kind> = { pct: "pct", annualPct: "pct", gapPct: "pct", minMovePct: "pct", minLeadPct: "pct", hours: "hours", avgHours: "hours", ratio: "times", width: "times", low: "level", high: "level", min: "level", max: "level", fromHour: "clock", toHour: "clock" };
const kindOf = (key: string): Kind => PARAM_KIND[key] ?? "bars";

/** Words that name a block, beyond the ideas of the word list. */
const blockTerms = (block: BlockName): readonly string[] => [
  ...IDEAS.filter((i) => i.blocks.includes(block)).flatMap((i) => i.terms),
  ...(block === "candle" ? ["(?:green|red|bullish|bearish) (?:candles?|bars?)", "nến (?:xanh|đỏ|tăng|giảm)", "closes? (?:up|down|green|red|higher|lower)", "đóng cửa (?:tăng|giảm|xanh|đỏ)"] : []),
  ...(block === "top_bottom" ? ["strong", "weak", "mạnh", "yếu", "best", "worst", "gainers?", "losers?", "top ?\\d*", "bottom ?\\d*", ...STEADY] : []),
  ...(block === "vs_basket" ? ["stronger", "weaker", "mạnh hơn", "yếu hơn", "underperforms?"] : []),
  ...(block === "session" ? [...ITS_OPEN, ...ITS_CLOSE, "us (?:open|session)", "\\d{1,2}[:h]\\d{0,2}", "giờ", "ngày (?:thường|trong tuần)"] : []),
];

/** Ideas as wide as these do not say that a quote is about another rule. */
const WIDE = new Set(["move", "dip", "trend", "extreme"]);
const GOLDEN = ["golden cross(?:es)?", "death cross(?:es)?", "giao cắt vàng", "giao cắt tử thần"];
const WEEKDAYS: Readonly<Record<(typeof DAYS)[number], readonly string[]>> = {
  sun: ["sundays?", "chủ nhật"], mon: ["mondays?", "thứ (?:2|hai)"], tue: ["tuesdays?", "thứ (?:3|ba)"], wed: ["wednesdays?", "thứ (?:4|tư)"], thu: ["thursdays?", "thứ (?:5|năm)"], fri: ["fridays?", "thứ (?:6|sáu)"], sat: ["saturdays?", "thứ (?:7|bảy)"],
};
const DAY_WORDS = [["sun(?:days?)?", "chủ nhật", "chu nhat", "cn"], ["mon(?:days?)?"], ["tue(?:s(?:days?)?)?"], ["wed(?:nesdays?)?"], ["thu(?:rs?(?:days?)?)?(?! ?(?:\\d|hai|ba|tu|nam|sau|bay)(?!\\p{L}))"], ["fri(?:days?)?"], ["sat(?:urdays?)?"]].map((x) => new RegExp(`^(?:${x.join("|")})(?![\\p{L}\\p{N}])`, "iu"));
const DAY_NUMBERS = ["2|hai", "3|ba", "4|tư|tu", "5|năm|nam", "6|sáu|sau(?! (?:khi|đó|do|giờ|gio))", "7|bảy|bẩy|bay"].map((x) => new RegExp(`^(?:${x})(?![\\p{L}\\p{N}]| ?(?:%|h(?!\\p{L})|(?:giờ|gio)(?! (?:việt|viet|vn|mỹ|my|new york|ny|utc|gmt)(?!\\p{L}))|:|tiếng|tieng|nến|nen|lệnh|lenh))`, "iu"));
/** Every day a piece of text names, in order: "Mon, Wed and Fri", "thứ hai, tư, sáu", "T2-T6", "CN". Only for the words of a time rule: "sat" and "tư" are other words elsewhere. */
function namedDays(text: string): { day: number; start: number; end: number }[] {
  const out: { day: number; start: number; end: number }[] = [];
  for (let i = 0; i < text.length; i++) {
    if (i > 0 && /[\p{L}\p{N}]/u.test(text[i - 1]!) && !(/\d/.test(text[i]!) && /t/i.test(text[i - 1]!))) continue;
    const left = text.slice(i), last = out.at(-1), marked = /^(?:thứ|thu|t(?=\d)) ?/iu.exec(left);
    // After "thứ hai" the next ones may stand without "thứ".
    const goes = last !== undefined && /^ ?(?:,|\/|&|\+|-|–|và|va|or|hoặc|hoac|đến|den|tới|toi| )+ ?$/iu.test(text.slice(last.end, i)) && /^(?:thứ|thu|t\d|\d|hai|ba|tư|tu|năm|nam|sáu|sau|bảy|bẩy|bay)/iu.test(text.slice(last.start));
    const skip = marked ? marked[0].length : 0, english = DAY_WORDS.findIndex((x) => x.test(left)), number = marked || goes ? DAY_NUMBERS.findIndex((x) => x.test(left.slice(skip))) : -1;
    const day = english >= 0 ? english : number >= 0 ? number + 1 : -1;
    if (day < 0) continue;
    const length = english >= 0 ? DAY_WORDS[english]!.exec(left)![0].length : skip + DAY_NUMBERS[number]!.exec(left.slice(skip))![0].length;
    out.push({ day, start: i, end: i + length });
    i += length - 1;
  }
  return out;
}
const EXCEPT = /^(.*?)[ ,(]+(?:except(?: for)?|excluding|but not|not|ngoại trừ|trừ|không(?: trade| đánh)?|ngoai tru|tru|khong(?: trade| danh)?)[ ,]+(.*)$/iu;
/**
 * "Weekdays except holidays": days with an exception that is no day. `sure` is false for "Friday no trades after 14:00", which says nothing
 * about the other days. Null for "thứ sáu không trade", where the "no" is about the day itself.
 */
function leftOver(text: string): { main: string; rest: string; sure: boolean } | null {
  const m = EXCEPT.exec(text);
  if (!m || !m[1]!.trim() || !daysIn(read(m[1]!)).length || daysIn(read(m[2]!)).length || (!/\d/.test(m[2]!) && nothingBut(m[2]!, "trades?|trading|trade|open|opening|enter|buy|anything|at all|positions?|giao dịch|đánh|vào|mở|mua|lệnh|gì|cả|giao dich|danh|vao|mo|lenh|gi|ca|nhé|nha"))) return null;
  return { main: m[1]!, rest: m[2]!, sure: /(?:except|excluding|but not|trừ|tru)(?: for)?[ ,]+$/iu.test(text.slice(m[1]!.length, text.length - m[2]!.length)) };
}
/** "From 9:00 to 11:00 and 14:00 to 16:00": one rule holds one window. The first stands, the other is named as missing. */
function secondWindow(text: string): { main: string; rest: string; sure: true } | null {
  const clocks = (s: string) => numbersOf(read(s)).filter((x) => x.unit === "clock" && !x.quiet).length;
  for (const m of text.matchAll(/,? (?:and|or|và|hoặc|va|hoac|plus) |, /giu)) {
    const main = text.slice(0, m.index), rest = text.slice(m.index + m[0].length);
    if (clocks(main) >= 2 && clocks(rest) >= 2) return { main, rest, sure: true };
  }
  return null;
}
/** "Before Wednesday", "after Friday", "until Thursday": the days on that side of it, in a week that starts on Monday. */
const BESIDE = /(?<!\p{L})(before|prior to|until|till|up to|after|since|from|trước|truoc|sau|đến|den|tới|toi|từ|tu)(?: (?:the|next|this|ngày|ngay|hôm|hom))* ?$/iu;
function besideDay(lead: string, words: string): (typeof DAYS)[number][] | null {
  const named = namedDays(words);
  if (named.length !== 1) return null;
  const side = BESIDE.exec(lead + words.slice(0, named[0]!.start))?.[1]?.toLowerCase();
  if (!side) return null;
  const week = [...DAYS.slice(1), DAYS[0]!], at = week.indexOf(DAYS[named[0]!.day]!);
  return /^(?:before|prior to|trước|truoc)$/.test(side) ? week.slice(0, at) : /^(?:until|till|up to|đến|den|tới|toi)$/.test(side) ? week.slice(0, at + 1) : /^(?:after|sau)$/.test(side) ? week.slice(at + 1) : week.slice(at);
}
/** "Weekdays, not Friday": some days and the ones taken out of them. Null when the exception stands alone ("except Sunday"). */
function exceptIn(t: Text): { main: Text; rest: Text } | null {
  const m = EXCEPT.exec(t.original);
  if (!m) return null;
  const main = read(m[1]!), rest = read(m[2]!);
  return main.original && daysIn(main).length && daysIn(rest).length ? { main, rest } : null;
}
/** The days a piece of text names: "Monday to Friday" is five of them. */
function daysIn(t: Text): (typeof DAYS)[number][] {
  // "Weekdays except Wednesday", "trong tuần trừ thứ tư".
  const but = exceptIn(t);
  if (but) { const less = daysIn(but.rest); return daysIn(but.main).filter((d) => !less.includes(d)); }
  const group = says(t, ["weekdays?", "ngày thường", "(?:ngày )?trong tuần"]) ? DAYS.slice(1, 6) : says(t, ["weekends?", "cuối tuần"]) ? [DAYS[0]!, DAYS[6]!] : null;
  const named = namedDays(t.original), days = new Set<number>(named.map((x) => x.day));
  // "Mon-Wed, Fri": a range fills the days between its ends.
  named.forEach((b, i) => {
    const a = named[i - 1];
    if (a && /^ ?(?:to|through|thru|till|until|-|–|đến|den|tới|toi) ?$/iu.test(t.original.slice(a.end, b.start))) for (let k = a.day; k !== b.day; k = (k + 1) % 7) days.add(k);
  });
  return DAYS.filter((d, i) => days.has(i) || group?.includes(d));
}
/** What a part of a sentence that only names a time is made of. */
const TIME_WORDS = [...US_OPEN, ...US_CLOSE, ...US_SESSION, ...PART_OF_DAY, ...Object.values(WEEKDAYS).flat(), "weekdays?", "weekends?", "cuối tuần", "ngày thường", "(?:ngày )?trong tuần",
  "but|and|also|always|please|nhưng|và|luôn|don'?t|do not|not|no|never|avoid|skip|except|outside|without|only|trades?|trading|hold|holding|keep|be|flat|stay|out|everything|all|positions?|during|over|until|till|before|after|between|from|through|by|just|right|am|pm|utc|gmt|h|new york|vietnam|time|hours?|day|night|noon|midnight",
  "không|đừng|tránh|ngoài|ngoại trừ|trừ|nghỉ|chỉ|giao dịch|đánh|giữ|đóng|thoát|hết|qua|trong|lúc|vào|từ|đến|tới|trước|sau|khi|giờ|việt nam|sáng|trưa|chiều|tối|đêm|ngày|các|những"].join("|");
/** One reading of the user's text, shared by every check of a turn. */
class Reader {
  readonly t: Text;
  readonly tokens: readonly NumberToken[];
  readings: readonly Reading[];
  readonly used = new Set<NumberToken>();
  /** Numbers that stand in a rule. Another rule may repeat one ("RSI 14" for both sides); a stop, a size or a limit may not. */
  readonly inRules = new Set<NumberToken>();
  /** Numbers right next to the word they belong to. */
  readonly claimed: Map<NumberToken, Reading["field"]>;
  constructor(text: string) {
    this.t = read(text); this.tokens = numbersOf(this.t); this.readings = readingsOf(this.t, [...this.tokens]);
    this.claimed = new Map(this.readings.filter((x, i, all) => all.findIndex((y) => y.field === x.field) === i).map((x) => [x.token, x.field]));
    // "Not 5x" is a number nobody wants.
    // The hours after "avoid" are the ones the rule turns around.
    for (const x of this.tokens) if (x.unit !== "clock" && denied(this.t, x)) this.used.add(x);
  }

  /**
   * The number of the user's that this value came from. Marks it as placed. One number fills one place: `rule` is for a
   * condition, `again` only to see whether the user wrote it at all.
   */
  ground(value: number, kind: Kind, place: { field: string } | { rule: { start: number; end: number } | undefined } | "again"): NumberToken | null {
    const free = (x: NumberToken) => place === "again" || ("rule" in place ? (!this.used.has(x) || this.inRules.has(x)) && !this.claimed.has(x) : !this.used.has(x) && (this.claimed.get(x) ?? place.field) === place.field);
    // "One" and "two" count things; they are not percentages or money.
    const quiet = (x: NumberToken) => x.quiet && (x.unit !== null || !["pct", "usd"].includes(kind) || x.values.some((v) => v === 0 || v === 50));
    const within = typeof place === "object" && "rule" in place ? place.rule : undefined;
    const fits = (x: NumberToken) => {
      if (!free(x)) return false;
      // The 20 of "EMA 20" is no hour of "Sunday night".
      if (kind === "clock" && within && x.unit !== "clock" && !(x.start >= within.start && x.end <= within.end)) return false;
      if (kind === "clock" && near(this.hourOf(x, value), value) && !x.values.some((v) => near(v, value)) && (x.unit === "clock" || within)) return true;
      if (kind === "hours" ? x.hours !== undefined && near(x.hours, value) : x.values.some((v) => near(v, value)) && (quiet(x) || FITS[kind].includes(x.unit) || (kind === "usd" && value >= 1e5))) return true;
      // "over 24 hours" may be given as a length in bars, which `length` turns into bars later.
      return kind === "bars" && x.hours !== undefined && !x.quiet && x.values.some((v) => near(v, value));
    };
    const exact = (x: NumberToken) => (kind === "clock" && !x.values.some((v) => near(v, value)) ? 1 : 0), all = this.tokens.filter(fits).sort((a, b) => exact(a) - exact(b)), inside = within ? all.filter((x) => x.start >= within.start && x.end <= within.end) : [];
    const best = inside.find((x) => !this.used.has(x)) ?? inside[0] ?? all.find((x) => !this.used.has(x) && !x.quiet) ?? all[0];
    if (!best) return null;
    this.used.add(best);
    if (typeof place === "object" && "rule" in place) this.inRules.add(best);
    return best;
  }
  /** The hour this number says: "3" is 15:00 when the model reads it so, and nothing in the words says otherwise. */
  hourOf(x: NumberToken, sent: number | undefined): number { const v = x.values[0]!; return sent !== undefined && !x.values.includes(sent) && near(v + 12, sent) && bareHour(this.t, x) ? sent : v; }
  /** Where the model's quote stands in the text, or null when the user did not write it. */
  quote(words: unknown): { start: number; end: number } | null {
    if (typeof words !== "string") return null;
    const w = read(words.replace(/^["'“”]+|["'“”.]+$/g, "")).folded, start = w.length >= 2 ? this.t.folded.indexOf(w) : -1;
    // "Start half an hour later and run it until 2" when this message is only the second half: the whole message is quoted.
    const all = this.t.folded.replace(/[ .!?]+$/, "");
    if (start < 0 && all.length >= 6 && all.includes(" ") && w.includes(all)) return { start: 0, end: all.length };
    return start < 0 ? null : { start, end: start + w.length };
  }
  /** The part of a sentence around a place, for "in your words". */
  clause(s: { start: number; end: number }): string {
    const { original, folded } = this.t;
    const stops = [", ", "; ", ". ", "\n", " va ", " and ", " then ", " roi "];
    const from = Math.max(0, ...stops.map((x) => { const i = folded.lastIndexOf(x, Math.max(0, s.start - 1)); return i < 0 ? 0 : i + x.length; }));
    const ends = stops.map((x) => folded.indexOf(x, s.end)).filter((i) => i >= 0);
    const text = original.slice(from, ends.length ? Math.min(...ends) : undefined).trim();
    return text.length <= 70 ? text : original.slice(s.start, s.end);
  }
}

// ---- Conditions ----

const opposite = (d: Direction): Direction => (d === "long" ? "short" : d === "short" ? "long" : "both");
/** For these "not above" is the same as "below". "Not up 5%" is not "down 5%", so any other rule asks. */
const TWO_SIDED: readonly BlockName[] = ["rsi_level", "rsi_turn", "price_vs_ma", "ma_order", "macd_side", "candle", "funding"];
const CROSSES: readonly BlockName[] = ["ma_cross", "ma_order"];
/** "EMA 50 crosses below EMA 20" is EMA 20 crossing above EMA 50: true when the user named the longer average first. */
const longerFirst = (c: Condition, words: string): boolean => {
  const at = (x: unknown) => words.search(new RegExp(`(?<!\\d)${String(x)}(?!\\d)`)), fast = at(c.params.fast), slow = at(c.params.slow);
  return CROSSES.includes(c.block) && slow >= 0 && fast > slow;
};
/** The kind of average is the user's word, and the shorter one is always the fast one. */
function settleAverages(c: Condition, words: string): Condition {
  if (!("ma" in c.params)) return c;
  const t = read(words), ema = says(t, ["ema ?\\d*", "exponential"]), sma = says(t, ["sma ?\\d*", "simple"]), { fast, slow } = c.params;
  const params = { ...c.params, ...(ema !== sma ? { ma: ema ? "ema" : "sma" } : {}), ...(CROSSES.includes(c.block) && Number(fast) > Number(slow) ? { fast: slow!, slow: fast! } : {}) };
  return { ...c, params };
}
/** Does the rule read the way the user's words do? "Giảm" must not end up as "the price rose". */
function agrees(c: Condition, side: Direction, words: string): boolean {
  if (side === "both") return true;
  const heard = comparison(words), said = longerFirst(c, words) ? { ...heard, up: heard.down, down: heard.up } : heard;
  const text = comparison(conditionText({ block: c.block, params: c.params }, { timeframe: "1h", direction: side }));
  if (said.turned && !TWO_SIDED.includes(c.block)) return false;
  return said.up === said.down || text.up === text.down || said.up === text.up;
}
/** RSI is settled by the number, the word before it and the side: the model often picks the wrong one of three rules. */
function settleRsi(given: Condition, side: Direction, words: string): Condition | null {
  const said = comparison(words), t = read(words), m = /(?:<|>|duoi|tren|below|under|above|over|xuong|len|ve|to|at|tai|cham|qua|=)\s*(\d{1,2}(?:\.\d+)?)/.exec(t.folded.replace(/rsi ?(?:\(?\d{1,2}\)?)?(?= )/, "rsi"));
  const n = m ? Number(m[1]) : NaN;
  // "RSI 7 is below 25": the number next to the name is its length, the one after the comparison its level.
  const own = m && (/rsi ?\(?(\d{1,2})(?=\)| )/.exec(t.folded) ?? /(\d{1,2})[ -]?(?:periods?|bars?|phien|nen)? ?rsi/.exec(t.folded)), long = own ? Number(own[1]) : given.params.period === n ? 14 : null;
  const c: Condition = long !== null && long >= 2 && long <= 50 ? { ...given, params: { ...given.params, period: long } } : given;
  if (side === "both" || said.up === said.down || !(n >= 5 && n <= 95)) return c;
  const { low: _l, high: _h, mode: _m, ...rest } = c.params, period = typeof rest.period === "number" ? rest.period : 14;
  const make = (block: "rsi_turn" | "rsi_level", low: number, high: number, mode?: string): Condition => ({ ...c, block, params: { period, low, high, ...(mode ? { mode } : {}) } });
  const low = side === "long";
  if (low ? said.down : said.up) return low ? (n <= 50 ? make("rsi_level", n, 100 - n, "extreme") : make("rsi_level", 100 - n, n, "room")) : n >= 50 ? make("rsi_level", 100 - n, n, "extreme") : make("rsi_level", n, 100 - n, "room");
  if (low ? n <= 50 : n >= 50) return low ? make("rsi_turn", n, 100 - n) : make("rsi_turn", 100 - n, n);
  return null; // "buy when RSI is above 70" has no rule
}

/** Words that say something beyond a market, a side and the small ones between them. */
const SMALL = new Set("a an the i want to me my it is of on in at with for and or when if then than buy sell long short go enter open close trade trading strategy make mua ban vao lenh khi neu thi va hoac cho voi toi minh tao muon mot con cai chien luoc".split(" "));
const meaning = (t: Text): number => { const names = marketsOf(t).named; return [...t.folded.matchAll(/[\p{L}\p{N}]+/gu)].filter((m) => !SMALL.has(m[0]) && !names.some((n) => m.index >= n.start && m.index < n.end)).length; };

/** True when a quote says nothing once these words, its numbers, sides and small words are gone. What is left over is a part of the idea. */
const nothingBut = (quoted: string, words: string): boolean => meaning(read(quoted.replace(/\d[\d.,]*/g, " ").replace(new RegExp(`(?<!\\p{L})(?:${words})(?!\\p{L})`, "giu"), " "))) === 0;
const DIRECTIONS = "cross(?:es|ing)?|goes|is|above|below|over|under|up|down|back|it|they|the|price|opposite|reverse|same|other way|cắt|nằm|đi|lên|xuống|trên|dưới|giá|nó|ngược lại|thì|còn|và|and";
const FIELD_WORDS = "stop[ -]?loss|stop|sl|cut|cắt|dừng|lỗ|take[ -]?profits?|profits?|tp|target|chốt|lời|lãi|trailing|trail|leverage|lev|đòn|bẩy|x|max(?:imum)?|at most|up to|no more than|positions?|trades?|at once|a day|per day|cùng|lúc|tối đa|vị thế|một|ngày|mỗi|daily|loss|drawdown|gains?|keep|lock|once|by|percent|pct|usdc|usd|giữ|lại|khoá|khóa|được|thì|của|price|giá|margin|roe|roi|pnl|ký quỹ|of|on|at|the|%";
const VIETNAM = ["giờ (?:việt nam|vn|hà nội|sài gòn|ta)", "vietnam(?:ese)? time", "ict", "(?:gmt|utc) ?\\+ ?7"];
const fromVietnam = (p: Record<string, unknown>) => {
  const from = Number(p.fromHour) - 7, to = Number(p.toHour) - 7, days = p.days as readonly string[];
  return { zone: "utc", fromHour: (from + 24) % 24, toHour: (to + 24) % 24 || 24, ...(from < 0 && days.length < DAYS.length ? { days: DAYS.filter((_, i) => days.includes(DAYS[(i + 1) % 7]!)) } : {}) };
};
/** Every word a time rule can read. A quote with another word in it ("Fridays when it is quiet") has a part that the rule would lose, so the card asks. */
const TIME_READ = ["(?:bỏ|bo)(?= (?:thứ|thu|t[2-7]|chủ nhật|chu nhat|cn|cuối tuần|cuoi tuan)(?!\\p{L}))", ...US_HALVES.first, ...US_HALVES.second, ...US_OPEN, ...US_CLOSE, ...US_SESSION, ...ITS_CLOSE, ...ITS_OPEN, ...VIETNAM, "weekdays?", "weekends?", "cuối tuần", "ngày thường", "(?:ngày )?trong tuần",
  "new york|wall street|us|american?|eastern|e[sd]?t|utc|gmt|time|zone|o'?clock|am|pm|h|m|hours?|hrs?|minutes?|mins?|bars?|candles?|midnight|noon|midday|half|two|three|hai|ba|nửa|rưỡi|days?|night|morning|evening|afternoon|sessions?|market|week|stock|exchange",
  "(?:mỹ|ny|giờ|tiếng|phút|sáng|trưa|chiều|tối|đêm|ngày|buổi|phiên|tuần|sàn|thị trường|chứng khoán|nến|thứ|cây)",
  "runs?|running|go(?:es)?|first|last|final|opening|stops?|stopping|finish|starting|begin(?:ning)?|drop|remove|leave|take|cut|loại|xóa|xoá|change|switch|make|set|instead|now|use|within|once|one|every|each|all|any|always|only|just|right|exactly|around|about|on|at|in|the|a|an|of|during|between|from|to|through|thru|until|till|by|before|after|when|while|if|and|or|but|also|then|not|no|never|don'?t|do|does|doesn'?t|avoid|skip|sit|stay|out|get|got|away|next(?= (?:us|american|new york|ny|market|session|open|close))|outside|inside|except(?: for)?|excluding|without|over|into|is|are|be|it|i|me|my|we|please|new|open(?:s|ed|ing)?|close[sd]?|closing|ends?|over|start(?:s|ing)?|exit|flat|flatten|everything|positions?|trades?|trading|hold(?:ing)?|keep|sell|buy|long|short|enter|entry|entries|trong",
  "đầu|tiên|cuối|cùng|đổi|chuyển|sang|thành|nữa|với|luôn|mỗi|mọi|hàng|hằng|các|những|cả|chỉ|đúng|khoảng|vào|lúc|khi|ở|từ|đến|tới|trước|sau|qua|giữa ?khung|khung|là|thì|và|hoặc|hay|nhưng|không|đừng|tránh|né|bỏ qua|ngoài|ngoại trừ|trừ|nghỉ|mở|đóng|cửa|thoát|hết|bán|mua|lệnh|vị thế|giao dịch|đánh|trade|giữ|kết thúc|bắt đầu|thôi|nhé|nha|mới|vừa|xong|ra|trong|cho|tao|tôi|mình|được",
].join("|"), TIME_READ_BARE = TIME_READ.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gu, "d");
/** Ideas with a place of their own on the card: "DCA into BTC every Monday" quoted for its Monday. */
const OTHER_TERMS = [...IDEAS.filter((i) => i.id !== "hours"), ...UNSUPPORTED].flatMap((x) => x.terms);
/** True when code has read every word of a time quote. */
function readsAll(words: string): boolean {
  let rest = words;
  for (const x of [...namedDays(words)].reverse()) rest = rest.slice(0, x.start) + " ".repeat(x.end - x.start) + rest.slice(x.end);
  // "Bỏ thứ sáu": the day is gone by now, and with it what "bỏ" was about.
  rest = rest.replace(/(?<!\p{L})(?:bỏ|bo)(?= {3,}| *$)/giu, (x) => " ".repeat(x.length));
  const t = read(rest), others = find(t, OTHER_TERMS);
  rest = t.original;
  for (const x of others) rest = rest.slice(0, x.start) + " ".repeat(x.end - x.start) + rest.slice(x.end);
  const also = others.length ? `|${DIRECTIONS}` : "";
  return nothingBut(rest, TIME_READ + also) || (t.bare && nothingBut(rest, TIME_READ_BARE + also));
}
/** `ends`: a closing rule is about the end of this, not about it being true. `left`: a part of the quote that this rule does not cover. */
type Made = { condition: Condition; words: string | null; assumed: string[]; ends?: boolean; left?: string; problem?: Problem };
/** `ways`: answers of its own, as settings of the rule. */
type Problem = Question & { ways?: { id: string; label: string; set: Record<string, unknown> }[] };
/** What "same rules", "keep them as they are" and "flip them" are made of, with the change of side around them. */
const SAME_WORDS = "keep(?:ing)?|leave|leaving|stay|same|them|those|they|these|all|as|are|is|be|was|were|written|before|unchanged|original|word|exact(?:ly)?|just|please|yes|yeah|ok|okay|turn(?:ed)?|flip|mirror|reverse|invert|opposite|around|round|over|other|way|too|don'?t|do|not|no|without|touch(?:ing)?|chang(?:e|ing)|switch|now|let|let'?s|but|card|side|direction|rules?|conditions?|set ?ups?|signals?|entry|entries|criteria|logic|triggers?|everything|anything|thing|else|rest|instead"
  + "|giữ|nguyên|y|chang|như|cũ|để|không|đừng|khỏi|đổi|sửa|đụng|chuyển|sang|thành|nhưng|vẫn|cùng|đảo|ngược|lại|lật|quay|hết|các|mấy|bộ|những|luật|điều kiện|quy tắc|tín hiệu|mọi thứ|khác|còn|cả|đi|nhé|nha|luôn|thôi|theo|đó|vậy|thế|nó|chúng|viết|chữ|đúng|ừ|bán khống", SAME_WORDS_BARE = SAME_WORDS.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gu, "d");
const onlySame = (words: string): boolean => !/\d/.test(words) && (nothingBut(words, SAME_WORDS) || (read(words).bare && nothingBut(words, SAME_WORDS_BARE)));
/** The question with its answers, once the place of the rule on the card is known. */
function asked({ ways, ...q }: Problem, path: string, made: Pick<Made, "condition">, d: Draft): Question {
  const edits = (set: Record<string, unknown>): Edit[] => {
    const params = { ...made.condition.params, ...set } as Params, wide = (Number(params.toHour) - Number(params.fromHour) + 24) % 24 || 24;
    return [...Object.entries(params).map(([k, value]): Edit => ({ set: "at", path: `${path}.params.${k}`, value })), ...(wide < 4 && d.origin.timeframe?.source === "default" ? [{ set: "timeframe", value: "15m" } as const] : [])];
  };
  return { ...q, options: [...(ways?.map((w) => ({ id: w.id, label: w.label, edits: [...edits(w.set), ...(w.id === "vietnam" ? [{ accept: path, assumed: "Vietnam time is UTC+7" } as const] : [])] })) ?? [{ id: "keep", label: `Keep this ${path.startsWith("exit") ? "signal" : "rule"}`, edits: [] }]), { id: "drop", label: "Remove it", edits: [{ drop: path }] }] };
}
const GOES = ["remove", "drop", "delete", "off", "get rid of", "take out", "cancel", "bỏ", "xóa", "xoá", "tắt", "gỡ", "hủy", "huỷ"];
/** Words that only say "always". */
const ALWAYS = "24 ?/ ?7|24 ?/ ?24|24h|all day|all the time|any ?time|always|around the clock|round the clock|every|each|day|daily|hour|cả|suốt|ngày|đêm|mọi|mỗi|hàng|lúc|giờ|luôn";
const always = (words: string) => nothingBut(words, ALWAYS) && says(read(words), ["24 ?/ ?7", "24 ?/ ?24", "24h", "all", "any ?time", "always", "around the clock", "round the clock", "every", "each", "daily", "cả", "suốt", "mọi", "mỗi", "hàng", "luôn"]);
/** Right before a time, or in its own words: the hours in which it does not trade. */
const AVOID = "nothing|(?:drop|remove|leave out|take out|cut out|xóa|xoá|loại)(?= (?:(?:the|on|any|các|ngày) )*(?:(?:mon|tues|wednes|thurs|fri|satur|sun)days?|weekends?|thứ|t[2-7]|chủ nhật|cn|cuối tuần)(?!\\p{L}))|(?:bỏ|bo)(?= (?:\\d|(?:một|hai|ba|nửa|mot|nua) (?:tiếng|giờ|phút|tieng|gio|phut)|(?:tiếng|giờ|tieng|gio) (?:đầu|cuối|dau|cuoi)|(?:thứ|thu|t[2-7]|chủ nhật|chu nhat|cn|cuối tuần|cuoi tuan)(?!\\p{L})))|not|no|never|don'?t|do not|avoid|skip|sit out|stay (?:out|away)(?: of| from)?|bỏ qua|bo qua|né|except(?: for)?|outside(?: of)?|without|không|đừng(?! \\d)|tránh|ngoài|ngoại trừ|trừ|nghỉ|khong|dung(?! (?:\\d|luc|gio|vao (?:luc|\\d)))|tranh|ngoai|tru|nghi";
const AVOIDS = new RegExp(`(?<!\\p{L})(?:${AVOID})(?: (?:trades?|trading|open|opening|enter|buy|buying|sell|in|during|at|on|any|the|mua|bán|vào|lệnh|giao dịch|trong|lúc|khi))* ?$`, "iu");
/** What "skip the first 30 minutes" and "only the last hour of the US session" are made of. Another city or a condition is not in it. */
const PIECE = `first|1st|last|final|opening|closing|one|two|three|half|an?|the|hours?|hrs?|h|minutes?|mins?|m|only|just|trades?|trading|open|enter|entries|buy|sell|in|into|at|on|every|each|during|of|for|to|and|also|either|too|as well|then|but|nhưng|nữa|please|it|anything|any|new|positions?|session|day|market|us|american|new york|ny|nyse|wall street|before|after|until|till|close|đầu|tiên|cuối|cùng|một|hai|ba|nửa|tiếng|giờ|phút|chỉ|đánh|giao dịch|vào|lệnh|mở|cửa|đóng|mua|bán|trong|của|phiên|sàn|thị trường|chứng khoán|mỹ|thôi|đi|nhé|nha|luôn|và|trước|sau|đến|tới|khi|mỗi|các|bỏ|${AVOID}`, PIECE_BARE = PIECE.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gu, "d");
/** "After the first hour" leaves that hour out, "until the last hour" the last one. */
const LATER_IN = /(?<!\p{L})(?:(?:after|sau)(?: khi)?(?: the)? (?:(?:first|opening)|(?:\S+ ){1,2}(?:đầu|dau))|(?:until|till|before|đến|tới|trước|den|toi|truoc)(?: the)? (?:(?:last|final)|(?:\S+ ){1,2}(?:cuối|cuoi)))(?!\p{L})/iu;
/**
 * The hours of a time window as the user's own quote has them. The model puts "at 21:00" in either field, in both or in one of its own, so
 * its hours only count when the quote has none, or when both are hours the user wrote ("from 9:00" quoted from "from 9:00 to 11:00").
 */
function timesIn(given: Fields, r: Reader, place: { start: number; end: number } | null, starts?: number): Fields {
  const clocks = r.tokens.filter((x) => x.unit === "clock" && !x.quiet), wrote = (h: number | undefined) => h !== undefined && clocks.some((x) => x.values.includes(h));
  const own = place ? clocks.filter((x) => x.start >= place.start && x.end <= place.end) : [], from = numberIn(given.fromHour), to = numberIn(given.toHour);
  // "10h to 3h" with 15 from the model: 3 at night would be the next day, so the afternoon is meant. Two hours that both move are asked about.
  const [a, second] = own.map((x) => x.values[0]!), b = second !== undefined && a! >= second ? r.hourOf(own[1]!, to) : second;
  if (a !== undefined && b !== undefined && b !== second) return { ...given, fromHour: a, toHour: b };
  if (a === undefined || (from !== to && wrote(from) && wrote(to))) return to === 0 && a !== undefined ? { ...given, toHour: 24 } : given;
  if (b !== undefined) return { ...given, fromHour: a, toHour: b === 0 ? 24 : b };
  const { fromHour: _f, toHour: _t, ...rest } = given, t = read(r.t.original.slice(place!.start, place!.end));
  if (says(t, ["after", "from", "since", "(?:start|begin)(?:s|ning|ing)? (?:at|from)", "sau", "từ", "bắt đầu"])) return { ...rest, fromHour: a };
  if (says(t, ["until", "till", "before", "(?:end|finish|stop)(?:s|ing)? (?:at|by)", "đến", "tới", "trước", "kết thúc"])) return a === 0 ? { ...rest, fromHour: 0, toHour: 24 } : { ...rest, toHour: (from ?? starts ?? 0) >= a ? r.hourOf(own[0]!, to) : a };
  return { ...rest, fromHour: a, toHour: a };
}
const JOINS = /(?<!\p{L})(?:to|till|until|through|thru|and|đến|tới|den|toi)(?!\p{L})|[-–]/giu, FROM = /(?<!\p{L})(?:from|between|từ|tu)(?!\p{L}) *(.*)$/iu;
type Mark = { start: number; end: number; at: number | null };
/**
 * "From 10am until the close", "two hours after the open to noon": the two ends of a window when one of them is the open or the close, each with the
 * length before or after it. "odd": there are two ends and code cannot place one of them, so the card asks. Null: no such window.
 */
function twoEnds(text: string, clocks: readonly Mark[], moments: readonly Mark[], lengths: readonly { start: number; end: number; hours: number }[]): { from: number; to: number } | "odd" | null {
  const marks = [...clocks, ...moments], place = (side: string, from: number, end: number, first: boolean): number | null => {
    const at = (x: { end: number }) => x.end > from && x.end <= end, clock = clocks.filter(at), moment = moments.filter(at), long = lengths.filter((x) => at(x) && !clock.some((c) => c.start < x.end && c.end > x.start));
    const t = read(side), before = says(t, ["before", "prior to", "ahead of", "trước", "truoc"]), after = says(t, ["after", "past", "into", "sau"]), loose = says(t, ["shortly", "just", "right", "around", "about", "near", "soon", "bit", "gần", "ngay", "khoảng", "chút"]);
    if (clock.length === 1 && !moment.length && !long.length && !before && !loose) return clock[0]!.at;
    if (clock.length || new Set(moment.map((x) => x.at)).size !== 1 || moment[0]!.at === null || long.length > 1 || (before && after) || loose) return null;
    return long.length ? (before === after ? null : moment[0]!.at + (after ? 1 : -1) * long[0]!.hours) : before || (after && !first) ? null : moment[0]!.at;
  };
  let odd = false;
  for (const m of text.matchAll(JOINS)) {
    const at = m.index, left = marks.filter((x) => x.end <= at), right = marks.filter((x) => x.end > at), before = text.slice(0, at), after = text.slice(at + m[0].length), lead = FROM.exec(before)?.[1];
    if (/^(?:and)$/i.test(m[0]) && !/between/i.test(before)) continue;
    if (left.length && right.length) {
      if (!moments.some((x) => left.includes(x) || right.includes(x))) return null;
      const from = place(before, 0, at, true), to = place(after, at, text.length, false);
      if (from === null || to === null || from >= to) { odd = true; continue; }
      return { from, to };
    }
    // "From the morning to 4 pm": one end is an hour, the other says something that has none.
    if (marks.length && lead !== undefined && !daysIn(read(before)).length && !daysIn(read(after)).length && (left.length ? after.trim() : lead.trim())) odd = true;
  }
  return odd ? "odd" : null;
}
/** "Any day is fine", "ngày nào cũng được": the days come off a rule. */
const EVERY_DAY = ["any ?day", "every ?day", "all (?:the )?days", "each day", "(?:7|seven) days(?: a week)?", "all week", "ngày nào cũng", "mọi ngày", "mỗi ngày", "tất cả (?:các )?ngày", "cả tuần", "ngay nao cung", "moi ngay", "ca tuan"];
const everyDay = (s: string): boolean => !/[0-689]/.test(s) && says(read(s), EVERY_DAY)
  && nothingBut(s, "any ?day|every ?day|all|the|days?|each|seven|week|weeks|a|is|are|fine|ok|okay|good|actually|then|so|now|just|please|trade|trading|it|can|on|make|let|again|back|to|run|yes|no|ngày|nào|cũng|được|mọi|mỗi|tất cả|các|cả|tuần|trong|thì|nhé|nha|đi|thôi|trade|đánh|lại|hết|luôn|cho|chạy|ngay|nao|cung|duoc|moi|ca|tuan|di|thoi|danh|lai|het|luon");
/** "Any time is fine", "bỏ khung giờ đi": the hours come off a rule. */
const ANY_TIME = ["any ?time", "all day(?: long)?", "around the clock", "round the clock", "24 ?/ ?7", "whenever", "all hours", "no (?:time|hours?) (?:limit|filter|window)s?", "(?:drop|remove|lose|forget|without) (?:the )?(?:hours?|time(?: (?:window|filter|limit))?|session)(?: (?:filter|rule|limit))?", "cả ngày", "suốt ngày", "lúc nào cũng", "giờ nào cũng", "bỏ (?:cái |phần |luôn )?(?:khung giờ|khung thời gian|giới hạn (?:khung )?giờ|giới hạn thời gian|giờ giấc|điều kiện giờ)", "ca ngay", "luc nao cung", "bo (?:cai |phan |luon )?khung gio"];
const anyTime = (s: string): boolean => says(read(s), ANY_TIME)
  && nothingBut(s, `${ANY_TIME.join("|")}|is|are|fine|ok|okay|good|actually|then|so|now|just|please|trade|trading|it|can|on|make|let|again|back|to|run|yes|no|cũng|được|thì|nhé|nha|đi|thôi|đánh|chạy|cho|lại|luôn|hết|cung|duoc|di|thoi|danh|luon`);
const freeParts = (s: string): string[] => s.split(/[,;.]| (?:and|but|và|nhưng) /iu);
/** "Trail the stop 4%": the stop itself starts to move, so the fixed one is not kept beside it. */
const STOP_TRAILS = ["trail(?:s|ing)? (?:the|my|your|that|this) (?:fixed )?stop(?:[ -]?loss)?", "stop(?:[ -]?loss)? (?:(?:to|should|that|will|must) )?trails?", "(?:cắt|dừng) lỗ (?:chạy|bám|đi|trượt|theo)",
  "stop(?:[ -]?loss)? (?:to|into|with|for|by) (?:an? )?(?:[\\d.,]+ ?% ?)?trailing", "make (?:it|that|this) (?:an? )?(?:[\\d.,]+ ?% ?)?trailing", "(?:cố định|cắt lỗ|dừng lỗ|stop|đổi|chuyển) (?:thành|sang|bằng|qua) (?:cắt lỗ |dừng lỗ |stop )?(?:trượt|động|trailing|bám)"];
/** "Nothing outside US hours", "no trades except during US hours": two words that turn a time down leave only that time. Not with a time before the second one: "no trades on weekends except Sunday". */
function onlyInside(s: string): boolean {
  const m = /(?<!\p{L})(?:no|not|nothing|never|don'?t|không|đừng|khong)(?!\p{L})([^,;]{0,40}?)(?<!\p{L})(?:outside|except|unless|ngoài|ngoại trừ|trừ|ngoai|tru)(?!\p{L})/iu.exec(s), between = m ? read(m[1]!) : null;
  return between !== null && !daysIn(between).length && !/\d/.test(between.original) && !says(between, [...US_OPEN, ...US_CLOSE, ...US_SESSION, ...PART_OF_DAY]);
}
type RuleCard = Parameters<typeof makeRule>[2];
/** A card whose hours were said in Vietnam time stays in it: "đổi sang thứ ba" and "4h đến 7h sáng" are read on that clock, days included, and written in UTC again. */
function makeCondition(raw: Fields, r: Reader, card: RuleCard & { flip?: boolean }, was?: Condition, vietnam = false): Made | null {
  // The rules of this card kept their words when it changed sides: this one is read the way they are.
  if (card.flip) { const made = makeCondition(raw, r, { ...card, flip: false, side: opposite(card.side) }, was, vietnam); return made && { ...made, condition: turned(made.condition) }; }
  if (!vietnam || raw.block !== "session" || was?.block !== "session" || was.params.zone !== "utc") return makeRule(raw, r, card, was);
  const from = Number(was.params.fromHour) + 7, own = was.params.days as readonly string[], days = from >= 24 ? DAYS.filter((_, i) => own.includes(DAYS[(i + 6) % 7]!)) : own;
  // Hours of another place now: the days stay the ones the user named.
  if (says(r.t, ["utc", "gmt", "new york", "wall street", "e[sd]t", ...US_OPEN, ...US_CLOSE, ...US_SESSION, "(?:phiên|giờ|sàn|thị trường) mỹ"])) return makeRule(raw, r, card, { ...was, params: { ...was.params, days } });
  const made = makeRule(raw, r, { ...card, local: true }, { ...was, params: { ...was.params, fromHour: from % 24, toHour: (Number(was.params.toHour) + 7) % 24 || 24, days } });
  if (!made) return null;
  const local = made.condition.params, whole = local.fromHour === 0 && local.toHour === 24, back = (p: Record<string, unknown>) => (whole ? {} : fromVietnam({ ...local, ...p })), condition = { ...made.condition, params: { ...local, ...back({}) } as Params };
  const reads = conditionText(condition, { timeframe: card.timeframe, direction: card.side });
  return { ...made, condition, assumed: [...made.assumed, ...(whole ? [] : ["Vietnam time is UTC+7"])], ...(made.problem ? { problem: { ...made.problem, text: made.problem.text.replace(/(?<=Here this rule reads: ).*(?=\. Keep it\?$)/, () => reads), ...(made.problem.ways ? { ways: made.problem.ways.map((w) => ("zone" in w.set || made.problem!.id === "hours" ? w : { ...w, set: back(w.set) })) } : {}) } } : {}) };
}
/** On a rule that code read from the user's words itself. No answer of a model can carry it. */
const READ = Symbol("read by code");
type Read = { groups: Groups; count: number; hours: number | null; steady: boolean; /** The model has them the other way round, and the words leave room for it. */ unsure: boolean };
/**
 * "The 5 strongest over 14 days" as a rule. Where the words name the groups, code has read all of it. Else the model points at
 * words that change a ranking which is there ("7 ngày", "ngược lại đi"), and only numbers of the user count.
 */
function makeRanking(raw: Fields, r: Reader, place: { start: number; end: number } | null, side: Direction, was?: Condition): Made {
  const own = (raw as { [READ]?: Read })[READ], given: Fields = isFields(raw.params) ? raw.params : {}, words = place ? r.t.original.slice(place.start, place.end) : null, w = words === null ? null : read(words);
  const old = was?.block === "top_bottom" ? was.params : null, def = BLOCKS.top_bottom.params, assumed: string[] = [], rule = { rule: place ?? undefined };
  const count = own ? own.count : numberIn(given.count), n = own ? own.count : count !== undefined && r.ground(count, "count", rule) ? count : null;
  const hours = numberIn(given.hours), back = own ? own.hours : (hours !== undefined && r.ground(hours, "hours", rule) ? hours : null) ?? (w && backOf(w)?.hours) ?? null;
  if (n === null && !old) assumed.push(`the first ${def.count.def}`);
  if (back === null && !old) assumed.push(span(Number(def.hours.def)));
  // Which end the words mean, where the groups were not read: "bị giảm rất mạnh nhất" is the weak one.
  const said = !own && !old && w !== null ? comparison(w.original) : null, falls = said !== null && says(w!, ["giảm", "fell", "falling", "dropped", "lost", "down"]), end: "strong" | "weak" | null = said === null ? null : falls || (said.down && !said.up) ? "weak" : said.up && !said.down ? "strong" : null;
  const turned = !own && old !== null && (given.mode === "with" || given.mode === "against") && given.mode !== old.mode, g = own?.groups;
  const both = g ? g.strong !== null && g.weak !== null : false, against = both ? g!.against : g && side !== "both" ? (g.strong !== null) !== (side === "long") : null;
  const params = { count: n ?? old?.count ?? def.count.def, hours: back ?? old?.hours ?? def.hours.def, measure: (own ? own.steady : w !== null && steadyIn(w)) ? "steady" : old?.measure ?? "move", mode: against !== null ? (against ? "against" : "with") : turned ? String(given.mode) : old?.mode ?? (end !== null && side !== "both" ? ((end === "strong") === (side === "long") ? "with" : "against") : given.mode === "against" ? "against" : "with") };
  const condition: Condition = { block: "top_bottom", params }, heard = own !== undefined || words === null || (old !== null && !turned);
  return { condition, words, assumed, ...(heard && !own?.unsure ? {} : { problem: { id: "reads:top_bottom", text: `You wrote "${words}". Here this rule reads: ${conditionText(condition, { timeframe: "4h", direction: side })}. Keep it?`, options: [] } }) };
}
const RANKINGS: readonly unknown[] = ["leader", "vs_basket", "top_bottom"];
type Place = { start: number; end: number };
const over = (a: Place, b: Place) => a.start < b.end && a.end > b.start;
const VOLUME = ["volume", "vol", "khối lượng", "liquid(?:ity)?", "thanh khoản", "open interest", "oi", "funding", "giao dịch nhiều", "most traded", "largest", "biggest", "lớn nhất"];
/**
 * The model has several ways to say "long the 5 strongest, short the 5 weakest": two rules, a scan, a part it calls
 * unsupported. Here it is one rule, with the words of the user, before anything else is read. What is said about closing is
 * taken out as well: `draftFrom` puts it on the card once the rules to open are there.
 */
function withBasket(args: Fields, b: Basket, r: Reader, rhythm: Rhythm | null, base?: Draft): Fields {
  const { t } = r, g = b.open, others = [b.leave, b.reach, b.drop, b.doubt].filter((x) => x !== null), about: Place[] = [...(g ? [g] : []), ...others, ...(rhythm?.spans ?? [])];
  const taken = (words: unknown, by: readonly Place[] = about) => { const at = r.quote(words); return at !== null && by.some((x) => over(at, x)); }, all = items(args.conditions), sent = all.filter((x) => RANKINGS.includes(x.block));
  const rest: Fields = {
    ...args, exitWhen: items(args.exitWhen).filter((x) => !(RANKINGS.includes(x.block) && (b.leave || b.reach || b.doubt || (rhythm?.again && taken(x.words, rhythm.spans)))) && !(x.block === "session" && taken(x.words, rhythm?.spans ?? []))),
    unsupported: (Array.isArray(args.unsupported) ? args.unsupported : []).filter((x: unknown) => !taken(isFields(x) ? x.words : x)),
  };
  if (!g) return { ...rest, conditions: all.filter((x) => !(RANKINGS.includes(x.block) && taken(x.words, others)) && !(x.block === "session" && taken(x.words, rhythm?.spans ?? []))) };
  const count = g.strong ?? g.weak!, given = sent.map((x) => (isFields(x.params) ? numberIn(x.params.hours) : undefined)).find((x) => x !== undefined), mode = sent.map((x) => (isFields(x.params) ? x.params.mode : undefined)).find((x) => x === "with" || x === "against");
  // How far back: a length right beside the groups. One that stands elsewhere only when the model says so and has given it no other place.
  const placed = ["cooldownHours", "maxHoldHours", "closeIfNotInProfitHours", "pauseHours"].map((k) => numberIn(args[k])), lengths = r.tokens.filter((x) => x.hours !== undefined && x.hours > 0 && x.unit !== "clock" && !r.used.has(x) && !r.claimed.has(x));
  // One length in the text that the model gave another place, "for 3 days" as the time to hold: whose is it?
  const elsewhere = (x: NumberToken) => placed.includes(x.hours) && r.tokens.filter((y) => y.hours === x.hours).length === 1 && !looksBack(t, g, x);
  // "3 ngày thì bán" is the time to hold when the model says so. Without that "bán" may as well be what is done with the group.
  const held = (x: { start: number; end: number }, hours: number) => placed.includes(hours) && thenCloses(t, x), both = g.strong !== null && g.weak !== null;
  const beside = lengths.filter((x) => isBack(t, g, x) && !held(x, x.hours!)), back = beside.find((x) => x.hours === given) ?? beside[0] ?? lengths.find((x) => !x.quiet && x.hours === given && !placed.includes(x.hours) && !/^ ?-?(?:high|low|ema|sma|ma|average|moving|dinh|day|trung binh)/u.test(t.folded.slice(x.end)) && !/(?:hold|cooldown|wait|after|giu|cho|sau|nghi)[^,.;]*$/u.test(t.folded.slice(0, x.start)));
  // "Of the past week" has no number: the words go along.
  const said = back ? null : backOf(t), near = said && !held(said, said.hours) && (said.end <= g.start ? g.start - said.end : said.start - g.end) <= 40 && ![...others, ...(rhythm?.spans ?? [])].some((x) => over(said, x)) ? said : null;
  const ends = back && Math.max(g.start - back.end, back.start - g.end) <= 40 ? back : near, start = Math.min(g.start, ends?.start ?? g.start), end = Math.max(g.end, ends?.end ?? g.end);
  if (back) { r.used.add(back); r.inRules.add(back); }
  const old = base ? base.entry.flat().filter((c) => c.on).findIndex((c) => RANKINGS.includes(c.condition.block)) : -1, setup = sent.map((x) => numberIn(x.setup)).find((x) => x !== undefined);
  const mine: Read = { groups: g, count, hours: back?.hours ?? near?.hours ?? null, steady: steadyIn(t), unsure: (g.strong !== null && g.weak !== null && !g.sure && mode !== undefined && (mode === "against") !== g.against) || (back !== undefined && (elsewhere(back) || (!both && args.direction !== "short" && thenCloses(t, back)))) };
  const rule = { block: "top_bottom", words: t.original.slice(start, end), ...(setup === undefined ? {} : { setup }), ...(old >= 0 ? { replaces: old + 1 } : {}), [READ]: mine };
  // "5 of the top 20 by volume" keeps its scan; the scan that only says "the 5 that rose the most" is this rule.
  const top = isFields(args.scan) ? numberIn(args.scan.top) : undefined, scan = isFields(args.scan) && (says(t, VOLUME) || (args.scan.rankBy !== "change" && top !== undefined && top !== count && top < COINS.length)) ? args.scan : undefined;
  return { ...rest, scan, conditions: [rule, ...all.filter((x) => !RANKINGS.includes(x.block) && !((x.block === "price_move" || x.block === "session") && taken(x.words)))] };
}
/** Coins of a kind that no list here knows: which ones is asked. */
const SOME_KIND = /(?<!\p{L})(?:meme ?(?:coins?|tokens?)?|layer ?[12]|l[12]|defi|ai|gaming|nft|privacy|rwa|(?:small|mid|large|low|high)[- ]?caps?|new(?:ly)?(?= (?:listed|coins?|tokens?))|von hoa|moi list)(?!\p{L})/u;

function makeRule(raw: Fields, r: Reader, card: { local?: true; timeframe: Timeframe; side: Direction; markets: readonly unknown[]; trades: readonly MarketSymbol[]; exit?: true; elsewhere: (list: readonly string[]) => boolean; taken: (at: { start: number; end: number }) => boolean }, was?: Condition): Made | null {
  if (!isBlock(raw.block)) return null;
  const block = raw.block, def = blockDef(block), fields: Fields = isFields(raw.params) ? { ...raw.params } : {};
  let place = r.quote(raw.words);
  if (block === "top_bottom") return makeRanking(raw, r, place, card.side, was);
  // "Weekdays except holidays": the days are the rule, the rest is named as missing. Its hours are not hours to trade in.
  const quotedTime = block === "session" && place ? r.t.original.slice(place.start, place.end) : "", twoWindows = quotedTime ? secondWindow(quotedTime) : null, cut = quotedTime ? twoWindows ?? leftOver(quotedTime) : null;
  if (cut && !cut.sure) return null;
  if (cut) {
    place = { start: place!.start, end: place!.start + cut.main.length };
    if (twoWindows || !r.tokens.some((x) => x.unit === "clock" && x.start >= place!.start && x.end <= place!.end)) { delete fields.fromHour; delete fields.toHour; }
  }
  // "From 10am New York time" quoted without "until the close" behind it: the other end belongs to the window.
  if (block === "session" && place && !card.exit && !cut) {
    const more = /^ ?(?:to|until|till|through|đến|tới|den|toi) (?:(?!(?:when|if|and|but|then|khi|nếu|và|nhưng|neu|va)(?!\p{L}))[^\s,;.]+ ?){1,6}/iu.exec(r.t.original.slice(place.end)), tail = more ? read(more[0]) : null;
    if (tail && /(?<!\p{L})(?:from|từ|tu|start(?:s|ing)?|bắt đầu)(?!\p{L})/iu.test(quotedTime) && !/(?<!\p{L})(?:to|until|till|đến|tới)(?!\p{L})/iu.test(quotedTime) && (says(tail, [...US_CLOSE, ...ITS_CLOSE]) || r.tokens.some((x) => x.unit === "clock" && x.start >= place!.end && x.end <= place!.end + more![0].length))) place = { start: place.start, end: place.end + more![0].trimEnd().length };
  }
  const given = block === "session" ? timesIn(fields, r, place, was?.block === "session" ? Number(was.params.fromHour) : undefined) : fields;
  // The quote must name the rule. When the model quoted badly but the user did name it, the user's own words are used.
  const inQuote = place ? read(r.t.original.slice(place.start, place.end)) : null;
  // Words of the user's that the lists do not know: the rule stays, and the card asks whether it was read right.
  let strange = false;
  const terms = blockTerms(block), moves = block === "price_move" && inQuote !== null && (comparison(inQuote.original).up || comparison(inQuote.original).down) && /\d/.test(inQuote.folded);
  if (!inQuote || !(says(inQuote, terms) || moves || (block === "session" && namedDays(inQuote.original).length))) {
    const anywhere = find(r.t, terms), named = anywhere.find((x) => !card.taken(x)), heard = inQuote ? comparison(inQuote.original) : null;
    const foreign = inQuote !== null && IDEAS.some((i) => i.blocks.length > 0 && !i.blocks.includes(block) && !WIDE.has(i.id) && says(inQuote, i.terms));
    const number = place !== null && r.tokens.some((x) => !x.quiet && x.start >= place!.start && x.end <= place!.end && !r.claimed.has(x) && !denied(r.t, x));
    // "RSI under 25, sell over 60": the second half names no RSI and still says which way and how far.
    if (place && !foreign && (anywhere.length || was) && (number || heard!.up || heard!.down)) { /* the quote stands */ }
    else if (place && !foreign && !named && (number || meaning(inQuote!) >= 2)) strange = true;
    else {
    const c = named && r.clause(named), i = c ? r.t.original.indexOf(c) : -1;
    place = named ? { start: i >= 0 ? i : named.start, end: i >= 0 ? i + c!.length : named.end } : null;
    }
  }
  const words = place ? r.t.original.slice(place.start, place.end) : null;
  const params: Record<string, number | string | readonly string[]> = {}, assumed: string[] = [], mine = new Set<string>();
  let clocked = false;
  const beside = words !== null && block === "session" ? besideDay(r.t.original.slice(Math.max(0, place!.start - 24), place!.start), words) : null;
  let timeframe = typeof raw.timeframe === "string" && raw.timeframe in TIMEFRAMES ? (raw.timeframe as Timeframe) : undefined;
  if (timeframe && !timeframesOf(r.t, [...r.tokens]).some((x) => x.value === timeframe) && !r.tokens.some((x) => timeframe === "1d" && x.unit === "days")) timeframe = undefined;
  // "The 4h RSI": the number is the candles of this rule.
  if (timeframe && place) for (const x of timeframesOf(r.t, [...r.tokens])) if (x.value === timeframe && x.token && x.token.start >= place.start && x.token.end <= place.end) { r.used.add(x.token); r.inRules.add(x.token); }
  for (const [key, d] of Object.entries(def.params)) {
    const old = was?.block === block ? was.params[key] : undefined;
    if (d.type === "option") { params[key] = typeof given[key] === "string" && d.options.includes(given[key]) ? given[key] : (old ?? d.def); continue; }
    if (d.type === "days") {
      const raw = given[key], listed: readonly unknown[] = Array.isArray(raw) ? raw : typeof raw === "string" ? daysIn(read(raw)) : [];
      const named = DAYS.filter((x) => listed.includes(x)), all = daysIn(r.t);
      // "8 to 11 UTC" with Monday to Friday from the model: days that are in no word of the user's do not reach the card.
      const model = words && !daysIn(read(words)).length && !named.every((x) => all.includes(x)) && readsAll(words) ? [] : named, told = words ? daysIn(read(words)) : [];
      // The days the user names count. The model's do for a longer range ("Friday evening to Sunday"), or when the quote names none.
      const longer = words !== null && says(read(words), ["to", "through", "until", "till", "đến", "tới"]) && model.length > told.length && told.every((x) => model.includes(x));
      // Closing before a day is when that day starts, which is the day itself.
      const near = beside && !(card.exit && beside.length < 6 && !beside.includes(told[0]!) && says(read((r.t.original.slice(Math.max(0, place!.start - 24), place!.start) + words)), ["before", "prior to", "trước"])) ? beside : null;
      if (near) { if (near.length !== model.length || !near.every((x) => model.includes(x)) || r.tokens.some((x) => x.unit === "clock" && x.start >= place!.start && x.end <= place!.end)) strange = true; params[key] = near.length ? DAYS.filter((x) => near.includes(x)) : told; continue; }
      // "Bỏ thứ hai, chỉ thứ sáu": of the days named, the model keeps those that the words do not take out.
      const fewer = model.length > 0 && model.length < told.length && model.every((x) => told.includes(x)) && says(read(words!), ["only", "just", "chỉ"]) && new RegExp(`(?<!\\p{L})(?:${AVOID}|bỏ|bo)(?!\\p{L})`, "iu").test(words!);
      const days = told.length && !longer && !fewer ? told : model;
      // The model names days that the code does not find in the quote: the card asks.
      if (told.length && !longer && model.length < DAYS.length && model.length > told.length && told.every((x) => model.includes(x)) && !exceptIn(read(words!))) strange = true;
      params[key] = days.length && words ? days : (old ?? d.def);
      continue;
    }
    const kind = kindOf(key);
    // "Breaks the 20 day high" with no length from the model: the one length in the quote is meant.
    const lengths = given[key] === undefined && kind === "bars" && place && Object.entries(def.params).filter(([k, x]) => x.type !== "option" && x.type !== "days" && kindOf(k) === "bars").length === 1 ? r.tokens.filter((x) => !x.quiet && (x.unit === "days" || x.unit === "bars") && x.start >= place!.start && x.end <= place!.end) : [];
    const value = numberIn(given[key]) ?? (lengths.length === 1 ? lengths[0]!.values[0] : undefined), token = value === undefined ? null : r.ground(value, kind, { rule: place ?? undefined });
    if (token) mine.add(key);
    if (token && !token.quiet && kind === "clock" && (token.unit === "clock" || (place && token.start >= place.start && token.end <= place.end))) clocked = true;
    if (value === undefined || !token) {
      params[key] = old ?? d.def;
      if (old === undefined && !["low", "high", "max", "minMovePct", "minLeadPct", "fromHour", "toHour"].includes(key)) assumed.push(`${key.replace(/Pct$/, "").replace("annual", "yearly rate").replace("avgHours", "average hours")} ${d.def}`);
      continue;
    }
    if (kind === "bars" && token.hours !== undefined && token.unit !== "bars") {
      // "20 day high" is 20 daily bars whatever the card's candles are; "24 hour high" is as many of the card's bars.
      const own = timeframe ?? card.timeframe;
      if (token.unit === "days") { params[key] = Math.round(token.hours / 24); if (card.timeframe !== "1d") timeframe = "1d"; } else params[key] = Math.max(1, Math.round(token.hours / HOURS(own)));
    } else params[key] = value;
  }
  // "Funding is negative" names no rate, so the lowest one the rule takes is meant.
  if (block === "funding" && words && assumed.some((a) => a.startsWith("yearly rate")) && says(read(words), ["negative", "positive", "âm", "dương", "funding âm", "funding dương"])) params.annualPct = 1;
  // A golden cross is the 50 over the 200 when nobody says otherwise.
  if (CROSSES.includes(block) && words && !mine.has("fast") && !mine.has("slow") && !was && says(read(words), GOLDEN)) {
    Object.assign(params, { fast: 50, slow: 200, ...(typeof given.ma === "string" ? {} : { ma: "sma" }) });
    assumed.splice(0, assumed.length, "lengths 50 and 200");
  }
  if (block === "price_vs_ma" && words && !was && says(read(words), ["cross(?:es|ed|ing)?", "cắt", "cat(?= (?:len|xuong|qua))"])) assumed.push("every bar on that side counts, not only the cross");
  // "On a pullback to the 20 EMA", "chạm EMA 20": the price comes to the line, and the rule only knows its two sides.
  if ((block === "price_vs_ma" || (CROSSES.includes(block) && !(mine.has("fast") && mine.has("slow")))) && words && !was && says(read(words), ["hits?", "tags?", "tagging", "reclaims?", "reach(?:es|ed)?", "(?:comes?|came|falls?|drops?|goes) (?:back )?(?:down |up )?to", "at(?= (?:the |its )?(?:\\d+[ -]?(?:day |week |bar |period )?)?(?:ema|sma|ma|average|moving))", "về", "tới", "đến", "pull(?:s|ed|ing)? ?backs?", "touch(?:es|ed|ing)?", "bounc(?:es?|ed|ing)", "retest(?:s|ed|ing)?", "reject(?:s|ed|ion|ing)?", "dips? (?:in)?to", "back to", "near(?= (?:the|its|ema|sma|ma|\\d+ (?:day |week )?(?:ema|sma|ma)))", "close to", "hồi về", "chạm", "test lại", "quay về", "về lại", "bật", "gần", "sát"])) strange = true;
  // "Bỏ 30 phút đầu phiên", "not in the last hour" on a card that has its hours: a piece is cut off them. "Only the last hour" is that piece.
  // "During the US session except the last hour" has its hours in the same words.
  const whole = block === "session" && words && place ? r.clause(place) || words : "", usual = whole ? find(read(whole), US_SESSION)[0] : undefined, cutOff = usual ? new RegExp(`(?<!\\p{L})(?:${AVOID}|bỏ|bo)(?!\\p{L})`, "iu").exec(whole.slice(usual.end)) : null;
  // "Except the first hour on Fridays" takes an hour off one day, which no rule holds; "except Fridays" is read further down.
  const cutText = cutOff ? whole.slice(usual!.end + cutOff.index) : "", dayCut = cutText !== "" && daysIn(read(cutText)).length > 0, pieceCut = says(read(cutText), ["first", "last", "opening", "final", "đầu", "cuối"]);
  const from9 = cutOff && !dayCut && !/(?:except|outside|skip|avoid|trừ|tru|ngoài|ngoai|bỏ|tránh)[^,;]*$/iu.test(whole.slice(0, usual!.start)) ? { block: "session" as const, params: { days: daysIn(read(whole)).length ? daysIn(read(whole)) : was?.block === "session" ? was.params.days! : DAYS, fromHour: 9.5, toHour: 16, zone: "new_york" } } : null;
  if (cutOff && !from9 && (!dayCut || pieceCut)) strange = true;
  const hoursOf = from9 ?? (was?.block === "session" ? was : null);
  if (block === "session" && hoursOf && words && !card.exit) {
    const was = hoursOf, w = read(from9 ? whole.slice(usual!.end) : words), lead = r.t.original.slice(Math.max(0, place!.start - 30), place!.start), length = r.tokens.find((x) => x.start >= (from9 ? r.t.original.indexOf(whole) : place!.start) && x.end <= (from9 ? r.t.original.indexOf(whole) + whole.length : place!.end) && x.hours !== undefined && x.hours > 0);
    const front = says(w, ["first", "opening", "đầu", "đầu tiên"]), back = says(w, ["last", "final", "closing", "cuối", "cuối cùng"]), from = Number(was.params.fromHour), wide = (Number(was.params.toHour) - from + 24) % 24;
    const later = LATER_IN.test(words), avoids = from9 !== null || new RegExp(`(?<!\\p{L})(?:${AVOID})(?!\\p{L})`, "iu").test(words) || AVOIDS.test(lead), cuts = avoids || later;
    // The whole part of the sentence counts, also what the model left out of its quote: "of the London session", "on Fridays".
    const part = r.clause(place!) || words, days = daysIn(read(part));
    let left = part; for (const x of [...namedDays(part)].reverse()) left = left.slice(0, x.start) + " " + left.slice(x.end);
    const itsOwn = was.params.zone === "new_york" && from === 9.5 && Number(was.params.toHour) === 16, clean = (nothingBut(left, PIECE) || (read(left).bare && nothingBut(left, PIECE_BARE))) && (itsOwn || !says(read(part), [...US_OPEN, ...US_CLOSE, ...US_SESSION, "us", "american", "new york", "mỹ"])) && !says(read(part), PART_OF_DAY.slice(-2)) && !(days.length && cuts && !from9) && !(avoids && later);
    if (length && (front || back) && !clean) strange = true;
    else if (length && (front !== back || (front && cuts)) && (wide || 24) > length.hours! * (front && back ? 2 : 1)) {
      r.used.add(length); r.inRules.add(length);
      const after = (from + length.hours!) % 24, before = (from + (wide || 24) - length.hours!) % 24;
      const hours = cuts ? { ...(front ? { fromHour: after } : {}), ...(back ? { toHour: before || 24 } : {}) } : front ? { toHour: after || 24 } : { fromHour: before };
      return { condition: { block, params: { ...was.params, ...hours, ...(days.length ? { days } : {}) } } as Condition, words, assumed: [] };
    }
  }
  // "Start half an hour later": the length in the words is the step between the card's hour and the model's, and code adds it up.
  if (block === "session" && was?.block === "session" && words && !card.exit && !namedDays(words).length) {
    const inside = r.tokens.filter((x) => x.start >= place!.start && x.end <= place!.end), steps = inside.filter((x) => x.hours !== undefined && x.hours > 0 && x.hours < 24 && !inside.some((y) => y !== x && y.hours !== undefined && y.start <= x.start && y.end >= x.end));
    const moves = (["fromHour", "toHour"] as const).flatMap((k) => { const sent = numberIn(given[k]), old = Number(was.params[k]); return sent === undefined || (sent - old) % 24 === 0 ? [] : [{ k, sent, step: Math.min((sent - old + 24) % 24, (old - sent + 24) % 24) }]; });
    if (steps.length === 1 && !inside.some((x) => x.unit === "clock" && !x.quiet) && moves.length > 0 && moves.every((m) => near(m.step, steps[0]!.hours!)) && says(read(words), ["later", "earlier", "longer", "sooner", "shorter", "more", "less", "extend", "push", "muộn", "trễ", "sớm", "thêm", "lùi", "dài", "ngắn", "nữa"])) {
      r.used.add(steps[0]!); r.inRules.add(steps[0]!);
      return { condition: { block, params: { ...was.params, ...Object.fromEntries(moves.map((m) => [m.k, m.sent])) } } as Condition, words, assumed: [] };
    }
  }
  let clock = false, vague = false, ends = false, vagueHours = false, wraps: number | null = null, early = false;
  if (block === "session") {
    // "Đổi sang thứ ba" is no morning ("sáng").
    const w = words ? read(words.replace(/(?<=(?:đổi|chuyển|doi|chuyen) )sang(?!\p{L})/giu, "thay")) : null,
      // "The last hour on Fridays of the US session": the day stands in the middle of a name.
      undated = words && !card.exit && namedDays(words).length ? read(namedDays(words).reduceRight((s, x) => `${s.slice(0, x.start).replace(/ ?(?:on|every|vào|mỗi|ngày) *$/iu, " ")} ${s.slice(x.end)}`, words).replace(/ +/g, " ").trim()) : null,
      here = (list: readonly string[]) => w !== null && (says(w, list) || (undated !== null && says(undated, list))), inside = (x: NumberToken) => place !== null && x.start >= place.start && x.end <= place.end;
    const clocks = r.tokens.filter((x) => x.unit === "clock" && !x.quiet), NEW_YORK = [...US_OPEN, ...US_CLOSE, ...US_SESSION, "new york", "wall street", "e[sd]?t", "eastern(?: time)?", "(?:phiên|giờ|sàn|thị trường) mỹ"], UTC = ["utc", "gmt"];
    // The rule's own words come first. The rest of the sentence counts when they name no time and no other rule has it ("on Tuesdays" beside "at the opening bell").
    let open = here(US_OPEN), close = here(US_CLOSE);
    // "At the Friday close": the US close for stocks, gold's own on a gold card. A coin has none, so the hours are asked.
    const kinds = new Set(card.trades.map((x) => MARKETS[x].kind)), stocks = kinds.size === 1 && kinds.has("stock"), its = !open && !close && here([...ITS_OPEN, ...ITS_CLOSE]), shut = its && kinds.size === 1 && kinds.has("gold") ? 17 : 16;
    if (its && (stocks || shut === 17)) { close = here(ITS_CLOSE); open = stocks && !close; }
    const half = here(US_HALVES.first) || here(US_HALVES.second), piece = !half && !clocks.some(inside) && here(SOME_PIECE);
    const own = open || close, borrowed = !own && !its && !clocks.length && !here([...US_SESSION, ...PART_OF_DAY]);
    if (borrowed) { open = says(r.t, US_OPEN) && !card.elsewhere(US_OPEN); close = says(r.t, US_CLOSE) && !card.elsewhere(US_CLOSE); }
    const hour = clocked || (own && clocks.some(inside));
    // "Before the US open" and "after the close" are other hours than the open and the close.
    const ahead = place ? r.t.original.slice(Math.max(0, place.start - 30), place.start).replace(place.start > 30 ? /^\S*/ : /^/, "").replace(/^.*[,.;:]/s, "") : "", lead = place ? read(ahead.split(" ").slice(-4).join(" ") + words) : null, before = lead !== null && says(lead, ["before", "ahead of", "prior to", "trước(?: khi)?"]), after = lead !== null && says(lead, ["after", "sau(?: khi)?"]);
    // "After the first hour of the US session" starts where that hour ends, and says no end.
    const beyond = !hour && ((open && !close && (before || (after && says(lead!, ["(?:after|sau(?: khi)?) (?:the )?(?:first|opening|\\d+ \\p{L}+ đầu)"])))) || (close && !open && (after || (!card.exit && lead !== null && says(lead, ["until", "till", "đến", "tới"])))));
    let known = false;
    const set = (fromHour: number, toHour: number) => { Object.assign(params, { fromHour, toHour, zone: "new_york" }); mine.add("fromHour").add("toHour"); known = true; };
    // "From the US open to noon", "from 10am New York time to the close": one end is an hour, the other a moment of the session.
    const one = clocks.filter(inside).length === 1 ? clocks.find(inside)! : null, york = here(NEW_YORK) || stocks;
    const edges = one && !here([...UTC, ...VIETNAM]) ? [...find(w!, US_OPEN).map((s) => ({ ...s, at: 9.5 })), ...find(w!, US_CLOSE).map((s) => ({ ...s, at: 16 })), ...(york ? [...find(w!, ITS_OPEN).map((s) => ({ ...s, at: 9.5 })), ...find(w!, ITS_CLOSE).map((s) => ({ ...s, at: 16 }))] : [])] : [];
    const edge = new Set(edges.map((x) => x.at)).size === 1 ? edges[0]! : null, first = edge !== null && edge.start < one!.start - place!.start;
    const gold = kinds.size === 1 && kinds.has("gold"), moments: Mark[] = w && !card.exit ? [...find(w, US_OPEN).map((s) => ({ ...s, at: 9.5 })), ...find(w, US_CLOSE).map((s) => ({ ...s, at: 16 })), ...find(w, ITS_OPEN).map((s) => ({ ...s, at: york ? 9.5 : null })), ...find(w, ITS_CLOSE).map((s) => ({ ...s, at: york ? 16 : gold ? 17 : null }))] : [];
    // The open or the close with an hour of another clock: no code adds those up.
    const mark = (x: NumberToken) => ({ start: x.start - place!.start, end: x.end - place!.start }), other = here([...UTC, ...VIETNAM]);
    const ends2 = moments.length || clocks.some(inside) ? w && !card.exit ? twoEnds(w.original, clocks.filter(inside).map((x) => ({ ...mark(x), at: x.values[0]! })), moments, r.tokens.filter((x) => inside(x) && x.hours !== undefined && x.hours > 0).map((x) => ({ ...mark(x), hours: x.hours! }))) : null : null;
    const window = ends2 !== null && ends2 !== "odd" && !(other && clocks.some(inside)) ? ends2 : null;
    if (ends2 !== null && !window) strange = true;
    // "From Monday 9am to Friday 5pm" is one long stretch, and a card has hours that come back every day.
    const named = words ? namedDays(words) : [];
    if (named.length > 1 && [named[0]!.end, named.at(-1)!.end].every((from, i) => clocks.some((x) => inside(x) && x.start - place!.start >= from && (i > 0 || x.start - place!.start < named.at(-1)!.start)))) strange = true;
    if (window) { for (const x of r.tokens) if (inside(x) && (x.unit === "clock" || x.hours !== undefined)) { r.used.add(x); r.inRules.add(x); } set(window.from, window.to); }
    else if (edge && !card.exit && /(?<!\p{L})(?:to|till|until|through|and|đến|tới|den|toi)(?!\p{L})|[-–]/iu.test(w!.original.slice(Math.min(edge.end, one!.end - place!.start), Math.max(edge.start, one!.start - place!.start)) || w!.original)) { r.used.add(one!); r.inRules.add(one!); set(first ? edge.at : one!.values[0]!, first ? one!.values[0]! : edge.at); }
    else if (half && !clocks.some(inside)) { if (here(US_HALVES.first)) set(9.5, 12.75); else set(12.75, 16); }
    // Gold stops on Friday at 17:00 New York time, before Saturday starts anywhere: a bar of Saturday would come only after the weekend.
    // The rest of that day belongs to the rule, or the bar that ends at 17:00 opens a new position and holds it over the weekend.
    else if (card.exit && kinds.has("gold") && !clocks.some(inside) && here(["weekends?", "cuối tuần"])) { params.days = ["fri"]; set(17 - Math.min(4, HOURS(card.timeframe)), 24); }
    else if (piece) { /* asked below */ }
    else if (open !== close && !hour && !beyond) {
      // "The last 15 minutes before the US close" says how long; without that it is one quarter, or one bar on 1h candles.
      const length = r.tokens.find((x) => inside(x) && x.hours !== undefined && x.hours >= 0.25 && x.hours <= 6.5), one = card.timeframe === "1h" ? 1 : 0.25;
      const framed = here(["first", "last", "within", "final", "opening", "đầu", "đầu tiên", "cuối", "trong"]) || (close && before), later = !!length && open && after && !framed;
      // "An hour before the close" starts at 15:00; "30 minutes after the open" is 10:00, not the first 30 minutes.
      const span = framed || later ? length : undefined, long = span ? Math.round(span.hours! * 4) / 4 : one, wide = later ? one : long, start = open ? 9.5 + (later ? long : 0) : shut - wide;
      if (span) { r.used.add(span); r.inRules.add(span); } else assumed.push(`the ${open ? "first" : "last"} ${wide === 1 ? "hour" : "15 minutes"}`);
      set(start, start + wide);
    } else if (!hour && !beyond && ((own && open && close) || (!own && !open && !close && here(US_SESSION)))) set(9.5, 16);
    if (known || here(NEW_YORK) || (!here([...UTC, ...VIETNAM]) && says(r.t, NEW_YORK))) params.zone = "new_york";
    // Hours in UTC on a card that had New York time.
    else if (here(UTC) || (!here(VIETNAM) && says(r.t, UTC) && !says(r.t, VIETNAM))) params.zone = "utc";
    const days = params.days as readonly string[], all = params.fromHour === 0 && params.toHour === 24;
    // Every hour of every day is no rule. Without words nobody asked for one; with them the hours are asked, never left out in silence.
    if (all && days.length === DAYS.length && (!words || always(words))) return null;
    // "Đóng sau 4 tiếng" is how long to hold, not a time of day; the number is on the card or asked about.
    const lasts = all && days.length === DAYS.length && !beyond && !here([...US_OPEN, ...US_CLOSE, ...US_SESSION, ...PART_OF_DAY]) && r.tokens.some((x) => inside(x) && x.hours !== undefined);
    if (lasts && ends2 === null) return null;
    // Hours the model gave and code did not find: something in the quote says more than its days.
    const from = numberIn(given.fromHour) ?? 0, to = numberIn(given.toHour) ?? 24, dropped = !known && all && (from !== 0 || (to !== 0 && to !== 24));
    // "All day on weekdays" on a card that has its hours, and "at night", which says none.
    if (was?.block === "session" && w && !known && !clocks.some(inside) && !mine.has("fromHour") && !mine.has("toHour") && here(ANY_TIME) && daysIn(w).length) Object.assign(params, { fromHour: 0, toHour: 24 });
    else if (was?.block === "session" && w && !all && !known && !clocks.some(inside) && !mine.has("fromHour") && !mine.has("toHour") && here(PART_OF_DAY)) vagueHours = true;
    vague = vagueHours || words !== null && !known && (beyond || (all && (days.length === DAYS.length || piece || its || dropped || here(PART_OF_DAY))));
    if (words !== null && !vague && !cut && !readsAll(words)) strange = true;
    // "On Mondays between the open and 11": the open is in the words and at neither end of the window, whatever days are named beside it.
    if (words !== null && !known && !vague && (mine.has("fromHour") || mine.has("toHour")) && moments.some((x) => x.at !== null && x.at !== params.fromHour && x.at !== params.toHour)) strange = true;
    // The model wrote the same two hours of the clock in another half of the day: one of the two readings is wrong, so the user says which.
    const sent = [numberIn(fields.fromHour), numberIn(fields.toHour)], read2 = clocks.filter(inside).map((x) => x.values[0]!);
    if (words !== null && read2.length === 2 && sent.every((h, i) => h !== undefined && (h - read2[i]!) % 12 === 0) && sent.some((h, i) => (h! - Number(i ? params.toHour : params.fromHour)) % 24 !== 0)) strange = true;
    ends = card.exit === true && !(known && (half || close !== open)) && here(["(?<!the )ends?(?! of)", "(?:is|are) over", "finish(?:es)?", "outside", "hết (?:phiên|giờ|khung)", "kết thúc", "ngoài"]);
    if (words && !known && !vague) {
      let moved = false;
      // A way out with one hour is that hour, or the bar before it ("close before 9:00"); "at 8 pm" is that hour, not the rest of the day.
      if (card.exit && mine.has("toHour") && !mine.has("fromHour")) params.fromHour = here(["before", "trước"]) ? (Number(params.toHour) - (card.timeframe === "1h" ? 1 : 0.25) + 24) % 24 : params.toHour!;
      const moment = params.fromHour === params.toHour;
      if (moment) { params.toHour = (Number(params.fromHour) + 1) % 24 || 24; assumed.push("for one hour"); }
      const hours = mine.has("fromHour") || mine.has("toHour");
      // "From 10 to 3": 15 when the model says so, because 3 at night would be the next day. Any other hour that moved by half a day is asked, and so is a night nobody named.
      const start = Number(params.fromHour), end = Number(params.toHour), spoken = r.tokens.filter((x) => inside(x) && FITS.clock.includes(x.unit)), night = /(?<!\p{L})(?:chiều|tối|đêm|chieu|toi|dem|afternoons?|evenings?|nights?|overnight|pm|next|hôm sau|hom sau)(?!\p{L})|\dpm/iu.test(words);
      const shifted = (k: "fromHour" | "toHour") => mine.has(k) && !spoken.some((x) => x.values.includes(Number(params[k]))) && spoken.some((x) => near(r.hourOf(x, Number(params[k])), Number(params[k])));
      if (!moment && ((shifted("toHour") && start >= end) || (!night && (shifted("fromHour") || (shifted("toHour") && start < end - 12))))) strange = true;
      if (!night && !moment && !card.exit && mine.has("toHour") && start > end && start < end + 12 && spoken.some((x) => x.values.includes(end) && bareHour(r.t, x))) wraps = end;
      // "1 to 3:30 New York time": at night, or in the US session? The words say neither.
      early = params.zone === "new_york" && !night && (moment || (mine.has("fromHour") && mine.has("toHour"))) && spoken.length > 0 && spoken.every((x) => bareHour(r.t, x)) && start <= end && start + 12 >= 9.5 && (moment ? start : end) + 12 <= 16;
      // Vietnam is seven hours ahead of UTC all year.
      const vietnam = !card.local && (here(VIETNAM) || (says(r.t, VIETNAM) && !here([...UTC, ...NEW_YORK]))), oneEnd = was?.block === "session" && !moment && mine.has("fromHour") !== mine.has("toHour") && !(was.params.fromHour === 0 && was.params.toHour === 24);
      if (hours && vietnam && oneEnd && was!.params.zone === "utc") { const k = mine.has("fromHour") ? "fromHour" : "toHour", h = (Number(params[k]) + 17) % 24; params[k] = k === "toHour" ? h || 24 : h; assumed.push("Vietnam time is UTC+7"); moved = true; }
      else if (oneEnd && (vietnam || params.zone !== was!.params.zone)) { strange = true; moved = true; }
      else if (hours && vietnam) { Object.assign(params, fromVietnam(params)); assumed.push("Vietnam time is UTC+7"); moved = true; }
      // Hours of a place the rule does not know, or one end of a window that was not found: asked.
      if ((hours && !moved && says(r.t, ["giờ (?:anh|nhật)", "gmt ?[+-] ?[1-9]\\d*", "utc ?[+-] ?[1-9]\\d*", "(?:london|tokyo|singapore|hong kong|local|my) time"]))
        || (given.fromHour !== undefined && given.toHour !== undefined && !moment && !clocks.some(inside) && mine.has("fromHour") !== mine.has("toHour")
          && !(was?.block === "session" && given[mine.has("fromHour") ? "toHour" : "fromHour"] === was.params[mine.has("fromHour") ? "toHour" : "fromHour"]))) strange = true;
      else if (hours && !moved && params.zone === "utc" && !card.local && !says(r.t, UTC)) clock = true;
    }
    // "Avoid the US open", "không trade trong phiên Mỹ", "not on Fridays": the rest of the week, unless the model has turned it around already.
    // Only the part with the time in it: "không cần stop, trade từ 8h đến 11h" avoids no hour.
    const timed = (s: string) => { const all = s.split(/[,;]| (?:and|but|và|nhưng) /iu), some = all.filter((x) => /\d/.test(x) || namedDays(x).length || says(read(x), [...US_OPEN, ...US_CLOSE, ...US_SESSION, ...ITS_OPEN, ...ITS_CLOSE, ...PART_OF_DAY, ...SOME_PIECE, "weekdays?", "weekends?", "cuối tuần", "noon", "midnight", "nửa đêm"])); return (some.length ? some : all).join(", "); };
    const main = w ? exceptIn(w)?.main ?? w : null, avoid = w && !card.exit && (new RegExp(`(?<!\\p{L})(?:${AVOID}${was ? "" : "|(?:bỏ|bo)(?= (?:phiên|phien|buổi|buoi|cuối tuần|cuoi tuan|thứ|thu)(?!\\p{L}))"})(?!\\p{L})`, "iu").test(timed(main!.original)) || (AVOIDS.test(ahead) && !(/dung ?$/i.test(ahead) && /^(?:\d|luc|gio|vao (?:luc|\d))/i.test(words ?? "")))) && !here(["only", "chỉ"])
      && !onlyInside(ahead + words);
    // "Don't trade in the morning": an answer with hours would be read as the hours to trade in, so the part is named as missing.
    if (avoid && vague) return null;
    // "Mondays too", "add Fridays back", "đánh cả thứ bảy": more days for the hours that are there.
    const more = w && !avoid && !card.exit && was?.block === "session" && !known && !clocks.some(inside) && here(["add", "also", "too", "back", "as well", "plus", "include", "including", "thêm", "cả", "nữa"]) && !here(["only", "chỉ"]) ? daysIn(w) : [];
    if (more.length) { Object.assign(params, was!.params, { days: DAYS.filter((x) => more.includes(x) || (was!.params.days as readonly string[]).includes(x)) }); strange = false; vague = false; }
    if (avoid) {
      const told = timesIn({}, r, place), turned = told.toHour !== undefined && told.fromHour !== told.toHour && given.fromHour === told.toHour && given.toHour === told.fromHour, days = beside ?? daysIn(w), whole = params.fromHour === 0 && params.toHour === 24;
      const meant = whole ? days.length > 0 && days.length === (params.days as readonly string[]).length && days.every((x) => (params.days as readonly string[]).includes(x)) : known || !turned;
      // "Avoid Fridays" on a card that has its hours: those days go, the hours stay.
      // "During US hours except Fridays", "8:00 to 11:00 UTC but not on Fridays": the hours were said before the day was taken out.
      const until = new RegExp(`(?<!\\p{L})(?:${AVOID})(?: (?:on|the|any|vào|ngày|vao|ngay))* ?$`, "iu").exec(w.original.slice(0, namedDays(w.original)[0]?.start ?? find(w, ["weekends?", "cuối tuần"])[0]?.start ?? 0))?.index;
      const spoken = !whole && until !== undefined && days.length > 0 && [...clocks.filter(inside).map((x) => x.start - place!.start), ...find(w, [...US_OPEN, ...US_CLOSE, ...US_SESSION]).map((x) => x.start)].every((x) => x < until);
      const same = was?.block === "session" && ((!known && !clocks.some(inside)) || ["fromHour", "toHour", "zone"].every((k) => params[k] === was.params[k]));
      const all = spoken ? DAYS : same && days.length > 0 ? (was.params.days as readonly string[]) : [], off = all.filter((x) => !(days as readonly string[]).includes(x));
      const rest = off.length ? { ...(spoken ? (params as Params) : was!.params), days: off } : meant ? outside(params as Params) : null;
      if (rest) Object.assign(params, rest); else if (meant) strange = true;
    }
  }
  // "Close when the squeeze ends", "khi volume giảm dưới 2 lần trung bình": the filter stops being true. ADX has two ends, so it turns by its numbers.
  else if (card.exit && words && !def.sides && block !== "adx") {
    const { up, down } = comparison(words);
    ends = says(read(words), ["ends?", "(?:is|are) over", "no longer", "stops?", "releases?", "fires?", "breaks?", "expands?", "dr(?:y|ies) up", "fades?", "kết thúc", "hết", "không còn", "bung", "cạn"]) || (block === "volume_spike" ? down && !up : up && !down);
  }
  // "ADX is low" names no number: the usual 20 is the most, not the least.
  if (block === "adx" && words && !was && !mine.size && given.max !== undefined && given.min === undefined) { Object.assign(params, { min: 0, max: 20 }); assumed.splice(0, assumed.length, "max 20"); }
  // "ADX under 25" gives one end; the other is as far as it goes, not the usual 20.
  if (block === "adx" && words && (mine.has("min") !== mine.has("max") || (mine.has("max") && params.min === params.max))) {
    const { up, down } = comparison(words), level = mine.has("max") ? params.max! : params.min!;
    if (up !== down) { Object.assign(params, up ? { min: level, max: 100 } : { min: 0, max: level }); mine.add("min").add("max"); }
    else if (mine.has("max") && !was) params.min = 0;
    const i = assumed.findIndex((a) => a.startsWith("min ")); if (i >= 0) assumed.splice(i, 1);
  }
  // "Buy ETH when BTC rises 5%": the rule looks at the market it names when that is not one the card trades.
  const named = words && !def.across ? [...new Set(marketsOf(read(words)).named.map((x) => x.symbol))] : [], watched = named.length === 1 && card.markets.length && !card.markets.includes(named[0]!) ? named[0] : undefined;
  const symbol = block === "session" ? undefined : isMarket(raw.symbol) && marketsOf(r.t, [raw.symbol]).named.some((x) => x.symbol === raw.symbol) ? raw.symbol : (watched ?? was?.symbol);
  const within = numberIn(raw.within), wide = within !== undefined && r.ground(within, "bars", { rule: place ?? undefined }) ? within : was?.within;
  if (timeframe && (TIMEFRAMES[timeframe] <= TIMEFRAMES[card.timeframe] || "hours" in def.params || block === "session")) timeframe = undefined;
  let condition: Condition = { block, params: params as Params, ...(symbol ? { symbol } : {}), ...(timeframe ?? was?.timeframe ? { timeframe: (timeframe ?? was?.timeframe)! } : {}), ...(wide !== undefined ? { within: wide } : {}) };
  let problem: Problem | undefined;
  /** The one level the user wrote, before it is put on the side the words mean. */
  const level = card.side !== "both" && "low" in def.params && mine.has("low") !== mine.has("high") ? params[mine.has("low") ? "low" : "high"] : undefined;
  if (words) {
    const settled = block === "rsi_level" || block === "rsi_turn" ? settleRsi(condition, card.side, words) : settleAverages(condition, words);
    if (settled) condition = settled;
    // "RSI over 50" sent as a level: "turns back above 50" is another rule, so it is asked.
    if (settled && block === "rsi_level" && settled.block === "rsi_turn" && !says(read(words), ["cross(?:es|ed|ing)?", "back", "returns?", "turns?", "turning", "climbs?", "rises?", "rising", "recovers?", "recovering", "bounces?", "reclaims?", "breaks?", "moves?", "goes", "from", "again", "lên", "vượt", "cắt", "quay", "hồi", "bật", "trở lại", "từ"]))
      problem = { id: `reads:${block}`, text: `You wrote "${words}". Here this rule reads: ${conditionText(condition, { timeframe: card.timeframe, direction: card.side })}. Keep it?`, options: [] };
    if (!ends && !agrees(condition, card.side, words)) {
      const mode = condition.params.mode, turned: Condition | null = mode === "with" || mode === "against" ? { ...condition, params: { ...condition.params, mode: mode === "with" ? "against" : "with" } } : null;
      if (turned && agrees(turned, card.side, words)) condition = turned;
      else problem = { id: `reads:${block}`, text: `You wrote "${words}". Here this rule reads: ${conditionText(condition, { timeframe: card.timeframe, direction: card.side })}. Keep it?`, options: [] };
    }
    if (vague) {
      const wide = card.timeframe === "1h" ? 1 : 0.25, at = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? String((h % 1) * 60).padStart(2, "0") : "00"}`;
      const us = (id: string, name: string, fromHour: number, toHour: number) => ({ id, label: `${name}: ${at(fromHour)} to ${at(toHour)} New York time`, set: { fromHour, toHour, zone: "new_york" } });
      problem = { id: "hours", text: `You wrote "${words}". Which hours are those? Pick one, or type them.`, options: [], ways: [
        ...(card.exit ? [us("us_close", "Before the US close", 16 - wide, 16)] : [us("us_open", "US open", 9.5, 9.5 + wide), us("us_session", "US session", 9.5, 16)]),
        ...((params.days as readonly string[]).length < DAYS.length ? [{ id: "any", label: "Any hour of those days", set: { fromHour: 0, toHour: 24 } }] : [])] };
    }
    const hm = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? String((h % 1) * 60).padStart(2, "0") : "00"}`;
    if (early && !problem) {
      const from = Number(params.fromHour), to = Number(params.toHour), one = assumed.includes("for one hour"), span = (h: number) => (one ? hm(from + h) : `${hm(from + h)} to ${hm(to + h)}`);
      problem = { id: "half", text: `You wrote "${words}". Is that ${span(12)}, or ${span(0)} at night?`, options: [], ways: [{ id: "pm", label: span(12), set: { fromHour: from + 12, toHour: to + 12 } }, { id: "am", label: `${span(0)} at night`, set: {} }] };
    }
    if (wraps !== null && !clock && !problem) {
      const at = (h: number) => (assumed.includes("Vietnam time is UTC+7") ? (h + 17) % 24 || 24 : h);
      problem = { id: "half", text: `You wrote "${words}". Does it end at ${hm(wraps + 12)}, or at ${hm(wraps)} the next day?`, options: [], ways: [{ id: "pm", label: `At ${hm(wraps + 12)}`, set: { toHour: at(wraps + 12) } }, { id: "am", label: `At ${hm(wraps)} the next day`, set: { toHour: at(wraps) } }] };
    }
    // Both the clock and the half of the day are open: the answers say the hours too.
    if (wraps !== null && clock && !problem) {
      const p = { ...params, toHour: wraps + 12 }, span = `${hm(Number(params.fromHour))} to ${hm(wraps + 12)}`;
      problem = { id: "clock", text: `You wrote "${words}". Which clock is that?`, options: [], ways: [{ id: "vietnam", label: `Vietnam time, ${span}`, set: fromVietnam(p) }, { id: "utc", label: `UTC, ${span}`, set: { zone: "utc", toHour: p.toHour } }, { id: "new_york", label: `New York time, ${span}`, set: { zone: "new_york", toHour: p.toHour } }] };
    }
    // "Lúc 8h tối" names no place, and seven hours is another trade.
    if (clock && !problem) problem = { id: "clock", text: `You wrote "${words}". Which clock is that?`, options: [], ways: [{ id: "vietnam", label: "Vietnam time", set: fromVietnam(params) }, { id: "utc", label: "UTC", set: { zone: "utc" } }, { id: "new_york", label: "New York time", set: { zone: "new_york" } }] };
    if (strange && !problem) problem = { id: `reads:${block}`, text: `You wrote "${words}". Here this rule reads: ${conditionText(condition, { timeframe: card.timeframe, direction: card.side })}. Keep it?`, options: [] };
    // "Long when RSI is at 70": the level is there, on the side this card does not trade, and the card would show another number.
    if (!problem && typeof level === "number") {
      const reads = conditionText(condition, { timeframe: card.timeframe, direction: card.side });
      // The length of the RSI is no level: "RSI is at 14".
      if (!(reads.replace(/\bRSI \d+/g, "").match(/\d+(?:\.\d+)?/g) ?? []).some((x) => Number(x) === level)) problem = { id: `reads:${block}`, text: `You wrote "${words}". Here this rule reads: ${reads}. Keep it?`, options: [] };
    }
    for (const x of Object.values(condition.params)) if (typeof x === "number") for (const token of r.tokens) if (token.start >= place!.start && token.end <= place!.end && token.values.some((v) => near(v, x)) && !r.claimed.has(token)) { r.used.add(token); r.inRules.add(token); }
    // "RSI is oversold" names no level, so the card says which one it took.
    if ("low" in def.params && was?.block !== block && !mine.has("low") && !mine.has("high") && !r.tokens.some((x) => x.start >= place!.start && x.end <= place!.end && r.inRules.has(x) && x.values.some((v) => v === condition.params.low || v === condition.params.high))) assumed.push(`levels ${String(condition.params.low)} and ${String(condition.params.high)}`);
  }
  return { condition, words, assumed, ...(ends ? { ends } : {}), ...(cut ? { left: cut.rest } : {}), ...(problem ? { problem } : {}) };
}

// ---- The whole draft ----

const NAMED: Record<string, { label: string; edit: (x: number) => Edit }> = {
  stop: { label: "Stop loss", edit: (x) => ({ set: "stop", pct: x }) }, takeProfit: { label: "Take profit", edit: (x) => ({ set: "takeProfit", pct: x }) }, trail: { label: "Trailing stop", edit: (x) => ({ set: "trail", pct: x }) },
  leverage: { label: "Leverage", edit: (x) => ({ set: "leverage", value: x }) }, marginPct: { label: "Size of each position", edit: (x) => ({ set: "marginPct", value: x }) },
  positions: { label: "Positions at once", edit: (x) => ({ set: "limits", value: { maxPositions: x } }) },
};
const nothing: Option = { id: "nothing", label: "Nothing, leave it out", edits: [] };
function whatFor(x: NumberToken, near?: Reading["field"]): Question {
  const v = x.values[0]!, use = (id: string, unit = ""): Option => ({ id, label: `${NAMED[id]!.label}${unit}`, edits: [NAMED[id]!.edit(v)] });
  const options: Option[] = near && NAMED[near] ? [use(near, ` ${v} %`)] : x.unit === "pct" ? [use("stop"), use("takeProfit"), use("trail"), ...(v <= 95 ? [use("marginPct")] : [])]
    : x.unit === "times" ? (v <= MAX_LEVERAGE ? [use("leverage")] : []) : x.unit === "usd" ? [{ id: "margin", label: "Margin of each position", edits: [{ set: "sizing", value: { marginUsd: v, leverage: 1 } }] }]
      : x.hours !== undefined ? [...Object.entries(TIMEFRAMES).filter(([tf]) => HOURS(tf as Timeframe) === x.hours).map(([tf]): Option => ({ id: "candles", label: `Candles of ${tf}`, edits: [{ set: "timeframe", value: tf as Timeframe }] })), { id: "hold", label: "Close after that time", edits: [{ set: "exit", value: { maxHoldHours: x.hours } }] }, { id: "wait", label: "Wait before the same market again", edits: [{ set: "limits", value: { cooldownHours: x.hours } }] }]
        : Number.isInteger(v) && v >= 1 && v <= MAX_POSITIONS ? [use("positions")] : [];
  return { id: `number:${x.raw}`, text: `You wrote "${x.raw}". What is it for?`, options: [...options, nothing] };
}

/** "Add gold and stocks", "thêm cổ phiếu": next to what the card has. "Stocks too", "cổ phiếu nữa". */
const ADDS_KIND = /(?<!\p{L})(?:add|adding|include|including|also|plus|thêm|them|bổ sung|bo sung|cộng|(?:extend|widen|expand)(?: it)? (?:to|with))(?: \p{L}+){0,2} $/u, TOO = /^ ?,? ?(?:in |on |there |into it )?(?:too|also|as well|in addition|nữa|nua)(?!\p{L})/u;
/** "Cho tất cả cổ phiếu vào luôn", "put all stocks in". */
const PUT = /(?<!\p{L})(?:cho|đưa|đem|nhét|quăng|put|throw|bring|dua|dem|nhet)(?: \p{L}+)? $/u;
/** Said of a kind without "all" on a card that has markets: "run it on stocks", "đổi thành cổ phiếu". "A 5% stop on stocks" is not. */
const RUN_ON = /(?<!\p{L})(?:(?:run|trade|use|put|try|apply|move|switch|change|turn)(?: (?:it|this|them|that|the card|the strategy))?(?: (?:on|to|with|for|into))?|make (?:it|this|the card)(?: (?:trade|run on|for))?|chạy(?: (?:nó|thử|trên|với|cho))*|đánh|trade|dùng|(?:đổi|chuyển)(?: (?:nó|hết|thẻ))?(?: (?:sang|thành|qua))?|chay(?: (?:no|thu|tren|voi|cho))*|(?:doi|chuyen)(?: (?:sang|thanh|qua))?)(?: (?:the|mấy|các|may|cac|only|chỉ|chi))* $/u;
/** What a number for each market or for all of them has before it. */
const LIMITS = /(?<!\p{L})(?:max|maximum|most|least|risk|stop|loss|target|profit|leverage|per|tối đa|cắt lỗ|chốt lời|rủi ro|đòn bẩy|toi da|cat lo|chot loi|rui ro|don bay)(?!\p{L})/u;
const WHOLE_LISTS: readonly (readonly MarketSymbol[])[] = [MARKET_SYMBOLS, COINS, STOCKS, [...COINS, ...STOCKS]];
/** "All 30 coins", "NVDA, AMD, INTC", as the card says it. */
const listName = (symbols: readonly MarketSymbol[]): string => marketNames(symbols);

/** "Remove the short side", "bỏ phần short đi": all of a side, and nothing behind it that says which part of it. */
const SIDE_GOES = /(?<!\p{L})(don'?t |do not |never |not |đừng |không |chớ |dung |khong )?(?:remove|drop|delete|get rid of|take out|bỏ|xóa|xoá|tắt|bo|xoa|tat)(?: (?:the|all|any|hẳn|luôn|hết|phần|bên|chiều|lệnh|mấy|các|vị thế|han|luon|het|phan|ben|chieu|lenh|may|cac|vi the))* (short|long|bán khống|ban khong|mua lên)s?(?: (?:side|part|leg|half|trades?|positions?|entries|altogether|completely|please|đi|nhé|nha|luôn|thôi|hết|di|nhe|luon|thoi|het))* ?(?=$|[,.;!\n]|(?:and|but|then|và|nhưng|rồi|va|nhung)(?!\p{L})(?! (?:the |các |phần )?(?:long|short|bán khống|mua)))/giu;
/** "Don't short", "no more shorts", "không short nữa nhé", and nothing behind it either. */
const NO_SIDE = /(?<!\p{L})(?:don'?t|do not|never|no|no more|stop|không|đừng|thôi|khỏi|ngưng|khong|dung|thoi|khoi) (?:go |take |open |any |đánh |vào |mở )?(short|long|bán khống|ban khong)(?:s|ing)?(?: (?:trades?|positions?|entries|side|any ?more|at all|please|nữa|đi|nhé|nha|luôn|nua|di|nhe|luon))* ?(?=$|[,.;!\n])/iu;
/** "Short only", "chỉ long thôi". */
const ONE_SIDE = /(?<!\p{L})(?:(?:long|short)s?(?: side)? only|only (?:go |trade |take |do )?(?:long|short)s?|just (?:long|short)s?|(?:chỉ|chi|mỗi) (?:đánh |vào |danh |vao |trade )?(?:long|short|mua|bán khống|ban khong)|(?:long|short|bán khống|ban khong) thôi)(?!\p{L})(?! (?:on|when|if|at|in|khi|nếu|lúc)(?!\p{L}))/iu;

export type Proposal = Fields;
/**
 * The words of a name are no rule: "Layer 1 Spread" has no number and "Crypto Stocks Follow BTC" no market. Only where the
 * message names its market nowhere else does the name tell it.
 */
function rulesOf(text: string, name: Named | null, base?: Draft): string {
  if (!name) return text;
  const rest = withoutName(text, name), on = (x: string) => { const m = marketsOf(read(x)); return m.named.length > 0 || m.group !== null; };
  return base || on(rest) || !on(text) ? rest : text;
}
/** Fields the model may name; everything else in its call is ignored. */
/**
 * `message` is what the user wrote this turn; `before` their few messages before it, which may back a value up but raise no
 * question of their own.
 */
/** `offer`: what Sigma wrote last. "Ok, remove it" means the part named there. */
export function draftFrom(given: Proposal, message: string, id: string, base?: Draft, before = "", offer = ""): Draft {
  const heardName = nameIn(message, given.name), naming = base && heardName?.of ? null : heardName, named = naming ?? nameIn(before, given.name);
  const text = rulesOf(message, naming, base), earlier = naming ? before : rulesOf(before, named, base);
  const edge = read(text).original.length, r = new Reader(earlier ? `${text.trim()}. ${earlier}` : text), { t } = r;
  const quoted = (list: unknown) => items(list).filter((x) => RANKINGS.includes(x.block)).flatMap((x) => r.quote(x.words) ?? []), opens = quoted(given.conditions), shuts = quoted(given.exitWhen);
  const heard = basketOf(read(text), { opens, closes: isFields(given.scan) ? [] : shuts }), there = base !== undefined && rankingOf(base) !== null;
  // "Top gainers" beside a rule of its own is the scan it always was.
  const groups = heard.open?.loose && isFields(given.scan) && items(given.conditions).some((x) => !RANKINGS.includes(x.block)) ? null : heard.open, ranks = groups !== null || there, rhythm = ranks ? rhythmOf(read(text)) : null;
  // "Out of the top 8" says something about closing only where there is a ranking.
  const basket: Basket = { open: groups, leave: heard.leave && (ranks || heard.leave.which !== null || items(given.exitWhen).some((x) => x.block === "top_bottom")) ? heard.leave : null, reach: heard.reach, drop: ranks ? heard.drop : null, doubt: heard.doubt, named: heard.named };
  // "Not one of the 8 strongest" on a card with a ranking says when it closes; on another card it is a wish that no rule here can hold.
  if (basket.drop?.state && !basket.leave && (groups ? groups[basket.drop.which!] !== null : there && given.direction === undefined)) { basket.leave = basket.drop; basket.drop = null; }
  const spans = [basket.open, basket.leave, basket.reach, basket.drop, basket.doubt].filter((x) => x !== null);
  // "Every 2 days" says when to rank, not how far back.
  if (rhythm) for (const x of r.tokens) if (rhythm.spans.some((s) => over(x, s))) r.used.add(x);
  const args = spans.length || rhythm ? withBasket(given, basket, r, rhythm, base) : given;
  const now = (spans: { start: number; end: number }[]) => spans.filter((s) => s.start < edge);
  // Small letters: "hype" is the market when the model lists it, or when the card has it and the model leaves it out.
  const without = isFields(args.scan) && Array.isArray(args.scan.exclude) ? args.scan.exclude : [];
  const listed = Array.isArray(args.markets) ? [...args.markets, ...without, ...(base?.universe?.kind === "list" ? base.universe.symbols : [])] : without;
  const own = read(text), ownSide = sidesOf(own), ownMarkets = marketsOf(own, listed);
  let d: Draft = base ? { ...structuredClone(base), id, version: base.version + 1, changes: [], questions: [...base.questions], gaps: [...base.gaps] } : emptyDraft(id);
  const mark = (path: string, words?: string) => { d.origin[path] = { source: "you", ...(words ? { words } : {}) }; };
  const ask = (q: Question) => { if (!d.questions.some((x) => x.id === q.id)) d.questions.push(q); };
  /** Two rules can raise the same question ("8h đến 10h hoặc 20h đến 22h"); each keeps its own. */
  const askRule = (q: Question) => { let id = q.id; for (let n = 2; d.questions.some((x) => x.id === id); n++) id = `${q.id}:${n}`; ask({ ...q, id }); };
  const gapSpans: { start: number; end: number }[] = [];
  // A word that might be a market ("here is the link") does not hide one that was named before.
  const whole = marketsOf(t, listed), markets = ownMarkets.named.length || ownMarkets.group || ownMarkets.either.length || (ownMarkets.maybe.length && !whole.named.length && !whole.group) ? ownMarkets : whole;

  // What no block can express, from the word list first and then from the model's own quotes.
  const gap = (g: Gap) => { if (!d.gaps.some((x) => x.id === g.id)) d.gaps.push(g); };
  const missing = (words: string) => { const x = words.replace(/[ ,.]+$/, "").slice(0, 80), at = r.quote(x); if (at) gapSpans.push(at); gap({ id: `words:${read(x).folded.slice(0, 40)}`, words: x, name: "no rule for this yet" }); };
  // "But not the 3 weakest" on a card without a ranking: no rule leaves them out.
  if (heard.drop && !ranks) missing(t.original.slice(heard.drop.start, heard.drop.end));
  for (const u of UNSUPPORTED) {
    const spans = now(find(t, u.terms)).filter((s) => !(u.id === "repeat" && rhythm?.spans.some((x) => over(x, s)) && !/dca|recurring|dinh ky/.test(t.folded.slice(s.start, s.end))));
    if (!spans.length) continue;
    gapSpans.push(...spans);
    gap({ id: u.id, words: t.original.slice(spans[0]!.start, spans[0]!.end), name: u.name, ...(u.near ? { near: { label: u.near.label, condition: { block: u.near.block, params: defaults(u.near.block, u.near.params) } } } : {}) });
  }
  for (const other of markets.others) { gapSpans.push(...find(t, [read(other).folded.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")])); gap({ id: `market:${read(other).folded}`, words: other, name: "not a market of Sigma Lab" }); }
  // An answer to "do the rules turn around, or stay as written?" that was typed instead of tapped.
  // A question answers nothing, and "keep it short" or "long again, same rules" is about the side.
  const sideSaid = [ownSide.long, ownSide.short, ownSide.both, ownSide.sell, ownSide.noLong, ownSide.noShort].some(Boolean);
  const answered = base && nextQuestion(base)?.id === "turn" && !sideSaid && !isQuestion(own.original) ? turnAnswer(own, onlySame(own.original)) : null, onTurn = base ? rulesOnTurn(own) : undefined;
  if (answered) d = apply(d, { rules: answered }, "you");
  /** "Same rules" quoted for a rule or for a missing part is about the rules that are there. */
  const repeats = (words: unknown) => { const at = onTurn || answered ? r.quote(words) : null; return at !== null && onlySame(t.original.slice(at.start, at.end)); };
  const conditions = items(args.conditions).filter((x) => !repeats(x.words)), exits = items(args.exitWhen).filter((x) => !repeats(x.words)), sent = [...conditions, ...exits];
  /** Does another time rule of this call name one of these? */
  const elsewhere = (raw: Fields) => (list: readonly string[]) => sent.some((x) => x !== raw && x.block === "session" && r.quote(x.words) !== null && says(read(String(x.words)), list));
  /** "Close by the bell" is not about the "US session" of the rule to open on: the words of one rule never stand in for another's. */
  const taken = (raw: Fields) => (at: { start: number; end: number }) => sent.some((x) => { const own = x !== raw && x.block === raw.block ? r.quote(x.words) : null; return own !== null && own.start < at.end && own.end > at.start; });
  const blocks = new Set([...conditions, ...exits].map((c) => c.block));
  for (const raw of Array.isArray(args.unsupported) ? args.unsupported : []) {
    const words = isFields(raw) ? raw.words : raw, place = r.quote(words);
    if (!place || repeats(words) || gapSpans.some((s) => s.start < place.end && s.end > place.start)) continue;
    const quoted = read(t.original.slice(place.start, place.end)).original.slice(0, 80);
    // The model sometimes lists a part it has just mapped.
    const fields: Record<string, boolean> = { scan: isFields(args.scan), stop: args.stopPct !== undefined || args.stopAtr !== undefined, takeProfit: args.takeProfitPct !== undefined, trail: args.trailPct !== undefined, locks: Array.isArray(args.locks) && args.locks.length > 0 };
    const scans = (fields.scan && says(read(quoted), ["top ?\\d*", "scan", "quét"])) || IDEAS.some((i) => i.id !== "move" && i.also?.some((a) => fields[a]) && says(read(quoted), i.terms));
    // "Long when A crosses above B, short when it crosses below" on a card for both ways: every rule has its mirror.
    const other = comparison(quoted);
    if (args.direction === "both" && conditions.length > 0 && other.up !== other.down && says(read(quoted), ["long", "short", "buy", "sell", "mua", "bán"]) && nothingBut(quoted, DIRECTIONS)) continue;
    const its = marketsOf(read(quoted)), whole = (its.groupAt !== null && its.groupAt.end - its.groupAt.start >= quoted.length - 5) || (its.others.length === 0 && meaning(read(quoted.replace(/(?<!\p{L})(?:every|all|each|any|of|the|coins?|markets?|tokens?|except(?: for)?|but|excluding|other than|apart from|not|tất cả|mọi|các|đồng|con|thị trường|ngoại trừ|trừ|ra|không|only|just|chỉ)(?!\p{L})/giu, " "))) === 0)
      // The style of a card that has its rules: "trend follow TSLA daily".
      || (conditions.length > 0 && meaning(read(quoted.replace(/(?<![\p{L}\d])(?:trend(?:[ -]?follow(?:ing|er)?)?|mean[ -]reversion|scalp(?:ing)?|swing|momentum|play|setup|system|daily|hourly|\d+ ?[mhd]|theo xu hướng|lướt sóng|đánh)(?!\p{L})/giu, " "))) === 0);
    // "Cắt lỗ 5%" and "lãi 10% thì giữ lại 50% lãi" listed as missing beside the very fields that hold them.
    const inside = read(quoted), figures = numbersOf(inside).filter((x) => !x.quiet).map((x) => x.values[0]!), field = readingsOf(inside)[0], sentAs: Record<string, unknown> = { stop: args.stopPct ?? args.stopAtr, takeProfit: args.takeProfitPct, trail: args.trailPct, leverage: args.leverage, positions: args.maxPositions, maxEntriesPerDay: args.maxEntriesPerDay, dailyLossPct: args.dailyLossPct, drawdownStopPct: args.drawdownStopPct };
    if ((field && figures.length === 1 && (numberIn(sentAs[field.field]) === field.value || (sentAs[field.field] === undefined && field.unit === "pct" && ["stop", "takeProfit", "trail"].includes(field.field))) && nothingBut(quoted, FIELD_WORDS))
      || (figures.length === 2 && items(args.locks).some((l) => numberIn(l.at) === figures[0] && numberIn(l.keep) === figures[1]) && nothingBut(quoted, FIELD_WORDS))
      || (fields.scan && says(inside, ["each day", "every day", "daily", "mỗi ngày", "hàng ngày"]) && quoted.length <= 10)) continue;
    if (scans || whole || says(read(quoted), [...NO_STOP, ...NO_TARGET]) || IDEAS.some((i) => i.blocks.some((b) => blocks.has(b)) && says(read(quoted), i.terms)) || quoted.length < 3) continue;
    // "Avoid the US session", "in the morning", "don't hold over the weekend" listed as missing: a time window, for the way in or the way out.
    const over = (x: Fields) => { const at = r.quote(x.words); return at !== null && at.start < place.end && at.end > place.start; };
    if (nothingBut(quoted, TIME_WORDS) && !sent.some((x) => x.block === "session" && over(x))) {
      const rule = { block: "session", params: {}, words: quoted };
      (says(inside, ["close", "exit", "flat", "hold(?:ing)?", "keep", "đóng", "thoát", "giữ"]) ? exits : conditions).push(rule); sent.push(rule);
      continue;
    }
    if (base && d.entry.flat().some((c) => c.on && c.condition.block === "session") && says(inside, ["first", "last", "opening", "final", "đầu", "cuối"]) && numbersOf(inside).some((x) => x.hours !== undefined) && (nothingBut(quoted, PIECE) || (inside.bare && nothingBut(quoted, PIECE_BARE))) && !sent.some((x) => x.block === "session" && over(x))) {
      const rule = { block: "session", params: {}, words: quoted }; conditions.push(rule); sent.push(rule);
      continue;
    }
    gapSpans.push(place);
    gap({ id: `words:${read(quoted).folded.slice(0, 40)}`, words: quoted, name: "no rule for this yet" });
  }
  const inGap = (s: { start: number; end: number }) => gapSpans.some((g) => s.start < g.end && s.end > g.start);

  // Timeframe
  // "Từ 1h trở đi" is an hour: on a card, and inside the words of a time rule, candles change when the user names them or the model sends them.
  const timed = sent.flatMap((x) => { const at = x.block === "session" ? r.quote(x.words) : null; return at ? [at] : []; });
  const frames = timeframesOf(t, [...r.tokens]).filter((x) => !(base && args.timeframe === undefined && x.token && sent.some((c) => { const at = c.timeframe === x.value && c.timeframe !== undefined ? r.quote(c.words) : null; return at !== null && x.token!.start >= at.start && x.token!.end <= at.end; })))
    .filter((x) => x.framed || args.timeframe !== undefined || !(base || timed.some((s) => x.token && x.token.start >= s.start && x.token.end <= s.end))), known = frames.filter((x) => x.value && !(x.loose && rhythm) && (!x.loose || x.value === args.timeframe || conditions.some((c) => c.timeframe === x.value)));
  const wanted = known.find((x) => x.value === args.timeframe) ?? known[0];
  if (wanted?.value) { d.timeframe = wanted.value; mark("timeframe", wanted.raw); if (wanted.token) r.used.add(wanted.token); for (const x of known) if (x.value === wanted.value && x.token) r.used.add(x.token); }
  const odd = frames.find((x) => !x.value);
  if (odd?.token) {
    r.used.add(odd.token);
    const h = odd.token.hours!, closest = h < 0.6 ? "15m" : h <= 2 ? "1h" : h <= 12 ? "4h" : "1d";
    ask({ id: "timeframe", text: `There are no ${odd.raw} candles here. Which ones instead?`, options: (["15m", "1h", "4h", "1d"] as const).map((x): Option => ({ id: x, label: x === closest ? `${x} (nearest)` : x, edits: [{ set: "timeframe", value: x }] })) });
  }

  // Direction: the user's words decide; the model only says which reading of "sell" it had in mind.
  // Both groups are named: one is bought and the other sold, whatever the verbs.
  const side = groups?.strong != null && groups.weak !== null ? { long: true, short: true, both: true, mixed: false, sell: false, noLong: false, noShort: false } : ownSide.long || ownSide.short || ownSide.both || ownSide.sell || ownSide.noLong || ownSide.noShort ? ownSide : sidesOf(t), hadDirection = d.direction, instead = /(?<!\p{L})(?:(long|buy|mua)|(short|sell|bán)) (?:instead of|rather than|and not|not|thay (?:vì|cho)) (?:going )?(?:long|short|buy|sell|mua|bán)(?!\p{L})/iu.exec(own.original);
  const fromTo = base ? /(?<!\p{L})(long|short) (?:to|into|sang|thành|thanh|qua|->|→|=>) (?:a )?(long|short)(?!\p{L})/iu.exec(own.original) : null;
  // A card for both ways loses a side only when the user says it outright or the words and the model agree. Else it stays, and the side is asked:
  // "drop the long average", "stop shorting on weekends" and "bỏ lệnh short khi RSI > 70" are about something else.
  const two = hadDirection === "both", said = two ? [...own.original.matchAll(SIDE_GOES)] : [], dropped = (said.find((m) => !m[1])?.[2] ?? (two ? NO_SIDE.exec(own.original)?.[1] : undefined))?.toLowerCase(), oneSide = ONE_SIDE.test(own.original) && !isQuestion(own.original), cut = there && hadDirection === "both" && basket.drop && !groups ? basket.drop : null, wish = ["long", "short", "both"].includes(String(args.direction)) ? (args.direction as Direction) : null;
  const stays: Direction | null = !two ? null : dropped ? (/^(?:long|mua)/.test(dropped) ? "short" : "long") : cut ? ((cut.which === "weak") === (rankingOf(base!)!.condition.params.mode !== "against") ? "long" : "short")
    : side.both || side.mixed ? null : said.length > 0 ? null : side.short ? "short" : side.long && (wish !== null || oneSide) ? "long" : side.noShort !== side.noLong ? (side.noShort ? "long" : "short") : null;
  // "Skip the 2 weakest" on a card with five is not the side that goes, and "don't short on weekends" is not all of it.
  const outright = dropped !== undefined || (cut ? cut.sure && cut.count === rankingOf(base!)!.count : oneSide && !ownMarkets.named.length), more = Object.entries(args).some(([k, x]) => k !== "direction" && x !== undefined && !(Array.isArray(x) && !x.length));
  let sideOpen = false;
  const askSide = () => { sideOpen = true; ask({ id: "side", text: "Which way should it trade?", options: (["long", "short", "both"] as const).map((x): Option => ({ id: x, label: x === "long" ? "Long only" : x === "short" ? "Short only" : "Both ways", edits: [{ set: "direction", value: x, ...(onTurn ? { rules: onTurn } : {}) }] })) }); };
  if (instead && args.direction === (instead[1] ? "long" : "short")) d.direction = instead[1] ? "long" : "short";
  else if (stays !== null) { if (stays === wish || (wish === null && outright)) d.direction = stays; else if (wish !== "both" || outright || !more) askSide(); }
  // "Keep only the 5 strongest": the model reads a side in it that code does not.
  else if (two && !side.both && !side.mixed) { if (wish !== null && wish !== "both") askSide(); }
  else if (fromTo && fromTo[1]!.toLowerCase() === hadDirection && fromTo[2]!.toLowerCase() !== hadDirection) d.direction = fromTo[2]!.toLowerCase() as Direction;
  else if (side.both || (side.mixed && args.direction === "both")) d.direction = "both";
  else if (side.mixed) {
    // Both words are there, and neither the sentence nor the model says that both sides are meant.
    if (!base) { d.direction = null; d.leaning = args.direction === "short" ? "short" : "long"; }
    askSide();
  } else if (side.long && !(base && hadDirection)) d.direction = "long";
  else if (side.short) d.direction = base && hadDirection === "long" && args.direction === "both" ? "both" : "short";
  else if (base && side.long && (args.direction === "long" || args.direction === "both")) d.direction = args.direction;
  // "Never short" leaves one side.
  else if (side.noShort !== side.noLong && !side.long) d.direction = side.noShort ? "long" : "short";
  if (base && !two && d.direction === "both" && side.noShort !== side.noLong) d.direction = side.noShort ? "long" : "short";
  // "Sell it when it is one of the 5 weakest" closes a long here. The model reads it as a short of its own.
  if (!base && wish === "both" && side.sell && basket.reach && (d.direction === "long" || d.direction === "short")) askSide();
  // The other way round: "con nào rơi vào 5 coin yếu nhất thì bán" reads as a group to sell short, and the model trades one side.
  if (groups?.strong != null && groups.weak !== null && (wish === "long" || wish === "short") && (!groups.sure || (ownSide.sell && !ownSide.short))) askSide();
  if (d.direction !== hadDirection) { const to = d.direction; if (base && to) { d.direction = hadDirection; turnTo(d, to, onTurn); } mark("direction"); }
  const sellOpen = side.sell && !side.short && !side.both && !base;
  if (sellOpen && !side.long) {
    d.direction = null;
    ask({ id: "sell", text: 'What does "sell" mean here?', options: [{ id: "short", label: "Open a short", edits: [{ set: "direction", value: "short" }] }, { id: "both", label: "Trade both ways", edits: [{ set: "direction", value: "both" }] }, { id: "close", label: "Close a long", edits: [{ set: "direction", value: "long" }, { toExit: true }] }] });
    d.leaning = "short";
  }
  // The model may take "sell ETH when RSI is above 70" as a way out only; the question above settles which it is.
  if (sellOpen && !side.long && !conditions.length) conditions.push(...exits.splice(0));
  const cardSide = d.direction ?? d.leaning ?? "long";
  // "Buy when A, sell when B": B closes the long, also when the model listed it among the entry rules.
  if (side.sell && side.long && !side.short && !side.both) {
    const sells = find(t, ["sell", "sells", "bán"]), buys = find(t, ["buy", "long", "mua"]);
    for (const [i, raw] of [...conditions.entries()].reverse()) {
      const place = r.quote(raw.words), last = (list: readonly { start: number }[]) => Math.max(-1, ...list.filter((s) => place && s.start <= place.start).map((s) => s.start));
      if (place && !(READ in raw) && last(sells) > last(buys)) exits.push(...conditions.splice(i, 1));
    }
  }

  // "Close everything at 16:00" sent among the entry rules, "only on Mondays" sent as a way out: the verb of a time says which side it is on.
  const longSells = side.sell && side.long && !side.short && !side.both;
  const CLOSES = ["(?<!(?:the|at|us|ny|new york|market|daily|weekly|hourly|day|week|session|candle|bar|friday|before|after|until|till|by|on|\\d ?[mhdw]) )clos(?:e|es|ed|ing)", "exit(?:s|ed|ing)?", "get out", "flat(?:ten)?", "(?<!(?:stay|sit|keep) )out(?= (?:at|by|before|on))", "cash out", "take profits?",
    "(?:don'?t|do not|never|not|no) (?:hold|keep|stay)(?:ing)?", "(?<!(?:nến|giá|phiên) )đóng(?! (?:cửa|nến))", "thoát", "chốt", "(?:không|đừng) (?:giữ|ôm|để|cầm)", ...(cardSide === "short" ? ["cover", "buy ?back", "mua lại"] : longSells ? ["sells?", "(?<!quá )bán(?! khống)"] : [])];
  const OPENS = ["(?:buys?|buying)(?! ?back)", "long", "short", "enter(?:s|ing)?", "entr(?:y|ies)", "(?<!(?:the|at|us|ny|market|new york|session|after|before|until|till|by|on) )open(?:s|ing)?(?! (?:price|interest|positions?|trades?))", "mua(?! lại)", "(?:vào|mở) (?:lệnh|vị thế)"];
  const LIGHT = ["only", "just", "trades?", "trading", "chỉ", "đánh", "giao dịch"], KEEPS = ["(?<!(?:don'?t|not|never|no) )(?:hold(?:s|ing)?|keep)", "until", "till", "(?<!(?:không|đừng) )(?:giữ|ôm)", "đến khi", "tới khi"];
  const sideOfTime = (raw: Fields): "entry" | "exit" | null => {
    const at = raw.block === "session" ? r.quote(raw.words) : null;
    if (!at) return null;
    const quoted = read(t.original.slice(at.start, at.end)), lead = read(t.original.slice(0, at.start).replace(/^.*[,;:\n]|^.*\.(?=\s)/s, ""));
    const closes = says(quoted, CLOSES), opens = says(quoted, OPENS);
    if (closes || opens) return closes && opens ? null : closes ? "exit" : "entry";
    const last = (list: readonly string[]) => Math.max(-1, ...find(lead, list).map((x) => x.start)), c = last(CLOSES), o = last(OPENS);
    if (says(quoted, KEEPS) || last(KEEPS) > Math.max(c, o)) return null;
    return c > o ? "exit" : o > c || says(quoted, LIGHT) || last(LIGHT) >= 0 ? "entry" : null;
  };
  for (const [from, to, is] of [[conditions, exits, "exit"], [exits, conditions, "entry"]] as const) for (const raw of from.filter((x) => sideOfTime(x) === is)) {
    const at = r.quote(raw.words)!;
    from.splice(from.indexOf(raw), 1);
    if (!to.some((x) => { const own = x.block === "session" ? r.quote(x.words) : null; return own !== null && own.start < at.end && own.end > at.start; })) to.push(raw);
  }

  // "Buy SOL, oversold RSI" sent as the way in and, with the same words, as a way out nobody wrote: only the way in stands.
  // A stop, a target and a holding time have places of their own; any other word about closing keeps the rule, wherever it stands.
  const spanOf = (raw: Fields) => r.quote(raw.words), overlaps = (raw: Fields) => { const at = spanOf(raw); return at !== null && conditions.some((x) => { const own = x.block === raw.block ? spanOf(x) : null; return own !== null && own.start < at.end && own.end > at.start; }); };
  // A closing word inside a rule to open on ("breaks out"), or one that leads to another way out ("exit on Friday"), is spoken for.
  let left = t.original;
  const blank = (from: number, to: number) => { left = left.slice(0, from) + " ".repeat(Math.max(0, to - from)) + left.slice(to); };
  for (const x of conditions) { const at = spanOf(x); if (at && !/(?:close|exit|sell|flat|until|đóng|thoát|bán|chốt)/iu.test(left.slice(at.start, at.end))) blank(at.start, at.end); }
  for (const x of exits) { const at = spanOf(x); if (at && !overlaps(x)) blank(Math.max(0, at.start - 24), at.end); }
  const wayOut = says(read(left
    .replace(/(?:sell|exit|close|out|bán|ban|đóng|dong|thoát|thoat)(?: \p{L}+)? (?:at|for|with|when up|ở|khi lãi|khi lời)(?: (?:a|an|\p{L}+))? ?[+-]?\d+(?:[.,]\d+)? ?%/giu, " ")
    .replace(/(?:run|ran|sold|priced|figure|find|out)s? out|out of/giu, " ")
    .replace(/(?:stop[- ]?loss|stop|sl|take[- ]?profit|tp|target|(?:cắt|cat|dừng|dung) (?:lỗ|lo)|(?:chốt|chot) (?:lời|loi|lãi|lai))(?: (?:at|of|is|ở|là|tại))?[ :=]*[-+]?\d+(?:[.,]\d+)?/giu, " ")
    .replace(/(?:close|exit|sell|out|đóng|dong|thoát|thoat)(?: \p{L}+)? (?:after|sau) \d/giu, " ")),
  ["clos(?:e|ed|es|ing)", "exits?", "out", "until", "flat", "take ?profits?", "tp", "target", "đóng", "thoát", "chốt", "nghỉ", "(?:đến|tới) khi", ...(cardSide === "short" ? ["cover", "buy ?back", "mua lại"] : ["sells?", "(?<!quá )bán"])]);
  for (const raw of [...exits]) {
    const at = r.quote(raw.words), quoted = at ? read(t.original.slice(at.start, at.end)) : null;
    if (!at || !quoted || base || wayOut) continue;
    const twin = overlaps(raw);
    const high = ["over ?bought", "quá mua"], low = ["over ?sold", "quá bán"], opens = says(quoted, cardSide === "short" ? high : low);
    // "From oversold to overbought" is both ways.
    if (says(quoted, high) && says(quoted, low)) continue;
    const { up, down } = comparison(quoted.original);
    // "Turtle trading" names no direction: its way out belongs to the idea.
    if (twin && (opens || up !== down) && numbersOf(quoted).filter((x) => !x.quiet && x.hours === undefined).length < 2) exits.splice(exits.indexOf(raw), 1);
    else if (!conditions.length && opens) conditions.push(...exits.splice(exits.indexOf(raw), 1));
  }

  // Rules
  const tradedBy = Array.isArray(args.markets) ? args.markets : [];
  const trades = tradedBy.some(isMarket) ? tradedBy.filter(isMarket) : base && d.universe?.kind === "list" ? d.universe.symbols : markets.named.map((x) => x.symbol);
  // "The first Monday of the month": a card knows the days of a week only. The rule is named as missing, never every Monday.
  for (const list of [conditions, exits]) for (const raw of [...list]) {
    const place = raw.block === "session" ? r.quote(raw.words) : null, quoted = place ? t.original.slice(place.start, place.end) : "";
    if (place && says(read(quoted), NOT_WEEKLY)) { missing(quoted); list.splice(list.indexOf(raw), 1); }
  }
  const offered = offer ? read(offer) : null, agrees = offered !== null && nothingBut(own.original, YES) && says(offered, [...GOES, "without"]);
  // The fixed stop goes when it turns into a trailing one: "trail the stop 4%", "a trailing stop instead".
  const moves = numberIn(args.trailPct) !== undefined && !says(own, ["also", "too", "as well", "both", "thêm", "nữa", "cả hai"]) && (says(own, STOP_TRAILS) || says(own, ["instead", "replace", "thay"]));
  const fixes = !!base?.exit.trail && (numberIn(args.stopPct) !== undefined || numberIn(args.stopAtr) !== undefined) && says(own, ["instead", "replace", "thay"]) && !says(own, ["also", "too", "as well", "both", "thêm", "nữa", "cả hai"]);
  // The model takes a part away and the user names it: that is enough, whatever the verb ("kill the stop", "vứt stop đi"). "Tighten the stop" is another wish.
  const reworked = says(own, ["tight(?:er|en)", "wid(?:er|en)", "loosen", "looser", "raise", "lower", "bigger", "smaller", "larger", "double", "halve", "move", "nới", "siết", "tăng", "giảm", "gấp đôi", "rộng", "chặt"]) && !says(own, [...GOES, "without", "no", "không", "khỏi", "kill", "skip"]);
  const remove = base ? (Array.isArray(args.remove) ? args.remove : []).filter((x): x is string => typeof x === "string" && ((saysGone(own, x, base) && !(x === "stop" && numberIn(args.trailPct) !== undefined && says(own, ["add", "also", "too", "as well", "both", "thêm", "nữa", "cả hai"])) && !reworked) || (x === "stop" && moves) || (x === "trail" && fixes) || (agrees && saysGone(offered!, x, base)))) : [];
  // "Remove everything except the RSI": what the model takes away and the user does not name.
  const clears = says(own, [`(?:${GOES.join("|")})(?: (?!keep|giữ)\\S+)? (?:everything|all|the rest|the others?|tất cả|mọi thứ|hết|(?:phần |mấy cái )?còn lại)`, "keep only", "only keep", "chỉ giữ"])
    // "Only the RSI rule please", "just keep the RSI": a rule that stays is named, and the model takes the others away.
    || (base !== undefined && Array.isArray(args.remove) && says(own, ["only", "just", "nothing but", "chỉ", "mỗi"]) && base.entry.flat().filter((c) => c.on).some((c, i) => !(args.remove as unknown[]).includes(`rule${i + 1}`) && says(own, blockTerms(c.condition.block))));
  if (base && clears && Array.isArray(args.remove)) for (const x of args.remove) if (typeof x === "string" && !remove.includes(x)) {
    const m = /^rule ?(\d)$/.exec(x), c = m ? base.entry.flat().filter((y) => y.on)[Number(m[1]) - 1] : undefined, called = m ? (c ? blockTerms(c.condition.block) : null) : PARTS[x] ?? null;
    if (called && !says(own, called)) remove.push(x);
  }
  const mayRemove = moves || fixes || remove.length > 0 || says(t, [...GOES, "skip", "lose", "ditch", "forget", "scrap", "leave out", "without", "no", "not", "don'?t", "instead", "replace", "change", "không", "khỏi", "thôi", "đổi", "thay"]);
  // The model counts the rules as they stood before this message; taking one away moves the others.
  const numbered = d.entry.flatMap((s) => s.filter((c) => c.on).map((c) => c.condition)), sameRule = (a: Condition, b: Condition) => JSON.stringify(a) === JSON.stringify(b);
  if (base && mayRemove) d = removeParts(d, remove);
  // "Any day is fine": the days come off the hours of the card, and a rule that was only days goes.
  const parts = freeParts(own.original), anyDays = parts.some(everyDay), anyHours = parts.some(anyTime);
  if (base && (anyDays || anyHours)) {
    const at = d.entry.flatMap((s, i) => s.flatMap((c, j) => {
      if (!c.on || c.condition.block !== "session") return [];
      const p = c.condition.params, days = anyDays || (p.days as readonly string[]).length === DAYS.length, hours = anyHours || (p.fromHour === 0 && p.toHour === 24);
      return [{ path: `entry.${i}.${j}`, all: days && hours }];
    }));
    for (const x of at.reverse()) d = x.all ? apply(d, { drop: x.path }, "you") : [...(anyDays ? [["days", [...DAYS]]] as const : []), ...(anyHours ? [["fromHour", 0], ["toHour", 24]] as const : [])].reduce((now, [k, value]) => apply(now, { set: "at", path: `${x.path}.params.${k}`, value }, "you"), d);
    if (at.length) for (const x of [...conditions]) { const q = x.block === "session" ? r.quote(x.words) : null; if (x.block === "session" && (!q || (t.original.slice(q.start, q.end).length > 0 && freeParts(t.original.slice(q.start, q.end)).some((s) => everyDay(s) || anyTime(s)) && !r.tokens.some((n) => n.unit === "clock" && n.start >= q.start && n.end <= q.end)))) conditions.splice(conditions.indexOf(x), 1); }
  }
  const ruleIndex = (n: number): [number, number] | null => { const was = numbered[n - 1]; for (const [i, s] of d.entry.entries()) for (const [j, c] of s.entries()) if (was && c.on && sameRule(c.condition, was)) return [i, j]; return null; };
  const removedRules = new Set(mayRemove ? remove.flatMap((x) => { const m = /^rule ?(\d)$/.exec(x), c = m ? numbered[Number(m[1]) - 1] : undefined; return c ? [c.block] : []; }) : []);
  /** A rule that was just written again takes the open question about it along. */
  const about = (q: Question, path: string) => q.options.some((o) => o.edits.some((e) => "drop" in e && e.drop === path));
  const settle = (path: string) => { d.questions = d.questions.filter((q) => !about(q, path)); };
  /** Do these words say anything of the hours, or only days? */
  const ofHours = (s: string) => { let rest = s; for (const x of [...namedDays(s)].reverse()) rest = rest.slice(0, x.start) + " " + rest.slice(x.end); return /\d/.test(rest) || says(read(rest), [...US_OPEN, ...US_CLOSE, ...US_SESSION, ...ITS_OPEN, ...ITS_CLOSE, ...PART_OF_DAY, ...SOME_PIECE, "noon", "midday", "midnight", "trưa", "nửa đêm", "hours?", "minutes?", "later", "earlier", "tiếng", "giờ", "phút"]); };
  /** Is this another average, another length or another kind of candle than the rule on the card? A new level alone is the same rule. */
  const otherLine = (raw: Fields, had: Condition) => {
    const given = isFields(raw.params) ? raw.params : {}, keys = ["length", "fast", "slow", "period", "bars", "ma"];
    return keys.some((k) => given[k] !== undefined && had.params[k] !== undefined && given[k] !== had.params[k]) || (typeof raw.timeframe === "string" && raw.timeframe !== (had.timeframe ?? d.timeframe));
  };
  /** The words about this rule: its quote, out to the next comma, "and" or "but". "No, the 50 EMA": a word that corrects goes with what follows it. */
  const around = (raw: Fields) => {
    const at = r.quote(raw.words), s = t.original;
    if (!at) return own;
    const cut = /[,.;:!\n]|(?<!\p{L})(?:and|but|then|và|nhưng|rồi)(?!\p{L})/giu, stops = [...s.matchAll(cut)].map((m) => ({ start: m.index, end: m.index + m[0].length }));
    const from = Math.max(0, ...stops.filter((x) => x.end <= at.start).map((x) => x.end)), to = Math.min(s.length, ...stops.filter((x) => x.start >= at.end).map((x) => x.start));
    const lead = /(?<!\p{L})(?:no|nope|sorry|actually|nhầm|không|à)[ ,.]*$/iu.exec(s.slice(0, from));
    return read(s.slice(lead ? lead.index : from, to));
  };
  /** The side the rules of this card kept their words from, when it changed sides and they did not turn around. */
  const home = [...d.entry.flat(), ...d.signals].find((c) => c.wrote)?.wrote;
  /**
   * On such a card a rule is read the way its words say: the way the old rule of its kind reads first, then the other way,
   * when the first does not fit the words. Everywhere else there is one way.
   */
  const readBy = (raw: Fields, card: RuleCard, drop: () => void, first: boolean, was?: Condition, vietnam = false): { made: Made | null; wrote?: Direction } => {
    const as = (kept: boolean) => makeCondition(raw, r, { ...card, flip: kept }, was && kept ? turned(was) : was, vietnam), made = as(first);
    const fits = (m: Made | null) => m !== null && m.words !== null && !m.problem, sides = isBlock(raw.block) && blockDef(raw.block).sides;
    if (!home || !sides || fits(made)) return { made, ...(first && made && home ? { wrote: home } : {}) };
    drop();
    const other = as(!first);
    if (fits(other)) return { made: other, ...(first ? {} : { wrote: home }) };
    drop();
    return { made: as(first), ...(first ? { wrote: home } : {}) };
  };
  const alike = (a: unknown, b: Condition) => a === b.block || (String(a).startsWith("rsi_") && b.block.startsWith("rsi_"));
  const twice = new Set<Fields>();
  const kept: { c: DraftCondition; setup: number; replaces: [number, number] | null; /** The rule of the same kind on the card, when the words do not say whether it goes. */ beside?: [number, number]; problem?: Problem }[] = [];
  for (const raw of conditions.slice(0, 15)) {
    const same = base && isBlock(raw.block) ? d.entry.flatMap((s, i) => s.flatMap((c, j): [number, number][] => (c.on && c.condition.block === raw.block ? [[i, j]] : [])))[0] ?? null : null;
    // "Bỏ điều kiện RSI" sent as a removal and, with the same words, as a rule: it is gone.
    if (isBlock(raw.block) && removedRules.has(raw.block)) { const at = r.quote(raw.words); if (!at || !r.tokens.some((x) => !x.quiet && x.start >= at.start && x.end <= at.end)) continue; }
    // "Also above the 200 EMA" on a card with the 20 EMA: another line is another rule. A rule goes only when the words change it or the model names it.
    const pointed = ruleIndex(numberIn(raw.replaces) ?? 0), had = (pointed ?? same) ? d.entry[(pointed ?? same)![0]]![(pointed ?? same)![1]]!.condition : null;
    const piece = around(raw), adds = says(piece, ["also", "too", "as well", "add", "plus", "another", "thêm", "nữa", "cả", "cũng"]);
    const changes = says(piece, ["change", "switch", "make", "use", "replace", "swap", "instead", "only", "just", "not", "actually", "rather", "sorry", "no", "đổi", "thay", "chuyển", "sửa", "dùng", "chỉ", "thôi", "thành", "nhầm"]);
    const another = had !== null && had.block === raw.block && raw.block !== "session" && otherLine(raw, had) && (adds || (!changes && pointed === null));
    const replaces = base && !another ? (pointed ?? same) : null;
    const before = [...r.used], drop = () => { for (const x of [...r.used]) if (!before.includes(x)) { r.used.delete(x); r.inRules.delete(x); } };
    const rule = { timeframe: d.timeframe, side: cardSide, markets: tradedBy, trades, elsewhere: elsewhere(raw), taken: taken(raw) }, was = replaces ? d.entry[replaces[0]]![replaces[1]]! : null;
    // "Make it short, same rules: RSI below 70" writes the rule of the card once more. It stays, and so does the question about it.
    if (was?.carried && alike(raw.block, was.condition)) { const again = makeCondition(raw, r, { ...rule, flip: true }, was.condition); if (again?.words && !again.problem && sameRule(again.condition, turned(was.condition))) { twice.add(raw); continue; } drop(); }
    const { made, wrote } = readBy(raw, rule, drop, was?.wrote !== undefined && alike(raw.block, was.condition), was?.condition, was?.assumed?.includes("Vietnam time is UTC+7"));
    // A rule that is not taken leaves its numbers unread, so they are asked about.
    if (!made) { drop(); continue; }
    if (made.left) missing(made.left);
    // A rule on the card that the model only repeats is not a change.
    if (replaces && !made.words) { drop(); continue; }
    // The model repeats a rule of the card under words about something else ("run it on SOL only").
    if (replaces && made.condition.block !== "session" && made.problem?.id.startsWith("reads:") && sameRule(made.condition, d.entry[replaces[0]]![replaces[1]]!.condition)) { twice.add(raw); continue; }
    // "The high or low" sent as two rules: "or low" alone says nothing that the rule does not.
    const said = r.quote(raw.words);
    if (made.words && said && meaning(read(t.original.slice(said.start, said.end))) < 2) twice.add(raw);
    const setup = Math.min(2, Math.max(0, (numberIn(raw.setup) ?? 1) - 1));
    if (kept.some((k) => k.setup === setup && k.c.condition.block === made.condition.block && JSON.stringify(k.c.condition) === JSON.stringify(made.condition))) { twice.add(raw); continue; }
    kept.push({ c: { condition: made.condition, on: made.words !== null, source: made.words !== null ? "you" : "sigma", ...(made.words ? { words: made.words } : {}), ...(made.assumed.length ? { assumed: made.assumed } : {}), ...(wrote ? { wrote } : {}) }, setup, replaces, ...(another && !(adds && !changes && pointed === null) ? { beside: (pointed ?? same)! } : {}), ...(made.problem ? { problem: made.problem } : {}) });
  }
  for (const k of kept) {
    let place: [number, number], open: Question[] = [];
    // "Tuesdays and Thursdays only" while the hours are still asked: the days change, and the question about the hours stays.
    if (k.replaces) {
      const old = d.entry[k.replaces[0]]![k.replaces[1]]!.condition, now = k.c.condition, path = `entry.${k.replaces[0]}.${k.replaces[1]}`;
      if (!k.problem && old.block === "session" && now.block === "session" && ["fromHour", "toHour", "zone"].every((x) => old.params[x] === now.params[x]) && !ofHours(k.c.words ?? ""))
        open = d.questions.filter((q) => about(q, path) && ofHours(/^You wrote "(.*?)"/.exec(q.text)?.[1] ?? "")).map((q) => ({ ...q, text: q.text.replace(/(?<=Here this rule reads: ).*(?=\. Keep it\?$)/, () => conditionText(now, { timeframe: d.timeframe, direction: cardSide })), options: q.options.map((o) => ({ ...o, edits: o.edits.map((e) => ("set" in e && e.set === "at" && e.path === `${path}.params.days` ? { ...e, value: now.params.days! } : e)) })) }));
    }
    if (k.replaces) { d.entry[k.replaces[0]]![k.replaces[1]] = k.c; place = k.replaces; }
    else {
      const i = Math.min(k.setup, d.entry.length), setup = d.entry[i] ?? (d.entry[i] = []);
      if (setup.length >= 5) { missing(k.c.words ?? conditionText(k.c.condition, { timeframe: d.timeframe, direction: cardSide })); continue; }
      setup.push(k.c); place = [i, setup.length - 1];
    }
    if (k.replaces) settle(`entry.${place[0]}.${place[1]}`);
    if (k.problem) askRule(asked(k.problem, `entry.${place[0]}.${place[1]}`, k.c, d));
    for (const q of open) ask(q);
    // "EMA 50" on a card with the 20 EMA: beside it, or in its place? The words do not say.
    if (k.beside) askRule({ id: `both:${k.c.condition.block}`, text: `The card already had this rule: ${conditionText(d.entry[k.beside[0]]![k.beside[1]]!.condition, { timeframe: d.timeframe, direction: cardSide })}. Keep both?`, options: [
      { id: "both", label: "Keep both", edits: [{ accept: `entry.${place[0]}.${place[1]}` }] }, { id: "new", label: "Only the new one", edits: [{ drop: `entry.${k.beside[0]}.${k.beside[1]}` }] }, { id: "old", label: "Only the old one", edits: [{ drop: `entry.${place[0]}.${place[1]}` }] }] });
  }
  for (const raw of exits.slice(0, 3)) {
    // "Buy when A, sell when B" sent with both halves as a way out: the half that says buy opens the long.
    const said = r.quote(raw.words), half = said ? read(t.original.slice(said.start, said.end)) : null;
    if (half && side.sell && side.long && d.direction === "long" && says(half, ["buy", "long", "mua"]) && !says(half, ["sell", "bán", "close", "exit", "đóng", "thoát"])) continue;
    const before = [...r.used], drop = () => { for (const x of [...r.used]) if (!before.includes(x)) { r.used.delete(x); r.inRules.delete(x); } };
    const { made, wrote } = readBy(raw, { timeframe: d.timeframe, side: opposite(cardSide), markets: tradedBy, trades, exit: true, elsewhere: elsewhere(raw), taken: taken(raw) }, drop, d.signals.some((s) => s.wrote && s.condition.block === raw.block));
    if (!made?.words) continue;
    if (made.left) missing(made.left);
    const def = blockDef(made.condition.block);
    // "Sell when RSI is above 70" on a long card is the rule's short side. "At 21:00", "when ADX is above 40" have no sides: they close while true.
    const is: ExitCondition["is"] = def.decides(made.condition.params) ? "opposite" : def.sides || made.ends ? "gone" : "holds";
    if (is === "gone" && def.kind === "event") continue;
    const condition: ExitCondition = { ...made.condition, is }, old = d.signals.findIndex((s) => s.condition.block === condition.block);
    const signal = { condition, source: "you" as const, words: made.words, ...(made.assumed.length ? { assumed: made.assumed } : {}), ...(wrote ? { wrote } : {}) };
    if (old >= 0) d.signals[old] = signal; else if (d.signals.length < 3) d.signals.push(signal);
    const path = `exit.when.${old >= 0 ? old : d.signals.length - 1}`;
    settle(path);
    if (made.problem) askRule(asked({ ...made.problem, id: `exit-${made.problem.id}` }, path, made, d));
  }
  const ranked = rankingOf(d);
  {
    const side = d.direction ?? cardSide, from = ranked?.condition.params, markets = { universe: d.universe ?? { kind: "list" as const, symbols: COINS } };
    /** Puts a way out on the card in the place of the one of its kind. */
    const close = (x: { count: number | null; which: "strong" | "weak" | null; start: number; end: number }, is: "gone" | "opposite", words: string | undefined, place = -1) => {
      // Leaving is about the group a position is in, reaching about the other one: a long leaves the strong and reaches the weak.
      const usual = (x.which === "strong") === ((side === "long") === (is === "gone")), mode = x.which === null || side === "both" ? from?.mode ?? "with" : usual ? "with" : "against";
      const token = x.end > 0 && !from ? r.tokens.find((y) => y.hours !== undefined && isBack(t, x, y)) : undefined, hours = from?.hours ?? token?.hours ?? 336;
      const condition: ExitCondition = { block: "top_bottom", params: { count: x.count ?? (ranked ? wider(ranked.count, markets) : 5), hours, measure: from?.measure ?? "move", mode }, is }, at = place >= 0 ? place : d.signals.findIndex((s) => s.condition.block === "top_bottom" && s.condition.is === is);
      const signal: DraftSignal = { condition, source: "you", ...(words ? { words } : {}), ...(!from && !token ? { assumed: ["14 days"] } : {}) };
      if (token) { r.used.add(token); r.inRules.add(token); }
      if (at >= 0) d.signals[at] = signal; else if (d.signals.length < 3) d.signals.push(signal);
      settle(`exit.when.${at >= 0 ? at : d.signals.length - 1}`);
    };
    // The model's own rule for it, "close when it is not strong any more", in words that code does not know.
    const at = d.signals.findIndex((s) => s.condition.block === "top_bottom" && s.condition.is === "opposite" && s.source === "you" && !base?.signals.some((x) => x.words === s.words && x.condition.is === "opposite")), theirs = d.signals[at];
    if (theirs) close({ count: theirs.assumed?.some((x) => x.startsWith("the first")) ? null : Number(theirs.condition.params.count), which: null, start: 0, end: 0 }, "gone", theirs.words, at);
    if (theirs && theirs.words && says(read(theirs.words), blockTerms("top_bottom"))) askRule(asked({ id: "exit-reads:top_bottom", text: `You wrote "${theirs.words}". Here it closes when ${conditionText({ ...d.signals[at]!.condition, block: "top_bottom" }, { timeframe: d.timeframe, direction: side }).replace(/^it is /, "it is no longer ").replace(/, ranked daily at 00:00 UTC/, "")}. Keep it?`, options: [] }, `exit.when.${at}`, d.signals[at]!, d));
    if (basket.leave) close(basket.leave, "gone", t.original.slice(basket.leave.start, basket.leave.end));
    if (basket.reach) close(basket.reach, "opposite", t.original.slice(basket.reach.start, basket.reach.end));
    // Words and model disagree about opening and closing: it is a way out on the card, and the user is asked.
    if (basket.doubt && (basket.doubt.is || ranked || d.entry.some((x) => x.some((c) => c.on)))) {
      const x = basket.doubt, words = t.original.slice(x.start, x.end), is = x.is ? (x.is === "leave" ? "gone" : "opposite") : side === "both" || (x.which === "strong") === (side === "long") ? "gone" : "opposite";
      if (!x.is) close(x, is, words);
      const i = d.signals.findIndex((s) => s.condition.block === "top_bottom" && s.condition.is === is && s.words === words), text = rowsOf(d).find((row) => row.path === `exit.when.${i}`)?.text;
      if (i >= 0 && text) askRule(asked({ id: "exit-reads:top_bottom", text: `You wrote "${words}". Here it closes when ${text.charAt(0).toLowerCase()}${text.slice(1)}. Keep it?`, options: [] }, `exit.when.${i}`, d.signals[i]!, d));
    }
    // "Rank again every day" is an answer to when it closes: as soon as it is not one of them.
    if (ranked && rhythm?.again && !d.signals.some((s) => s.condition.block === "top_bottom")) close({ count: ranked.count, which: null, ...rhythm.spans[0]! }, "gone", t.original.slice(rhythm.spans[0]!.start, rhythm.spans[0]!.end));
    // "Out of all 30".
    for (const x of r.tokens) if ([...spans, ...(spans.length ? basket.named : [])].some((s) => x.start >= s.start && x.end <= s.end) || (groups && x.unit === null && x.values.includes(COINS.length))) r.used.add(x);
  }
  if (ranked) {
    if (rhythm?.days != null && rhythm.days !== 1) { const s = rhythm.spans.at(-1)!; ask({ id: "rhythm", text: `You wrote "${t.original.slice(s.start, s.end)}". The markets are ranked once a day, at 00:00 UTC. Keep that?`, options: [{ id: "daily", label: "Yes, once a day", edits: [] }, { id: "drop", label: "Remove the rule", edits: [{ drop: ranked.path }] }] }); }
    if (groups?.strong != null && groups.weak !== null && groups.strong !== groups.weak) ask({ id: "groups", text: `Both groups have the same number here. ${groups.strong} or ${groups.weak} on each side?`, options: [groups.strong, groups.weak].map((x): Option => ({ id: `${x}`, label: x === 1 ? "The strongest and the weakest" : `${x} strongest and ${x} weakest`, edits: [{ set: "at", path: `${ranked.path}.params.count`, value: x }] })) });
  }
  if (!base && d.origin.timeframe?.source === "default") {
    const all = d.entry.flat().filter((c) => c.on).map((c) => c.condition), windows = [...all.map((c) => (c.block === "session" ? c.params : null)), ...d.signals.map((s) => (s.condition.block !== "session" ? null : s.condition.is === "gone" ? outside(s.condition.params) : s.condition.params))];
    const width = Math.min(24, ...windows.flatMap((p) => (p ? [(Number(p.toHour) - Number(p.fromHour) + 24) % 24 || 24] : [])));
    d.timeframe = all.length > 0 && all.every((c) => c.timeframe === "1d") ? "1d" : width < 4 ? "15m" : "4h";
    if (d.timeframe === "1d") for (const c of d.entry.flat()) if (c.condition.timeframe === "1d") { const { timeframe: _, ...rest } = c.condition; c.condition = rest; }
  }

  // Exits and size: our own reading of the number next to its keyword comes first, the model's field second.
  // A number of an earlier message ("at 10x, when am I liquidated?") counts only when the model sent that field too.
  const first = (field: Reading["field"], given: unknown) => r.readings.find((x) => x.field === field && !inGap(x.token) && (x.token.start < edge || numberIn(given) !== undefined));
  const differ: { label: string; ours: string; theirs: string; edit: Edit }[] = [];
  // "Stop loss 10% of margin", "tp 20% ROE": the words after the number say what it is a percent of.
  const inMargin = r.readings.some((x) => ["stop", "takeProfit", "trail"].includes(x.field) && x.unit === "pct" && (OF_MARGIN.test(t.folded.slice(x.token.end)) || /^ ?\(?(?:on |of )?ROI(?![A-Za-z])/.test(t.original.slice(x.token.end))));
  const ofMargin = (x: NumberToken) => OF_MARGIN.test(t.folded.slice(x.end)) || /^ ?\(?(?:on |of )?ROI(?![A-Za-z])/.test(t.original.slice(x.end)), ofPrice = (x: NumberToken) => /^ ?\(?(?:(?:of|on|from|the|my|theo|cua|tren|tinh|so voi) )*(?:price|entry|gia)(?!\p{L})/u.test(t.folded.slice(x.end));
  // "Stop 2% of price, take profit 50% ROE": each number keeps its own measure, and the card is written in percent of the price.
  const mixed = inMargin && r.readings.some((x) => ["stop", "takeProfit", "trail"].includes(x.field) && x.unit === "pct" && ofPrice(x.token));
  const marginSaid = !inMargin && args.percentOf === "margin" && says(read(t.original.replace(/(?:\$ ?\d[\d.,]*|\d[\d.,]* ?(?:\$|usdc|usdt|usd|dollars?|đô))(?: of)? (?:margin|ký quỹ)|(?:margin|ký quỹ)(?: of| là)? \$? ?\d[\d.,]*(?! ?%)/giu, " ")), ["margin", "roe", "pnl", "ký quỹ"]), percents: { field: "stop" | "takeProfit" | "trail"; value: number }[] = [];
  const percent = (field: "stop" | "takeProfit" | "trail", given: unknown) => {
    const ours = first(field, given), theirs = numberIn(given);
    // "sl 2" has no percent sign: it counts as one when the model read it that way too, else it is asked.
    const token = ours?.unit === "pct" || (ours?.unit === null && theirs !== undefined && near(theirs, ours.value)) ? ours.token : null;
    if (token) {
      r.used.add(token);
      if (theirs !== undefined && !near(theirs, ours!.value) && r.ground(theirs, "pct", "again")) differ.push({ label: NAMED[field]!.label, ours: `${ours!.value} %`, theirs: `${theirs} %`, edit: NAMED[field]!.edit(theirs) });
      setPercent(field, ours!.value, r.clause(token), mixed && ofPrice(token));
    } else if (theirs !== undefined && ours?.unit !== "atr") { const g = r.ground(theirs, "pct", { field }); if (g) setPercent(field, theirs, r.clause(g), mixed && !ofMargin(g)); }
  };
  const setPercent = (field: "stop" | "takeProfit" | "trail", value: number, words: string, price: boolean) => {
    const lev = leverageOf(d.sizing), x = inMargin && !price ? (d.exit.unit === "margin" ? value : value / lev) : inUnit(value, d);
    const n = Math.round(x * 1000) / 1000;
    percents.push({ field, value });
    d.exit = { ...d.exit, ...(field === "stop" ? { stop: { pct: n } } : field === "takeProfit" ? { takeProfit: n } : { trail: { pct: n, ...(d.exit.trail?.after ? { after: d.exit.trail.after } : {}) } }) };
    mark(`exit.${field}`, words);
  };
  // Leverage before the exits, because a percent of margin depends on it.
  const single = (field: "leverage" | "marginPct" | "marginUsd" | "riskPct" | "positions", given: unknown, kind: Kind, needs?: readonly string[]): number | null => {
    const ours = first(field, given), theirs = numberIn(given);
    if (ours) {
      r.used.add(ours.token);
      if (theirs !== undefined && !near(theirs, ours.value) && NAMED[field] && r.ground(theirs, kind, "again")) differ.push({ label: NAMED[field].label, ours: String(ours.value), theirs: String(theirs), edit: NAMED[field].edit(theirs) });
      return ours.value;
    }
    // "Top 5 coins" is no leverage of 5: without a word for it nearby the model's number does not count.
    return theirs !== undefined && (!needs || says(t, needs)) && r.ground(theirs, kind, { field }) ? theirs : null;
  };
  // Markets, before the sizes: the five of "top 5" is theirs.
  const oldMarkets = d.questions.find((q) => q.id === "markets"), universeBefore = JSON.stringify(d.universe), nowOn = base?.universe ? candidates({ universe: base.universe }) : [];
  // "When" inside a sentence begins a rule and asks nothing. "Sao bỏ cổ phiếu rồi?" asks why a kind is gone and takes none out, unless the model read it so.
  const asksOnly = !!base && isQuestion(own.original.replace(/(?<=\S\s+)when(?!\p{L})|^when(?! (?:do|does|did|will|is|are|can|should|would)(?!\p{L}))(?!\p{L})/giu, " "));
  const asksWhy = asksOnly && markets.gone.length > 0 && !(Array.isArray(args.markets) && args.markets.length > 0 && !args.markets.some((x) => markets.gone.includes(x as MarketSymbol))), leftOut = (x: MarketSymbol) => markets.excluded.includes(x) && !(asksWhy && markets.gone.includes(x));
  // "Add HYPE, only in US hours": the "only" is not about the coins. "Switch BTC to long only" is about them when the model lists them too.
  const added = markets.named.some((x) => /(?<!\p{L})(?:add|adding|include|also|plus|thêm|them)(?: \p{L}+){0,2} \$?$/u.test(t.plain.slice(Math.max(0, x.start - 24), x.start)));
  const only = !added && says(read(Array.isArray(args.markets) ? t.original : t.original.replace(/(?<!\p{L})(?:(?:long|short|buy|sell)s? only|only (?:long|short|buy|sell)|(?:chỉ|chi) (?:đánh |vào )?(?:long|short|mua|bán|ban))(?!\p{L})/giu, " ")), ["mỗi (?:con |đồng |mã )?\\p{L}+ thôi", "mỗi mình", "một mình", "\\d+ (?:coins?|markets?|con|mã|đồng) thôi", "duy nhất", "nothing but", "solely", "only", "just", "chỉ", "instead", "switch to", "change to", "đổi sang", "chuyển sang", "thay bằng", "(?:replace|swap|switch|change|exchange) (?:both|all|them|everything|it|these|those|the (?:coins?|markets?|list))(?: of them)? (?:with|for|to|into)", "thay (?:hết|cả hai|cả|tất cả|toàn bộ|chúng)(?: \\p{L}+)? bằng"]);
  const asFilter = new Set([...d.entry.flat().map((c) => c.condition.symbol), ...d.signals.map((s) => s.condition.symbol)].filter((x) => x !== undefined));
  const traded = [...new Set(markets.named.map((x) => x.symbol))].filter((s) => !leftOut(s) && (!asFilter.has(s) || (Array.isArray(args.markets) && args.markets.includes(s))));
  // "All 30 coins" may stand on the card as a scan that leaves nobody out: "add gold" goes next to them, and does not take their place.
  const picks = d.universe?.kind === "scan" ? d.universe : null, picksAll = picks !== null && picks.minVolumeUsd === undefined && picks.minOpenInterestUsd === undefined && picks.top >= COINS.length - (picks.exclude?.length ?? 0);
  const beyond = traded.length > 0 && (added || traded.every((x) => MARKETS[x].kind !== "crypto")) && !only, held: readonly MarketSymbol[] = d.universe?.kind === "list" ? d.universe.symbols : picksAll && beyond ? candidates({ universe: d.universe! }) : [], sentList = Array.isArray(args.markets) ? args.markets.filter(isMarket) : null, lists = (all: readonly MarketSymbol[]) => sentList !== null && all.every((x) => sentList.includes(x));
  // Kinds of markets ("all coins", "gold and stocks"). A name that is only in a rule does not take their place: "all coins when BTC is above its average".
  const kindAt = markets.groupAt, aboutKind = kindAt && !(base && (closesKind(t, kindAt) || besideTheList(t, kindAt))) && !(!base && closesKind(t, kindAt) && traded.length > 0) ? markets.group : null;
  if (aboutKind || markets.about.length) for (const x of [...markets.about.filter((y) => aboutKind || !sentList?.includes(y)), ...(aboutKind ? markets.swapped : [])]) if (traded.includes(x)) traded.splice(traded.indexOf(x), 1);
  const apart = aboutKind && markets.every && !markets.over ? markets.rest.filter((x) => !asFilter.has(x)) : [], union = (...all: (readonly MarketSymbol[])[]) => MARKET_SYMBOLS.filter((x) => all.some((l) => l.includes(x))), same = (a: readonly MarketSymbol[], b: readonly MarketSymbol[]) => a.length === b.length && a.every((x) => b.includes(x));
  // The model's list. Its coins may stand in a scan and only the rest in the list ("all coins including gold").
  const byRank = says(t, ["top", "best", "most", "highest", "biggest", "largest", "đứng đầu", "nhất"]), modelList = sentList && (isFields(args.scan) && !byRank ? union(sentList, COINS.filter((x) => !leftOut(x))) : union(sentList));
  const pick = (id: string, symbols: readonly MarketSymbol[]): Option => ({ id, label: listName(symbols), edits: [{ set: "universe", value: { kind: "list", symbols } }] });
  // "All" of a kind and something else in another place ("all coins. I like NVDA"): the model's list tells what is meant, else the user.
  const readings = aboutKind && apart.length ? [aboutKind, union(aboutKind, apart), aboutKind.filter((x) => !apart.includes(x))] : [], settled = modelList ? readings.find((x) => x.length > 0 && (same(x, modelList) || (base && x.length > modelList.length && same(x, union(nowOn, modelList))))) : undefined;
  const kind = !aboutKind ? null : apart.length ? settled ?? null : aboutKind, every = kind !== null && markets.every;
  if (aboutKind && !kind && !asksOnly) ask({ id: "markets", text: "Which markets should it trade?", options: [pick("names", apart), ...readings.filter((x, i) => x.length > 0 && !readings.slice(0, i).some((y) => same(x, y))).map((x, i) => pick(["kind", "both", "without"][readings.indexOf(x)] ?? `list${i}`, x))] });
  for (const x of markets.odd) missing(t.original.slice(x.start, x.end));
  if (every) for (const x of r.tokens) if (markets.counts.some((c) => x.start >= c.start && x.end <= c.end)) r.used.add(x);
  const beside = kindAt ? { before: t.plain.slice(Math.max(0, kindAt.start - 40), kindAt.start), after: t.plain.slice(kindAt.end) } : { before: "", after: "" };
  const alsoKind = !!base && (markets.too || ADDS_KIND.test(beside.before) || TOO.test(beside.after) || (PUT.test(beside.before) && /^ (?:vào|vao|in)(?!\p{L})/u.test(beside.after)));
  const onlyKind = /(?<!\p{L})(?:only|just|chỉ|chi)(?: \p{L}+){0,2} $/u.test(beside.before) || /^ ?(?:only|alone|instead|thôi|thoi)(?!\p{L})/u.test(beside.after);
  // A scan takes coins only. "Top 5 stocks by volume" has no rule, and "all coins and stocks" is no scan whatever the model sends.
  const wide = kind !== null && kind.some((x) => MARKETS[x].kind !== "crypto"), scan = isFields(args.scan) && !wide ? args.scan : null;
  if (wide && isFields(args.scan)) {
    const top = numberIn(args.scan.top), place = top !== undefined && top < kind.length && byRank ? r.ground(top, "count", { field: "top" }) : null;
    if (place && kindAt) missing(t.original.slice(Math.min(place.start, kindAt.start), Math.max(place.end, kindAt.end)));
  }
  const swapped = base ? markets.swapped.filter((x) => held.includes(x)) : [], into = traded.filter((x) => !swapped.includes(x));
  /** The list with a kind: next to what is there, in the place of what goes, or alone. */
  const withKind = (all: readonly MarketSymbol[]): MarketSymbol[] => {
    const stay = alsoKind || (swapped.length > 0 && !only) ? nowOn.filter((x) => !swapped.includes(x) && !leftOut(x)) : [];
    return [...stay, ...all.filter((x) => !stay.includes(x))];
  };
  const whichOnes = "Which markets should it trade?", keep: Option = { id: "keep", label: nowOn.length > 4 || picks ? "Keep the markets it has" : `Keep ${nowOn.join(", ")}`, edits: [] };
  /**
   * What a kind does to a card that has markets. It changes them without a question only when the words are plain, or when
   * the model read the same list. When the two differ it is asked, and a kind that is only spoken of changes nothing.
   */
  const ofKind = (): "changed" | "asked" | null => {
    // Two kinds in different places ("all US stocks, next to my coins"): only the model's list can tell.
    if (base && !aboutKind && modelList && markets.either.length > 1 && !same(modelList, nowOn)) for (const x of [...markets.either, ...markets.either.map((e) => union(nowOn, e)), union(...markets.either)]) if (same(x, modelList)) { d.universe = { kind: "list", symbols: modelList }; return "changed"; }
    if (!base || !kind?.length || (ranked && markets.coins)) return null;
    const all = withKind(kind), next = union(nowOn, kind), told = every || onlyKind || alsoKind || swapped.length > 0 || RUN_ON.test(beside.before), set = (symbols: readonly MarketSymbol[]) => { d.universe = { kind: "list", symbols }; return "changed" as const; };
    // A question or a limit with the same list from the model: "can I trade stocks?", "max 1 position in any coin".
    const doubt = !markets.plain.changed ? LIMITS.test(beside.before) : asksOnly && !every;
    if (modelList && same(modelList, union(all)) && !same(modelList, nowOn)) { if (!doubt) return set(all); ask({ id: "markets", text: whichOnes, options: [pick("words", all), keep] }); return "asked"; }
    if (modelList && !markets.plain.changed && same(modelList, next) && !same(next, nowOn)) return set([...nowOn, ...kind.filter((x) => !nowOn.includes(x))]);
    if (told && markets.plain.changed && !asksOnly) {
      if (picks && !picksAll && alsoKind) { ask({ id: "markets", text: "The card picks its coins by a scan, and a scan takes no other market. What should it trade?", options: [pick("replace", kind), { id: "keep", label: "Keep the scan", edits: [] }] }); return "asked"; }
      // "Only stocks" on a card with two of them, "run it on coins" on one with three: those, or all there are?
      const some = nowOn.filter((x) => kind.includes(x));
      if (every || swapped.length || !some.length || some.length === kind.length) return set(all);
      // "Only buy stocks when RSI is below 30" on a card with two of them is about the rule.
      if (!markets.sole && some.length === nowOn.length && !alsoKind) return null;
      ask({ id: "markets", text: "Which of them should it trade?", options: [pick("all", all), alsoKind || some.length === nowOn.length ? { ...keep, label: some.length === nowOn.length && nowOn.length <= 4 ? `Only ${some.join(", ")}` : keep.label } : { ...pick("keep", some), label: some.length > 4 ? `Only the ${some.length} on the card` : `Only ${some.join(", ")}` }] });
      return "asked";
    }
    const differs = modelList !== null && !same(modelList, nowOn);
    if (!told || (!differs && (!alsoKind || modelList || asksOnly || same(all, nowOn)))) return null;
    ask({ id: "markets", text: whichOnes, options: [pick("words", all), ...(differs ? [pick("model", modelList)] : []), keep] });
    return "asked";
  };
  const went = scan && kind && !base ? null : ofKind(), unsure = base && markets.gone.length > 0 && modelList !== null && same(modelList, nowOn) && nowOn.some(leftOut) && !nowOn.every(leftOut);
  // "Stop 5% on BTC and all stocks": the names of a list that changes nothing change nothing either.
  if (base && kind && !went) for (const x of [...traded]) if (kind.includes(x)) traded.splice(traded.indexOf(x), 1);
  if (went) {
    // Decided above.
  } else if (unsure) {
    // The words take a kind out, and the model left the list as it is.
    ask({ id: "markets", text: whichOnes, options: [pick("without", nowOn.filter((x) => !leftOut(x))), keep] });
  } else if (scan && (says(t, ["top", "best", "most", "highest", "scan", "quét", "lọc", "filter", "đứng đầu", "nhất"]) || (kind && (!base || markets.plain.changed)))) {
    const top = numberIn(scan.top), rankBy = ["volume", "open_interest", "change", "funding"].includes(String(scan.rankBy)) ? (scan.rankBy as "volume") : "volume";
    const least = (key: string) => { const v = numberIn(scan[key]); return v !== undefined && r.ground(v, "usd", { field: key }) ? v : undefined; };
    const volume = least("minVolumeUsd"), interest = least("minOpenInterestUsd");
    // "Top 10 alts by volume" picks among the alts.
    const out = COINS.filter((x) => leftOut(x) || (kind !== null && kind.length > 3 && !kind.includes(x)) || (Array.isArray(scan.exclude) && scan.exclude.includes(x) && markets.named.some((m) => m.symbol === x)));
    d.universe = { kind: "scan", top: top !== undefined && Number.isInteger(top) && top >= 1 && top <= 30 && r.ground(top, "count", { field: "top" }) ? Math.min(top, COINS.length - out.length) : COINS.length - out.length, rankBy, ...(volume ? { minVolumeUsd: volume } : {}), ...(interest ? { minOpenInterestUsd: interest } : {}), ...(out.length ? { exclude: out } : {}) };
    // A scan takes the head of a list. "The 5 weakest coins" is its tail, which no scan takes yet.
    const leads = [...d.entry.flat()].some((c) => c.condition.block === "leader");
    if (scan.rankBy === "change" && says(own, ["weakest", "worst", "(?:top |biggest )?losers?", "yếu nhất", "giảm (?:mạnh |nhiều )?nhất", "tệ nhất"])) ask({ id: "scan-weakest", text: "A scan by 24 h change takes the coins that rose the most, not the weakest. What should it trade instead?", options: [
      { id: "weakest", label: `Only the weakest of all ${COINS.length} coins`, edits: [{ set: "universe", value: { kind: "scan", top: COINS.length, rankBy: "volume" } }, ...(leads ? [] : [{ add: { block: "leader" as const, params: { ...defaults("leader"), hours: 24 } } }])] },
      { id: "all", label: `All ${COINS.length} coins`, edits: [{ set: "universe", value: { kind: "scan", top: COINS.length, rankBy: "volume" } }] },
      { id: "keep", label: "Keep the coins that rose the most", edits: [] },
    ] });
  } else if (!base && kind && every) {
    // Something stands around the list that code does not know ("all markets, hold the stocks"), and the model read another one.
    if (!modelList || same(modelList, kind) || markets.plain.fresh) d.universe = { kind: "list", symbols: kind };
    else ask({ id: "markets", text: whichOnes, options: [pick("words", kind), pick("model", modelList)] });
  } else if (base && markets.gone.length > 0 && !traded.length && !kind && nowOn.length > 0 && nowOn.every(leftOut)) {
    // "Remove the coins" on a card with nothing else.
    const other = [STOCKS, COINS].find((x) => !x.some(leftOut));
    ask({ id: "markets", text: "That leaves no market on the card. What should it trade?", options: [...(other ? [{ id: "other", label: listName(other), edits: [{ set: "universe" as const, value: { kind: "list" as const, symbols: other } }] }] : []), { id: "keep", label: nowOn.length > 4 ? "Keep the markets it has" : `Keep ${nowOn.join(", ")}`, edits: [] }] });
  } else if (base && d.universe?.kind === "scan" && !traded.length && COINS.some(leftOut)) {
    const now = d.universe, out = COINS.filter((x) => leftOut(x) || now.exclude?.includes(x));
    d.universe = { ...now, top: Math.min(now.top, COINS.length - out.length), exclude: out };
  } else if (swapped.length && into.length) {
    // "Swap ETH for HYPE", "HYPE instead of BTC": the one goes, the other comes, the rest of the list unsure.
    d.universe = { kind: "list", symbols: says(t, ["only", "just", "chỉ"]) ? into : [...held.filter((x) => !swapped.includes(x) && !leftOut(x)), ...into.filter((x) => !held.includes(x))] };
  } else if (base && picks && !picksAll && added && traded.length && !only) {
    ask({ id: "markets", text: `The card picks its coins by a scan, and a scan takes no other market. What should it trade?`, options: [{ id: "replace", label: `Only ${listName(traded)}`, edits: [{ set: "universe", value: { kind: "list", symbols: traded } }] }, { id: "keep", label: "Keep the scan", edits: [] }] });
  } else if (traded.length || (base && held.some(leftOut))) {
    const proposed = (Array.isArray(args.markets) ? args.markets : []).filter((x): x is MarketSymbol => isMarket(x) && (traded.includes(x) || held.includes(x)));
    // "ETH out, HYPE in": the model sent the whole new list and left out one that the user named.
    // Without a list from the model nothing goes ("change ETH to 4h"); "drop ETH" is read from the words.
    const removed = base && !only && Array.isArray(args.markets) && (mayRemove || (proposed.some((x) => held.includes(x)) && into.some((x) => !held.includes(x)))) ? traded.filter((s) => held.includes(s) && !proposed.includes(s)) : [];
    // "Make it SOL", "đổi thành PUMP": the model's whole list holds none of the old markets, and nobody said "also". Without its list the words do not tell which is meant.
    const fresh = base && !only && held.length > 0 && !removed.length && traded.length > 0 && !traded.some((s) => held.includes(s)) && !held.some(leftOut) && !added && !says(own, ["also", "too", "as well", "plus", "and", "add", "include", "both", "thêm", "nữa", "cả", "cũng", "và", "với", "cùng"]);
    const replaced = fresh && proposed.length > 0 && !proposed.some((s) => held.includes(s));
    if (fresh && !Array.isArray(args.markets)) ask({ id: "markets", text: `Should it trade ${listName(traded)} in place of ${listName(held)}, or both?`, options: [
      { id: "replace", label: `Only ${listName(traded)}`, edits: [{ set: "universe", value: { kind: "list", symbols: traded } }] }, { id: "both", label: "Both", edits: [{ set: "universe", value: { kind: "list", symbols: [...held, ...traded] } }] }] });
    const symbols = replaced ? traded : base && (!only || !traded.length) ? [...held.filter((s) => !removed.includes(s) && !leftOut(s)), ...traded.filter((s) => !held.includes(s) && !removed.includes(s))] : traded;
    if (symbols.length) d.universe = { kind: "list", symbols };
  } else if (kind?.length && !base) {
    // "Coins" alone says a kind of market, not which ones.
    const proposed = (sentList ?? []).filter((x) => kind.includes(x));
    if (!markets.coins || proposed.length > 1) d.universe = { kind: "list", symbols: markets.coins ? proposed : kind };
  } else if (!base && markets.either.length > 1) {
    const sent = markets.either.filter((x) => lists(x)), both = MARKET_SYMBOLS.filter((x) => markets.either.some((e) => e.includes(x)) && !leftOut(x)), list = (symbols: readonly MarketSymbol[], id: string): Option => ({ id, label: listName(symbols), edits: [{ set: "universe", value: { kind: "list", symbols } }] });
    if (sent.length === 1) d.universe = { kind: "list", symbols: sent[0]! };
    else ask({ id: "markets", text: "Which markets should it trade?", options: [...markets.either.slice(0, 3).map((x, i) => list(x, `kind${i}`)), list(both, "both")] });
  } else if (sentList && !traded.length && !markets.gone.length && !markets.group && !markets.either.length && says(own, ["all", "every", "everything", "tất cả", "mọi", "toàn bộ", "hết"]) && WHOLE_LISTS.some((x) => x.length === new Set(sentList).size && lists(x)) && !/(?<!\p{L})(?:close|sell|exit|đóng|thoát|bán|chốt)(?!\p{L})/iu.test(own.plain)) {
    // "Run it on everything you have": only the model knows what "everything" is, and it sent one of the whole lists.
    d.universe = { kind: "list", symbols: MARKET_SYMBOLS.filter((x) => sentList.includes(x)) };
  }
  // The last guard: where kinds are spoken of and the message is more than a plain list, a list of the model with markets that
  // the card did not get, or without a whole kind that it did get, is no detail. The user is asked.
  if (modelList?.length && markets.kinds.length && !markets.sole && !(markets.lone && (base ? markets.plain.changed : markets.plain.fresh)) && !scan && d.universe?.kind === "list" && !d.questions.some((q) => q.id === "markets" && q !== oldMarkets)) {
    const now = d.universe.symbols, extra = modelList.some((x) => !now.includes(x)), without = markets.kinds.some((k) => k.length < now.length && k.every((x) => now.includes(x)) && k.every((x) => !modelList.includes(x)));
    if (!same(modelList, now) && !(base && same(modelList, nowOn)) && (extra || without || (base && same(now, nowOn)))) {
      if (base) d.universe = structuredClone(base.universe);
      ask({ id: "markets", text: whichOnes, options: [...(base && same(now, nowOn) ? [] : [pick("words", now)]), pick("model", modelList), ...(base ? [keep] : [])] });
    }
  }
  const placeOfMarkets = kind && kindAt ? kindAt : markets.named[0] ? { start: markets.named[0].start, end: markets.named.at(-1)!.end } : markets.groupAt;
  // The next word about the markets answers what was asked about them before.
  if (oldMarkets && JSON.stringify(d.universe) !== universeBefore) d.questions = d.questions.filter((q) => q !== oldMarkets);
  if (JSON.stringify(d.universe) !== universeBefore) mark("universe", placeOfMarkets ? r.clause(placeOfMarkets) : undefined);
  // "The 5 strongest coins" are the strongest of all there are.
  if (!d.universe && ranked && !SOME_KIND.test(own.folded)) { d.universe = { kind: "list", symbols: COINS.filter((x) => !leftOut(x)) }; d.origin.universe = { source: d.universe.symbols.length < COINS.length ? "you" : "default" }; }
  if (groups && !markets.group && !traded.length && /(?<!\p{L})cp(?!\p{L})/u.test(own.folded.slice(groups.start, groups.end))) { d.universe = { kind: "list", symbols: [...STOCKS] }; mark("universe", "cp"); }
  // Days that end at 00:00 UTC, which stocks and gold have only when every hour counts.
  if (ranked && d.limits.marketHours === undefined && d.universe && candidates({ universe: d.universe }).some((x) => MARKETS[x].kind !== "crypto")) { d.limits = { ...d.limits, marketHours: "always" }; d.origin["limits.marketHours"] = { source: "default" }; }
  // What was missing once may be a market by now, and on the card.
  if (d.universe) { const on: readonly MarketSymbol[] = candidates({ universe: d.universe }); d.gaps = d.gaps.filter((g) => { const m = g.id.startsWith("market:") ? marketsOf(read(g.words)) : null; return !m || ![...m.named.map((x) => x.symbol), ...m.maybe].some((s) => on.includes(s)); }); }
  if (!d.universe && markets.maybe.length) ask({ id: "maybe", text: "Which market should it trade?", options: [...markets.maybe.map((s): Option => ({ id: s, label: s, edits: [{ set: "universe", value: { kind: "list", symbols: [s] } }] })), ...(["BTC", "ETH", "SOL"] as const).map((s): Option => ({ id: s, label: s, edits: [{ set: "universe", value: { kind: "list", symbols: [s] } }] }))] });

  const leverage = single("leverage", args.leverage, "times", ["leverage", "lev", "đòn bẩy"]), pct = single("marginPct", args.marginPct, "pct"), usd = single("marginUsd", args.marginUsd, "usd"), risk = single("riskPct", args.riskPct, "pct");
  // The model reads the number as trades a day, and the words speak of a day: it is no number of positions.
  const daily = numberIn(args.maxEntriesPerDay);
  if (args.maxPositions === undefined && daily !== undefined && says(t, ["day", "daily", "ngày"])) {
    for (const x of r.readings) if (x.field === "positions" && x.value === daily) r.claimed.delete(x.token);
    r.readings = r.readings.filter((x) => !(x.field === "positions" && x.value === daily));
  }
  const positions = single("positions", args.maxPositions, "count", ["positions?", "at once", "at a time", "at the same time", "together", "vị thế", "cùng lúc", "đồng thời", "một lúc", "lệnh"]);
  if (!base && inMargin && !mixed) d.exit = { ...d.exit, unit: "margin" };

  // Size and limits
  const count = !d.universe ? 1 : d.universe.kind === "scan" ? Math.min(d.universe.top, COINS.length) : d.universe.symbols.length;
  if (positions !== null) { d.limits = { ...d.limits, maxPositions: positions }; mark("limits.maxPositions"); }
  else if (d.origin["limits.maxPositions"]?.source === "default") d.limits = { ...d.limits, maxPositions: Math.max(1, Math.min(3, count, pct ? Math.max(1, Math.floor(95 / pct)) : 9)) };
  if (ranked) followRanking(base ?? emptyDraft(id), d);
  const lev = leverage ?? (d.origin.sizing?.source === "default" ? null : leverageOf(d.sizing));
  let sizing: Sizing | null = null;
  if (risk !== null) sizing = { riskPct: risk, maxLeverage: lev ?? MAX_LEVERAGE };
  else if (usd !== null) sizing = { marginUsd: usd, leverage: lev ?? 1 };
  else if (pct !== null) sizing = { marginPct: pct, leverage: lev ?? 1 };
  if (sizing) { d.sizing = sizing; mark("sizing"); if (risk !== null && lev === null) d.origin.sizing!.assumed = [`up to ${MAX_LEVERAGE}x`]; if (risk === null && lev === null) d.origin.sizing!.assumed = ["leverage 1x"]; } else {
    if (d.origin.sizing?.source === "default" && "marginPct" in d.sizing) d.sizing = { ...d.sizing, marginPct: fairShare(d.limits.maxPositions) };
    if (leverage !== null) {
      const size = d.origin.sizing?.source === "default" && "marginPct" in d.sizing ? [`${d.sizing.marginPct} % each`] : [];
      d.sizing = "riskPct" in d.sizing ? { ...d.sizing, maxLeverage: leverage } : { ...d.sizing, leverage };
      d.origin.sizing = { source: "you", ...(size.length ? { assumed: size } : {}) };
    }
  }
  const atr = numberIn(args.stopAtr), readStop = first("stop", args.stopAtr ?? args.stopPct);
  if (readStop?.unit === "atr") { r.used.add(readStop.token); d.exit = { ...d.exit, stop: { atr: readStop.value } }; mark("exit.stop", r.clause(readStop.token)); }
  else if (atr !== undefined && says(t, ["atr"])) { const g = r.ground(atr, "atr", { field: "stop" }); if (g) { d.exit = { ...d.exit, stop: { atr } }; mark("exit.stop", r.clause(g)); } }
  else percent("stop", args.stopPct);
  percent("takeProfit", args.takeProfitPct);
  percent("trail", args.trailPct);
  const after = numberIn(args.trailAfterPct);
  if (after !== undefined && d.exit.trail) { const g = r.ground(after, "pct", { field: "trailAfter" }); if (g) d.exit = { ...d.exit, trail: { ...d.exit.trail, after: inMargin && d.exit.unit === "price" ? after / leverageOf(d.sizing) : inMargin ? after : inUnit(after, d) } }; }
  const locks = items(args.locks).flatMap((l) => {
    const x = numberIn(l.at), keep = numberIn(l.keep);
    if (x === undefined || keep === undefined || !r.ground(x, "pct", "again") || !(r.ground(keep, "pct", "again") || (keep === 0 && says(t, ["break ?even", "hòa vốn", "hoà vốn", "về giá vào", "entry"])))) return [];
    return [{ at: inMargin ? (d.exit.unit === "margin" ? x : x / leverageOf(d.sizing)) : inUnit(x, d), keep }];
  });
  if (locks.length) { d.exit = { ...d.exit, locks: locks.sort((a, b) => a.at - b.at) }; mark("exit.locks"); }
  const time = (key: "maxHoldHours" | "closeIfFlatHours", given: unknown) => { const v = numberIn(given), g = v === undefined ? null : r.ground(v, "hours", { field: key }); if (g) { d.exit = { ...d.exit, [key]: v }; mark(`exit.${key}`, r.clause(g)); } };
  time("maxHoldHours", args.maxHoldHours); time("closeIfFlatHours", args.closeIfNotInProfitHours);
  for (const [key, given, kind] of [["maxSameSide", args.maxSameSide, "count"], ["maxEntriesPerDay", args.maxEntriesPerDay, "count"], ["cooldownHours", args.cooldownHours, "hours"], ["dailyLossPct", args.dailyLossPct, "pct"], ["drawdownStopPct", args.drawdownStopPct, "pct"], ["pauseAfterLosses", args.pauseAfterLosses, "count"], ["pauseHours", args.pauseHours, "hours"]] as const) {
    const ours = first(key as Reading["field"], given), v = ours?.value ?? numberIn(given), g = ours?.token ?? (v === undefined ? null : r.ground(v, kind, { field: key }));
    if (ours) r.used.add(ours.token);
    if (g && (key !== "pauseHours" || d.limits.pauseAfterLosses !== undefined)) { d.limits = { ...d.limits, [key]: v }; mark(`limits.${key}`, r.clause(g)); }
  }
  if (args.weekends === true && says(t, ["weekends?", "cuối tuần", "24/7", "always", "chủ nhật", "saturday", "sunday"])) { d.limits = { ...d.limits, marketHours: "always" }; mark("limits.marketHours"); }

  if (marginSaid && percents.length && leverageOf(d.sizing) > 1 && d.exit.unit !== "margin") ask({ id: "margin", text: `Is ${percents.map((x) => `${NAMED[x.field]!.label.toLowerCase()} ${x.value} %`).join(", ")} a percent of the price or of the margin?`, options: [{ id: "price", label: "Of the price", edits: [] }, { id: "margin", label: "Of the margin", edits: percents.map((x) => NAMED[x.field]!.edit(Math.round((x.value / leverageOf(d.sizing)) * 1000) / 1000)) }] });

  // Our reading and the model's differ: a swapped stop and target shows up here.
  if (differ.length) ask({ id: "check", text: `Check the numbers: ${differ.map((x) => `${x.label.toLowerCase()} ${x.ours}`).join(", ")}. Is that right?`, options: [{ id: "right", label: "Right", edits: [] }, { id: "other", label: `No: ${differ.map((x) => `${x.label.toLowerCase()} ${x.theirs}`).join(", ")}`, edits: differ.map((x) => x.edit) }] });

  // What the user wrote for a rule is on the card, in a question or named as missing. It never goes in silence.
  const written = [...d.entry.flat().filter((c) => c.on), ...d.signals].flatMap((c) => { const at = c.words ? r.quote(c.words) : null; return at ? [at] : []; });
  for (const raw of sent) {
    const place = r.quote(raw.words);
    if (!place || twice.has(raw) || place.start >= edge || inGap(place) || written.some((h) => h.start < place.end && h.end > place.start)) continue;
    const quoted = t.original.slice(place.start, place.end).slice(0, 80);
    if (!meaning(read(quoted)) || always(quoted) || everyDay(quoted) || (base && freeParts(quoted).some((s) => everyDay(s) || anyTime(s)) && freeParts(quoted).every((s) => !s.trim() || everyDay(s) || anyTime(s) || /^ ?(?:keep|leave|giữ|để)(?!\p{L})/iu.test(s))) || (remove.length && says(read(quoted), GOES))) continue;
    if (raw.block === "session" && !namedDays(quoted).length && r.tokens.some((x) => x.start >= place.start && x.end <= place.end && x.hours !== undefined && (!x.quiet || r.used.has(x)))) continue;
    gapSpans.push(place);
    gap({ id: `words:${read(quoted).folded.slice(0, 40)}`, words: quoted, name: "no rule for this yet" });
  }

  // Ideas the user named that did not make it onto the card.
  const on = new Set<string>([...d.entry.flat().map((c) => c.condition.block), ...d.signals.map((s) => s.condition.block)]);
  const has: Record<string, boolean> = { stop: !!d.exit.stop, takeProfit: d.exit.takeProfit !== undefined, trail: !!d.exit.trail, locks: !!d.exit.locks, scan: d.universe?.kind === "scan", limits: Object.keys(d.limits).length > 1, when: d.signals.length > 0 };
  if (d.exit.stop && "atr" in d.exit.stop) on.add("atr");
  // "Thay ADX bằng volume": ADX is named because it goes.
  const gone = new Set<string>(base ? [...base.entry.flat().map((c) => c.condition.block), ...base.signals.map((s) => s.condition.block)].filter((b) => !on.has(b)) : []);
  for (const idea of IDEAS) {
    if (idea.blocks.some((b) => gone.has(b))) continue;
    const named = now(find(t, idea.terms)).filter((s) => !inGap(s) && !spans.some((x) => over(s, x)));
    if (!named.length || idea.blocks.some((b) => on.has(b)) || idea.also?.some((a) => has[a]) || remove.length) continue;
    const block = idea.blocks[0], fresh: Condition | null = block ? { block, params: defaults(block) } : null;
    const usable = fresh && !blockDef(fresh.block).across && block !== "session";
    ask({ id: `idea:${idea.id}`, text: `You mentioned ${idea.name}. It is not on the card yet.${block === "session" ? " Type the days or hours, or leave it out." : ""}`, options: [...(usable ? [{ id: "add", label: `Add: ${conditionText(fresh!, { timeframe: d.timeframe, direction: cardSide })}`, edits: [{ add: fresh! }] }] : []), { id: "nothing", label: "Leave it out", edits: [] }] });
  }
  // Named without a number: "with a stop loss".
  const noStop = says(own, NO_STOP);
  if (noStop) { const { stop: _, ...rest } = d.exit; if (!first("stop", undefined)) { d.exit = rest as Draft["exit"]; const said = find(own, NO_STOP)[0]!; mark("exit.stop", own.original.slice(said.start, said.end)); } if (!d.settled.includes("stop")) d.settled.push("stop"); }
  if (!noStop && !d.exit.stop && !d.exit.trail && says(own, ["stop ?loss", "stop(?! (?:for (?:the|a)|trading|after|until|opening|buying|entering|shorting|longing|selling|when i|if i)(?![a-z]))", "cắt lỗ", "dừng lỗ"]) && !remove.includes("stop")) ask({ id: "stop", text: "Where should the stop loss be?", options: [2, 3, 5, 10].map((x): Option => ({ id: `${x}`, label: `${x} % of price`, edits: [{ set: "stop", pct: x }] })).concat({ id: "nothing", label: "No stop", edits: [] }) });
  if (d.exit.takeProfit === undefined && !d.exit.locks && !d.signals.length && says(own, ["take ?profit", "tp", "chốt lời", "chốt lãi"]) && !says(own, NO_TARGET) && !remove.includes("takeProfit")) ask({ id: "target", text: "Where should it take profit?", options: [3, 5, 10, 20].map((x): Option => ({ id: `${x}`, label: `${x} % of price`, edits: [{ set: "takeProfit", pct: x }] })).concat({ id: "nothing", label: "No target", edits: [] }) });

  // Every number the user wrote is on the card, or asked about.
  const placed = [...r.used];
  // "Stop 5% instead of 3%": the old number of the card.
  if (base) { const old = new Set((JSON.stringify({ exit: base.exit, sizing: base.sizing, entry: base.entry.map((s) => s.map((c) => c.condition.params)), signals: base.signals.map((s) => s.condition.params), limits: base.limits }).match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)); for (const x of r.tokens) if (!x.quiet && old.has(x.values[0]!) && /(?:instead of|rather than|in place of|not|from|thay (?:vi|cho)|tu) (?:the |a )?$/.test(t.folded.slice(Math.max(0, x.start - 20), x.start))) r.used.add(x); }
  for (const x of r.tokens) {
    // "Close after a week" has no digits and still says when.
    if (x.quiet && !(x.hours !== undefined && UNTIL.test(t.folded.slice(Math.max(0, x.start - 40), x.start)))) continue;
    if (x.start >= edge || r.used.has(x) || inGap(x) || placed.some((p) => p.values.some((v) => x.values.includes(v)) && (p.unit === x.unit || p.unit === null || x.unit === null))) continue;
    // The account always starts with 1,000 virtual USDC.
    if (x.values.includes(1000) && (x.unit === "usd" || says(t, ["vốn", "account", "capital", "tài khoản"]))) continue;
    ask(whatFor(x, r.claimed.get(x)));
  }
  // An answer that was typed instead of tapped closes its question too.
  if (base) {
    const typed: Record<string, boolean> = {
      timeframe: frames.some((x) => x.value), side: !sideOpen && (d.direction !== base.direction || (wish !== null && !more) || ownSide.long || ownSide.short || ownSide.both), sell: !!(ownSide.long || ownSide.short || ownSide.both),
      stop: !!d.exit.stop || !!d.exit.trail || noStop, target: d.exit.takeProfit !== undefined || !!d.exit.locks || d.signals.length > 0,
    };
    const done = (id: string) => typed[id] || IDEAS.some((i) => id === `idea:${i.id}` && (i.blocks.some((b) => on.has(b)) || i.also?.some((a) => has[a]))) || r.tokens.some((x) => id === `number:${x.raw}` && r.used.has(x));
    d.questions = d.questions.filter((q) => !base.questions.includes(q) || !done(q.id));
  }
  // "Sell at 21:00" may turn rules around, so what the rules themselves ask comes first.
  d.questions = [...d.questions.filter((q) => q.id !== "sell"), ...d.questions.filter((q) => q.id === "sell")];
  // A name that code gave goes along with the markets; one that was picked or typed stays.
  if (named?.name) d.name = named.name; else if (!base || base.name === nameFor(base)) d.name = nameFor(d);
  if (base) d.changes = changesBetween(base, d);
  return d;
}

const OF_MARGIN = /^ ?\(?(?:(?:of|on|the|my|your|in|calculated|measured|theo|tren|cua|tinh|so voi) )*(?:margin|roe|pnl|(?:tien |von )?ky quy)(?![\p{L}])(?! ?(?:la |of |is |= ?|: ?)?\$?\d)/u;
/** What stands before a length of time that ends a trade. */
const UNTIL = /(?<![\p{L}])(?:hold(?:ing)?|keep|close[sd]?|exit|get out|giu|dong|thoat)(?: (?!mo |open )[\p{L}]+){0,4} ?$/u;

/** Words for the parts of a card that can be taken away. */
const PARTS: Readonly<Record<string, readonly string[]>> = {
  stop: ["stop(?:[ -]?loss)?", "sl", "cắt lỗ", "dừng lỗ"], takeProfit: ["take[ -]?profits?", "profit target", "target", "tp", "chốt lời", "chốt lãi", "mục tiêu"], trail: ["trailing(?: stop)?(?: loss)?", "trail", "stop động", "(?:cắt|dừng) lỗ (?:động|trượt|theo giá)", "bám giá"],
  locks: ["break ?even", "locks?", "keep(?:ing)? gains?", "hòa vốn", "hoà vốn", "giữ lãi", "khóa lãi", "khoá lãi"], maxHold: ["hold(?:ing)?", "time", "hours?", "days?", "close after", "thời gian", "giữ", "giờ", "ngày"], closeIfNotInProfit: ["flat", "not in profit", "profit", "time", "hours?", "chưa lãi", "không lãi", "giờ"],
  exitSignals: ["signals?", "exits?", "sell", "close", "tín hiệu", "thoát", "đóng", "bán"], cooldown: ["cool ?down", "wait(?:ing)?", "pause", "chờ", "nghỉ"], dailyLoss: ["daily", "a day", "per day", "ngày"], drawdownStop: ["draw ?down", "dd", "sụt giảm"], pause: ["pause", "losses", "tạm dừng", "nghỉ"],
  entriesPerDay: ["per day", "a day", "daily", "entries", "trades", "mỗi ngày", "một ngày"], sameSide: ["same (?:side|way|direction)", "cùng chiều"],
};
const KEEP = /(?<![\p{L}])(?:(?:do not|don'?t|never|without|không|đừng|khong|dung) (?:touch(?:ing)?|chang(?:e|ing)|remov(?:e|ing)|mov(?:e|ing)|drop|delete|skip|lose|ditch|forget|đổi|đụng|động|bỏ|sửa|xóa|xoá|doi|dung|bo|sua|xoa)|keep(?:ing)?|leave|(?:everything|all) but|except(?: for)?|other than|apart from|giữ(?: nguyên)?|giu(?: nguyen)?|(?:ngoại )?trừ|(?:ngoai )?tru)(?: (?:the|my|that|this|vào|vao|cái|cai|phần|phan))* ?$/u;
/** Nothing but a yes to what was offered. "No" and "dung" alone are not in it: without accents they are "nó" and "đúng", or a refusal. */
const YES = "ok|okay|okie|yes|yeah|yep|sure|please|do|it|that|this|remove|drop|delete|take|get|rid|of|out|off|go|ahead|then|just|sounds|good|right|let'?s|bỏ|nó|cái|đó|này|đi|ừ|ừm|uh|đúng|rồi|vâng|dạ|được|làm|xóa|xoá|gỡ|luôn|nhé|nha|thế|vậy|bo no|dung roi|bo|di|roi|duoc|xoa|luon|nhe";
/** Whether the user's own words take this part away: the model sometimes names the wrong one. */
function saysGone(t: Text, part: string, d: Draft): boolean {
  const spans = (terms: readonly string[]) => find(t, terms).filter((s) => !KEEP.test(t.plain.slice(Math.max(0, s.start - 40), s.start)));
  const rule = /^rule ?(\d)$/.exec(part);
  if (rule) {
    const c = d.entry.flat().filter((x) => x.on)[Number(rule[1]) - 1];
    return c !== undefined && (spans(["rules?", "conditions?", "filters?", "điều kiện", "quy tắc", "luật", "lọc", "bộ lọc"]).length > 0 || spans(blockTerms(c.condition.block)).length > 0);
  }
  const words = PARTS[part];
  if (!words) return false;
  // "The trailing stop" is not the stop.
  const others = part === "stop" ? find(t, PARTS.trail!) : [];
  return spans(words).some((s) => !others.some((o) => s.start < o.end && s.end > o.start));
}

export function defaults(block: BlockName, own: Readonly<Record<string, number | string>> = {}): Params {
  return { ...Object.fromEntries(Object.entries(BLOCKS[block].params).map(([k, x]) => [k, x.def])), ...own } as Params;
}
export const REMOVABLE = ["stop", "takeProfit", "trail", "locks", "maxHold", "closeIfNotInProfit", "exitSignals", "cooldown", "dailyLoss", "drawdownStop", "pause", "entriesPerDay", "sameSide"] as const;
function removeParts(d: Draft, parts: readonly string[]): Draft {
  let out = d;
  const exit = { stop: "stop", takeProfit: "takeProfit", trail: "trail", locks: "locks", maxHold: "maxHoldHours", closeIfNotInProfit: "closeIfFlatHours", exitSignals: "when" } as const;
  const limits = { cooldown: ["cooldownHours"], dailyLoss: ["dailyLossPct"], drawdownStop: ["drawdownStopPct"], pause: ["pauseAfterLosses", "pauseHours"], entriesPerDay: ["maxEntriesPerDay"], sameSide: ["maxSameSide"] } as const;
  const rules = parts.flatMap((p) => { const m = /^rule ?(\d)$/.exec(p); return m ? [Number(m[1])] : []; });
  const places = out.entry.flatMap((s, i) => s.flatMap((c, j) => (c.on ? [`entry.${i}.${j}`] : [])));
  // From the last to the first, so that the places before stay where they are.
  for (const n of [...new Set(rules)].sort((a, b) => b - a)) if (places[n - 1]) out = apply(out, { drop: places[n - 1]! }, "you");
  for (const p of parts) {
    if (p in exit) out = apply(out, { clear: exit[p as keyof typeof exit] }, "you");
    if (p in limits) { const next = { ...out.limits }; for (const k of limits[p as keyof typeof limits]) { delete (next as Fields)[k]; delete out.origin[`limits.${k}`]; } out = { ...out, limits: next }; }
  }
  return out;
}
export { BLOCK_NAMES, MARKETS };
