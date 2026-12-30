// Which markets a card trades, read from the user's words (docs/specs/strategy-builder.md section 23): whole kinds ("all
// coins and stocks"), their number, what is added or left out, and what is no list at all. And the chat of 2026-12-30 in
// which "tất cả các mã, có stock và vàng ko?" left gold alone on the card.
import { COINS, MARKET_SYMBOLS, marketNames, STOCKS, TEMPLATES, type MarketSymbol } from "@4lpha/strategy-engine";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { tapCard, useTemplate } from "@/lib/lab/actions";
import { brief } from "@/lib/lab/brief";
import { draftFrom, type Proposal } from "@/lib/lab/check";
import { resetSimulatingForTest } from "@/lib/lab/client";
import { answer, apply, checked, locked, nextQuestion, type Draft } from "@/lib/lab/draft";
import { cardData, emptyLab, lastCard, put } from "@/lib/lab/state";
import { marketsOf, read } from "@/lib/lab/text";
import { buttonAnswer, ideas, labInstruction, runLabTool } from "@/lib/lab/tools";
import { loadSession, userTurn } from "@/lib/copilot/engine";
import type { ChatMessage } from "@/lib/llm";

const BOTH = MARKET_SYMBOLS.filter((x) => x !== "GOLD"), ALL = MARKET_SYMBOLS, MAJORS: readonly MarketSymbol[] = ["BTC", "ETH", "SOL"];
const inOrder = (list: Iterable<MarketSymbol>) => { const set = new Set(list); return MARKET_SYMBOLS.filter((x) => set.has(x)); };
const ready = (id: string) => useTemplate(emptyLab(), id)!.draft;
/** What the card trades: a list in one order, so that only its content counts. */
const on = (d: Draft) => (d.universe?.kind === "list" ? inOrder(d.universe.symbols) : d.universe);
const fresh = (text: string, args: Proposal = {}) => draftFrom(args, text, "c1");
const change = (text: string, args: Proposal = {}, base = ready("trend-rider")) => draftFrom(args, text, base.id, base);
const having = (symbols: readonly MarketSymbol[]): Draft => ({ ...ready("trend-rider"), universe: { kind: "list", symbols } });

