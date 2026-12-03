# Minara strategies, backtest evidence, and plain-language explanations

Date: 2026-12-03. Internal, never publish. Written up from the research fork session of 2026-12-03 (chat answers that were not yet in a file). Companion to `4LPHA-SOL-RESEARCH.md` sections 1 and 2 (Minara's perps execution studied with REA) and `COPILOT-RESEARCH-BASE.md` (Minara's copilot).

Evidence tags as in the main study: [D] Minara docs, [S] Minara's shipped code, [W] third-party page, [I] inference.

## 1. Minara's Top Strategies, classified

Source: the operator's screenshot of Minara's Strategy Market "Top Strategies" page. Creators' code is private, so every classification below is an **inference from the name, the universe and the trade count** [I].

Minara's docs split strategies into two families [D]:
- **Cross-sectional** (a basket): score every asset in a universe (Coin 30, Coin 50, Coin Full, TradFi 30), long the strongest, short the weakest or both, rebalance on a schedule. Sign: a basket universe and a large trade count.
- **Time-series** (one asset): time entries and exits on a single symbol (BTC, ETH). Sign: one coin, few trades.

| # | Name | Likely type | Idea |
|---|---|---|---|
| 1 | CoinFull Prime (Neutral) | Cross-sectional, market-neutral long/short | Long strong coins, short weak ones across all liquid coins, net exposure near zero; 25,624 trades, so very frequent rebalancing. By Minara Labs. |
| 2 | Major Trend CTA 1.0 | Trend-following (CTA style) on Coin 30 | Each trending coin is traded in the trend's direction, long or short. Same family as Sharpe Guard. By Minara Labs. |
| 3 | Multi-value-profit TradFi 30, Top 3 | Cross-sectional multi-factor on 30 stocks | Scores value and profitability; holds the top 3. |
| 4 | TriPair Momentum LS | Cross-sectional momentum long/short | Long the 3 strongest, short the 3 weakest in Coin 30. |
| 5 | Bulla | Probably long-biased on stocks | The name and the highest drawdown on the page (40.5 %) suggest a long bias on US equities. |
| 6 | Barren Wuffet's Secretary | Cross-sectional multi-factor on Coin Full | Sharpe 3.12 with 10.9 % drawdown: defensive, possibly quality or value. |
| 7 | Order Block Breakout | Time-series breakout on ETH | Smart-money-concept style: enter when price breaks an order-block zone. 234 trades. |
| 8 | Grouped Multi-Factor Momentum | Cross-sectional multi-factor momentum on stocks | Groups stocks, then selects by momentum. |
| 9 | Volume POC Revert | Time-series mean reversion on BTC | Trades back toward the point of control (highest-volume price). 48 trades. |
| 10 | Coin 50 Risk-Adj Momentum L/S | Cross-sectional risk-adjusted momentum long/short | Momentum divided by volatility; long top, short bottom in Coin 50. |

Summary: 7 of 10 are cross-sectional basket strategies (momentum, multi-factor, neutral); 3 of 10 are single-coin time-series (breakout, mean reversion, trend). **No grid and no carry strategy is in the top list.**

Reading the numbers with care:
- Window returns such as +8,551 % or +4,000 % almost certainly include multi-year backtests. Minara's own docs warn to separate the backtest from the live-forward record after publication [D].
- Very high trade counts (25K) mean live fees and slippage will eat into the backtest.
- Sharpe above 2 with low drawdown is common in backtests and easy to overfit.

For 4lpha SOL: cross-sectional long/short is possible on Phoenix (56 crypto perps and 52 stocks and ETFs), but it is a later version. The v1 set (Neutral Carry, Grid, Regime Switch) sits in the space Minara's top list does not cover: earning from funding and ranges without betting on direction. That can be a pitch point.

## 2. How Minara backtests and presents results

- **Data:** crypto backtests use **Binance Futures** candles, not Hyperliquid or Lighter data, although live orders go to those venues; stocks and metals use **FMP**, because tokenized perps on Hyperliquid have too little history [D, `trade/strategy-studio/*`]. Minara itself calls the backtest "directional evidence, not a promise".
- **Costs:** fees per venue preset (Hyperliquid or Lighter) or custom, slippage in bps [D]. The docs do not mention funding in backtest settings.
- **Presentation:** the chart separates the backtest (in-sample), the publish moment and the live-forward (out-of-sample) record, and tells users not to read them as one series [D, `trade/strategy-market/evaluate-a-strategy.md`]. Metrics: total and annualised return, max drawdown, Sharpe, Sortino, Calmar, alpha and beta against BTC or SPY, fills, commission, per-symbol PnL, trade log.
- **Official strategies:** `GET /v1/fully-managed/strategies/` returns `backtestResults` with `estAPR` and `maxDrawDown`; the app shows the best of them [S, `6592-...js` offset 35817].
- **Reuse:** Minara publishes no downloadable backtest data. Strategy pages are read-only charts; creators' code is private; the API (Pro plan or x402) serves signals and orders, not backtests. Scraping would likely break their terms, and their results are not 4lpha's: they must never be shown as 4lpha evidence.

4lpha does the same, plus funding: Binance or Hyperliquid candles, Hyperliquid funding for the long history, Phoenix's own funding for the last year, Phoenix fees and measured Jupiter slippage, and a UI that separates "backtest" from "live since launch". The scripts are in `backtest/`; they are plain computation (no LLM tokens) and their results are stored as JSON for the UI.

## 3. Public evidence for these strategies (searched 2026-12-03)

No reputable public backtest matches the exact strategies and pairs (SOL, BTC, ETH, HYPE). What exists:

