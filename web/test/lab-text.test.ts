import { COINS, MARKET_SYMBOLS, STOCKS } from "@4lpha/strategy-engine";
import { describe, expect, it } from "vitest";
import { marketsOf, numbersOf, read, readingsOf, says, sidesOf, timeframesOf, UNSUPPORTED } from "@/lib/lab/text";
import { parseOrderText } from "@/lib/copilot/order/parse";
import { isStandingRule } from "@/lib/copilot/order/standing";

const loud = (s: string) => numbersOf(read(s)).filter((x) => !x.quiet).map((x) => [x.values[0], x.unit]);
const readings = (s: string) => Object.fromEntries(readingsOf(read(s)).map((x) => [x.field, x.value]));

describe("numbers in the user's words", () => {
  it.each([
    ["stop 1,5% and 2.5x", [[1.5, "pct"], [2.5, "times"]]], ["$1,500 or 1.500 đô", [[1500, "usd"], [1500, "usd"]]], ["15 triệu đô", [[15e6, "usd"]]], ["max 3 trades, x5", [[3, null], [5, "times"]]],
    ["khung 15m, sau 3 ngày", [[15, "minutes"], [3, "days"]]], ["S&P 500 24/7", []], ["20h30 đến 22:15", [[20.5, "clock"], [22.25, "clock"]]], ["EMA20 cắt EMA50", [[20, null], [50, null]]],
  ])("%s", (s, want) => { expect(loud(s)).toEqual(want); });
});

describe("the number next to its word", () => {
  it.each([
    ["stop loss 3%, take profit 10%", { stop: 3, takeProfit: 10 }], ["3% stop and 10% target", { stop: 3, takeProfit: 10 }], ["cắt lỗ 2% chốt lời 5% đòn bẩy 3x", { stop: 2, takeProfit: 5, leverage: 3 }], ["cat lo 2% chot loi 5%", { stop: 2, takeProfit: 5 }],
    ["trailing stop 4%", { trail: 4 }], ["dừng lỗ động 4%", { trail: 4 }], ["risk 1% per trade", { riskPct: 1 }], ["mỗi lệnh 20% vốn", { marginPct: 20 }], ["max 4 positions", { positions: 4 }], ["volume at least 3x its average", {}], ["stop at 2x ATR", { stop: 2 }],
    // A volume of so many times its average is no leverage, however many words stand between the two.
    ["Volume must be at least 1.5x its 20 candle average", {}], ["5x leverage, volume has to be more than 2x the 20-bar average", { leverage: 5 }], ["volume should be at least 1.5x", {}], ["only when it trades 1.5x its 20 candle average", {}],
    ["khối lượng phải lớn hơn hoặc bằng 1.5x", {}], ["long BTC 3x 20 day average crosses the 50 day average", { leverage: 3 }], ["volume tăng mạnh thì mình đánh 3x", { leverage: 3 }], ["when volume is high and the trend is up, 3x", { leverage: 3 }],
  ])("%s", (s, want) => { expect(readings(s)).toEqual(want); });
});

