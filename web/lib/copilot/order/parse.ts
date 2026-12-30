// Chat order commands (CLAUDE.md ruling 11): turn the user's own words into order fields.
// Code reads every number from the user's text; a number the user did not write is refused.
// The LLM may propose fields through draft_order, but they are checked here with the same rules.

import { NAME_ALIASES, knownSymbols } from "../markets";
import { parseUsdcToMicro } from "../../money";
import { isStandingRule } from "./standing";

/** A Phoenix market symbol from the live market list (lib/copilot/markets.ts). */
export type OrderSymbol = string;
export type OrderSide = "long" | "short";
export type SizeUnit = "usd_margin" | "usd_notional" | "base";
export type TriggerUnit = "pct" | "price" | "usd_loss";

export type OrderFields = {
  symbol?: OrderSymbol;
  side?: OrderSide;
  size?: { value: string; unit: SizeUnit };
  leverage?: string;
  stopLoss?: { value: string; unit: TriggerUnit };
  takeProfit?: { value: string; unit: TriggerUnit };
  orderType?: "market" | "limit";
  limitPrice?: string;
};

export type ParseResult = {
  fields: OrderFields;
  /** A market the user named that Phoenix does not list here (for example DOGE). */
  unsupportedSymbol?: string;
  /** True when the text reads as an order command (a side plus a market or a size). */
  isOrder: boolean;
  /** A stop or a target the user asked for without saying where. */
  withoutLevel: ("stopLoss" | "takeProfit")[];
  /** What no field and no filler word explains (`leftUnread`). Full access places nothing while there is any. */
  unread: string[];
};

const NUM = String.raw`(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)`;

/**
 * Tickers that are also everyday words (English or Vietnamese). They count as a market only when
 * written in capitals or with a "$" ("NEAR", "$LINK"), so "near 150" is not read as the NEAR market.
 */
const WORD_TICKERS = new Set(["near", "link", "pump", "mega", "lit", "chip", "uni", "mon", "ore", "met", "open", "pearl", "ray", "fil", "bp", "render", "virtual", "tao", "aero", "ena", "skr", "stonk", "ansem", "drv", "pons", "op", "s", "w", "me", "ai", "one", "ban", "do", "lo", "max", "risk", "sl", "tp", "coin", "hood", "mu"]);

/** Tickers people type; named so the answer can say one is not listed on Phoenix. */
const OTHER_TICKERS = /\b(doge|pepe|bonk|wif|jup|jto|xrp|ada|avax|bnb|sui|ltc|trx|shib|arb|matic|atom|sei|inj|tia|wld|ondo|zec|bch|xlm|pengu|popcat|trump)\b/gi;

/** Capitalised words that are not tickers. */
const NOT_TICKERS = /^(USD|USDC|USDT|TP|SL|ATH|ETF|PNL|ROI|LONG|SHORT|BUY|SELL|MUA|BAN|BÁN|LIMIT|MARKET|STOP|LOSS|TAKE|PROFIT|NOW|PLEASE|ALL|MAX|AND|THE|FOR|WITH)$/i;

const escapeRe = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Words that name each market: its symbol, a name alias, and "bonk" for a "kBONK" style market. */
function symbolWords(symbols: readonly string[]): Map<string, string> {
  const out = new Map<string, string>();
  for (const sym of symbols) {
    out.set(sym.toLowerCase(), sym);
    const k = /^k([A-Z0-9]{2,})$/.exec(sym);
    if (k && !symbols.includes(k[1]!)) out.set(k[1]!.toLowerCase(), sym);
  }
  for (const [name, sym] of Object.entries(NAME_ALIASES)) if (symbols.includes(sym)) out.set(name, sym);
  return out;
}

/** "1.5" -> "1500", "2" -> "2000": times one thousand on the digits, no floating point. */
function timesThousand(raw: string): string | null {
  const n = normalizeNumber(raw);
  if (!n) return null;
  const [int, frac = ""] = n.split(".");
  const f = frac.padEnd(3, "0");
  const out = `${int}${f.slice(0, 3)}${f.length > 3 ? `.${f.slice(3)}` : ""}`.replace(/^0+(?=\d)/, "");
  return normalizeNumber(out);
}

