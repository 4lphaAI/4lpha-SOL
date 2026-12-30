// The fifteen long sentences with the fields a perfect model would send: whatever goes wrong here is our own reading.
import { describe, expect, it } from "vitest";
import { draftFrom, type Proposal } from "@/lib/lab/check";
import { answer, locked, nextQuestion, rowsOf, type Draft } from "@/lib/lab/draft";
import { numbersOf, read, timeframesOf } from "@/lib/lab/text";
import { isStandingRule } from "@/lib/copilot/order/standing";
import { HARD } from "./lab/hard-prompts";

const c = (block: string, params: Record<string, unknown>, words: string) => ({ block, params, words });
const make = (text: string, args: Proposal) => draftFrom(args, text, "c1");
const lines = (d: Draft) => rowsOf(d).map((r) => `${r.label}: ${r.text}`).join("\n");

describe("hard sentences", () => {
  it.each(HARD)("$id", ({ text, args, expect: e }) => {
    const d = make(text, args), card = lines(d);
    for (const r of e.has ?? []) expect(card).toMatch(r);
    for (const r of e.not ?? []) expect(card).not.toMatch(r);
    expect([nextQuestion(d)?.text ?? null, d.gaps.map((g) => g.words), locked(d)]).toEqual([null, [], null]);
  });
  it("a group the model mapped and also lists as missing is on the card", () => {
    const h = HARD.find((x) => x.id === "en-except-and-fall")!, { markets: _, ...args } = h.args;
    const d = make(h.text, { ...args, scan: { exclude: ["BTC", "ETH"] }, unsupported: ["every coin except BTC and ETH"] });
    expect(d.gaps).toEqual([]);
    expect(lines(d)).toMatch(/All coins except BTC, ETH|Top 28 coins by 24 h volume, without BTC, ETH/);
  });
});

