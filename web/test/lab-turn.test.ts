// "Make it short, same rules" can mean the same words or the same idea the other way round. Ruled by the operator on
// 2026-12-25: Sigma asks. Without "same rules" the rules turn around with the card, as before.
import { describe, expect, it } from "vitest";
import { draftFrom } from "@/lib/lab/check";
import { answer, apply, checked, locked, nextQuestion, rowsOf, type Draft } from "@/lib/lab/draft";
import { emptyLab, put, restoreLab } from "@/lib/lab/state";
import { labInstruction, runLabTool } from "@/lib/lab/tools";

const c = (block: string, params: object, words: string, more: object = {}) => ({ block, params, words, ...more });
const make = (text: string, args: object, base?: Draft) => draftFrom(args as never, text, "c1", base);
const lines = (d: Draft) => rowsOf(d).filter((r) => /^(entry|exit\.when|direction)/.test(r.path)).map((r) => `${r.label}: ${r.text}`).join("\n");
const asked = (d: Draft) => [nextQuestion(d)?.text ?? "", ...d.questions.map((q) => q.text), ...d.gaps.map((g) => g.words)].filter(Boolean).join(" | ");
const tap = (d: Draft, id: string) => { const q = nextQuestion(d)!, next = answer(d, q.id, id); expect(next, `${q.id} ${id}`).not.toBeNull(); return next!; };
const rsi = (level: number, words: string, more: object = {}) => c("rsi_level", { high: level }, words, more);
const RSI = () => make("Long BTC when RSI is below 70, stop 3%", { markets: ["BTC"], direction: "long", stopPct: 3, conditions: [rsi(70, "RSI is below 70")] });
const TREND = () => make("Long BTC when price is above the 20 EMA and RSI is below 70, close when price is below the 20 EMA", { markets: ["BTC"], direction: "long",
  conditions: [c("price_vs_ma", { period: 20, ma: "ema" }, "price is above the 20 EMA"), rsi(70, "RSI is below 70")], exitWhen: [c("price_vs_ma", { period: 20, ma: "ema" }, "price is below the 20 EMA")] });
const RISE = () => make("Long BTC when price rises 1% in 4 hours, stop 3%", { markets: ["BTC"], direction: "long", stopPct: 3, conditions: [c("price_move", { pct: 1, hours: 4 }, "price rises 1% in 4 hours")] });
const short = (text = "make it short, same rules", args: object = { direction: "short" }, base = RSI()) => make(text, args, base);

describe("make it short, same rules", () => {
  it("starts from cards without an open question", () => { for (const d of [RSI(), TREND(), RISE()]) { expect(asked(d)).toBe(""); expect(checked(d).ok).toBe(true); } });
  it.each(["make it short, same rules", "Make it short but keep the rules", "short instead, everything else stays the same", "go short with the same conditions", "switch it to short, don't change the rules", "actually make it short, rules as they are", "switch from long to short, same rules",
    "short instead of long, same setup", "đổi sang short, giữ nguyên luật", "chuyển sang short nhưng điều kiện như cũ", "đổi từ long sang short, giữ nguyên các điều kiện", "doi sang short, giu nguyen luat", "cho nó short đi, vẫn luật đó", "đổi thành bán khống, không đổi quy tắc", "short, giữ nguyên hết"])("%s asks", (text) => {
    const d = short(text);
    expect(d.direction).toBe("short");
    expect(asked(d)).toBe("This card trades short now. Do its rules turn around, or stay as written?");
    expect(nextQuestion(d)!.options.map((o) => o.label)).toEqual(["Turn around: RSI 14 is above 30", "As written: RSI 14 is below 70"]);
    expect(locked(d)).not.toBeNull();
  });
  it.each(["make it short", "short instead", "đổi sang short", "make it short, keep the stop", "make it short, giữ nguyên stop", "switch it from long to short"])("%s turns the rules around, as before", (text) => {
    const d = short(text);
    expect(lines(d)).toBe("Direction: Short only\nOpen when: RSI 14 is above 30"); expect(asked(d)).toBe("");
  });
  it("same rules without a change of side asks nothing", () => {
    for (const [text, args] of [["same rules, but on ETH", { markets: ["ETH"] }], ["make it 3x, same rules", { leverage: 3 }], ["make it both ways, same rules", { direction: "both" }]] as const) expect(asked(make(text, args, RISE())), text).toBe("");
  });
  it("a card whose rules take no side has nothing to ask", () => {
    const d = make("Long BTC when ADX is above 25, stop 3%", { markets: ["BTC"], direction: "long", stopPct: 3, conditions: [c("adx", { min: 25 }, "ADX is above 25")] });
    expect(asked(short(undefined, undefined, d))).toBe("");
  });
  it("the model may quote those words for a rule, a way out or a missing part", () => {
    for (const args of [{ direction: "short", conditions: [rsi(70, "same rules")] }, { direction: "short", conditions: [rsi(30, "make it short, same rules", { replaces: 1 })] }, { direction: "short", exitWhen: [rsi(70, "same rules")] }, { unsupported: ["same rules"] }, {}]) {
      const d = short(undefined, args);
      expect(asked(d), JSON.stringify(args)).toBe("This card trades short now. Do its rules turn around, or stay as written?"); expect(lines(tap(d, "written"))).toBe("Direction: Short only\nOpen when: RSI 14 is below 70");
    }
  });
});

