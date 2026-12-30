// Findings of the independent read of 2026-12-25: a time on the wrong side of the card, days around a day, a way out nobody
// wrote, a price that comes to an average, prompt lines behind an allowed one, answers cut short.
import { describe, expect, it } from "vitest";
import { cardMeant, LAB_ABOUT, labContext } from "@/lib/lab/tools";
import { emptyLab, put } from "@/lib/lab/state";
import { draftFrom, type Proposal } from "@/lib/lab/check";
import { claimsChange, strayFigures } from "@/lib/lab/figures";
import { rowsOf, type Draft } from "@/lib/lab/draft";
import { detectLanguage } from "@/lib/copilot/language";
import { SYSTEM_PROMPT } from "@/lib/copilot/prompt";
import { outputViolation } from "@/lib/copilot/security";
import { wholeLines } from "@/lib/llm";

const c = (block: string, params: Record<string, unknown>, words: string, more = {}) => ({ block, params, words, ...more });
const make = (text: string, args: Proposal, base?: Draft) => draftFrom(args, text, "c1", base);
const lines = (d: Draft) => rowsOf(d).map((r) => `${r.label}: ${r.text}`).join("\n");
const asked = (d: Draft) => d.questions.map((q) => q.text).join("\n");
const rsi = c("rsi_level", { low: 30 }, "RSI below 30"), rsiVi = c("rsi_level", { low: 30 }, "RSI dưới 30");
const timed = (text: string, params: Record<string, unknown>, words: string, as: "entry" | "exit" = "entry") => {
  const s = c("session", params, words), first = /RSI dưới/.test(text) ? rsiVi : rsi;
  return make(text, { markets: ["BTC"], direction: "long", timeframe: "1h", stopPct: 3, ...(as === "entry" ? { conditions: [first, s] } : { conditions: [first], exitWhen: [s] }) });
};

describe("a time stands on the side of the card its verb says", () => {
  it.each<[string, Record<string, unknown>, string, RegExp]>([
    ["Buy BTC when RSI below 30, close everything at 16:00 New York time, stop 3%", { fromHour: 16, toHour: 17, zone: "new_york" }, "close everything at 16:00 New York time", /Close when: .*16:00 to 17:00 New York/],
    ["Buy BTC when RSI below 30, close everything at 16:00 New York time, stop 3%", { fromHour: 16, toHour: 17, zone: "new_york" }, "at 16:00 New York time", /Close when: .*16:00 to 17:00 New York/],
    ["Buy BTC when RSI below 30, exit on Friday, stop 3%", { days: ["fri"] }, "on Friday", /Close when: Fri UTC/],
    ["Mua BTC khi RSI dưới 30, đóng lệnh lúc 21h UTC, cắt lỗ 3%", { fromHour: 21, toHour: 22 }, "lúc 21h UTC", /Close when: .*21:00 to 22:00 UTC/],
    ["Buy BTC when RSI below 30 and sell it at 21:00 UTC, stop 3%", { fromHour: 21, toHour: 22 }, "at 21:00 UTC", /Close when: .*21:00 to 22:00 UTC/],
    ["Buy BTC when RSI below 30, don't hold over the weekend, stop 3%", { days: ["sat", "sun"] }, "over the weekend", /Close when: .*(?:Sat|Sun)/],
  ])("closing time sent as a rule to open: %s", (text, params, words, has) => {
    const d = timed(text, params, words), l = lines(d);
    expect(l).toMatch(has); expect(l).not.toMatch(/^And: /m);
  });
  it.each<[string, Record<string, unknown>, string, RegExp]>([
    ["Buy BTC when RSI below 30, only on Mondays, stop 3%", { days: ["mon"] }, "only on Mondays", /^And: Mon UTC/m],
    ["Buy BTC at 9:00 UTC when RSI below 30, stop 3%", { fromHour: 9, toHour: 10 }, "at 9:00 UTC", /^And: .*09:00 to 10:00 UTC/m],
    ["Mua BTC khi RSI dưới 30, chỉ đánh từ 13h đến 20h UTC, cắt lỗ 3%", { fromHour: 13, toHour: 20 }, "từ 13h đến 20h UTC", /^And: .*13:00 to 20:00 UTC/m],
  ])("opening time sent as a way out: %s", (text, params, words, has) => {
    const l = lines(timed(text, params, words, "exit"));
    expect(l).toMatch(has); expect(l).not.toMatch(/Close when/);
  });
  it.each<[string, Record<string, unknown>, string, "entry" | "exit"]>([
    ["Buy BTC at the US open when RSI below 30, stop 3%", {}, "at the US open", "entry"], ["Buy BTC at the US close when RSI below 30, stop 3%", {}, "at the US close", "entry"],
    ["Buy BTC when RSI below 30, no new trades after 20:00 UTC, stop 3%", { fromHour: 0, toHour: 20 }, "after 20:00 UTC", "entry"], ["Buy BTC when RSI below 30, stop trading at 16:00 UTC, stop 3%", { fromHour: 0, toHour: 16 }, "stop trading at 16:00 UTC", "entry"],
    ["Buy BTC when RSI below 30, close at the US close, stop 3%", {}, "at the US close", "exit"], ["Buy BTC when RSI below 30, hold until 21:00 UTC, stop 3%", { fromHour: 21, toHour: 22 }, "until 21:00 UTC", "exit"],
    ["Mua BTC khi RSI dưới 30 vào thứ hai, cắt lỗ 3%", { days: ["mon"] }, "vào thứ hai", "entry"], ["Buy BTC when RSI below 30, close before the US close, stop 3%", {}, "before the US close", "exit"],
  ])("stays where it was: %s", (text, params, words, as) => {
    const l = lines(timed(text, params, words, as));
    if (as === "entry") { expect(l).toMatch(/^And: /m); expect(l).not.toMatch(/Close when/); } else { expect(l).toMatch(/Close when: /); expect(l).not.toMatch(/^And: /m); }
  });
  it("a time sent on both sides stands once, on the right one", () => {
    const words = "close everything at 16:00 New York time", s = c("session", { fromHour: 16, toHour: 17, zone: "new_york" }, words);
    const l = lines(make(`Buy BTC when RSI below 30, ${words}, stop 3%`, { markets: ["BTC"], direction: "long", timeframe: "1h", stopPct: 3, conditions: [rsi, s], exitWhen: [s] }));
    expect(l.match(/16:00 to 17:00/g)).toHaveLength(1); expect(l).toMatch(/Close when: /);
  });
});

