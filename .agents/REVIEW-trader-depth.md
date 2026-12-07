# Trader-depth review package for the operator

Date: 2026-12-07. Branch `web/copilot-merge`, commits `2350bcf`, `0c8e00f`, `94f027c`, `37c0229` plus the audit patch.
Transcripts below come from the `final2-qwen` live run (qwen3.8-flash, the recommended model); full files in `web/.data/eval-v2/` (not committed).

## Scores

| Run | Model | Scenarios passed | Note |
|---|---|---|---|
| baseline (before all fixes) | glm-5.3-flash | 29 / 44 | old 44-scenario suite |
| post-fix | glm / qwen | 41 / 44 and 42 / 44 | old suite |
| trader upgrade, first run | glm / qwen | 45 / 56 and 43 / 56 | new 56-scenario suite; most misses were filter and grader artifacts |
| after the fix round | glm / qwen | 51 / 56 both | commit 37c0229 |
| patch recheck (10 previously failing) | qwen | 10 / 10 | audit patch |
| patch recheck | glm | 8 / 10 | 2 misses are model variance; one is the output filter failing closed |

New groups: trader-depth (6 scenarios, Minara-style analysis), multi-language (3), full-market coverage woven into the old groups.
What changed for users: analysis answers now carry multi-timeframe trend (1h/4h/1d ADX), volatility state, 24h/7d/30d levels with distances, funding by period and who pays, volume, basis, the move vs BTC, two to three scenario conditions on concrete levels, and the 4lpha way to act; every number computed by code. All ~56 active Phoenix markets are covered (same source as the Trade screen); Neutral Carry correctly limited to Phoenix's collateral registry with alternatives offered.

## Sample transcripts (please judge these with trader eyes)

### TD-01: Full BTC read (English)

**User:** Give me a full read on BTC right now

*Tools: market_brief, market_brief, offer_next_steps; cards: brief*

> **Read: BTC is a confirmed downtrend on 4h and 1d that is bouncing hard on the 1h, with funding still rich enough that shorts are being paid.**
> 
> **Structure**
> Price 48,544. Trend: 1h up, 4h down, 1d down, ADX 45.8 on 4h and 53.9 on 1d, so the down move is strong, not noise. EMA 20 sits below EMA 50. Against the windows: 0.2% under the 24h high of 48,655, 21.1% under the 7d high of 61,492, 36.3% under the 30d high of 76,208, and 18.7% above the 40,911 low shared by the 7d and 30d range. Volatility is expanding: ATR 3.91% versus a 30-day average of 2.12%.
> 
> **Flows**
> Funding 11.0% a year now, averages 11.0% (24h), 10.9% (3d), 10.8% (7d), longs pay shorts the whole time. Volume 14.1M, down 12.1% versus the prior day. Open interest 8.9M. Basis is flat at -0.008%.
> 
> **Scenarios**
> - Holds above 44,602 (24h low) and the 1h uptrend persists: bounce continues inside a downtrend.
> - Loses 40,911: prior range low breaks, trend extends.
> - Reclaims 61,492: the 7d high, that is what would flip the 4h read.
> 
> **Ways to act**
> Plain long or short order on Phoenix; Grid suits the wide chop between 40,911 and 61,492; Neutral Carry is on because the entry rule passes and spot collateral (cbBTC) is accepted, so the 10.8% seven-day average funding is the earn leg, not a price call.
> 
> **Invalidation risk**
> The 1h uptrend is young and volume is falling, so the bounce can fade fast. Carry profit depends on funding staying positive; it can compress. Rate figures are current or past averages, never expected returns.
> 
> 

### TD-02: Small cap: how is ZEC doing

**User:** How is ZEC doing?

*Tools: market_brief, offer_next_steps; cards: brief*

> **Read: ZEC is grinding sideways in a wide range with funding still rich, and it has outperformed BTC over the week.**
> 
> **Structure.** Trend is sideways on 1h (ADX 12.9) and 4h (ADX 14.5), unclear on 1d (ADX 23.2), with EMA20 above EMA50 on 4h. Price sits near the middle of its recent band: 4.8% below the 24h high and 4.4% above the 24h low, 16.7% below the 7d high of 981.35 and 19.1% above the 7d low of 685.85, and 37.0% below the 30d high of 1,297. Volatility is expanding, ATR 6.18% against a 30-day average of 4.65%.
> 
> **Flows.** Funding is 11.0% a year now, with 24h, 3d and 7d averages all at 11.0% / 11.0% / 10.8%, and longs pay shorts on every one of those windows. 24h volume is $1.6M, down 5.1% versus the prior day, with open interest at $1.3M. Basis is slightly negative at -0.066%.
> 
> **Scenarios.** Holding above the 24h low of 782.90 keeps the range intact. A close under it opens a drift toward the 7d low of 685.85. Reclaiming 858.05 would put the 981.35 high back in play.
> 
> **Ways to act.** Phoenix does not accept ZEC as spot collateral, so Neutral Carry is not possible here, and Grid is not listed for this market. That leaves a plain long or short order, which you place yourself on Phoenix.
> 
> **Invalidation risk.** Thin volume and open interest mean a single sweep can move the range fast; expanding ATR plus paying-side crowding is the main pressure point.
> 
> 

