// Tells a rule for later ("mua BTC khi RSI dưới 30", "buy $100 BTC every Monday") from an order to open now. Read as an
// order, a rule would open at once, and with full access without another look. A condition about closing ("cắt lỗ khi giảm
// 3%", "close it if it drops") belongs to an order. When the words fit both, it is a rule: a refused order is typed again,
// a wrong one is a position.

import { hasCondition } from "./condition";

const word = (source: string, flags = "iu") => new RegExp(`(?<![\\p{L}\\p{N}])(?:${source})(?![\\p{L}\\p{N}])`, flags);
const DAY = "(?:mon|tues|wednes|thurs|fri|satur|sun)days?";

/** Again and again, or on an event. */
const AGAIN = word([
  `(?:every|each) (?:single |other |second )?(?:\\d+ ?(?:m|h|d|w|mins?|minutes?|hours?|days?|weeks?|months?)|hours?|days?|weeks?|months?|morning|evening|night|time|${DAY}|(?:(?:red|green|big|small|\\d+ ?%) )?(?:candles?|bars?|dips?|drops?|pullbacks?|breakouts?))`,
  `on (?:every |each |all )?(?:${DAY}|weekends?|dips|drops|pullbacks)`,
  "on (?:a |an |any |the )?(?:break ?outs?|break ?downs?|golden cross|death cross|retest|pullback)", "on (?:a|any) dip",
  "(?:once|twice|(?:\\d+|two|three) times) (?:a|per|each|every) (?:hour|day|week|month)", "per (?:hour|day|week|month)",
  "(?:on (?:a |an |the )?(?:\\d+ ?\\p{L}+ )?|(?:daily|hourly|weekly|candle|bar|\\d+ ?[mhdw]) )(?:close|candle|bar) (?:above|below|over|under)",
  // An entry at the next event: "at the next dip", "on a break above", "at breakout".
  "next (?:time|dip|drop|break|breakout|breakdown|pullback|retest|candle|bar|open|close)", "(?:at|on|upon) (?:a |an |any )?(?:break(?:[ -]?(?:out|down))?|cross|pullback|retest)", "(?:at|upon) (?:a |an |any )?(?:dip|drop)",
  "(?:daily|weekly|monthly)(?! (?:candles?|charts?|close|time ?frame|tf|trend|bias|bars?|rsi|macd|volume|highs?|lows?|levels?|support|resistance|looks?))",
  "dca", "(?<!as )always(?! (?:use|set|with|at|keep|on))", "keep (?:buying|selling|longing|shorting|adding)", "auto(?:matically)?[ -]?(?:buy|sell|long|short)", "tự động (?:mua|bán|long|short|vào)", "tu dong (?:mua|ban|long|short|vao)",
  "(?:mỗi|hàng|hằng|moi|hang) (?:đầu |cuối |dau |cuoi )?(?:\\d+ ?)?(?:giờ|gio|h|phút|phut|ngày|ngay|tuần|tuan|tháng|thang|sáng|sang|lần|lan|khi|thứ|thu)", "định kỳ|dinh ky", "đều đặn|deu dan", "(?:mua|bán|gom|vào|ban|vao) (?:dần|từ từ|dan|tu tu)",
  "(?:and|then|rồi|roi) (?:buy|long|short|enter) (?:it )?again", "again and again", "repeat(?:edly|ing)?", "x ?\\d+ times", "average (?:down|up|in)", "scale in", "martingale", "pyramid(?:ing)?", "(?:auto[ -]?)?compound(?:ing)?", "re-?enter",
  "lặp lại|lap lai", "vào lại|vao lai", "nhồi (?:thêm|lệnh)|nhoi them",
].join("|"));
const LEVEL = "(?:[<>]=?|below|above|under|over|cross(?:es|ing)?|dưới|trên|cắt|duoi|tren|cat)";
/** Words of a rule book, not of an order. An indicator alone ("RSI looks low") is only a reason. */
const BOOK = word(["(?:strongest|weakest) (?:of|among|coins?|markets?)", "(?:coin|đồng|con|mã|dong|ma) (?:mạnh|yếu|manh|yeu) nhất", "positions? at (?:a time|once)", "strateg(?:y|ies)", "back ?test(?:ing)?", "chiến lược", "chien luoc",
  // "$150 per trade", "on a 55 bar breakout", "2 trades a day". "That 4h candle looks strong" and "on this breakout" are reasons.
  "(?:per|each|every) (?:trade|position)", "mỗi (?:lệnh|vị thế)|moi (?:lenh|vi the)", "on (?:(?:an?|the|any|every) )?(?:\\d+ ?\\p{L}+ )?breakouts?",
  // "Rồi giá đóng trên dải trên": a close to wait for. "Giá đóng trên kháng cự rồi" and "bollinger squeeze looks ready" are reasons.
  "(?:giá|nến|gia|nen) (?:đóng|dong) (?:cửa |cua )?(?:trên|dưới|tren|duoi) (?:dải|dai|band|bollinger|ema|sma|ma|đường|duong)(?![^,.;]{0,20} (?:rồi|roi))", "(?:trades?|positions?|lệnh|lenh) (?:a|per|mỗi|một|moi|mot) (?:day|ngày|ngay)",
].join("|"));
const INDICATOR = new RegExp(`(?<![\\p{L}\\p{N}])(?:rsi|macd|[es]ma|ma(?= ?\\d)|adx|stoch(?:astic)?|bollinger)[^,.;]{0,14}?(?:${LEVEL}|\\d)`, "iu");
/** What a price does, said as something to wait for: "dropped", "đã giảm" and "is down" look back and are not here. */
const MOVES = "breaks|hits|drops|falls|dips|crosses|touches|reaches|rises|pumps|dumps|loses|closes|retests|reclaims|(?:goes|gets|is|price) (?:to|above|below|over|under)|(?<!(?:đã|vừa|mới|đang|da|vua|moi|dang) )(?:giảm|tăng|về|chạm|vượt|thủng|xuống|lên|rớt|sập|phá|đạt|giam|tang|ve|cham|vuot|thung|xuong|len|rot|sap|pha|dat)";
const ENTER = "long|short|buy|sell|enter|open|mua|bán|vào|mở|ban|vao|mo";
/** The event first, then the opening: "BTC xuống 60k thì mua", "RSI thấp -> mua", "BTC breaks 70k, long", "giảm 5% là mua". */
const THEN_OPEN: readonly RegExp[] = [
  new RegExp(`(?<![\\p{L}\\p{N}])(?:(?<!(?:vậy|thế|thôi|ok|okay|rồi|vay|the|thoi|roi) )(?:thì|thi)|(?<!(?:ok|okay|alright|well|now|so|sure|yes|and) )then)(?![\\p{L}]),? (?:[\\p{L}']+ ){0,2}?(${ENTER})(?![\\p{L}])( (?:lại|lai|back))?`, "giu"),
  new RegExp(`(?:->|=>|→) ?(?:[\\p{L}']+ ){0,2}?(${ENTER})(?![\\p{L}])( (?:lại|lai|back))?`, "giu"),
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${MOVES})(?![\\p{L}])(?=[^.;]{0,24}\\d)(?![^.;]{0,30}(?:rồi|already|today|hôm nay|\\p{L} qua(?![\\p{L}])))[^.;]{0,24}?[ ,:](?:là |la )?(${ENTER})(?![\\p{L}])( (?:lại|lai|back))?`, "giu"),
];
/** An entry above or below a price with no order type: "long $100 BTC above 70000", "buy stop 70000". */
const ENTRY_LEVEL = /(?<![\p{L}\p{N}])(?:long|short|buy|sell|mua|bán)(?: \$?\d[\d.,]*(?: ?(?:\$|usdc|usdt|usd|đô|do|k))?)?(?: (?:of|of the))?(?: \p{L}{2,8})? (?:above|over|below|under|trên|dưới|tren|duoi) \$?\d/iu;
const STOP_ENTRY = /(?<![\p{L}\p{N}])(buy|sell)[ -]stop(?![ -]?loss)(?![\p{L}])/giu;

const CONDITION = word([
  "if(?! (?:possible|you can|u can))", "in case", "provid(?:ed|ing)", "assuming", "when(?:ever)?", "once(?= \\p{L})(?! (?:now|only|today|more|again))", "as soon as(?! (?:possible|you can|u can))", "as long as(?! possible)", "after(?! all)", "until", "while", "unless", "(?<!(?:at|for|of) )the moment(?! is)",
  "wait(?:ing)? (?:for|until|till)", "(?:sau |trong |ngay |bất cứ |bat cu )?khi", "(?:nếu|neu)(?! (?:được|có thể|duoc|co the)(?![\\p{L}]))|hễ", "(?<!(?:cùng|một|mọi|cung|mot|moi) )(?:lúc|luc)(?! (?:này|nay|đó|do))", "đợi|chờ|canh",
  "should (?:\\p{L}+ ){1,2}(?:dip|drop|fall|hit|reach|break|rise|go|touch|pull|cross)",
  // A time that is not now. "Down 5% in 2 hours" looks back.
  "tomorrow|tonight|later|soon(?! as)|eod|eow", "not (?:yet|now)", "pending", "following (?:a|an|the)", "the (?:second|minute|instant) (?:it|btc|eth|sol|price|the)", "(?:post|pre)[ -](?:cpi|fomc|fed|nfp|news|open|close|market|earnings)",
  "as (?:it|price|the price) (?!(?:is|was|has|looks|seems|does)(?!\\p{L}))\\p{L}+s", "(?:để |de )?sau(?=\\s*(?:$|[.!,]))", `next (?:hour|day|week|month|${DAY})`, "(?<!% )in (?:\\d+|an?|one|two|half an) ?(?:m|h|d|mins?|minutes?|hours?|days?|weeks?)", "at \\d{1,2}(?::\\d\\d)? ?(?:am|pm)",
  "(?:sáng|trưa|chiều|tối|đêm|ngày|sang|trua|chieu|toi|dem|ngay) mai", "tối nay|toi nay|ngày kia|ngay kia", "(?:tuần|tháng|tuan|thang) sau", "(?:tí|lát|chút|\\d+ (?:phút|giờ|tiếng|ngày)|ti|lat|chut|\\d+ (?:phut|gio|tieng|ngay)) (?:nữa|nua)", "sau \\d+ ?(?:phút|giờ|tiếng|ngày|h|p|phut|gio|tieng|ngay)",
].join("|"), "giu");

const STOPS = "stop(?:[ -]?loss)?|sl|cắt lỗ|dừng lỗ|cat lo|dung lo", TARGETS = "take[ -]?profits?|tp|(?:profit )?target|chốt lời|chốt lãi|chot loi|chot lai";
/** The close of a candle and "close to 60000" are not a way out, and a stop hunt is not a stop. */
const CLOSE = "(?<!(?:the|at|daily|hourly|weekly|day|candle|bar|next|session|\\d ?[mhdw]) )close(?! (?:to|above|below|over|under)(?![\\p{L}]))|(?:đóng|dong)(?! (?:nến|cửa|nen|cua))";
const LEAVE = `(?:${STOPS})(?! hunt)|${TARGETS}|exit|${CLOSE}|get out|(?<!(?:break|breaks|breaking) )out|(?<!rate )cut|(?<!(?:nến|ngày|nen|ngay) )(?:chốt|chot)|thoát|thoat`;
/** Selling closes what "long" or "mua" opened; alone it opens a short. */
const SELL = "sell|bán|ban|dump", COVER = "cover|buy back|mua lại|mua lai";
const OPEN = word("long|short|buy|sell|mua|bán");
const LONG = word("long|buy|mua"), SHORT = word("short|sell|bán");
/** Words that only say how a condition is met; the others ("after", "wait for", "tomorrow") put the whole order off. */
const IF = /^(?:if|in case|when(?:ever)?|once|as soon as|while|(?:sau |trong |ngay |bất cứ |bat cu )?khi|nếu|neu|hễ|lúc|luc)$/iu;
const BETWEEN = "(?: (?:it|them|all|half|everything|out|at|of|is|the|my|position|trade|order|hết|lệnh|vị thế|luôn|ngay|toàn bộ|het|lenh|vi the|luon|toan bo))*";
/** Words that make a condition one about opening. */
const SIGNAL = word("rsi|macd|[es]ma|ma ?\\d+|bollinger|adx|volume|funding|break(?:s|ing|out|down)?s?|cross(?:es|ing)?|phá|vượt|thủng|pha|vuot|thung|đỉnh|đáy|dips?|support|resistance|hỗ trợ|kháng cự|news|tin");
const AMOUNT = "\\d[\\d.,]*(?: ?%| ?k(?![\\p{L}])| ?(?:usdc|usdt|usd|\\$))?";
const PRICE_MOVED = "giảm|xuống|rơi|drops?|falls?|down|dumps?|giam|xuong|roi|tăng|lên|up|rises?|pumps?|gains?|tang|len|đạt|chạm|hit|hits|reached|reaches|lỗ|lãi|dat|cham|lo|lai|âm";
const THE_PRICE = "(?: (?:it|price|the price|giá|nó|gia|no))?(?: is| goes| đi| di)?", WAY = "(?: (?:by|to|about|down|up|xuống|lên|về|xuong|len|ve))*";
/** "Khi giá giảm", "if it dumps", "when hit" and no more: not "when the dollar falls". */
const JUST_MOVED = new RegExp(`^${THE_PRICE} (?:${PRICE_MOVED})${WAY}[.! ]*$`, "iu");
const DOWN = word("giảm|xuống|rơi|drops?|falls?|down|dumps?|giam|xuong|roi"), UP = word("tăng|lên|up|rises?|pumps?|gains?|tang|len"), REACHED = word("đạt|chạm|hit|hits|reached|triggered|lỗ|lãi|lời|dat|cham");

/** Which way the text has opened so far. "Buy back" closes a short. */
function opened(before: string): { long: boolean; short: boolean } {
  const own = before.replace(new RegExp(COVER, "giu"), ""), long = LONG.test(own);
  return { long, short: !long && SHORT.test(own) };
}
function aboutClosing(t: string, start: number, end: number): boolean {
  const before = t.slice(0, start), clause = t.slice(end).split(/[,;]|\. | and | then | và | rồi /iu)[0]!, term = t.slice(start, end).trim();
  const { long, short } = opened(before), leave = long ? `${LEAVE}|${SELL}` : short ? `${LEAVE}|${COVER}` : LEAVE;
  // "While it's cheap", "khi còn rẻ": how things are now.
  if (/^(?:while|khi)$/i.test(term) && /^ (?:it'?s|it is|still|they'?re|còn|đang|vẫn|con|dang)(?![\p{L}])/iu.test(clause) && !/\d/.test(clause) && !SIGNAL.test(clause)) return true;
  // "Close it if it drops", "stop loss khi giảm", but not "no stop loss when".
  const led = new RegExp(`(?<![\\p{L}\\p{N}])(?:${leave})${BETWEEN}[ :]*$`, "iu").exec(before);
  if (led) return !/(?:^| )(?:no|without|không|khong)(?: (?:need|cần|can|đặt|dat|có|co))? ?$/iu.test(before.slice(0, led.index));
  if ((!long && !short) || !IF.test(term)) return false;
  // "Cắt lỗ 5% khi giá giảm": the stop already has its number and this only says when a stop works.
  const done = new RegExp(`(?<![\\p{L}\\p{N}])(?:(${STOPS})|${TARGETS})(?: (?:at|of|is|là|ở))? ?[=:]? ?\\$?\\d[\\d.,]*(?: ?%| ?(?:usdc|usdt|usd|\\$))? ?$`, "iu").exec(before);
  if (done && !/\d/.test(clause)) return JUST_MOVED.test(clause) && ( REACHED.test(clause) || (Boolean(done[1]) === long ? DOWN : UP).test(clause));
  // "..., and if it pumps take profit 10%", "... . If price drops 5% stop out": a part of its own that ends in closing.
  const joined = /(?:^|\s)(?:and|then|và|rồi|va|roi)\s*$|\.\s*$/iu.test(before), comma = /[,;]\s*$/.test(before);
  if (!(joined || comma)) return false;
  // Only "the price moves this much, close" and nothing else: "if it moves out of the range" and "khi chốt nến xanh" are events.
  const way = new RegExp(`^(${THE_PRICE} (?:${PRICE_MOVED})${WAY}(?: ?\\$?${AMOUNT})?(?: (?:nữa|more|from (?:here|entry)))?) ?(?:thì |thi )?(?:${leave})(?![\\p{L}\\p{N}])${BETWEEN}((?: (?:là|ở))? ?\\$?${AMOUNT})?[.! ]*$`, "iu").exec(clause);
  if (!way) return false;
  const numbered = way[2] !== undefined;
  return !(numbered && (/\d/.test(way[1]!) || !joined));
}

/** A rule for later, or an order with a condition no order can carry (condition.ts). Neither opens now. */
export const isStandingRule = (text: string, symbols?: readonly string[]): boolean => isLater(text) || hasCondition(text, symbols);

export function isLater(text: string): boolean {
  const t = text.normalize("NFC").replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
  if (AGAIN.test(t) || BOOK.test(t) || INDICATOR.test(t) || ENTRY_LEVEL.test(t)) return true;
  // "Sell stop" protects a long and "thì bán" closes one; anything else that opens after an event is a rule.
  for (const m of t.matchAll(STOP_ENTRY)) { const { long, short } = opened(t.slice(0, m.index)); if (!(m[1]!.toLowerCase() === "sell" ? long : short)) return true; }
  for (const re of THEN_OPEN) for (const m of t.matchAll(re)) {
    const before = t.slice(0, m.index), { long, short } = opened(before), sells = /^(?:sell|bán|ban)$/iu.test(m[1]!);
    if ((long && sells) || (short && Boolean(m[2]))) continue;
    // "Long $100 BTC then buy ETH": one after the other, no event.
    if (/^then/i.test(m[0]) && OPEN.test(before)) continue;
    return true;
  }
  for (const m of t.matchAll(CONDITION)) if (!aboutClosing(t, m.index, m.index + m[0].length)) return true;
  return false;
}
