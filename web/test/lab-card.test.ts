import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TEMPLATES, type Activity, type Spec } from "@4lpha/strategy-engine";
import { getSessionForTest, userTurn, type Session } from "@/lib/copilot/engine";
import { resetLimitsForTest } from "@/lib/copilot/http";
import { draftFrom } from "@/lib/lab/check";
import { answer, apply, checked, closeGap, locked, nextQuestion, rowsOf, type Draft } from "@/lib/lab/draft";
import { cardData, cardOf, emptyLab, lastCard, put, restoreLab, type LabCardData } from "@/lib/lab/state";
import { activity, HOURLY, readTap, tapCard, useTemplate } from "@/lib/lab/actions";
import { LAB_START } from "@/lib/lab/prompts";
import { read, rulesOnTurn, turnAnswer } from "@/lib/lab/text";
import { earlierText, ideas, isLabStart } from "@/lib/lab/tools";
import { POST } from "@/app/api/lab/route";
import { mockClient, type ChatMessage, type LlmClient } from "@/lib/llm";
import { plane } from "@/lib/plane";
import type { CopilotEvent } from "@/lib/types";

const c = (block: string, params: Record<string, unknown>, words: string) => ({ block, params, words });
const make = (text: string, args: Record<string, unknown>, base?: Draft, earlier?: string) => draftFrom(args, text, base?.id ?? "c1", base, earlier);
const plain = () => make("Buy BTC when RSI is below 30 on 4h, stop 3%, take profit 6%", { conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")] });
const row = (d: Draft, path: string) => rowsOf(d).find((r) => r.path === path);

const LATELY: Activity = { from: Date.UTC(2026, 10, 24), to: Date.UTC(2026, 11, 24), entries: 25 };
/** The service, without prices: every card opened 25 positions lately, and what was asked is kept. */
function service(options: { cached?: boolean; fail?: { status: number; code: string } } = {}) {
  const asked: { path: string; body: { spec?: Spec } }[] = [];
  vi.stubGlobal("fetch", vi.fn(async (url: URL | string, init?: RequestInit) => {
    asked.push({ path: new URL(String(url)).pathname, body: JSON.parse(String(init?.body ?? "{}")) });
    if (options.fail) return Response.json({ data: null, error: { code: options.fail.code, message: "internal words" } }, { status: options.fail.status });
    return Response.json({ data: LATELY, meta: { cached: options.cached === true } });
  }));
  return asked;
}
beforeEach(() => { vi.stubEnv("LAB_ENABLED", "1"); vi.stubEnv("LAB_URL", "http://127.0.0.1:4500"); vi.stubEnv("LLM_PROVIDER", "mock"); resetLimitsForTest(); vi.stubGlobal("fetch", async () => { throw new Error("offline"); }); });
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe("the card", () => {
  it("asks one thing at a time and never twice", () => {
    let d = make("make me an RSI strategy", { conditions: [c("rsi_turn", {}, "RSI strategy")] });
    expect(nextQuestion(d)?.id).toBe("universe"); d = answer(d, "universe", "btc")!;
    expect(nextQuestion(d)?.id).toBe("direction"); d = answer(d, "direction", "long")!;
    expect(nextQuestion(d)?.id).toBe("close"); d = answer(d, "close", "never")!;
    expect(nextQuestion(d)).toBeNull(); expect(locked(d)).toBeNull(); expect(checked(d).ok).toBe(true);
    expect(row(d, "universe")?.source).toBe("tap"); expect(row(d, "exit.stop")?.text).toBe("None");
  });
  it("refuses an answer to a question that is not on the card", () => {
    const d = plain();
    expect(answer(d, "universe", "btc")).toBeNull(); expect(answer(make("buy when rsi is below 30", { conditions: [c("rsi_level", { low: 30 }, "rsi is below 30")] }), "universe", "doge")).toBeNull();
  });
  it("closing a long on 'bán' moves the rule to the exit and asks for an entry", () => {
    const d = answer(make("bán ETH khi RSI trên 70", { conditions: [c("rsi_level", { high: 70 }, "RSI trên 70")] }), "sell", "close")!;
    expect(d.direction).toBe("long"); expect(d.entry).toEqual([]); expect(row(d, "exit.when.0")?.text).toBe("RSI 14 is above 70"); expect(nextQuestion(d)?.id).toBe("entry");
  });
  it("offers the nearest valid value, never a silent change", () => {
    const d = make("Long BTC and ETH with max 12 positions at once when MACD crosses up, stop 3%", { conditions: [c("macd_cross", {}, "MACD crosses up")], maxPositions: 12 });
    const q = nextQuestion(d)!;
    expect(q.id).toMatch(/^fix:limits\.maxPositions/); expect(q.options[0]?.label).toBe("Use 10"); expect(locked(d)).not.toBeNull();
    expect(checked(answer(d, q.id, "nearest")!).ok).toBe(true);
  });
  it("a part without a rule locks the card until it is left out or replaced", () => {
    const d = make("Buy BTC when price is above VWAP and RSI is below 40, stop 3%", { conditions: [c("rsi_level", { low: 40 }, "RSI is below 40")] });
    expect(d.gaps.map((g) => g.id)).toEqual(["vwap"]); expect(locked(d)).not.toBeNull();
    expect(locked(closeGap(d, "vwap", false)!)).toBeNull();
    const near = closeGap(d, "vwap", true)!;
    expect(rowsOf(near).some((r) => r.text === "The price is above EMA 20" && r.source === "tap")).toBe(true);
  });
  it("Sigma's own idea runs only after it is accepted", () => {
    const d = make("Buy BTC when RSI is below 30, stop 3%", { conditions: [c("rsi_level", { low: 30 }, "RSI is below 30"), c("adx", { min: 25 }, "trend filter")] });
    const spec = (x: Draft) => { const p = checked(x); return p.ok ? p.spec.entry[0]!.map((e) => e.block) : null; };
    expect(spec(d)).toEqual(["rsi_level"]); expect(cardData(put(emptyLab(), d)).ideas).toEqual([{ path: "entry.0.1", text: "ADX 14 is at least 20" }]);
    expect(spec(apply(d, { accept: "entry.0.1" }))).toEqual(["rsi_level", "adx"]);
  });
  it("shows a preset as a price move at the card's leverage, and keeps the entry", () => {
    const d = apply(apply(plain(), { set: "leverage", value: 5 }), { set: "preset", id: "swing" }, "preset");
    const data = cardData(put(emptyLab(), d));
    expect(data.presets.find((p) => p.active)?.id).toBe("swing"); expect(row(d, "exit.stop")?.text).toMatch(/of price \(.* of margin at 5x\)/); expect(row(d, "exit.takeProfit")).toBeUndefined(); expect(d.entry).toEqual(plain().entry);
  });
  it("a number of an earlier message is not taken by itself", () => {
    const question = "nếu tao long BTC đòn bẩy 3x với stop loss 10% thì sao?", args = { markets: ["ETH"], timeframe: "4h", direction: "long", conditions: [c("macd_cross", {}, "MACD cắt lên")] };
    const d = make("Mua ETH khung 4h khi MACD cắt lên", args, undefined, question);
    expect(row(d, "sizing")?.text).toMatch(/1x leverage/); expect(d.exit.stop).toBeUndefined(); expect(d.universe).toEqual({ kind: "list", symbols: ["ETH"] });
    // The model sends it when the message was the first half of the idea.
    const half = make("Mua ETH khung 4h khi MACD cắt lên", { ...args, leverage: 3, stopPct: 10 }, undefined, "tao muốn đánh ETH đòn bẩy 3x, stop loss 10%");
    expect(row(half, "sizing")?.text).toMatch(/3x leverage/); expect(half.exit.stop).toEqual({ pct: 10 });
  });
  it("earlier messages back a value up and raise no question", () => {
    const d = make("RSI below 30, 3% stop", { markets: ["BTC"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI below 30")], stopPct: 3 }, undefined, "I want to buy BTC, it is up 12% this week");
    expect(d.universe).toEqual({ kind: "list", symbols: ["BTC"] }); expect(d.direction).toBe("long"); expect(d.questions).toEqual([]);
  });
});

describe("changing a card in words", () => {
  const change = (text: string, args: Record<string, unknown>) => make(text, args, plain());
  it("changes only what was said and lists it", () => {
    const d = change("đổi cắt lỗ thành 5% và đòn bẩy 3x", { stopPct: 5, leverage: 3 });
    expect(d.version).toBe(2); expect(d.id).toBe("c1"); expect(d.entry).toEqual(plain().entry);
    expect(d.changes.map((x) => x.label)).toEqual(["Stop loss", "Take profit", "Size"]); expect(d.changes[0]).toMatchObject({ before: "3 % of price", after: "5 % of price (15 % of margin at 3x)" });
  });
  it("replaces a rule, removes a rule, adds a market", () => {
    expect(rowsOf(change("use RSI below 25 instead", { conditions: [c("rsi_level", { low: 25 }, "RSI below 25")] })).filter((r) => r.path.startsWith("entry.")).map((r) => r.text)).toEqual(["RSI 14 is below 25"]);
    expect(change("remove the take profit", { remove: ["takeProfit"] }).exit.takeProfit).toBeUndefined();
    expect(change("add ETH too", { markets: ["BTC", "ETH"] }).universe).toEqual({ kind: "list", symbols: ["BTC", "ETH"] });
    expect(change("only ETH", { markets: ["ETH"] }).universe).toEqual({ kind: "list", symbols: ["ETH"] });
  });
  it("does not let the model remove or change something nobody mentioned", () => {
    const d = change("make the stop 4%", { stopPct: 4, takeProfitPct: 20, remove: ["takeProfit"], leverage: 10, direction: "short", markets: ["SOL"] });
    expect(d.changes).toEqual([{ label: "Stop loss", before: "3 % of price", after: "4 % of price" }]);
  });
});

const who = { person: "p", ip: "1.2.3.4" };
describe("taps", () => {
  it("change the card in place, one version each, and let go of what was counted for the old rules", async () => {
    service(); const s = emptyLab(), card = put(s, plain()); await activity(s, card, who); expect(cardData(card).activity).toEqual(LATELY);
    const got = tapCard(s, "c1", 1, { action: "leverage", leverage: 3 })!; expect(got.card).toMatchObject({ version: 2, activity: null, error: null }); expect(checked(lastCard(s)!.draft)).toMatchObject({ ok: true, spec: { sizing: { leverage: 3 } } });
  });
  it("keep the name of a strategy that was saved, and give an unsaved one the name of its rules", () => {
    const s = emptyLab(), card = put(s, plain()); expect(tapCard(s, "c1", 1, { action: "remove", path: "entry.0.0" })!.card.name).not.toBe(plain().name);
    const t = emptyLab(), kept = put(t, plain()); kept.saved = { owner: "x", strategy: "s_1", version: 1, latest: 1, run: { id: "r_1" } }; expect(tapCard(t, "c1", 1, { action: "remove", path: "entry.0.0" })!.card.name).toBe(card ? plain().name : "");
    expect(put(t, { ...lastCard(t)!.draft, name: "Other", version: 9 }).draft.name).toBe(plain().name);
  });
  it("on an old picture change nothing", () => {
    const s = emptyLab(); put(s, { ...plain(), version: 4 });
    const r = tapCard(s, "c1", 3, { action: "leverage", leverage: 5 })!;
    expect(r.card.version).toBe(4); expect(r.card.error).toMatch(/latest version/); expect(tapCard(s, "c9", 1, { action: "leverage", leverage: 5 })).toBeNull();
  });
  it("read only ids and fixed choices: old ones too", () => { for (const old of [{ action: "backtest" }, { action: "compare", field: "stop" }, { action: "pick", variant: "v1" }, { action: "trades", symbol: "BTC" }]) expect(readTap(old)).toBeNull(); });
});

describe("how often a card would have traded", () => {
  it("is asked once for each version, never for a card that cannot run", async () => {
    const asked = service(), s = emptyLab(), card = put(s, plain()); expect([await activity(s, card, who), await activity(s, card, who)]).toEqual([LATELY, LATELY]); expect(asked.map((x) => x.path)).toEqual(["/v1/lab/activity"]);
    const open = put(s, make("buy when RSI is below 30", { conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")] })); expect(await activity(s, open, who)).toBeNull(); expect(asked).toHaveLength(1);
  });
  it("is nothing to worry about when it fails, and has a limit by the hour", async () => {
    service({ fail: { status: 503, code: "busy" } }); const s = emptyLab(), card = put(s, plain()); expect(await activity(s, card, who)).toBeNull(); expect(card.activity).toBeNull();
    const asked = service(); for (let i = 0; i < HOURLY + 3; i++) { card.activity = null; await activity(s, card, who); } expect(asked).toHaveLength(HOURLY);
  });
  it("never lands on a card the chat changed meanwhile", async () => {
    const s = emptyLab(), card = put(s, plain()); let done: (r: Response) => void = () => undefined;
    vi.stubGlobal("fetch", () => new Promise<Response>((resolve) => { done = resolve; }));
    const running = activity(s, card, who); await new Promise((r) => setTimeout(r)); put(s, make("stop loss 5%", { stopPct: 5 }, lastCard(s)!.draft)); done(Response.json({ data: LATELY })); await running; expect(lastCard(s)!.activity).toBeNull();
  });
});

describe("a tap from the browser", () => {
  it("reads only ids and fixed choices", () => {
    for (const bad of [{}, { action: "leverage", leverage: 50 }, { action: "remove", path: "sizing" }, { action: "remove", path: "__proto__" }, { action: "timeframe", timeframe: "5m" }, { action: "answer", question: 1, option: "a" }, { action: "back", to: "1" }]) expect(readTap(bad)).toBeNull();
  });
  it("starts from a ready strategy with the markets the user named", () => {
    const s = emptyLab(); ideas(s, "ideas for SOL on 1h please", "en");
    const card = useTemplate(s, "trend-rider")!;
    expect(card.draft.universe).toEqual({ kind: "list", symbols: ["SOL"] }); expect(card.draft.timeframe).toBe("1h"); expect(locked(card.draft)).toBeNull(); expect(useTemplate(s, "nope")).toBeNull();
  });
});

it("a stored chat comes back, and a broken one starts empty", () => {
  const s = emptyLab(); put(s, plain()); s.count = 1;
  const back = restoreLab(JSON.parse(JSON.stringify(s)));
  expect(cardData(cardOf(back, "c1")!)).toEqual(cardData(cardOf(s, "c1")!));
  for (const x of [null, 3, { cards: "x" }, { cards: [{ draft: { id: "c1" } }, null], count: 1 }]) expect(restoreLab(x).cards).toEqual([]);
});

describe("in the chat", () => {
  const run = async (session: Session, text: string, client: LlmClient = mockClient()) => { const events: CopilotEvent[] = []; await userTurn(session, text, client, plane, (e) => events.push(e)); return events; };
  const chat = (id: string) => { const s = getSessionForTest(id); s.labCards = true; s.labIp = "9.9.9.9"; return s; };
  const blocks = (events: CopilotEvent[]) => events.flatMap((e) => (e.type === "block" ? [[e.blockType, e.data] as const] : []));
  const said = (events: CopilotEvent[]) => events.flatMap((e) => (e.type === "text_delta" ? [e.text] : [])).join("");

  it("an idea becomes a card, and the sentence is written by code", async () => {
    const events = await run(chat("labchat01"), "Buy BTC when RSI drops below 30 on 4h, stop loss 3%, take profit 6%");
    expect(blocks(events).map(([t]) => t)).toEqual(["lab_card"]);
    expect(said(events)).toBe("Buys BTC when RSI 14 is below 30, on 4h bars. Exit: stop loss 3 % of price; take profit 6 % of price. 30 % of equity each, 1x leverage. If that is right, press Simulate, or tell me what to change.");
  });
  it("every example sentence becomes a whole card with nothing left to ask", async () => {
    for (const [i, text] of (["en", "vi"] as const).flatMap((lang) => ideas(emptyLab(), "", lang).prompts).entries()) {
      const got = blocks(await run(chat(`labexample${i}`), text)), card = got.at(-1)?.[1] as LabCardData;
      expect([text, got.map(([t]) => t)]).toEqual([text, ["lab_card"]]); expect([text, card.question, card.gaps, card.locked]).toEqual([text, null, [], null]);
    }
  });
  it("answers in Vietnamese and says what it cannot do", async () => {
    const events = await run(chat("labchat02"), "Mua SOL khi RSI dưới 30 và có tin tức tốt, cắt lỗ 3%");
    expect(said(events)).toContain('Phần này chưa có quy tắc nào trong Sigma Lab: "tin tức"');
  });
  it("makes the card when a backtest was asked for, and says that there is none", async () => {
    const events = await run(chat("labchat03"), "Backtest buying ETH when MACD crosses up on 1h, stop 3%"), card = blocks(events).at(-1)![1] as LabCardData;
    expect(card).toMatchObject({ locked: null, activity: null }); expect(said(events)).toContain("press Simulate, or tell me what to change. There is no backtest here: Simulate runs it at live prices.");
  });
  it("sends a lossy call back once", async () => {
    let calls = 0;
    const lossy: LlmClient = { async chat() { calls++; return { content: "", toolCalls: [{ id: `x${calls}`, name: "draft_custom_strategy", arguments: calls === 1 ? "{}" : JSON.stringify({ conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")] }) }] }; } };
    const events = await run(chat("labchat04"), "Buy BTC when RSI is below 30, stop 3%", lossy);
    expect(calls).toBe(2); expect(blocks(events)).toHaveLength(1); expect((blocks(events)[0]![1] as LabCardData).question).toBeNull();
  });
  it("a change the model only claims is asked for once more, and never shown as done", async () => {
    const draft = { content: "", toolCalls: [{ id: "d", name: "draft_custom_strategy", arguments: JSON.stringify({ markets: ["BTC"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")], stopPct: 3 }) }] };
    const plays = (list: { content: string; toolCalls: { id: string; name: string; arguments: string }[] }[]): LlmClient => { let i = 0; return { async chat() { return list[Math.min(i++, list.length - 1)]!; } }; };
    const session = chat("labchat30"), claim = { content: "Done, the card now runs at 3x leverage.", toolCalls: [] };
    await run(session, "Buy BTC when RSI is below 30, stop 3%", plays([draft]));
    const fixed = await run(session, "make it 3x", plays([claim, { content: "", toolCalls: [{ id: "e", name: "change_custom_strategy", arguments: '{"leverage":3}' }] }]));
    expect((blocks(fixed)[0]![1] as LabCardData).rows.some((r) => r.text.includes("3x leverage"))).toBe(true);
    await run(session, "make it 4x", plays([claim]));
    const last = session.messages.at(-1)!;
    expect(last.content).toMatch(/Nothing on the card has changed/);
  });
  it("a call that was sent back and not made again is no change either", async () => {
    const plays = (list: { content: string; toolCalls: { id: string; name: string; arguments: string }[] }[]): LlmClient => { let i = 0; return { async chat() { return list[Math.min(i++, list.length - 1)]!; } }; };
    const session = chat("labchat34"), change = (args: object) => ({ content: "", toolCalls: [{ id: "e" + Math.random(), name: "change_custom_strategy", arguments: JSON.stringify(args) }] }), yes = () => ({ content: "Got it: Monday to Wednesday.", toolCalls: [] });
    await run(session, "Buy BTC when RSI is below 30, stop 3%", plays([{ content: "", toolCalls: [{ id: "d", name: "draft_custom_strategy", arguments: JSON.stringify({ markets: ["BTC"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")], stopPct: 3 }) }] }]));
    const days = change({ conditions: [c("session", { days: ["mon", "tue", "wed"] }, "Mondays through Wednesdays")] });
    await run(session, "Mondays through Wednesdays", plays([change({}), yes(), yes()])); expect(session.messages.at(-1)!.content).toMatch(/Nothing on the card has changed/);
    const fixed = await run(session, "Mondays through Wednesdays", plays([change({}), yes(), days])); expect((blocks(fixed).at(-1)![1] as LabCardData).rows.some((r) => /Mon/.test(r.text))).toBe(true);
  });
  it("an answer after another tool is left alone", async () => {
    const session = chat("labchat33"), one = (toolCalls: { id: string; name: string; arguments: string }[], content = "") => ({ content, toolCalls });
    const plays = (list: ReturnType<typeof one>[]): LlmClient => { let i = 0; return { async chat() { return list[Math.min(i++, list.length - 1)]!; } }; };
    await run(session, "Buy BTC when RSI is below 30, stop 3%", plays([one([{ id: "d", name: "draft_custom_strategy", arguments: JSON.stringify({ markets: ["BTC"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")], stopPct: 3 }) }])]));
    for (const [text, tool, reply] of [["tin BTC hôm nay", "market_brief", "Fed vừa hạ lãi suất, khung ngày của BTC đang tăng."], ["kể tao nghe về 4lpha", "about_4lpha", "Done: the card on the right holds the rule."]] as const) {
      await run(session, text, plays([one([{ id: "t", name: tool, arguments: "{}" }]), one([], reply)]));
      expect(session.messages.filter((m) => m.role === "assistant" && m.content).at(-1)!.content).toBe(reply);
    }
  });
  it("a figure no result has is written again, then by code", async () => {
    const session = chat("labchat31"), call = (name: string, args: unknown) => ({ content: "", toolCalls: [{ id: name, name, arguments: JSON.stringify(args) }] }), text = (content: string) => ({ content, toolCalls: [] });
    await run(session, "Buy BTC when RSI is below 30, stop 3%", { async chat() { return call("draft_custom_strategy", { markets: ["BTC"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")], stopPct: 3 }); } });
    // An older chat may still have a backtest in it: nothing is made up about that either.
    session.messages.push({ role: "assistant", content: null, tool_calls: [{ id: "b", name: "backtest_custom_strategy", arguments: "{}" }] }, { role: "tool", tool_call_id: "b", content: '{"label":"Backtest","returnPct":4.2,"trades":25}' }, { role: "assistant", content: "It returned 4.2 %." });
    const steps = [text("The backtest made 88.8 % with an 8 % stop."), text("The backtest made 77.7 %.")]; let i = 0; const nudges: string[] = [];
    await run(session, "tell me more", { async chat(m) { nudges.push(...m.filter((x) => x.role === "system" && x.content.startsWith("Your last draft")).map((x) => x.content as string)); return steps[Math.min(i++, steps.length - 1)]!; } });
    expect(nudges[0]).toMatch(/88\.8 %; 8 %/); expect(session.messages.at(-1)!.content).toBe("There is no result for this card yet. Press Simulate on it to run it on virtual USDC at live prices.");
    await run(session, "what stop loss do most people use?", { async chat() { return text("Many use 2 % to 5 % of price."); } });
    expect(session.messages.at(-1)!.content).toBe("Many use 2 % to 5 % of price.");
  });
  it("a ready strategy taken by its name is that strategy", async () => {
    const events = await run(chat("labchat32"), "ok lấy cái Trend Rider", { async chat() { return { content: "", toolCalls: [{ id: "t", name: "draft_custom_strategy", arguments: JSON.stringify({ markets: ["BTC"], direction: "both", conditions: [c("ma_cross", {}, "Trend Rider: follows the trend when a fast average crosses a slow one")] }) }] }; } });
    const card = blocks(events)[0]![1] as LabCardData;
    expect(card.name).toBe("Trend Rider"); expect(card.question).toBeNull(); expect(card.gaps).toEqual([]);
  });
  it.each(["ok lấy cái Trend Keeper", "take Trend Keeper"])("the other trend strategy goes by its own name: %s", async (text) => {
    const events = await run(chat(`labkeep${text.length}`), text, { async chat() { return { content: "", toolCalls: [{ id: "t", name: "draft_custom_strategy", arguments: JSON.stringify({ conditions: [c("ma_order", {}, "Trend Keeper")] }) }] }; } });
    const card = blocks(events)[0]![1] as LabCardData;
    expect(card.name).toBe("Trend Keeper"); expect(card.question).toBeNull(); expect(card.gaps).toEqual([]); expect(card.same).toBe(true);
  });
  // "Trend Flip" was the first name of Trend Keeper: "make Trend Flip short, do not change the rules" lost its answer, because "flip" turns rules around.
  it("no name of a ready strategy is read as a word about its rules", () => {
    const says = [(n: string) => `make ${n} short`, (n: string) => `make ${n} short, do not change the rules`, (n: string) => `keep the rules of ${n} and make it short`, (n: string) => `cho ${n} short, đừng đổi luật`];
    const heard = (name: string) => says.map((x) => read(x(name))).map((t) => [rulesOnTurn(t), turnAnswer(t, false), turnAnswer(t, true)]);
    for (const { spec } of TEMPLATES) expect(heard(spec.name), spec.name).toEqual(heard("it"));
    expect(heard("Trend Flip")).not.toEqual(heard("it"));
  });
  it("starts from ideas without a model, in both languages", async () => {
    const never: LlmClient = { async chat() { throw new Error("no model needed"); } };
    for (const [i, text] of LAB_START.entries()) { expect(isLabStart(text)).toBe(true); expect(blocks(await run(chat(`labchat1${i}`), text, never)).map(([t]) => t)).toEqual(["lab_ideas"]); }
  });
  it("without the lab the tools are not there", async () => {
    let names: string[] = []; const session = getSessionForTest("labchat20");
    await run(session, "Buy BTC when RSI is below 30, stop 3%", { async chat(_m, tools) { names = tools.map((t) => t.name); return { content: "No.", toolCalls: [] }; } });
    expect(names).not.toContain("draft_custom_strategy"); expect(names).toContain("draft_order");
  });
  it("a rule never becomes an order, also when the model asks for one", async () => {
    let n = 0; const eager: LlmClient = { async chat() { return n++ ? { content: "ok", toolCalls: [] } : { content: "", toolCalls: [{ id: "o1", name: "draft_order", arguments: '{"symbol":"BTC","side":"long","size":{"value":"100","unit":"usd_margin"}}' }] }; } };
    expect(blocks(await run(chat("labchat21"), "mua $100 BTC khi RSI dưới 30", eager))).toEqual([]);
  });
  it("takes the first half of an idea from the messages before", () => {
    const m = (role: "user" | "assistant", content: string, call?: string): ChatMessage => (role === "user" ? { role, content } : { role, content, ...(call ? { tool_calls: [{ id: "1", name: call, arguments: "{}" }] } : {}) });
    expect(earlierText([m("user", "old"), m("assistant", "", "draft_custom_strategy"), m("user", "I like BTC"), m("assistant", "ok"), m("user", "RSI 30")], (s) => s)).toBe("I like BTC");
    // An order in between is another matter: its target and leverage must not end up on the next card.
    const after = (...before: ChatMessage[]) => earlierText([...before, m("user", "Long $100 SOL on oversold RSI, 1h, stop 3%")], (s) => s);
    expect(after(m("user", "I like BTC"), m("user", "short 20 NEAR at 3x, tp 5%"), m("assistant", "Order ready"))).toBe("");
    expect(after(m("user", "short 20 NEAR at 3x, tp 5%"), m("assistant", "Order ready"), m("user", "I trade on 4h"))).toBe("I trade on 4h");
    expect(after(m("user", "what about a small one on SOL"), m("assistant", "", "draft_order"), { role: "tool", tool_call_id: "1", content: '{"status":"draft","errors":[]}' }, m("assistant", "ok"))).toBe("");
    // A card that has no rule to open on yet is the first half of the idea.
    const halves = [m("user", "a strategy for SOL on 1h"), m("assistant", "", "draft_custom_strategy"), m("assistant", "Which way?"), m("user", "buy at the lower band")];
    expect(earlierText(halves, (s) => s)).toBe(""); expect(earlierText(halves, (s) => s, true)).toBe("a strategy for SOL on 1h");
    // Without an amount nothing was opened: the next message may finish the idea.
    expect(after(m("user", "long SOL"), m("assistant", "How much?"))).toBe("long SOL");
  });
});

describe("the route", () => {
  const post = (body: unknown, headers: Record<string, string> = {}) => POST(new Request("http://localhost:3000/api/lab", { method: "POST", headers: { origin: "http://localhost:3000", host: "localhost:3000", "content-type": "application/json", ...headers }, body: JSON.stringify(body) }));
  it("serves only this app's own pages, and only when it is on", async () => {
    expect((await post({}, { origin: "https://evil.example" })).status).toBe(403);
    vi.stubEnv("LAB_ENABLED", "0"); expect((await post({ sessionId: "labroute1" })).status).toBe(503);
  });
  it("keeps nothing for a chat that never began, and waits while Sigma answers", async () => {
    expect((await post({ sessionId: "labroute3", action: "use", template: "trend-rider" })).status).toBe(404);
    const s = getSessionForTest("labroute4"); s.messages.push({ role: "user", content: "hi" }); s.activeTurn = Promise.resolve();
    expect((await post({ sessionId: "labroute4", action: "use", template: "trend-rider" })).status).toBe(409);
  });
  it("uses a template, counts it, and refuses unknown cards and actions", async () => {
    service(); getSessionForTest("labroute2").messages.push({ role: "user", content: "hi" });
    const used = (await (await post({ sessionId: "labroute2", action: "use", template: "trend-rider" })).json()) as { data: { card: LabCardData } }, { id, version } = used.data.card;
    expect(used.data.card.same).toBe(true); expect((await (await post({ sessionId: "labroute2", card: id, version, action: "activity" })).json())).toEqual({ data: { activity: LATELY } });
    for (const x of [{ card: "c77", version: 1 }, { card: id, version: version + 1 }]) expect((await post({ sessionId: "labroute2", ...x, action: "activity" })).status).toBe(404);
    expect((await post({ sessionId: "labroute2", card: id, version, action: "deploy" })).status).toBe(400); expect((await post({ sessionId: "x" })).status).toBe(400);
  });
});