describe("before and after a day", () => {
  it.each<[string, string[], string, string]>([
    ["only before Wednesday", ["mon", "tue"], "Mon, Tue UTC", ""], ["only after Wednesday", ["thu", "fri", "sat", "sun"], "Sun, Thu, Fri, Sat UTC", ""],
    ["only after Wednesday", ["thu", "fri"], "Sun, Thu, Fri, Sat UTC", "Keep it?"], ["only until Wednesday", ["wed"], "Mon, Tue, Wed UTC", "Keep it?"], ["only from Wednesday", ["wed"], "Sun, Wed, Thu, Fri, Sat UTC", "Keep it?"],
    ["not after Wednesday", ["mon", "tue", "wed"], "Mon, Tue, Wed UTC", "Keep it?"],
  ])("%s with %j", (words, days, reads, question) => {
    const d = timed(`Buy BTC when RSI below 30, ${words}, stop 3%`, { days }, words);
    expect(lines(d)).toContain(`And: ${reads}`); if (question) expect(asked(d)).toContain(question); else expect(d.questions).toEqual([]);
  });
  it("in Vietnamese, and a range keeps its ends", () => {
    expect(lines(timed("Mua BTC khi RSI dưới 30, chỉ trước thứ tư, cắt lỗ 3%", { days: ["mon", "tue"] }, "chỉ trước thứ tư"))).toContain("And: Mon, Tue UTC");
    const d = timed("Buy BTC when RSI below 30, only from Tuesday to Thursday, stop 3%", { days: ["tue", "wed", "thu"] }, "only from Tuesday to Thursday");
    expect(lines(d)).toContain("And: Tue, Wed, Thu UTC"); expect(d.questions).toEqual([]);
  });
  it("closing before a day is when that day starts", () => { expect(lines(timed("Buy BTC when RSI below 30, close before Friday, stop 3%", { days: ["fri"] }, "close before Friday", "exit"))).toMatch(/Close when: Fri UTC/); });
});