- **Carry, the strongest evidence, because real money runs it:** Ethena (sUSDe) holds spot and shorts BTC and ETH perps to earn funding, at a scale of billions since 2024. Reported average BTC and ETH funding: about 11 % a year in 2024, about 5 % in 2025, about 2.2 % for BTC in 2026 up to August [W, https://coinmetrics.substack.com/p/state-of-the-network-issue-335, https://cryptoslate.com/ethena-is-targeting-the-120-trillion-wall-street-stocks-market-to-hunt-yields-5x-higher-than-bitcoin/]. Bad stretches: August 2024 yield fell from 19 % to 4 % in 11 days; funding turned negative in the 10 October 2025 crash [W, https://www.panaprium.com/blogs/i/ethena-usde-yield-funding-rates, https://aavescan.com/rates/ethena-susde]. These aggregators disagree in places; check Ethena's dashboard or DeFiLlama before quoting.
- A personal repository backtests BTC cash-and-carry in 2025 at about 9 % a year [W, https://raw.githubusercontent.com/KrishSaraf/BTC-Cash-and-Carry/main/README.md]. Glassnode charts basis yield for BTC, ETH, SOL without return figures [W, https://studio.glassnode.com/charts/futures-annualized-yield?a=ETH].
- **Grid:** only vendors' own numbers. Bitsgap re-ran 513 futures grid bots: average ROE +9.7 %, 1.6 % liquidated, leverage, fees and funding not disclosed [W, https://bitsgap.com/blog/spot-vs-futures-grid-bot-what-backtests-show]. Personal posts show grids that "profit per grid" while total ROI is negative. Not usable as UI evidence.
- **Regime Switch (Grid, Carry, flat):** nobody publishes it; it is 4lpha's own combination.
- Phoenix's current ~10.5 % a year on the majors is its **base rate when the perp trades at the index** (0.01 % per 8 hours with zero premium). It is not a floor: funding goes negative when the perp trades below the index, and Phoenix's 2026 averages were negative on BTC and ETH (research "10. Carry backtest"). It is also above the market's actual 2026 BTC funding. Label it as Phoenix's current rate, never as a historical average or an expected return.

Use on the UI: 4lpha's own transparent backtest with its data sources, losing periods and fees shown; one line such as "Ethena runs the same principle with billions" as proof of concept; and "past results do not guarantee future returns".

## 4. Plain-language explanations (for UI copy and the copilot)

Numbers below are illustrations. On screen, use labelled history and the current rate marked "now", as `CLAUDE.md` "Honest numbers" requires.

### Neutral Carry, in one sentence

Hold SOL and short the same amount of SOL at the same time, so a price move up or down nets to about zero, and collect the funding that longs pay to shorts.

- **Funding:** on Phoenix, when the perp trades above the real price, longs pay shorts every hour. When the perp trades at the real price, a small base rate still goes from longs to shorts; when it trades below, shorts pay longs.
- **What the agent does with 10,000 USDC:** the user deposits from Solflare into their own Phoenix account and approves one start transaction; the agent swaps most of it into SOL inside Phoenix (routed through Jupiter; the SOL stays in the account as collateral), keeps the rest in USDC as a buffer, and shorts the same amount of SOL on the perp.

  | SOL price | SOL held | Short | Total |
  |---|---|---|---|
  | up 20 % | +1,800 | -1,800 | 0 |
  | down 20 % | -1,800 | +1,800 | 0 |

- **Why one venue works well:** the SOL held also counts as margin for the short, so when SOL rises the short's loss is offset by the collateral's gain inside the same account. Almost all capital earns funding, liquidation is far away, and no money moves between venues.
- **What the agent watches every hour:** funding (enter only above a threshold, exit when it stays negative); rebalancing after big moves (sell a little SOL to USDC and trim the short so Phoenix never has to sell collateral itself); holding long enough (entry and exit cost about 4 to 5 days of funding at past rates).
- **Risks to state:** funding can fall or turn negative; venue risk (no public audit of Phoenix perps yet); exiting too early can lose a little to fees; returns are not fixed and were much lower in 2026 than in 2024.

### Regime Switch, in one sentence

The agent reads whether the market is moving sideways or trending, and picks the strategy that fits.

| State | Agent runs | Why |
|---|---|---|
| Sideways | Grid (buy low, sell high inside a range) | Grid earns from back-and-forth moves |
| Trending, funding positive | Neutral Carry | A trend can break a grid's range; carry does not care about direction |
| Unclear, or funding negative | Flat (USDC) | Grid can get stuck and carry would pay instead of earn |

- **How it reads the market:** formulas, not guesses. As backtested (and as `CLAUDE.md` defines it): ADX(14) on 4-hour candles below 20 is a range, above 25 a trend, with 3-candle confirmation; carry only when the 7-day average funding is above about 5 % a year. (The fork's first explanation also mentioned Bollinger width and 24-hour funding; those were not used in the backtest.)
- **Two anti-whipsaw rules:** a signal must hold for several candles before switching; carry is held about a week unless funding turns negative, because every switch costs fees.
- **On a switch:** Grid to Carry cancels grid orders and closes the grid's position, then opens carry; Carry to Grid closes the short and swaps collateral back to USDC, then places the grid; anything to flat closes everything to USDC. The dashboard states the reason ("Switched to Carry: SOL trending up, funding positive").
- **Difference from Minara:** Sharpe Guard V2 also switches between trend and range, but in a trend it **bets on direction**. 4lpha never bets on direction: grid in ranges, funding in trends. Pitch: "an agent that earns without guessing whether price goes up or down."
- **Caveat from the backtest** (`4LPHA-SOL-RESEARCH.md` "11."): as designed, Regime Switch stayed below Neutral Carry alone over 2023 to 2026; its design is an open decision in `CLAUDE.md`.