describe("a time the user wrote never goes in silence", () => {
  const ma = c("price_vs_ma", { ma: "ema", period: 20 }, "above the 20 EMA"), card = { markets: ["SPY"], direction: "long", timeframe: "15m", stopPct: 1 };
  const enter = (words: string, params: Record<string, unknown> = {}) => make(`Long SPY 15m ${words} when price is above the 20 EMA, stop 1%`, { ...card, conditions: [c("session", params, words), ma] });
  const leave = (words: string, params: Record<string, unknown> = {}, more = {}, start = "") => make(`Long SPY 15m ${start} above the 20 EMA, stop 1%, close ${words}`, { ...card, conditions: [ma], exitWhen: [c("session", params, words)], ...more });
  const tap = (d: Draft, id: string) => lines(answer(d, nextQuestion(d)!.id, id)!);
  it.each(["lúc phiên New York vừa mở", "khi phiên New York mở cửa", "lúc mở phiên New York", "đầu phiên New York", "lúc phiên Mỹ vừa mở", "lúc Mỹ mới mở cửa", "lúc Wall Street mở cửa", "right after New York opens", "at the New York open", "at the open of the US market", "luc phien new york vua mo"])("%s is the open", (w) => {
    const d = enter(w);
    expect(lines(d)).toMatch(/09:30 to 09:45 New York/); expect(nextQuestion(d)).toBeNull();
  });
  it.each(["trong phiên New York", "trong giờ giao dịch Mỹ", "during US trading hours", "during the New York session", "while the US market is open", "from the US open to the US close"])("%s is the session", (w) => {
    const d = enter(w);
    expect(lines(d)).toMatch(/09:30 to 16:00 New York/); expect(nextQuestion(d)).toBeNull();
  });
  it("the first hour of the US session is one hour", () => expect(lines(enter("in the first hour of the US session"))).toMatch(/09:30 to 10:30 New York/));
  it.each(["đầu giờ sáng", "lúc phiên London mở", "vào buổi sáng", "in the first hour of trading", "in the morning", "when the bakers get up", "before the US open", "after the US market closes", "until the US close", "lúc Mỹ sắp mở cửa"])("%s is asked", (w) => {
    const d = enter(w);
    expect(nextQuestion(d)?.text).toContain(`You wrote "${w}". Which hours are those?`);
    expect(tap(d, "us_session")).toMatch(/09:30 to 16:00 New York/);
    expect(tap(d, "drop")).not.toMatch(/New York|UTC/);
  });
  it("typed hours answer it too", () => {
    const d = enter("in the morning"), first = "Long SPY 15m in the morning when price is above the 20 EMA, stop 1%";
    const next = draftFrom({ conditions: [{ ...c("session", { fromHour: 9, toHour: 11 }, "9:00 to 11:00 UTC"), replaces: 1 }] }, "9:00 to 11:00 UTC", "c2", d, first);
    expect(lines(next)).toMatch(/09:00 to 11:00 UTC/); expect(nextQuestion(next)).toBeNull();
  });
  it("any other rule that did not reach the card is named", () => {
    const d = make("Long SPY 15m above the 20 EMA, stop 1%, when Mars is in Aries", { ...card, conditions: [ma, { block: "planets", params: {}, words: "when Mars is in Aries" }] });
    expect(d.gaps.map((g) => g.words)).toEqual(["when Mars is in Aries"]);
  });
  it.each([["at the US close", {}, /Close when: Every day, 15:45 to 16:00 New York/], ["before the market closes", { fromHour: 15.75, toHour: 16 }, /Close when: Every day, 15:45 to 16:00 New York/], ["when the US session ends", { fromHour: 9.5, toHour: 16 }, /Close when: Every day, 15:45 to 16:00 New York/],
    ["at 21:00 UTC", { fromHour: 21 }, /Close when: Every day, 21:00 to 22:00 UTC/], ["on Fridays", { days: ["fri"] }, /Close when: Fri UTC/]] as const)("close %s closes then, not at every other hour", (w, params, row) => {
    const d = leave(w, params);
    expect(lines(d)).toMatch(row); expect(nextQuestion(d)).toBeNull(); expect(d.gaps).toEqual([]);
  });
  it.each([["đóng hết lệnh vào thứ sáu", { days: ["fri"] }, /Close when: Fri UTC/], ["thoát hết lúc 21:00 UTC", {}, /Close when: Every day, 21:00 to 22:00 UTC/], ["10h tối giờ Việt Nam thì đóng hết", { hour: 22 }, /Close when: Every day, 15:00 to 16:00 UTC/],
    ["close everything at 21:00 UTC", { fromHour: 21, toHour: 21 }, /Close when: Every day, 21:00 to 22:00 UTC/], ["close all over the weekend", { days: ["sat", "sun"] }, /Close when: Sun, Sat UTC/], ["đóng hết trước khi Mỹ đóng cửa", {}, /Close when: Every day, 15:45 to 16:00 New York/],
    ["sell everything by the US close", {}, /Close when: Every day, 15:45 to 16:00 New York/], ["close out of positions on Friday", { days: ["fri"] }, /Close when: Fri UTC/], ["hết phiên Mỹ thì đóng", {}, /Close when: Every day, 15:45 to 16:00 New York/]] as const)("%s is never turned around", (w, params, row) => {
    const d = make(`Long SPY 15m when price is above the 20 EMA, stop 1%, ${w}`, { ...card, conditions: [ma], exitWhen: [c("session", params, w)] });
    expect(lines(d)).toMatch(row); expect(nextQuestion(d)).toBeNull(); expect(d.gaps).toEqual([]);
  });
  it.each([["avoid the US open", {}, /09:45 to 09:30 New York/], ["không trade trong phiên Mỹ", {}, /16:00 to 09:30 New York/], ["ngoài giờ giao dịch Mỹ", {}, /16:00 to 09:30 New York/], ["not between 13:00 and 15:00 UTC", { fromHour: 13, toHour: 15 }, /15:00 to 13:00 UTC/],
    ["not between 13:00 and 15:00 UTC", { fromHour: 15, toHour: 13 }, /15:00 to 13:00 UTC/], ["not after 22:00 UTC", { fromHour: 22 }, /00:00 to 22:00 UTC/], ["not after 22:00 UTC", { toHour: 22 }, /00:00 to 22:00 UTC/], ["not on Fridays", { days: ["fri"] }, /Sun, Mon, Tue, Wed, Thu, Sat UTC/],
    ["not on Fridays", { days: ["sun", "mon", "tue", "wed", "thu", "sat"] }, /Sun, Mon, Tue, Wed, Thu, Sat UTC/], ["don't trade on weekends", {}, /Mon to Fri UTC/], ["không trade cuối tuần", { days: ["mon", "tue", "wed", "thu", "fri"] }, /Mon to Fri UTC/]] as const)("%s %j is the rest of the week", (w, params, row) => {
    const d = make(`Long BTC 15m ${w}, above the 20 EMA, stop 1%`, { ...card, markets: ["BTC"], conditions: [c("session", params, w), ma] });
    expect(lines(d)).toMatch(row); expect(nextQuestion(d)).toBeNull();
  });
  it("the word that turns it around may stand before the quote, and one about another rule does not count", () => {
    const at = (text: string, words: string) => lines(make(text, { ...card, markets: ["BTC"], conditions: [c("session", {}, words), ma] }));
    expect(at("Long BTC 15m above the 20 EMA but avoid trading at the US open, stop 1%", "at the US open")).toMatch(/09:45 to 09:30 New York/);
    expect(at("Long BTC 15m above the 20 EMA with RSI not over 70 during the US session, stop 1%", "during the US session")).toMatch(/09:30 to 16:00 New York/);
  });
  it.each([["an hour before the US close", /15:00 to 16:00 New York/], ["1 tiếng trước khi Mỹ đóng cửa", /15:00 to 16:00 New York/], ["30 minutes after the US open", /10:00 to 10:15 New York/], ["in the first 30 minutes after the US open", /09:30 to 10:00 New York/], ["on weekdays only", /Mon to Fri UTC/], ["Monday to Thursday", /Mon, Tue, Wed, Thu UTC/], ["from Friday to Monday", /Sun, Mon, Fri, Sat UTC/], ["chỉ ngày trong tuần", /Mon to Fri UTC/]] as const)("%s", (w, row) => {
    const d = enter(w);
    expect(lines(d)).toMatch(row); expect(nextQuestion(d)).toBeNull();
  });
  it.each([[{ toHour: 21 }], [{ fromHour: 21 }], [{ fromHour: 21, toHour: 21 }], [{ fromHour: 0, toHour: 21 }], [{ hour: 21 }], [{}]])("close at 21:00 is 21:00 whatever field the model puts it in: %j", (p) => {
    expect(lines(leave("at 21:00 UTC", p))).toMatch(/Close when: Every day, 21:00 to 22:00 UTC/);
    expect(lines(leave("before 21:00 UTC", p))).toMatch(/Close when: Every day, 20:45 to 21:00 UTC/);
    expect(lines(enter("after 21:00 UTC", p))).toMatch(/Every day, 21:00 to 24:00 UTC/);
    expect(lines(enter("before 21:00 UTC", p))).toMatch(/Every day, 00:00 to 21:00 UTC/);
  });
  it("a range of days is all of them, also when the model names the ends", () => {
    for (const days of ["mon-thu", ["mon", "thu"], undefined]) expect(lines(enter("từ thứ hai đến thứ năm", { days }))).toMatch(/Mon, Tue, Wed, Thu UTC/);
  });
  it.each([["avoid trading during the US session", /16:00 to 09:30 New York/], ["tránh lúc Mỹ mở cửa", /09:45 to 09:30 New York/], ["don't hold over the weekend", /Close when: Sun, Sat UTC/], ["no trades on Fridays", /Sun, Mon, Tue, Wed, Thu, Sat UTC/], ["but not in the first hour of the US session", /10:30 to 09:30 New York/]] as const)("%s listed as missing has a rule", (w, row) => {
    const d = make(`Long BTC 15m above the 20 EMA, ${w}, stop 1%`, { ...card, markets: ["BTC"], conditions: [ma], unsupported: [w] });
    expect(lines(d)).toMatch(row); expect([nextQuestion(d), d.gaps]).toEqual([null, []]);
  });
  it("a time next to something else stays missing", () => {
    for (const w of ["avoid the hour around FOMC", "when whales wake up in the morning"]) expect(make(`Long BTC 15m above the 20 EMA, ${w}, stop 1%`, { ...card, markets: ["BTC"], conditions: [ma], unsupported: [w] }).gaps.length).toBeGreaterThan(0);
  });
  it("a length of time sent as a time of day is a length", () => {
    for (const [w, h] of [["đóng sau 4 tiếng", 4], ["close after 4 hours", 4], ["close after an hour", 1]] as const) {
      const text = `Long SPY 15m above the 20 EMA, stop 1%, ${w}`, args = { ...card, conditions: [ma], exitWhen: [c("session", { hours: h }, w)] };
      const d = make(text, { ...args, maxHoldHours: h });
      expect(lines(d)).toMatch(/Close after: After [14] hour/); expect(lines(d)).not.toMatch(/Close when/); expect([nextQuestion(d), d.gaps]).toEqual([null, []]);
      expect(nextQuestion(make(text, args))?.text ?? make(text, args).gaps[0]?.words).toBeTruthy();
    }
  });
  it("hours the model left out are read from the words", () => {
    expect(lines(enter("from 9:00 to 11:30 UTC"))).toMatch(/09:00 to 11:30 UTC/);
    expect(lines(enter("from 9:00 to 11:30 UTC", { hour: 9 }))).toMatch(/09:00 to 11:30 UTC/);
  });
  it("a time of day the model lists as missing is asked, and typed hours close it", () => {
    const text = "Long SPY 15m in the morning when price is above the 20 EMA, stop 1%", d = make(text, { ...card, conditions: [ma], unsupported: ["in the morning"] });
    expect(d.gaps).toEqual([]); expect(nextQuestion(d)?.text).toMatch(/Which hours are those/);
    const next = draftFrom({ conditions: [c("session", { fromHour: 8, toHour: 11 }, "8am to 11am Vietnam time")] }, "8am to 11am Vietnam time", "c2", d, text);
    expect(lines(next)).toMatch(/01:00 to 04:00 UTC/); expect([nextQuestion(next), next.gaps]).toEqual([null, []]);
    const night = make("Long SPY 15m when price is above the 20 EMA, stop 1%, don't hold overnight", { ...card, conditions: [ma], unsupported: ["don't hold overnight"] });
    expect(nextQuestion(night)?.id).toBe("exit-hours");
    expect(make("Long SPY 15m when price is above the 20 EMA, stop 1%, don't trade in the morning", { ...card, conditions: [ma], unsupported: ["don't trade in the morning"] }).gaps).toHaveLength(1);
  });
  it("the hours of the way in and of the way out stay apart", () => {
    const d = leave("at 21:00 UTC", { fromHour: 21 }, { conditions: [c("session", {}, "at the US open"), ma] }, "at the US open");
    expect(lines(d)).toMatch(/Open when: Every day, 09:30 to 09:45 New York[^]*Close when: Every day, 21:00 to 22:00 UTC/);
    const day = leave("before the US close", {}, { conditions: [c("session", {}, "at the US open"), ma] }, "at the US open");
    expect(lines(day)).toMatch(/Open when: Every day, 09:30 to 09:45 New York[^]*Close when: Every day, 15:45 to 16:00 New York/);
    const friday = leave("on Fridays", { days: ["fri"] }, { conditions: [c("session", {}, "at the US open"), ma] }, "at the US open");
    expect(lines(friday)).toMatch(/Close when: Fri New York time/);
  });
  it("a closing time without hours, or on one day only", () => {
    const d = leave("in the evening");
    expect(nextQuestion(d)?.text).toMatch(/Which hours are those/);
    expect(tap(d, "us_close")).toMatch(/Close when: Every day, 15:45 to 16:00 New York/);
    const friday = leave("on Friday at 21:00 UTC", { days: ["fri"], fromHour: 21 });
    expect(friday.gaps).toEqual([]); expect(lines(friday)).toMatch(/Close when: Fri, 21:00 to 22:00 UTC/);
  });
  it("a closing time no bar reaches asks for shorter candles, and the answer takes them", () => {
    const d = make("Long SPY on 4h above the 20 EMA, stop 1%, close at the US close", { ...card, timeframe: "4h", conditions: [ma], exitWhen: [c("session", {}, "at the US close")] }), q = nextQuestion(d)!;
    expect(q.text).toMatch(/no 4h bar closes at the time it should close; 15m bars do/);
    expect(nextQuestion(answer(d, q.id, "nearest")!)).toBeNull();
    expect(make("Long SPY above the 20 EMA, stop 1%, close at the US close", { ...card, timeframe: undefined, conditions: [ma], exitWhen: [c("session", {}, "at the US close")] }).timeframe).toBe("15m");
  });
  it("15m before a session is the candles", () => expect(numbersOf(read("Long NVDA 15m phiên London")).map((x) => [x.unit, x.raw])).toEqual([["minutes", "15m"]]));
});

