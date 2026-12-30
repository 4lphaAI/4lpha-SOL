// What Fable 5.2 broke in the review of step 2: the card must say what the user said, also when the model does not.
import { COINS, FIRST_COINS, STOCKS } from "@4lpha/strategy-engine";
import { describe, expect, it } from "vitest";
import { draftFrom } from "@/lib/lab/check";
import { nextQuestion, rowsOf, type Draft } from "@/lib/lab/draft";
import { restoreLab } from "@/lib/lab/state";
import { wasOrder } from "@/lib/lab/tools";
import { marketsOf, read, readingsOf, sidesOf, timeframesOf } from "@/lib/lab/text";

const c = (block: string, params: Record<string, unknown>, words: string, more: Record<string, unknown> = {}) => ({ block, params, words, ...more });
const rsi = (words = "RSI below 30") => c("rsi_level", { low: 30 }, words);
const make = (text: string, args: Record<string, unknown>, base?: Draft) => draftFrom({ conditions: base ? [] : [rsi()], ...args }, text, "c1", base);
const row = (d: Draft, path: string) => rowsOf(d).find((r) => r.path === path)?.text;
const symbols = (d: Draft) => (d.universe?.kind === "list" ? d.universe.symbols : d.universe);
const base = () => make("Buy BTC and ETH when RSI below 30, stop loss 3%, take profit 6%", { markets: ["BTC", "ETH"], stopPct: 3, takeProfitPct: 6 });

describe("long or short", () => {
  it.each([
    ["Never short, only long BTC when RSI below 30, stop loss 4%", "long", "long"], ["Chỉ long BTC, không short, khi giá vượt đỉnh 20 ngày, cắt lỗ 5%", "long", "long"], ["Vui lòng tạo chiến lược short BTC khi RSI trên 70, cắt lỗ 3%", "short", "short"],
    ["Mùa này short ETH khi RSI trên 70, cắt lỗ 3%", "short", "short"], ["Long BTC when RSI below 30, short when RSI above 70", "long", "both"], ["Trade BTC when RSI below 30, no shorting", "both", "long"],
  ])("%s", (text, model, side) => { expect(make(text, { direction: model }).direction).toBe(side); });
  it("asks when both words are there and nothing says both", () => {
    const d = make("Long BTC not ETH, maybe a short later, when RSI below 30", { direction: "long" });
    expect(d.direction).toBeNull(); expect(nextQuestion(d)?.id).toBe("side");
  });
  it("one side is left when the other is ruled out later", () => {
    const both = make("Long and short BTC when RSI below 30, stop loss 3%", { direction: "both", stopPct: 3 });
    expect(both.direction).toBe("both"); expect(make("no shorts please", {}, both).direction).toBe("long");
  });
  it("hears Vietnamese words with their accents", () => {
    expect(sidesOf(read("vui lòng"))).toMatchObject({ long: false }); expect(sidesOf(read("mùa này"))).toMatchObject({ long: false }); expect(marketsOf(read("tốn phí")).others).toEqual([]);
    expect(make("Sigma ơi, mua BTC khi RSI dưới 30, cắt lỗ 3%", { conditions: [rsi("RSI dưới 30")], stopPct: 3 }).questions).toEqual([]);
  });
});

describe("markets the user leaves out", () => {
  it("all but one, and not that one", () => {
    expect(symbols(make("Long all coins except BTC when RSI below 30", {}))).toEqual(COINS.filter((s) => s !== "BTC"));
    expect(symbols(make("Long all coins except BTC, ETH and SOL when RSI below 30", {}))).toEqual(COINS.filter((s) => !["BTC", "ETH", "SOL"].includes(s)));
    expect(symbols(make("Mua tất cả các coin trừ BTC khi RSI dưới 30", { conditions: [rsi("RSI dưới 30")] }))).not.toContain("BTC");
    expect(symbols(make("Buy BTC, not ETH, when RSI below 30", { markets: ["BTC"] }))).toEqual(["BTC"]);
    expect(symbols(make("Long the top 5 coins by volume except HYPE when RSI below 30", { scan: { top: 5, rankBy: "volume" } }))).toMatchObject({ kind: "scan", top: 5, exclude: ["HYPE"] });
  });
  it("in a change", () => {
    expect(symbols(make("not ETH, use SOL", { markets: ["BTC", "SOL"] }, base()))).toEqual(["BTC", "SOL"]); expect(symbols(make("bỏ ETH", {}, base()))).toEqual(["BTC"]);
  });
  it("a market in a condition is watched, not traded", () => {
    const d = make("Buy ETH when BTC rises 5% in 8 hours, stop loss 3%", { markets: ["ETH"], stopPct: 3, conditions: [c("price_move", { pct: 5, hours: 8 }, "BTC rises 5% in 8 hours")] });
    expect(symbols(d)).toEqual(["ETH"]); expect(d.entry[0]![0]!.condition.symbol).toBe("BTC");
  });
});

