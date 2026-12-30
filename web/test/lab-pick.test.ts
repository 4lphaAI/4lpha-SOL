// "Bạn chọn giúp tôi đi": one question, fast or slow, then the ready strategy that fits (docs/specs/strategy-builder.md
// section 23.7). Code asks and picks; what else a message holds goes on to the model.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LabIdeas } from "@/components/strategy/LabIdeas";
import { loadSession, userTurn } from "@/lib/copilot/engine";
import { useTemplate } from "@/lib/lab/actions";
import { locked } from "@/lib/lab/draft";
import { leavesIt, paceOf, pickTurn } from "@/lib/lab/pick";
import { emptyLab, lastCard, put, restoreLab, type LabState } from "@/lib/lab/state";
import { ideas } from "@/lib/lab/tools";
import { draftFrom } from "@/lib/lab/check";
import type { ChatMessage } from "@/lib/llm";

const LIST = ["trend-rider", "trend-keeper", "market-league", "squeeze-break", "turtle-daily", "volume-burst"];
const shown = (): LabState => ({ ...emptyLab(), offered: [...LIST] });
const heard = new WeakMap<LabState, ChatMessage[]>();
const say = (s: LabState, text: string) => { const all = heard.get(s) ?? []; heard.set(s, all); all.push({ role: "user", content: text }); return pickTurn(s, text, all); };

describe("leaving the choice to Sigma", () => {
  it.each(["bạn chọn giúp tôi đi được ko?", "chọn hộ t cái", "chọn giúp mình một chiến lược đi", "tùy bạn", "tuy ban", "cái nào cũng được", "m chọn đi", "ko biết chọn cái nào", "up to you", "you pick", "pick one for me please", "choose a strategy for me", "surprise me", "I don't know which one to pick", "your call"])("%s", (text) => { expect(leavesIt(text)).toBe(true); });
  it.each(["chọn giúp tôi coin nào ngon", "chọn điểm vào lệnh giúp tôi", "chọn Trend Rider", "lấy cái đầu tiên", "pick the best leverage for me", "you choose when to close it", "bạn là ai", "gợi ý chiến lược cho tôi", "chọn giúp tôi rồi rút tiền về ví", "what should I pick?", "tôi muốn chọn tất cả các mã"])("not: %s", (text) => { expect(leavesIt(text)).toBe(false); });
  it("fast or slow, in the words people use", () => {
    for (const text of ["nhanh", "đánh nhanh đi", "fast", "scalping", "15m", "khung 1h", "tôi thích lướt sóng", "I like quick trades", "nhiều lệnh"]) expect(paceOf(text), text).toBe("fast");
    for (const text of ["chậm", "chậm thôi", "từ từ", "slow please", "long-term", "4h", "ít lệnh", "swing"]) expect(paceOf(text), text).toBe("slow");
    for (const text of ["nhanh hay chậm đều được", "không nhanh quá", "not too fast", "hmm", "cả hai"]) expect(paceOf(text), text).toBeNull();
  });
});

