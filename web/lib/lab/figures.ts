// Numbers in what the model writes about a simulation. A sentence next to one may only repeat figures that are in the data
// the model was given (docs/specs/strategy-builder.md section 4: code builds every number).
import type { Lang } from "@4lpha/strategy-engine";
import type { ChatMessage } from "../llm";

type Kind = "pct" | "usd" | "count";
/** `gains`: results that are above zero, so that a minus before one is wrong. `returns`: what "it returned 5 %" may name. `split`: how many trades won and lost. */
type Known = Record<Kind, number[]> & { gains: number[]; returns: number[]; split: number[] };
/** "1,512.35" and "1.512,35" first: a thousands mark and a decimal one. */
const NUM = String.raw`\d{1,3}(?:,\d{3})+\.\d{1,2}(?!\d)|\d{1,3}(?:\.\d{3})+,\d{1,2}(?!\d)|\d{1,3}(?:[ \u00a0\u202f]\d{3})+[.,]\d{1,2}(?!\d)|\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?!\d)|\d{1,3}(?:[.,]\d{3})+(?![.,]?\d)|\d+(?:[.,]\d+)?`;
/** Every reading of "1.234", "1 234" and "12,5": English and Vietnamese write them the other way round. */
function readings(raw: string): { value: number; digits: number }[] {
  const both = /^(\d{1,3}(?:([ \u00a0\u202f.,])\d{3})+)([.,])(\d{1,2})$/.exec(raw);
  if (both && both[2] !== both[3]) return [{ value: Number(`${both[1]!.replace(/\D/g, "")}.${both[4]}`), digits: both[4]!.length }];
  if (/[ \u00a0\u202f]/.test(raw)) return [{ value: Number(raw.replace(/\D/g, "")), digits: 0 }];
  const parts = raw.split(/[.,]/), decimal = { value: Number(raw.replace(",", ".")), digits: parts[1]?.length ?? 0 };
  const grouped = parts.length > 1 && parts.slice(1).every((p) => p.length === 3);
  return grouped ? [{ value: Number(parts.join("")), digits: 0 }, ...(parts.length === 2 ? [decimal] : [])] : [decimal];
}

const COUNTED = String.raw` (?:closed |winning |losing |new )?(?:trades?|signals?|positions?|lệnh|tín hiệu|vị thế)(?![\p{L}])`;
const RESULT = /(?:return|hold|apr|apy|yield|pnl|(?<!take)profit|markets)\w*(?:Pct|Bps)?$/i, COUNT = /(?:trades|signals|positions|liquidations|wins|losses|openAtEnd|total|count)$/i;
/** Right before a percent: what the run returned. "Take profit of 6 %" and "once it gained 10 %" are rules of the card. */
const EARNED = /(?<![\p{L}])(?:returned|gained|made|earned|grew|(?:it|account|strategy|equity|backtest|test|run|card) (?:was|is|ended|finished) up|return (?:of|was|is)|(?<!take[ -]?)(?<!target (?=profit(?: is|:)))profit(?: of| was| is|:)?|(?:net )?result(?: of| was| is|:)|lợi nhuận(?: là| đạt)?|(?<!chốt )(?:lãi|lời))(?: (?:about|around|only|just|roughly|nearly|almost|a|an|total|khoảng|chỉ|được|gần))* ?$/iu, LOST = /(?<![\p{L}])(?:lost|(?:it|account|strategy|equity|backtest|test|run|card) (?:was|is|ended|finished) down|(?<!(?:cắt|dừng|chịu) )lỗ)(?: (?:about|around|only|just|roughly|nearly|almost|khoảng|chỉ|gần))* ?$/iu;
const RULED = /(?<![\p{L}])(?:once|when(?! (?:back)?test)|whenever|if|each|every|winn(?:ers?|ing (?:trades?|ones?))|los(?:ers?|ing (?:trades?|ones?))|khi(?! (?:chạy|thử|test|backtest))|nếu|mỗi)(?![\p{L}])[^.,;:]{0,30}$/iu;