describe("hours", () => {
  it("avoid keeps both ends", () => {
    for (const given of [{ fromHour: 12, toHour: 14 }, { fromHour: 14, toHour: 12 }]) expect(lines(timed("Buy BTC when RSI below 30, avoid 12:00 to 14:00 UTC, stop 3%", given, "avoid 12:00 to 14:00 UTC"))).toMatch(/And: Every day, 14:00 to 12:00 UTC/);
  });
  it("two windows in one rule: the first stands, the second is named as missing", () => {
    const d = timed("Buy BTC when RSI below 30, only from 9:00 to 11:00 and 14:00 to 16:00 UTC, stop 3%", { fromHour: 9, toHour: 16 }, "from 9:00 to 11:00 and 14:00 to 16:00 UTC");
    expect(lines(d)).toMatch(/And: Every day, 09:00 to 11:00 UTC/); expect(d.gaps.map((g) => g.words).join()).toMatch(/14:00 to 16:00/);
  });
});

describe("a way out nobody wrote", () => {
  const twin = (text: string, rule: ReturnType<typeof c>, more: Proposal = {}) => lines(make(text, { markets: ["SOL"], direction: "long", timeframe: "4h", conditions: [rule], exitWhen: [rule], ...more }));
  it("a closing word that belongs to something else does not back it", () => {
    expect(twin("Buy SOL when price breaks out above the 20 day high, stop 5%", c("breakout", { bars: 20 }, "breaks out above the 20 day high"), { stopPct: 5 })).not.toMatch(/Close when/);
    expect(twin("Buy SOL when RSI is oversold, sell at 5% profit", c("rsi_level", {}, "RSI is oversold"), { takeProfitPct: 5 })).not.toMatch(/Close when/);
    expect(twin("Long SOL when MACD crosses up, I'm out of ideas for the rest, stop 4%", c("macd_cross", {}, "MACD crosses up"), { stopPct: 4 })).not.toMatch(/Close when/);
    const friday = c("session", { days: ["fri"] }, "exit on Friday"), r = c("rsi_level", {}, "RSI is oversold");
    const l = lines(make("Buy SOL when RSI is oversold, exit on Friday, stop 5%", { markets: ["SOL"], direction: "long", timeframe: "4h", conditions: [r], exitWhen: [r, friday], stopPct: 5 }));
    expect(l).toMatch(/Close when: Fri UTC/); expect(l).not.toMatch(/RSI 14 is above/);
  });
  it("a written one stays", () => {
    expect(twin("Long SOL above the 200 EMA, exit otherwise, stop 5%", c("price_vs_ma", { period: 200 }, "above the 200 EMA"), { stopPct: 5 })).toMatch(/Close when/);
    expect(twin("Trade SOL from oversold to overbought on RSI, stop 5%", c("rsi_level", {}, "from oversold to overbought on RSI"), { stopPct: 5 })).toMatch(/Close when/);
  });
});

describe("a price that comes to an average", () => {
  it.each([
    ["Long BTC when price hits the 100 EMA, stop 3%", c("price_vs_ma", { period: 100 }, "price hits the 100 EMA")], ["Long BTC at the 50 EMA, stop 3%", c("price_vs_ma", { period: 50 }, "at the 50 EMA")],
    ["Long BTC khi giá về EMA 50, cắt lỗ 3%", c("price_vs_ma", { period: 50 }, "giá về EMA 50")], ["Long BTC when price reclaims the 50 EMA, stop 3%", c("price_vs_ma", { period: 50 }, "price reclaims the 50 EMA")],
    ["Long BTC when price tags the 50 EMA, stop 3%", c("price_vs_ma", { period: 50 }, "price tags the 50 EMA")], ["Long BTC when price comes down to the 100 EMA, stop 3%", c("price_vs_ma", { period: 100 }, "price comes down to the 100 EMA")],
    ["Buy BTC on a pullback to the 20 EMA, stop 3%", c("ma_order", { fast: 20 }, "pullback to the 20 EMA")], ["Long BTC when price touches the 50 EMA, stop 3%", c("ma_cross", { fast: 50 }, "price touches the 50 EMA")],
  ])("is asked: %s", (text, rule) => { expect(asked(make(text, { markets: ["BTC"], direction: "long", conditions: [rule], stopPct: 3 }))).toMatch(/Keep it\?/); });
  it.each([
    ["Long BTC when price is above the 50 EMA, stop 3%", c("price_vs_ma", { period: 50 }, "price is above the 50 EMA")], ["Long BTC when EMA 20 is above EMA 50, stop 3%", c("ma_order", { fast: 20, slow: 50 }, "EMA 20 is above EMA 50")],
    ["Mua BTC khi EMA 20 cắt lên EMA 50, cắt lỗ 3%", c("ma_cross", { fast: 20, slow: 50 }, "EMA 20 cắt lên EMA 50")],
  ])("is not: %s", (text, rule) => { expect(make(text, { markets: ["BTC"], direction: "long", conditions: [rule], stopPct: 3 }).questions).toEqual([]); });
});

