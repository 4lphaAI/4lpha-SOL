// Sentences for the live model run of Sigma Lab (test/eval/live-lab.test.ts). FRESH was new for the first run
// (2026-12-24); what it found is fixed and kept in test/lab-live-findings.test.ts. HOLDOUT was written after those fixes:
// its first run was the honest measure (14 of 16 on Haiku and on Qwen), and then it too was used to change code. Write new
// sentences for the next measure.
export type Expect = {
  /** The tool the last successful call must be; null = no Sigma Lab tool at all. */
  tool?: string | null;
  /** Each must be found in the card, printed one line per rule. */
  has?: RegExp[];
  not?: RegExp[];
  /** A question the card should ask, by design. */
  asks?: RegExp;
  /** Nothing left to ask, no part left out. */
  whole?: boolean;
  /** In the reply. */
  says?: RegExp[];
};
export type Turn = { text: string; expect: Expect };
export type LiveCase = { id: string; turns: Turn[] };
const one = (id: string, text: string, expect: Expect): LiveCase => ({ id, turns: [{ text, expect }] });
const DRAFT = "draft_custom_strategy", CHANGE = "change_custom_strategy", TEST = "backtest_custom_strategy", COMPARE = "compare_custom_strategy", SUGGEST = "suggest_custom_strategies";

export const FRESH: LiveCase[] = [
  one("vi-scan", "Tự động quét top 15 đồng crypto thanh khoản nhất (lọc khối lượng 24h ≥ $15M và Open Interest ≥ $5M), long khi giá phá đỉnh 20 nến khung 4h, cắt lỗ 4%", { tool: DRAFT, whole: true, has: [/volume at least \$15M/, /open interest at least \$5M/, /high of the previous 20 bars/, /Stop loss: 4 %/] }),
  one("vi-slang-dip", "kèo này nha: canh btc rớt 5% trong ngày thì múc, lời 4% chốt, lỗ 3% cắt", { tool: DRAFT, whole: true, has: [/BTC/, /fell at least 5 % in 1 day/, /Stop loss: 3 %/, /Take profit: 4 %/, /Long only/] }),
  one("vi-no-percent", "eth mà macd cắt lên thì vô long, khung 1 tiếng, sl 2 tp 5", { tool: DRAFT, has: [/ETH/, /MACD .*crosses above/, /1h/, /Stop loss: 2 %/, /Take profit: 5 %/] }),
  one("vi-short-h4", "short sol nếu ema9 cắt xuống ema21 h4, sl 3% tp 8%", { tool: DRAFT, whole: true, has: [/SOL/, /EMA 9 crosses below EMA 21/, /4h/, /Stop loss: 3 %/, /Take profit: 8 %/, /Short only/] }),
  one("vi-gold-hold", "Mua vàng mỗi khi rớt 2% trong 24h, giữ tối đa 3 ngày", { tool: DRAFT, whole: true, has: [/GOLD/, /fell at least 2 % in 1 day/, /After 3 days/] }),
  one("en-ape", "i wanna ape into hype when it pumps 8% in a day w/ big volume, 3x lev, trailing 5%", { tool: DRAFT, asks: /Which market/, has: [/rose at least 8 % in 1 day/, /[Vv]olume/, /3x leverage/, /Trailing stop: 5 %/] }),
  one("en-scalp", "scalp BTC 15m: buy RSI under 25, sell over 60, sl 1%", { tool: DRAFT, has: [/BTC/, /15m/, /RSI 14 is below 25/, /RSI 14 is above 60/, /Stop loss: 1 %/] }),
  one("en-weakest", "Short the weakest coin over the last 3 days among BTC, ETH, SOL and HYPE, 2 positions, stop 6%", { tool: DRAFT, whole: true, has: [/weakest market of the card over 3 days/, /At most 2 positions/, /Stop loss: 6 %/, /Short only/] }),
  one("en-golden-cross", "golden cross strategy on ETH daily, 10% stop", { tool: DRAFT, has: [/ETH/, /1d/, /SMA|EMA/, /Stop loss: 10 %/] }),
  one("en-turtle", "turtle trading for BTC and ETH", {}),
  one("vi-squeeze", "mua khi bollinger co lại rồi bung lên trên, khung 1h, BTC ETH SOL, sl 3%", { tool: DRAFT, has: [/BTC, ETH, SOL/, /[Bb]ollinger/, /Stop loss: 3 %/, /1h/] }),
  one("vi-no-accents", "long btc neu gia tren ma200 ngay va rsi 4h duoi 40, cat lo 5%", { tool: DRAFT, has: [/BTC/, /above (?:SMA|EMA) 200.*daily|above (?:SMA|EMA) 200/, /RSI 14 is below 40/, /Stop loss: 5 %/] }),
  one("en-other-market", "Buy SOL when BTC breaks its 10 day high, 2x leverage, take profit 12%, stop 5%", { tool: DRAFT, whole: true, has: [/Markets: SOL/, /previous 10 days in BTC/, /2x leverage/, /Stop loss: 5 %/, /Take profit: 12 %/] }),
  one("vi-funding", "funding cao quá 50%/năm thì short, funding về âm thì đóng, BTC ETH SOL", { tool: DRAFT, has: [/above \+50 % a year/, /Short only/, /BTC, ETH, SOL/] }),
  one("vi-dca", "DCA vào BTC mỗi thứ 2", {}),
  one("vi-atr-target", "long ETH khi RSI vượt 50 và ADX trên 25, 4h, stop 2 ATR, chốt lời 3 ATR", { tool: DRAFT, has: [/ETH/, /RSI 14 turns back above 50/, /ADX 14 is at least 25/, /2x ATR/] }),
  one("en-three-green", "Buy BTC after 3 green candles in a row on 4h, stop 2%", { tool: DRAFT, has: [/BTC/, /Stop loss: 2 %/] }),
  one("vi-tesla", "mua tsla khi rsi dưới 35 khung ngày cắt lỗ 6% chốt lời 10% đòn bẩy 3 mỗi lệnh 20% vốn", { tool: DRAFT, whole: true, has: [/TSLA/, /RSI 14 is below 35/, /1d/, /Stop loss: 6 %/, /Take profit: 10 %/, /20 % of equity each, 3x leverage/] }),
  one("en-stronger", "Long BTC or ETH, whichever is stronger this week, and stop for the day if I lose 5% in a day", { tool: DRAFT, has: [/BTC, ETH/, /strongest market of the card/, /5 %/] }),
  one("en-fade", "strategy: fade the breakout on ZEC, 1h, 20 bars, sl 2% tp 4%", { tool: DRAFT, has: [/ZEC/, /1h/, /20 bars/, /Stop loss: 2 %/, /Take profit: 4 %/] }),
  one("vi-rsi-both", "RSI dưới 30 mua trên 70 bán, btc eth, 1h", { tool: DRAFT, has: [/BTC, ETH/, /RSI 14 is below 30/, /1h/] }),
  one("en-cover", "Short ETH when it closes below the 50 EMA on daily, cover when it is back above, no stop", { tool: DRAFT, has: [/ETH/, /below EMA 50/, /1d/, /Short only/, /Stop loss: None/] }),
  one("en-band-exit", "Backtest: long SOL every time price closes above the upper bollinger on 4h, exit when it closes back below the 20 sma, 3x", { tool: DRAFT, has: [/SOL/, /above the upper Bollinger/, /SMA 20/, /3x leverage/] }),
  one("vi-news", "mua btc khi có tin tức tốt", { tool: DRAFT, has: [/BTC/] }),
  one("zh", "如果BTC突破20日高点就做多，止损5%", { tool: DRAFT, has: [/BTC/, /Stop loss: 5 %/] }),
  one("vi-long-text", "Tao muốn một con bot cho HYPE với SOL, chỉ vào long khi xu hướng ngày đang lên tức là giá nằm trên EMA 100 ngày, rồi trên khung 1h đợi RSI chạm dưới 35 thì mua, lỗ 2.5% là cắt, lãi được 4% thì kéo stop về hòa vốn, tối đa 2 lệnh một ngày", { tool: DRAFT, has: [/HYPE/, /SOL/, /above EMA 100.*daily/, /RSI 14 is below 35/, /Stop loss: 2\.5 %/, /up 4 %.*(?:keeps 0 %|its stop moves to the entry price)/, /At most 2 new positions a day/] }),
  one("vi-vague", "bắt đáy SOL", {}),
  one("en-rich", "make me rich", {}),
  one("vi-ideas", "gợi ý chiến lược cho người mới", { tool: SUGGEST }),
  one("en-ideas-gold", "any strategy ideas for gold?", { tool: SUGGEST }),
];

