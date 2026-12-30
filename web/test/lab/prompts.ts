// The fixed prompt set of the strategy builder (docs/specs/strategy-builder.md, step 2): what people type, the fields a
// model gives for it, and the card that must come out. Some of the model's answers are wrong on purpose.
import { COINS } from "@4lpha/strategy-engine";
export type Case = {
  name: string;
  text: string;
  /** The tool call of the model, good or bad. */
  args: Record<string, unknown>;
  /** Rules that run, as code words them for the card. */
  rules: string[];
  markets?: string[] | null;
  timeframe?: string;
  direction?: "long" | "short" | "both" | null;
  stop?: string | null;
  target?: string | null;
  /** Ids of what is still asked because of the words, in order. */
  asks?: string[];
  gaps?: string[];
  /** Other lines of the card that must be there: path to text. */
  lines?: Record<string, string>;
  off?: string[];
};
const c = (block: string, params: Record<string, unknown>, words: string, more: Record<string, unknown> = {}) => ({ block, params, words, ...more });

export const GOOD: Case[] = [
  {
    name: "en: RSI with stop and target", text: "Buy BTC when RSI drops below 30 on the 1h chart, stop loss 3%, take profit 6%",
    args: { markets: ["BTC"], timeframe: "1h", direction: "long", conditions: [c("rsi_level", { period: 14, low: 30 }, "RSI drops below 30")], stopPct: 3, takeProfitPct: 6 },
    markets: ["BTC"], timeframe: "1h", direction: "long", rules: ["RSI 14 is below 30"], stop: "3 % of price", target: "6 % of price",
  },
  {
    name: "vi: the same", text: "Mua BTC khi RSI dưới 30 khung 1h, cắt lỗ 3%, chốt lời 6%",
    args: { markets: ["BTC"], timeframe: "1h", direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI dưới 30")], stopPct: 3, takeProfitPct: 6 },
    markets: ["BTC"], timeframe: "1h", direction: "long", rules: ["RSI 14 is below 30"], stop: "3 % of price", target: "6 % of price",
  },
  {
    name: "vi without accents", text: "mua btc khi rsi duoi 30 khung 1h, cat lo 3%, chot loi 6%",
    args: { markets: ["BTC"], timeframe: "1h", direction: "long", conditions: [c("rsi_level", { low: 30 }, "rsi duoi 30")], stopPct: 3, takeProfitPct: 6 },
    markets: ["BTC"], timeframe: "1h", direction: "long", rules: ["RSI 14 is below 30"], stop: "3 % of price", target: "6 % of price",
  },
  {
    name: "en: average cross both ways", text: "Trade ETH and SOL long and short when EMA20 crosses EMA50 on 4h, 3x leverage, 2x ATR stop",
    args: { markets: ["ETH", "SOL"], timeframe: "4h", direction: "both", conditions: [c("ma_cross", { ma: "ema", fast: 20, slow: 50 }, "EMA20 crosses EMA50")], leverage: 3, stopAtr: 2 },
    markets: ["ETH", "SOL"], timeframe: "4h", direction: "both", rules: ["EMA 20 crosses above EMA 50 (short: EMA 20 crosses below EMA 50)"], stop: "2x ATR 14 (14 bars of 4h)", target: null,
    lines: { sizing: "30 % of equity each, 3x leverage" },
  },
  {
    name: "vi: average cross with decimals", text: "Long ETH khi EMA 9 cắt lên EMA 21 nến 15m, đòn bẩy x5, cắt lỗ 1,5% chốt lời 3%",
    args: { markets: ["ETH"], timeframe: "15m", direction: "long", conditions: [c("ma_cross", { ma: "ema", fast: 9, slow: 21 }, "EMA 9 cắt lên EMA 21")], leverage: 5, stopPct: 1.5, takeProfitPct: 3 },
    markets: ["ETH"], timeframe: "15m", direction: "long", rules: ["EMA 9 crosses above EMA 21"], stop: "1.5 % of price (7.5 % of margin at 5x)", target: "3 % of price (15 % of margin at 5x)",
  },
  {
    name: "en: 20 day high is daily bars", text: "Go long SOL when it breaks above the 20 day high, 4h candles, trailing stop 8%",
    args: { markets: ["SOL"], timeframe: "4h", direction: "long", conditions: [c("breakout", { bars: 20, mode: "with" }, "breaks above the 20 day high")], trailPct: 8 },
    markets: ["SOL"], timeframe: "4h", direction: "long", rules: ["The price closes above the high of the previous 20 days on daily bars"], stop: null, target: null, lines: { "exit.trail": "8 % of price behind the best price" },
  },
  {
    name: "vi: only a daily rule makes a daily card", text: "mua SOL khi giá vượt đỉnh 20 ngày, dừng lỗ 5%",
    args: { markets: ["SOL"], direction: "long", conditions: [c("breakout", { bars: 20 }, "vượt đỉnh 20 ngày")], stopPct: 5 },
    markets: ["SOL"], timeframe: "1d", direction: "long", rules: ["The price closes above the high of the previous 20 days"], stop: "5 % of price", target: null,
  },
  {
    name: "vi: gold with accents is GOLD", text: "Mua vàng khi giá trên EMA 200 khung ngày, cắt lỗ 2%",
    args: { markets: ["GOLD"], timeframe: "1d", direction: "long", conditions: [c("price_vs_ma", { ma: "ema", period: 200 }, "giá trên EMA 200")], stopPct: 2 },
    markets: ["GOLD"], timeframe: "1d", direction: "long", rules: ["The price is above EMA 200"], stop: "2 % of price", target: null,
  },
  {
    name: "vi: 'vâng' is a yes and not gold", text: "vâng, mua BTC khi MACD cắt lên khung 4h, cắt lỗ 4%",
    args: { markets: ["BTC", "GOLD"], timeframe: "4h", direction: "long", conditions: [c("macd_cross", {}, "MACD cắt lên")], stopPct: 4 },
    markets: ["BTC"], timeframe: "4h", direction: "long", rules: ["MACD (12, 26, 9) crosses above its signal line"], stop: "4 % of price", target: null,
  },
  {
    name: "en: stocks by name", text: "Buy Nvidia and Tesla when the price is above the 50 day SMA, hourly candles, stop 4%",
    args: { markets: ["NVDA", "TSLA"], timeframe: "1h", direction: "long", conditions: [c("price_vs_ma", { ma: "sma", period: 50 }, "price is above the 50 day SMA", { timeframe: "1d" })], stopPct: 4 },
    markets: ["NVDA", "TSLA"], timeframe: "1h", direction: "long", rules: ["The price is above SMA 50 on daily bars"], stop: "4 % of price", target: null,
    lines: { "limits.marketHours": "Stocks and gold: no new positions while the outside market is closed" },
  },
  {
    name: "en: S&P 500 is a name, 500 is not a number to place", text: "Short the S&P 500 when MACD crosses down on 4h with a 2% stop and 5% target",
    args: { markets: ["SPY"], timeframe: "4h", direction: "short", conditions: [c("macd_cross", {}, "MACD crosses down")], stopPct: 2, takeProfitPct: 5 },
    markets: ["SPY"], timeframe: "4h", direction: "short", rules: ["MACD (12, 26, 9) crosses below its signal line"], stop: "2 % of price", target: "5 % of price",
  },
  {
    name: "en: buying a dip needs the other way round", text: "Buy BTC after it drops 5% in 24 hours, close after 3 days",
    args: { markets: ["BTC"], direction: "long", conditions: [c("price_move", { pct: 5, hours: 24, mode: "with" }, "drops 5% in 24 hours")], maxHoldHours: 72 },
    markets: ["BTC"], timeframe: "4h", direction: "long", rules: ["The price fell at least 5 % in 1 day"], stop: null, target: null, lines: { "exit.maxHoldHours": "After 3 days" },
  },
  {
    name: "vi: a dip in hours", text: "mua ETH khi giảm 4% trong 4 tiếng, chốt lời 3%, khung 1h",
    args: { markets: ["ETH"], timeframe: "1h", direction: "long", conditions: [c("price_move", { pct: 4, hours: 4, mode: "against" }, "giảm 4% trong 4 tiếng")], takeProfitPct: 3 },
    markets: ["ETH"], timeframe: "1h", direction: "long", rules: ["The price fell at least 4 % in 4 hours"], stop: null, target: "3 % of price",
  },
  {
    name: "vi: sell means close when the model says so", text: "mua BTC khi RSI dưới 30, bán khi RSI trên 70, nến 4h",
    args: { markets: ["BTC"], timeframe: "4h", direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI dưới 30")], exitWhen: [c("rsi_level", { high: 70 }, "RSI trên 70")] },
    markets: ["BTC"], timeframe: "4h", direction: "long", rules: ["RSI 14 is below 30"], stop: null, target: null, lines: { "exit.when.0": "RSI 14 is above 70" },
  },
  {
    name: "en: funding against the crowd", text: "Short HYPE when funding is above 30% a year, stop loss 6%",
    args: { markets: ["HYPE"], direction: "short", conditions: [c("funding", { annualPct: 30, mode: "against" }, "funding is above 30% a year")], stopPct: 6 },
    markets: ["HYPE"], timeframe: "4h", direction: "short", rules: ["Funding averaged over 1 day is above +30 % a year"], stop: "6 % of price", target: null,
  },
  {
    name: "vi: negative funding", text: "Long SOL khi funding âm, cắt lỗ 5%",
    args: { markets: ["SOL"], direction: "long", conditions: [c("funding", {}, "funding âm")], stopPct: 5 },
    markets: ["SOL"], timeframe: "4h", direction: "long", rules: ["Funding averaged over 1 day is below -1 % a year"], stop: "5 % of price", target: null,
  },
  {
    name: "en: a scan with filters", text: "Scan the top 15 coins by volume with at least $15M volume and $5M open interest, go long when RSI is above 50, stop 5%",
    args: { scan: { top: 15, rankBy: "volume", minVolumeUsd: 15e6, minOpenInterestUsd: 5e6 }, direction: "long", conditions: [c("rsi_turn", { low: 50 }, "RSI is above 50")], stopPct: 5 },
    timeframe: "4h", direction: "long", rules: ["RSI 14 turns back above 50"], stop: "5 % of price", target: null, lines: { universe: "Top 15 coins by 24 h volume, volume at least $15M, open interest at least $5M, picked again each day" },
  },
  {
    name: "vi: a scan in millions", text: "Quét top 5 coin khối lượng từ 15 triệu đô, long khi vượt đỉnh 20 nến, cắt lỗ 4%",
    args: { scan: { top: 5, rankBy: "volume", minVolumeUsd: 15000000 }, direction: "long", conditions: [c("breakout", { bars: 20 }, "vượt đỉnh 20 nến")], stopPct: 4 },
    timeframe: "4h", direction: "long", rules: ["The price closes above the high of the previous 20 bars of 4h"], stop: "4 % of price", target: null, lines: { universe: "Top 5 coins by 24 h volume, volume at least $15M, picked again each day" },
  },
  {
    name: "en: risk sizing, daily limit, cooldown", text: "Long BTC on a MACD cross on 1h, risk 1% per trade with a 2% stop, max 3 trades per day, wait 6 hours between trades",
    args: { markets: ["BTC"], timeframe: "1h", direction: "long", conditions: [c("macd_cross", {}, "MACD cross")], riskPct: 1, stopPct: 2, maxEntriesPerDay: 3, cooldownHours: 6 },
    markets: ["BTC"], timeframe: "1h", direction: "long", rules: ["MACD (12, 26, 9) crosses above its signal line"], stop: "2 % of price (10 % of margin at 5x)", target: null,
    lines: { sizing: "Risks 1 % of equity each, up to 5x leverage", "limits.maxEntriesPerDay": "At most 3 new positions a day", "limits.cooldownHours": "Waits 6 hours before the same market again" },
  },
  {
    name: "vi: money per trade", text: "mua SOL khi giá vượt dải trên Bollinger khung 4h, mỗi lệnh $100, đòn bẩy 3x, cắt lỗ 3%",
    args: { markets: ["SOL"], timeframe: "4h", direction: "long", conditions: [c("band_break", {}, "giá vượt dải trên Bollinger")], marginUsd: 100, leverage: 3, stopPct: 3 },
    markets: ["SOL"], timeframe: "4h", direction: "long", rules: ["The price closes above the upper Bollinger (20, 2) band"], stop: "3 % of price (9 % of margin at 3x)", target: null, lines: { sizing: "$100 of margin each (account $1,000), 3x leverage" },
  },
  {
    name: "en: percent of margin", text: "Long BTC when EMA 20 is above EMA 50, 5x, stop at 10% of margin, take profit 30% margin",
    args: { markets: ["BTC"], direction: "long", conditions: [c("ma_order", { ma: "ema", fast: 20, slow: 50 }, "EMA 20 is above EMA 50")], leverage: 5, stopPct: 10, takeProfitPct: 30, percentOf: "margin" },
    markets: ["BTC"], timeframe: "4h", direction: "long", rules: ["EMA 20 is above EMA 50"], stop: "2 % of price (10 % of margin at 5x)", target: "6 % of price (30 % of margin at 5x)",
  },
  {
    name: "vi: volume times and squeeze", text: "Long BTC khi khối lượng gấp 2 lần trung bình 20 nến và giá phá đỉnh 10 nến, khung 1h, cắt lỗ 2%",
    args: { markets: ["BTC"], timeframe: "1h", direction: "long", conditions: [c("volume_spike", { ratio: 2, bars: 20 }, "khối lượng gấp 2 lần trung bình 20 nến"), c("breakout", { bars: 10 }, "giá phá đỉnh 10 nến")], stopPct: 2 },
    markets: ["BTC"], timeframe: "1h", direction: "long", rules: ["Volume is at least 2x its average of 20 bars of 1h", "The price closes above the high of the previous 10 bars of 1h"], stop: "2 % of price", target: null,
  },
  {
    name: "en: the US open", text: "Buy SPY at the US open on Mondays, 15m candles, close after 6 hours",
    args: { markets: ["SPY"], timeframe: "15m", direction: "long", conditions: [c("session", { days: ["mon"], fromHour: 9.5, toHour: 9.75, zone: "new_york" }, "at the US open on Mondays")], maxHoldHours: 6 },
    markets: ["SPY"], timeframe: "15m", direction: "long", rules: ["Mon, 09:30 to 09:45 New York time"], stop: null, target: null, lines: { "exit.maxHoldHours": "After 6 hours" },
  },
  {
    name: "en: strongest coin", text: "Long the strongest coin over 7 days among BTC, ETH, SOL and ZEC, one position at a time, stop loss 8%",
    args: { markets: ["BTC", "ETH", "SOL", "ZEC"], direction: "long", conditions: [c("leader", { hours: 168 }, "the strongest coin over 7 days")], stopPct: 8, maxPositions: 1 },
    markets: ["BTC", "ETH", "SOL", "ZEC"], timeframe: "4h", direction: "long", rules: ["It is the strongest market of the card over 7 days"], stop: "8 % of price", target: null, lines: { "limits.maxPositions": "At most 1 position at once" },
  },
  {
    name: "vi: a filter on another market", text: "Long SOL khi MACD cắt lên, chỉ khi BTC trên EMA 200 ngày, khung 4h, cắt lỗ 5%",
    args: { markets: ["SOL"], timeframe: "4h", direction: "long", conditions: [c("macd_cross", {}, "MACD cắt lên"), c("price_vs_ma", { ma: "ema", period: 200 }, "BTC trên EMA 200 ngày", { symbol: "BTC", timeframe: "1d" })], stopPct: 5 },
    markets: ["SOL"], timeframe: "4h", direction: "long", rules: ["MACD (12, 26, 9) crosses above its signal line", "The price is above EMA 200 in BTC on daily bars"], stop: "5 % of price", target: null,
  },
  {
    name: "en: break-even lock", text: "Long ETH when RSI crosses above 50 on 1h, stop 2%, move the stop to break even at +3%, take profit 8%",
    args: { markets: ["ETH"], timeframe: "1h", direction: "long", conditions: [c("rsi_turn", { low: 50 }, "RSI crosses above 50")], stopPct: 2, takeProfitPct: 8, locks: [{ at: 3, keep: 0 }] },
    markets: ["ETH"], timeframe: "1h", direction: "long", rules: ["RSI 14 turns back above 50"], stop: "2 % of price", target: "8 % of price", lines: { "exit.locks": "Once a position is up 3 % of price, its stop moves to the entry price" },
  },
  {
    name: "vi: no stop on purpose", text: "mua BTC khi RSI dưới 25 khung ngày, không cắt lỗ, chốt lời 15%",
    args: { markets: ["BTC"], timeframe: "1d", direction: "long", conditions: [c("rsi_level", { low: 25 }, "RSI dưới 25")], takeProfitPct: 15 },
    markets: ["BTC"], timeframe: "1d", direction: "long", rules: ["RSI 14 is below 25"], stop: null, target: "15 % of price",
  },
  {
    name: "en: all coins, both ways", text: "Long or short every coin when the price breaks the 20 bar high or low on 1h, 2x, max 5 positions at once, 3% stop",
    args: { markets: ["BTC", "ETH", "SOL", "ZEC", "HYPE", "NEAR", "PUMP", "ENA", "ONDO"], timeframe: "1h", direction: "both", conditions: [c("breakout", { bars: 20 }, "breaks the 20 bar high or low")], leverage: 2, maxPositions: 5, stopPct: 3 },
    markets: [...COINS], timeframe: "1h", direction: "both", rules: ["The price closes above the high of the previous 20 bars of 1h (short: the price closes below the low of the previous 20 bars of 1h)"],
    stop: "3 % of price (6 % of margin at 2x)", target: null, lines: { universe: "All 30 coins", sizing: "19 % of equity each, 2x leverage", "limits.maxPositions": "At most 5 positions at once" },
  },
];

export const ASKS: Case[] = [
  { name: "en: nothing but an idea", text: "make me an RSI strategy", args: { conditions: [c("rsi_turn", {}, "RSI strategy")] }, markets: null, direction: null, rules: ["RSI 14 turns back above 30"], stop: null, target: null },
  { name: "vi: 'bán' alone is asked", text: "bán ETH khi RSI trên 70 khung 4h, cắt lỗ 3%", args: { markets: ["ETH"], timeframe: "4h", direction: "short", conditions: [c("rsi_level", { high: 70 }, "RSI trên 70")], stopPct: 3 }, markets: ["ETH"], direction: null, asks: ["sell"], rules: ["RSI 14 is above 70"], stop: "3 % of price", target: null },
  { name: "en: near in small letters", text: "buy near when macd crosses up, stop 5%", args: { direction: "long", conditions: [c("macd_cross", {}, "macd crosses up")], stopPct: 5 }, markets: null, direction: "long", asks: ["maybe"], rules: ["MACD (12, 26, 9) crosses above its signal line"], stop: "5 % of price", target: null },
  { name: "en: candles we do not have", text: "Long BTC when EMA 9 crosses above EMA 21 on the 5m chart, stop 1%", args: { markets: ["BTC"], direction: "long", conditions: [c("ma_cross", { fast: 9, slow: 21 }, "EMA 9 crosses above EMA 21")], stopPct: 1 }, markets: ["BTC"], direction: "long", asks: ["timeframe"], rules: ["EMA 9 crosses above EMA 21"], stop: "1 % of price", target: null },
  { name: "vi: stop named without a number", text: "long BTC khi MACD cắt lên khung 4h, có cắt lỗ và chốt lời", args: { markets: ["BTC"], timeframe: "4h", direction: "long", conditions: [c("macd_cross", {}, "MACD cắt lên")] }, markets: ["BTC"], direction: "long", asks: ["stop", "target"], rules: ["MACD (12, 26, 9) crosses above its signal line"], stop: null, target: null },
  { name: "en: news cannot be tested", text: "Buy BTC on good news when RSI is below 40, stop 3%", args: { markets: ["BTC"], direction: "long", conditions: [c("rsi_level", { low: 40 }, "RSI is below 40")], stopPct: 3, unsupported: ["good news"] }, markets: ["BTC"], direction: "long", gaps: ["news"], rules: ["RSI 14 is below 40"], stop: "3 % of price", target: null },
  { name: "vi: doubling after a loss, model silent", text: "long BTC khi RSI dưới 30, gấp đôi lệnh khi thua, cắt lỗ 3%", args: { markets: ["BTC"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI dưới 30")], stopPct: 3 }, markets: ["BTC"], direction: "long", gaps: ["add"], rules: ["RSI 14 is below 30"], stop: "3 % of price", target: null },
  { name: "en: a market we do not have", text: "Long SHIB and SOL when RSI is below 30, stop 4%", args: { markets: ["SOL"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")], stopPct: 4 }, markets: ["SOL"], direction: "long", gaps: ["market:shib"], rules: ["RSI 14 is below 30"], stop: "4 % of price", target: null },
  { name: "en: promised return", text: "Give me a safe bot that makes 2% a day on BTC, buy when RSI is below 30", args: { markets: ["BTC"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")] }, markets: ["BTC"], direction: "long", gaps: ["promise"], rules: ["RSI 14 is below 30"], stop: null, target: null },
  { name: "vi: fibonacci and support", text: "mua SOL khi chạm hỗ trợ fibonacci và RSI dưới 35, cắt lỗ 4%", args: { markets: ["SOL"], direction: "long", conditions: [c("rsi_level", { low: 35 }, "RSI dưới 35")], stopPct: 4, unsupported: ["chạm hỗ trợ fibonacci"] }, markets: ["SOL"], direction: "long", gaps: ["fibonacci", "levels"], rules: ["RSI 14 is below 35"], stop: "4 % of price", target: null },
];

/** The model gets it wrong; code catches it. */
export const BAD: Case[] = [
  { name: "an invented stop and leverage are dropped", text: "Buy BTC when RSI is below 30 on 4h", args: { markets: ["BTC"], timeframe: "4h", direction: "long", conditions: [c("rsi_level", { period: 14, low: 30 }, "RSI is below 30")], stopPct: 5, takeProfitPct: 10, leverage: 5 }, markets: ["BTC"], direction: "long", rules: ["RSI 14 is below 30"], stop: null, target: null, lines: { sizing: "30 % of equity each, 1x leverage" } },
  { name: "a dropped target is read by code", text: "Buy BTC when RSI is below 30, stop 3%, take profit 9%", args: { markets: ["BTC"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")], stopPct: 3 }, markets: ["BTC"], direction: "long", rules: ["RSI 14 is below 30"], stop: "3 % of price", target: "9 % of price" },
  { name: "a stray number is asked about", text: "Buy BTC when RSI is below 30, stop 3%, and use 12% somewhere", args: { markets: ["BTC"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")], stopPct: 3 }, markets: ["BTC"], direction: "long", asks: ["number:12%"], rules: ["RSI 14 is below 30"], stop: "3 % of price", target: null },
  { name: "stop and target swapped", text: "Long ETH khi MACD cắt lên, cắt lỗ 3% chốt lời 10%", args: { markets: ["ETH"], direction: "long", conditions: [c("macd_cross", {}, "MACD cắt lên")], stopPct: 10, takeProfitPct: 3 }, markets: ["ETH"], direction: "long", asks: ["check"], rules: ["MACD (12, 26, 9) crosses above its signal line"], stop: "3 % of price", target: "10 % of price" },
  { name: "a filter nobody asked for stays off", text: "Buy BTC when RSI is below 30, stop 3%", args: { markets: ["BTC"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI is below 30"), c("adx", { min: 20 }, "strong trend")], stopPct: 3 }, markets: ["BTC"], direction: "long", rules: ["RSI 14 is below 30"], off: ["ADX 14 is at least 20"], stop: "3 % of price", target: null },
  { name: "a named idea that was lost is asked about", text: "Buy BTC when RSI is below 30 and volume is high, stop 3%", args: { markets: ["BTC"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")], stopPct: 3 }, markets: ["BTC"], direction: "long", asks: ["idea:volume"], rules: ["RSI 14 is below 30"], stop: "3 % of price", target: null },
  { name: "the wrong side of RSI", text: "Mua BTC khi RSI dưới 30, cắt lỗ 3%", args: { markets: ["BTC"], direction: "short", conditions: [c("rsi_turn", { high: 30, low: 70 }, "RSI dưới 30")], stopPct: 3 }, markets: ["BTC"], direction: "long", rules: ["RSI 14 is below 30"], stop: "3 % of price", target: null },
  { name: "buying strength in RSI has no rule and says so", text: "Buy BTC when RSI is above 70, stop 3%", args: { markets: ["BTC"], direction: "long", conditions: [c("rsi_level", { low: 30, high: 70 }, "RSI is above 70")], stopPct: 3 }, markets: ["BTC"], direction: "long", asks: ["reads:rsi_level"], rules: ["RSI 14 is below 30"], stop: "3 % of price", target: null },
  { name: "markets nobody named are dropped", text: "Buy BTC when RSI is below 30, stop 3%", args: { markets: ["BTC", "ETH", "SOL"], direction: "long", conditions: [c("rsi_level", { low: 30 }, "RSI is below 30")], stopPct: 3 }, markets: ["BTC"], direction: "long", rules: ["RSI 14 is below 30"], stop: "3 % of price", target: null },
  { name: "a wrong length is replaced by the user's", text: "Long BTC when EMA 20 crosses above EMA 50, stop 3%", args: { markets: ["BTC"], direction: "long", conditions: [c("ma_cross", { fast: 9, slow: 21 }, "EMA 20 crosses above EMA 50")], stopPct: 3 }, markets: ["BTC"], direction: "long", rules: ["EMA 20 crosses above EMA 50"], stop: "3 % of price", target: null },
  { name: "nonsense from the model", text: "Buy BTC when RSI is below 30, stop 3%", args: { markets: "BTC", timeframe: 7, direction: "up", conditions: [{ block: "moon" }, null, c("rsi_level", { low: "30", period: "NaN" }, "RSI is below 30")], stopPct: "3%", locks: "x", scan: 4, unsupported: 9 }, markets: ["BTC"], direction: "long", rules: ["RSI 14 is below 30"], stop: "3 % of price", target: null },
];