/**
 * "BTC gained 3.1 % today": what a market did stands in other data than the result. Only as the subject of its clause: "the
 * strategy on BTC gained 5.2 %" is about the strategy, and "EMA" is no coin.
 */
const OF_A_COIN = /(?:(?:^|[.,;:!?\n] ?|(?<![\p{L}])(?:and|but|while|và|còn|nhưng) )(?:(?!(?:EMA|SMA|RSI|MACD|ATR|ADX|VWAP|USDC?|PNL)(?![A-Z]))[A-Z]{2,6}|(?:[Tt]he )?(?:[Pp]rice|[Mm]arket)|[Gg]iá)(?: (?:has|had|đã))?|(?<![\p{L}])coins? (?:that|which)(?: (?:has|had|have))?) ?$/u;
const WON = /(?<![\p{L}])(?:won|win(?:s|ning|ners?)?|lost|los(?:t|s|ses|ing|ers?)|profitable|thắng|thua|lãi|lời|lỗ)(?![\p{L}])/iu;

function collect(source: string, into: Known): void {
  for (const m of source.matchAll(/"(\w+)":\s*(-?\d+(?:\.\d+)?)/g)) {
    if (/^(?:returnPct|totalUsd|holdingTheSameMarketsPct)$/.test(m[1]!) && Number(m[2]) > 0) into.gains.push(Number(m[2]));
    const kind: Kind | null = /Pct$/.test(m[1]!) ? "pct" : /(?:Usd|Usdc|Equity)$/.test(m[1]!) ? "usd" : COUNT.test(m[1]!) ? "count" : null;
    if (kind) into[kind].push(Number(m[2]));
    if (kind === "pct" && RESULT.test(m[1]!.replace(/Pct$/, ""))) into.returns.push(Number(m[2]));
  }
  // "54 % of 37 trades" is 20 of them.
  for (const m of source.matchAll(/"trades":(\d+)[^{}]*?"winPct":([\d.]+)/g)) { const won = Math.round((Number(m[1]) * Number(m[2])) / 100); into.split.push(won, Number(m[1]) - won); }
  for (const m of source.matchAll(/"trades(?:Not)?Won":(\d+)/g)) into.split.push(Number(m[1]));
  const text = new RegExp(String.raw`(?<![\d.,])([-+−]?)(\$ ?)?(${NUM})( ?%| ?(?:usdc?|\$)(?![a-z])|${COUNTED})?`, "giu");
  for (const m of source.matchAll(text)) for (const r of readings(m[3]!)) {
    const kind: Kind | null = m[4]?.includes("%") ? "pct" : m[2] || (m[4] && /^ ?(?:usd|\$)/i.test(m[4])) ? "usd" : m[4] ? "count" : null, value = /[-−]/.test(m[1]!) ? -r.value : r.value;
    if (kind) into[kind].push(value);
    if (kind === "pct" && m[1]) into.returns.push(value);
  }
}

/** Percentages, amounts and numbers of trades in `text` that none of the sources has, as the text writes them. */
export function strayFigures(text: string, sources: readonly string[]): string[] {
  const known: Known = { pct: [], usd: [], count: [], gains: [], returns: [], split: [] }, out: string[] = [];
  for (const s of sources) collect(s, known);
  const shown = new RegExp(String.raw`(?<![\d.,/])([-+−]?)(\$ ?)?(${NUM})( ?%| ?(?:usdc?|\$|đô)(?![a-z])|${COUNTED})?`, "giu"), plain = text.replace(/\*\*/g, "");
  for (const m of plain.matchAll(shown)) {
    const kind: Kind | null = m[4]?.includes("%") ? "pct" : m[2] || (m[4] && /^ ?(?:usd|\$|đô)/i.test(m[4])) ? "usd" : m[4] ? "count" : null;
    if (!kind) continue;
    // A minus also stands before a drawdown, which the data has without one; a plus never stands before a loss.
    const lead = plain.slice(Math.max(0, m.index - 60), m.index), about = kind === "pct" && (/(?<![\p{L}])return[^.,;:]*$/iu.test(lead) || !RULED.test(lead.replace(EARNED, "").replace(LOST, "")));
    // "Returned 5.2 %" for a loss of 5.2 % is as wrong as "+5.2 %", and 30 % that is only the size of a position is no result.
    const gain = about && EARNED.test(lead), earned = gain && !OF_A_COIN.test(lead.replace(EARNED, "")), minus = /[-−]/.test(m[1]!) || (about && LOST.test(lead)), plus = m[1] === "+" || (gain && !minus);
    const fits = readings(m[3]!).some(({ value, digits }) => (earned ? known.returns : kind === "count" && WON.test(plain.slice(Math.max(0, m.index - 30), m.index + m[0].length + 30)) ? [...known.count, ...known.split] : known[kind]).some((k) => {
      if ((plus && k < 0) || (minus && k > 0 && known.gains.includes(k) && !known[kind].includes(-k))) return false;
      const x = Math.abs(k), step = digits ? 0.5 * 10 ** -digits : x >= 10 ? 0.5 : 0;
      return Math.abs(x - value) <= step + 1e-9;
    }));
    if (!fits) out.push(m[0].trim());
  }
  return [...new Set(out)];
}