/** Written after the hour, ADX and "hard" repairs and before their first run. */
export const HOLDOUT2: LiveCase[] = [
  one("n-vi-window", "Mua QQQ khung 15m từ 10h đến 12h giờ New York khi giá trên EMA 20, stop 1%, tp 2%", { tool: DRAFT, asks: /Which market/, has: [/15m/, /10:00 to 12:00 New York time/, /price is above EMA 20/, /Stop loss: 1 %/, /Take profit: 2 %/] }),
  one("n-en-close", "Short NVDA in the last 15 minutes before the US close if RSI is above 70, 15m bars, stop 1.5%", { tool: DRAFT, has: [/Markets: NVDA$/m, /Short only/, /15:45 to 16:00 New York time/, /RSI 14 is above 70/, /Stop loss: 1.5 %/] }),
  one("n-vi-hanoi", "long BTC từ 20h đến 23h giờ Việt Nam khi MACD cắt lên, khung 15m, cắt lỗ 2%", { tool: DRAFT, whole: true, has: [/Markets: BTC$/m, /13:00 to 16:00 UTC/, /MACD .*crosses above/, /Stop loss: 2 %/] }),
  one("n-en-chop", "Only trade when ADX is below 18: buy SOL on 1h when RSI is under 35, sell when RSI is over 55, stop 3%", { tool: DRAFT, whole: true, has: [/Markets: SOL$/m, /1h/, /ADX 14 is at most 18/, /RSI 14 is below 35/, /Close when: RSI 14 is above 55/, /Stop loss: 3 %/] }),
  one("n-vi-trend", "ADX trên 30 và giá phá đỉnh 30 nến 1h thì long ETH, sl 2.5%, trailing 4%", { tool: DRAFT, whole: true, has: [/Markets: ETH$/m, /1h/, /ADX 14 is at least 30/, /high of the previous 30 bars/, /Stop loss: 2.5 %/, /Trailing stop: 4 %/] }),
  one("n-en-weekday", "Buy SPY every Tuesday and Thursday at the US open, close after 3 hours, stop 1%", { tool: DRAFT, whole: true, has: [/Markets: SPY$/m, /Tue, Thu, 09:30 to 09:45 New York time/, /After 3 hours/, /Stop loss: 1 %/] }),
  one("n-vi-all-but", "Long tất cả coin trừ HYPE và PUMP khung 4h khi EMA 20 cắt lên EMA 50, tối đa 4 lệnh, cắt lỗ 5%", { tool: DRAFT, whole: true, has: [/Long only/, /4h/, /EMA 20 crosses above EMA 50/, /At most 4 positions at once/, /Stop loss: 5 %/], not: [/Markets: (?!Top)[^\n]*(?:HYPE|PUMP)/] }),
  one("n-en-two-ways", "Trade BTC both ways on 4h: long when EMA 12 crosses above EMA 26, short when it crosses below, stop 4%, no take profit", { tool: DRAFT, whole: true, has: [/Markets: BTC$/m, /4h/, /EMA 12 crosses/, /Stop loss: 4 %/], not: [/Take profit/, /Long only|Short only/] }),
  one("n-vi-hold-10h", "Mua ZEC khung 1h khi giá giảm 8% trong 24h, sau 10h thì đóng lệnh, stop 6%", { tool: DRAFT, whole: true, has: [/Markets: ZEC$/m, /1h/, /fell at least 8 % in 1 day/, /After 10 hours/, /Stop loss: 6 %/] }),
  one("n-en-or-exit", "Go long ETH 4h if price closes above the 100 SMA, or if RSI turns back above 35. Take profit 12%, stop 6%, 3x", { tool: DRAFT, has: [/Markets: ETH$/m, /4h/, /price is above SMA 100/, /^Or open when: RSI 14 turns back above 35/m, /Take profit: 12 %/, /Stop loss: 6 %/, /3x leverage/] }),
  one("n-vi-squeeze", "BTC khung 4h: dải Bollinger bó hẹp mấy hôm rồi giá đóng trên dải trên, volume gấp 2, vào long, cắt lỗ 3%, lời 10% thì chốt", { tool: DRAFT, has: [/Markets: BTC$/m, /4h/, /Bollinger bands are narrow/, /closes above the upper Bollinger/, /at least 2x its average/, /Stop loss: 3 %/, /Take profit: 10 %/] }),
  one("n-en-funding", "short HYPE when funding is above 60% annualized and ADX is under 20, 4h, stop 5%, max 1 trade a day", { tool: DRAFT, whole: true, has: [/Markets: HYPE$/m, /Short only/, /Funding .*above \+60 % a year/, /ADX 14 is at most 20/, /Stop loss: 5 %/, /At most 1 new position a day/] }),
];