describe("whole kinds of markets", () => {
  it.each([
    ["all coins and stocks", BOTH], ["all coins and all stocks", BOTH], ["tất cả coin và cổ phiếu", BOTH], ["tat ca coin va co phieu", BOTH], ["cả coin lẫn cổ phiếu", BOTH], ["trade coins and stocks", BOTH], ["crypto and stocks", BOTH],
    ["coins, gold and stocks", ALL], ["coin, vàng và cổ phiếu", ALL], ["all coins and gold", inOrder([...COINS, "GOLD"])], ["vàng và cổ phiếu", inOrder([...STOCKS, "GOLD"])], ["vang va co phieu", inOrder([...STOCKS, "GOLD"])],
    ["BTC and all stocks", inOrder(["BTC", ...STOCKS])], ["all coins plus NVDA and TSLA", inOrder([...COINS, "NVDA", "TSLA"])], ["majors and stocks", inOrder([...MAJORS, ...STOCKS])],
    ["all markets", ALL], ["run it on every market", ALL], ["chạy trên tất cả market", ALL], ["tất cả các mã", ALL], ["tat ca cac ma", ALL], ["mọi thị trường", ALL], ["all tickers", ALL], ["chọn tất cả markets khả dụng", ALL],
    ["all coins", COINS], ["all crypto", COINS], ["tất cả mã coin", COINS], ["all stock tickers", STOCKS],
  ] as [string, readonly MarketSymbol[]][])("%s", (text, want) => {
    expect(on(fresh(text)), "new card").toEqual(want); expect(on(change(text)), "changed card").toEqual(want);
    // Whatever the model sends along: every market, a scan of coins, or the three it had.
    for (const args of [{ markets: MARKET_SYMBOLS }, { markets: MAJORS }] as Proposal[]) expect(on(fresh(text, args)), JSON.stringify(args).slice(0, 30)).toEqual(want);
    if (want.some((x) => !COINS.includes(x as never))) expect(on(fresh(text, { scan: { top: 30, rankBy: "volume" } }))).toEqual(want);
  });
  it("their number is no other number of the card", () => {
    for (const [text, want] of [["all 30 coins", COINS], ["cả 30 coin", COINS], ["run it on 30 coins", COINS], ["chạy trên 30 coin", COINS], ["all 20 stocks", STOCKS], ["tất cả 20 cổ phiếu", STOCKS], ["all 51 markets", ALL], ["chạy cả 51 market", ALL], ["chạy 51 mã", ALL]] as const) { const d = change(text); expect(on(d), text).toEqual(want); expect(d.questions, text).toEqual([]); }
    // Another number, a limit or a ranking stays what it was.
    for (const text of ["all 25 coins", "trade 10 coins", "at most 30 coins", "max 20 stocks at once", "top 20 stocks"]) expect(change(text).questions.map((q) => q.id), text).toEqual([expect.stringMatching(/^number:/)]);
    const rsi = fresh("Buy all 30 coins when RSI is below 30, stop 5%", { stopPct: 5, conditions: [{ block: "rsi_level", params: { low: 30 }, words: "RSI is below 30" }] }); expect(on(rsi)).toEqual(COINS); expect(rsi.questions).toEqual([]); expect(rsi.entry[0]![0]!.condition.params.low).toBe(30);
  });
  it("without those that are left out", () => {
    for (const [text, want] of [["all markets except stocks", inOrder([...COINS, "GOLD"])], ["tất cả mã trừ cổ phiếu", inOrder([...COINS, "GOLD"])], ["all coins, no stocks", COINS], ["everything except stocks and gold", COINS], ["chạy tất cả trừ vàng", BOTH], ["all markets except BTC", ALL.filter((x) => x !== "BTC")], ["all coins and stocks but not gold", BOTH],
      ["tất cả coin và cổ phiếu trừ BTC, NVDA", BOTH.filter((x) => x !== "BTC" && x !== "NVDA")], ["all coins except the majors", COINS.filter((x) => !MAJORS.includes(x))]] as const) { expect(on(fresh(text)), text).toEqual(want); expect(on(change(text)), text).toEqual(want); }
  });
  it("only what stands in one list: a rule may name others", () => {
    const rule = { block: "price_vs_ma", params: { ma: "sma", period: 200 }, timeframe: "1d", symbol: "BTC", words: "BTC is above its 200 day SMA" };
    for (const markets of [COINS, undefined]) expect(on(fresh("Long all coins when BTC is above its 200 day SMA", { conditions: [rule], ...(markets ? { markets } : {}) }))).toEqual(COINS);
    for (const text of ["Long all coins when the US stock market opens", "Long all coins, only while the stock market is open", "mua tất cả coin khi thị trường chứng khoán Mỹ mở cửa", "long all coins when stocks rise"]) expect(on(fresh(text)), text).toEqual(COINS);
    expect(on(fresh("long BTC when all coins are up", { markets: ["BTC"] }))).toEqual(["BTC"]); expect(on(fresh("buy gold when stocks fall"))).toEqual(["GOLD"]); expect(fresh("long when the US stock market opens").universe).toBeNull();
    for (const text of ["cổ phiếu NVDA và TSLA", "stocks: NVDA, TSLA", "trade stocks, NVDA and TSLA"]) expect(on(fresh(text)), text).toEqual(["NVDA", "TSLA"]);
    expect(on(fresh("BTC and coins that move with it"))).toEqual(["BTC"]); expect(on(fresh("Long BTC and ETH, 10% on each coin"))).toEqual(["BTC", "ETH"]);
  });
  it("asks when the words do not tell", () => {
    const two = fresh("all coins, and I like NVDA"); expect(nextQuestion(two)).toMatchObject({ id: "markets", options: [{ label: "NVDA" }, { label: "All 30 coins" }, { label: "NVDA and all 30 coins" }] }); expect(on(answer(two, "markets", "both")!)).toEqual(inOrder([...COINS, "NVDA"]));
    const kinds = fresh("5 coin mạnh nhất và 5 cổ phiếu yếu nhất"); expect(kinds.questions.map((q) => q.id)).toContain("markets");
    // The model read all of them: that settles it.
    expect(on(fresh("all coins, and I like NVDA", { markets: [...COINS, "NVDA"] }))).toEqual(inOrder([...COINS, "NVDA"]));
  });
  it("Coinbase in capitals in a list of markets", () => {
    const names = (s: string) => marketsOf(read(s)).named.map((x) => x.symbol);
    expect([names("chỉ chạy NVDA, COIN và MSTR"), names("strategy for DOGE and COIN"), names("NVDA, COIN")]).toEqual([["NVDA", "COIN", "MSTR"], ["DOGE", "COIN"], ["NVDA", "COIN"]]);
    for (const s of ["MUA COIN MẠNH NHẤT", "LONG BTC AND EVERY COIN", "BTC và COIN mạnh nhất"]) expect(names(s), s).not.toContain("COIN");
  });
});

