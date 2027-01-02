// The name a user gives a strategy is the one it gets, in the chat and in public (operator, 2 January 2027).
import { describe, expect, it } from "vitest";
import { draftFrom, type Proposal } from "@/lib/lab/check";
import { nameFor, rowsOf, type Draft } from "@/lib/lab/draft";
import { tapCard } from "@/lib/lab/actions";
import { nameIn, withoutName } from "@/lib/lab/name";
import { emptyLab, lastCard, put } from "@/lib/lab/state";
import { labInstruction, runLabTool } from "@/lib/lab/tools";

const c = (block: string, params: Record<string, unknown>, words: string) => ({ block, params, words });
const lines = (d: Draft) => rowsOf(d).map((r) => `${r.label}: ${r.text}`).join("\n");
const name = (s: string, given?: string) => nameIn(s, given)?.name;

describe("a name in the user's words", () => {
  it.each([
    ["Create a strategy called Funding Fade. Markets: SOL", "Funding Fade"], ["Create a strategy called Layer 1 Spread. Markets: SOL, SUI", "Layer 1 Spread"], ["make a bot named \"Rock and Roll\" that buys BTC", "Rock and Roll"],
    ["a strategy called Dip Hunter that buys SOL when RSI is below 30", "Dip Hunter"], ["buy BTC when RSI is below 30, call it Moon Boy and use 5x", "Moon Boy"], ["rename it to Funding Fade", "Funding Fade"], ["rename this strategy to funding fade please", "Funding fade"],
    ["change the name to Gold Trend", "Gold Trend"], ["Name: Meme Swing. Markets: DOGE", "Meme Swing"], ["a strategy called Scalp BTC 15m when RSI is below 30", "Scalp BTC"], ["with the name Night Owl, buy ETH", "Night Owl"],
    ["tạo chiến lược tên là Vàng Xu Hướng, mua vàng khi giá trên EMA 50", "Vàng Xu Hướng"], ["tạo chiến lược tên Gold Trend, mua vàng", "Gold Trend"], ["đổi tên thành Funding Fade", "Funding Fade"], ["đổi tên nó thành Funding Fade nhé", "Funding Fade"],
    ["đặt tên cho chiến lược này là Bắt Đáy khi giảm", "Bắt Đáy"], ["doi ten thanh Funding Fade di", "Funding Fade"], ["gọi nó là Cú Đêm", "Cú Đêm"],
  ])("%s", (s, want) => { expect(name(s)).toBe(want); });
  it.each(["buy the coin called SOL", "call it a day", "đặt tên giúp tôi", "đổi tên đi", "don't rename it to Moon Boy", "buy BTC when RSI is below 30", "so-called smart money", "the strategy is called off", "name a few coins", "what is it called?", "tên nào hay"])("no name: %s", (s) => { expect(name(s) ?? null).toBeNull(); });
  it("the model tells where a name without quotes ends, and never what it is", () => {
    expect(name("a strategy called Moonshot SOL long when RSI is below 30", "Moonshot")).toBe("Moonshot");
    expect(name("buy BTC when RSI is below 30", "Moonshot")).toBeUndefined(); expect(name("a strategy called Dip Hunter. Buy SOL", "Golden Goose")).toBe("Dip Hunter");
  });
  it("only what may stand in public", () => {
    expect(name("call it \"Dip & Rip!\"")).toBe("Dip Rip"); expect(name("call it \"visit https://x.co/abc now\"")).not.toMatch(/[:/.]/);
    expect(nameIn("call it Sigma Official")).toMatchObject({ name: null, why: "reserved" });
    const long = name("call it \"The Very Long Name Of A Strategy That Does Not End Here\"")!; expect(long.length).toBeLessThanOrEqual(40); expect(long).toMatch(/^The Very Long Name/);
  });
  it("goes out of the message whole", () => {
    const s = "Create a strategy called Layer 1 Spread. Markets: SOL, SUI"; expect(withoutName(s, nameIn(s)!)).toBe("Create a strategy. Markets: SOL, SUI");
    const v = "đổi tên thành Funding Fade"; expect(withoutName(v, nameIn(v)!)).toBe("");
  });
});