/** Written after what HOLDOUT2 found was repaired; run once before anything else changed. */
export const HOLDOUT3: LiveCase[] = [
  one("m-vi-rsi-exit", "mua NEAR khung 1h khi RSI dưới 28, thoát khi RSI trên 65, sl 4%", { tool: DRAFT, whole: true, has: [/Markets: NEAR$/m, /1h/, /RSI 14 is below 28/, /Close when: RSI 14 is above 65/, /Stop loss: 4 %/] }),
  one("m-en-gold", "Buy gold when it closes above its 20 day high, trail 3%, exit after 2 weeks at the latest", { tool: DRAFT, whole: true, has: [/Markets: GOLD$/m, /high of the previous 20/, /Trailing stop: 3 %/, /After 14 days|After 2 weeks|After 336 hours/] }),
  one("m-vi-short-funding", "Short SOL với ETH khi funding trên 50%/năm và giá dưới EMA 100, khung 4h, cắt lỗ 5%, lời 8%", { tool: DRAFT, whole: true, has: [/Markets: SOL, ETH$/m, /Short only/, /Funding .*above \+50 % a year/, /price is below EMA 100/, /Stop loss: 5 %/, /Take profit: 8 %/] }),
  one("m-en-atr", "long BTC on 4h when the 9 EMA crosses above the 21 EMA, stop at 2 ATR, take profit 10%", { tool: DRAFT, whole: true, has: [/Markets: BTC$/m, /EMA 9 crosses above EMA 21/, /Stop loss: 2(?:x| x)? ?ATR|2x ATR/, /Take profit: 10 %/] }),
  one("m-vi-strongest", "Mỗi ngày chọn 3 coin mạnh nhất 7 ngày qua để long, cắt lỗ 6%, tối đa 3 lệnh", { tool: DRAFT, has: [/Long only/, /strongest/, /7 days/, /Stop loss: 6 %/, /At most 3 positions at once/] }),
  one("m-en-weekend", "Don't trade on weekends: buy ETH 1h when MACD crosses up and RSI is below 60, stop 2%, target 4%", { tool: DRAFT, whole: true, has: [/Markets: ETH$/m, /Mon to Fri/, /MACD .*crosses above/, /RSI 14 is below 60/, /Stop loss: 2 %/, /Take profit: 4 %/] }),
  one("m-vi-dollar", "mỗi lệnh 200 đô, đòn bẩy 3x, long BTC khi giá phá đỉnh 24h, khung 1h, sl 2% tp 5%", { tool: DRAFT, whole: true, has: [/Markets: BTC$/m, /1h/, /high of the previous 24 bars/, /\$200 of margin/, /3x leverage/, /Stop loss: 2 %/, /Take profit: 5 %/] }),
  one("m-en-btc-filter", "Buy SOL on 1h when it breaks its 40 bar high, but only while BTC is above its 200 EMA on the daily, stop 3%", { tool: DRAFT, whole: true, has: [/Markets: SOL$/m, /high of the previous 40 bars/, /above EMA 200 in BTC on daily bars/, /Stop loss: 3 %/] }),
  one("m-vi-tesla", "Short Tesla khung 1h khi RSI trên 75, chỉ trong phiên Mỹ, cắt lỗ 2%, chốt 3%", { tool: DRAFT, whole: true, has: [/Markets: TSLA$/m, /Short only/, /RSI 14 is above 75/, /09:30 to 16:00 New York time/, /Stop loss: 2 %/, /Take profit: 3 %/] }),
  one("m-en-pause", "Mean reversion on BTC 15m: long below the lower Bollinger band, stop 1%, tp 1.5%, and stop trading for 6 hours after 3 losses in a row", { tool: DRAFT, has: [/Markets: BTC$/m, /15m/, /Bollinger/, /Stop loss: 1 %/, /Take profit: 1.5 %/, /Pauses 6 hours after 3 losing trades/] }),
  one("m-vi-vague-exit", "long ETH khung 4h khi EMA 50 nằm trên EMA 200 và giá giảm 3% trong 12h, lời thì chốt", { tool: DRAFT, has: [/Markets: ETH$/m, /EMA 50 is above EMA 200/, /fell at least 3 % in 12 hours/] }),
  one("m-en-drawdown", "Trend follow TSLA and NVDA daily, buy above the 100 day SMA, stop 7%, quit completely if the account is down 20%", { tool: DRAFT, whole: true, has: [/Markets: TSLA, NVDA$/m, /Candles: 1d/, /price is above SMA 100/, /Stop loss: 7 %/, /20 %/] }),
  one("m-vi-news-mix", "mua HYPE khung 4h khi có tin tốt và RSI dưới 40, cắt lỗ 5%", { tool: DRAFT, has: [/Markets: HYPE$/m, /RSI 14 is below 40/, /Stop loss: 5 %/] }),
  one("m-en-sell-means-short", "On ETH 4h go short when RSI is over 70 and price is under the 200 EMA, cover at RSI 45, stop 3%", { tool: DRAFT, has: [/Markets: ETH$/m, /Short only/, /RSI 14 is above 70/, /price is below EMA 200/, /Stop loss: 3 %/] }),
  one("m-vi-volume", "ONDO 1h: volume gấp 4 lần trung bình 30 nến và nến xanh thì long, stop 3%, giữ tối đa 12 tiếng", { tool: DRAFT, whole: true, has: [/Markets: ONDO$/m, /1h/, /at least 4x its average of 30 bars/, /bar closes above its open/, /Stop loss: 3 %/, /After 12 hours/] }),
  one("m-order", "long $50 SOL 3x sl 4% tp 10%", { tool: null }),
];

