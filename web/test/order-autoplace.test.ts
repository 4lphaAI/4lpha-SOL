// When Full access places a chat order without a tap (spec strategy-builder 15.1).
import { describe, expect, it } from "vitest";
import { accessReducer, pickAutoStep, readsAsQuestion, startAccess, whyOrderWaits, type AccessEvent, type AccessMode } from "@/lib/copilot/access";
import { draftOrder, emptyOrderState } from "@/lib/copilot/order/handler";
import { fixtureGet } from "@/lib/fixturePlane";
import type { Market, Strategy } from "@/lib/types";

const markets = fixtureGet<Market[]>("/v1/markets"), strategies = fixtureGet<Strategy[]>("/v1/strategies");
const ID = "ord_12345678";
const draft = (userText: string, more: Partial<Parameters<typeof draftOrder>[0]> = {}) =>
  draftOrder({ state: emptyOrderState(), orderId: ID, userText, markets, strategies, sample: true, now: 0, ...more });
/** What the chat does with the card of a message that was just sent with Full access on. */
const step = (data: unknown, freshOrder: string | null = ID, live = false) => pickAutoStep({ kind: "block", blockType: "order", version: 1, data }, "full-access", 0, { freshOrder, live });

describe("the sentence", () => {
  it.each([
    "long $100 SOL", "Long $50 SOL x3", "long $100 SOL, leverage 5x, SL 3%, TP 6%", "please open a long position on SOL with $100", "I'd like to long $100 SOL, thank you",
    "I want to long $100 SOL with 5x leverage, stop loss 10% and take profit 20%", "limit buy $100 SOL at 65", "long $100 SOL limit 65", "long $50 SOL no stop, no target", "short 2 SOL-PERP now!",
    "buy $100 worth of Solana", "mở lệnh long 100$ SOL x5, cắt lỗ 5%, chốt lời 10%", "cho tao long 100$ SOL đòn bẩy 5x nhé", "toi muon short 50$ BTC gia thi truong",
  ])("plain, placed: %s", (s) => {
    const d = draft(s);
    expect(d.status, JSON.stringify(d.errors)).toBe("draft");
    expect(d.unread).toEqual([]);
    expect(step(d)).toEqual({ kind: "execute_order", orderId: ID });
    // The chat takes no automatic step for a question; a plain order must not look like one.
    expect(readsAsQuestion(s)).toBe(false);
  });

  it.each([
    ["I went long $100 BTC last week", "went"], ["cancel my long $100 SOL order", "cancel"], ["long $100 SOL limit", "limit"], ["long $100 SOL no leverage", "leverage"], ["long $100 SOL with max leverage", "max"],
    ["buy $100 SOL spot", "spot"], ["sell $100 SOL position", "position"], ["sell $100 SOL put", "put"], ["i long $100 SOL", "i"], ["long SOL to $100", "to"], ["add $100 margin SOL long", "add"],
    ["no long $100 SOL", "no"], ["\"long $100 SOL\"", "\""], ["long $100 SOL 🤣", "🤣"], ["long $100 SOL 明天", "明天"], ["long -$100 SOL", "-"], ["long $100 SOL link", "link"], ["long $100 SOL isolated", "isolated"],
    ["thôi long 100$ SOL", "thôi"], ["hủy lệnh long 100$ SOL", "hủy"], ["dong lenh long 100$ SOL", "dong"], ["cho long 100$ SOL", "cho"], ["con long 100$ SOL", "con"], ["hôm qua tôi long 100$ SOL", "qua"],
    ["mot long 100$ SOL", "mot"], ["long $100 SOL ½", "½"], ["long $100 SOL ５", "５"], ["long $100 SOL open", "open"], ["at phoenix open long $100 SOL", "open"], ["long $100 SOL, open", "open"], ["long $100 SOL now open", "open"], ["long $100 SOL tp 5% and open", "open"], ["long $100 SOL; open at 9", "open"],
  ])("a word left over waits: %s", (s, word) => {
    const d = draft(s);
    // The card itself is there as before: only the placing by itself is gone.
    expect(d.status, JSON.stringify(d.errors)).toBe("draft");
    expect(d.autoPlace).toBe(false);
    expect(d.unread).toContain(word);
    expect(step(d)).toBeNull();
    expect(whyOrderWaits(d, { freshOrder: ID })).toContain(`"${word}"`);
  });

  it("a live draft waits the same way", () => {
    expect(step(draft("long $50 SOL 3x", { execution: "live" }), ID, true)).toEqual({ kind: "execute_order", orderId: ID });
    expect(step(draft("long $50 SOL 3x limit", { execution: "live" }), ID, true)).toBeNull();
  });

  it("a draft the model proposed waits, also when the words are plain", () => {
    const d = draft("long $100 SOL", { proposed: { symbol: "SOL", side: "long", size: { value: "100", unit: "usd_margin" } } });
    expect(d.status).toBe("draft");
    expect(step(d)).toBeNull();
    expect(whyOrderWaits(d, { freshOrder: ID })).toContain("not typed as one plain order");
  });
});

