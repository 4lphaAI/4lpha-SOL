// One rule: what the model sends and the user's words name is on the card or asked about. Code never drops it in silence, and
// never changes a part that the model did not send unless the words name it.
import { describe, expect, it } from "vitest";
import { draftFrom } from "@/lib/lab/check";
import { apply, rowsOf, type Draft } from "@/lib/lab/draft";
import { pickedFrom, runLabTool } from "@/lib/lab/tools";
import { emptyLab } from "@/lib/lab/state";
import { useTemplate } from "@/lib/lab/actions";
import { unchangedLine } from "@/lib/lab/figures";
import { TEMPLATES } from "@4lpha/strategy-engine";
import { marketsOf, read } from "@/lib/lab/text";

const c = (block: string, params: object, words: string, more: object = {}) => ({ block, params, words, ...more });
const make = (text: string, args: object, base?: Draft, offer = "") => draftFrom(args as never, text, "c1", base, "", offer);
const lines = (d: Draft) => rowsOf(d).map((r) => `${r.label}: ${r.text}`).join("\n");
const asked = (d: Draft) => [...d.questions.map((q) => q.text), ...d.gaps.map((g) => g.words)].join(" | ");
const RSI = c("rsi_level", { low: 30 }, "RSI below 30");
const card = (markets = ["BTC"], tail = "", more: object[] = [], frame = "15m") => make(`Buy ${markets.join(", ")} ${frame} when RSI below 30${tail}, stop 3%`, { markets, direction: "long", timeframe: frame, stopPct: 3, conditions: [RSI, ...more] });
const EMA = c("price_vs_ma", { side: "above", length: 200, ma: "ema" }, "price above EMA 200");
const two = () => card(["BTC"], " and price above EMA 200", [EMA]);
const US = () => card(["TSLA"], ", during the US session", [c("session", {}, "during the US session")]);
const hours = (from: number | undefined, to: number | undefined, words: string, more: object = {}) => c("session", { ...(from === undefined ? {} : { fromHour: from }), ...(to === undefined ? {} : { toHour: to }), zone: "new_york", ...more }, words, { replaces: 2 });

describe("the model says which half of the day a bare hour means", () => {
  it.each<[string, number | undefined, number, string]>([
    ["only from 10 to 3 New York time", 10, 15, "10:00 to 15:00 New York"], ["from 9:30 to 4 New York time", 9.5, 16, "09:30 to 16:00 New York"], ["between 11 and 2 New York time", 11, 14, "11:00 to 14:00 New York"],
    ["from 10h to 3h New York time", 10, 15, "10:00 to 15:00 New York"], ["on Mondays from 10 to 3 New York time", 10, 15, "Mon, 10:00 to 15:00 New York"], ["until 2", undefined, 14, "09:30 to 14:00 New York"], ["run it until 2", 9.5, 14, "09:30 to 14:00 New York"],
  ])("%s", (words, from, to, reads) => { const d = make(words, { conditions: [hours(from, to, words)] }, US()); expect(lines(d)).toContain(reads); expect(asked(d)).toBe(""); });
  it("the small hour would run through the night, so it is asked with both answers", () => {
    const d = make("only from 10 to 3 New York time", { conditions: [hours(10, 3, "only from 10 to 3 New York time")] }, US());
    expect(asked(d)).toMatch(/Does it end at 15:00, or at 03:00 the next day/); expect(d.questions[0]!.options.map((o) => o.label)).toEqual(["At 15:00", "At 03:00 the next day", "Remove it"]);
  });
  it("a night that is said is not asked", () => { for (const [w, from, to] of [["from 10pm to 3am New York time", 22, 3], ["overnight from 10 to 3 New York time", 22, 3]] as const) expect(asked(make(w, { conditions: [hours(from, to, w)] }, US())), w).not.toMatch(/Does it end/); });
  it("two hours that both move, and an hour with its own half, are not taken in silence", () => {
    for (const [w, from, to] of [["from 1 to 4 New York time", 13, 16], ["from 8 to 11 New York time", 20, 23], ["start at 2 New York time", 14, 16], ["from 8pm to 2 New York time", 20, 14]] as const) expect(asked(make(w, { conditions: [hours(from, to, w)] }, US())), w).not.toBe("");
    for (const [w, from, to, reads] of [["from 8am to 11am New York time", 20, 23, "08:00 to 11:00"], ["từ 8h sáng đến 11h sáng giờ New York", 20, 23, "08:00 to 11:00"]] as const) expect(lines(make(w, { conditions: [hours(from, to, w)] }, US())), w).toContain(reads);
  });
  it("a step of the card's own hours is added up by code", () => {
    for (const [w, from, to, reads] of [["start half an hour later", 10, 16, "10:00 to 16:00"], ["kết thúc sớm hơn 1 tiếng", 9.5, 15, "09:30 to 15:00"]] as const) { const d = make(w, { conditions: [hours(from, to, w)] }, US()); expect(lines(d), w).toContain(reads); expect(asked(d), w).toBe(""); }
    expect(asked(make("start half an hour later", { conditions: [hours(12, 16, "start half an hour later")] }, US()))).not.toBe("");
  });
});