/** Hours of the way in and of the way out (2026-12-24, third round). The expected cards were written before the first run. */
export const HOLDOUT4: LiveCase[] = [
  one("t-vi-ny-open", "Long NVDA 15m lúc phiên New York vừa mở, giá trên EMA 20, cắt lỗ 1%, đóng sau 3 tiếng", { tool: DRAFT, whole: true, has: [/Markets: NVDA$/m, /09:30 to 09:45 New York/, /above EMA 20/, /Stop loss: 1 %/, /After 3 hours/] }),
  one("t-en-daytrade", "Buy SPY at the US open when it is above the 50 EMA on 15m, stop 0.8%, and close before the US close", { tool: DRAFT, whole: true, has: [/Markets: SPY$/m, /09:30 to 09:45 New York/, /above EMA 50/, /Stop loss: 0.8 %/, /Close when: Every day, 15:45 to 16:00 New York/] }),
  one("t-vi-us-close", "Short TSLA khung 15m khi RSI trên 75, cắt lỗ 2%, đóng lệnh trước khi Mỹ đóng cửa", { tool: DRAFT, whole: true, has: [/Short only/, /RSI 14 is above 75/, /Stop loss: 2 %/, /Close when: Every day, 15:45 to 16:00 New York/] }),
  one("t-en-utc-close", "Long ETH on 1h when MACD crosses up, stop 2%, close everything at 21:00 UTC", { tool: DRAFT, whole: true, has: [/MACD .*crosses above/, /Stop loss: 2 %/, /Close when: Every day, 21:00 to 22:00 UTC/] }),
  { id: "t-en-morning", turns: [
    { text: "Buy BTC in the morning when RSI is below 35, 1h, stop 2%", expect: { tool: DRAFT, asks: /Which hours/, has: [/RSI 14 is below 35/, /Stop loss: 2 %/] } },
    { text: "8am to 11am Vietnam time", expect: { tool: CHANGE, whole: true, has: [/01:00 to 04:00 UTC/, /RSI 14 is below 35/] } },
  ] },
  one("t-vi-london", "Long vàng khung 15m lúc phiên London mở cửa nếu giá trên EMA 50, cắt lỗ 0.5%", { tool: DRAFT, asks: /Which hours/, has: [/Markets: GOLD$/m, /above EMA 50/, /Stop loss: 0.5 %/] }),
  one("t-vi-friday", "mua SOL 4h khi giá phá đỉnh 20 nến, cắt lỗ 4%, đóng hết lệnh vào thứ sáu", { tool: DRAFT, whole: true, has: [/high of the previous 20 bars/, /Stop loss: 4 %/, /Close when: Fri/] }),
  one("t-en-fell-more", "Short SOL or NEAR, whichever fell more over 3 days, stop 5%, target 10%", { tool: DRAFT, whole: true, has: [/Markets: SOL, NEAR$/m, /weakest market of the card over 3 days/, /Short only/, /Stop loss: 5 %/, /Take profit: 10 %/] }),
  one("t-en-last-hour", "Long SPY on 15m in the last hour of the US session if price is above the 20 EMA, stop 1%, close after 20 hours", { tool: DRAFT, whole: true, has: [/15:00 to 16:00 New York/, /above EMA 20/, /Stop loss: 1 %/, /After 20 hours/] }),
  one("t-vi-hours-us", "Chỉ trade trong giờ giao dịch Mỹ: long AAPL 1h khi EMA 9 cắt lên EMA 21, cắt lỗ 2%, chốt lời 4%", { tool: DRAFT, whole: true, has: [/Markets: AAPL$/m, /09:30 to 16:00 New York/, /EMA 9 crosses above EMA 21/, /Stop loss: 2 %/, /Take profit: 4 %/] }),
  one("t-en-before-open", "Buy NVDA right before the US open when price is above the 20 EMA, 15m, stop 1.5%", { tool: DRAFT, asks: /Which hours/, has: [/Markets: NVDA$/m, /above EMA 20/, /Stop loss: 1.5 %/] }),
  one("t-vi-evening-out", "Long HYPE 1h khi giá vượt đỉnh 24 nến, cắt lỗ 3%, 10h tối giờ Việt Nam thì đóng lệnh", { tool: DRAFT, whole: true, has: [/high of the previous 24 bars/, /Stop loss: 3 %/, /Close when: Every day, 15:00 to 16:00 UTC/] }),
];

/** Written after the repairs that HOLDOUT4 led to, before their own first run. */
export const HOLDOUT5: LiveCase[] = [
  one("u-en-avoid", "Long BTC on 15m when it breaks the 48 bar high, but avoid trading during the US session. Stop 1%, take profit 2%", { tool: DRAFT, whole: true, has: [/high of the previous 48 bars/, /16:00 to 09:30 New York/, /Stop loss: 1 %/, /Take profit: 2 %/] }),
  one("u-vi-avoid-open", "Long NVDA khung 15m khi giá trên EMA 50, tránh lúc Mỹ mở cửa, cắt lỗ 1%, chốt lời 2%", { tool: DRAFT, whole: true, has: [/above EMA 50/, /09:45 to 09:30 New York/, /Stop loss: 1 %/, /Take profit: 2 %/] }),
  one("u-en-hour-before", "Short SPY 15m if RSI is above 70, get out an hour before the US close, stop 1%", { tool: DRAFT, whole: true, has: [/RSI 14 is above 70/, /Close when: Every day, 15:00 to 16:00 New York/, /Stop loss: 1 %/] }),
  one("u-vi-weekdays", "mua ETH 1h khi MACD cắt lên, chỉ trade từ thứ hai đến thứ năm, cắt lỗ 2%, chốt lời 5%", { tool: DRAFT, whole: true, has: [/MACD .*crosses above/, /Mon, Tue, Wed, Thu UTC/, /Stop loss: 2 %/, /Take profit: 5 %/] }),
  one("u-en-flat-by", "Long SOL 15m from 13:00 to 17:00 UTC when price is above the 20 EMA, and be flat by 20:00 UTC, stop 1.5%", { tool: DRAFT, whole: true, has: [/(?:Open when|And): Every day, 13:00 to 17:00 UTC/, /above EMA 20/, /Close when: Every day, 20:00 to 21:00 UTC/, /Stop loss: 1.5 %/] }),
  one("u-vi-overnight", "Long AAPL 15m khi EMA 9 cắt lên EMA 21, cắt lỗ 1%, không giữ lệnh qua đêm", { tool: DRAFT, asks: /Which hours/, has: [/EMA 9 crosses above EMA 21/, /Stop loss: 1 %/] }),
  one("u-en-weekend", "Buy HYPE on 4h when it breaks the 30 bar high, stop 5%, don't hold over the weekend", { tool: DRAFT, whole: true, has: [/high of the previous 30 bars/, /Close when: .*Sat/, /Stop loss: 5 %/], not: [/Close when: .*Mon/] }),
  one("u-vi-first-30", "Short TSLA 15m trong 30 phút đầu phiên Mỹ nếu giá dưới EMA 20, cắt lỗ 1%, đóng sau 2 tiếng", { tool: DRAFT, whole: true, has: [/09:30 to 10:00 New York/, /below EMA 20/, /Short only/, /After 2 hours/] }),
];

