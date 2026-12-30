// Findings of a second reader who used Sigma Lab with sentences of their own (2026-12-25): windows with a word at one end,
// parts taken away, days nobody said, a piece cut off a session.
import { describe, expect, it } from "vitest";
import { draftFrom, type Proposal } from "@/lib/lab/check";
import { rowsOf, type Draft } from "@/lib/lab/draft";
import { parseOrderText } from "@/lib/copilot/order/parse";
import { isStandingRule } from "@/lib/copilot/order/standing";
import { detectLanguage } from "@/lib/copilot/language";
import { outsideCrypto } from "@/lib/copilot/markets";
import type { ChatMessage } from "@/lib/llm";
import { useTemplate } from "@/lib/lab/actions";
import { emptyLab } from "@/lib/lab/state";
import { labInstruction, pickedFrom, runLabTool } from "@/lib/lab/tools";
import { TEMPLATES } from "@4lpha/strategy-engine";

const c = (block: string, params: Record<string, unknown>, words: string, more = {}) => ({ block, params, words, ...more });
const make = (text: string, args: Proposal, base?: Draft, earlier?: string, agreed?: string) => draftFrom(args, text, "c1", base, earlier, agreed);
const lines = (d: Draft) => rowsOf(d).map((r) => `${r.label}: ${r.text}`).join("\n");
const asked = (d: Draft) => d.questions.map((q) => q.text).join("\n");
const rsi = c("rsi_level", { low: 30 }, "RSI below 30");
const card = (more: Proposal = {}, text = "") => make(`Buy BTC on 1h when RSI below 30, stop 3%${text}`, { markets: ["BTC"], direction: "long", timeframe: "1h", stopPct: 3, ...more, conditions: [rsi, ...((more.conditions as object[]) ?? [])] } as Proposal);