describe("the name on the card", () => {
  const text = "Create a strategy called Crypto Stocks Follow BTC 20. Markets: COIN, MSTR. 1h candles, long only. Buy when RSI is below 30. Stop loss 3%.";
  const args: Proposal = { name: "Crypto Stocks Follow BTC 20", markets: ["COIN", "MSTR"], timeframe: "1h", direction: "long", stopPct: 3, conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")] };
  it("is the user's, and its words are no rule, number or market", () => {
    const d = draftFrom(args, text, "c1");
    expect(d.name).toBe("Crypto Stocks Follow BTC 20"); expect(d.universe).toEqual({ kind: "list", symbols: ["COIN", "MSTR"] }); expect([d.questions, d.gaps]).toEqual([[], []]);
    // The same card without a name has the same rules.
    const plain = draftFrom({ ...args, name: undefined }, text.replace(" called Crypto Stocks Follow BTC 20", ""), "c1"); expect(lines(plain)).toBe(lines(d)); expect(plain.name).toBe(nameFor(plain));
  });
  it("tells the market when nothing else does", () => {
    const d = draftFrom({ name: "Gold Trend", markets: ["GOLD"], timeframe: "1h", direction: "long", stopPct: 1, conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")] }, "Create a strategy called Gold Trend, buy when RSI is below 30 on 1h, stop 1%", "c1");
    expect(d.name).toBe("Gold Trend"); expect(d.universe).toEqual({ kind: "list", symbols: ["GOLD"] });
  });
  it("stays when rules change, and changes alone", () => {
    const d = draftFrom(args, text, "c1"), more = draftFrom({ leverage: 3 }, "use 3x leverage", "c1", d); expect(more.name).toBe(d.name); expect(more.changes.map((x) => x.label)).not.toContain("Name");
    for (const [say, given] of [["đổi tên thành Funding Fade", { name: "Funding Fade" }], ["rename it to Funding Fade", {}]] as const) {
      const next = draftFrom(given, say, "c1", d); expect(next.name).toBe("Funding Fade"); expect(next.changes).toEqual([{ label: "Name", before: "Crypto Stocks Follow BTC 20", after: "Funding Fade" }]); expect(lines(next)).toBe(lines(d)); expect([next.questions, next.gaps]).toEqual([[], []]);
    }
  });
  it("a name that code gave goes along with the markets and is no change", () => {
    const d = draftFrom({ ...args, name: undefined }, text.replace(" called Crypto Stocks Follow BTC 20", ""), "c1"), next = draftFrom({ markets: ["NVDA"] }, "only NVDA", "c1", d);
    expect(next.name).toBe(nameFor(next)); expect(next.name).not.toBe(d.name); expect(next.changes.map((x) => x.label)).not.toContain("Name");
  });
  it("of another strategy is only spoken of", () => {
    const d = draftFrom(args, text, "c1"); expect(draftFrom({ leverage: 3 }, "use 3x leverage like the strategy called Moon Boy", "c1", d).name).toBe(d.name);
    expect(name("give me the strategy called Trend Rider")).toBeUndefined(); expect(name("call it Trend Rider")).toBe("Trend Rider");
  });
  it("was said one message earlier", () => {
    const d = draftFrom({ markets: ["BTC"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")] }, "BTC when RSI is below 30", "c1", undefined, "make me a strategy called Night Owl");
    expect(d.name).toBe("Night Owl");
  });
});

describe("a name in the chat", () => {
  const run = async (text: string, args: object, base: Draft, saved = false) => {
    const s = { messages: [{ role: "user", content: text }], labState: emptyLab(), labOwner: "O".repeat(43) } as never as Parameters<typeof runLabTool>[0]; s.labState.count = 1;
    const card = put(s.labState, base); if (saved) card.saved = { owner: "O".repeat(43), strategy: "s_1", version: 1, latest: 1, run: { id: "r_1" } } as never;
    const sent: unknown[] = [], r = await runLabTool(s, "change_custom_strategy", args as never, (e) => { sent.push(e); }, { now: text, clean: (x) => x, first: true });
    return { ...r, name: lastCard(s.labState)!.draft.name, cards: sent.length };
  };
  const base = () => draftFrom({ markets: ["BTC"], direction: "long", timeframe: "1h", stopPct: 3, conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")] }, "Long BTC on 1h when RSI is below 30, stop 3%", "c1");
  it("changes at the first try, without rules being told again", async () => {
    const r = await run("đổi tên thành Cú Đêm", { name: "Cú Đêm" }, base()); expect(r.out).not.toContain("retry"); expect([r.name, r.cards, r.say]).toEqual(["Cú Đêm", 1, "Đã đổi tên thành Cú Đêm, luật giữ nguyên."]);
    expect((await run("rename it to Night Owl", {}, base(), true)).say).toBe("It is called Night Owl now, with the same rules. Press Save changes on the card to keep the new name.");
  });
  it("one that may not stand in public is refused in words, and the card stays", async () => {
    const r = await run("call it Sigma Official", { name: "Sigma Official" }, base()); expect([r.name, r.cards]).toEqual([nameFor(base()), 0]); expect(r.say).toMatch(/reserved/); expect(r.out).toMatch(/reserved/);
    const both = await run("call it 4lpha Best and use 3x leverage", { name: "4lpha Best", leverage: 3 }, base()); expect(both.cards).toBe(1); expect(both.say).toMatch(/That name cannot be used/);
  });
  it("is taken for the card in hand", () => {
    for (const text of ["đổi tên thành Funding Fade", "rename it to Gold Trend", "call it Buy The Dip", "đặt tên cho nó là Cú Đêm"]) { expect(labInstruction(text, true)?.text ?? "", text).toMatch(/change_custom_strategy with name/); expect(labInstruction(text, false)?.text ?? "", text).not.toMatch(/with name/); }
    for (const text of ["how is the strategy called Moon Boy doing?", "what is it called?", "show me the strategy called Moon Boy"]) expect(labInstruction(text, true, [], true)?.text ?? "", text).not.toMatch(/with name/);
  });
  it("a tap keeps it", () => {
    const s = emptyLab(); s.count = 1; const card = put(s, draftFrom({ name: "Night Owl" }, "call it Night Owl", "c1", base()));
    const after = tapCard(s, card.draft.id, card.draft.version, { action: "leverage", leverage: 3 } as never)!.card; expect(after.name).toBe("Night Owl"); expect(after.changes.map((x) => x.label)).not.toContain("Name");
  });
  it("a long message takes no time", () => { const t = performance.now(); nameIn("strategy name đổi tên the ".repeat(4_000)); nameIn(`call it ${"a b ".repeat(20_000)}`); expect(performance.now() - t).toBeLessThan(1_000); });
});