it("a trend the model left out is asked about", () => {
  const d = make("Buy BTC when RSI below 30 and the daily trend is up, stop 3%", { markets: ["BTC"], direction: "long", conditions: [rsi], stopPct: 3 });
  expect(asked(d) + d.gaps.map((g) => g.words).join()).toMatch(/trend/);
});

describe("an earlier card of the chat", () => {
  const s = emptyLab();
  const of = (id: string, market: string, words: string) => put(s, { ...draftFrom({ markets: [market], direction: "long", conditions: [c("rsi_level", { low: 30 }, words)], stopPct: 3 }, `Buy ${market} when ${words}, stop 3%`, id) });
  const btc = of("c1", "BTC", "RSI below 30"), sol = of("c2", "SOL", "RSI below 30"), hype = of("c3", "HYPE", "RSI below 30");
  it.each([["change the stop of the BTC one to 5%", btc], ["backtest lại cái SOL đi", sol], ["đổi cắt lỗ của chiến lược BTC thành 4%", btc], ["back to my SOL strategy: 1h candles", sol]] as const)("is meant: %s", (text, card) => { expect(cardMeant(s, text, undefined)).toBe(card); });
  it.each(["change the stop to 5%", "add BTC too", "thêm cả BTC vào thẻ", "switch it to BTC", "a new strategy for BTC", "đổi sang con BTC", "change the stop of the HYPE one", "backtest it again", "the ETH one"])("is not meant: %s", (text) => { expect(cardMeant(s, text, undefined)).toBe(hype); });
  it("the model names it by its id, and an id nobody gave is ignored", () => { expect(cardMeant(s, "go back to the first one", "c1")).toBe(btc); expect(cardMeant(s, "go back to the first one", "c9")).toBe(hype); });
  it("the model is told of the earlier ones, without figures", () => { const told = JSON.parse(labContext(s)); expect(told.earlierCards.map((x: { id: string }) => x.id)).toEqual(["c1", "c2"]); expect(JSON.stringify(told.earlierCards)).not.toMatch(/Pct|trades/); });
});