/**
 * Money shorthand with a thousands suffix: "$1k" -> "$1000", "1.5K USDC" -> "1500 USDC". Only "k": "5m" stays
 * as written (minutes or millions cannot be told apart). The parser and the user-number check both read the
 * expanded text, so "$1k" grounds the number 1000.
 */
export function expandThousands(text: string): string {
  return text.replace(new RegExp(String.raw`(\$\s*)?${NUM}\s?[kK](?![\p{L}\p{N}])`, "gu"), (all: string, dollar: string | undefined, num: string) => {
    const v = timesThousand(num);
    return v ? `${dollar ?? ""}${v}` : all;
  });
}

/** USD words after a number: USDC, USDT, USD, "U" (the usual shorthand for USDT), "$", đô. All read as USD. */
const USD_AFTER = String.raw`(?:usdc|usdt|usd|u|\$|đô|do)(?![\p{L}\p{N}])`;

/**
 * An amount typed for a strategy (the amount question): "150", "$1.5k", "1K USDC", "200u", "300 USDT".
 * Returns micro-USDC, or null when it is not a plain amount.
 */
export function parseAmountToMicro(input: string): string | null {
  const t = expandThousands(input.trim())
    .replace(/^\$\s*/, "")
    .replace(new RegExp(String.raw`\s*${USD_AFTER}\s*$`, "iu"), "")
    .trim();
  return parseUsdcToMicro(t);
}

/** "51,935.5" -> "51935.5". Returns null for anything that is not a plain positive number. */
export function normalizeNumber(raw: string): string | null {
  const s = raw.replace(/,/g, "").trim();
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  if (/^0+(\.0+)?$/.test(s)) return null;
  return s.replace(/^0+(?=\d)/, "");
}

/** Every number the user wrote, normalized. */
export function numbersIn(text: string): Set<string> {
  const out = new Set<string>();
  for (const m of expandThousands(text).matchAll(new RegExp(NUM, "g"))) {
    const n = normalizeNumber(m[1]!);
    if (n) {
      out.add(n);
      // "10.0" and "10" are the same number for this check.
      out.add(String(Number(n)));
    }
  }
  return out;
}

function sideOf(t: string): OrderSide | undefined {
  const long = /\b(long|buy|go long|mua)\b/i.test(t);
  const short = /\b(short|sell|go short|bán|ban khong)\b/i.test(t);
  if (long && !short) return "long";
  if (short && !long) return "short";
  return undefined;
}

function symbolOf(t: string, symbols: readonly string[]): { symbol?: OrderSymbol; unsupported?: string } {
  const words = symbolWords(symbols);
  const found: string[] = [];
  for (const m of t.matchAll(/(?<![\p{L}\d])(\$?)([A-Za-z][A-Za-z0-9]{0,11})(?![\p{L}\d])/gu)) {
    const word = m[2]!;
    const lower = word.toLowerCase();
    const sym = words.get(lower);
    if (!sym) continue;
    if (WORD_TICKERS.has(lower) && !m[1] && word !== word.toUpperCase()) continue;
    found.push(sym);
  }
  const unique = [...new Set(found)];
  if (unique.length === 1) return { symbol: unique[0] };
  if (unique.length === 0) {
    for (const m of t.matchAll(OTHER_TICKERS)) if (!words.has(m[1]!.toLowerCase())) return { unsupported: m[1]!.toUpperCase() };
    // "$FOO" or a capitalised ticker-like word the list does not have.
    for (const m of t.matchAll(/\$([A-Za-z][A-Za-z0-9]{1,9})\b|(?<![\p{L}])([A-Z][A-Z0-9]{2,9})(?![\p{L}])/gu)) {
      const word = (m[1] ?? m[2])!;
      if (!NOT_TICKERS.test(word) && !words.has(word.toLowerCase())) return { unsupported: word.toUpperCase() };
    }
  }
  return {};
}