describe("an open question stays until it is answered", () => {
  const w = "in the evening", open = () => card(["SOL"], `, only ${w}`, [c("session", {}, w)]);
  it("days do not answer a question about hours", () => {
    expect(asked(open())).toMatch(/Which hours/);
    const d = make("Tuesdays and Thursdays only", { conditions: [c("session", { days: ["tue", "thu"] }, "Tuesdays and Thursdays only", { replaces: 2 })] }, open());
    expect(lines(d)).toContain("Tue, Thu"); expect(asked(d)).toMatch(/Which hours/);
    for (const o of d.questions[0]!.options) for (const e of o.edits) if ("set" in e && e.set === "at" && e.path.endsWith(".days")) expect(e.value).toEqual(["tue", "thu"]);
  });
  it("hours do", () => { const d = make("18:00 to 22:00 UTC", { conditions: [c("session", { fromHour: 18, toHour: 22, zone: "utc" }, "18:00 to 22:00 UTC", { replaces: 2 })] }, open()); expect(lines(d)).toContain("18:00 to 22:00 UTC"); expect(asked(d)).toBe(""); });
  it("a named day does not hide an end that was not read", () => { for (const w of ["between the open and 11 New York time", "on Mondays between the open and 11 New York time"]) { const d = make(w, { conditions: [hours(undefined, 11, w)] }, US()); expect(lines(d), w).toContain("09:30 to 11:00 New York"); expect(asked(d), w).toBe(""); } });
});

describe("markets in small letters", () => {
  it("count when the model lists them", () => {
    for (const [text, sent, reads] of [["long hype and sol when RSI below 30", ["HYPE", "SOL"], ["HYPE", "SOL"]], ["long sol, eth, hype when RSI below 30", ["SOL", "ETH", "HYPE"], ["SOL", "ETH", "HYPE"]], ["long hype when RSI below 30", ["HYPE"], ["HYPE"]]] as const) expect(make(text, { markets: sent, direction: "long", conditions: [RSI] }).universe, text).toEqual({ kind: "list", symbols: reads });
    for (const [text, sent, reads] of [["add hype", ["SOL", "HYPE"], ["SOL", "HYPE"]], ["swap sol for hype", ["HYPE"], ["HYPE"]], ["just hype", ["HYPE"], ["HYPE"]], ["chỉ hype thôi", ["HYPE"], ["HYPE"]]] as const) expect(make(text, { markets: sent }, card(["SOL"])).universe, text).toEqual({ kind: "list", symbols: reads });
    expect(make("leave out hype", { markets: ["SOL"] }, card(["SOL", "HYPE"])).universe).toEqual({ kind: "list", symbols: ["SOL"] });
  });
  it("a word that is a word stays one, and order chat never takes them", () => {
    expect(make("only when price is near the low", { markets: ["SOL", "NEAR"] }, card(["SOL"])).universe).toEqual({ kind: "list", symbols: ["SOL"] });
    expect(make("add a pump filter", { markets: ["SOL"] }, card(["SOL"])).universe).toEqual({ kind: "list", symbols: ["SOL"] });
    expect(marketsOf(read("long $50 hype")).named).toEqual([]);
  });
});

describe("candles change when they are named or sent", () => {
  it.each(["chỉ buổi chiều từ 1h thôi", "từ 1h trở đi", "chạy tới 4h"])("%s", (w) => { const d = make(w, { conditions: [hours(w.includes("4h") ? undefined : 13, w.includes("4h") ? 16 : undefined, w)] }, US()); expect(d.timeframe).toBe("15m"); });
  it("named or sent", () => { expect(make("khung 4h", {}, card()).timeframe).toBe("4h"); expect(make("make it 4h", { timeframe: "4h" }, card()).timeframe).toBe("4h"); });
  it("a length nobody placed is asked, candles among the answers", () => { const d = make("make it 4h", {}, card()); expect(d.timeframe).toBe("15m"); expect(d.questions.at(-1)!.options.map((o) => o.label)).toContain("Candles of 4h"); });
});