describe("the strongest of two in other words", () => {
  const pick = (w: string, direction: "long" | "short" = "long") => nextQuestion(make(`${direction} SOL or HYPE, ${w} over 5 days, trailing stop 7%`, { markets: ["SOL", "HYPE"], direction, trailPct: 7, conditions: [c("leader", { hours: 120 }, `${w} over 5 days`)] }));
  it.each(["whichever moved up more", "whichever gained more", "the stronger one", "whichever outperformed"])("%s", (w) => { expect(pick(w)).toBeNull(); expect(pick(w, "short")?.text).toMatch(/Keep it/); });
  it.each(["whichever fell more", "the weaker one", "whichever underperformed"])("%s is not the strongest", (w) => { expect(pick(w)?.text).toMatch(/Keep it/); expect(pick(w, "short")).toBeNull(); });
});

describe("a typed answer closes the question", () => {
  it("side, stop and candles", () => {
    const base = { markets: ["BTC"], conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")] };
    const s1 = "BTC when RSI is below 30 with a stop loss", d1 = make(s1, { ...base, direction: "long" });
    expect(nextQuestion(draftFrom({ stopPct: 3 }, "stop 3%", "c2", make(`long ${s1}`, { ...base, direction: "long" }), `long ${s1}`))?.id).not.toBe("stop");
    expect(d1.direction).toBeNull();
    const s2 = "long BTC on 5m when RSI is below 30, stop 2%", d2 = make(s2, { ...base, direction: "long", stopPct: 2 });
    expect(nextQuestion(d2)?.id).toBe("timeframe");
    expect(nextQuestion(draftFrom({ timeframe: "1h" }, "1h then", "c2", d2, s2))).toBeNull();
  });
});

describe("found by the twelve new sentences", () => {
  it("tp 2% is a target, not a second target", () => {
    for (const s of ["mua BTC khi RSI dưới 30, stop 1%, tp 2%", "buy BTC when RSI is below 30, sl 1 tp 2", "buy BTC when RSI is below 30, sl 1%, tp 2 5x"]) expect(make(s, { markets: ["BTC"], direction: "long", stopPct: 1, takeProfitPct: 2 }).gaps).toEqual([]);
    expect(make("buy BTC when RSI is below 30, tp1 5% tp2 10%", { markets: ["BTC"], direction: "long" }).gaps).toHaveLength(1);
  });
  it("the mirrored half of a card for both ways is not missing", () => {
    const text = "Trade BTC both ways on 4h: long when EMA 12 crosses above EMA 26, short when it crosses below, stop 4%", args = { markets: ["BTC"], timeframe: "4h", direction: "both", conditions: [c("ma_cross", { ma: "ema", fast: 12, slow: 26 }, "long when EMA 12 crosses above EMA 26")], stopPct: 4 };
    expect(make(text, { ...args, unsupported: ["short when it crosses below"] }).gaps).toEqual([]);
    expect(make(text.replace("it crosses below", "whales sell"), { ...args, unsupported: ["short when whales sell"] }).gaps).not.toEqual([]);
  });
  it("parts the model filled in and also lists as missing are not missing", () => {
    const h = HARD.find((x) => x.id === "vi-two-locks")!;
    expect(make(h.text, { ...h.args, unsupported: ["cắt lỗ 5%", "lãi 5% thì kéo stop về hòa vốn", "lãi 10% thì giữ lại 50% lãi"] }).gaps).toEqual([]);
    expect(make(h.text, { ...h.args, locks: [{ at: 5, keep: 0 }], unsupported: ["lãi 10% thì giữ lại 50% lãi"] }).gaps).toHaveLength(1);
    const trend = "Trend follow TSLA and NVDA daily, buy above the 100 day SMA, stop 7%", args = { markets: ["TSLA", "NVDA"], timeframe: "1d", direction: "long", conditions: [c("price_vs_ma", { ma: "sma", period: 100 }, "buy above the 100 day SMA")], stopPct: 7 };
    expect(make(trend, { ...args, unsupported: ["Trend follow TSLA and NVDA daily"] }).gaps).toEqual([]);
    expect(make(`${trend}, hedge with gold 7%`, { ...args, unsupported: ["hedge with gold 7%"] }).gaps).toHaveLength(1);
  });
  it("no weekends is Monday to Friday, and a side the card has is not missing", () => {
    const d = make("Don't trade on weekends: buy ETH 1h when MACD crosses up, stop 2%", { markets: ["ETH"], timeframe: "1h", direction: "long", conditions: [c("macd_cross", {}, "MACD crosses up")], stopPct: 2, unsupported: ["Don't trade on weekends"] });
    expect(d.gaps).toEqual([]); expect(lines(d)).toMatch(/Mon to Fri UTC/);
    const h = HARD.find((x) => x.id === "vi-only-long-states")!;
    expect(make(h.text, { ...h.args, unsupported: ["Chỉ long, không short"] }).gaps).toEqual([]);
  });
  it("the weakest of a scan is still asked when another rule is asked first", () => {
    const d = make("quét coin yếu nhất 24h rồi short, cắt 5% ăn 10%", { direction: "short", scan: { top: 5, rankBy: "change" }, stopPct: 5, takeProfitPct: 10, conditions: [c("vs_basket", {}, "quét coin yếu nhất 24h")] });
    expect(d.questions.map((q) => q.text).join(" ")).toMatch(/not the weakest/);
  });
  it("the US session needs no hours, and margin in dollars says nothing about percents", () => {
    const d = make("Short Tesla khung 1h khi RSI trên 75, chỉ trong phiên Mỹ, cắt lỗ 2%, chốt 3%", { markets: ["TSLA"], timeframe: "1h", direction: "short", stopPct: 2, takeProfitPct: 3, conditions: [c("rsi_level", { high: 75 }, "RSI trên 75"), c("session", { zone: "new_york" }, "chỉ trong phiên Mỹ")] });
    expect(lines(d)).toMatch(/09:30 to 16:00 New York time/);
    expect(nextQuestion(d)).toBeNull();
    expect(nextQuestion(make("Long NEAR when RSI is below 30, use $150 margin per trade at 2x, stop 3%", { markets: ["NEAR"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")], marginUsd: 150, percentOf: "margin", leverage: 2, stopPct: 3 }))).toBeNull();
    expect(lines(make("Long NEAR when RSI is below 30, 2x, stop 10% on my margin", { markets: ["NEAR"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")], percentOf: "margin", leverage: 2, stopPct: 10 }))).toMatch(/Stop loss: 5 % of price \(10 % of margin at 2x\)|Stop loss: 10 % of margin/);
  });
  it("a listed part that says more than the field beside it stays missing", () => {
    const both = "Trade BTC both ways: long when EMA 12 crosses above EMA 26, short when the dollar index falls, stop 4%";
    expect(make(both, { markets: ["BTC"], direction: "both", conditions: [c("ma_cross", { ma: "ema", fast: 12, slow: 26 }, "long when EMA 12 crosses above EMA 26")], stopPct: 4, unsupported: ["short when the dollar index falls"] }).gaps).toHaveLength(1);
    const stop = "buy BTC when RSI is below 30, stop 5% below support", args = { markets: ["BTC"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")], stopPct: 5 };
    expect(make(stop, { ...args, unsupported: ["stop 5% below support"] }).gaps).toHaveLength(1);
    expect(make(stop, { ...args, unsupported: ["stop 5%"] }).gaps).toEqual([]);
  });
  it("bands and a close above them are a rule, a look back is a reason", () => {
    expect(isStandingRule("BTC khung 4h: dải Bollinger bó hẹp mấy hôm rồi giá đóng trên dải trên, volume gấp 2, vào long, cắt lỗ 3%, lời 10% thì chốt")).toBe(true);
    for (const s of ["long $100 BTC, nến vừa đóng trên kháng cự, sl 3%", "long $100 BTC, bollinger squeeze looks ready, sl 3%", "long $100 BTC, giá đóng trên kháng cự rồi, sl 3%", "long $100 BTC, giá đóng trên EMA 50 ngày rồi, sl 3%"]) expect([s, isStandingRule(s)]).toEqual([s, s.includes("EMA 50")]);
  });
});

describe("one end of the ADX", () => {
  const adx = (words: string, params: Record<string, unknown>) => lines(make(`Buy ETH on 1h when MACD crosses up and ${words}, stop 4%`, { markets: ["ETH"], timeframe: "1h", direction: "long", stopPct: 4, conditions: [c("macd_cross", {}, "MACD crosses up"), c("adx", params, words)] }));
  it.each([15, 20, 25])("under %i has no lower end", (n) => {
    expect(adx(`ADX is under ${n}`, { max: n })).toMatch(new RegExp(`ADX 14 is at most ${n}$`, "m"));
    expect(adx(`ADX is under ${n}`, { min: 20, max: n })).toMatch(new RegExp(`ADX 14 is at most ${n}$`, "m"));
  });
  it("the level in the wrong field, a range, and no number", () => {
    expect(adx("ADX is under 25", { min: 25 })).toMatch(/ADX 14 is at most 25/);
    expect(adx("ADX over 30", { max: 30 })).toMatch(/ADX 14 is at least 30/);
    expect(adx("ADX between 15 and 30", { min: 15, max: 30 })).toMatch(/ADX 14 is between 15 and 30/);
    expect(adx("ADX is low", { max: 20 })).toMatch(/ADX 14 is at most 20/);
  });
});

describe("hours of the day", () => {
  const at = (text: string, params: Record<string, unknown>, words: string, more: Proposal = {}) => make(text, { markets: ["SPY"], timeframe: "15m", direction: "long", stopPct: 1, ...more, conditions: [c("session", params, words)] });
  it.each(["lúc thị trường Mỹ mở cửa", "khi sàn Mỹ mở cửa", "đầu phiên Mỹ", "at the US open", "when the US stock market opens"])("%s is known without hours", (words) => {
    const d = at(`Mua SPY khung 15m ${words}, stop 1%`, {}, words);
    expect(lines(d)).toMatch(/Every day, 09:30 to 09:45 New York time/);
    expect(nextQuestion(d)).toBeNull();
  });
  it("days written as one word are kept", () => {
    expect(lines(at("Buy SPY at the US open on Mondays, 15m candles, stop 1%", { days: "mon", zone: "new_york" }, "at the US open on Mondays"))).toMatch(/Open when: Mon, 09:30 to 09:45 New York time/);
    expect(lines(at("Buy SPY at the US close on Fridays, 15m candles, stop 1%", { days: ["fri"] }, "at the US close on Fridays"))).toMatch(/Open when: Fri, 15:45 to 16:00 New York time/);
  });
  it.each([10, 11])("the end of a window at %ih is an hour, not a candle", (h) => {
    const words = `từ 9h30 đến ${h}h giờ New York`, d = at(`Mua SPY khung 15m ${words}, cắt lỗ 1%`, { fromHour: 9.5, toHour: h, zone: "new_york" }, words);
    expect(lines(d)).toMatch(new RegExp(`Every day, 09:30 to ${h}:00 New York time`));
    expect(nextQuestion(d)).toBeNull();
  });
  it("one hour named is that hour", () => {
    expect(lines(at("mua SPY lúc 8h tối, cắt lỗ 1%", { fromHour: 20 }, "lúc 8h tối", { markets: ["BTC"] }))).toMatch(/20:00 to 21:00/);
  });
  it("another place's time, a missing end and a part of the day are asked", () => {
    for (const [text, params, words] of [["buy BTC from 9am to 11am London time, stop 1%", { fromHour: 9, toHour: 11 }, "from 9am to 11am London time"], ["buy BTC from 9am until lunch, stop 1%", { fromHour: 9, toHour: 12 }, "from 9am until lunch"], ["buy BTC in the Asian session on Mondays, stop 1%", { days: ["mon"] }, "in the Asian session on Mondays"]] as const)
      expect(nextQuestion(at(text, params, words, { markets: ["BTC"] }))?.text).toMatch(/^You wrote/);
  });
  it("an hour without a place is asked, and each answer is a different window", () => {
    const d = at("mua BTC từ 5h đến 9h sáng thứ Hai, cắt lỗ 1%", { fromHour: 5, toHour: 9, days: ["mon"] }, "từ 5h đến 9h sáng thứ Hai", { markets: ["BTC"] }), q = nextQuestion(d)!;
    expect(q.text).toMatch(/Which clock is that/);
    const tap = (id: string) => rowsOf(answer(d, q.id, id)!).map((r) => r.text).join("\n");
    expect(tap("vietnam")).toMatch(/Sun, 22:00 to 02:00 UTC/);
    expect(tap("utc")).toMatch(/Mon, 05:00 to 09:00 UTC/);
    expect(tap("new_york")).toMatch(/Mon, 05:00 to 09:00 New York time/);
    expect(nextQuestion(at("buy BTC from 9:00 to 11:00 UTC, stop 1%", { fromHour: 9, toHour: 11 }, "from 9:00 to 11:00 UTC", { markets: ["BTC"] }))).toBeNull();
  });
  it("tối đa, tối thiểu and chiều long are not times of the day", () => {
    const units = (s: string) => numbersOf(read(s)).map((x) => x.unit);
    expect(units("giữ lệnh 10h tối đa")).toEqual(["hours"]);
    expect(units("nghỉ 4h tối thiểu")).toEqual(["hours"]);
    expect(timeframesOf(read("BTC 4h chiều long")).map((f) => f.value)).toEqual(["4h"]);
    expect(units("lúc 8h tối")).toEqual(["clock"]);
  });
  it("Vietnam time is turned into UTC by code, days too", () => {
    expect(lines(at("mua BTC từ 20h đến 23h giờ Việt Nam, cắt lỗ 1%", { fromHour: 20, toHour: 23 }, "từ 20h đến 23h giờ Việt Nam", { markets: ["BTC"] }))).toMatch(/Every day, 13:00 to 16:00 UTC/);
    expect(lines(at("mua BTC từ 5h đến 9h sáng thứ Hai giờ Việt Nam, cắt lỗ 1%", { fromHour: 5, toHour: 9, days: ["mon"] }, "từ 5h đến 9h sáng thứ Hai giờ Việt Nam", { markets: ["BTC"] }))).toMatch(/Open when: Sun, 22:00 to 02:00 UTC/);
  });
  it("a length before the close or after the open is the window", () => {
    expect(lines(at("Short SPY in the last 30 minutes before the US close, 15m bars, stop 1%", { fromHour: 15, toHour: 16, zone: "new_york" }, "in the last 30 minutes before the US close", { direction: "short" }))).toMatch(/15:30 to 16:00 New York time/);
    expect(lines(at("Mua SPY khung 15m trong 1 tiếng đầu khi Mỹ mở cửa, stop 1%", { fromHour: 9, toHour: 10 }, "trong 1 tiếng đầu khi Mỹ mở cửa"))).toMatch(/09:30 to 10:30 New York time/);
  });
  it("lengths and candles stay what they are", () => {
    const frames = (s: string) => timeframesOf(read(s)).map((f) => f.value), units = (s: string) => numbersOf(read(s)).map((x) => x.unit);
    expect(frames("đổi từ 1h sang 4h")).toEqual(["1h", "4h"]);
    expect(frames("chuyển từ 1h tới 4h")).toEqual(["1h", "4h"]);
    expect(frames("nến 1h từ 9h đến 11h")).toEqual(["1h"]);
    expect(frames("RSI 4h dưới 30")).toEqual(["4h"]);
    expect(units("buy at 4h close")).toEqual(["hours"]);
    expect(units("sau 10h thì đóng")).toEqual(["hours"]);
    expect(units("giữ tối đa 10h")).toEqual(["hours"]);
  });
});