describe("changing the list of a card", () => {
  it("adds to it", () => {
    for (const [text, more] of [["add stocks", STOCKS], ["add all stocks", STOCKS], ["thêm cổ phiếu", STOCKS], ["chạy cả cổ phiếu", STOCKS], ["stocks too", STOCKS], ["also trade stocks", STOCKS], ["thêm vàng và cổ phiếu", ["GOLD", ...STOCKS]], ["them vang va co phieu", ["GOLD", ...STOCKS]], ["add gold and all stocks", ["GOLD", ...STOCKS]], ["add tech stocks", ["NVDA", "TSLA", "AAPL", "GOOGL", "AMZN", "MSFT", "META"]]] as [string, readonly MarketSymbol[]][]) expect(on(change(text)), text).toEqual(inOrder([...MAJORS, ...more]));
  });
  it("adds to all coins that stand on the card as a scan", () => {
    const scan = apply(ready("trend-rider"), { set: "universe", value: { kind: "scan", top: 30, rankBy: "volume" } }, "tap");
    for (const text of ["thêm vàng", "add gold"]) expect(on(change(text, {}, scan)), text).toEqual(inOrder([...COINS, "GOLD"]));
    expect(nextQuestion(change("có vàng ko?", {}, scan))?.text).toBe("Should it trade GOLD in place of All 30 coins, or both?"); expect(on(change("only gold", {}, scan))).toEqual(["GOLD"]);
    const five = apply(ready("trend-rider"), { set: "universe", value: { kind: "scan", top: 5, rankBy: "volume" } }, "tap"), asked = change("add NVDA", {}, five); expect(asked.universe).toEqual(five.universe); expect(nextQuestion(asked)).toMatchObject({ id: "markets", options: [{ label: "Only NVDA" }, { label: "Keep the scan" }] });
  });
  it("takes a kind out, and never leaves the opposite", () => {
    for (const text of ["remove the stocks", "remove all stocks", "bỏ cổ phiếu", "bỏ hết cổ phiếu", "bỏ tất cả cổ phiếu đi", "no stocks", "không chạy cổ phiếu nữa"]) { expect(on(change(text, {}, having(ALL))), text).toEqual(inOrder([...COINS, "GOLD"])); expect(on(change(text)), text).toEqual(MAJORS); }
    expect(on(change("bỏ vàng và cổ phiếu", {}, having(ALL)))).toEqual(COINS); expect(on(change("chỉ coin, không cổ phiếu", {}, having(ALL)))).toEqual(COINS);
    const empty = change("remove all coins"); expect(on(empty)).toEqual(MAJORS); expect(nextQuestion(empty)).toMatchObject({ id: "markets", options: [{ label: "All 20 stocks" }, { label: "Keep BTC, ETH, SOL" }] });
  });
  it("keeps the ones after 'except'", () => {
    for (const text of ["remove all coins except BTC and ETH", "bỏ tất cả coin trừ BTC, ETH"]) expect(on(change(text)), text).toEqual(["BTC", "ETH"]);
    for (const text of ["remove everything except BTC", "bỏ hết trừ BTC"]) expect(on(change(text, {}, having(ALL))), text).toEqual(["BTC"]);
    expect(on(change("bỏ hết cổ phiếu trừ NVDA", {}, having(ALL)))).toEqual(inOrder([...COINS, "GOLD", "NVDA"]));
  });
  it("puts one in the place of another", () => {
    for (const [text, want] of [["swap ETH for all stocks", ["BTC", "SOL", ...STOCKS]], ["đổi BTC thành cổ phiếu", ["ETH", "SOL", ...STOCKS]], ["đổi sang cổ phiếu", STOCKS], ["run it on stocks", STOCKS], ["chạy trên cổ phiếu", STOCKS], ["only stocks", STOCKS]] as [string, readonly MarketSymbol[]][]) expect(on(change(text)), text).toEqual(inOrder(want));
    const some = change("only stocks", {}, having(["BTC", "NVDA", "TSLA"])); expect(nextQuestion(some)).toMatchObject({ id: "markets", options: [{ label: "All 20 stocks" }, { label: "Only NVDA, TSLA" }] });
  });
  it("a no is a no, and 'don't remove' removes nothing", () => {
    for (const text of ["ko chạy cổ phiếu", "không được chạy cổ phiếu", "I won't trade stocks", "ko thêm cổ phiếu", "tắt hết cổ phiếu", "get rid of all stocks", "turn off all stocks", "dung chay co phieu"]) { expect(on(change(text)), text).toEqual(MAJORS); expect(on(change(text, {}, having(ALL))), text).toEqual(inOrder([...COINS, "GOLD"])); }
    for (const text of ["đừng bỏ cổ phiếu", "don't remove the stocks", "bỏ stop nhưng đừng bỏ cổ phiếu"]) expect(on(change(text, {}, having(ALL))), text).toEqual(ALL);
    // The words take them out and the model left them in: asked.
    const unsure = change("remove the stocks", { markets: ALL }, having(ALL)); expect(on(unsure)).toEqual(ALL); expect(nextQuestion(unsure)).toMatchObject({ id: "markets", options: [{ label: "GOLD and all 30 coins" }, { label: "Keep the markets it has" }] });
  });
  it("without plain words it needs the same list from the model, and asks when that is another one", () => {
    const text = "I would like my bot to have the entire set of US stocks in it, next to my coins"; expect(on(change(text))).toEqual(MAJORS); expect(on(change(text, { markets: inOrder([...MAJORS, ...STOCKS]) }))).toEqual(inOrder([...MAJORS, ...STOCKS]));
    const other = change("max 3 positions across all coins", { markets: ["BTC"], maxPositions: 3 }); expect(on(other)).toEqual(MAJORS); expect(nextQuestion(other)).toMatchObject({ id: "markets", options: [{ label: "All 30 coins" }, { label: "BTC" }, { label: "Keep BTC, ETH, SOL" }] }); expect(answer(other, "markets", "keep")!.universe).toEqual(other.universe);
    const first = fresh("all markets, hmm maybe not the gold thing", { markets: BOTH }); expect(on(first)).toEqual(BOTH);
  });
  it("besides is no except, and what no list here knows is a part without a rule", () => {
    for (const text of ["besides coins, also trade stocks", "ngoài coin thì chạy thêm cổ phiếu"]) expect(on(change(text, {}, having(COINS))), text).toEqual(BOTH);
    for (const text of ["all markets but stocks", "all markets minus stocks", "tất cả mã, không tính cổ phiếu"]) expect(on(fresh(text)), text).toEqual(inOrder([...COINS, "GOLD"]));
    const meme = fresh("tất cả coin trừ coin meme"); expect(on(meme)).toEqual(COINS); expect(meme.gaps.map((g) => g.words)).toEqual(["trừ coin meme"]);
  });
  it("one goes and another comes in the same message", () => {
    const mix = having(["BTC", "ETH", "NVDA", "TSLA"]); for (const text of ["bỏ cổ phiếu, thêm SOL", "bỏ cổ phiếu rồi thêm SOL"]) expect(on(change(text, {}, mix)), text).toEqual(MAJORS);
    expect(on(change("bỏ SOL, thêm tất cả cổ phiếu"))).toEqual(inOrder(["BTC", "ETH", ...STOCKS])); expect(on(change("giữ coin, thêm vàng"))).toEqual(inOrder([...MAJORS, "GOLD"])); expect(on(change("remove BTC, keep all stocks", {}, mix))).toEqual(inOrder(["ETH", "NVDA", "TSLA"])); expect(on(change("put all stocks in as well"))).toEqual(inOrder([...MAJORS, ...STOCKS]));
    for (const text of ["bỏ mấy con cổ phiếu đi", "bỏ tất cả cổ phiếu trong thẻ", "remove all stocks on the list", "no more stocks", "take the stocks out"]) expect(on(change(text, {}, having(ALL))), text).toEqual(inOrder([...COINS, "GOLD"]));
    for (const text of ["không short cổ phiếu", "don't hold stocks, close them at 16:00"]) expect(on(change(text, {}, having(ALL))), text).toEqual(ALL);
  });
  it("what an ordinary user typed in the last reading", () => {
    expect(on(change("cho tất cả cổ phiếu vào luôn"))).toEqual(inOrder([...MAJORS, ...STOCKS])); expect(on(change("bo co phieu them vang", {}, having(["BTC", "ETH", "NVDA", "TSLA"])))).toEqual(inOrder(["BTC", "ETH", "GOLD"]));
    for (const text of ["sao bỏ cổ phiếu rồi?", "sao không có cổ phiếu?"]) expect(on(change(text, {}, having(ALL))), text).toEqual(ALL);
    expect(on(change("bỏ cổ phiếu được không?", { markets: inOrder([...COINS, "GOLD"]) }, having(ALL)))).toEqual(inOrder([...COINS, "GOLD"]));
    expect(fresh("tất cả coin trừ memecoin").gaps.map((g) => g.words)).toEqual(["trừ memecoin"]); expect(nextQuestion(fresh("ngoài tất cả coin thì chạy cả vàng"))?.id).toBe("markets");
  });
  it("the last guard: a list of the model that the words did not give is asked, unless the message is nothing but a list", () => {
    const both = change("tao nghĩ là all coins with NVDA cho khỏe", { markets: [...COINS, "NVDA"] }); expect(on(both)).toEqual(inOrder([...COINS, "NVDA"]));
    // Haiku sent gold along with these words: they are plain, so they count.
    const rsi = { conditions: [{ block: "rsi_level", params: { low: 30 }, words: "RSI is below 30" }], stopPct: 5 }, plain = fresh("Buy all coins and stocks when RSI is below 30, stop 5%", { ...rsi, markets: ALL }); expect(on(plain)).toEqual(BOTH); expect(plain.questions).toEqual([]);
    const rule = fresh("mua BTC khi cổ phiếu tăng và vàng giảm", { markets: ["BTC"] }); expect(on(rule)).toEqual(["BTC"]); expect(rule.questions.map((q) => q.id)).not.toContain("markets");
    const odd = change("đem đống cổ phiếu ra khỏi đây giùm", { markets: inOrder([...COINS, "GOLD"]) }, having(ALL)); expect([ALL, inOrder([...COINS, "GOLD"])]).toContainEqual(on(odd)); if (on(odd) !== undefined && (on(odd) as readonly string[]).length === ALL.length) expect(nextQuestion(odd)?.id).toBe("markets");
    expect(on(fresh("mua BTC và mấy cổ phiếu công nghệ"))).toEqual(inOrder(["BTC", "NVDA", "TSLA", "AAPL", "GOOGL", "AMZN", "MSFT", "META"]));
    for (const text of ["all coins except meme coins", "bank stocks"]) expect(fresh(text).gaps, text).toHaveLength(1);
  });
  it("adds no stocks to a scan of five", () => { const five = apply(ready("trend-rider"), { set: "universe", value: { kind: "scan", top: 5, rankBy: "volume" } }, "tap"), d = change("add stocks", {}, five); expect(d.universe).toEqual(five.universe); expect(nextQuestion(d)).toMatchObject({ id: "markets", options: [{ label: "All 20 stocks" }, { label: "Keep the scan" }] }); });
  it("vâng without accents is not gold", () => { for (const text of ["vang va them stop 5%", "ok vang va doi sang 1h", "vang, them stop 5%"]) expect(on(change(text)), text).toEqual(MAJORS); });
  it("leaves it alone when a kind is only spoken of", () => {
    for (const text of ["close all stocks at the US close", "sell all coins when RSI is above 70", "close if any coin drops 10%", "chỉ mua khi coin trên EMA 50", "only buy when the coin is above its EMA 50", "10% per coin", "mỗi coin 10% vốn", "never buy coins that fell 10%", "not everything but the session", "remove everything except the RSI", "are stocks supported?", "can it trade stocks?", "max 1 position in any coin", "never risk more than 1% in any coin", "cả thị trường đỏ thì đừng vào lệnh", "buy every market dip", "add stock hours", "đặt stop 5% cho tất cả coin", "stop 5% on BTC and all stocks", "trade coins with a 5% stop", "only buy coins above EMA 50", "đổi coin mỗi ngày"]) { const d = change(text); expect(on(d), text).toEqual(MAJORS); expect(d.questions.map((q) => q.id), text).not.toContain("markets"); }
    expect(on(change("run it on everything you have", { markets: MARKET_SYMBOLS }))).toEqual(ALL); expect(on(change("run it on everything you have"))).toEqual(MAJORS);
  });
});