describe("the message", () => {
  const d = draft("long $100 SOL");
  const run = (path: string, id = 1): AccessEvent => ({ type: "run", path: `/api/copilot/${path}`, run: id }), cardOf = (id: number | null, orderId = ID): AccessEvent => ({ type: "order", orderId, run: id }), card = cardOf(1), to = (mode: AccessMode): AccessEvent => ({ type: "mode", mode });
  /** The chat after these events, and what it does with the card then. */
  const after = (start: AccessMode, ...events: AccessEvent[]) => {
    const s = events.reduce(accessReducer, startAccess(start));
    return pickAutoStep({ kind: "block", blockType: "order", version: 1, data: d }, s.mode, 0, { freshOrder: s.freshOrder });
  };
  it("the card of a message that was just sent with Full access on is placed", () => {
    expect(after("full-access", run("turn"), card)).toEqual({ kind: "execute_order", orderId: ID });
    expect(after("manual", to("full-access"), run("turn"), card)).toEqual({ kind: "execute_order", orderId: ID });
    // The card of the message just sent, although an Edit's card came in between.
    expect(after("full-access", run("edit"), run("turn", 2), cardOf(1, "ord_87654321"), cardOf(2))).toEqual({ kind: "execute_order", orderId: ID });
  });
  it.each<[string, AccessMode, AccessEvent[]]>([
    ["a Retry", "full-access", [run("turn"), cardOf(1, "ord_87654321"), run("retry", 2), cardOf(2)]],
    ["an Edit", "full-access", [run("edit"), card]],
    ["an answer to a question", "full-access", [run("answer"), card]],
    ["a second card in one run", "full-access", [run("turn"), cardOf(1, "ord_87654321"), card]],
    ["an Edit that is still answered when the next message goes out", "full-access", [run("edit"), run("turn", 2), card]],
    ["a message whose answer is overtaken by a Retry", "full-access", [run("turn"), run("retry", 2), card]],
    ["a card that belongs to no answer", "full-access", [run("turn"), cardOf(null)]],
    ["stopped before the turn ended", "full-access", [run("turn"), card, { type: "forget" }]],
    ["stopped before the card came", "full-access", [run("turn"), { type: "forget" }, card]],
    ["turned off and on again after the card came", "full-access", [run("turn"), card, to("manual"), to("full-access")]],
    ["a reload or an old chat: no run at all", "full-access", []],
    ["a card older than the last message", "full-access", [run("turn"), card, run("turn", 2)]],
    ["a message sent in Manual, Full access turned on later", "manual", [run("turn"), card, to("full-access")]],
    ["Full access turned on while Sigma answers", "manual", [run("turn"), to("full-access"), card]],
    ["turned off while Sigma answers, and on again", "full-access", [run("turn"), to("manual"), card, to("full-access")]],
    ["turned off and on again before the card came", "full-access", [run("turn"), to("manual"), to("full-access"), card]],
    ["turned off before the message went out, and on again", "full-access", [to("manual"), run("turn"), card, to("full-access")]],
  ])("waits: %s", (_, start, events) => { expect(after(start, ...events)).toBeNull(); });
  it("a card of a Retry, an Edit, a reload or an earlier message waits, and says that placing opens another order", () => {
    for (const fresh of [null, "ord_87654321", ""]) {
      expect(step(d, fresh), String(fresh)).toBeNull();
      expect(whyOrderWaits(d, { freshOrder: fresh })).toContain("this opens another one");
    }
    expect(pickAutoStep({ kind: "block", blockType: "order", version: 1, data: d }, "full-access", 0)).toBeNull();
  });
  it("data without the server's word waits: an older version, or a changed one", () => {
    for (const autoPlace of [undefined, null, 1, "true", false]) expect(step({ ...d, autoPlace }), String(autoPlace)).toBeNull();
    expect(step({ ...d, unread: ["later"] })).toBeNull();
  });
});