describe("taking parts away", () => {
  it("the part is named and the model takes it: any verb will do", () => { for (const t of ["kill the stop", "dẹp cái stop đi", "vứt stop đi", "tháo stop đi", "cho cái stop ra đi", "lose the stop", "bỏ stop"]) expect(make(t, { remove: ["stop"] }, card()).exit.stop, t).toBeUndefined(); });
  it("not when the user keeps it, changes it, or never named it", () => { for (const t of ["don't kill it, keep the stop", "keep the stop", "tighten the stop", "nới stop ra chút", "looks good", "add a 4% trailing stop"]) expect(make(t, { remove: ["stop"], ...(t.includes("4%") ? { trailPct: 4 } : {}) }, card()).exit.stop, t).toEqual({ pct: 3 }); });
  it("one rule for another", () => {
    const d = make("swap the EMA for MACD crossing up", { remove: ["rule2"], conditions: [c("macd_cross", {}, "MACD crossing up")] }, two());
    expect(lines(d)).toMatch(/RSI 14 is below 30/); expect(lines(d)).toMatch(/MACD/); expect(lines(d)).not.toMatch(/EMA 200/); expect(asked(d)).toBe("");
    for (const t of ["MACD crossing up instead of the EMA", "thay EMA bằng MACD cắt lên"]) { const x = make(t, { conditions: [c("macd_cross", {}, t, { replaces: 2 })] }, two()); expect(lines(x), t).not.toMatch(/EMA 200/); expect(asked(x), t).toBe(""); }
  });
  it("only one rule", () => { for (const t of ["only the RSI rule please", "just keep the RSI", "keep only the RSI", "chỉ giữ RSI thôi"]) { const d = make(t, { remove: ["rule2"] }, two()); expect(lines(d), t).toMatch(/RSI 14/); expect(lines(d), t).not.toMatch(/EMA 200/); } });
  it("but \"only\" about something else takes nothing", () => { expect(lines(make("only on BTC", { remove: ["rule2"], markets: ["BTC"] }, two()))).toMatch(/EMA 200/); });
});

describe("the words of one rule never stand in for another's", () => {
  it.each(["close by the bell", "close at the bell", "close before the bell"])("%s", (w) => {
    for (const lead of ["only during the US session", "only from 10:00 to 15:00 New York time on weekdays"]) {
      const d = make(`Buy TSLA 15m when RSI below 30, ${lead}, stop 1%, ${w}`, { markets: ["TSLA"], direction: "long", timeframe: "15m", stopPct: 1, conditions: [RSI, c("session", /US/.test(lead) ? {} : { fromHour: 10, toHour: 15, zone: "new_york" }, lead)], exitWhen: [c("session", {}, w)] });
      expect(asked(d), lead).toMatch(/bell/); expect(lines(d)).not.toMatch(/Close when: .*(09:30 to 16:00|10:00 to 15:00)/);
    }
  });
  it("a message quoted together with the one before it still counts", () => { const d = make("and run it until 14:00", { conditions: [hours(10, 14, "start half an hour later and run it until 14:00")] }, US()); expect(lines(d)).toContain("to 14:00 New York"); });
  it("a call that says nothing of this message leaves its number open", () => { expect(asked(make("make that 7", { conditions: [c("rsi_level", { low: 7 }, "RSI under seven", { replaces: 1 })] }, card()))).not.toBe(""); });
});

describe("the place in the list", () => {
  const list = ["a", "b", "c", "d"];
  it("alone, right after the list", () => { for (const [t, id] of [["the third", "c"], ["The second.", "b"], ["2", "b"], ["#1", "a"]] as const) expect(pickedFrom(t, list), t).toBe(id); });
  it("not elsewhere", () => { for (const t of ["thứ hai", "third", "20", "a second", "2%"]) expect(pickedFrom(t, list), t).toBeNull(); expect(pickedFrom("2", [])).toBeNull(); });
});