describe("what the card says", () => {
  it("names a long list by its kinds", () => {
    const say = (list: readonly MarketSymbol[], vi = false) => marketNames(inOrder(list), vi);
    expect([say(ALL), say(BOTH), say([...COINS, "GOLD"]), say([...MAJORS, ...STOCKS]), say(COINS.filter((x) => x !== "BTC")), say(["NVDA", "BTC"])]).toEqual(["All 51 markets", "All 30 coins and all 20 stocks", "GOLD and all 30 coins", "BTC, ETH, SOL and all 20 stocks", "All coins except BTC", "BTC, NVDA"]); expect(say(["kPEPE"])).toBe("kPEPE");
    expect([say(ALL, true), say(BOTH, true)]).toEqual(["Cả 51 thị trường", "Cả 30 coin và cả 20 cổ phiếu"]);
  });
  it("and so do the few lines in the chat", () => {
    const first = (list: readonly MarketSymbol[]) => brief(cardData(put(emptyLab(), having(inOrder(list)))))[0]!.text;
    expect(first(BOTH)).toMatch(/^All 30 coins and all 20 stocks when /); expect(first(COINS.filter((x) => !["BTC", "ETH", "SOL", "XRP", "DOGE"].includes(x)))).toMatch(/^All coins except BTC, ETH, SOL, XRP, DOGE when /);
    expect(first([...COINS.slice(0, 9), ...STOCKS])).toMatch(/^29 markets when /); expect(first(COINS.slice(0, 9))).toMatch(/^9 markets when /);
  });
  it("a volume rule offers to stay with the coins", () => {
    const d = change("all markets", {}, ready("volume-burst")), q = nextQuestion(d)!; expect(q.options.map((o) => o.label)).toEqual(["Trade only the 30 coins", "Remove this rule"]);
    const coins = answer(d, q.id, "coins")!; expect(on(coins)).toEqual(COINS); expect(checked(coins).ok).toBe(true); expect(locked(coins)).toBeNull();
    // Nothing but gold, as in the chat below: there is no coin to stay with.
    const gold = change("only gold", {}, ready("volume-burst")), ask = nextQuestion(gold)!; expect(ask.options.map((o) => o.label)).toEqual(["Trade all 30 coins instead", "Remove this rule"]); expect(on(answer(gold, ask.id, "coins")!)).toEqual(COINS);
  });
  it("its name goes along with its markets, unless it was picked", () => {
    const first = fresh("Buy all coins when RSI is below 30", { conditions: [{ block: "rsi_level", params: { low: 30 }, words: "RSI is below 30" }] }); expect(change("only gold", {}, first).name).not.toBe(first.name); expect(change("only gold", {}, first).name).toContain("GOLD"); expect(change("all markets").name).toBe("Trend Rider");
  });
});