/** Has this chat seen a simulation, or in an older chat a backtest? Then what is said about it is checked. */
export const testedInChat = (messages: readonly ChatMessage[]): boolean => messages.some((m) => m.role === "tool" && /"label":"(?:Backtest|Simulation)"/.test(m.content));

const CHANGED = /^\W*(?:done|changed|updated|switched|removed|added)(?![\p{L}])|(?<![\p{L}\p{N}])(?:done[,.!:]|(?:the |your )?card (?:now|is now|has been)|(?:i|i've|i have) (?:just )?(?:changed|updated|switched|removed|added)|(?:now|is now|are now) (?:runs?|running|uses|set to)|(?:stop|stop loss|take profit|leverage|trailing stop|candles?) (?:(?:is|are) now|(?:is |are )?set to)|i (?:just |have )?set|(?:đã|vừa) (?:đổi|đặt|sửa|cập nhật|chuyển|chỉnh|thêm|bỏ|nâng|hạ)|xong[,.!:]|thẻ (?:giờ|bây giờ|hiện) )/iu;
/** "Done, the card now runs at 3x" from a model that called no tool: the card is as it was. A question is no order to change. */
const OF_A_CARD = /(?<![\p{L}\p{N}])(?:card|rule|stop|leverage|trail(?:ing)?|take profit|candles?|long only|short only|both ways|thẻ|quy tắc|cắt lỗ|chốt lời|đòn bẩy|khung|nến|chiều|\d+x)(?![\p{L}])/iu;
/** Only for a turn in which no tool ran: news ("Fed vừa hạ lãi suất") and other agents' cards have their own. */
export const claimsChange = (reply: string, asked: string): boolean => !asked.includes("?") && CHANGED.test(reply.slice(0, 200)) && OF_A_CARD.test(reply.slice(0, 200));
/** After a call that was sent back: any answer that sounds like a yes ("Got it: Monday to Wednesday") says that something changed. */
export const saysDone = (reply: string): boolean => CHANGED.test(reply.slice(0, 200)) || /^\W*(?:got it|done|ok(?:ay)?|sure|great|perfect|all set|understood|noted|added|xong|đã|rồi|được|vâng|hiểu rồi|ok(?:e|ê))(?!\p{L})/iu.test(reply);
export const unchangedLine = (lang: Lang): string => (lang === "vi" ? "Thẻ chưa đổi gì cả. Nhắn lại rõ phần nào cần sửa và sửa thành bao nhiêu nhé." : "Nothing on the card has changed. Tell me which part to change, and to what.");

/** For when the model's own words about a strategy cannot be shown. */
export const noResultLine = (lang: Lang): string => (lang === "vi" ? "Thẻ này chưa có con số kết quả nào. Bấm Simulate trên thẻ để chạy với tiền ảo ở giá thật." : "There is no result for this card yet. Press Simulate on it to run it on virtual USDC at live prices.");