describe("one number fills one place", () => {
  it.each([
    ["Buy BTC when RSI below 30, stop loss 3%", { stopPct: 3, takeProfitPct: 3 }], ["Buy BTC when RSI below 30, stop loss 5%", { stopPct: 5, dailyLossPct: 5, drawdownStopPct: 5, trailPct: 5 }], ["Buy BTC when RSI below 30 on 4h", { timeframe: "4h", cooldownHours: 4, maxHoldHours: 4 }],
    ["Buy BTC when RSI below 30, one position at a time", { stopPct: 1, leverage: 1 }],
  ])("%s", (text, args) => {
    const d = make(text, args), extra = Object.keys(d.exit).filter((k) => k !== "unit" && k !== "stop").concat(Object.keys(d.limits).filter((k) => k !== "maxPositions"));
    expect(extra).toEqual([]); expect(row(d, "sizing")).toContain("1x leverage"); if (!text.includes("stop")) expect(d.exit.stop).toBeUndefined();
  });
  it("top 5 is no leverage and no number of positions, RSI 25 is no leverage", () => {
    const d = make("Long the top 5 coins by volume when RSI below 30, stop loss 4%", { scan: { top: 5, rankBy: "volume" }, leverage: 5, maxPositions: 5, stopPct: 4 });
    expect(symbols(d)).toMatchObject({ top: 5 }); expect(row(d, "sizing")).toContain("1x"); expect(d.limits.maxPositions).toBe(3);
    const after = make("change RSI to 25", { conditions: [c("rsi_level", { low: 25 }, "RSI to 25")], leverage: 25, maxPositions: 25 }, base());
    expect(after.changes.map((x) => x.label)).toEqual(["Open when"]);
  });
  it("a change only changes what was said", () => {
    const was = base(), d = make("make the stop 5% and add 3x leverage", { stopPct: 5, leverage: 3, takeProfitPct: 5, maxPositions: 3 }, was);
    expect(d.exit).toEqual({ unit: "price", stop: { pct: 5 }, takeProfit: 6 }); expect(d.sizing).toMatchObject({ leverage: 3 }); expect(d.limits).toEqual(was.limits);
  });
  it("limits stand next to their word", () => {
    const d = make("Buy BTC when RSI below 30, stop loss 3%, max daily loss 5%, stop at 20% drawdown, max 2 trades per day", { stopPct: 3, maxPositions: 2 });
    expect(d.exit.stop).toEqual({ pct: 3 }); expect(d.limits).toEqual({ maxPositions: 1, dailyLossPct: 5, drawdownStopPct: 20, maxEntriesPerDay: 2 });
  });
});