describe("the question and the pick", () => {
  it("asks once, with a button for each answer", () => {
    const s = shown(), r = say(s, "bạn chọn giúp tôi đi được ko?")!; expect(r.say).toMatch(/^Bạn thích đánh nhanh hay chậm\?/); expect(r.card).toBeUndefined();
    expect(r.ask!.templates.map((x) => [x.id, x.name, x.facts])).toEqual([["volume-burst", "Fast", "Volume Burst, 9 markets, 1h candles"], ["trend-rider", "Slow", "Trend Rider, BTC, ETH, SOL, 4h candles"]]);
    const html = renderToStaticMarkup(createElement(LabIdeas, { data: r.ask!, disabled: false, onUse: () => {}, onPrompt: () => {} })), t = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    expect(t).toContain("Do you like to trade fast or slow?"); expect(t).toContain("A place to start, not advice."); expect(t).not.toMatch(/Or type your own|read a wallet|good|best|profit/i); expect(html.match(/<button/g)).toHaveLength(2);
    // The full list looks as before.
    expect(renderToStaticMarkup(createElement(LabIdeas, { data: ideas(emptyLab(), "", "en", true), disabled: false, onUse: () => {}, onPrompt: () => {} }))).toContain("Or type your own");
  });
  it("a typed answer brings the card, ready to simulate", () => {
    for (const [text, name, frame] of [["nhanh", "Volume Burst", "1h"], ["chậm thôi", "Trend Rider", "4h"], ["khung 15m", "Volume Burst", "15m"]] as const) {
      const s = shown(); say(s, "chọn giúp tôi đi"); const r = say(s, text)!; expect([r.card!.draft.name, r.card!.draft.timeframe, locked(r.card!.draft), r.more], text).toEqual([name, frame, null, undefined]); expect(lastCard(s)!.draft.id).toBe(r.card!.draft.id); expect(r.say).toContain("không phải lời khuyên"); expect(s.pace).toBeUndefined();
    }
    const s = shown(); say(s, "you pick"); expect(say(s, "fast, only BTC and ETH")!).toMatchObject({ card: { draft: { name: "Volume Burst", universe: { kind: "list", symbols: ["BTC", "ETH"] } } }, say: expect.stringMatching(/^This is Volume Burst, a fast one on 1h candles\. It is a place to start, not advice/) });
  });
  it("asks nothing that was said already, and nobody twice", () => {
    expect(say(shown(), "chọn giúp tôi cái nào đánh nhanh đi")!.card!.draft.name).toBe("Volume Burst");
    const s = shown(); say(s, "tùy bạn"); expect(say(s, "tùy bạn")!.card!.draft.name).toBe("Trend Rider");
  });
  it("leaves everything else to the model", () => {
    const s = shown(); say(s, "up to you"); expect(say(s, "what is 4lphaSim?")).toBeNull(); expect(s.pace).toBeUndefined(); expect(say(s, "fast")).toBeNull();
    // No list, no empty card, no strategy in the words: it may be about an agent with real money.
    expect(say(emptyLab(), "bạn chọn giúp tôi đi")).toBeNull(); expect(say(emptyLab(), "bạn chọn chiến lược giúp tôi đi")!.ask).toBeDefined();
    const full = emptyLab(); useTemplate(full, "trend-rider"); expect(say(full, "up to you")).toBeNull();
    const empty = emptyLab(); put(empty, draftFrom({}, "make me something", "c1")); expect(say(empty, "up to you")!.ask).toBeDefined();
    // Stocks have no volume for the fast one.
    const nv = shown(); say(nv, "you choose"); expect(say(nv, "fast, only NVDA")).toBeNull();
    const more = shown(); say(more, "you choose"); expect(say(more, "slow, with a stop at 3%")).toMatchObject({ more: true, card: { draft: { name: "Trend Rider" } } });
  });
  it("in a whole chat no model is asked, and the question outlives a restart", async () => {
    const session = await loadSession("pickforme01"), out: string[] = [], blocks: string[] = []; let asked = 0; session.labCards = true; session.labState = shown();
    const turn = (text: string) => userTurn(session, text, { chat: async () => { asked++; return { content: "from the model", toolCalls: [] }; } } as never, {} as never, (e) => { if (e.type === "text_delta") out.push(e.text); if (e.type === "block") blocks.push(e.blockType); });
    await turn("bạn chọn giúp tôi đi được ko?"); session.labState = restoreLab(JSON.parse(JSON.stringify(session.labState))); await turn("đánh nhanh");
    expect(asked).toBe(0); expect(blocks).toEqual(["lab_ideas", "lab_card"]); expect(out[1]).toMatch(/^Đây là Volume Burst, mẫu đánh nhanh trên nến 1h\./);
  });
});