describe("the ready strategies", () => {
  it("are offered for a kind of market, and only where they can run", () => {
    const of = (text: string, opened = false) => ideas(emptyLab(), text, "en", opened).templates;
    for (const text of ["gợi ý chiến lược cho NVDA", "ideas for gold", "strategy ideas for stocks", "ideas for all markets"]) expect(of(text).map((x) => x.id), text).not.toContain("volume-burst");
    expect(of("strategy ideas for stocks")[0]!.facts).toMatch(/^20 markets/); expect(of("ideas for XRP").map((x) => x.id)).toContain("volume-burst"); expect(of("strategies", true)).toHaveLength(TEMPLATES.length);
  });
  it("one is taken by its name, with other candles, and its markets are named when asked", async () => {
    const text = "thử volume burst trong khung 15m đi, trade đc những mã nào?"; expect(labInstruction(text, false)?.text).toMatch(/takes the ready strategy Volume Burst\. Call draft_custom_strategy/);
    for (const other of ["Volume Burst 15m đi", "let's go with Turtle Daily", "chạy thử Squeeze Break cho t"]) expect(labInstruction(other, false)?.text, other).toMatch(/takes the ready strategy/);
    for (const other of ["what does Trend Rider do?", "Trend Rider của tôi sao rồi", "so sánh Trend Rider với Turtle Daily", "I want to know about Trend Rider", "không muốn Trend Rider nữa", "run something other than Trend Rider", "dừng Trend Rider"]) expect(labInstruction(other, false)?.text ?? "", other).not.toMatch(/takes the ready strategy/);
    expect(labInstruction("run Trend Rider on 1h", true, [], true, ["Trend Rider"])?.text ?? "").not.toMatch(/takes the ready strategy/);
    const labState = emptyLab(), r = await runLabTool({ messages: [{ role: "user", content: text }], labState }, "draft_custom_strategy", { timeframe: "15m" }, () => {}, { now: text, clean: (x) => x, first: true }), d = lastCard(labState)!.draft;
    expect([d.name, d.timeframe, locked(d)]).toEqual(["Volume Burst", "15m", null]); expect(r.say).toMatch(/Các mã: BTC, ETH, SOL, ZEC, HYPE, NEAR, PUMP, ENA, ONDO\.$/);
  });
});

