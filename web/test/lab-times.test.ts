// Times and days a card cannot hold as written. Each reading must be the user's, a question or a named gap: a wrong hour
// on the card without a word is another strategy.
import { describe, expect, it } from "vitest";
import { draftFrom, type Proposal } from "@/lib/lab/check";
import { nextQuestion, rowsOf, type Draft } from "@/lib/lab/draft";

const ma = { block: "price_vs_ma", params: { ma: "ema", period: 20 }, words: "above the 20 EMA" };
const rows = (d: Draft) => rowsOf(d).map((r) => `${r.label}: ${r.text}`).join("\n");
type Params = Record<string, unknown>;
function read(way: "in" | "out", words: string, params: Params = {}, market = "NVDA", timeframe = "15m") {
  const text = way === "in" ? `Long ${market} ${timeframe} above the 20 EMA, ${words}, stop 1%` : `Long ${market} ${timeframe} above the 20 EMA, stop 1%, close ${words}`, rule = { block: "session", params, words };
  const d = draftFrom({ markets: [market], timeframe, direction: "long", stopPct: 1, conditions: way === "in" ? [ma, rule] : [ma], ...(way === "in" ? {} : { exitWhen: [rule] }) } as Proposal, text, "c1");
  return { rows: rows(d), asks: nextQuestion(d)?.text ?? "", gaps: d.gaps.map((g) => g.words).join("; ") };
}
const NY = { zone: "new_york" };

describe("a part of a day has no hours of its own", () => {
  it.each<["in" | "out", string, Params]>([
    ["out", "vào tối thứ Sáu", { days: ["fri"], fromHour: 18, toHour: 24 }], ["out", "chiều thứ Sáu", { days: ["fri"], fromHour: 12, toHour: 18 }], ["out", "đêm Chủ nhật", { days: ["sun"], fromHour: 20, toHour: 24 }], ["in", "vào sáng thứ Hai", { days: ["mon"], fromHour: 6, toHour: 12 }],
    ["in", "vào tối", { fromHour: 18, toHour: 23 }], ["in", "sáng sớm", { fromHour: 5, toHour: 8 }], ["in", "weekday mornings", { fromHour: 8, toHour: 12 }], ["in", "giữa phiên Mỹ", { fromHour: 11, toHour: 14, ...NY }], ["out", "halfway through the US session", { fromHour: 12.75, toHour: 13, ...NY }],
    ["in", "after the first hour of the US session", { fromHour: 10.5, toHour: 16, ...NY }], ["in", "around lunchtime", { fromHour: 12, toHour: 13 }],
  ])("%s: %s", (way, words, params) => {
    for (const p of [{}, params]) expect(read(way, words, p).asks, JSON.stringify(p)).toMatch(/Which hours are those\?/);
  });
  it("the 20 of another rule is not its hour", () => { expect(read("out", "đêm Chủ nhật", { days: ["sun"], fromHour: 20, toHour: 24 }).rows).not.toMatch(/20:00/); });
  it("at most and both ways are no evening and no afternoon", () => {
    const d = draftFrom({ markets: ["BTC"], timeframe: "1h", direction: "both", stopPct: 2, maxEntriesPerDay: 2, conditions: [{ block: "rsi_level", params: { low: 30, high: 70 }, words: "RSI dưới 30 hoặc trên 70" }] } as Proposal, "BTC 1h hai chiều khi RSI dưới 30 hoặc trên 70, cắt lỗ 2%, tối đa 2 lệnh một ngày", "c1");
    expect(rows(d)).not.toMatch(/UTC/); expect(d.questions.map((q) => q.text).join()).not.toMatch(/hours|time of day/);
  });
});

describe("halves of the US session", () => {
  it.each([["nửa cuối phiên Mỹ", "12:45 to 16:00"], ["during the second half of the US session", "12:45 to 16:00"], ["nửa đầu phiên Mỹ", "09:30 to 12:45"], ["during the first half of the US session", "09:30 to 12:45"]])("%s", (words, hours) => {
    for (const p of [{}, { fromHour: 15.75, toHour: 16, ...NY }]) { const x = read("in", words, p); expect(x.rows).toContain(`${hours} New York time`); expect([x.asks, x.gaps]).toEqual(["", ""]); }
  });
});

describe("the close and the open of a market", () => {
  it.each(["at the Friday close", "at the close on Friday", "vào cuối phiên thứ Sáu"])("%s of a stock is the last quarter of that day", (words) => {
    for (const p of [{}, { days: ["fri"], fromHour: 15.75, toHour: 16, ...NY }]) { const x = read("out", words, p); expect(x.rows).toContain("Close when: Fri, 15:45 to 16:00 New York time"); expect(x.asks).toBe(""); }
  });
  it("Monday's open, before the close, 3pm ET", () => {
    expect(read("in", "at the Monday open").rows).toContain("Mon, 09:30 to 09:45 New York time");
    expect(read("out", "before the close").rows).toContain("Every day, 15:45 to 16:00 New York time");
    expect(read("out", "at Friday 3pm ET").rows).toContain("Fri, 15:00 to 16:00 New York time");
  });
  it("a coin has no close of its own", () => { for (const p of [{}, { days: ["fri"], fromHour: 15.75, toHour: 16, ...NY }]) expect(read("out", "at the Friday close", p, "BTC").asks).toMatch(/Which hours are those\?/); });
  it("close on Friday is only the verb", () => { const x = read("out", "everything on Friday", { days: ["fri"] }, "BTC"); expect(x.rows).toContain("Close when: Fri UTC"); expect(x.asks).toBe(""); });
});

describe("days that do not come every week", () => {
  it.each(["thứ hai đầu tiên của tháng", "on the first Monday of the month", "on the last Friday of the month", "every other Monday", "vào đầu tháng", "ngày cuối tháng"])("%s is named as missing", (words) => {
    for (const p of [{}, { days: ["mon"] }]) { const x = read("in", words, p); expect(x.rows).not.toMatch(/UTC/); expect(x.gaps).toContain(words); }
  });
});

describe("a word that code cannot read", () => {
  it.each(["on NFP Fridays", "on quiet Fridays", "thứ Sáu tuần có FOMC"])("%s is asked about", (words) => { const x = read("in", words, { days: ["fri"] }); expect(x.asks).toContain(`You wrote "${words}"`); });
  it.each<[string, Params]>([["only on Fridays", { days: ["fri"] }], ["chỉ thứ 3 và thứ 5", { days: ["tue", "thu"] }], ["chi thu 3 va thu 5", { days: ["tue", "thu"] }], ["lúc phiên Mỹ vừa mở", {}], ["thứ Tư từ 14h đến 16h UTC", {}], ["not on Mondays", { days: ["mon"] }], ["trong 2 tiếng đầu phiên Mỹ", {}]])("%s is not", (words, p) => { expect(read("in", words, p).asks).toBe(""); });
});

describe("gold before the weekend", () => {
  // The outside market stops on Friday at 17:00 New York time, and its next bar is on Sunday evening.
  it.each([["15m", "16:45"], ["1h", "16:00"], ["4h", "13:00"]])("%s candles close on Friday", (tf, from) => {
    for (const words of ["before the weekend", "trước cuối tuần"]) { const x = read("out", words, { days: ["sat", "sun"] }, "GOLD", tf); expect(x.rows).toContain(`Close when: Fri, ${from} to 24:00 New York time`); expect(x.asks).toBe(""); }
  });
  it("other markets keep theirs", () => { expect(read("out", "before the weekend", { days: ["sat", "sun"] }, "BTC").rows).toContain("Close when: Sun, Sat UTC"); });
});