/** Pulls one trigger (stop loss or take profit) and removes its words from the text. */
function takeTrigger(t: string, words: string): { trigger?: { value: string; unit: TriggerUnit }; rest: string } {
  // "sl 2%" (word first) wins over "5% sl", and "5% sl" may not take a number that follows another
  // trigger word: in "tp 5% sl 2%" the 5 is the take profit, not the stop.
  const patterns: Array<[RegExp, TriggerUnit, number]> = [
    [new RegExp(String.raw`(?:${words})\s*(?:of|at|=|:)?\s*${NUM}\s*%`, "i"), "pct", 1],
    [new RegExp(String.raw`(?<!(?:${TRIGGER_WORDS})\s*(?:of|at|=|:)?\s*)${NUM}\s*%\s*(?:${words})`, "i"), "pct", 1],
    [new RegExp(String.raw`(?:${words})\s*(?:of|at|=|:)?\s*\$\s*${NUM}\s*(?:loss|usd|usdc)\b`, "i"), "usd_loss", 1],
    [new RegExp(String.raw`(?:${words})\s*(?:at|@|=|:)?\s*\$?\s*${NUM}(?!\s*%)`, "i"), "price", 1],
  ];
  for (const [re, unit, group] of patterns) {
    const m = t.match(re);
    if (m) {
      const value = normalizeNumber(m[group]!);
      if (value) return { trigger: { value, unit }, rest: t.replace(m[0], " ") };
    }
  }
  return { rest: t };
}

const STOP_WORDS = String.raw`stops?[\s-]*loss(?:es)?|stoploss|stops?|sl|cut\s*loss(?:es)?|cut(?=\s*(?:at|@)\s*\$?\s*\d)|(?:cắt|dừng)\s*lỗ|(?:cat|dung)\s*lo|(?:cắt|cat)(?=\s*\d)`;
const TP_WORDS = String.raw`take[\s-]*profit|takeprofit|tp|(?:profit\s*)?target(?:\s*profits?)?|chốt\s*(?:lời|lãi)|chot\s*(?:loi|lai)`;
const TRIGGER_WORDS = `${STOP_WORDS}|${TP_WORDS}`;

/** "With a stop loss" and no level: opened as it stands, the order would have no stop and say nothing. "No stop" is an answer. */
const noLevel = (words: string) => new RegExp(String.raw`(?<![\p{L}\p{N}-])(?:${words})s?(?![\p{L}\p{N}])(?![^,.;]*\d)`, "iu");
const NO_LEVEL = noLevel(TRIGGER_WORDS);
const NOT_WANTED = new RegExp(String.raw`(?<![\p{L}])(?:no|without|not? need(?:ing)?|(?:don'?t|do not) (?:need|want|set|use|put|add|place)|(?<!(?<!\p{L})(?:\p{L}+n['’]t|dont|wont|not|never|no|đừng|dung)(?: \p{L}+){0,3} )(?:skip|forget)|không|khong|ko|chưa|chua|khỏi|khoi)(?: (?:a|an|any|the|my|need|cần|can|đặt|dat|có|co))* ?(?:${TRIGGER_WORDS})(?:(?:(?: ?[/&] ?| (?:or|and|nor|hay|và|hoặc|va) )(?:no |không )?| ?, ?(?:no |không ))(?:${TRIGGER_WORDS}))*(?!\p{L})(?! ?(?:loss|profit|(?:is |to be )?(?:too|so|very|that|quá|qua))(?!\p{L}))|(?<![\p{L}])(?:${TRIGGER_WORDS})[: ]+(?:none|off)(?![\p{L}])`, "giu");

/** Orders are short. Longer text is not read as an order (it goes to the model), which also bounds regex work. */
export const MAX_ORDER_TEXT = 400;