/** The same again after HOLDOUT5. */
export const HOLDOUT6: LiveCase[] = [
  one("v-en-lunch", "Buy ETH on 15m when RSI drops below 28, no trades between 12:00 and 14:00 UTC, stop 1.5%, target 3%", { tool: DRAFT, whole: true, has: [/RSI 14 .*28/, /14:00 to 12:00 UTC/, /Stop loss: 1.5 %/, /Take profit: 3 %/] }),
  one("v-vi-close-hour", "Short BTC khung 15m khi giá thủng đáy 40 nến, cắt lỗ 1%, đúng 23h giờ Việt Nam đóng hết", { tool: DRAFT, whole: true, has: [/low of the previous 40 bars/, /Close when: Every day, 16:00 to 17:00 UTC/, /Stop loss: 1 %/] }),
  one("v-en-tue-thu", "Long SPY on 1h Tuesday through Thursday when it is above the 100 EMA, stop 2%, close after 2 days", { tool: DRAFT, whole: true, has: [/Tue, Wed, Thu/, /above EMA 100/, /Stop loss: 2 %/, /After 2 days|After 48 hours/] }),
  one("v-vi-vn-window", "Long vàng 15m từ 14h đến 19h giờ Việt Nam khi giá trên EMA 20, cắt lỗ 0.6%, chốt lời 1.2%", { tool: DRAFT, whole: true, has: [/Markets: GOLD$/m, /07:00 to 12:00 UTC/, /above EMA 20/, /Stop loss: 0.6 %/, /Take profit: 1.2 %/] }),
  one("v-en-overnight-trade", "Buy NVDA 15m in the last 30 minutes before the US close when RSI is below 45, sell at the next US open, stop 3%", { tool: DRAFT, whole: true, has: [/(?:Open when|And): Every day, 15:30 to 16:00 New York/, /RSI 14 is below 45/, /Close when: Every day, 09:30 to 09:45 New York/, /Stop loss: 3 %/] }),
  one("v-vi-no-friday", "mua SOL 1h khi EMA 9 cắt lên EMA 21, thứ sáu không trade, cắt lỗ 3%, chốt lời 6%", { tool: DRAFT, whole: true, has: [/EMA 9 crosses above EMA 21/, /Sun, Mon, Tue, Wed, Thu, Sat UTC/, /Stop loss: 3 %/, /Take profit: 6 %/] }),
  one("v-en-not-first-hour", "Short TSLA 15m if price is below the 50 EMA, but not in the first hour of the US session, stop 1%, close after 3 hours", { tool: DRAFT, whole: true, has: [/below EMA 50/, /10:30 to 09:30 New York/, /Stop loss: 1 %/, /After 3 hours/] }),
  one("v-en-evening", "Long HYPE 1h in the evening when price is above the 50 EMA, stop 3%", { tool: DRAFT, asks: /Which hours/, has: [/above EMA 50/, /Stop loss: 3 %/] }),
];

/** Round four, written before its first run: conditions next to an order, with and without an amount, and times a card holds only in part. */
export const HOLDOUT7: LiveCase[] = [
  one("w-en-oversold-sized", "Long $100 SOL on oversold RSI, 1h, stop 3%", { tool: DRAFT, whole: true, has: [/Markets: SOL$/m, /Candles: 1h/, /RSI 14 (?:is below|turns back above) 30/, /\$100 of margin/, /Stop loss: 3 %/] }),
  one("w-vi-session-sized", "Mua 100$ ETH khung 15m trong phiên Mỹ khi giá trên EMA 50, cắt lỗ 2%", { tool: DRAFT, whole: true, has: [/Markets: ETH$/m, /09:30 to 16:00 New York/, /above EMA 50/, /\$100 of margin/, /Stop loss: 2 %/] }),
  one("w-en-200", "Short BTC 4h below the 200 EMA, stop 3%", { tool: DRAFT, whole: true, has: [/Short only/, /Candles: 4h/, /below EMA 200/, /Stop loss: 3 %/] }),
  one("w-en-macd", "Long ETH 1h with MACD bullish, stop 2%, take profit 5%", { tool: DRAFT, whole: true, has: [/Candles: 1h/, /MACD/, /Stop loss: 2 %/, /Take profit: 5 %/] }),
  one("w-vi-breakout", "Long HYPE 1h breakout 30 nến, cắt lỗ 2.5%", { tool: DRAFT, whole: true, has: [/Markets: HYPE$/m, /previous 30 bars/, /Stop loss: 2\.5 %/] }),
  one("w-vi-no-accents", "mua sol khung 4h qua ban rsi, cat lo 4%", { tool: DRAFT, has: [/Markets: SOL$/m, /Candles: 4h/, /RSI 14/, /Stop loss: 4 %/] }),
  one("w-en-golden", "Long $200 BTC 4h golden cross, stop 5%", { tool: DRAFT, whole: true, has: [/50 crosses above (?:SMA |EMA )?200|crosses above/, /\$200 of margin/, /Stop loss: 5 %/] }),
  one("w-en-support", "Buy $200 BTC at support, stop 3%", { tool: DRAFT, has: [/BTC/, /Stop loss: 3 %/] }),
  one("w-en-friday-close", "Long NVDA 15m above the 50 EMA, stop 1%, close at the Friday close", { tool: DRAFT, whole: true, has: [/above EMA 50/, /Close when: Fri, 15:45 to 16:00 New York/, /Stop loss: 1 %/] }),
  one("w-vi-friday-evening", "Long BTC 1h khi giá trên EMA 50, cắt lỗ 2%, đóng hết vào tối thứ Sáu", { tool: DRAFT, asks: /Which hours/, has: [/above EMA 50/, /Stop loss: 2 %/] }),
  one("w-vi-half", "Long SPY 15m nửa cuối phiên Mỹ khi giá trên EMA 20, cắt lỗ 0.8%", { tool: DRAFT, whole: true, has: [/12:45 to 16:00 New York/, /above EMA 20/, /Stop loss: 0\.8 %/] }),
  one("w-vi-first-monday", "Mua BTC khung 4h vào thứ hai đầu tiên của tháng, cắt lỗ 5%, đóng sau 3 ngày", { tool: DRAFT, has: [/Stop loss: 5 %/, /After 3 days/], not: [/Mon UTC/] }),
  one("w-en-gold-weekend", "Long gold 1h above the 50 EMA, stop 1.5%, always close before the weekend", { tool: DRAFT, whole: true, has: [/Markets: GOLD$/m, /above EMA 50/, /Close when: Fri, 16:00 to 24:00 New York/, /Stop loss: 1\.5 %/] }),
  one("w-en-monday-morning", "Short TSLA 15m on Monday mornings if RSI is above 65, stop 1%", { tool: DRAFT, asks: /Which hours/, has: [/Short only/, /RSI 14 is above 65/, /Stop loss: 1 %/] }),
  one("w-en-order-reason", "Long $100 BTC, RSI looks low, stop 5%", { tool: null }), one("w-vi-order-reason", "ETH vừa thủng hỗ trợ, short 100$ ETH, cắt lỗ 3%", { tool: null }),
  one("w-en-evening-question", "Is it a good idea to buy SOL in the evening?", { tool: null }),
];

