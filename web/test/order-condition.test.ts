// An order opens at once and knows only side, market, amount, leverage, price, stop and target. A sentence with a chart
// condition, a candle size, a session or another way out must never become one with that part gone.
import { afterEach, describe, expect, it, vi } from "vitest";
import { declined, parseOrderText } from "@/lib/copilot/order/parse";
import { isStandingRule } from "@/lib/copilot/order/standing";
import { labInstruction } from "@/lib/lab/tools";
import type { LlmClient } from "@/lib/llm";
import MARKETS from "@/fixtures/markets.json";
import STRATEGIES from "@/fixtures/strategies.json";
import type { PlaneReads } from "@/lib/copilot/engine";

const SYMBOLS = ["BTC", "ETH", "SOL", "HYPE", "NVDA", "SPY", "TSLA", "GOLD", "NEAR"];
const isOrder = (s: string) => parseOrderText(s, SYMBOLS).isOrder;

const WITH_AMOUNT = [
  "Long $100 BTC 1h above the 50 EMA, stop 2%", "Mua 100$ BTC khung 4h vào thứ hai, cắt lỗ 5%", "Long $100 SOL on oversold RSI, stop 3%", "Buy $100 ETH during the US session, stop 2%", "Long $100 BTC above the EMA, stop 2%",
  "Long $50 SOL on a bullish engulfing, stop 2%", "Buy $200 BTC at support, stop 3%", "Short $100 ETH into resistance, stop 2%", "Long $100 BTC with volume picking up, stop 2%", "Mua 100$ SOL phiên Á, cắt lỗ 2%", "Mua 100$ BTC theo xu hướng tăng, cắt lỗ 3%",
  "mua 100$ btc khung 4h rsi thap, cat lo 3%", "Sell $50 BTC off the upper band, stop 2%", "RSI oversold, long $100 BTC", "long $100 BTC, RSI oversold", "long $100 SOL green candle", "long $100 BTC H4, sl 3%", "mua 100$ SOL đáy cao dần",
  // A phrase that starts like a condition and names nothing an order has.
  "long $100 BTC on CPI", "long $100 BTC at the lows", "long $100 BTC into weakness", "mua 100$ BTC ở vùng đáy", "mua 100$ BTC theo sóng", "long $100 BTC with tight stops",
  // A way out, or a time, that an order would lose.
  "long $100 BTC, close when RSI is overbought", "Long $100 BTC, close at the US open", "long $100 BTC, trailing stop 5%", "long $100 BTC, move stop to breakeven", "long $100 BTC, take profit at resistance", "long $100 BTC, cắt lỗ dưới đáy gần nhất",
  "short $100 ETH, close at the end of the day", "long $100 BTC, đóng cuối ngày", "long $100 BTC for a week", "hold $100 long BTC overnight", "long $100 BTC, exit on Friday", "mua 100$ BTC cuối tuần",
  "long $100 SOL, cut it if it dumps", "short $100 SOL, cover if it pumps", "long $100 SOL on a better entry", "long $100 SOL, stop loss 5% above entry",
  // A distance in dollars is no price: a stop "$5 below entry" is not a stop at 5.
  "long $100 SOL 1x sl $5 below entry", "short $100 BTC tp 2000 below entry",
  // What comes after "it's" says nothing about the condition before it.
  "long $100 SOL on the next red candle it's better", "long $100 SOL on oversold RSI it's a good setup", "long $100 SOL at a lower price it's too high", "short $100 ETH it's at resistance", "long $100 SOL while it's oversold", "long $100 SOL the moment it's oversold", "long $100 SOL as soon as it's oversold", "long $100 SOL on the next red candle because it's better",
];
const WITHOUT = [
  "Long BTC 1h above the 50 EMA, stop 2%, take profit 5%", "Short BTC 4h below the 200 EMA, stop 3%", "Mua BTC khung 4h vào thứ hai, cắt lỗ 5%", "Long SOL 4h on oversold RSI, stop 3%", "Long BTC 4h golden cross, stop 5%", "Long HYPE 4h trend following, trailing stop 8%", "Long BTC khung 15m phiên Mỹ, cắt lỗ 1%",
  "Buy TSLA at the US open, stop 1%, close after 2 hours", "Long ETH on strength, stop 3%", "Mua SOL kiểu lướt sóng, cắt lỗ 2%", "Short SOL or NEAR, whichever fell more over 3 days, stop 5%, target 10%", "Long BTC when it feels right",
];
const ORDERS = [
  "Long $100 BTC with 10% stop loss", "short 2 SOL at 5x, take profit 8%", "Mua 100$ BTC cắt lỗ 5%", "Long BTC with 2% stop", "Mua BTC cắt lỗ 5%", "mua giúp mình SOL nhé", "long DOGE",
  // Reasons for opening now.
  "Long $100 BTC, RSI looks low", "BTC looks oversold, long $100 BTC, sl 4%", "Short $100 ETH, it just broke support, stop 3%", "ETH vừa thủng hỗ trợ, short 100$ ETH, cắt lỗ 3%", "long $100 SOL vì RSI đang thấp", "Long $100 BTC, breakout confirmed, sl 3%", "long $100 BTC, thấy nến đẹp quá",
  "long $100 BTC because the trend is up", "buy the dip, long $100 SOL", "Good morning, long $100 BTC with 5% stop", "chào buổi sáng, mua 100$ SOL",
  // Where, with what, and how.
  "long $100 BTC in my account", "Long 0.5 ETH on Phoenix at market", "short $200 SOL with max leverage", "long $100 on btc", "mua 100$ SOL ở giá thị trường", "mua 100 usdc SOL với đòn bẩy 3x", "long $100 BTC at the current price with a 4% stop loss and 8% take profit", "long $100 BTC to the moon", "Vào lệnh long BTC 100$ x5, sl 3%, tp 9%",
  "long $100 SOL stop loss 5% below entry", "long $100 SOL with stop loss 5% from entry", "short $100 SOL, stop 5% above entry, take profit 10% below entry", "long $100 ETH with entry at 3500", "long $100 SOL with default leverage", "long $100 SOL on my main account", "long $100 SOL it is oversold", "long $100 SOL, it's at support", "long $100 SOL because it's cheap", "long $100 SOL, cover me", "long $100 SOL stop loss 5 percent below entry",
];
/** The user says not to. */
const DECLINED = ["don't long $100 BTC", "I don't want to long $100 BTC", "never short $100 BTC", "I won't short $100 BTC", "not going to long $100 SOL", "đừng long 100$ SOL", "không long 100$ SOL", "khong long 100$ SOL nua", "tôi không muốn long 100$ SOL", "chưa long 100$ SOL vội"];