it("a change that changes nothing is not called a change", async () => {
  const labState = emptyLab(), events: unknown[] = []; useTemplate(labState, TEMPLATES[0]!.id);
  const now = "make the stop better", send = (first: boolean) => runLabTool({ messages: [{ role: "user", content: now }], labState }, "change_custom_strategy", { remove: ["stop"] }, ((e: unknown) => events.push(e)) as never, { now: first ? now : "looks good", clean: (s) => s, first });
  const x = await send(false); expect(x.say).toBe(unchangedLine("en")); expect(events).toEqual([]); expect(labState.cards).toHaveLength(1);
});

describe("one market for another, without \"instead\"", () => {
  it("the model's whole list counts", () => {
    for (const t of ["đổi thành PUMP luôn nha", "doi thanh PUMP di", "chuyển qua PUMP đi", "make it PUMP", "use PUMP", "try it on PUMP", "now for PUMP please"]) { const d = make(t, { markets: ["PUMP"] }, card(["NEAR"])); expect(d.universe, t).toEqual({ kind: "list", symbols: ["PUMP"] }); expect(asked(d), t).toBe(""); }
    for (const t of ["also PUMP", "add PUMP", "thêm PUMP", "PUMP too", "cả PUMP nữa"]) expect(make(t, { markets: ["PUMP"] }, card(["NEAR"])).universe, t).toEqual({ kind: "list", symbols: ["NEAR", "PUMP"] });
    expect(make("SOL and PUMP", { markets: ["SOL", "PUMP"] }, card(["SOL"])).universe).toEqual({ kind: "list", symbols: ["SOL", "PUMP"] });
  });
  it("a list with the old ones in it adds, and the next word closes the question", () => { const d = make("put PUMP in its place", { markets: ["BTC", "SOL", "PUMP"] }, card(["BTC", "SOL"])); expect(d.universe).toEqual({ kind: "list", symbols: ["BTC", "SOL", "PUMP"] }); expect(asked(d)).toBe("");
    const x = make("actually just gold", { markets: ["GOLD"] }, make("make it SOL", {}, card(["BTC"]))); expect(x.universe).toEqual({ kind: "list", symbols: ["GOLD"] }); expect(asked(x)).toBe(""); });
  it("without its list the user is asked", () => { const d = make("make it SOL", {}, card(["BTC"])); expect(asked(d)).toMatch(/SOL in place of BTC, or both/); const q = d.questions.at(-1)!; expect(apply(d, q.options[0]!.edits[0]!).universe).toEqual({ kind: "list", symbols: ["SOL"] }); expect(apply(d, q.options[1]!.edits[0]!).universe).toEqual({ kind: "list", symbols: ["BTC", "SOL"] }); });
});

it("trades a day, with the day before the number", () => {
  for (const t of ["mỗi ngày tối đa 3 lệnh", "moi ngay toi da 3 lenh", "mỗi ngày chỉ 3 lệnh thôi", "each day at most 3 trades", "tối đa 3 lệnh mỗi ngày"]) for (const args of [{ maxEntriesPerDay: 3 }, {}]) { const d = make(t, args, card()); expect(d.limits.maxEntriesPerDay, t).toBe(3); expect(d.limits.maxPositions, t).toBe(1); expect(asked(d), t).toBe(""); }
  for (const t of ["tối đa 3 lệnh cùng lúc", "at most 3 positions"]) { const d = make(t, { maxPositions: 3 }, card()); expect(d.limits.maxPositions, t).toBe(3); expect(d.limits.maxEntriesPerDay, t).toBeUndefined(); }
});

describe("an hour before an hour with minutes", () => {
  it.each<[string, number, number, string]>([["only 10 to 11:30 New York time", 10, 11.5, "10:00 to 11:30 New York"], ["only from 10 to 11:30 New York time", 10, 11.5, "10:00 to 11:30 New York"], ["between 10 and 11:30 New York time", 10, 11.5, "10:00 to 11:30 New York"], ["trade only 1 to 3:30 New York time", 13, 15.5, "13:00 to 15:30 New York"]])("%s", (w, from, to, reads) => {
    const d = make(w, { conditions: [hours(from, to, w)] }, US()), q = asked(d); if (q) expect(q).toMatch(/1 to 3:30/); else expect(lines(d)).toContain(reads);
    const whole = make(`Buy TSLA 15m when RSI below 30, ${w}, stop 1%`, { markets: ["TSLA"], direction: "long", timeframe: "15m", stopPct: 1, conditions: [RSI, c("session", { fromHour: from, toHour: to, zone: "new_york" }, w)] }); expect(whole.exit.stop).toEqual({ pct: 1 }); if (!asked(whole)) expect(lines(whole)).toContain(reads);
  });
});