describe("nothing the user wrote is dropped", () => {
  it("no stop loss is the user's choice, not a default", () => {
    expect(rowsOf(make("Long PUMP when RSI below 30, no stop loss, take profit 6%", { takeProfitPct: 6 })).find((r) => r.path === "exit.stop")).toMatchObject({ text: "None", source: "you", words: "no stop loss" });
    expect(rowsOf(make("Mua BTC khi RSI dưới 30, không cắt lỗ", { conditions: [rsi("RSI dưới 30")] })).find((r) => r.path === "exit.stop")).toMatchObject({ source: "you", words: "không cắt lỗ" });
  });
  it("cutting a loss is not a size of the risk", () => {
    expect(row(make("mua BTC khi RSI dưới 30 cắt lỗ 3% mỗi lệnh 10% vốn", { conditions: [rsi("RSI dưới 30")], marginPct: 10, stopPct: 3 }), "sizing")).toBe("10 % of equity each, 1x leverage");
  });
  it("one position at a time, close after a week", () => {
    expect(make("Long the strongest of BTC, ETH and SOL over 7 days, one position at a time, 8% stop", { conditions: [c("leader", { hours: 168 }, "strongest of BTC, ETH and SOL over 7 days")] }).limits.maxPositions).toBe(1);
    for (const [text, raw] of [["Buy BTC when RSI below 30, stop loss 5%, close after a week", "a week"], ["Mua BTC khi RSI dưới 30, cắt lỗ 5%, giữ tối đa một tuần", "một tuần"]] as const) expect(nextQuestion(make(text, { stopPct: 5, conditions: [rsi(text.includes("RSI below") ? "RSI below 30" : "RSI dưới 30")] }))?.id).toBe(`number:${raw}`);
    expect(make("Buy BTC when RSI below 30, close after a week", { maxHoldHours: 168 }).exit.maxHoldHours).toBe(168);
  });
  it("says which levels it took when none was given", () => {
    const at = (words: string) => draftFrom({ conditions: [c("rsi_level", {}, words)] }, `Buy BTC when ${words}`, "c1").entry[0]![0]!.assumed;
    expect(at("RSI is oversold")).toEqual(["period 14", "levels 30 and 70"]); expect(at("RSI is below 25")).toEqual(["period 14"]);
  });
  it("sl 2 tp 6 counts when the model agrees, else it is asked", () => {
    const text = "long sol rsi under 30 sl 2 tp 6 lev 5", conditions = [rsi("rsi under 30")], d = make(text, { conditions, stopPct: 2, takeProfitPct: 6 });
    expect([d.exit.stop, d.exit.takeProfit, d.sizing]).toEqual([{ pct: 2 }, 6, { marginPct: 30, leverage: 5 }]);
    expect(make(text, { conditions }).questions.find((q) => q.id === "number:2")?.options.map((o) => o.label)).toEqual(["Stop loss 2 %", "Nothing, leave it out"]);
  });
});

describe("the second example", () => {
  it.each([["Long the strongest of BTC, ETH and SOL over 7 days, one position at a time, trailing stop 8%", "strongest of BTC, ETH and SOL over 7 days"], ["Long đồng mạnh nhất trong BTC, ETH, SOL trong 7 ngày, mỗi lúc 1 vị thế, trailing stop 8%", "đồng mạnh nhất trong BTC, ETH, SOL trong 7 ngày"]])("trails, and has no stop loss: %s", (text, words) => {
    for (const more of [{ trailPct: 8, maxPositions: 1 }, { stopPct: 8, takeProfitPct: 8, maxPositions: 7, leverage: 7 }]) {
      const d = make(text, { conditions: [c("leader", { hours: 168 }, words)], ...more });
      expect(d.exit).toEqual({ unit: "price", trail: { pct: 8 } }); expect(d.entry[0]![0]!.condition.params).toMatchObject({ hours: 168 });
      expect([symbols(d), d.direction, d.limits.maxPositions]).toEqual([["BTC", "ETH", "SOL"], "long", 1]); expect(row(d, "sizing")).toContain("1x"); expect(nextQuestion(d)).toBeNull();
    }
  });
});