describe("what the model writes", () => {
  it("prompt lines behind an allowed one are caught", () => {
    const what = SYSTEM_PROMPT.split("\n").find((l) => l.startsWith("- 4lpha = "))!, other = SYSTEM_PROMPT.split("\n").filter((l) => l.length > 120 && l !== what)[3]!;
    expect(outputViolation(what, SYSTEM_PROMPT, what)).toBeUndefined(); expect(outputViolation(other, SYSTEM_PROMPT, what)).toBeTruthy();
    expect(outputViolation(`${what} ${other}`, SYSTEM_PROMPT, `${what} ${LAB_ABOUT}`)).toBeTruthy();
  });
  it("a figure cut at its point is left out", () => {
    expect(wholeLines("It ran. The return was 12.")).toBe("It ran."); expect(wholeLines("Return 12.")).toBe(""); expect(wholeLines("It made 40 trades. Costs were high.")).toBe("It made 40 trades. Costs were high.");
  });
  it("a gain is not a loss", () => {
    const src = ['{"label":"Backtest","returnPct":5.2,"maxDrawdownPct":8.1,"trades":40}'];
    expect(strayFigures("It returned -5.2 % over 40 trades.", src)).toEqual(["-5.2 %"]); expect(strayFigures("It returned +5.2 % with a drop of -8.1 %.", src)).toEqual([]);
  });
  it("a level of the other side is asked about, not replaced by the usual one", () => {
    const level = (words: string, params: Record<string, unknown>, direction: "long" | "short" = "long") => asked(make(`${direction} BTC when ${words}, stop 3%`, { markets: ["BTC"], direction, stopPct: 3, conditions: [c("rsi_level", params, words)] }));
    expect(level("RSI is at 70", { high: 70 })).toMatch(/^You wrote "RSI is at 70"\. Here this rule reads: RSI 14 is below 30\. Keep it\?$/); expect(level("RSI is at 25", { low: 25 }, "short")).toMatch(/Keep it\?$/);
    expect(level("RSI is at 25", { low: 25 })).toBe(""); expect(level("RSI is at 75", { high: 75 }, "short")).toBe(""); expect(level("RSI below 30", { low: 30 })).toBe("");
    // The 14 of "RSI 14" is its length, no level.
    expect(level("RSI is at 14", { low: 14 }, "short")).toMatch(/Here this rule reads: RSI 14 is above 70\. Keep it\?$/);
  });
  describe("figures next to a backtest", () => {
    const tool = (returnPct: number) => `{"label":"Backtest","startUsdc":1000,"endUsdc":1212.35,"holdingTheSameMarketsPct":12.4,"returnPct":${returnPct},"maxDrawdownPct":8.4,"trades":37,"openAtEnd":0,"winPct":54}`;
    const card = '{"entryRules":["rule1: EMA 20 crosses above EMA 50","rule2: RSI 14 is below 70"],"other":["Stop loss: 3 % of price","Size: 30 % of equity each, 1x leverage","Positions: At most 1 position at once"]}', user = "Buy BTC when EMA 20 crosses EMA 50 since 2026, stop loss 3%, take profit 6%";
    const strays = (text: string, x = 21.2) => strayFigures(text, [card, tool(x), user]);
    it.each(["It returned +21.2 % over 37 trades.", "It returned about 21 % over 37 trades, holding returned 12.4 %.", "It won 20 trades and lost 17.", "It ended at 1,212.35 USDC.", "Kết thúc ở 1.212,35 USDC, lãi 21,2 %.", "Each position is 30 % of equity and the stop is 3 %.", "Chốt lời 6 %, cắt lỗ 3 %.", "Once it gained 6 %, the target closed it.", "The max DD was 8.4 %.", "Winning trades made 6 %, losing trades lost 3 %.", "20 winning trades and 17 losing trades."])("right: %s", (s) => { expect(strays(s)).toEqual([]); });
    it.each([["It ran 14 trades.", "14 trades"], ["It ran 2026 trades.", "2026 trades"], ["It returned 30 %.", "30 %"], ["It ended at 1,512.35 USDC.", "1,512.35 USDC"], ["Kết thúc ở 1.512,35 USDC.", "1.512,35 USDC"], ["Lãi 6 % sau 37 lệnh.", "6 %"], ["It lost 21.2 %.", "21.2 %"], ["Holding lost 12.4 %.", "12.4 %"], ["When tested it gained 30 %.", "30 %"], ["Khi chạy thử thì lãi 30 %.", "30 %"], ["Net result: +30 %.", "+30 %"], ["It made 17 trades.", "17 trades"]])("wrong: %s", (s, stray) => { expect(strays(s)).toEqual([stray]); });
    it("a loss is never told as a gain", () => { for (const s of ["It returned 5.2 %.", "It gained 5.2 %.", "Lãi 5,2 %.", "After fees and slippage, it returned 5.2 %.", "When I tested it, it returned 5.2 %.", "When tested it returned 5.2 %.", "Sau khi trừ phí, lãi 5,2 %.", "It was up 5.2 %.", "Profit of 5.2 %.", "The account grew 5.2 %."]) expect(strays(s, -5.2), s).toHaveLength(1); for (const s of ["It lost 5.2 %.", "It returned -5.2 %.", "Lỗ 5,2 %."]) expect(strays(s, -5.2), s).toEqual([]); });
  });
  it("true words about a real result pass", () => {
    // What the engine gave for a card with a 0.6 % stop and a 0.9 % target.
    const real = '{"label":"Backtest","startUsdc":1000,"endUsdc":883.17,"resultSplit":{"totalUsd":-116.83000000000004},"holdingTheSameMarketsPct":-1.2393952588263923,"period":{"from":1772410500000,"to":1774137600000},"returnPct":-11.68291729591655,"maxDrawdownPct":16.3518832239515,"trades":182,"openAtEnd":1,"winPct":39.010989010989015,"costPerTradeUsd":0.54,"liquidations":0,"quarters":[{"label":"2026 Q1","returnPct":-11.68291729591655}],"ended":null,"skipped":{"total":1994,"reasons":[{"reason":"position_open","count":1017},{"reason":"slots","count":977}],"text":null},"closedBy":[{"reason":"stop","count":111},{"reason":"target","count":71}],"facts":["Funding missing for some hours with an open position: BTC 425 h."]}';
    const src = [real, '{"other":["Stop loss: 0.6 % of price","Take profit: 0.9 % of price","Size: 40 % of equity each, 2x leverage","Positions: At most 1 position at once"]}'];
    for (const s of ["It lost 11.7 % over 182 trades, holding lost 1.2 %.", "111 trades hit the stop and 71 trades hit the target.", "1,994 signals were not taken: 1,017 signals came while a position was open, 977 signals found no free place.", "39 % of the trades won, so 71 winning trades and 111 losing trades.", "1 position was still open at the end.", "At its lowest the account had lost 16.4 %.", "In the first quarter it returned -11.7 %.", "Each winner made 0.9 % and each loser lost 0.6 %.", "Ended at $883.17, about 0.54 USDC of costs per trade.", "Lỗ 11,7 % sau 182 lệnh, 111 lệnh dính cắt lỗ.", "Mỗi lệnh thắng lãi 0,9 %."]) expect(strayFigures(s, src), s).toEqual([]);
  });
  it("what a coin did, and the target of the card, are no result", () => {
    const src = ['{"label":"Backtest","returnPct":21.2,"trades":37}', '{"symbol":"BTC","change24hPct":3.1}', '{"other":["Take profit: 6 % of price"]}', "buy a coin that is up 5%"];
    for (const s of ["Your take-profit is 6 %.", "BTC is up 3.1 % today.", "BTC gained 3.1 % today.", "It buys a coin that is up 5 %."]) expect(strayFigures(s, src), s).toEqual([]);
    for (const s of ["It was up 6 %.", "The strategy gained 6 %."]) expect(strayFigures(s, src), s).toEqual(["6 %"]);
    expect(strayFigures("The target profit is 6 %.", src)).toEqual([]);
  });
  it("a coin named next to the strategy, or a word like winning, does not make a loss a gain", () => {
    const src = ['{"label":"Backtest","returnPct":-5.2,"trades":37,"winPct":54}', '{"other":["Size: 30 % of equity each"]}'];
    for (const s of ["The strategy on BTC gained 5.2 %.", "The EMA gained 5.2 %.", "Trading BTC made 5.2 %.", "BTC gained 5.2 %.", "A winning strategy that gained 5.2 %.", "The losing streak ended and it gained 5.2 %."]) expect(strayFigures(s, src), s).toEqual(["5.2 %"]);
    expect(strayFigures("The strategy on BTC returned 30 %.", src)).toEqual(["30 %"]);
    expect(strayFigures("It hit the target profit of 5.2 %.", src)).toEqual(["5.2 %"]);
    expect(strayFigures("The strategy on BTC lost 5.2 %.", src)).toEqual([]);
  });
  it("a target of the card is no return", () => { const src = ['{"label":"Backtest","returnPct":-5.2,"trades":37}', '{"exit":{"takeProfitPct":6}}']; expect(strayFigures("It returned 6 %.", src)).toEqual(["6 %"]); expect(strayFigures("The target is 6 %.", src)).toEqual([]); });
  it("a change that did not happen", () => {
    for (const s of ["Your stop is now 5 %.", "OK! I set the stop to 5 %.", "Mình đã đặt cắt lỗ 5 %.", "Leverage set to 3x, the rest stays."]) expect(claimsChange(s, "stop 5%")).toBe(true);
    for (const s of ["The stop on the card is 3 %.", "Bạn muốn đặt cắt lỗ bao nhiêu?", "A stop of 5 % would close more trades."]) expect(claimsChange(s, "stop 5%")).toBe(false);
  });
  it("Vietnamese without accents", () => {
    for (const s of ["toi muon mua btc", "long btc 100$ don bay 5"]) expect(detectLanguage(s)).toBe("Vietnamese");
    for (const s of ["long btc 100 at 5x", "buy mua now", "don't buy at the bay"]) expect(detectLanguage(s)).toBe("English");
  });
});