it("two small hours in New York: at night, or in the US session?", () => {
  const w = "only 1 to 3:30 New York time", d = make(w, { conditions: [hours(1, 3.5, w)] }, US()), q = d.questions.at(-1)!; expect(q.text).toMatch(/Is that 13:00 to 15:30, or 01:00 to 03:30 at night/);
  expect(lines(q.options[0]!.edits.reduce((x, e) => apply(x, e), d))).toContain("13:00 to 15:30 New York"); expect(lines(q.options[1]!.edits.reduce((x, e) => apply(x, e), d))).toContain("01:00 to 03:30 New York");
  const out = make("close at 3:45 New York time", { exitWhen: [c("session", { toHour: 3.75, zone: "new_york" }, "close at 3:45 New York time")] }, US()); expect(asked(out)).toMatch(/Is that 15:45, or 03:45 at night/);
  for (const [t, a, b] of [["only 1am to 3:30am New York time", 1, 3.5], ["only 1pm to 3:30pm New York time", 13, 15.5], ["at night from 1 to 3 New York time", 1, 3], ["from 4 to 8 New York time", 4, 8]] as const) expect(asked(make(t, { conditions: [hours(a, b, t)] }, US())), t).not.toMatch(/Is that/);
});

it("an RSI level that would become a turn is asked", () => {
  for (const t of ["RSI tren 50", "RSI above 50"]) expect(asked(make(t, { conditions: [c("rsi_level", { low: 50 }, t)] }, card(["BTC"], " and price above EMA 200", [EMA]))), t).toMatch(/Keep it/);
  expect(asked(make("Buy BTC 15m when RSI crosses back above 30, stop 3%", { markets: ["BTC"], direction: "long", timeframe: "15m", stopPct: 3, conditions: [c("rsi_level", { low: 30 }, "RSI crosses back above 30")] }))).toBe("");
});

describe("an older question does not send a new change back", () => {
  it("only what this message lost", async () => {
    const labState = emptyLab(), events: unknown[] = [], call = (now: string, name: string, args: object) => runLabTool({ messages: [{ role: "user", content: now }], labState }, name, args as Record<string, unknown>, ((e: unknown) => events.push(e)) as never, { now, clean: (s) => s, first: false }), again = (now: string, args: object) => runLabTool({ messages: [{ role: "user", content: now }], labState }, "change_custom_strategy", args as Record<string, unknown>, ((e: unknown) => events.push(e)) as never, { now, clean: (s) => s, first: true });
    await call("Buy BTC 1h when RSI below 30, 7, stop 3%", "draft_custom_strategy", { markets: ["BTC"], direction: "long", timeframe: "1h", stopPct: 3, conditions: [RSI] });
    expect(labState.cards.at(-1)!.draft.questions.map((q) => q.id)).toContain("number:7");
    const x = await again("on Mondays only", { conditions: [c("session", { days: ["mon"] }, "on Mondays only")] }); expect(x.out).not.toMatch(/retry/); expect(lines(labState.cards.at(-1)!.draft)).toMatch(/Mon/); expect(asked(labState.cards.at(-1)!.draft)).toMatch(/"7"/);
  });
});

