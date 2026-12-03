# Neutral Carry settings research (buffer, rebalance, entry and exit filters)

Date of research: 2026-12-03. Method: live page fetches and web searches; no sign-ups, logins or form submissions. Items marked "unverified" could not be confirmed on a primary page in this session.

## 1. Summary

- **Every comparable product keeps a margin or reserve cushion, and almost all fix it for the user.** Binance reserves 10 % of the investment as a fixed buffer. Pionex fixes a "fund utility rate" of 80 to 90 % (so 10 to 20 % idle) and an insurance fund rate of 5 to 20 % per product. Resolv targets 30 % margin ratio on ETH inverse perps and 42.5 % on USDC linear perps, at 2x average and 3x cap. Nobody exposes a free "buffer %" slider among the products I could verify; the user-facing knob is leverage (Binance, OKX, Gate, Pionex) or a product tier (Pionex).
- **Leverage on the short is low where it is disclosed:** Gate 1x to 3x (3x cap), Pionex combined-margin up to 3x (third-party, unverified on Pionex's own page), Resolv 2x (3x cap), Harmonix HYPE vault 1x, Gauntlet SOL Basis vault up to 2x, Hummingbot example script default 20x (an example, not a recommendation).
- **Entry filters are mostly about the realized funding trend, not the next print.** Binance and Bybit rank by the 3-day cumulative rate (APR = |3-day cumulative| / 3 x 365; Bybit halves it). Binance additionally shows a "recommended min holding period" (breakeven days from the 30-day average funding) and a spread gate (default entry spread -0.1 %). Hummingbot's example controller enters when the normalized 24h funding gap is at least 0.1 % per day (about 36 % a year).
- **Exit rules are thin and mostly manual.** Binance shows a funding-fee alert when the 3-day or next funding turns against the position; Gate says to stop when funding stays negative; Bitget exits on an exit basis rate; Hummingbot's example stops when the normalized 24h funding gap falls below -0.1 % per day (about -36 % a year) and takes profit at 1 % of position size. Ethena and Resolv do not exit; they absorb negative funding with a reserve (Reserve Fund, RLP) and Ethena shifts backing into stables. Pionex absorbs it with an insurance fund.
- **Liquidation protection is rarely documented numerically.** Binance gives the liquidation level (uniMMR below 105 %) and warns users to watch margin. Pionex has Auto-Rebalance on some products and (third-party, unverified) closes the futures leg 5 % before liquidation. Resolv sets margin ratio targets (30 % / 42.5 %) and settles PnL daily. The Drift JLP delta neutral vault (now wound down) only said hedge weights adjust dynamically.
- **Returns presentation:** APR is shown as an annualized extrapolation of current or 3-day funding (Binance, Bybit, Pionex "assuming the current rate holds"), always with "not guaranteed". Gate's worked example uses 0.03 % per 8h for 16.4 % a year. Recent history is shown by Pionex APR ranges (0.01 to 30 % or 100 %).
- **Quantitative findings for Phoenix (derived from the team's stated facts, see section 5):** with a 20 % buffer on SOL the USDC buffer runs out at +25 % price, but Phoenix's automatic spot sale (debt above 50 % of discounted spot) only starts at about +108 %, and liquidation is far beyond that. So the practical risk is the buffer being exhausted and then the hedge drifting, and the cost of carrying idle USDC, not liquidation. A rebalance trigger based on the share of buffer used (not price) is the natural design.

## 2. Comparison table

| Product | Structure | Leverage on short | Buffer / reserve | Rebalance / protection trigger | Entry filter | Exit rule | User settings | Source |
|---|---|---|---|---|---|---|---|---|
| Binance Funding Rate Arbitrage Bot | Spot plus perp, same account (Unified/PM); positive carry (short perp) or reverse carry (long perp); USDS-M, COIN-M, USDC futures; up to 10 strategies, one per symbol | User-set; no min/max given; page says leverage changes initial margin, not margin ratio | 10 % of the initial investment reserved as buffer (1,000 USDT: 900 deployed) | Liquidation if uniMMR below 105 %; no auto-rebalance described; delisting auto-closes; funding alert when 3-day or next funding turns against position | Ranks by 3-day cumulative funding (APR = abs(3d)/3 x 365); "recommended min holding period" from 30-day average funding; optional spread gate, default entry spread -0.1 %; "Skip Spread" option | Manual close (partial or full); default exit spread -0.1 %; funding-fee alert | Amount, asset, leverage, entry and exit spread, increase or decrease size, withdraw profit (min 0.002 USDT), close all or partial | Binance FAQ (url in sources) |
| Bybit Arbitrage (app tool, not a configurable bot) | Spot plus perp, UTA cross margin, both directions | Not stated | Not stated | None; Bybit says it does not manage or close positions for you | Estimated APR = abs(3-day cumulative funding) / 3 x 365 / 2 (from search snippet; page fetch timed out, so unverified in full) | User manages | Pair, size | Bybit help center (partly unverified) |
| OKX arbitrage order | Spot and perp "both legs" order; crypto-margined or USDT-margined | User-set; cross or isolated margin | Not stated | None described | Portfolio screen shows expected APY and current funding | No procedure; manual | Pair, prices, amounts, leverage, margin mode | OKX learn article |
| Bitget Funding Rate Arbitrage Bot | Spot plus perp; positive (short perp) and negative (long perp, token only) | Not covered in article | Not covered | None described | Entry basis rate (price gap) optional | Exit basis rate auto-terminate; manual Terminate (market close) | Pair, direction, amount, batch size, sell at termination, entry and exit basis | Bitget support article |
| Pionex Arbitrage (Earn) and Spot-Futures bot | Spot plus perp short, one account; fixed product tiers | Not stated on Earn page; bot up to 3x (third-party, unverified) | Fund utility 80 to 90 % (combined margin raised utilization from 75 % to 90 %, "smaller margin buffer"); insurance fund 5 to 20 % by product | Auto-Rebalance on most products (BTC/ETH/SOL); third-party says bot closes futures 5 % before liquidation (unverified); no redemption in the 15 min after each 8h settlement | Product picked by APR and quota (AI Recommendation sorts by APR with quota) | Redeem any time; negative funding covered by insurance fund; 10 % of funding income goes to risk reserve | Product, amount (min 10 USDT), auto-compound | Pionex help center |
| Gate.io Spot-Futures Arbitrage | Spot plus perp short, customizable or copy a provider | 1x to 3x (3x cap) | Capital split about 50/50 in the example; no buffer figure | None described | None; user reads historical funding | Page recommends stopping when funding stays negative; termination sells at market | Pair, investment, short leverage | Gate help center (2024 page) |
| KuCoin | Futures arbitrage and rate pages found, no bot parameter docs | Unverified | Unverified | Unverified | Unverified | Unverified | Unverified | KuCoin pages (not parsed) |
| Hummingbot v2_funding_rate_arb script | Two perp venues (cross-venue) not spot plus perp; two opposite market-order executors | Default 20x | None (no liquidation logic in file) | None; no liquidation handling | `min_funding_rate_profitability` 0.001 (per day, normalized, about 36 % a year); optional `trade_profitability_condition_to_enter` (post-fee check, default False); `position_size_quote` 100 | Take profit when PnL plus funding above `profitability_to_take_profit` 0.01 of size; stop when 24h normalized funding gap below `funding_rate_diff_stop_loss` -0.001 | Leverage, tokens, connectors, size, thresholds | Hummingbot GitHub script |
| Hummingbot hedge strategy (v1) | Hedge a spot or perp position on another connector | Default 1 | None | `hedge_interval` 60 s; `hedge_ratio` default 1; `min_trade_size`; `slippage` 0.02 | Not funding based | n/a | ratio, interval, min size, slippage, leverage, offsets | Hummingbot GitHub config map |
| Ethena USDe | Staked ETH/BTC and stables hedged by short perps at CEXs, assets held with custodians and delegated as margin | Not published in docs fetched | Reserve Fund (size on dashboard; governance share of revenue currently 0 %); stables allocation grows in low funding | Frequent (about 4h rolling) off-exchange settlement; hedges can migrate venues | Dynamic allocation to stables when funding is low or negative (no numeric trigger) | Negative revenue absorbed by reserve, not passed to sUSDe holders | None (holder only) | Ethena docs |
| Resolv USR / RLP | ETH and BTC collateral hedged with perps; RLP is the loss-absorbing tranche | 2x average, 3x cap (LlamaRisk snapshot, March 2025) | Target margin ratio 30 % (inverse) and 42.5 % (linear); RLP first loss | PnL cycle daily at 12 UTC; daily margin settlement; RLP redemptions pause below 110 % collateralization | n/a | Negative funding absorbed by RLP | None | Aave governance thread (LlamaRisk, Chaos Labs) |
| Neutral Trade / Jupiter JLP Delta Neutral vault | JLP plus loans (65 % LTV, about 1.9x) hedged by shorts on Binance via Ceffu | Looped exposure about 1.9x | Not specified | Hedge weights adjust dynamically; no numeric threshold | n/a | n/a | Deposit and withdraw only (min 10 USDC withdrawal) | Jupiter docs; status: wound down |
| Gauntlet SOL Basis (Drift vault) | LST (dSOL) spot plus perp short on Drift | Up to 2x when spread between borrow cost and funding is favorable | Not specified | Discretionary by Gauntlet | Favorable funding and borrow spread | If funding stays negative long, close hedge and swap to USDC, or use SOL spot shorts; status unknown | Deposit only | Gauntlet docs |
| Harmonix HYPE delta neutral (Hyperliquid) | 50 % spot HYPE, 50 % short HYPE perp | 1x | Not specified | Not specified | n/a | n/a | Deposit | Harmonix docs |

## 3. Notes per product

**Binance Funding Rate Arbitrage Bot (best documented).** Fixed 10 % buffer that the user cannot change; the user sets leverage instead. Liquidation line is uniMMR below 105 %, with USDT and USDC collateral rate 1.0 and other assets 0.95. Notional limits: minimum is 2.5 times the larger of futures or spot minimum order; maximum is 0.1 times the first-tier cap. Entry spread default -0.1 % and exit spread default -0.1 % can be skipped. It presents "recommended min holding period" so users see breakeven in days. Risks it names: price divergence liquidation, recurring adverse funding eroding margin, spread control delaying open or close, delisting auto-close.

**Bybit.** Only an app "Arbitrage" tool for UTA cross-margin users; explicitly does not manage or close positions. APR formula halves the annualized 3-day rate (conservative display). Bybit bot parameters were not found; the page fetch timed out so details beyond the search summary are unverified.

**OKX.** Manual two-leg order screen with expected APY and current funding, cross or isolated margin choice, no published exit rule. Low value for parameters.

**Bitget.** Offers entry and exit basis rate (price gap) thresholds, batch order size, and a sell-at-termination switch. Page does not cover leverage, liquidation or fees.

**Pionex.** Most relevant for "buffer as product tier": products differ in fund utility (80 to 90 %), insurance fund rate (5 %, 10 %, 20 %, or 0 % platform covered), and Auto-Rebalance (yes or no). It states plainly that the 90 % utilization "leaves a smaller margin buffer". Redemption is blocked for 15 minutes after each 8-hour settlement. Returns shown as APR ranges with "not guaranteed". The 5 % close-before-liquidation behavior and 3x cap come from third-party guides and are unverified.

**Gate.io.** User only sets short leverage (1x to 3x). Page recommends stopping when funding stays negative. Worked example: 0.03 % per 8h gives 16.4 % a year. No thresholds. Page dated March 2024.

**KuCoin.** No bot parameter documentation found. Unverified.

**Hummingbot.** The v2 funding rate arbitrage example script has the most explicit numeric parameters (above). Note that it is cross-venue perp vs perp, uses a profitability threshold normalized to 24h, and has no liquidation logic. The older hedge strategy exposes `hedge_ratio` (1), `hedge_interval` (60 s), `min_trade_size` and `slippage` (0.02). I could not load the spot-perpetual arbitrage strategy docs or config map (404 and redirect), so `min_divergence` and similar parameters are unverified.

**Ethena.** Does not exit negative funding periods; it uses a Reserve Fund and moves backing into liquid stables (T-bill like yield) when funding is low. Docs quote that combined ETH staking yield plus funding was negative on only 8.84 % of days and the longest negative streak was 13 days (useful reference for exit hysteresis). Margin and leverage on the hedges are not in the pages fetched.

**Resolv.** First-loss RLP tranche, 2x average and 3x maximum leverage, margin ratio targets 30 % and 42.5 %, daily PnL settlement, RLP redemption pause below 110 % collateralization. Snapshot from March 2025; may have changed. Third-party sources say the margin minimum is 20 % (unverified).

**Solana vaults.** Jupiter JLP Delta Neutral (Neutral Trade) is wound down; fees were 1 % management, 25 % performance, 0.3 % withdrawal. Gauntlet SOL Basis on Drift is the closest design match (spot LST plus short, up to 2x, discretionary exit to USDC on prolonged negative funding), but current status was not stated. A Drift vault template described in a developer blog (50 % spot, 50 % collateral, rebalance every 8 hours or when delta drifts more than 2 %) is a self-reported example, not a live product. Ranger Earn, Elemental, Umami and Rage Trade: no verifiable current delta-neutral carry documentation found in this session (unverified). Solstice YieldVault exists (delta neutral) but figures come from press releases (unverified). No 2025 to 2026 Phoenix-specific carry vault found.

**Hyperliquid.** Harmonix HYPE vault: 50/50, 1x, cost 0.06 % fees plus 0.02 % slippage, advises staying long enough to cover costs. No buffer or rebalance numbers. Dextools notes it is not fully market-neutral.

## 4. Patterns that matter

1. Fixed, product-set buffers beat user-set buffers in every product that discloses one (Binance 10 %, Pionex tiers, Resolv targets). The user's control is leverage or product choice.
2. Funding trend filters use 3-day windows (Binance, Bybit) or 24h normalized gaps (Hummingbot), not instantaneous rates. The team's 7-day average is more conservative than the market.
3. Breakeven expressed in days (Binance "recommended min holding period") is the clearest way to communicate fees versus funding.
4. Few products implement a hard negative-funding exit; the large products absorb it with a reserve instead. A single-user product has no reserve, so it needs the exit rule.
5. A price-gap (basis) gate on entry and exit is common (Binance, Bitget). Phoenix is single venue, spot and perp in one account, so this gate matters less, but a slippage cap still applies.
6. Disclosure: APR shown as extrapolation with "not guaranteed", plus the statement that losses are possible.

## 5. Recommendations for 4lpha Neutral Carry

### 5.1 Arithmetic on the Phoenix facts (derived, assumptions stated)

Per 1 unit of deposit, buffer fraction b in USDC, spot notional (1 - b), short notional (1 - b), price change p, SOL haircut 20 % (spot counts 80 %), short max leverage 25x so initial margin 4 % and maintenance 2 % of notional (cbBTC 40x, ETH 25x, HYPE 10x differ; haircuts differ too).

- Buffer used up at p = b / (1 - b): +25 % at b = 20 %, +11 % at b = 10 %, +43 % at b = 30 %.
- Phoenix auto-sells spot when USDC debt exceeds 50 % of discounted spot value: debt = (1 - b) p - b; discounted spot = 0.8 (1 - b)(1 + p). At b = 20 % this triggers at about p = +108 % (SOL). At b = 10 % about p = +85 %. At b = 5 % about p = +75 %. (Corrected 2026-12-03 by the operator's session: the first draft said +44 % and +25 %, an arithmetic slip; solving (1 - b) p - b > 0.4 (1 - b)(1 + p) gives these values, and +85 % at 10 % matches research "9." of the main study.) (Assumes the debt rule applies as the team stated; verify exact formula in Phoenix docs before shipping.)
- Liquidation (equity below maintenance margin, SOL, b = 20 %): equity = 0.84 - 0.16 p versus maintenance 0.016 (1 + p), so about +470 %. Liquidation is not the binding risk; hedge drift and idle-buffer drag are.
- Therefore the buffer is mostly insurance against the forced spot sale, and against the cost of repeated rebalancing, not against liquidation. A large buffer lowers return: carry earned on only (1 - b) of capital, so b = 20 % costs 20 % of gross carry.
- Break-even hold in days = round-trip cost / (APR / 365): at 5 % APR, 0.15 % cost takes about 11 days and 0.3 % cost takes about 22 days. At 10 % APR: about 5.5 and 11 days.

### 5.2 Buffer

| Market | Default buffer | Rationale |
|---|---|---|
| SOL | 20 % | Highest-volume market, cheapest round trip; buffer lasts to +25 %; matches the mid of Pionex (10 to 20 % idle) and above Binance's 10 % floor, since Phoenix has a spot haircut that Binance does not (0.95 collateral rate there) |
| cbBTC | 20 % | Same haircut; lower volatility but 0.3 % round trip argues against frequent rebalances |
| wETH | 20 % | 25 % haircut; same buffer |
| wHYPE | 25 % | 35 % haircut, 10x max leverage, higher volatility |

Expose to users: yes, but as a three-step "Safety level", not a free percentage slider. Suggested presets: Conservative 30 %, Standard 20 % (default), Efficient 12 %. Hard floor 10 % (Binance's fixed buffer) and hard cap 40 %. Show next to each preset: "USDC buffer lasts until the price rises X %" (b / (1 - b)) and "carry earned on the remaining (1 - b)". Lock the preset after start; allow changing it only at a rebalance (a re-size event), to avoid user-induced churn. Do not allow below 10 %. Reason: no benchmark product lets users pick a free buffer; Pionex and Binance fix it, Resolv sets targets by venue.

### 5.3 Rebalance triggers (any one fires; all thresholds as share of target buffer or notional)

1. **Buffer used share:** current USDC buffer below 60 % of target (20 % target becomes about 12 %, reached at about +12.5 % price): rebalance (sell spot, buy back or reduce the short and restore b). Hard stop at 40 % of target (about 8 %, +20 %): rebalance immediately, ignoring cooldown.
2. **Delta drift:** absolute net delta (spot minus short, in notional) above 3 % of position notional: rebalance. Above 1.5 % when Phoenix has already sold collateral, or when USDC debt exceeds 25 % of discounted spot value (half of Phoenix's 50 % trigger): rebalance immediately.
3. **Auto-sell detected:** any Phoenix-initiated spot sale: reduce short to match at once (the hedge is net short).
4. **Down moves:** if buffer exceeds 140 % of target (price fell about 20 %+), top up spot only if the resulting drift exceeds 5 %, to avoid paying 0.15 to 0.3 % round-trip cost on small adjustments; rebalance size is partial, so it costs roughly the fraction traded.
5. **Cooldown:** minimum 6 hours between non-urgent rebalances; cap at 3 non-urgent rebalances per day. Compare Drift vault template (8h or 2 % drift) and Hummingbot (60 s checks) for ranges.
6. **Margin ratio guard:** if Phoenix reports equity below 2x maintenance margin, deleverage (close part of the pair) immediately.

Check cadence: every 5 minutes (price), hourly with funding settlement.

### 5.4 Entry filters (funding)

Work in annualized terms from Phoenix hourly funding (0.01 % per 8h equals 10.95 % a year):

- 7-day average funding at least 8 % a year, AND 3-day average at least 5 %, AND the last 24h average above 0. Reason: the 3-day window is what Binance and Bybit use; the 7-day window avoids noise; 8 % is chosen so that break-even is under 14 days even for 0.3 % cost markets (0.3 % x 365 / 14 = 7.8 %).
- Alternative simple rule, if one number is wanted: enter when expected carry covers round-trip cost within 14 days (APR at least cost x 365 / 14: 3.9 % for SOL, 7.8 % for the 0.3 % markets) and the 3-day average is positive. This is the Binance "recommended min holding period" idea.
- The team's current 5 % on the 7-day average is too low for BTC, ETH and HYPE (break-even 22 days); keep 5 % only for SOL.
- Use realized funding, not the predicted next funding, as the main filter; use the predicted rate only as a veto (do not enter if the predicted next funding is below -10 % a year).
- Slippage and spread cap at entry: estimated spot-perp execution cost no more than the round-trip assumption; skip if Phoenix spot depth for the order size is thin.

### 5.5 Exit filters

- Normal exit: 3-day average below 0 after a minimum hold of 7 days (the team's 7-day hold approximates covering cost; keep it), OR 7-day average below 1 % a year after minimum hold. A hysteresis gap between entry (8 %) and exit (below 1 %) limits churn.
- Fast exit: 24h average below -30 % a year, at any time (close to Hummingbot's -0.1 % a day, about -36 % a year, stop). Add an accumulating-loss exit: cumulative funding paid since entry exceeds half of the funding earned so far, or exceeds 0.5 % of position notional.
- Cooldown after exit: no re-entry for 48 hours, then require entry filters again. Ethena reports negative-funding streaks up to 13 days on ETH, so very quick re-entry loses to churn.
- Idle state: while waiting, keep the whole deposit in USDC (no lending yield assumed unless Phoenix offers it; Gauntlet and Ethena shift to stable yield, which is not available here as far as verified).
- Always exit when funding data is stale for more than 2 hours, Phoenix market is in a degraded state, or the user presses stop.

### 5.6 Eligible markets

- SOL: default. cbBTC and wETH: allowed when the entry filter above passes. wHYPE: only when 7-day average at least 12 %, per-trader cap headroom is at least 2x the order, and open interest and 24h volume pass a floor (suggest at least a few million USD OI, the exact floor to be set from Phoenix data; unverified).
- Require both spot caps (Phoenix per-trader caps) and perp liquidity to fit the order; Binance uses a maximum notional of 0.1 times the first-tier cap as a precedent (apply a similar fraction of Phoenix's cap).
- One market per agent portfolio (Binance also allows only one strategy per symbol).
- Minimum deposit: suggest 100 USD so that fixed costs and rounding do not dominate (Pionex 10 USDT, Binance minimum 2.5 times exchange minimum; unverified for Phoenix).

### 5.7 Settings to show users

Show: amount; market (SOL, cbBTC, wETH, wHYPE, or "auto choose"); safety level (3 presets, section 5.2); stop button; optional "stop if APR below X" (default off). Show read-only: current buffer, buffer-used share, price level at which the buffer is used up, net delta, 7-day average funding APR, funding earned and paid, estimated break-even days, round-trip cost.
Fix (do not expose): rebalance triggers, funding entry and exit thresholds, cooldowns, minimum hold. Reason: no benchmark exposes these (Binance exposes only spread gates, Bitget basis rates), and wrong values hurt users through churn.
Expose as "advanced" only if the team wants: max leverage cap on the short (default 1x notional against spot; effective leverage is already low).

### 5.8 Returns and disclosure

Show APR as the trailing 7-day and 30-day realized figure, plus the break-even days, not the best 24h number. State that funding can turn negative, Phoenix can auto-sell collateral so the hedge can drift, and returns are not guaranteed (Pionex and Binance wording). Do not show the 2023 to 2026 Hyperliquid 11 % as expected return; disclose that 2026 was 0.5 to 4 % and Phoenix's own average is near zero.

## 6. Open gaps

- Hummingbot spot-perpetual arbitrage config (`min_divergence`, `min_convergence`) and docs: pages 404 or redirected; unverified.
- Bybit bot parameters, KuCoin bot parameters, Pionex spot-futures bot parameters from Pionex itself, OKX exit rule: not found.
- Ranger Earn, Elemental, Umami, Rage Trade, Neutral Trade docs, Hyperliquid carry vaults other than Harmonix: no verifiable current parameters.
- Ethena hedge leverage and margin ratios; Resolv current margin figures (snapshot March 2025).
- Phoenix auto-sell formula and cap values: the arithmetic in section 5.1 relies on the team's stated rule and should be checked against Phoenix docs.
- Open interest and volume floors for Phoenix markets need Phoenix data.

## 7. Sources

- Binance, What Is the Binance Funding Rate Arbitrage Bot and FAQ: https://www.binance.com/en/support/faq/detail/f330e17d6fc04679b9b21d6f9350e787
- Bybit Arbitrage Trading help: https://www.bybit.com/en/help-center/article/Arbitrage-Trading (search snippet only; fetch timed out)
- OKX arbitrage crypto trading bot: https://www.okx.com/en-us/learn/arbitrage-crypto-trading-bot
- Bitget Funding Rate Arbitrage Bot: https://www.bitget.com/support/articles/12560603823410
- Pionex Arbitrage help: https://intercom.help/pionex/en/articles/14616449-arbitrage
- Pionex spot-futures bot overview (third-party, unverified): https://medium.com/coinmonks/spot-futures-arbitrage-strategy-earn-15-50-apr-with-extremely-low-risk-3b230949f103
- Gate spot-futures arbitrage: https://www.gate.com/help/bots/spot-futures-arbitrage/36178 and https://www.gate.com/help/bots/spot-futures-arbitrage/35473
- Hummingbot funding rate arb script: https://github.com/hummingbot/hummingbot/blob/master/scripts/v2_funding_rate_arb.py
- Hummingbot hedge config: https://raw.githubusercontent.com/hummingbot/hummingbot/master/hummingbot/strategy/hedge/hedge_config_map_pydantic.py
- Ethena reserve fund: https://docs.ethena.fi/solution-design/reserve-fund
- Ethena funding risk: https://docs.ethena.fi/protocol-overview/risks/funding-risk
- Ethena off-exchange custody: https://docs.ethena.fi/overview/off-exchange-custody
- Resolv (LlamaRisk and Chaos Labs in Aave governance thread): https://governance.aave.com/t/arfc-add-usr-to-aave-v3-core-instance/21444
- Jupiter JLP Delta Neutral (wound down): https://docs.jup.ag/user-docs/earn/jlp/delta-neutral
- Gauntlet Drift SOL Basis vault: https://gauntlet-1.gitbook.io/gauntlet-drift-vaults-docs/vaults/interactive-blocks
- Harmonix HYPE delta neutral vault: https://harmonix-finance.gitbook.io/harmonix-docs/product-harmonix-finance/overview-strategies/hype-delta-neutral-vault
- Drift delta neutral vault template (developer blog, self-reported): https://dev.to/tatelyman/building-a-delta-neutral-vault-on-drift-protocol-24-apy-backtested-576k
