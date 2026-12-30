// What real models did with real sentences (test/eval/live-lab.test.ts), each kept here with the call the model made.
import { describe, expect, it } from "vitest";
import { draftFrom, type Proposal } from "@/lib/lab/check";
import { locked, nextQuestion, rowsOf, type Draft } from "@/lib/lab/draft";
import { claimsChange, noResultLine, strayFigures, testedInChat } from "@/lib/lab/figures";
import { labInstruction, LAB_ABOUT, LAB_PROMPT } from "@/lib/lab/tools";
import { isStandingRule } from "@/lib/copilot/order/standing";
import { outputViolation } from "@/lib/copilot/security";
import { comparison, marketsOf, numbersOf, read, sidesOf, timeframesOf } from "@/lib/lab/text";

const c = (block: string, params: Record<string, unknown>, words: string, more: Record<string, unknown> = {}) => ({ block, params, words, ...more });
const make = (text: string, args: Proposal) => draftFrom(args, text, "c1");
const lines = (d: Draft) => rowsOf(d).map((r) => `${r.label}: ${r.text}`).join("\n");
const open = (d: Draft) => [nextQuestion(d)?.text ?? null, ...d.gaps.map((g) => g.words)].filter((x) => x !== null);

describe("a rule the model mapped right stays on the card", () => {
  it("slang for a fall", () => {
    const d = make("múc BTC khi nó rớt 5% trong ngày, stop 4%, tp 8%", { markets: ["BTC"], direction: "long", conditions: [c("price_move", { pct: 5, hours: 24, mode: "against" }, "rớt 5% trong ngày")], stopPct: 4, takeProfitPct: 8 });
    expect(lines(d)).toMatch(/The price fell at least 5 %/);
    expect(d.direction).toBe("long");
    expect(open(d)).toEqual([]);
  });
  it("a second half that does not repeat the name of the rule", () => {
    const d = make("scalp BTC 15m: buy RSI under 25, sell over 60, stop 2%", { markets: ["BTC"], timeframe: "15m", direction: "long", conditions: [c("rsi_level", { low: 25 }, "buy RSI under 25")], exitWhen: [c("rsi_level", { high: 60 }, "sell over 60")], stopPct: 2 });
    expect(lines(d)).toMatch(/RSI 14 is below 25/);
    expect(lines(d)).toMatch(/RSI 14 is above 60/);
    expect(open(d)).toEqual([]);
  });
  it("words the lists do not know keep the rule and ask whether it was read right", () => {
    const d = make("buy SOL when the tape goes bananas 3 times in a row, stop 5%", { markets: ["SOL"], direction: "long", conditions: [c("candle", {}, "the tape goes bananas 3 times in a row")], stopPct: 5 });
    expect(d.entry.flat().filter((x) => x.on)).toHaveLength(1);
    expect(nextQuestion(d)?.text).toMatch(/You wrote "the tape goes bananas/);
  });
  it("a filter nobody asked for still does not come in", () => {
    const d = make("buy BTC when RSI is under 30, stop 4%", { markets: ["BTC"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI is under 30"), c("adx", { min: 25 }, "buy BTC when RSI is under 30")], stopPct: 4 });
    expect(d.entry.flat().filter((x) => x.on).map((x) => x.condition.block)).toEqual(["rsi_level"]);
  });
  it("both halves of buy and sell sent as a way out", () => {
    const d = make("mua BTC khi RSI dưới 30, bán khi RSI trên 70, nến 4h", { markets: ["BTC"], timeframe: "4h", direction: "both", conditions: [c("rsi_level", { low: 30 }, "mua BTC khi RSI dưới 30"), c("rsi_level", { high: 70 }, "bán khi RSI trên 70", { setup: 2 })], exitWhen: [c("rsi_level", { high: 70 }, "bán khi RSI trên 70"), c("rsi_level", { low: 30 }, "mua BTC khi RSI dưới 30")] });
    expect(d.signals).toHaveLength(1);
    expect(open(d)).toEqual([]);
  });
  it("'trên khung 1h' says no direction", () => {
    expect(comparison("trên khung 1h đợi RSI chạm dưới 35")).toMatchObject({ up: false, down: true });
    const d = make("long HYPE, trên khung 1h đợi RSI chạm dưới 35 thì mua, lỗ 2.5% là cắt", { markets: ["HYPE"], timeframe: "1h", direction: "long", conditions: [c("rsi_turn", { low: 35 }, "trên khung 1h đợi RSI chạm dưới 35 thì mua")], stopPct: 2.5 });
    expect(lines(d)).toMatch(/RSI 14 is below 35/);
  });
});

describe("numbers and names", () => {
  it("h4 after a number is the candles", () => {
    const t = read("short sol nếu ema9 cắt xuống ema21 h4, sl 3% tp 8%");
    expect(timeframesOf(t).map((x) => x.value)).toEqual(["4h"]);
    expect(numbersOf(t).some((x) => x.values[0] === 21 && x.hours !== undefined)).toBe(false);
    const d = make(t.original, { markets: ["SOL"], timeframe: "4h", direction: "short", conditions: [c("ma_cross", { ma: "ema", fast: 9, slow: 21 }, "ema9 cắt xuống ema21 h4")], stopPct: 3, takeProfitPct: 8 });
    expect(lines(d)).toMatch(/EMA 9 crosses below EMA 21/);
    expect(open(d)).toEqual([]);
  });
  it("a day's volume is no number to place, and a scan the model also lists as missing is there", () => {
    const text = "Tự động quét top 15 đồng thanh khoản nhất, khối lượng 24h ≥ $15M và Open Interest ≥ $5M, mua khi RSI dưới 30, cắt lỗ 5%";
    const d = make(text, { scan: { top: 15, rankBy: "volume", minVolumeUsd: 15e6, minOpenInterestUsd: 5e6 }, direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI dưới 30")], stopPct: 5, unsupported: ["Tự động quét top 15 đồng thanh khoản nhất"] });
    expect(d.gaps).toEqual([]);
    expect(nextQuestion(d)?.text ?? "").not.toMatch(/24/);
  });
  it("'no stop' and 'every coin' are no missing rule", () => {
    const d = make("mua BTC khi RSI dưới 25 khung ngày, không cắt lỗ, chốt lời 15%", { markets: ["BTC"], timeframe: "1d", direction: "long", conditions: [c("rsi_level", { low: 25 }, "RSI dưới 25")], takeProfitPct: 15, unsupported: ["không cắt lỗ"] });
    expect(open(d)).toEqual([]);
    const all = make("Long or short every coin when the price breaks the 20 bar high or low on 1h, 3% stop", { timeframe: "1h", direction: "both", conditions: [c("breakout", { bars: 20 }, "breaks the 20 bar high or low")], stopPct: 3, unsupported: ["every coin"] });
    expect(all.gaps).toEqual([]);
  });
  it("a stop moved to the entry that the model also lists as missing is on the card", () => {
    const d = make("mua ENA khi khối lượng gấp 3 lần bình thường, khung 1h, lời 5% thì dời stop về giá vào, stop 4%", { markets: ["ENA"], timeframe: "1h", direction: "long", conditions: [c("volume_spike", { ratio: 3 }, "khối lượng gấp 3 lần bình thường")], stopPct: 4, locks: [{ at: 5, keep: 0 }], unsupported: ["lời 5% thì dời stop về giá vào"] });
    expect(open(d)).toEqual([]);
    expect(lines(d)).toMatch(/its stop moves to the entry price/);
  });
  it("the 20 day high is 20 days also when the model leaves the length out", () => {
    const d = make("Go long SOL when it breaks above the 20 day high, 4h candles, trailing stop 8%", { markets: ["SOL"], timeframe: "4h", direction: "long", conditions: [c("breakout", {}, "breaks above the 20 day high")], trailPct: 8 });
    expect(lines(d)).toMatch(/high of the previous 20 days on daily bars/);
  });
  it("the weakest coins of a scan are asked for, and 24h there is a span", () => {
    const text = "quét coin yếu nhất 24h rồi short, cắt 5% ăn 10%", d = make(text, { direction: "short", scan: { top: 5, rankBy: "change" }, conditions: [c("leader", { hours: 24 }, "coin yếu nhất 24h")], stopPct: 5, takeProfitPct: 10 });
    expect(nextQuestion(d)?.id).toBe("scan-weakest");
    expect(lines(d)).toMatch(/weakest market of the card over 1 day/);
    expect(d.timeframe).toBe("4h");
  });
  it("a cross of the price and an average says that every bar counts", () => {
    const d = make("short btc khi giá cắt xuống ema 50 trên khung 4h, cắt lỗ 3%", { markets: ["BTC"], timeframe: "4h", direction: "short", conditions: [c("price_vs_ma", { ma: "ema", period: 50 }, "giá cắt xuống ema 50")], stopPct: 3 });
    expect(rowsOf(d).find((r) => r.path.startsWith("entry."))?.assumed?.join()).toMatch(/not only the cross/);
  });
  it("'stop for the day' is a daily limit, not a stop loss", () => {
    const d = make("long ETH when MACD crosses up on 1h, trail 4%, stop for the day if I lose 5%", { markets: ["ETH"], timeframe: "1h", direction: "long", conditions: [c("macd_cross", {}, "MACD crosses up")], trailPct: 4, dailyLossPct: 5 });
    expect(d.limits.dailyLossPct).toBe(5);
    expect(open(d)).toEqual([]);
  });
  it("a golden cross on the daily is SMA 50 over SMA 200", () => {
    const d = make("buy the golden cross on ETH daily, trailing stop 10%", { markets: ["ETH"], timeframe: "1d", direction: "long", conditions: [c("ma_cross", {}, "golden cross")], trailPct: 10 });
    expect(lines(d)).toMatch(/SMA 50 crosses above SMA 200/);
    expect(d.timeframe).toBe("1d");
  });
  it("slang sides and Chinese next to a ticker", () => {
    expect(sidesOf(read("múc SOL")).long).toBe(true);
    expect(sidesOf(read("bắt đáy SOL")).long).toBe(true);
    expect(sidesOf(read("ape into SOL")).long).toBe(true);
    expect(marketsOf(read("如果BTC突破20日高点就做多")).named.map((x) => x.symbol)).toEqual(["BTC"]);
  });
});

describe("a time window", () => {
  const text = "Buy SPY at the US open on Mondays, close after 1 day, stop 2%";
  it("keeps the day and the hour, also when the model names the day as a word", () => {
    const d = make(text, { markets: ["SPY"], direction: "long", conditions: [c("session", { days: "mon" }, "at the US open on Mondays")], stopPct: 2, maxHoldHours: 24 });
    const row = rowsOf(d).find((r) => r.path.startsWith("entry."))!.text;
    expect(row).toMatch(/Mon/);
    expect(row).toMatch(/09:30|9:30/);
    expect(row).not.toMatch(/every day/i);
  });
  it("without hours is asked when the user wrote it, and is no rule when nobody did or it means always", () => {
    const at = (words: string) => make(`buy SPY ${words}, stop 2%`, { markets: ["SPY"], direction: "long", conditions: [c("session", {}, words)], stopPct: 2 });
    expect(nextQuestion(at("at a good time of day"))?.text).toMatch(/Which hours are those/);
    for (const d of [at("24/7"), at("any time"), make("buy SPY, stop 2%", { markets: ["SPY"], direction: "long", conditions: [c("session", {}, "at a good time of day")], stopPct: 2 })]) {
      expect(d.entry.flat().filter((x) => x.on)).toEqual([]);
      expect(d.gaps).toEqual([]);
    }
  });
});

describe("figures in what the model writes", () => {
  const result = JSON.stringify({ label: "Backtest", startUsdc: 1000, endUsdc: 701.95, resultSplit: { totalUsd: -298.05, fromPriceMovesUsd: -231.4, fromFundingUsd: -24.1, fromFeesAndSlippageUsd: -42.55 }, returnPct: -29.8, maxDrawdownPct: 33.4, trades: 124, winPct: 38.7 });
  it("takes what the result says, rounded or written the Vietnamese way", () => {
    for (const s of ["It lost 29.8 % over 124 trades.", "Lỗ 29,8% sau 124 lệnh, sụt giảm lớn nhất 33,4%.", "Về -30 % với 124 lệnh.", "Phí và trượt giá mất 42,55 USDC, funding 24 USDC.", "Started with 1,000 USDC and ended with $702.", "Từ 1 000 USDC còn 701,95 USDC."]) expect(strayFigures(s, [result]), s).toEqual([]);
  });
  it("names what is in no source", () => {
    expect(strayFigures("Mức cắt lỗ 8 % cho kết quả tốt hơn.", [result])).toEqual(["8 %"]);
    expect(strayFigures("It made +29.8 % over 130 trades.", [result])).toEqual(["+29.8 %", "130 trades"]);
  });
  it("leaves lengths and dates alone, and the user's own numbers count", () => {
    expect(strayFigures("EMA 20 over EMA 50 on 4h bars since 24 Dec 2025.", [result])).toEqual([]);
    expect(strayFigures("Your 6 % stop closed most of them.", [result, "stop 6%"])).toEqual([]);
  });
  it("is only for a chat that has a result", () => {
    expect(testedInChat([{ role: "tool", tool_call_id: "x", content: result }])).toBe(true);
    expect(testedInChat([{ role: "user", content: "hi" }])).toBe(false);
    expect(noResultLine("en")).toMatch(/^There is no result for this card yet/); expect(noResultLine("vi")).toMatch(/chưa có con số/);
  });
});

describe("a part with no rule", () => {
  it("offers the nearest rule only where there is one, in the user's language", () => {
    const args = { markets: ["BTC"], direction: "long", stopPct: 3 }, none = make("Buy BTC when RSI is above 70, stop 3%", { ...args, unsupported: ["Buy BTC when RSI is above 70"] }), some = make("mua BTC khi có tin tức tốt, cắt lỗ 3%", args);
    expect(none.gaps[0]?.near).toBeUndefined();
    expect(locked(none)).toBe("Part of your idea has no rule here yet. Leave it out on the card.");
    expect(locked(some, "vi")).toMatch(/^Một phần ý của bạn chưa có quy tắc/);
    expect(locked(some)!.includes("nearest")).toBe(some.gaps.some((g) => g.near));
  });
});

describe("a change that was not made", () => {
  it("is told from an answer", () => {
    expect(claimsChange("Done, the card now runs at 3x leverage. Everything else stays.", "make it 3x")).toBe(true);
    expect(claimsChange("Đã đổi cắt lỗ thành 5 %.", "đổi cắt lỗ thành 5%")).toBe(true);
    expect(claimsChange("Changed to long only: entries now need the close above the high.", "only long")).toBe(true);
    expect(claimsChange("The backtest lost 3.3 % over the year, on 10 trades.", "test it")).toBe(false);
    expect(claimsChange("I changed the stop to 5 % earlier.", "what did you change?")).toBe(false);
    expect(claimsChange("Fed vừa hạ lãi suất, BTC tăng theo.", "tin BTC hôm nay")).toBe(false);
    expect(claimsChange("Now is a quiet time for BTC: funding is flat.", "tell me about BTC")).toBe(false);
  });
});

describe("which path a message takes", () => {
  it("a standing rule, an idea and a wish for ideas", () => {
    expect(labInstruction("Long BTC or ETH, whichever is stronger this week, when RSI is above 50", false)?.text).toMatch(/draft_custom_strategy/);
    expect(labInstruction("make me an RSI strategy", false)?.text).toMatch(/draft_custom_strategy/);
    expect(isStandingRule("Long NEAR on a 55 bar breakout, 1h candles, use $150 margin per trade at 2x, stop 3%, no more than 2 trades a day")).toBe(true);
    for (const s of ["long $100 BTC, that 4h candle looks strong, sl 3%", "long $100 BTC on this breakout, sl 3%", "long $100 BTC with 10% stop loss", "short 0.5 ETH now, sl 3%", "mua 2 SOL đòn bẩy 3x", "short 2 SOL at 5x, take profit 8%"]) expect(isStandingRule(s), s).toBe(false);
    expect(labInstruction("gợi ý chiến lược cho người mới", false)).toMatchObject({ without: ["survey_user"] });
  });
  it("the four agents, an order and small talk keep the playbook", () => {
    for (const s of ["suggest a strategy: grid or carry?", "long $100 BTC with 10% stop loss", "what is funding?", "giá BTC bao nhiêu", "what happens if BTC drops 5%?", "chiến lược nào đang chạy tốt nhất?", "is this strategy safe?"]) expect(labInstruction(s, false), s).toBeNull();
  });
  it("saying what Sigma Lab does is no leak, the rest of the instructions still is", () => {
    const say = `Sigma Lab can help: ${LAB_ABOUT}`, rest = LAB_PROMPT.split("\n").find((l) => l.startsWith("- Pick the right path"))!;
    expect(outputViolation(say, LAB_PROMPT, LAB_ABOUT)).toBeFalsy();
    expect(outputViolation(rest, LAB_PROMPT, LAB_ABOUT)).toBeTruthy();
  });
});