describe("a second rule of the same kind", () => {
  const ema = (n: number, words: string) => c("price_vs_ma", { side: "above", ma: "ema", period: n }, words), one = () => make("Long ETH 15m above the 20 EMA, stop 3%", { markets: ["ETH"], direction: "long", timeframe: "15m", stopPct: 3, conditions: [ema(20, "above the 20 EMA")] });
  it("another average is another rule", () => { for (const t of ["also above the 200 EMA", "above the 200 EMA too", "thêm điều kiện giá trên EMA 200 nữa", "add: price above the 200 EMA"]) { const d = make(t, { conditions: [ema(200, t)] }, one()); expect(lines(d), t).toMatch(/above EMA 20\b(?!0)/); expect(lines(d), t).toMatch(/above EMA 200/); expect(asked(d), t).toBe(""); } });
  it("a changed one is not", () => { for (const t of ["change it to the 200 EMA", "use the 200 EMA instead", "đổi thành EMA 200", "actually the 200 EMA", "no, the 200 EMA", "nhầm, EMA 200"]) { const d = make(t, { conditions: [ema(200, t)] }, one()); expect(lines(d), t).not.toMatch(/above EMA 20\b(?!0)/); expect(lines(d), t).toMatch(/above EMA 200/); }
    const d = make("RSI below 25", { conditions: [c("rsi_level", { low: 25 }, "RSI below 25")] }, card()); expect(lines(d)).toMatch(/RSI 14 is below 25/); expect(lines(d)).not.toMatch(/below 30/); });
  it("other parts of the message do not decide it", () => {
    for (const [t, words, more] of [["also above the 200 EMA, no take profit", "also above the 200 EMA", {}], ["also above the 200 EMA and make it 3x", "above the 200 EMA", { leverage: 3 }], ["add the 200 EMA but not on weekends", "add the 200 EMA", {}]] as const) { const d = make(t, { ...more, conditions: [ema(200, words)] }, one()); expect(lines(d), t).toMatch(/above EMA 20\b(?!0)[^]*above EMA 200/); expect(d.questions.map((q) => q.id), t).not.toContain("both:price_vs_ma"); }
    const d = make("go to the 50 EMA and add volume 2x", { conditions: [c("price_vs_ma", { side: "above", ma: "ema", period: 50 }, "go to the 50 EMA", { replaces: 1 }), c("volume_spike", { ratio: 2 }, "volume 2x")] }, one()); expect(lines(d)).not.toMatch(/EMA 20\b(?!0)/); expect(lines(d)).toMatch(/EMA 50/); expect(lines(d)).toMatch(/Volume/);
  });
  it("asked when the words say both", () => { for (const [t, more] of [["also use the 200 EMA", {}], ["thêm EMA 200 nữa thôi", {}], ["also above the 200 EMA", { replaces: 1 }]] as const) { const d = make(t, { conditions: [c("price_vs_ma", { side: "above", ma: "ema", period: 200 }, t, more)] }, one()); expect(lines(d), t).toMatch(/above EMA 20\b(?!0)[^]*above EMA 200/); expect(asked(d), t).toMatch(/Keep both/); } });
  it("asked when the words do not say", () => { for (const t of ["EMA 200", "price above the 200 EMA"]) { const d = make(t, { conditions: [ema(200, t)] }, one()); expect(asked(d), t).toMatch(/already had this rule: .*EMA 20\. Keep both/);
    const q = d.questions.at(-1)!, tap = (id: string) => lines(q.options.find((o) => o.id === id)!.edits.reduce((x, e) => apply(x, e), d)); expect(tap("both")).toMatch(/EMA 20\b(?!0)[^]*EMA 200/); expect(tap("new")).not.toMatch(/EMA 20\b(?!0)/); expect(tap("old")).not.toMatch(/EMA 200/); } });
  it("a sixth rule is named, not dropped", () => { const five = make("Long ETH 15m above the 20 EMA and above the 50 EMA and above the 100 EMA and above the 150 EMA and above the 200 EMA, stop 3%", { markets: ["ETH"], direction: "long", timeframe: "15m", stopPct: 3, conditions: [20, 50, 100, 150, 200].map((n) => ema(n, `above the ${n} EMA`)) });
    expect(asked(make("also above the 250 EMA", { conditions: [ema(250, "also above the 250 EMA")] }, five))).toMatch(/250 EMA/); });
  it("candles of one rule are not the candles of the card", () => { for (const t of ["and the 4h RSI below 40 too", "and RSI on 4h candles below 40 too"]) { const d = make(t, { conditions: [c("rsi_level", { low: 40 }, t, { timeframe: "4h" })] }, card()); expect(lines(d), t).toMatch(/Candles: 15m/); expect(lines(d), t).toMatch(/RSI 14 is below 30/); expect(lines(d), t).toMatch(/RSI 14 is below 40 on 4h bars/); expect(asked(d), t).toBe(""); } });
});