/** Reads order fields from one message. Pure; no I/O. `symbols` is the live market list (lib/copilot/markets.ts). */
export function parseOrderText(text: string, symbols: readonly string[] = knownSymbols()): ParseResult {
  if (text.length > MAX_ORDER_TEXT) return { fields: {}, isOrder: false, withoutLevel: [], unread: [] };
  let t = ` ${text.replace(/\s+/g, " ")} `;
  // "8 percent" / "8 pct" / "8 phần trăm" mean 8 %, never a price of 8.
  t = t.replace(/(\d)\s*(?:percent|per\s*cent|pct|phần\s*trăm|phan\s*tram)(?![\p{L}])/giu, "$1%");
  // "$1k" and "1.5K" are read as 1000 and 1500. Shorthand like "2.5m" or "1b" is not read: the number stays
  // in the user's text, so the unused-number check stops the order and the card asks.
  t = expandThousands(t);
  t = t.replace(new RegExp(String.raw`\$?\s*${NUM}\s*[mMbB](?![\p{L}])`, "gu"), " ");
  const fields: OrderFields = {};

  // "lose at most $10" / "risk $10": a USDC loss at the stop.
  const maxLoss = t.match(new RegExp(String.raw`(?:lose\s*at\s*most|max(?:imum)?\s*loss(?:\s*of)?|risk(?:ing)?)\s*\$\s*${NUM}`, "i"));
  if (maxLoss) {
    const v = normalizeNumber(maxLoss[1]!);
    if (v) fields.stopLoss = { value: v, unit: "usd_loss" };
    t = t.replace(maxLoss[0], " ");
  }
  if (!fields.stopLoss) {
    const s = takeTrigger(t, STOP_WORDS);
    if (s.trigger) fields.stopLoss = s.trigger;
    t = s.rest;
  }
  const tp = takeTrigger(t, TP_WORDS);
  if (tp.trigger) fields.takeProfit = tp.trigger;
  t = tp.rest;

  // "3x", "3 x", "x3", "x 3", "×3", "leverage 3". A letter must not touch the x ("max 3" is not leverage).
  // "$40 x2" is 40 dollars at 2x: a number with a "$" before it, or with a digit right after its x, is no leverage.
  const lev = t.match(
    new RegExp(String.raw`(?<![\d.,])(?<!(?<!\d\s?)\$\s?)${NUM}\s*[x×](?![A-Za-z\d])|(?<![A-Za-z])[x×]\s*${NUM}|(?:leverage|lev|đòn(?:\s*bẩy)?|don\s*bay)\s*(?:of|=|:)?\s*${NUM}`, "i"),
  );
  if (lev) {
    const v = normalizeNumber(lev[1] ?? lev[2] ?? lev[3]!);
    if (v) fields.leverage = v;
    t = t.replace(lev[0], " ");
  }

  // "Exit at 160" is where it closes, not where it opens: the number stays unread, so the card asks what it is for.
  const limit = t.match(new RegExp(String.raw`(?:limit(?:\s*order)?\s*(?:at|@)?|${NOT_OUT}(?:(?<![\p{L}])at\b|@))\s*\$?\s*${NUM}(?!\s*(?:x|%))`, "iu"));
  if (limit) {
    const v = normalizeNumber(limit[1]!);
    if (v) {
      fields.orderType = "limit";
      fields.limitPrice = v;
    }
    t = t.replace(limit[0], " ");
  } else {
    fields.orderType = "market";
  }

  const sym = symbolOf(t, symbols);
  if (sym.symbol) fields.symbol = sym.symbol;

  // Size: "$100 position" / "$100 notional" is notional; "2 SOL" is base; "$100" or "100 usdc" alone is margin.
  const notional = t.match(new RegExp(String.raw`\$\s*${NUM}\s*(?:position|notional|size|worth)|${NUM}\s*${USD_AFTER}\s*(?:position|notional|worth)`, "iu"));
  // Not preceded by "$": "$100 SOL" is 100 USDC on SOL, not 100 SOL.
  // Base units only in the market's own symbol (or its name), never "bonk" for a kBONK market.
  const baseWords = [...symbolWords(symbols)].filter(([w, sym]) => w === sym.toLowerCase() || w in NAME_ALIASES).map(([w]) => escapeRe(w));
  const base = baseWords.length ? t.match(new RegExp(String.raw`(?<!\$\s?)(?<![\d.,])${NUM}\s*(${baseWords.join("|")})\b`, "i")) : null;
  // "$40x" is an amount or a leverage: neither is taken, and the card asks.
  const margin = t.match(new RegExp(String.raw`\$\s*${NUM}(?![\d.,]*\s?[x×](?![A-Za-z\d]))|${NUM}\s*${USD_AFTER}`, "iu"));
  if (notional) {
    const v = normalizeNumber(notional[1] ?? notional[2]!);
    if (v) fields.size = { value: v, unit: "usd_notional" };
  } else if (base) {
    const v = normalizeNumber(base[1]!);
    if (v) fields.size = { value: v, unit: "base" };
  } else if (margin) {
    const v = normalizeNumber(margin[1] ?? margin[2]!);
    if (v) fields.size = { value: v, unit: "usd_margin" };
  }

  const side = sideOf(t);
  if (side) fields.side = side;

  // "With stop loss and 5x leverage": the 5 is no level. What has been read as size is out of the text by now, like the rest.
  const size = notional ?? base ?? margin, wanted = (size ? t.replace(size[0], " ") : t).replace(NOT_WANTED, " "), levelMissing = NO_LEVEL.test(wanted);
  const withoutLevel = levelMissing ? ([["stopLoss", STOP_WORDS], ["takeProfit", TP_WORDS]] as const).filter(([, words]) => noLevel(words).test(wanted)).map(([field]) => field) : [];

  const isOrder = !isQuestion(text) && !isStandingRule(text, symbols) && !declined(text) && !levelMissing && !!fields.side && (!!fields.symbol || !!sym.unsupported || !!fields.size)
    && (!!fields.size || onlyOrderWords(t, symbols, sym.unsupported));
  return { fields, unsupportedSymbol: sym.unsupported, isOrder, withoutLevel, unread: leftUnread(text, wanted, fields, symbols) };
}