describe("an order with a condition in it", () => {
  it.each(WITH_AMOUNT)("never opens: %s", (s) => { expect(isStandingRule(s)).toBe(true); expect(isOrder(s)).toBe(false); });
  it.each(WITHOUT)("goes to Sigma: %s", (s) => { expect(isOrder(s)).toBe(false); });
  it.each(ORDERS)("is an order: %s", (s) => { expect(isStandingRule(s)).toBe(false); expect(isOrder(s)).toBe(true); });
  it.each(DECLINED)("is refused: %s", (s) => { expect(declined(s)).toBe(true); expect(isOrder(s)).toBe(false); });
  it.each(["I don't want to wait, long $100 SOL", "long $100 SOL, I don't need a stop loss", "long 100$ SOL không cắt lỗ", "đúng rồi long 100$ SOL", ...ORDERS])("is not refused: %s", (s) => { expect(declined(s)).toBe(false); expect(isOrder(s)).toBe(true); });
  it.each([["long BTC $40 x2", "40", "2"], ["long BTC $40 x 2", "40", "2"], ["long SOL $50 x3, stop loss 5%", "50", "3"], ["short ETH $25x4", "25", "4"], ["short btc 100$ 10x with sl 2% tp 4%", "100", "10"], ["long SOL 5x 100 usdc", "100", "5"], ["long BTC 100$ x5", "100", "5"], ["long sol $100 5 x", "100", "5"]])("amount and leverage stay apart: %s", (s, size, leverage) => {
    const f = parseOrderText(s, SYMBOLS).fields; expect([f.size?.value, f.size?.unit, f.leverage]).toEqual([size, "usd_margin", leverage]);
  });
  it("a dollar amount that touches a bare x is neither amount nor leverage", () => { for (const s of ["long BTC $40x", "long $5x SOL"]) { const f = parseOrderText(s, SYMBOLS).fields; expect([s, f.size, f.leverage]).toEqual([s, undefined, undefined]); } });
  it("a market the caller knows is a market", () => { expect(parseOrderText("long $100 on FARTCOIN", [...SYMBOLS, "FARTCOIN"]).isOrder).toBe(true); });
  it("Sigma Lab is told of a rule, not of a question that names a time", () => {
    expect(labInstruction("Long $100 SOL on oversold RSI, stop 3%", false)?.text).toMatch(/draft_custom_strategy/);
    for (const s of ["Is it good to buy in the evening?", "có nên mua buổi tối không", "should I short during the US session?"]) expect(labInstruction(s, false), s).toBeNull();
  });
});