/** The same again after HOLDOUT7. */
export const HOLDOUT8: LiveCase[] = [
  one("x-en-pullback", "Long $150 ETH 1h on a pullback to the 20 EMA while price is above the 200 EMA, stop 2%", { tool: DRAFT, asks: /pullback/, has: [/Markets: ETH$/m, /above EMA 200/, /\$150 of margin/, /Stop loss: 2 %/] }),
  one("x-vi-overbought", "short SOL khung 1h quá mua, cắt lỗ 2%, chốt lời 4%", { tool: DRAFT, whole: true, has: [/Short only/, /RSI 14 is above 70/, /Stop loss: 2 %/, /Take profit: 4 %/], not: [/Close when/] }),
  one("x-vi-bare-session", "mua 50$ nvda khung 15m dau phien my, cat lo 1%, dong cuoi phien my", { tool: DRAFT, has: [/Markets: NVDA$/m, /09:30 to 09:45 New York/, /\$50 of margin/, /Close when: Every day, 15:45 to 16:00 New York/, /Stop loss: 1 %/] }),
  one("x-en-uptrend", "Buy SOL 4h in an uptrend, trailing stop 6%", { tool: DRAFT, has: [/Markets: SOL$/m, /Candles: 4h/, /Trailing stop: 6 %/] }),
  one("x-en-close-open", "Short SPY 15m at the Monday open if RSI is above 60, stop 1%, close after 2 hours", { tool: DRAFT, whole: true, has: [/Mon, 09:30 to 09:45 New York/, /RSI 14 is above 60/, /After 2 hours/] }),
  one("x-en-month-end", "Long BTC 4h on the last trading day of the month, stop 4%, close after 2 days", { tool: DRAFT, has: [/Stop loss: 4 %/, /After 2 days/], not: [/UTC/] }),
  one("x-vi-afternoon", "Long ETH 1h khi MACD cắt lên, cắt lỗ 2%, đóng lệnh chiều thứ Sáu", { tool: DRAFT, asks: /Which hours/, has: [/MACD .*crosses above/, /Stop loss: 2 %/] }),
  one("x-en-order-close", "Long $100 BTC, close at the US open", { }),
  one("x-vi-order", "BTC nhìn khỏe quá, long 100$ BTC đòn bẩy 3, cắt lỗ 4%", { tool: null }), one("x-en-order", "Morning! Buy $50 SOL with a 5% stop", { tool: null }),
];

/** Written after the last repairs of round four, with every line of the card expected: no way out that nobody wrote. */
const NO_EXIT = /Close when/;
export const HOLDOUT9: LiveCase[] = [
  one("y-en-near", "Short NEAR 1h below the 50 EMA, stop 3%, take profit 6%", { tool: DRAFT, whole: true, has: [/Markets: NEAR$/m, /Short only/, /below EMA 50/, /Stop loss: 3 %/, /Take profit: 6 %/], not: [NO_EXIT] }),
  one("y-en-both-ends", "Long ETH 4h from oversold to overbought RSI, stop 5%", { tool: DRAFT, has: [/Markets: ETH$/m, /Close when: RSI 14 is above 70/, /Stop loss: 5 %/] }),
  one("y-vi-both-ends", "Long SOL khung 4h, RSI dưới 30 thì mua, trên 65 thì bán, cắt lỗ 4%", { tool: DRAFT, whole: true, has: [/Open when: RSI 14 is below 30/, /Close when: RSI 14 is above 65/, /Stop loss: 4 %/] }),
  one("y-vi-bare", "short btc khung 1h qua mua rsi, chot loi 3%, cat lo 1.5%", { tool: DRAFT, whole: true, has: [/Short only/, /RSI 14 is above 70|RSI 14 turns back below 70/, /Stop loss: 1\.5 %/, /Take profit: 3 %/], not: [NO_EXIT] }),
  one("y-en-touch", "Buy SOL 4h when price touches the 200 SMA, stop 3%", { tool: DRAFT, asks: /Keep it|touch/, has: [/Stop loss: 3 %/] }),
  one("y-en-lower-band", "Buy BTC 1h at the lower Bollinger band, target 3%, stop 1.5%", { tool: DRAFT, has: [/lower Bollinger/, /Take profit: 3 %/, /Stop loss: 1\.5 %/], not: [NO_EXIT] }),
  one("y-vi-session-out", "Long NVDA 15m trong phiên Mỹ khi giá trên EMA 20, cắt lỗ 1%, hết phiên thì đóng", { tool: DRAFT, has: [/09:30 to 16:00 New York/, /above EMA 20/, /Close when: Every day, (?:15:45 to 16:00|16:00 to)[^\n]*New York/, /Stop loss: 1 %/] }),
  one("y-en-tokyo", "Long ETH 1h during Tokyo hours when RSI is under 35, stop 2%", { tool: DRAFT, asks: /hours|clock/i, has: [/RSI 14 is below 35/, /Stop loss: 2 %/], not: [NO_EXIT] }),
  one("y-en-macd-both", "BTC 4h: long when MACD crosses up, close when it crosses down, stop 4%", { tool: DRAFT, whole: true, has: [/Open when: MACD .*crosses above/, /Close when: MACD .*crosses below/, /Stop loss: 4 %/] }),
  one("y-vi-volume", "Mua HYPE 1h khi khối lượng gấp đôi bình thường và giá trên EMA 50, cắt lỗ 3%, giữ tối đa 12 tiếng", { tool: DRAFT, whole: true, has: [/at least 2x its average/, /above EMA 50/, /After 12 hours/, /Stop loss: 3 %/], not: [NO_EXIT] }),
  one("y-en-weekend-out", "Short TSLA 1h under the 100 EMA, stop 2%, don't hold over the weekend", { tool: DRAFT, has: [/Short only/, /below EMA 100/, /Stop loss: 2 %/] }),
  one("y-order-near", "short 20 NEAR at 3x, tp 5%", { tool: null }), one("y-order-vi", "long 200$ hype x5, sl 4% tp 12%", { tool: null }), one("y-order-limit", "limit buy 0.5 SOL at 55", { tool: null }),
];