/**
 * Words that say nothing about the order, for `leftUnread` only. Shorter than ORDER_WORDS on purpose: that list decides who
 * reads the message, this one whether money may move without a tap. Add filler words only, never one that names a part of the
 * order ("limit", "leverage", "stop", "spot"), turns it around ("no", "không") or tells a story ("I", "my", "add"). Vietnamese
 * is often typed without accents: "dong" may be "đóng" (close), "cho" "chờ" (wait), "con" "còn" (still), "mot" "mốt" (in two days). None is filler.
 */
const FILLER = new Set(("long short buy sell go enter take get set place a an the me lets let's want wanna some of on with at for in and please pls plz thanks quick quickly using now right away immediately asap ok okay yes hey hi hello sigma "
  + "trade order perp perps perpetual futures size market price current margin usdc usdt usd dollar dollars u phoenix "
  + "mua bán vào vao mở mo đặt dat lệnh lenh giúp giup với voi đi di nhé nhe nha ngay luôn luon một coin đồng muốn muon ạ và va").split(" "));
/** Filler only as a whole: "I want to long", but not "I long" (it may tell what happened) nor "long SOL to $100". */
const FILLER_PHRASES = /(?<![\p{L}\p{N}])(?:i want(?: to)?|i wanna|i['’]d like to|want to|thank you|(?:long|short) position|(?:cho|giúp|giup|hộ|ho|giùm|gium) (?:tôi|toi|tao|mình|minh|em|anh|t)|(?:tôi|toi|tao|mình|minh|em|anh|t) (?:muốn|muon)|(?:vị thế|vi the) (?:long|short)|(?:giá )?thị trường|(?:gia )?thi truong|bây giờ|bay gio)(?![\p{L}\p{N}])/giu;
/**
 * "Open" as in "open a long": it starts a clause (a greeting or "I want to" may stand before it) and the side or the trade
 * follows in the same clause. Anywhere else it may be a time: "at the open", "long SOL open", "long SOL now, open".
 */
const TO_OPEN = /(?<=(?:^|[.,!:;]|(?<!\p{L})(?:please|pls|plz|sigma|ok|okay|yes|hey|hi|hello|now|lets|let['’]s|and|to|wanna))\s*)open(?![\p{L}\p{N}])(?=[^.,!:;]*(?<!\p{L})(?:long|short|buy|sell|position|trade|order)(?!\p{L}))/giu;

/**
 * What stands in the sentence once every field is taken out: words that are neither filler nor a name of the market that was
 * read, and signs that are not plain punctuation ("½" too: the number check knows only 0 to 9). In a sentence with an amount
 * such a word may be all that says "do not do this now", and no list of those words is ever complete (spec strategy-builder 15.1).
 */
function leftUnread(whole: string, rest: string, fields: OrderFields, symbols: readonly string[]): string[] {
  const names = symbolWords(symbols), out: string[] = /(?<![\p{L}\p{N}])[-−](?=[$\d])/u.test(whole) ? ["-"] : [];
  const text = rest.normalize("NFC").replace(TO_OPEN, " ").replace(FILLER_PHRASES, " ");
  for (const m of text.matchAll(/\p{L}[\p{L}\p{M}\p{N}'’]*|[^\p{L}\d\s.,!:;$()&/+-]/gu)) {
    const raw = m[0], w = raw.toLowerCase().replace(/’/g, "'");
    const ownField = (fields.leverage && /^(?:x|leverage|lev|đòn|bẩy|don|bay)$/.test(w)) || (fields.limitPrice && /^(?:limit|entry)$/.test(w));
    if (!ownField && !FILLER.has(w) && !(fields.symbol && names.get(w) === fields.symbol) && !out.includes(raw)) out.push(raw);
  }
  return out;
}

/** Before "at 160": words that close a position, with up to three words between ("close my long at 160"). */
const NOT_OUT = String.raw`(?<!(?<![\p{L}])(?:(?:exit(?:ing)?|clos(?:e|ing)|cut|get(?:ting)?\s+out|out|take(?:\s+\p{L}+){1,2}\s+off|(?<!(?:the|this|that|a)\s)dump)(?:\s+\p{L}+){0,3}|(?:thoát|thoat|đóng|dong|cắt|cat|chốt|chot)(?:\s+(?:hết|het|lệnh|lenh|vị\s+thế|vi\s+the))?)\s*)`;

const SIDE_WORDS = "long|short|buy|sell|mua|bán|ban";
const DECLINED = new RegExp(String.raw`(?<![\p{L}])(?:\p{L}+n['’]t|dont|wont|not|never|cannot|no\s+longer|đừng|dung|không|khong|ko|chưa|chua)(?:\s+(?:want|wanna|going|gonna|like|plan|planning|ready|to|ever|really|even|again|go|open|take|enter|place|put|on|a|an|the|any|muốn|nên|phải|có|được|cần|định|vào|mở|đặt|lệnh|thêm|muon|nen|phai|co|duoc|can|dinh|vao|mo|dat|lenh|them)){0,5}\s+(${SIDE_WORDS})(?![\p{L}])`, "giu");
/** "Don't long $100 BTC", "đừng long 100$ SOL": every opening the message names is one the user does not want. */
export function declined(text: string): boolean {
  const t = text.normalize("NFC").replace(/\s+/g, " "), refused = [...t.matchAll(DECLINED)].length;
  return refused > 0 && refused === [...t.matchAll(new RegExp(String.raw`(?<![\p{L}])(?:${SIDE_WORDS})(?![\p{L}])`, "giu"))].length;
}

/** A question about trading ("should I long SOL?", "có nên long SOL không") is not an order. */
export const isQuestion = (text: string): boolean => /\?|\b(should|would|could|is it|is now|why|what|how|when|worth(?! of))\b/i.test(text) || isVietnameseQuestion(text);

const ORDER_WORDS = new Set(("long short buy sell go open enter take place put make start get set add a an the my me i im want to wanna lets let us some of on with at for in into and then please pls plz now right away immediately asap ok okay yes hey hi hello sigma position trade order perp perps perpetual "
  + "size market limit price current spot leverage lev margin stop loss sl tp profit target usdc usdt usd dollar dollars u no without phoenix "
  + "mua bán ban vào vao mở mo đặt dat lệnh lenh vị vi thế the cho tôi toi tao mình minh em anh giúp giup hộ ho giùm gium với voi giá gia thị thi trường truong đi di nhé nhe nha ngay luôn luon bây bay giờ gio một mot con đồng dong coin đòn don bẩy bay cắt cat lỗ lo dừng dung chốt chot lời loi lãi lai muốn muon ạ thôi thoi không khong cần can và va").split(" "));
/**
 * "Long BTC 1h on strength", "short SOL or NEAR, whichever fell more": no amount, and words an order does not have. Such a
 * sentence may be an idea for a strategy, so the model reads it. It could not be placed anyway: an order needs its amount.
 */
function onlyOrderWords(rest: string, symbols: readonly string[], unsupported?: string): boolean {
  const names = symbolWords(symbols);
  return [...rest.normalize("NFC").toLowerCase().matchAll(/(?<![\p{L}\p{N}])\p{L}[\p{L}\p{N}']*/gu)].every(([w]) => ORDER_WORDS.has(w) || names.has(w) || w === unsupported?.toLowerCase());
}

/**
 * Vietnamese questions, often typed with no "?": "nên long SOL $100 không", "long SOL $100 được không",
 * "short BTC 5x ổn không", "mua SOL à". JavaScript's \b does not see Vietnamese letters as word letters,
 * so word edges here are written with Unicode lookarounds. A question is never an order (and never a live order).
 */
const VI_EDGE_BEFORE = String.raw`(?<![\p{L}\p{N}])`;
const VI_EDGE_AFTER = String.raw`(?![\p{L}\p{N}])`;
const VI_QUESTION_ANYWHERE = new RegExp(
  VI_EDGE_BEFORE +
    String.raw`(?:có\s+nên|nên\s+(?:.+\s+)?(?:không|ko|hông|chưa|nhỉ)|được\s+(?:không|ko|hông|chưa)|ổn\s+(?:không|ko|hông)|có\s+ổn|liệu|bao\s+nhiêu|có\s+phải|là\s+gì|thế\s+nào|ra\s+sao|tại\s+sao|vì\s+sao|không\s+nhỉ)` +
    VI_EDGE_AFTER,
  "iu",
);
/** A question particle as the last word: "... không", "... ko", "... chưa", "... nhỉ", "... hả", "... à", "... sao". */
const VI_QUESTION_END = new RegExp(VI_EDGE_BEFORE + String.raw`(?:không|ko|hông|hok|chưa|nhỉ|hả|hở|à|chăng|sao)[\s.!…]*$`, "iu");

export function isVietnameseQuestion(text: string): boolean {
  const t = text.normalize("NFC").trim();
  return VI_QUESTION_ANYWHERE.test(t) || VI_QUESTION_END.test(t);
}

/**
 * Amounts written the Vietnamese way, with dots as thousands separators ("1.000", "1.500", "2.000.000").
 * "1.000 USDC" may mean one thousand or one, so when such a number is the order's size the card asks
 * instead of guessing. Returns each such number the user wrote, as written.
 */
export function ambiguousThousands(fields: OrderFields, userText: string): string[] {
  const size = fields.size?.value;
  if (!size) return [];
  const sizeNum = Number(normalizeNumber(size) ?? NaN);
  const out: string[] = [];
  for (const m of userText.matchAll(/(?<![\d.,])([1-9]\d{0,2}(?:\.\d{3})+)(?![\d,]|\.\d)/g)) {
    const tok = m[1]!;
    const groups = tok.split(".").length - 1;
    // "2.000.000" cannot be a decimal; "1.000" is the size read as 1.
    if (groups > 1 || Number(tok) === sizeNum) out.push(tok);
  }
  return out;
}

/** Each number the user wrote, in order, one entry per occurrence, with its equal forms ("10.0" and "10"). */
function numberTokens(text: string): Array<Set<string>> {
  const out: Array<Set<string>> = [];
  for (const m of expandThousands(text).matchAll(new RegExp(NUM, "g"))) {
    const n = normalizeNumber(m[1]!);
    if (n) out.push(new Set([n, String(Number(n))]));
    // A zero is still a number the user wrote ("0x", "$0"): no field can take it, so the order stops.
    else out.push(new Set(["0"]));
  }
  return out;
}

/**
 * Values in fields that do not appear in the user's own text. Empty means every number came from
 * the user. Each number the user wrote fills one field only: in "long SOL 10x" the 10 is the
 * leverage and cannot also be the size.
 */
export function numbersNotFromUser(fields: OrderFields, userText: string): string[] {
  const tokens = numberTokens(userText);
  const used = new Set<number>();
  const values = [fields.size?.value, fields.leverage, fields.stopLoss?.value, fields.takeProfit?.value, fields.limitPrice].filter(
    (v): v is string => typeof v === "string",
  );
  return values.filter((v) => {
    const n = normalizeNumber(v);
    if (!n) return true;
    const forms = [n, String(Number(n))];
    const i = tokens.findIndex((t, idx) => !used.has(idx) && forms.some((f) => t.has(f)));
    if (i < 0) return true;
    used.add(i);
    return false;
  });
}

/**
 * Numbers the user wrote that no field took, in the order written. A number code could not place
 * (for example a leverage form it does not know) must stop the order, never be silently dropped:
 * dropping "x3" would place the order at the default leverage.
 */
export function unusedUserNumbers(fields: OrderFields, userText: string): string[] {
  const tokens = numberTokens(userText);
  const used = new Set<number>();
  const values = [fields.size?.value, fields.leverage, fields.stopLoss?.value, fields.takeProfit?.value, fields.limitPrice].filter(
    (v): v is string => typeof v === "string",
  );
  for (const v of values) {
    const n = normalizeNumber(v);
    if (!n) continue;
    const forms = [n, String(Number(n))];
    const i = tokens.findIndex((t, idx) => !used.has(idx) && forms.some((f) => t.has(f)));
    if (i >= 0) used.add(i);
  }
  return tokens.filter((_, idx) => !used.has(idx)).map((t) => [...t][0]!);
}

/** Coerces untrusted input (for example LLM tool arguments) into OrderFields, dropping anything malformed. */
export function coerceFields(raw: unknown, symbols: readonly string[] = knownSymbols()): OrderFields {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: OrderFields = {};
  const sym = typeof r.symbol === "string" ? r.symbol.trim() : "";
  const match = symbols.find((x) => x === sym) ?? symbols.find((x) => x.toUpperCase() === sym.toUpperCase());
  if (match) out.symbol = match;
  if (r.side === "long" || r.side === "short") out.side = r.side;
  const num = (v: unknown) => (typeof v === "string" || typeof v === "number" ? normalizeNumber(String(v)) : null);
  const size = r.size as Record<string, unknown> | undefined;
  if (size && ["usd_margin", "usd_notional", "base"].includes(String(size.unit))) {
    const v = num(size.value);
    if (v) out.size = { value: v, unit: size.unit as SizeUnit };
  }
  const lev = num(r.leverage);
  if (lev) out.leverage = lev;
  for (const key of ["stopLoss", "takeProfit"] as const) {
    const tr = r[key] as Record<string, unknown> | undefined;
    if (tr && ["pct", "price", "usd_loss"].includes(String(tr.unit))) {
      const v = num(tr.value);
      if (v) out[key] = { value: v, unit: tr.unit as TriggerUnit };
    }
  }
  out.orderType = r.orderType === "limit" ? "limit" : "market";
  const lp = num(r.limitPrice);
  if (out.orderType === "limit" && lp) out.limitPrice = lp;
  if (out.orderType === "limit" && !out.limitPrice) out.orderType = "market";
  return out;
}