describe("the two answers", () => {
  it("turn around", () => { const d = tap(short(undefined, undefined, TREND()), "turned"); expect(lines(d)).toBe("Direction: Short only\nOpen when: The price is below EMA 20\nAnd: RSI 14 is above 30\nClose when: The price is above EMA 20"); expect(asked(d)).toBe(""); expect(checked(d).ok).toBe(true); });
  it("as written, the way out too", () => { const d = tap(short(undefined, undefined, TREND()), "written"); expect(lines(d)).toBe("Direction: Short only\nOpen when: The price is above EMA 20\nAnd: RSI 14 is below 70\nClose when: The price is below EMA 20"); expect(asked(d)).toBe(""); expect(checked(d).ok).toBe(true); });
  it("a rule with a mode of its own is written the way the card always writes it", () => {
    const d = tap(short(undefined, undefined, RISE()), "written"), parsed = checked(d);
    expect(lines(d)).toContain("The price rose at least 1 % in 4 hours"); expect(parsed.ok && parsed.spec.entry[0]![0]).toEqual({ block: "price_move", params: { pct: 1, hours: 4, mode: "against" } });
  });
  it.each([["keep them", "written"], ["as written please", "written"], ["leave them as they are", "written"], ["don't flip them", "written"], ["giữ nguyên nhé", "written"], ["giu nguyen", "written"], ["để như cũ đi", "written"], ["đừng đảo", "written"], ["keep the rules and make it 3x", "written"],
    ["turn them around", "turned"], ["flip the rules", "turned"], ["flip the rules and make it 3x", "turned"], ["đảo luật rồi cho 3x", "turned"], ["the opposite", "turned"], ["đảo ngược lại đi", "turned"], ["đảo luật lại", "turned"], ["dao nguoc lai", "turned"]] as const)("typed: %s", (text, id) => {
    const open = short(), d = make(text, text.includes("3x") ? { leverage: 3 } : {}, open);
    expect(nextQuestion(d)?.id ?? "").not.toBe("turn"); expect(lines(d)).toBe(lines(tap(open, id))); expect(asked(d)).toBe("");
  });
  it.each(["hmm", "what is the difference?", "keep the stop at 3%", "make it 3x", "flip it, no wait, keep it", "don't keep the same rules, make it 3x", "change the stop to 5%, keep everything else", "tighten the stop to 2% and leave the rest", "stop 5%, everything else stays the same",
    "đổi stop về 5% như cũ", "use 1h candles, same strategy", "keep it short", "stay short", "leave it", "keep it", "is it the same?", "is it the same", "giữ nguyên có được không", "keep the conditions?",
    // Both ideas in one message, in either order.
    "same rules but reversed", "same rules but flipped", "keep the same rules, mirrored", "make it 3x, same rules but reversed", "stop 5%, keep the rules but flip them", "giữ luật nhưng đảo lại"])("typed: %s leaves the question open", (text) => {
    const pct = /(\d)%/.exec(text)?.[1], d = make(text, { ...(text.includes("3x") ? { leverage: 3 } : {}), ...(pct ? { stopPct: Number(pct) } : {}), ...(text.includes("1h") ? { timeframe: "1h" } : {}) }, short());
    expect(nextQuestion(d)?.id).toBe("turn"); expect(lines(d)).toContain("RSI 14 is above 30");
    if (pct) expect(d.exit.stop).toEqual({ pct: Number(pct) });
  });
  it("words that change the side again are no answer", () => {
    const back = make("actually make it long again, same rules", { direction: "long" }, short()); expect(lines(back)).toBe("Direction: Long only\nOpen when: RSI 14 is below 70"); expect(asked(back)).toBe("");
    expect(lines(make("make it short", { direction: "short" }, back))).toContain("RSI 14 is above 30");
  });
  it("a long message without an end takes no time", () => {
    for (const text of ["make it short " + "all the ".repeat(248) + "zzz", "stop " + "up to ".repeat(330) + "hello 5%"]) { const t = performance.now(); make(text.slice(0, 2000), {}, short()); expect(performance.now() - t, text.slice(0, 40)).toBeLessThan(1500); }
  });
  it("the model may send the rule again with the answer", () => { const d = make("keep them as they are", { direction: "short", conditions: [rsi(70, "keep them as they are", { replaces: 1 })] }, short()); expect(lines(d)).toContain("RSI 14 is below 70"); expect(asked(d)).toBe(""); });
});