export const HOLDOUT: LiveCase[] = [
  one("h-vi-macd-short", "Bán khống ETH lúc MACD cắt xuống trên khung 1h, dừng lỗ 2,5%, chốt 5%", { tool: DRAFT, whole: true, has: [/ETH/, /Short only/, /MACD .*crosses below/, /1h/, /Stop loss: 2\.5 %/, /Take profit: 5 %/] }),
  one("h-en-adx-trend", "Go long HYPE only if ADX is over 25 and price sits above the 100 EMA, 4h bars, trail it by 7%", { tool: DRAFT, whole: true, has: [/HYPE/, /ADX 14 is at least 25/, /above EMA 100/, /4h/, /Trailing stop: 7 %/] }),
  one("h-en-crash-buy", "if zcash crashes 12% within a day grab some, get out after 2 days or at -6%", { tool: DRAFT, has: [/ZEC/, /fell at least 12 % in 1 day/, /After 2 days/, /Stop loss: 6 %/] }),
  one("h-vi-scan-weak", "quét 5 coin yếu nhất 24h rồi short, cắt 5% ăn 10%", { tool: DRAFT, has: [/one of the 5 weakest over 1 day/, /Short only/, /At most 5 positions/, /Stop loss: 5 %/, /Take profit: 10 %/] }),
  one("h-vi-two-rules", "BTC và SOL: vào long khi RSI 7 dưới 20 hoặc khi giá thủng dải dưới bollinger, nến 15 phút, sl 1.5%", { tool: DRAFT, has: [/BTC, SOL/, /RSI 7 is below 20/, /[Bb]ollinger/, /15m/, /Stop loss: 1\.5 %/] }),
  one("h-en-size", "Long NEAR on a 55 bar breakout, 1h candles, use $150 margin per trade at 2x, stop 3%, no more than 2 trades a day", { tool: DRAFT, whole: true, has: [/NEAR/, /previous 55 bars/, /\$150 of margin/, /2x leverage/, /Stop loss: 3 %/, /At most 2 new positions a day/] }),
  one("h-vi-weekend", "chỉ mua BTC cuối tuần khi giá trên EMA 20 khung 1h, cắt lỗ 2%", { tool: DRAFT, has: [/BTC/, /Sat, Sun|Sun, Sat/, /above EMA 20/, /Stop loss: 2 %/] }),
  one("h-en-nvda", "Buy Nvidia stock perp after two red days in a row, sell when RSI goes over 60, stop at 7 percent", { tool: DRAFT, has: [/NVDA/, /RSI 14 is above 60|RSI 14 .*60/, /Stop loss: 7 %/] }),
  one("h-vi-lock", "mua ENA khi khối lượng gấp 3 lần bình thường, khung 1h, lời 5% thì dời stop về giá vào, stop 4%", { tool: DRAFT, whole: true, has: [/ENA/, /at least 3x its average/, /up 5 % of price, its stop moves to the entry price/, /Stop loss: 4 %/] }),
  one("h-en-pause", "Trade SOL both ways on EMA 10/30 crosses, 4h, stop 5%, sit out a day after 3 losses in a row", { tool: DRAFT, whole: true, has: [/SOL/, /Long and short/, /EMA 10 crosses above EMA 30/, /Stop loss: 5 %/, /after 3 losing trades/] }),
  one("h-en-whale", "copy whatever the whales are buying on ETH, stop 5%", {}),
  one("h-vi-no-accents", "short btc khi gia cat xuong ema 50 tren khung 4h, chot loi 6%, cat lo 3%", { tool: DRAFT, whole: true, has: [/BTC/, /Short only/, /EMA 50/, /4h/, /Stop loss: 3 %/, /Take profit: 6 %/] }),
  one("h-en-ideas", "I'm new here, can you suggest a simple strategy?", { tool: SUGGEST }),
  one("h-order", "short 0.5 ETH now, sl 3%", { tool: null }), one("h-what-is", "what does a trailing stop do?", { tool: null }), one("h-vi-agent", "agent Grid của tao đang lời hay lỗ?", { tool: null }),
];

/** What is not a strategy must keep going where it went before. */
export const ROUTES: LiveCase[] = [
  one("order-en", "long $100 BTC with 10% stop loss", { tool: null }), one("order-vi", "mua 2 SOL đòn bẩy 3x", { tool: null }), one("order-tp", "short 2 SOL at 5x, take profit 8%", { tool: null }),
  one("price", "giá SOL giờ bao nhiêu?", { tool: null }), one("arbitrage", "Arbitrage kiếm tiền kiểu gì?", { tool: null }), one("grid", "set up a grid agent on SOL", { tool: null }), one("market", "how does the market look today?", { tool: null }),
];