describe("two averages", () => {
  const cross = (text: string, words: string, params: Record<string, unknown>, more: Record<string, unknown> = {}) => make(text, { conditions: [c("ma_cross", params, words)], ...more });
  it.each([["Buy BTC when EMA 20 crosses above EMA 50 on 4h, stop loss 3%, take profit 6%", "EMA 20 crosses above EMA 50"], ["Mua BTC khi EMA 20 cắt lên EMA 50 khung 4h, cắt lỗ 3%, chốt lời 6%", "EMA 20 cắt lên EMA 50"]])("the first example is a whole card, whatever the model mixes up: %s", (text, words) => {
    for (const [params, more] of [[{ ma: "ema", fast: 20, slow: 50 }, { stopPct: 3, takeProfitPct: 6 }], [{}, {}], [{ ma: "sma", fast: 50, slow: 20 }, { stopPct: 20, takeProfitPct: 50, leverage: 4 }]] as const) {
      const d = cross(text, words, params, more);
      expect(row(d, "entry.0.0")).toBe("EMA 20 crosses above EMA 50"); expect([symbols(d), d.timeframe, d.direction]).toEqual([["BTC"], "4h", "long"]);
      expect(d.exit).toMatchObject({ stop: { pct: 3 }, takeProfit: 6 }); expect(row(d, "sizing")).toContain("1x"); expect(nextQuestion(d)).toBeNull();
    }
  });
  it("the longer one may come first, and a cross against the side is asked", () => {
    const d = cross("Buy BTC when SMA 50 crosses below SMA 20", "SMA 50 crosses below SMA 20", { ma: "ema", fast: 50, slow: 20 });
    expect(row(d, "entry.0.0")).toBe("SMA 20 crosses above SMA 50"); expect(d.questions).toEqual([]);
    expect(nextQuestion(cross("Buy BTC when EMA 50 crosses above EMA 20", "EMA 50 crosses above EMA 20", { ma: "ema", fast: 50, slow: 20 }))?.id).toBe("reads:ma_cross");
  });
});

describe("a no in the middle of a rule", () => {
  const rule = (text: string, block: string, params: Record<string, unknown>, words: string, more: Record<string, unknown> = {}) => make(text, { conditions: [c(block, params, words)], ...more });
  it("RSI not above 40 is below 40, no longer below 30 is back above 30", () => {
    expect(row(rule("Buy BTC when RSI is not above 40", "rsi_level", { low: 40 }, "RSI is not above 40"), "entry.0.0")).toBe("RSI 14 is below 40");
    expect(row(rule("Short BTC when RSI is not below 70", "rsi_level", { high: 70 }, "RSI is not below 70", { direction: "short" }), "entry.0.0")).toBe("RSI 14 is above 70");
    expect(row(rule("Buy BTC when RSI is no longer below 30", "rsi_turn", { low: 30 }, "RSI is no longer below 30"), "entry.0.0")).toBe("RSI 14 turns back above 30");
    expect(row(rule("Mua BTC khi RSI không còn dưới 30", "rsi_turn", { low: 30 }, "RSI không còn dưới 30"), "entry.0.0")).toBe("RSI 14 turns back above 30");
  });
  it("not up 5% is not down 5%, so the card asks", () => {
    expect(nextQuestion(rule("Buy BTC when price is not up 5% in 24 hours", "price_move", { pct: 5, hours: 24 }, "price is not up 5% in 24 hours"))?.id).toBe("reads:price_move");
  });
});