describe("what happens while the question is open", () => {
  it("a rule that goes leaves the question about the other", () => {
    const d = apply(short(undefined, undefined, TREND()), { drop: "entry.0.0" });
    expect(nextQuestion(d)!.options.map((o) => o.label)).toEqual(["Turn around: RSI 14 is above 30; The price is above EMA 20", "As written: RSI 14 is below 70; The price is below EMA 20"]);
    expect(lines(tap(d, "written"))).toBe("Direction: Short only\nOpen when: RSI 14 is below 70\nClose when: The price is below EMA 20");
  });
  it("a rule written anew is out of it", () => {
    const d = make("RSI above 60", { conditions: [rsi(60, "RSI above 60", { replaces: 2 })] }, short(undefined, undefined, TREND()));
    expect(nextQuestion(d)!.options[1]!.label).toBe("As written: The price is above EMA 20; The price is below EMA 20");
    expect(lines(tap(d, "written"))).toBe("Direction: Short only\nOpen when: The price is above EMA 20\nAnd: RSI 14 is above 60\nClose when: The price is below EMA 20");
    expect(asked(short("make it short, same rules, but RSI above 60", { direction: "short", conditions: [rsi(60, "RSI above 60")] }))).toBe("");
  });
  it("the rule of the card written out once more is no new rule", () => { const d = short("make it short, same rules: RSI is below 70", { direction: "short", conditions: [rsi(70, "RSI is below 70")] }); expect(asked(d)).toMatch(/^This card trades short now/); expect(lines(tap(d, "written"))).toContain("RSI 14 is below 70"); });
  it("back to long, or on to both ways, and there is nothing to ask", () => {
    const back = make("no, back to long", { direction: "long" }, short()); expect(lines(back)).toBe("Direction: Long only\nOpen when: RSI 14 is below 70"); expect(asked(back)).toBe("");
    const both = make("both ways", { direction: "both" }, short(undefined, undefined, TREND())); expect(lines(both)).toContain("The price is above EMA 20 (short: the price is below EMA 20)"); expect(asked(both)).toBe("");
  });
  it("a tap on another part of the card does not close it", () => { const d = apply(apply(short(), { set: "leverage", value: 3 }), { set: "timeframe", value: "1h" }); expect(nextQuestion(d)?.id).toBe("turn"); expect(lines(tap(d, "written"))).toContain("RSI 14 is below 70"); });
  it("the side itself is asked first when the words name both", () => {
    const d = make("long, no, short maybe, same rules", {}, RSI());
    expect(nextQuestion(d)?.text).toBe("Which way should it trade?"); expect(nextQuestion(tap(d, "short"))?.id).toBe("turn"); expect(asked(tap(d, "long"))).toBe("");
  });
  it("a question about one rule says what the rule says after the turn", () => {
    const d = make("Long BTC when RSI is above 30, stop 3%", { markets: ["BTC"], direction: "long", stopPct: 3, conditions: [c("rsi_level", { low: 30 }, "RSI is above 30")] }), reads = (x: Draft) => x.questions.map((q) => /Here this rule reads: (.*)\. Keep it\?$/.exec(q.text)?.[1]).filter(Boolean);
    expect(reads(d)).toEqual(["RSI 14 turns back above 30"]);
    const s = make("make it short, same rules", { direction: "short" }, d); expect(reads(s)).toEqual(["RSI 14 turns back below 70"]); expect(reads(tap(s, "written"))).toEqual(["RSI 14 turns back above 30"]);
  });
  it("a saved chat comes back with it", () => { const s = emptyLab(); s.count = 1; put(s, short()); const again = restoreLab(JSON.parse(JSON.stringify(s))); expect(nextQuestion(again.cards[0]!.draft)?.id).toBe("turn"); });
});