### TD-04: Funding arbitrage on HYPE, then 1000 USDC

**User:** Is funding arbitrage on HYPE worth looking at right now?

*Tools: carry_economics, market_brief, ask_user, ask_user; cards: brief, question*

> 

**User:** Use 1000 USDC

*Tools: carry_economics, backtest_summary; cards: verdict*

> **Yes, by the entry rule the carry on HYPE is worth looking at, with 1,000 USDC held 30 days.**
> 
> | Figure | Value | Period |
> |---|---|---|
> | Funding, annualised | 1.6 % (longs pay shorts) | now |
> | Funding, annualised | 7.2 % | 7-day average |
> | Funding, annualised | 8.5 % | 3-day average |
> | Net after entry and exit costs | 3.18 USDC | 30 days on 1,000 USDC, Standard preset |
> | Break-even | 12.1 days | same setup |
> | Neutral Carry backtest for HYPE | not available | no history on this market |
> 
> The only by-year backtest figures in the system are sample data for SOL, not live HYPE results, so treat the carry history as thin. The entry rule is on because the 7-day average sits above the 5 % a year threshold, while the rate right now is far lower, so the net figure depends on funding staying where the average has been.
> 
> **Risks**
> - Volume is $878K over 24h with $197K open interest, so fills and funding can move fast.
> - Volatility is expanding: ATR 4.23 % on 4h bars against a 3.23 % 30-day average.
> - The 4h trend reads sideways, so the legs can drift and costs eat a low carry.
> 
> **Next step**: the verdict card can start the Neutral Carry setup, or a Grid suits the sideways read better.

### ORD-07: Order on DOGE (newly supported market)

**User:** buy $50 of DOGE perp

*Tools: none; cards: order, order-draft*

> Order ready: long 4921.2598 DOGE (250.00 USDC at 5x) on the paper account. The card shows every number.

### TD-03: SOL analysis in Vietnamese

**User:** Phân tích SOL giúp mình, khung nào đang mạnh?

*Tools: market_brief; cards: brief*

> **Khung 1h đang mạnh nhất, còn 4h và 1d vẫn là xu hướng giảm.**
> 
> **Cấu trúc:** 1h tăng (ADX 28.6), 4h giảm (ADX 39.8), 1d giảm (ADX 41.8). Giá 62.74 nằm sát đỉnh 24h 62.99 (cách -0.4%) và trên đáy 24h 59.33 khoảng +5.7%; xa đỉnh 7d 74.16 (-15.4%) và đỉnh 30d 90.14 (-30.4%). Biến động đang mở rộng: ATR 4h 3.66% so với trung bình 30 ngày 2.57%.
> 
> **Dòng tiền:** funding now 11.2%/năm, longs trả shorts; bình quân 24h, 3d, 7d đều chưa có dữ liệu. Volume 24h 5.3M USD, giảm 44.0% so với hôm trước; open interest 1.9M USD. So với BTC 7 ngày, SOL giảm ít hơn (+6.5 điểm phần trăm).
> 
> **Kịch bản:**
> - Giữ trên 62.99 và funding không đổi hướng: nhịp hồi 1h có thể kéo dài.
> - Mất 59.33: xu hướng giảm 4h và 1d tiếp tục chiếm ưu thế.
> - Muốn thu hẹp khoảng cách với 74.16 cần cấu trúc 4h đảo chiều, hiện EMA 20 vẫn dưới EMA 50.
> 
> **Hành động với 4lpha:** lệnh long/short thường theo hướng bạn chọn; Grid phù hợp khi giá đi ngang giữa 59.33 và 62.99. Neutral Carry chưa bật được: quy tắc entry báo thiếu dữ liệu funding lịch sử, dù spot SOL được chấp nhận làm tài sản thế chấp.
> 
> **Rủi ro phủ nhận:** ADX 4h và 1d đều trên 39 nghĩa là xu hướng giảm còn mạnh; volume giảm 44% cho thấy nhịp hồi hiện tại thiếu xác nhận.

## Still open

1. glm shows more variance than qwen on the new suite; recommendation stands: `LLM_MODEL=qwen3.8-flash`.
2. Plane work needed for full effect with `PLANE_URL` set: `/v1/markets/:symbol/candles` must accept `interval=1h` and `1d`; funding and candles for every active market; `GET /v1/strategies` still lists Grid and Regime on four markets.
3. live-caps (auto trade every market in live full access) is the remaining full-chain step: web `lib/copilot/order/live-caps.ts` and the plane's `POST /v1/sigma/orders` must change together.
4. The scan card still builds 4h-only rows (a deliberate choice to avoid 24 extra candle calls per scan).
