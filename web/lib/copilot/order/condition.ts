// An order with something else in it: a chart condition ("on oversold RSI"), a candle size, a time ("during the US
// session") or a way out no order has ("close at the US open"). An order opens at once and knows only side, market,
// amount, leverage, price, stop and target, so the rest would be gone in silence. Such a sentence goes to Sigma.
// A reason for opening now ("RSI looks low", "it just broke support") changes nothing and stays an order.
import { IDEAS, UNSUPPORTED, find, read, timeframesOf, type Text } from "../../lab/text";
import { NAME_ALIASES, knownSymbols } from "../markets";

const word = (source: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${source})(?![\\p{L}\\p{N}])`, "iu");
/** Ideas that are not about when to open: what a price did ("dropped 5%") and which coin is strongest are reasons here, and standing.ts reads them. */
const NOT_HERE: ReadonlySet<string> = new Set(["move", "leader", "interest", "hours"]);
const CHART_IDS: ReadonlySet<string> = new Set(["news", "copy", "elliott", "fibonacci", "ichimoku", "stochastic", "vwap", "supertrend", "oscillators", "heikin", "smc", "levels", "divergence", "patterns", "candles", "chain"]);
const CHART = [...IDEAS.filter((i) => !NOT_HERE.has(i.id)), ...UNSUPPORTED.filter((u) => CHART_IDS.has(u.id))].flatMap((x) => x.terms).concat(
  "open interest", "candles?", "candlesticks?", "bars", "wicks?", "charts?", "nến", "(?:dips?|drops?|falls?|pull ?backs?|pumps?|rises?) (?:of|by) \\d", "(?:stronger|weaker) than", "(?:out|under)perform(?:s|ing|ed)?", "(?:mạnh|yếu) hơn", "atr", "tsl", "trail(?:s|ing)?", "\\d+[ -]?(?:day|week|bar|period)s?", "momentum", "pull ?backs?", "retests?", "reversals?", "swing (?:highs?|lows?)", "consolidat(?:ion|ing)", "sideways?", "signals?", "support", "hỗ trợ", "tín hiệu", "đi ngang", "đảo chiều", "đà (?:tăng|giảm)");
const TIMES = IDEAS.find((i) => i.id === "hours")!.terms.concat("for (?:\\d+ |a |an |the |one |half an? |a few |a couple of |several )?(?:hours?|days?|weeks?|months?|nights?)", "(?:this|next|end of(?: the)?) (?:week|month)", "(?:đầu|giữa|cuối) (?:tuần|tháng|ngày|phiên)");

/** Said next to a chart word, these make it a look at the chart as it is now. */
const LOOKS = "looks?|looking|seems?|feels?|trông|nhìn|có vẻ|trong co ve", BECAUSE = "because|cause|cuz|since|given|now that|vì|bởi|tại vì";
const REASON_HERE = word(`${LOOKS}|${BECAUSE}`);
const REASON = word(`${LOOKS}|${BECAUSE}|is|are|was|were|has|have|had|it'?s|that'?s|just|already|still|broke|fell|rose|held|(?:i|we) (?:\\p{L}+ )?(?:like|love)|thấy|đẹp|ngon|\\p{L}{3,}(?:ed|ped)|vừa|mới|đã|đang|rồi|vua|dang|da|roi|quá (?:đẹp|ngon|tốt|xấu)`);
const THIS = /(?:^|[^\p{L}])(?:this|that|these|those)(?: \p{L}+)? $|(?:^|[^\p{L}])(?:cái|con|cây) $/iu;
/** "Long $100 SOL it is oversold": right before the chart word it is a look at the chart. Anywhere else it says nothing about it, and "while it's oversold" waits. */
const IT_IS = /(?:^|[^\p{L}])(?<!(?:^|[^\p{L}])(?:while|when|whenever|if|once|until|till|as|moment|provided|assuming|unless|time) )it(?:'?s| is)(?: (?:so|very|really|too|way|already|now|still))? $/iu;
/** A way out or a wait in the same part of the sentence: no reason then, the order would lose it. */
const DOES = word("close|exit|sell when|stop|stops|sl|tp|take ?profit|target|get out|when|if|until|once|wait|(?<!(?:giá|nến|vừa|mới|đã|gia|nen|vua|moi|da) )(?:đóng|dong)|thoát|thoat|cắt lỗ|cat lo|dừng lỗ|chốt|chot|khi|nếu|neu|đợi|chờ");

const SIDE = "long|short|buy|sell|mua|bán|ban", MONEY = "\\$ ?\\d|\\d[\\d.,]*k? ?(?:\\$|usdc|usdt|usd|u|đô|dollars?)";
const OPENS = word(SIDE), SIZED = new RegExp(`${MONEY}|(?:${SIDE}) \\d`, "iu");
/** "Buy the dip, long $100 SOL": what the user is doing now, not something to wait for. */
const SLOGAN = new RegExp(`^(?:${SIDE}|fade) (?:the|this|that) \\p{L}+(?: \\p{L}+)?$`, "iu");
const GREETING = /^(?:(?:hey|hi|hello)[ ,]+)?(?:good )?(?:morning|afternoon|evening)(?: \p{L}+)?[,!. ]+|^chào buổi (?:sáng|trưa|chiều|tối)(?: \p{L}+)?[,!. ]+/iu;

/**
 * "Long $100 BTC on strength": after the opening, a phrase that starts like a condition and names nothing an order has.
 * The list says what an order does have, so that a wording nobody thought of is not opened.
 */
const AFTER = "on|during|above|below|under|over|at|in|into|near|around|inside|outside|within|against|off|upon|with|by|from|through|trên|dưới|trong|ngoài|với|theo|quanh|gần|vùng|tại|ở|vào|tren|duoi|theo|voi|vao";
/** "A tight stop at 60000" has its number; "tight stops" and "low leverage" say something the order would lose. */
const FILLER = "(?:(?:a|an|the|my|our|your|some|full|only|just|about|around|roughly|exactly|no|without|current|same|default|main|của|một|cái|mức|số|khoảng) |(?:tight|wide|hard|high|low|small|big) (?=[^,;]*\\d))*";
const HAS = `(?:x ?)?\\$?[\\d.,]*\\d|entry(?: price)?(?= (?:at |@ ?|of |around )?\\$?\\d)|market|limit|price|spot|perps?|perpetuals?|leverage|lev|margin|cross|isolated|stop|stops|stop-?loss|sl|tp|take|profit|target|loss|risk|size|phoenix|solana|account|wallet|portfolio|balance|funds|money|position|trade|order|paper|demo|virtual|takeprofit|moment|once|now|all|total|least|most|max(?:imum)?|usdc|usdt|usd|dollars?|this|that|it|me|here|full|half|long|short|and|`
  + "đòn|don bay|lệnh|lenh|giá|gia|thị trường|thi truong|ví|tài khoản|tai khoan|vốn|von|tiền|tien|ký quỹ|cắt|cat lo|dừng|chốt|chot|vị thế|vi the|ngay|luôn|luon|đi|di|thôi|nhé|nha|nhe|cho|giúp|giup|hộ|tôi|toi|tao|mình|minh|em|anh|mua|bán|đây|này";
const LOOSE = new RegExp(`(?<![\\p{L}\\p{N}])(?:${AFTER}) +(?!case )(?!${FILLER}(?:${HAS})(?![\\p{L}]))${FILLER}(\\p{L}+)`, "giu");

/** NEAR the coin, not the word: in capitals, with a "$", or where nothing can be near ("20 near at 3x"). */
const coinNear = (s: string) => s.replace(/(?<![\p{L}\p{N}])\$?near(?![\p{L}\p{N}])/giu, (x, at: number) =>
  x.startsWith("$") || (x === "NEAR" && /[a-z]/.test(s)) || /^\s*(?:$|[,.;!?]|(?:x ?\d|\d+ ?x|at|with|now|please|sl|tp|stop|take|đòn|don|cắt|cat|chốt|chot)(?!\p{L}))/iu.test(s.slice(at + x.length)) ? "SOL" : x);

/** A way out with no number: "close tonight", "close half and let the rest run", "đóng khi có lãi". "Chốt nhé" is only a yes. */
const LEAVES = /(?<![\p{L}\p{N}])(?:close|exit|get out|flatten|unwind|scale out|cover(?! me(?!\p{L}))|(?<!rate )cut(?! loss)|(?<!(?:giá|nến|vừa|mới|đã|gia|nen|vua|moi|da) )(?:đóng|dong)|thoát|thoat|(?:chốt|chot)(?! (?:lời|loi|lãi|lai|nhé|nhe|nha|luôn|luon|đi|di|thôi|kèo|lệnh|lenh|deal)(?!\p{L}))(?= \p{L}))(?!\p{L})(?![^]*\d)/iu;
/** "Chốt một nửa rồi để phần còn lại chạy": here "rồi" is "then", not "already". */
const THEN = / (?:rồi|roi) (?=(?:để|de|giữ|giu|dời|doi|kéo|keo|thả|tha|cho)(?!\p{L}))/giu;
/** "Close my short and long $100 BTC": the order would open and close nothing. */
const LEAVES_FIRST = /^\s*(?:please |ok |now )?(?:close|exit|đóng|thoát)(?!\p{L})/iu;
/** An entry at a better price than now, without the price. */
const CHEAPER = word("(?:lower|cheaper)(?! (?:leverage|lev|risk|size|than usual))|(?:thấp|rẻ|thap) (?:hơn|hon)");

const LEVEL_FROM_ENTRY = /(\d ?(?:%|percent|pct|phần trăm|phan tram)) (?:(stop|target|sl|tp|stop[ -]?loss|take[ -]?profit) )?(below|under|above|over|(?:away )?from|off) (?:the |my )?entry(?: price| point)?(?![\p{L}])/giu;
/** "Stop loss 5% below entry" says what "stop loss 5%" says. On the wrong side of the entry it does not, and stays; so does "$5 below entry", which is no price of 5. */
const fromEntry = (s: string): string => {
  const first = OPENS.exec(s)?.[0]?.toLowerCase(), long = first === "long" || first === "buy" || first === "mua";
  return s.replace(LEVEL_FROM_ENTRY, (all, level: string, own: string | undefined, way: string, at: number) => {
    const kind = (own ?? [...s.slice(0, at).matchAll(/(?<![\p{L}])(?:stop|sl|cắt|cat|dừng|dung|target|tp|take|chốt|chot)(?![\p{L}])/giu)].at(-1)?.[0] ?? "").toLowerCase();
    const stop = /^(?:st|sl|cắt|cat|dừng|dung)/.test(kind), below = /^(?:below|under)$/i.test(way), neutral = /from|off/i.test(way);
    return kind && (neutral || below === (stop === long)) ? level + " ".repeat(all.length - level.length) : all;
  });
};

type Part = { start: number; end: number };
function parts(s: string): Part[] {
  const out: Part[] = []; let from = 0;
  for (const m of s.matchAll(/[,;](?!\d)|[.!](?=\s|$)| - | (?:and|then|và|rồi) (?=(?:stop|sl|tp|take|close|exit|cắt|chốt|đóng))| (?=(?:because|cause|cuz|vì|bởi|tại vì)(?!\p{L}))/giu)) { out.push({ start: from, end: m.index }); from = m.index + m[0].length; }
  out.push({ start: from, end: s.length });
  return out.filter((p) => s.slice(p.start, p.end).trim());
}

/** Does the sentence hold more than an order can carry? */
export function hasCondition(input: string, symbols: readonly string[] = knownSymbols()): boolean {
  const t: Text = read(fromEntry(input.replace(GREETING, ""))), s = t.plain, all = parts(s);
  const own = all.find((p) => OPENS.test(s.slice(p.start, p.end)) && SIZED.test(s.slice(p.start, p.end)) && !SLOGAN.test(s.slice(p.start, p.end).trim())) ?? all.find((p) => OPENS.test(s.slice(p.start, p.end)));
  if (!own) return false;
  const frames = timeframesOf(t).filter((f) => f.token && (f.value || f.raw)).map((f) => ({ start: f.token!.start, end: f.token!.end }));
  const times = find(t, TIMES), chart = [...find(t, CHART), ...frames];
  for (const p of all) {
    const text = s.slice(p.start, p.end), inside = (x: Part) => x.start >= p.start && x.start < p.end, reason = (p === own ? REASON_HERE : REASON).test(text);
    if (SLOGAN.test(text.trim())) continue;
    if (p === own ? LEAVES_FIRST.test(text) || LEAVES.test(text.slice(OPENS.exec(text)!.index)) : LEAVES.test(text) && (!reason || !REASON.test(text.replace(THEN, " ")))) return true;
    if (!reason && CHEAPER.test(text)) return true;
    if (times.some(inside) && (p === own || !reason || DOES.test(text))) return true;
    for (const x of chart.filter(inside)) if (!THIS.test(s.slice(p.start, x.start)) && !IT_IS.test(s.slice(p.start, x.start)) && (!reason || (p !== own && DOES.test(text)))) return true;
  }
  const markets = new Set([...symbols.map((x) => x.toLowerCase()), ...Object.keys(NAME_ALIASES)]);
  // The opening, and each way out: "close at the end of the day" and "stop below the last low" have no number to use.
  return all.some((p) => {
    const text = coinNear(t.original.slice(p.start, p.end)), at = (p === own ? OPENS : DOES).exec(text);
    return at !== null && !REASON_HERE.test(text) && [...text.slice(at.index).matchAll(LOOSE)].some((m) => !markets.has(m[1]!.toLowerCase()));
  });
}