describe("later changes of a card whose rules stayed as written", () => {
  const kept = (base = RSI()) => tap(short(undefined, undefined, base), "written");
  it("a new level keeps the words", () => { const d = make("change RSI to below 60", { conditions: [rsi(60, "RSI to below 60", { replaces: 1 })] }, kept()); expect(lines(d)).toBe("Direction: Short only\nOpen when: RSI 14 is below 60"); expect(asked(d)).toBe(""); });
  it("another average instead, beside it, and in the way out", () => {
    const ema = (length: number, words: string) => c("price_vs_ma", { period: length, ma: "ema" }, words);
    const swapped = make("use the 50 EMA instead", { conditions: [ema(50, "the 50 EMA instead")] }, kept(TREND())); expect(lines(swapped)).toContain("Open when: The price is above EMA 50"); expect(asked(swapped)).toBe("");
    const beside = make("also price above the 50 EMA", { conditions: [ema(50, "price above the 50 EMA")] }, kept(TREND())); expect(lines(beside)).toMatch(/above EMA 20[^]*above EMA 50/); expect(asked(beside)).toBe("");
    const out = make("close when price is below the 50 EMA", { exitWhen: [ema(50, "price is below the 50 EMA")] }, kept(TREND())); expect(lines(out)).toContain("Close when: The price is below EMA 50"); expect(asked(out)).toBe("");
  });
  it("an edited rule comes along", () => { const d = make("make it long", { direction: "long" }, make("change RSI to below 60", { conditions: [rsi(60, "RSI to below 60", { replaces: 1 })] }, kept())); expect(lines(d)).toBe("Direction: Long only\nOpen when: RSI 14 is below 60"); });
  it("the answer was for that one change of side", () => {
    const long = make("make it long", { direction: "long" }, kept());
    expect(lines(make("make it short", { direction: "short" }, long))).toContain("RSI 14 is above 30");
    expect(asked(make("make it short, same rules", { direction: "short" }, long))).toMatch(/^This card trades short now/);
  });
  it("words about the rules win over what was kept", () => {
    const long = make("make it long", { direction: "long" }, kept());
    expect(lines(make("make it short and flip the rules", { direction: "short" }, long))).toContain("RSI 14 is above 30");
    expect(lines(make("make it long and flip the rules", { direction: "long" }, kept()))).toContain("RSI 14 is above 30");
    const as = make("make it short, don't flip the rules", { direction: "short" }, RSI()); expect(lines(as)).toBe("Direction: Short only\nOpen when: RSI 14 is below 70"); expect(asked(as)).toBe("");
  });
  it("a denial further off than one word is asked about", () => {
    for (const text of ["make it short without flipping the rules", "make it short, I don't want you to flip the rules", "make it short, the rules must not be turned around"]) expect(asked(make(text, { direction: "short" }, RSI())), text).toMatch(/^This card trades short now/);
    for (const text of ["make it short and flip the rules", "flip it to short, no stop loss", "make it short"]) expect(asked(make(text, { direction: "short" }, RSI())), text).not.toMatch(/^This card trades short now/);
  });
  it("a rule written for the short turns around on its own", () => {
    const ema = c("price_vs_ma", { period: 200, ma: "ema" }, "price is below the 200 EMA"), both = make("and only when price is below the 200 EMA", { conditions: [ema] }, kept());
    expect(lines(both)).toBe("Direction: Short only\nOpen when: RSI 14 is below 70\nAnd: The price is below EMA 200");
    expect(lines(make("make it long", { direction: "long" }, both))).toBe("Direction: Long only\nOpen when: RSI 14 is below 70\nAnd: The price is above EMA 200");
  });
  it.each([["a price move", () => RISE(), "make it 2% in 4 hours", { block: "price_move", params: { pct: 2, hours: 4 }, words: "2% in 4 hours", replaces: 1 }, "The price rose at least 2 % in 4 hours"],
    ["a breakout", () => make("Long BTC when price breaks the 20 bar high, stop 3%", { markets: ["BTC"], direction: "long", stopPct: 3, conditions: [c("breakout", { bars: 20 }, "price breaks the 20 bar high")] }), "use a 50 bar breakout", { block: "breakout", params: { bars: 50 }, words: "50 bar breakout", replaces: 1 }, "The price closes above the high of the previous 50 bars"]] as const)("%s keeps its way, whatever mode the model sends", (_, base, text, rule, reads) => {
    for (const mode of [{}, { mode: "with" }]) { const d = make(text, { conditions: [{ ...rule, params: { ...rule.params, ...mode } }] }, kept(base())); expect(lines(d), JSON.stringify(mode)).toContain(reads); expect(asked(d)).toBe(""); }
  });
  it("a way out is read the way it is written", () => {
    for (const [words, level] of [["RSI is above 80", { high: 80 }], ["RSI is below 20", { low: 20 }]] as const) { const d = make(`close when ${words}`, { exitWhen: [c("rsi_level", level, words)] }, kept()); expect(lines(d)).toContain(`Close when: ${words.replace("RSI", "RSI 14")}`); expect(asked(d)).toBe(""); }
  });
  it("both ways gives each side its own reading", () => { const both = make("trade both ways", { direction: "both" }, kept()); expect(lines(both)).toContain("RSI 14 is above 30 (short: RSI 14 is below 70)"); expect(lines(make("long only", { direction: "long" }, both))).toContain("RSI 14 is above 30"); });
  it("long again brings the first card back", () => { for (const base of [RSI(), TREND(), RISE()]) { const d = make("make it long again", { direction: "long" }, kept(base)); expect(lines(d)).toBe(lines(base)); expect(checked(d)).toEqual(checked({ ...base, name: d.name })); expect(asked(d)).toBe(""); } });
  it("a level written the other way round is taken as it is written", () => { const d = make("RSI above 60 instead", { conditions: [rsi(60, "RSI above 60 instead", { replaces: 1 })] }, kept()); expect(lines(d)).toBe("Direction: Short only\nOpen when: RSI 14 is above 60"); expect(asked(d)).toBe(""); });
  it("the opposite signal closes on the opposite of what is written", () => { const d = kept(make("Long BTC when price is above the 20 EMA", { markets: ["BTC"], direction: "long", conditions: [c("price_vs_ma", { period: 20, ma: "ema" }, "price is above the 20 EMA")] })); expect(lines(tap(d, "opposite"))).toContain("Close when: The price is below EMA 20"); });
});