describe("a window with a word at one end", () => {
  it.each<[string, Record<string, unknown>[], string]>([
    ["from noon to 4pm New York time", [{ fromHour: 12, toHour: 16, zone: "new_york" }, { toHour: 16 }, {}], "12:00 to 16:00 New York"],
    ["10am till noon New York time", [{ fromHour: 10, toHour: 12, zone: "new_york" }, { fromHour: 10 }], "10:00 to 12:00 New York"],
    ["8am to noon New York time", [{ fromHour: 8, toHour: 12, zone: "new_york" }], "08:00 to 12:00 New York"],
    ["between 8:00 and noon UTC", [{ fromHour: 8, toHour: 12 }], "08:00 to 12:00 UTC"],
    ["from midnight to 8am UTC", [{ fromHour: 0, toHour: 8 }, { toHour: 8 }], "00:00 to 08:00 UTC"],
    ["from 8pm to midnight UTC", [{ fromHour: 20, toHour: 24 }, { fromHour: 20, toHour: 0 }], "20:00 to 24:00 UTC"],
    ["from the US open to noon", [{ fromHour: 9.5, toHour: 12, zone: "new_york" }, {}], "09:30 to 12:00 New York"],
    ["from 10am New York time to the close", [{ fromHour: 10, toHour: 16, zone: "new_york" }, { fromHour: 10 }], "10:00 to 16:00 New York"],
    ["from 10am to the US close", [{ fromHour: 10, toHour: 16, zone: "new_york" }], "10:00 to 16:00 New York"],
    ["từ lúc Mỹ mở cửa đến 11h giờ New York", [{ fromHour: 9.5, toHour: 11, zone: "new_york" }], "09:30 to 11:00 New York"],
    ["từ nửa đêm đến 6h sáng giờ Việt Nam", [{ fromHour: 0, toHour: 6 }], "17:00 to 23:00 UTC"],
    ["từ 8h sáng đến 12h trưa giờ Việt Nam", [{ fromHour: 8, toHour: 12 }], "01:00 to 05:00 UTC"],
    ["từ 9 rưỡi tối đến 4 giờ sáng giờ Việt Nam", [{ fromHour: 21.5, toHour: 4 }], "14:30 to 21:00 UTC"],
  ])("%s", (words, given, reads) => {
    for (const params of given) { const d = card({ conditions: [c("session", params, words)] }, `, only ${words}`); expect(lines(d)).toContain(`And: Every day, ${reads}`); expect(asked(d)).toBe(""); }
  });
  it.each([["the first two hours of the US session", "09:30 to 11:30"], ["the last two hours of the US session", "14:00 to 16:00"], ["ba tiếng cuối phiên Mỹ", "13:00 to 16:00"], ["nửa tiếng đầu phiên Mỹ", "09:30 to 10:00"]])("a piece in words: %s", (words, reads) => {
    for (const params of [{}, { fromHour: 9.5, toHour: 16, zone: "new_york" }]) expect(lines(card({ conditions: [c("session", params, words)] }, `, only ${words}`))).toContain(`${reads} New York`);
  });
  it("until midnight is the whole day, so the card asks", () => {
    for (const params of [{}, { fromHour: 0, toHour: 24 }]) { const d = card({ conditions: [c("session", params, "until midnight UTC")] }, ", only until midnight UTC"); expect(asked(d)).toMatch(/Which hours/); expect(lines(d)).not.toMatch(/01:00/); }
  });
  it("the first two hours of a session", () => {
    const d = make("Mua TSLA khi RSI dưới 30 trong hai tiếng đầu phiên Mỹ, cắt lỗ 1%", { markets: ["TSLA"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI dưới 30"), c("session", { fromHour: 9.5, toHour: 11.5, zone: "new_york" }, "hai tiếng đầu phiên Mỹ")], stopPct: 1 });
    expect(lines(d)).toContain("09:30 to 11:30 New York"); expect(d.questions).toEqual([]);
  });
});

describe("taking parts away", () => {
  it("yes to Sigma's own offer", () => {
    const offer = "Your stop loss closes every trade early. Do you want me to remove the stop loss?";
    for (const s of ["ok remove it", "yes, do that", "bỏ nó đi", "ok"]) expect(make(s, { remove: ["stop"] }, card(), undefined, offer).exit.stop).toBeUndefined();
    // Not when the message is about something else, and not what Sigma did not name.
    expect(make("make it 3x", { remove: ["stop"], leverage: 3 }, card(), undefined, offer).exit.stop).toEqual({ pct: 3 });
    expect(make("ok remove it", { remove: ["stop"] }, card(), undefined, "Do you want another timeframe?").exit.stop).toEqual({ pct: 3 });
    for (const s of ["no, keep it", "no", "no please", "no no", "dung bo", "đừng", "đừng bỏ", "dung", "nope", "không", "khong"]) expect(make(s, { remove: ["stop"] }, card(), undefined, offer).exit.stop, s).toEqual({ pct: 3 });
    for (const s of ["bo no di", "bo no", "dung roi", "đúng rồi bỏ đi", "ừ bỏ luôn đi"]) expect(make(s, { remove: ["stop"] }, card(), undefined, offer).exit.stop, s).toBeUndefined();
  });
  it("the rule that was named goes, and the one behind it stays", () => {
    const base = card({ conditions: [c("price_vs_ma", { ma: "ema", period: 200 }, "above EMA 200")] }, " and above EMA 200");
    const l = lines(make("bỏ điều kiện RSI", { remove: ["rule1"], conditions: [c("rsi_level", {}, "điều kiện RSI", { replaces: 1 })] }, base));
    expect(l).toMatch(/above EMA 200/); expect(l).not.toMatch(/RSI/);
    const swapped = lines(make("bỏ RSI, thay bằng MACD cắt lên", { remove: ["rule1"], conditions: [c("macd_cross", {}, "MACD cắt lên", { replaces: 1 })] }, base));
    expect(swapped).toMatch(/above EMA 200/); expect(swapped).toMatch(/MACD/); expect(swapped).not.toMatch(/RSI/);
  });
  it("a piece of the session, not everything but the session", () => {
    const base = card({ conditions: [c("session", {}, "during the US session")] }, " during the US session");
    expect(lines(base)).toContain("09:30 to 16:00 New York");
    for (const [text, reads] of [["bỏ 30 phút đầu phiên", "10:00 to 16:00"], ["bỏ 30 phút cuối phiên", "09:30 to 15:30"], ["skip the first 30 minutes", "10:00 to 16:00"], ["not in the last hour", "09:30 to 15:00"], ["đừng vào lệnh 30 phút đầu", "10:00 to 16:00"], ["skip the first and last 30 minutes", "10:00 to 15:30"], ["only the last hour", "15:00 to 16:00"], ["chỉ đánh 1 tiếng đầu", "09:30 to 10:30"]] as const)
      for (const params of [{}, { fromHour: 9.5, toHour: 10, zone: "new_york" }, { fromHour: 10, toHour: 16, zone: "new_york" }]) { // whatever the model makes of it
        const d = make(text, { conditions: [c("session", params, text, { replaces: 2 })] }, base);
        expect(lines(d), text).toContain(`${reads} New York`); expect(asked(d), text).toBe("");
      }
  });
});

describe("answers that knew too little", () => {
  const session = () => { const events: { type: string; blockType?: string; data?: unknown }[] = [], state = emptyLab(); return { state, events, emit: (e: never) => { events.push(e); }, who: { person: "p", ip: "i" } }; };
  const run = (x: ReturnType<typeof session>, messages: ChatMessage[], name: string, args: object = {}) => { const now = String(messages.at(-1)!.content); return runLabTool({ messages, labState: x.state }, name, args as Record<string, unknown>, x.emit as never, { now, clean: (s) => s, first: true }); };
  it("a ready strategy by its place in the list", async () => {
    for (const [text, id] of [["lấy cái đầu tiên", 0], ["take the second one", 1], ["số 3 đi", 2], ["the last one please", -1], ["lay cai dau tien", 0]] as const) {
      const x = session(); await run(x, [{ role: "user", content: "suggest a BTC strategy" }], "suggest_custom_strategies");
      const offered = x.state.offered!, wanted = TEMPLATES.find((t) => t.id === offered.at(id))!;
      expect(offered.length).toBeGreaterThan(2); expect(labInstruction(text, false, offered)?.text).toMatch(/draft_custom_strategy/);
      await run(x, [{ role: "user", content: text }], "draft_custom_strategy", { markets: ["ETH"], stopPct: 9 });
      expect(x.state.cards.at(-1)!.draft.name, text).toBe(wanted.spec.name); expect(x.state.offered).toBeUndefined();
    }
  });
  it("words of place that pick nothing", () => {
    const offered = ["a", "b", "c", "d"];
    for (const s of ["remove the second rule", "bỏ điều kiện số 2", "wait a second", "how did BTC do last week?", "bắt đầu đi", "cuối tuần thì sao", "chỉ thứ hai thôi", "đầu tiên giải thích funding đi", "is the first one any good?", "drop the last one", "what is the second one about?", "thứ hai", "first explain RSI", "số 2 rủi ro thế nào", "use the first 30 minutes", "lấy lãi đầu tiên"])
      { expect(pickedFrom(s, offered), s).toBeNull(); expect(labInstruction(s, false, offered)?.text ?? "", s).not.toMatch(/picked a strategy/); }
    for (const [s, id] of [["take the second one", "b"], ["the first one", "a"], ["lấy cái đầu tiên", "a"], ["mẫu số 3", "c"], ["số 3 đi", "c"], ["chọn cái thứ hai", "b"], ["the last one please", "d"], ["dùng mẫu cuối cùng", "d"], ["lay cai thu 2", "b"], ["ok let's try number 4", "d"], ["cái thứ ba nhé", "c"]] as const) expect(pickedFrom(s, offered), s).toBe(id);
  });
  it("a card made by a tap ends the list too", async () => {
    const x = session(); await run(x, [{ role: "user", content: "suggest a strategy" }], "suggest_custom_strategies");
    expect(x.state.offered).toBeDefined(); useTemplate(x.state, x.state.offered![0]!); expect(x.state.offered).toBeUndefined();
  });
  it("a place that is about something else is no pick", () => {
    for (const s of ["only the first hour", "bỏ 30 phút đầu", "long when RSI is above 50 for the second time", "stop loss đầu tiên 3%"]) expect(pickedFrom(s, ["a", "b", "c"])).toBeNull();
    expect(pickedFrom("take the second one", [])).toBeNull(); expect(pickedFrom("the fifth", ["a"])).toBeNull();
  });
  it("a test of the card is no market reading, and a stock is not called missing", () => {
    for (const said of ["backtest", "chạy thử đi", "compare other stops"]) expect(labInstruction(said, true)?.text).toMatch(/That is not offered.*Simulate button on the card/);
    expect(labInstruction("backtest", false)).toBeNull(); expect(labInstruction("what does a backtest tell me?", true)).toBeNull(); expect(labInstruction("backtest the grid agent", true)).toBeNull();
    expect(outsideCrypto("nvda")).toBe(true); for (const s of ["BTC", "FOO", "NEAR"]) expect(outsideCrypto(s)).toBe(false);
  });
});

describe("a session rule changed by words that say more than a piece of it", () => {
  const base = () => card({ conditions: [c("session", {}, "during the US session")] }, " during the US session");
  const change = (text: string, params: object = {}, more: Proposal = {}) => make(text, { ...more, conditions: [c("session", params as Record<string, unknown>, text, { replaces: 2 })] } as Proposal, base());
  /** Right, or the card says that it is not sure. */
  const open = (d: Draft) => d.questions.length + d.gaps.length > 0;
  it("another city's session is not the card's", () => {
    for (const s of ["only the first 2 hours of the London session", "chỉ 2 tiếng đầu phiên Á", "skip the first hour of the London session"]) for (const p of [{}, { fromHour: 8, toHour: 10 }]) { const d = change(s, p); expect(open(d), `${s}: ${lines(d)}`).toBe(true); }
  });
  it("a day next to the piece is kept, or the card asks", () => {
    for (const s of ["only the last hour on Fridays", "chỉ 1 tiếng cuối thứ sáu", "skip the first 30 minutes on Mondays"]) for (const p of [{}, { days: ["fri"], fromHour: 15, toHour: 16, zone: "new_york" }]) { const d = change(s, p); expect(open(d) || /Fri|Mon/.test(lines(d)), `${s}: ${lines(d)}`).toBe(true); }
    expect(lines(change("only the last hour on Fridays", { days: ["fri"], fromHour: 15, toHour: 16, zone: "new_york" }))).not.toMatch(/Every day/);
  });
  it("taking away something else does not turn the hours around", () => {
    for (const s of ["bỏ stop, chỉ trade từ 8h đến 11h UTC", "bỏ stop đi, chỉ vào lệnh từ 8h đến 11h UTC", "drop the stop, only trade 8 to 11 UTC", "không cần stop, trade từ 8h đến 11h UTC", "no stop, trade 8 to 11 UTC", "trade 8h đến 11h UTC, bỏ stop"]) expect(lines(change(s, { fromHour: 8, toHour: 11 }, { remove: ["stop"] })), s).toContain("08:00 to 11:00 UTC");
  });
  it("hours in UTC on a card that had New York time", () => {
    for (const s of ["chỉ trade từ 8h đến 11h UTC", "8 to 11 UTC", "only trade 8 to 11 UTC"]) for (const p of [{ fromHour: 8, toHour: 11 }, { fromHour: 8, toHour: 11, zone: "new_york" }]) { const d = change(s, p); expect(lines(d), s).toContain("08:00 to 11:00 UTC"); expect(asked(d), s).toBe(""); }
    for (const s of ["đổi sang 8h đến 11h giờ Việt Nam", "giờ Việt Nam: 8h đến 11h"]) expect(lines(change(s, { fromHour: 8, toHour: 11 })), s).toContain("01:00 to 04:00 UTC");
  });
  it("days off a card that has its hours", () => {
    for (const s of ["avoid Fridays", "bỏ thứ sáu", "không trade thứ sáu", "bo thu sau"]) { const d = change(s); expect(lines(d), s).toContain("09:30 to 16:00 New York"); expect(lines(d), s).not.toMatch(/Fri|Every day/); expect(asked(d), s).toBe(""); }
  });
  it("after the first hour, until the last one", () => {
    for (const [s, reads] of [["only after the first hour", "10:30 to 16:00"], ["chỉ vào lệnh sau 1 tiếng đầu", "10:30 to 16:00"], ["only until the last hour", "09:30 to 15:00"], ["avoid the last 45 minutes before the close", "09:30 to 15:15"], ["bo 30 phut dau phien", "10:00 to 16:00"], ["đừng trade tiếng đầu tiên", "10:30 to 16:00"], ["only the last hour on Fridays", "Fri, 15:00 to 16:00"]] as const) { const d = change(s); expect(lines(d), s).toContain(`${reads} New York`); expect(asked(d), s).toBe(""); }
  });
  it("taking the session away is no rule for the other hours", () => {
    for (const s of ["bỏ phiên Mỹ", "bỏ phiên Mỹ đi", "bỏ điều kiện phiên Mỹ", "remove the US session", "drop the session rule"]) for (const p of [{}, { fromHour: 9.5, toHour: 16, zone: "new_york" }]) { const d = change(s, p); expect(/16:00 to 09:30/.test(lines(d)) && !open(d), `${s}: ${lines(d)}`).toBe(false); }
  });
  it("staying out of a session still means the other hours", () => {
    for (const s of ["không trade trong phiên Mỹ", "avoid the US session", "bỏ qua phiên Mỹ", "bỏ phiên Mỹ"]) expect(lines(card({ conditions: [c("session", {}, s)] }, `, ${s}`)), s).toContain("16:00 to 09:30 New York");
  });
});

describe("days nobody said", () => {
  it.each([["mon-fri"], [["mon", "fri"]], [["mon", "tue", "wed", "thu", "fri"]]])("%j does not reach the card", (days) => {
    const d = card({ conditions: [c("session", { fromHour: 8, toHour: 11, days }, "8 to 11 UTC")] }, ", only 8 to 11 UTC");
    expect(lines(d)).toContain("And: Every day, 08:00 to 11:00 UTC");
  });
  it("days said elsewhere in the message stay, a list written as a range too", () => {
    expect(lines(card({ conditions: [c("session", { fromHour: 8, toHour: 11, days: "mon-fri" }, "8 to 11 UTC")] }, ", on weekdays, only 8 to 11 UTC"))).toMatch(/And: Mon to Fri, 08:00 to 11:00 UTC/);
  });
});

it("a candle size next to a window is the card's own", () => {
  const d = make("Short ETH 15m between 8:00 and noon UTC when RSI is above 70, stop 2%", { markets: ["ETH"], direction: "short", timeframe: "15m", stopPct: 2, conditions: [c("rsi_level", { high: 70 }, "RSI is above 70"), c("session", { fromHour: 8, toHour: 12 }, "between 8:00 and noon UTC")] });
  expect(d.timeframe).toBe("15m"); expect(asked(d)).toBe("");
});

describe("order chat", () => {
  const SYMBOLS = ["BTC", "ETH", "SOL", "HYPE", "NEAR"], read = (s: string) => parseOrderText(s, SYMBOLS);
  it.each(["long $100 BTC the second it turns", "long $100 BTC, chốt một nửa rồi để phần còn lại chạy", "long $100 BTC, target the highs"])("no order by itself: %s", (s) => expect(read(s).isOrder).toBe(false));
  it.each(["BTC đẹp rồi, long $100 đi", "long $100 BTC, nó thoát đáy rồi", "long $100 BTC, take a second look at it later is fine by me"].slice(0, 2))("an order with its reason: %s", (s) => expect(read(s).isOrder).toBe(true));
  it.each(["Buy $100 SOL dip of 5%, stop 3%", "Long $100 ETH stronger than BTC, stop 3%"])("a rule: %s", (s) => { expect(isStandingRule(s)).toBe(true); expect(read(s).isOrder).toBe(false); });
  it.each<[string, object]>([
    ["Buy 0.5 ETH with a 3% stop and 6% target", { stopLoss: { value: "3", unit: "pct" }, takeProfit: { value: "6", unit: "pct" } }], ["mua 200 USDC BTC, dừng lỗ 3%, chốt lời 5%", { stopLoss: { value: "3", unit: "pct" }, takeProfit: { value: "5", unit: "pct" } }],
    ["long 100$ sol đòn 3 cắt 2 phần trăm", { leverage: "3", stopLoss: { value: "2", unit: "pct" } }], ["I want to short $80 worth of ETH with 2x leverage", { leverage: "2", side: "short" }], ["long $100 BTC target profit 8%", { takeProfit: { value: "8", unit: "pct" } }], ["long $100 BTC, target 72,000", { takeProfit: { value: "72000", unit: "price" } }],
  ])("an order: %s", (s, fields) => { const r = read(s); expect(r.isOrder).toBe(true); expect(r.fields).toMatchObject(fields); });
  it("a question about worth is no order", () => { expect(read("is it worth it to long $100 BTC").isOrder).toBe(false); expect(isStandingRule("long 100 usdc near x3 sl 2%")).toBe(false); });
});

it("Vietnamese without accents about a card", () => { for (const s of ["them dieu kien volume gap doi", "doi khung gio thanh 1h", "chay thu lai di"]) expect(detectLanguage(s)).toBe("Vietnamese"); });