describe("the chat in which gold was left alone", () => {
  const said = (text: string): ChatMessage[] => [{ role: "user", content: text }];
  const LONG = "tôi muốn chọn tất cả các mã, có stock và vàng ko?";
  const stuck = async () => {
    const labState = emptyLab(); put(labState, { ...ready("volume-burst"), timeframe: "15m" }); labState.count = 1;
    const r = await runLabTool({ messages: said(LONG), labState }, "change_custom_strategy", { markets: MARKET_SYMBOLS, timeframe: "15m", direction: "both" }, () => {}, { now: LONG, clean: (x) => x, first: true });
    return { labState, r };
  };
  it("the question changes the card to all of them, and the model hears what the card is now", async () => {
    expect(labInstruction(LONG, true)?.text).toMatch(/Then call change_custom_strategy/); expect(labInstruction("phân tích tất cả coin", true)).toBeNull();
    const { labState, r } = await stuck(); expect(on(lastCard(labState)!.draft)).toEqual(ALL);
    expect(JSON.parse(r.out)).toEqual({ card: "shown", markets: "All 51 markets", candles: "15m", waitingFor: "Volume spike: there is no volume series for stocks and gold." });
    expect(r.say).toBe("Đã sửa thẻ, giờ chạy trên cả 51 thị trường. Còn một câu hỏi trên thẻ, trả lời xong thì nút Simulate mới bật.");
  });
  it("code says why the button is off", async () => {
    const { labState } = await stuck(), vi = [...said(LONG), ...said("simulate")];
    expect(buttonAnswer(labState, "simulate", vi)).toBe('Nút Simulate chưa bật vì thẻ còn một câu hỏi: "Volume spike: there is no volume series for stocks and gold." Bấm "Trade only the 30 coins" hoặc "Remove this rule" trên thẻ, hoặc nhắn câu trả lời vào đây.');
    for (const text of ["t ko thấy nút simulate trên thẻ", "chạy mô phỏng đi", "nút simulate đâu?"]) expect(buttonAnswer(labState, text, said(text)), text).toMatch(/^Nút Simulate chưa bật/);
    for (const text of ["where is the simulate button?", "can't find the simulate button", "I don't see simulate", "simulate it", "the run button is greyed out"]) expect(buttonAnswer(labState, text, said(text)), text).toMatch(/^Simulate is off because the card still has a question/);
    // Everything else is the model's: a change, an order, another simulation, how it works.
    for (const text of ["make it 3x and simulate", "simulate it on ETH too", "simulate a $100 long on BTC", "how are my simulations doing?", "stop my simulation", "how does the simulate button work?", "nút stop đâu", "thêm vàng", "bấm simulate rồi mà ko thấy lệnh nào", "where do I see my simulate results", "simulate trên coin thôi, ko cần cổ phiếu", "button run is missing, remove the volume rule"]) expect(buttonAnswer(labState, text, said(text)), text).toBeNull();
    const { draft } = lastCard(labState)!; tapCard(labState, draft.id, draft.version, { action: "answer", question: nextQuestion(draft)!.id, option: "coins" }); expect(locked(lastCard(labState)!.draft)).toBeNull();
    expect(buttonAnswer(labState, "simulate", vi)).toBeNull(); expect(buttonAnswer(labState, "t ko thấy nút simulate", said("t ko thấy nút simulate"))).toMatch(/^Thẻ đã chạy được/); expect(buttonAnswer(emptyLab(), "simulate", vi)).toBeNull();
    const gap = emptyLab(); put(gap, fresh("Buy BTC when RSI is below 30 and the news is good", { conditions: [{ block: "rsi_level", params: { low: 30 }, words: "RSI is below 30" }], unsupported: ["the news is good"] })); expect(buttonAnswer(gap, "simulate", said("simulate"))).toMatch(/^Simulate is off because Sigma Lab has no rule for ".*news/);
  });
  describe("in a whole turn", () => {
    let simulating = true;
    beforeEach(() => { vi.stubEnv("LAB_ENABLED", "1"); vi.stubEnv("LAB_URL", "http://lab.test"); vi.stubEnv("LAB_TOKEN", "t".repeat(40)); resetSimulatingForTest(); vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ data: { simulating, publishing: true } }), { headers: { "content-type": "application/json" } })); });
    afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); resetSimulatingForTest(); });
    const talk = async (id: string, text: string) => {
      const session = await loadSession(id), out: string[] = []; let asked = 0; session.labCards = true; session.labState = (await stuck()).labState;
      await userTurn(session, text, { chat: async () => { asked++; return { content: "from the model", toolCalls: [] }; } } as never, {} as never, (e) => { if (e.type === "text_delta") out.push(e.text); }); return { asked, text: out.join("") };
    };
    it("no model is asked for it, and none of it where nothing is simulated", async () => {
      expect(await talk("button0001", "t ko thấy nút simulate trên thẻ")).toEqual({ asked: 0, text: expect.stringMatching(/^Nút Simulate chưa bật/) });
      simulating = false; resetSimulatingForTest(); expect((await talk("button0002", "t ko thấy nút simulate trên thẻ")).asked).toBeGreaterThan(0); simulating = true;
    });
  });
});