describe("words around a number", () => {
  it.each(["risk no more than 2% per trade", "risk at most 2% of my account per trade", "lose at most 2% of the account per trade", "risk 2% per trade", "rủi ro tối đa 2% mỗi lệnh", "mỗi lệnh lỗ không quá 2% tài khoản"])("a risk is not a margin: %s", (s) => {
    expect(row(make(`Buy BTC when RSI below 30, ${s}, stop 4%`, { riskPct: 2, stopPct: 4 }), "sizing")).toContain("Risks 2 % of equity each");
  });
  const field = (s: string) => Object.fromEntries(readingsOf(read(s)).map((x) => [x.field, x.value]));
  it("belong to the right one", () => {
    expect(field("price drops 5% stop loss 3%")).toEqual({ stop: 3 }); expect(field("3% stop 10% target")).toEqual({ stop: 3, takeProfit: 10 }); expect(field("no leverage, not 5x")).toEqual({}); expect(field("take profit at 2x the stop")).toEqual({});
    expect(field("long BTC 10% stop loss 3x")).toEqual({ stop: 10, leverage: 3 });
  });
  it("a wait and a volume are no candles", () => {
    const f = (s: string) => timeframesOf(read(s)).map((x) => x.value);
    expect(f("wait 1h between trades")).toEqual([]); expect(f("volume above 15m")).toEqual([]); expect(f("chạy trên 4h")).toEqual(["4h"]);
  });
  it("RSI 7 below 25 is a length and a level, whatever the model calls them", () => {
    for (const params of [{ period: 25, low: 7 }, { period: 7, low: 25 }]) expect(draftFrom({ conditions: [c("rsi_level", params, "RSI 7 is below 25")] }, "Buy BTC when RSI 7 is below 25", "c1").entry[0]![0]!.condition.params).toMatchObject({ period: 7, low: 25 });
  });
  it("a percent of the margin is worked out, and asked when only the model says so", () => {
    expect(make("Long BTC 2x when RSI below 30, stop loss 10% of margin", { leverage: 2, stopPct: 10 }).exit).toMatchObject({ unit: "margin", stop: { pct: 10 } });
    expect(make("Mua BTC khi RSI dưới 30 rồi cắt lỗ 10%, đòn bẩy 5x", { leverage: 5, stopPct: 10, percentOf: "margin", conditions: [rsi("RSI dưới 30")] })).toMatchObject({ exit: { unit: "price", stop: { pct: 10 } }, questions: [] });
    expect(make("Long BTC 5x when RSI below 30, stop loss 10%, I count on margin", { leverage: 5, stopPct: 10, percentOf: "margin" }).questions.map((q) => q.id)).toEqual(["margin"]);
  });
  it("takes away only what the user names", () => {
    const d = make("do not touch the stop, set target to 8%", { takeProfitPct: 8, remove: ["stop"] }, base());
    expect(d.exit).toMatchObject({ stop: { pct: 3 }, takeProfit: 8 }); expect(make("drop the take profit, keep the rest", { remove: ["stop"] }, base()).changes).toEqual([]);
    for (const s of ["bỏ cắt lỗ", "take the SL off", "turn the stop off", "get rid of the stop loss"]) expect(make(s, { remove: ["stop"] }, base()).exit.stop).toBeUndefined();
    expect(make("Short SOL when RSI above 70, without take profit", { direction: "short", conditions: [c("rsi_level", { high: 70 }, "RSI above 70")] }).questions).toEqual([]);
  });
});