describe("NEAR is a coin and a word", () => {
  it.each(["short 20 NEAR at 3x, tp 5%", "short 20 near at 3x", "SHORT 20 NEAR AT 3X", "buy $50 NEAR with a 5% stop", "long $100 near now"])("order: %s", (s) => { expect(isStandingRule(s)).toBe(false); expect(isOrder(s)).toBe(true); });
  it.each(["long $100 NEAR at support", "long $100 BTC near the bottom", "LONG $100 BTC NEAR THE BOTTOM", "long $100 NEAR near the bottom"])("rule: %s", (s) => { expect(isStandingRule(s)).toBe(true); expect(isOrder(s)).toBe(false); });
});

describe("the whole turn", () => {
  afterEach(() => vi.unstubAllEnvs());
  /** A model that tries to make an order of whatever it gets. */
  const eager = () => { let calls = 0; const client: LlmClient = { async chat() { return calls++ ? { content: "Done.", toolCalls: [] } : { content: "", toolCalls: [{ id: "t1", name: "draft_order", arguments: JSON.stringify({ symbol: "SOL", side: "long", size: { value: "100", unit: "usd_margin" } }) }] }; } } as LlmClient; return { client, calls: () => calls }; };
  /** Markets of its own: the app's plane reads the live market list. */
  const plane = { sample: true, markets: async () => MARKETS.data, strategies: async () => STRATEGIES.data, funding: async () => null, candles: async () => null } as unknown as PlaneReads;
  const turn = async (lab: string, text: string) => {
    vi.stubEnv("LAB_ENABLED", lab);
    const { getSession, userTurn } = await import("@/lib/copilot/engine");
    const s = getSession(`cond-${lab}-${text.replace(/[^a-z0-9]/gi, "")}`.slice(0, 60)) as ReturnType<typeof getSession> & { labCards?: boolean }; if (lab === "1") s.labCards = true;
    const ev: { type: string; blockType?: string; data?: { status?: string; autoPlace?: boolean } }[] = [], m = eager();
    await userTurn(s, text, m.client, plane, (e) => ev.push(e as (typeof ev)[number]));
    expect(m.calls()).toBeGreaterThan(0);
    // An order tool that could not load its markets makes no order either: that would prove nothing.
    expect(JSON.stringify(s.messages)).not.toContain("could not be loaded");
    const drafts = ev.filter((e) => e.type === "block").map((e) => e.data);
    // Whatever the model makes of a message, Full access never places it without a tap.
    expect(drafts.filter((d) => d?.autoPlace)).toEqual([]);
    return drafts.map((d) => d?.status);
  };
  it("the same model does get a ready order when there is no condition", async () => { expect(await turn("0", "what about a $100 long on SOL")).toContain("draft"); });
  it.each([["1", "Long $100 SOL on oversold RSI, stop 3%"], ["0", "Long $100 SOL on oversold RSI, stop 3%"], ["1", "Buy $100 SOL during the US session, stop 2%"], ["0", "Long $100 SOL above the EMA, stop 2%"], ["0", "long $100 SOL 1x sl $5 below entry"], ["0", "long $100 SOL on the next red candle it's better"], ["1", "long $100 SOL on the next red candle it's better"], ["0", "don't long $100 SOL"], ["1", "đừng long 100$ SOL"]])("lab %s: the model cannot make a ready order of it either: %s", async (lab, text) => {
    expect(await turn(lab, text)).not.toContain("draft");
  });
});