describe("in the chat", () => {
  const session = (text: string, draft: Draft) => { const labState = emptyLab(); labState.count = 1; put(labState, draft); return { messages: [{ role: "user" as const, content: text }], labState }; };
  const run = async (text: string, args: Record<string, unknown>, draft: Draft, first = true) => { const s = session(text, draft); const r = await runLabTool(s, "change_custom_strategy", args, () => {}, { now: text, clean: (x) => x, first }); return { ...r, d: s.labState.cards[0]!.draft }; };
  it("the card waits for the answer", async () => { const r = await run("make it short, same rules", { direction: "short" }, RSI()); expect(JSON.parse(r.out)).toMatchObject({ card: "shown", markets: "BTC", waitingFor: nextQuestion(r.d)!.text }); expect(r.say).toBe("The card is changed. One question on the card: Simulate turns on when it is answered."); });
  it("both typed answers count as a change", async () => {
    for (const [text, reads] of [["turn them around", "above 30"], ["keep them", "below 70"]] as const) { const r = await run(text, {}, short()); expect(JSON.parse(r.out), text).toMatchObject({ card: "shown", waitingFor: null }); expect(r.say, text).toContain("press Simulate"); expect(lines(r.d), text).toContain(reads); }
  });
  it("words that answer nothing are sent back once", async () => { const r = await run("hmm", {}, short()); expect(r.out).toContain('"retry":true'); expect(nextQuestion(r.d)?.id).toBe("turn"); });
  it("the message is taken for the card, not for an order", () => { for (const text of ["make it short, same rules", "đổi sang short, giữ nguyên luật", "giữ nguyên", "flip them", "đảo lại", "turn them around", "như cũ"]) expect(labInstruction(text, true)?.text ?? "", text).toMatch(/change_custom_strategy/); });
});