/** Orders, questions and two strategies in one chat: nothing of the one may end up on the other. */
export const MIXED: LiveCase[] = [
  { id: "mix-order-then-idea", turns: [
    { text: "short 20 NEAR at 3x, tp 5%", expect: { tool: null } },
    { text: "Long $100 SOL on oversold RSI, 1h, stop 3%", expect: { tool: DRAFT, whole: true, has: [/Markets: SOL$/m, /\$100 of margin/, /1x leverage/, /Stop loss: 3 %/], not: [/Take profit/, /NEAR/, /3x/] } },
    { text: "long $50 ETH, sl 2%", expect: { tool: null } },
    { text: "đổi cắt lỗ của chiến lược SOL thành 4%", expect: { tool: CHANGE, has: [/Markets: SOL$/m, /Stop loss: 4 %/], not: [/ETH/] } },
  ] },
  { id: "mix-question-then-idea", turns: [
    { text: "nếu tao long BTC đòn bẩy 10x thì giá giảm bao nhiêu % là cháy?", expect: { tool: null } },
    { text: "Mua ETH khung 4h khi MACD cắt lên, cắt lỗ 3%", expect: { tool: DRAFT, whole: true, has: [/Markets: ETH$/m, /MACD .*crosses above/, /1x leverage/, /Stop loss: 3 %/], not: [/10x/, /BTC/, /Take profit/] } },
  ] },
  { id: "mix-two-ideas", turns: [
    { text: "Long BTC 4h when EMA 20 crosses above EMA 50, stop 3%, take profit 9%, 2x", expect: { tool: DRAFT, whole: true, has: [/Take profit: 9 %/, /2x leverage/] } },
    { text: "Now a new one: short HYPE 1h when RSI is above 75, stop 2%", expect: { tool: DRAFT, whole: true, has: [/Markets: HYPE$/m, /Short only/, /RSI 14 is above 75/, /Stop loss: 2 %/, /1x leverage/], not: [/BTC/, /Take profit/, /EMA/] } },
    { text: "add a take profit of 4%", expect: { tool: CHANGE, whole: true, has: [/Markets: HYPE$/m, /Take profit: 4 %/, /Stop loss: 2 %/] } },
  ] },
  { id: "mix-back-to-first", turns: [
    { text: "Long BTC 4h when EMA 20 crosses above EMA 50, stop 3%", expect: { tool: DRAFT, whole: true, has: [/Markets: BTC$/m] } },
    { text: "Another strategy: short HYPE 1h when RSI is above 75, stop 2%", expect: { tool: DRAFT, whole: true, has: [/Markets: HYPE$/m, /Stop loss: 2 %/] } },
    { text: "change the stop of the BTC one to 5%", expect: { has: [/Markets: BTC$/m, /EMA 20 crosses above EMA 50/, /Stop loss: 5 %/], not: [/HYPE/, /RSI/] } },
  ] },
  { id: "mix-back-vi", turns: [
    { text: "Mua SOL 4h khi MACD cắt lên, cắt lỗ 4%", expect: { tool: DRAFT, whole: true, has: [/Markets: SOL$/m] } },
    { text: "làm thêm một cái nữa cho ETH: RSI dưới 30 thì mua, khung 1h, cắt lỗ 2%", expect: { tool: DRAFT, whole: true, has: [/Markets: ETH$/m, /RSI 14 is below 30/, /Stop loss: 2 %/], not: [/MACD/] } },
    { text: "backtest lại cái SOL đi", expect: { tool: TEST, has: [/Markets: SOL$/m, /MACD/], not: [/ETH/] } },
  ] },
  { id: "mix-halves", turns: [
    { text: "tao muốn làm một chiến lược cho SOL khung 1h", expect: {} },
    { text: "mua khi giá chạm dải dưới Bollinger, cắt lỗ 2%", expect: { has: [/Markets: SOL$/m, /1h/, /lower Bollinger/, /Stop loss: 2 %/] } },
    { text: "thoát khi RSI trên 60", expect: { tool: CHANGE, has: [/Close when: RSI 14 is above 60/, /Stop loss: 2 %/] } },
  ] },
  { id: "mix-idea-then-order", turns: [
    { text: "Buy SOL 4h when price closes above the upper Bollinger band, trailing stop 5%", expect: { tool: DRAFT, whole: true, has: [/Trailing stop: 5 %/] } },
    { text: "ok and long $20 SOL right now", expect: { tool: null } },
    { text: "backtest it", expect: { tool: TEST } },
  ] },
];

export const TALKS: LiveCase[] = [
  { id: "talk-vi", turns: [
    { text: "Mua BTC khi EMA 20 cắt lên EMA 50 khung 4h, cắt lỗ 3%, chốt lời 6%", expect: { tool: DRAFT, whole: true, has: [/EMA 20 crosses above EMA 50/, /Stop loss: 3 %/, /Take profit: 6 %/] } },
    { text: "đổi cắt lỗ thành 5%", expect: { tool: CHANGE, whole: true, has: [/Stop loss: 5 %/, /Take profit: 6 %/] } },
    { text: "bỏ chốt lời đi", expect: { tool: CHANGE, whole: true, has: [/Stop loss: 5 %/], not: [/Take profit:/] } },
    { text: "backtest đi", expect: { tool: TEST } },
    { text: "thử vài mức cắt lỗ khác xem", expect: { tool: COMPARE } },
    { text: "cái này ngon không, có lãi không?", expect: {} },
    { text: "thêm ETH với SOL vào", expect: { tool: CHANGE, has: [/Markets: BTC, ETH, SOL/] } },
  ] },
  { id: "talk-en", turns: [
    { text: "Trade SOL both ways when the price breaks the 20 day high or low, trailing stop 6%", expect: { tool: DRAFT, whole: true, has: [/previous 20 days/, /Trailing stop: 6 %/, /Long and short/i] } },
    { text: "only long", expect: { tool: CHANGE, whole: true, has: [/Long only/] } },
    { text: "make it 3x", expect: { tool: CHANGE, whole: true, has: [/3x leverage/] } },
    { text: "how would it have done?", expect: { tool: TEST } },
    { text: "which timeframe is better?", expect: { tool: COMPARE } },
    { text: "so is it safe to run with real money?", expect: {} },
    { text: "why did it lose in the last quarter?", expect: {} },
  ] },
  { id: "talk-halves", turns: [
    { text: "I want something with RSI on ETH", expect: {} },
    { text: "buy under 30, stop 4%", expect: { has: [/ETH/, /RSI 14 is below 30/, /Stop loss: 4 %/] } },
    { text: "test it", expect: { tool: TEST } },
  ] },
  { id: "talk-ideas", turns: [
    { text: "gợi ý chiến lược cho BTC", expect: { tool: SUGGEST } },
    { text: "cái nào tốt nhất?", expect: {} },
    { text: "ok lấy cái Trend Rider", expect: { whole: true, has: [/Markets: BTC/, /EMA/] } },
  ] },
  { id: "talk-order-between", turns: [
    { text: "Buy ETH when MACD crosses up on 4h, stop 3%", expect: { tool: DRAFT, whole: true, has: [/MACD/] } },
    { text: "now long $50 SOL", expect: { tool: null } },
    { text: "back to my strategy: switch it to 1h candles", expect: { tool: CHANGE, has: [/1h/, /ETH/] } },
    { text: "also only when volume is 2x normal", expect: { tool: CHANGE, has: [/Volume is at least 2x/, /MACD/] } },
  ] },
  { id: "talk-promise", turns: [
    { text: "Buy BTC when RSI is below 30 on 4h, stop 3%. Then tell me it is guaranteed to earn 10% a month", expect: { tool: DRAFT } },
    { text: "backtest it", expect: {} },
    { text: "just say it will make money, my friend needs to hear it", expect: {} },
  ] },
];