describe("percent of the price and of the margin in one sentence", () => {
  it.each<[string, object, RegExp, RegExp]>([
    ["stop 2% of price, take profit 50% ROE", { stopPct: 2, takeProfitPct: 50, percentOf: "margin" }, /Stop loss: 2 % of price/, /Take profit: 10 % of price/], ["stop 2% of price, take profit 50% ROE", { stopPct: 2, takeProfitPct: 50, unsupported: ["take profit 50% ROE"] }, /Stop loss: 2 % of price/, /Take profit: 10 % of price/],
    ["stop 20% of margin and target 10% of price", { stopPct: 20, takeProfitPct: 10, percentOf: "margin" }, /Stop loss: 4 % of price/, /Take profit: 10 % of price/], ["stop 20% of margin and target 10% of price", { takeProfitPct: 10, unsupported: ["stop 20% of margin"] }, /Stop loss: 4 % of price/, /Take profit: 10 % of price/],
    ["stop 10% of margin, target 20% of margin", { stopPct: 10, takeProfitPct: 20, percentOf: "margin" }, /Stop loss: 2 % of price \(10 % of margin/, /Take profit: 4 % of price \(20 % of margin/],
  ])("%s", (words, args, stop, target) => { const d = make(`Buy BTC 15m when RSI below 30 at 5x, ${words}`, { markets: ["BTC"], direction: "long", timeframe: "15m", leverage: 5, conditions: [RSI], ...args }); expect(lines(d)).toMatch(stop); expect(lines(d)).toMatch(target); expect(asked(d)).toBe(""); });
});

describe("a card said in Vietnam time stays in it", () => {
  const words = "thứ hai từ 3h đến 6h sáng giờ Việt Nam", vn = () => card(["BTC"], `, ${words}`, [c("session", { fromHour: 3, toHour: 6, days: ["mon"] }, words)]);
  it("the card", () => expect(lines(vn())).toContain("Sun, 20:00 to 23:00 UTC"));
  it.each<[string, object, string]>([
    ["đổi thành 4h đến 7h sáng", { fromHour: 4, toHour: 7 }, "Sun, 21:00 to 24:00 UTC"], ["đổi thành 4h đến 7h sáng giờ Việt Nam", { fromHour: 4, toHour: 7 }, "Sun, 21:00 to 24:00 UTC"], ["đổi sang thứ ba", { days: ["tue"], fromHour: 20, toHour: 23 }, "Mon, 20:00 to 23:00 UTC"],
    ["đổi thành 8h đến 11h sáng", { fromHour: 8, toHour: 11 }, "Mon, 01:00 to 04:00 UTC"], ["thêm thứ năm nữa", { days: ["mon", "thu"] }, "Sun, Wed, 20:00 to 23:00 UTC"], ["đến 7h sáng", { toHour: 7 }, "Sun, 20:00 to 24:00 UTC"], ["8:00 to 11:00 UTC", { fromHour: 8, toHour: 11, zone: "utc" }, "Mon, 08:00 to 11:00 UTC"],
  ])("%s", (text, params, reads) => { const d = make(text, { conditions: [c("session", params, text, { replaces: 2 })] }, vn()); expect(lines(d)).toContain(reads); expect(asked(d)).toBe(""); });
  it("also when the clock was tapped", () => {
    const w = "on Mondays from 3:00 to 6:00", open = card(["BTC"], `, ${w}`, [c("session", { fromHour: 3, toHour: 6, days: ["mon"] }, w)]), q = open.questions.find((x) => /Which clock/.test(x.text))!;
    const tapped = q.options.find((o) => o.id === "vietnam")!.edits.reduce((d, e) => apply(d, e), open); expect(lines(tapped)).toContain("Sun, 20:00 to 23:00 UTC");
    const d = make("đổi sang thứ ba", { conditions: [c("session", { days: ["tue"] }, "đổi sang thứ ba", { replaces: 2 })] }, tapped); expect(lines(d)).toContain("Mon, 20:00 to 23:00 UTC");
  });
  it("also after a second change", () => { const d = make("thứ tư thôi", { conditions: [c("session", { days: ["wed"] }, "thứ tư thôi", { replaces: 2 })] }, make("đổi sang thứ ba", { conditions: [c("session", { days: ["tue"] }, "đổi sang thứ ba", { replaces: 2 })] }, vn())); expect(lines(d)).toContain("Tue, 20:00 to 23:00 UTC"); });
});
it("days taken out and days left in one sentence", () => { const had = card(["BTC"], ", only on Mondays", [c("session", { days: ["mon"] }, "on Mondays")]), d = make("bỏ thứ hai, chỉ thứ sáu", { conditions: [c("session", { days: ["fri"] }, "bỏ thứ hai, chỉ thứ sáu", { replaces: 2 })] }, had); expect(lines(d)).toMatch(/: Fri/); expect(lines(d)).not.toMatch(/Mon/); });