describe("markets, sides, timeframes", () => {
  it("keeps words and tickers apart", () => {
    const m = (s: string) => marketsOf(read(s));
    expect(m("buy near support")).toMatchObject({ named: [], maybe: ["NEAR"] });
    expect(m("buy NEAR and $hype").named.map((x) => x.symbol)).toEqual(["NEAR", "HYPE"]);
    expect(m("vâng, bạn mua vàng giúp").named.map((x) => x.symbol)).toEqual(["GOLD"]);
    expect(m("vang, ban tao giup").named).toEqual([]);
    expect(m("mua vang khi rsi duoi 30").named.map((x) => x.symbol)).toEqual(["GOLD"]);
    expect(m("long SHIB and silver").others).toEqual(["SHIB", "silver"]);
  });
  it("knows the coins and stocks by the names people use", () => {
    const m = (s: string, listed: string[] = []) => marketsOf(read(s), listed).named.map((x) => x.symbol);
    expect(m("long doge, pepe, xrp, bnb and avax")).toEqual(["DOGE", "kPEPE", "XRP", "BNB", "AVAX"]);
    expect(m("mua chainlink, jup, sui và fartcoin")).toEqual(["LINK", "JUP", "SUI", "FARTCOIN"]);
    expect(m("Nasdaq 100, coinbase stock, MicroStrategy, palantir, tsmc, micron, netflix")).toEqual(["QQQ", "COIN", "MSTR", "PLTR", "TSM", "MU", "NFLX"]);
    for (const s of ["long the Nasdaq 100", "long US100", "long US 500"]) expect(numbersOf(read(s)).filter((x) => !x.quiet), s).toEqual([]);
    expect([m("long US 100 on 1h"), m("short us500")]).toEqual([["QQQ"], ["SPY"]]);
    // Names of a venue too: the model has to have read the market, else it is asked about.
    expect(m("buy coinbase and robinhood", ["COIN", "HOOD"])).toEqual(["COIN", "HOOD"]); expect(marketsOf(read("a bot for coinbase"))).toMatchObject({ named: [], maybe: ["COIN"] });
    expect([m("mua nasdaq khi RSI dưới 30"), m("short coinbase, stop 3%"), m("buy the nasdaq dip")]).toEqual([["QQQ"], ["COIN"], []]);
    // Every market is found by its ticker in capitals, except the one that everybody writes.
    for (const s of MARKET_SYMBOLS) if (s !== "COIN") expect(m(`long ${s} when RSI is below 30`), s).toEqual([s]);
  });
  it("does not take ordinary words for them", () => {
    const m = (s: string, listed: string[] = []) => marketsOf(read(s), listed);
    for (const s of ["long the strongest coin", "LONG THE STRONGEST COIN", "mua con coin mạnh nhất", "trade Mon to Fri only", "buy on MON-FRI", "sell on Fri, Sat and Mon", "tôi tròn 30 tuổi", "tron lenh", "with lighter volume", "the oracle price", "a circle", "Tao muốn mua", "strategy with intel", "the price on Coinbase", "traders on Robinhood", "a micro strategy", "when a coin shares its trend", "give us 100 USDC per trade", "risk us 500 dollars each", "LONG EVERY MON", "Mon 9am to Fri 5pm", "uniswap whales"]) expect(m(s).named, s).toEqual([]);
    // Its hours are no market, whatever the model says.
    for (const s of ["close everything at the Nasdaq close", "only while the Nasdaq is open", "theo giờ sàn nasdaq", "only trade when Coinbase is open"]) expect(m(s, ["QQQ", "COIN"]), s).toMatchObject({ named: [], maybe: [] });
    for (const s of ["long the strongest coin", "trade Mon to Fri only", "buy on MON-FRI"]) expect(m(s).maybe, s).toEqual([]);
    expect(m("send me the link").maybe).toEqual(["LINK"]);
    // Next to another market, and after "except", they are nothing else.
    expect(m("long sol, link and uni when rsi is below 30").named.map((x) => x.symbol)).toEqual(["SOL", "LINK", "UNI"]);
    expect(m("all coins except link and doge")).toMatchObject({ named: [], excluded: ["LINK", "DOGE"] }); expect(m("tất cả coin trừ arb, uni").excluded).toEqual(["ARB", "UNI"]);
    expect(m("long btc and pump the size")).toMatchObject({ maybe: ["PUMP"] });
    for (const s of ["Long BTC, link the stop to 2 ATR", "BTC or arb the spread", "BTC and lit candles", "Long BTC and skip Mon"]) expect(m(s), s).toMatchObject({ named: [{ symbol: "BTC" }], excluded: [] });
    // The model read them as markets, and so they are.
    expect(m("buy link and tron when rsi is below 30", ["LINK", "TRX"]).named.map((x) => x.symbol)).toEqual(["LINK", "TRX"]);
    expect(m("buy COIN when RSI is below 30", ["COIN"]).named.map((x) => x.symbol)).toEqual(["COIN"]);
    expect(m("buy the strongest coin", ["COIN"]).named).toEqual([]); expect(m("long $COIN").named.map((x) => x.symbol)).toEqual(["COIN"]);
  });
  it("knows groups, and a name that holds the word of a group", () => {
    const g = (s: string) => marketsOf(read(s)).group;
    expect(g("all coins")).toEqual(COINS); expect(g("all stocks")).toEqual(STOCKS); expect(g("the mag 7")).toEqual(["NVDA", "TSLA", "AAPL", "GOOGL", "AMZN", "MSFT", "META"]);
    expect(g("chip stocks")).toEqual(["NVDA", "AMD", "INTC", "MU", "TSM"]); expect(g("cổ phiếu crypto")).toEqual(["COIN", "MSTR", "HOOD", "CRCL"]);
    expect(g("long coin stock when RSI is below 30")).toBeNull();
  });
  it("reads the side", () => {
    expect(sidesOf(read("long-term plan, buy when oversold"))).toMatchObject({ long: true, short: false, both: false, sell: false });
    expect(sidesOf(read("bạn tạo chiến lược khi quá bán"))).toMatchObject({ long: false, short: false, both: false, sell: false });
    expect(sidesOf(read("mua khi rẻ, bán khi đắt"))).toMatchObject({ long: true, sell: true, short: false });
    expect(sidesOf(read("đánh hai chiều")).both).toBe(true);
  });
  it("tells candles from lengths of time", () => {
    const f = (s: string) => timeframesOf(read(s)).map((x) => x.value);
    expect(f("on the 4h chart")).toEqual(["4h"]); expect(f("close after 4h")).toEqual([]); expect(f("nến 15m")).toEqual(["15m"]); expect(f("khung 5 phút")).toEqual([null]); expect(f("khung ngày")).toEqual(["1d"]); expect(f("15m candles")).toEqual(["15m"]);
  });
});

it("knows what has no rule", () => {
  const ids = (s: string) => UNSUPPORTED.filter((u) => says(read(s), u.terms)).map((u) => u.id);
  expect(ids("mua khi có tin tức tốt")).toEqual(["news"]); expect(ids("copy cá voi")).toEqual(["copy"]); expect(ids("DCA BTC mỗi tuần")).toEqual(["repeat"]); expect(ids("RSI phân kỳ")).toEqual(["divergence"]); expect(ids("quét thị trường mỗi 4 giờ")).toEqual([]);
});

describe("an order now and a rule for later", () => {
  const isOrder = (s: string) => parseOrderText(s, ["BTC", "ETH", "SOL"]).isOrder;
  it.each(["long $100 BTC with 10% stop loss", "short 2 SOL at 5x, take profit 8%", "mua $100 BTC, cắt lỗ 3%", "long BTC $50, cắt lỗ khi giảm 3%", "long $100 ETH, stop loss if it drops 5%"])("order: %s", (s) => { expect(isOrder(s)).toBe(true); });
  it.each([
    "buy $100 BTC if it breaks out", "mua BTC khi RSI dưới 30, cắt lỗ 3%", "mua $100 BTC mỗi tuần", "buy $50 SOL every day", "long BTC on RSI 30", "tạo chiến lược long BTC, cắt lỗ 3%", "nếu ETH giảm 5% thì long $100", "mua btc neu gia vuot 70000", "long SOL $20 EMA20 cắt EMA50", "DCA $10 BTC",
  ])("rule: %s", (s) => { expect(isStandingRule(s)).toBe(true); expect(isOrder(s)).toBe(false); });
});