describe("more markets, the same words (review of 2026-12-30)", () => {
  it("trades only what is meant", () => {
    const only = (text: string, more: Record<string, unknown> = {}) => symbols(make(text, { markets: ["BTC"], stopPct: 3, ...more }));
    for (const text of ["Long BTC khi RSI below 30, stop loss 3%, theo giờ sàn nasdaq", "A micro strategy on BTC: long when RSI below 30, stop loss 3%", "Long BTC when RSI below 30, stop loss 3%, watch the price on Coinbase", "Long BTC, link the stop to 2 ATR, when RSI below 30"]) expect(only(text), text).toEqual(["BTC"]);
    const d = make("Long BTC when RSI below 30, stop loss 3%, give us 100 USDC per trade", { markets: ["BTC"], stopPct: 3, marginUsd: 100 }); expect(symbols(d)).toEqual(["BTC"]); expect(d.sizing).toMatchObject({ marginUsd: 100 });
    expect(symbols(make("Long all coins when RSI below 30, skip Mon, stop 3%", { stopPct: 3 }))).toEqual([...COINS]);
    expect(symbols(make("close everything at the Nasdaq close", {}, make("Long BTC when RSI below 30", { markets: ["BTC"] })))).toEqual(["BTC"]);
  });
  it("keeps the market named before, whatever ordinary words come after", () => {
    const later = (text: string) => symbols(draftFrom({ conditions: [rsi()] }, text, "c1", undefined, "I want a strategy on BTC"));
    for (const text of ["long when RSI below 30, every Mon", "long when RSI below 30, here is the link", "lit luôn, long when RSI below 30"]) expect(later(text), text).toEqual(["BTC"]);
  });
  it("leaves out what is left out by name, whatever the name means otherwise", () => {
    const all = (text: string, markets?: readonly string[]) => symbols(make(text, { stopPct: 3, ...(markets ? { markets } : {}) }));
    for (const [name, symbol] of [["Ripple", "XRP"], ["Arbitrum", "ARB"], ["uniswap", "UNI"], ["Tron", "TRX"], ["avalanche", "AVAX"], ["jupiter", "JUP"], ["link", "LINK"], ["mon", "MON"]] as const) {
      const rest = COINS.filter((s) => s !== symbol); expect(all(`Long all coins except ${name} when RSI below 30`), name).toEqual(rest); expect(all(`Long all coins except ${name} when RSI below 30`, rest), name).toEqual(rest);
    }
    for (const [name, symbol] of [["Coinbase", "COIN"], ["Robinhood", "HOOD"], ["Intel", "INTC"], ["Oracle", "ORCL"], ["Circle", "CRCL"], ["Nasdaq", "QQQ"], ["COIN", "COIN"]] as const) expect(all(`Long all stocks except ${name} when RSI below 30`), name).toEqual(STOCKS.filter((s) => s !== symbol));
    expect(all("Mua tất cả coin trừ ripple, tron và BTC khi RSI dưới 30")).toEqual(COINS.filter((s) => !["XRP", "TRX", "BTC"].includes(s)));
    expect(all("Long all stocks except Apple, Coinbase and Intel when RSI below 30")).toEqual(STOCKS.filter((s) => !["AAPL", "COIN", "INTC"].includes(s)));
    expect(all("Long BTC when RSI below 30, use US 500 per trade", ["BTC"])).toEqual(["BTC"]); expect(all("Spend US 100 on BTC when RSI below 30", ["BTC"])).toEqual(["BTC"]);
    expect(all("long sol and mon 5x when RSI below 30", ["SOL", "MON"])).toEqual(["SOL", "MON"]);
    const old = { ...make("Long SHIB and SOL when RSI below 30", { markets: ["SOL"] }), gaps: [{ id: "market:doge", words: "DOGE", name: "not one of the 18 markets" }] }; expect(make("trade the top 30 coins by volume", { scan: { top: 30, rankBy: "volume" } }, old).gaps).toEqual([]);
  });
  it("does not take a number of coins for an order that was typed before", () => {
    for (const text of ["mua 5 coin lớn", "long 10 coin, đòn bẩy 3x", "long 2 coin, sl 2%, tp 5%"]) expect(wasOrder(text), text).toBe(false);
    for (const text of ["long $100 BTC", "short 2 SOL at 5x"]) expect(wasOrder(text), text).toBe(true);
  });
  it("lets go of a missing market once it is there", () => {
    const old = make("Long SHIB and SOL when RSI below 30", { markets: ["SOL"] }), gap = { ...old, gaps: [{ id: "market:doge", words: "DOGE", name: "not one of the 18 markets" }] };
    expect(make("add DOGE", { markets: ["SOL", "DOGE"] }, gap)).toMatchObject({ universe: { symbols: ["SOL", "DOGE"] }, gaps: [] }); expect(make("add ETH", { markets: ["SOL", "ETH"] }, gap).gaps).toHaveLength(1);
  });
});

describe("a chat from before the list of coins grew", () => {
  const card = (universe: Draft["universe"]) => ({ draft: { ...make("Long BTC when RSI below 30", { markets: ["BTC"] }), universe }, activity: null }), scan = { kind: "scan", top: 9, rankBy: "change" } as const;
  it("keeps the coins it had, and a new one keeps its scan", () => {
    const saved = { id: "0a1b2c3d", count: 1, cards: [{ ...card(scan), past: [{ draft: card({ ...scan, top: 3 }).draft }] }] }, old = restoreLab(structuredClone(saved));
    expect(old.cards[0]!.draft.universe).toEqual({ kind: "list", symbols: [...FIRST_COINS] }); expect(old.cards[0]!.past![0]!.draft.universe).toMatchObject({ kind: "scan", top: 3, exclude: COINS.filter((x) => !FIRST_COINS.includes(x)) });
    // Stored again, it says which coins there are, and nothing changes any more.
    expect(restoreLab(JSON.parse(JSON.stringify(old)))).toEqual(old); expect(restoreLab({ ...saved, coins: [...COINS] }).cards[0]!.draft.universe).toEqual(scan);
  });
});
