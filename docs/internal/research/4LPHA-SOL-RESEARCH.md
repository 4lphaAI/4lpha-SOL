# 4lpha on Solana (perps): Minara study, Solana stack, fit

> **Repo copy, 2026-12-03.** Two research sessions wrote sections 9 to 12 in parallel, so two sections are numbered 9 and two are numbered 10. Cite them by title (for example "9. Neutral inside Phoenix only", "10. Carry backtest"). Scratchpad paths in Appendix A point to a temporary folder on the operator's machine; the backtest scripts, results and the downloaded price and funding cache (`backtest/data/`, about 12 MB; keep it out of git, the scripts refetch it) are in `backtest/` next to this file.

Date: 2026-12-02. Status: research for the operator. Nothing here is built or decided. Internal research about another product: do not publish this file.

Ask (2026-12-02): enter the Solana "Perps and Prediction Markets" hackathon as 4lpha, specialised in perps, keeping the product's nature (agents trade for the user). Study Minara with REA for its strategies and how it trades perps; research which Solana apps to build on (agent wallet, perp venue) and which sponsors and partners to use; give a verdict on fit. Prior work: `D:\4lpha-BASE\docs\internal\copilot-research\COPILOT-RESEARCH.md` (Minara's copilot: chat loop, question cards, preview then execute). This file does not repeat it.

Sections 3 to 6 (Solana stack, verdict) are filled from a separate research pass, `research/solana-stack.md`, with load-bearing claims checked directly.

## Evidence tags

| Tag | Kind | Source |
|---|---|---|
| [S] | Shipped web code, REA | `minara.ai/app` (Next.js, one catch-all SPA route), crawled 2026-12-02: 6 page HTML + 108 JS chunks (all 55 lazy chunks from the webpack runtime map), 13.4 MB. REA `analyze-javascript-application` (rea-agents 6.5.0, CLI): Evidence `ev_4da2f31aed960dcde099512e5671a50a032dcced2e14023de66fa34d8021ab64`, root sha256 `3ac63fd7...0cadc4`, 108 files parsed, 0 parse failures, 2,597 modules, 13,030 findings, 595 endpoint candidates. Request bodies and enums were read by text search of the same files (Appendix A). |
| [D] | Minara's own docs | `github.com/Minara-AI/Documentation` at commit `53304a31` (2026-11-06), and `github.com/Minara-AI/minara-skills`. |
| [W] | Third-party page | Hyperliquid fee page, fetched 2026-12-02. |
| [I] | Inference | Reasoned from [S]/[D]/[W]; not observed. |

Static only: no Minara account was used, no order or strategy was sent, nothing in the bundle was executed. The server side (signal models, regime detection, sizing) is **not observed**.

## 1. Short answer (Minara)

1. Minara does not run its own exchange. Every perp order goes to **Hyperliquid or Lighter** (both are order books; USDC deposited via Arbitrum). Each "perps wallet" is bound to one venue [D]. The app's venue enum lists only `hyperliquid` and `lighter`; no Solana perp venue integration was found [S, bounded search, see 2.8].
2. Three ways to trade [D]: **Copilot** (ask for a long or short signal, you place it), **Autopilot** (an official or subscribed strategy trades 24/7), **Strategy Studio** (describe a strategy in words, AI writes code, backtests, deploys it to Autopilot). A **Strategy Market** sells creators' strategies with a profit share.
3. The official strategy catalogue in code is `SharpeGuard = 1`, `SuperTrendMonitor = 2`, `FuturesGrid = 3`, `SharpeGuardV2 = 5`, and `UGC = -1` (user-generated) [S]. The flagship, Sharpe Guard V2, is a **regime switcher**: the server labels each period "Range" (traded as a grid between a lower and upper price) or a trend side (long or short) [S].
4. Risk is enforced by rules, not by the model alone [D, S]: cross margin only, TP and SL on every position, trailing stop, an **initial-capital drawdown stop** (options 30 to 80 % for official strategies, 10 to 80 % for Studio strategies), an automatic exit at $5 equity, a $500 minimum, up to 25x on Autopilot.
5. **Custody: Minara holds the key.** It creates the user's wallet, keeps the controlling key in AWS KMS and signs every order server side [D]. The browser sends plain Hyperliquid order objects to Minara's API and signs nothing with the exchange [S]. This is the main point where 4lpha must **not** copy Minara (section 5).
6. Revenue [D, W, I]: a paid plan (Autopilot and API need one), a per-trade fee above the venue's (Autopilot crypto on Hyperliquid 0.030 / 0.060 % against Hyperliquid's base 0.015 / 0.045 %, so about +0.015 % a side, very likely a builder code), and a creator profit share on the Strategy Market.

## 2. How Minara trades perps

### 2.1 Venues and wallets

- Two venues: Lighter (zk L2 order book) and Hyperliquid (own L1). Both take USDC via Arbitrum only; withdrawals cost $3 (Lighter) or $1 (Hyperliquid) [D, `trade/liquidity`].
- By default a user has one perps wallet on each venue; the selected wallet decides where a Copilot order, a backtest or a deployed strategy runs [D].
- Wallet API: `/v1/perp-wallets`, `/records`, `/rename`, `/transfer-v2`, `/v1/tx/perps/deposit-addresses` [S].
- Lighter session: the browser makes an RSA key pair; `GET /v1/tx/perps/lighter-authorization?pubKey=` returns Lighter's auth token encrypted to it (RSA-OAEP + AES-GCM) with `account_index` and `expiry`. So Minara's server holds the Lighter API key and hands the browser a short-lived read token [S].
- The bundle includes a Hyperliquid SDK used for `info` reads (`https://api.hyperliquid.xyz/info`, `maxBuilderFee`, `marginTable`, `allMids`). A search for exchange-action signing (`signL1Action`, `phantomAgent`, `approveAgent`, `approveBuilderFee`, a `transport.request("exchange"...)` call) found nothing [S, bounded search].

### 2.2 Orders

- Manual and Copilot orders: `POST /v1/tx/perps/place-orders` with Hyperliquid's raw order shape `{orders:[{a: asset, b: isBuy, p: price, s: size, r: reduceOnly, t:{limit:{tif:"Gtc"}}}], grouping:"na", subAccountId}`. Scale orders split into 2 to 20 legs [S].
- A second gateway, `POST /v1/trading-gateway/place-orders` and `/cancel-orders`, `/update-leverage`, `/update-isolated-margin`, keyed by `subAccountId`, with a client lock that refuses a second order on the same symbol while one is in flight ("Unfinished order found") [S].
- Order types offered: market; trigger (limit trigger, stop trigger); modifiers reduce-only and post-only; TP/SL attached to a position, with split targets [D].

### 2.3 Copilot signal

- `POST /v1/tx/perps/price-analysis` with `{symbol, analysisType, positionUSD, leverage, marginUSD, subAccountId}` returns `{type: long | short | neutral, at (entry), tp, sl}`, which is drawn on the chart and pre-fills a limit order [S].
- Styles: Scalping (3-minute chart), Day (15-minute), Swing (4-hour). Strategy "Max Gain"; "Max Win Rate" is listed as coming soon [D].
- Inputs per the docs: multi-timeframe candles, EMA, RSI, MACD, order-book depth and imbalance, funding history, open-interest change; setups with a poor reward to risk or a stop too tight are filtered out [D]. How the model weighs them is not observed.
- History of past analyses: `/v1/tx/perps/user-actions` with `type: "priceAnalysis"` [S]. An ATR endpoint exists, `/v1/tx/perps/indicator/atr` [S].

### 2.4 Autopilot (official strategies)

| Pattern | Name in app | What it is |
|---|---|---|
| 5 | Sharpe Guard (V2) | "AI market regime strategy that automatically switches between trend-following and range-trading". Tags: Market-Adaptive, Auto-Switch, Risk-Control [S, copy]. Regime data: `GET /v1/fully-managed/sharpe-guard/regime-ranges` returns per-symbol periods, `regime: "Range"` with `lowerPrice/upperPrice`, or a `side` [S]. Docs: 15-minute chart, multi-layer trend confirmation, trailing exits, regime layer adjusts size and exits [D]. |
| 1 | Sharpe Guard (v1) | "15-minute trend-tracking strategy aligned with market trends" [S, copy]. |
| 2 | Super Trend Monitor | Multi-timeframe trend, momentum and volatility; opens only above confidence and reward-to-risk thresholds; "aggressive downside protection", Supertrend trailing [S, copy]. Not listed in the current docs. |
| 3 | Futures Grid | Long or short grid for ranges. Config `{symbol, side, lowerPrice, upperPrice, gridCount, leverage, longStopLossPrice, shortStopLossPrice, initialMarketEntry}` [S]. AI suggestion `GET /futures-grid/ai-decision?symbol=` returns a `shortTerm` and a `midTerm` parameter set; calculators `cal-min-margin`, `cal-max-grid-count`, `cal-profit-per-grid`, `cal-liquidation-price` [S]. Needs no open position in the wallet [D]. |

Start and stop [S]:

```
POST /v1/fully-managed/create-strategy  (or update-strategy)
{ strategyId?, language, subAccountId, symbols,
  strategyConfig: { pattern, riskControl: { maxTotalRiskRatio }, gridConfig: {...} } }
POST /v1/fully-managed/enable-strategy   { strategyId, subAccountId }
POST /v1/fully-managed/disable-strategy  { strategyId, subAccountId }
GET  /v1/fully-managed/strategies/       (catalogue; backtestResults with estAPR, maxDrawDown)
GET  /v1/fully-managed/performance/metrics/v2
```

The setup form is built from `configurationDefinitions` sent by the server, with these slot types [S]: `risk-control` (options 30, 40, 50, 60, 70, 80; default 0 = off; copy "Initial Capital Drawdown Stop-Loss"), `leverage-symbol` / `leverage-symbols`, `direction` (long, short), `term-strategy` (short-term, mid-term), `symbol-interval`.

What Autopilot does on its own [D]: uses all available funds of the perps wallet (including later deposits); enters only within the user's "Trading Scope" (the assets authorised); places TP and SL on every position and trails the stop; closes at market when indicators turn fast; reverses when conditions warrant; when several assets signal at once and slots are short, opens in asset-priority order; cancels all open orders on start.

Guard rails [D]: cross margin required; cannot start with an isolated position or a position outside the scope; withdrawing from the wallet stops Autopilot; the user cannot cancel Autopilot's TP/SL while it runs; drawdown stop or equity at $5 or below closes everything, cancels orders, stops and emails; "available funds" subtract the stop-bounded worst case of any manual position. Manual orders on a wallet with Autopilot on are blocked [D, minara-skills].

### 2.5 Strategy Studio and Strategy Market

- **Time-series** (one asset, timing): describe in words, upload a marked chart, use a form, or paste PineScript; AI writes "Pine Runtime" (TypeScript DSL) code, backtests on Binance Futures candles (crypto) or FMP (stocks, metals), up to 5 automatic optimisation rounds, paper trade, then run [D]. Deploy config: `PUT /strategy-studio/strategies/:id/deployment-config {symbol_configs:[{symbol, leverage 1 to 50, step 0.1, default from the backtest or 10}], interval}`, then `POST .../start {subAccountId, drawdownStopPct}`; the client refuses a stop outside 10 to 80 % ("Principal stop must retain 10–80% of initial capital") [S].
- **Cross-sectional** (`/app/xstrategy`): rank a universe (Coin 30, Coin 50, TradFi 30) with factors from a pre-screened library (IC, turnover, fee resilience, regime stability), go long the top, short the bottom or both (market-neutral), rebalance every 4h, daily, etc.; Python code; deploys to a sub-wallet on Lighter or Hyperliquid [D].
- **Market**: publish with a read-only backtest; settings Public, Subscribable (profit share, min and max investment, subscriber cap), Open source; subscribers need $500 minimum; the page separates backtest from live-forward record [D]. API: `/autopilot/marketplace`, `/autopilot/top-strategies`, `/strategy-marketplace/creator/profit-share/change`; subscribing requires `riskAcknowledged: true` and can return `notify_seat` (waitlist) [S].
- Strategy kinds in code: `official`, `ugc`, `starred`, `featured`, `xstrategy`, `subscription` [S].

### 2.6 Fees

| Mode | Venue | Minara maker / taker | Venue base (tier 0) | Difference |
|---|---|---|---|---|
| Autopilot, Studio | Hyperliquid crypto | 0.030 / 0.060 % | 0.015 / 0.045 % [W] | +0.015 / +0.015 |
| Copilot, manual | Hyperliquid crypto | 0.055 / 0.075 % | 0.015 / 0.045 % | +0.040 / +0.030 |
| Autopilot, Studio | Lighter | 0.020 / 0.020 % | not checked | |

Minara figures [D, `trade/trading-fees`]. The difference is most likely collected through a Hyperliquid builder code (the app queries `maxBuilderFee`) [I]. Automated trading is priced cheaper than manual, which pushes users toward Autopilot.

### 2.7 Other things in the same app

- Prediction markets: Hyperliquid "Outcome" markets (by Outcomexyz) are tradable manually; `/v1/tx/perps/outcome-analysis` gives an AI read [D, S]. Autopilot does not trade them [D].
- Agent API (Pro plan or pay-per-call through x402): signals with a ready order payload, natural language to transaction [D]. Gen-0 agent NFTs on ERC-8004 [D].
- Wallet: one EIP-7702 wallet per user; on Solana, Minara sponsors the SOL fee and takes it in USDC [D].

### 2.8 Not observed, or bounded

- How regimes, signals and position sizes are computed (server side).
- Whether the Lighter fee includes an integrator fee.
- Venue search: the strings `drift` (2 files) and `zeta` (6 files) appear in the bundle but were not inspected; `pacifica`, `flash.trade`, `adrena`, `phoenix`, `jup.ag` do not appear. The only venue values in exchange comparisons are `hyperliquid` and `lighter`.
- The `/agent` desktop and web harness (studied in the copilot research) and `/app` are separate front ends over the same account.

## 3. Solana stack for the hackathon

Full comparison tables, all candidates and sources: `research/solana-stack.md`. Items marked [V] below were re-checked first-hand on 2026-12-02 (page text, SDK source, public API); the rest is that report, cited secondhand.

### 3.1 The hackathon

- $51,000: a $50,000 main track from the Solana Foundation (1st $9,900, then $9,000, $8,500, $8,000, $7,500, $7,100), plus one $1,000 Spark bounty for the $PREDICT pm-AMM [V].
- **Submissions close Tuesday 8 December 2026, 4:00 pm ET**; judging through 15 December [V]. Late entries are not accepted (how-it-works page, secondhand).
- Judges ask one question: "could this be a real product that people will actually use?" They look for a real user and problem, a working end-to-end demo, a reason it belongs on Solana, and execution. An existing project is scored **only on what is built during the hackathon** [V]. The page also says "Pick one wedge and make it excellent" [V].
- Focus areas include "Trading: terminals, aggregators and routers, bots and agents, mobile trading" [V]. 4lpha fits there.
- **Judging partners: Phoenix, Solflare, World** [V].
- Perks, not judged: Helius Developer plan free for 1 month, OrbitFlare Developer plan free for 1 week; mention them if used [V].
- Spark pm-AMM bounty: the pm-AMM must be core, judged mostly on traction; the prize is a $1,000 investment, not a grant [V]. Poor fit for a perp agent.
- Adjacent, separate: CoinGecko + Superteam "Long Tail" (AI agents and Trading tracks, deadline 15 December). Whether one project may enter both is unverified.

### 3.2 What changed on Solana perps (2025 to 2026)

- Drift was drained (about $280M, 2026-04-01, admin takeover through social engineering) and relaunched as **Velocity**: new program ID, USDT collateral [V for the fork, program change and USDT; exploit figures secondhand].
- Flash Trade and Adrena shut down; Switchboard shut down (September 2026); Pyth's Hermes API now needs a key; Solana Agent Kit's perp actions target dead venues (secondhand).

### 3.3 Perp venue: Phoenix

- Live: **115 markets, 24h volume about $25.1M, open interest about $39.8M**; top markets BTC, USDJPY, ANT (Anthropic pre-IPO), SOL, EURUSD [V, computed from `perp-api.phoenix.trade/v1/markets/stats/latest`]. Leverage per the report: BTC 40x, ETH and SOL 25x, large stocks 20x, FX 100x.
- **Delegation built into the venue** [V]: the owner signs `DelegateTrader` to set a `position_authority` on the trader account; the new authority does not sign; setting it back to the owner's wallet revokes. Phoenix's own docs suggest it "while keeping collateral withdrawals controlled by the user's authority wallet". `withdraw_funds` requires the trader's own authority to sign. Each isolated sub-account has its own position authority.
- TypeScript SDK `@ellipsis-labs/rise` and Rust, MIT, with a documented delegate-signed order path; TP/SL rest on-chain as triggers on mark price (secondhand for the trigger detail).
- Revenue: **Flight builder codes**, a fee in bps added on top of Phoenix's base fee [V].
- Partner fit: Phoenix is a judge; Solflare (also a judge) runs its in-wallet perps on Phoenix (secondhand).
- Terms [V] (Terms of Use, last updated 2026-07-27): §2.2 excludes residents and citizens of the US, Canada and the UK. On bots, the terms are permissive. §6 "APIs" governs "accessing the Services via API" and disclaims "incorrect orders", "trading losses" and rate limits affecting "execution of any action", so API trading is expected. §4(i) bars bots only "in a manner that imposes an unreasonable load or disrupts". §7.5(c) ("any robot, spider, or other automated device... without our express written consent") sits in the intellectual-property guidelines and reads as an anti-scraping clause. Flight's docs invite "a trading app, terminal, bot, or agent" [V]. *Corrected 2026-12-03: an earlier version of this file treated §7.5(c) as a gate.* Confirming with Phoenix is still worthwhile, but it is not a blocker.
- Other costs (secondhand): no public devnet (demo on mainnet, small size); no published perps audit; Flight is beta.
- **Open risk, confirmed in the SDK [V]:** the Flight wrapper takes the builder's authority as read-only (the builder does not sign), accepts `fee_bps_override` up to `MAX_FEE_BPS_OVERRIDE = 10_000` (100 %), and on a position-authority order moves the fee from the trader's collateral with `AuthorizedTransferCollateral`. The permission account it uses derives from `["permission", root_authority, flight_pda]`, with no builder key in the seed, so the permission is Flight-wide, not granted per builder. The builder docs mention no cap and no user approval. Unless the on-chain program (not public) caps the fee, a stolen delegate key could send orders through an attacker's builder and pull collateral out as "fees". So "the agent cannot take funds" is **not yet proven**; it needs the day-1 tests in `solana-stack.md` section 3 and an answer from Phoenix.
- Fallbacks: **Velocity** (same delegate model, the user approves a maximum builder fee, devnet; but about $10K a day of volume, post-exploit trust, USDT); **Bullet** ex-Zeta (delegates trade only; 7 markets, no builder fee, runs its own bots); **Pacifica** (most liquid, about $260M a day, but whether its agent keys can withdraw is undocumented). Avoid Jupiter Perps (no API, no delegation).

### 3.4 Agent wallet

- The user keeps **Solflare** (or Phantom) as owner of the Phoenix trader account and signs only: Deploy (`DelegateTrader` plus the swap opt-out), deposits, withdrawals, Revoke.
- The trade-only limit comes from the **venue's delegate**, not from a policy wallet. Wallet vendors (Swig, Crossmint, Para) cannot block a withdraw that sits in the same program as the order; Squads could but has no policy SDK (secondhand).
- 4lpha keeps **one delegate key per user** in a **Privy server wallet**: program allowlist (Phoenix, Flight, ComputeBudget), a time window, the policy owned by a separate key quorum; free at hackathon scale. Privy's instruction filters need an Anchor IDL and Phoenix is not Anchor, so Privy cannot block the fee-override variant; Turnkey can match raw bytes but costs $0.10 a signature (secondhand).
- No wallet vendor is a sponsor.

### 3.5 Sponsors and partners worth using

| Who | Use |
|---|---|
| Solana Foundation main track | The only real cash. |
| Phoenix (judge) | The venue: delegation plus Flight fee. Ask them about a builder-fee cap and written consent for automated access. |
| Solflare (judge) | The owner wallet in the demo; its users already trade Phoenix perps. |
| World (judge) | A Solana prediction market inside Phantom; no public trading API found. Mention only as a later idea. |
| Helius (perk) | RPC, Sender for landing transactions, priority fees. Credit it in the submission. |
| OrbitFlare (perk) | Backup RPC. |
| Spark pm-AMM ($1K) | Skip unless a real prediction-market mode is built. |

## 4. Mapping 4lpha to perps

### 4.1 What perps change

Spot modes tolerate a server-side loop: if 4lpha's server stops, the user still holds tokens. A leveraged position does not: if the loop stops, nothing protects the margin. So for 4lpha on Solana:

1. Every position opens with a **reduce-only stop-loss resting on Phoenix** (trigger on mark price), placed in the same flow as the entry. A 4lpha outage then never leaves a naked leveraged position. Minara does the same (TP and SL on every position, not cancellable while Autopilot runs).
2. **Hard caps live in code, never in the LLM**: maximum leverage per market, maximum position size, maximum open positions, market allowlist (Minara's "Trading Scope"), daily loss limit.
3. **Account-level kill switches**: an initial-capital drawdown stop chosen at Deploy (Minara offers 30 to 80 %) and an equity floor; either one closes everything, cancels orders and stops the agent.
4. New failure modes with no Base equivalent: liquidation, funding, auto-deleveraging, weekend gaps on stock perps, FX at up to 100x. Monitor margin ratio and reduce before maintenance margin.
5. The agent manages only what it opened. With an external wallet, Phoenix trader state is shared with the user's manual Solflare trades; use a dedicated isolated sub-account per agent, or block starts when foreign positions exist (Minara blocks them).

### 4.2 Modes

| 4lpha today (Base, BSC) | On Phoenix perps | Minara equivalent | Hackathon |
|---|---|---|---|
| AI Trade (LLM entries, TP/SL in bps, max hold, max positions) | **AI Perp Agent**: long, short or flat per market with entry, TP, SL; leverage from a capped list; on-chain stop always | Copilot `price-analysis` signal plus Sharpe Guard / Super Trend execution | **Core** |
| Grid | **Futures Grid**: long or short grid, range, grid count, leverage, stop prices; show minimum margin, profit per grid and liquidation price before Deploy | Futures Grid, its calculators and the AI short-term / mid-term suggestion | Second, if time allows |
| (none) | **Regime switch**: trend periods traded by the AI agent, range periods by the grid | Sharpe Guard V2, the flagship | Pitch or stretch |
| Smart Portfolio | Cross-sectional long/short basket (market-neutral) across crypto, stocks, FX | Cross-sectional Strategy Studio | Later |
| Schedule buy, Auto DCA | Leveraged DCA is risky; at most a capped low-leverage accumulation | Trading plans (desktop) | Skip |
| LP, Earn | Not applicable on a perp venue | none | Skip |

### 4.3 What to take from Minara, and what not to

Take:
- Rules-first risk: TP and SL on every position, trailing stop, drawdown stop, equity floor, trading scope, cross-margin check at start, "autopilot running" lock on manual orders.
- **Server-sent config slots** (`configurationDefinitions`: risk-control, leverage-symbol, direction, term-strategy, symbol-interval). They map directly onto the copilot question cards proposed in the Base copilot research, and the code-builds-numbers rule.
- Pre-Deploy calculators: minimum margin, liquidation price, profit per grid; an AI parameter suggestion the user can accept or edit.
- A small fee on each trade, automated trading cheaper than manual (Phoenix Flight in place of Hyperliquid builder codes).
- Per-strategy dashboard: equity, margin in use, realised and unrealised PnL, open positions, Stop with keep-or-close.

Do not take:
- **Custody.** Minara creates the wallet, holds its key in AWS KMS and signs everything. 4lpha keeps its rule: the user's wallet owns the account; the agent gets a revocable trade-only authority enforced by the venue. This is also 4lpha's answer to "why Solana" and its difference from Minara.
- The $500 minimum (4lpha's users start smaller), the marketplace and Pine-style code studio (too large for 6 days).

## 5. Verdict

**The idea fits 4lpha on Solana, on one condition about Phoenix** (the builder-fee path; the terms question below was resolved on 2026-12-03, see 3.3).

Why it fits:
- 4lpha's core rule, "the agent can trade but cannot withdraw", is enforced on-chain for withdrawals on Phoenix: the position authority is set and revoked by the user's own wallet, and the withdraw instructions need the owner. That is stronger than the Base design, where the user pastes a scoped API key. The builder-fee path is still open (condition 1).
- It is the opposite of Minara's custody model while copying Minara's working strategies and risk rules. That gives a clear story for judges: "Minara-grade perp agents, but your Solflare wallet stays the owner."
- The stack lines up with the judges: the venue (Phoenix) and the wallet (Solflare) are two of the three judging partners, and the brief lists "bots and agents" under Trading.
- Revenue exists without holding user funds: a Flight builder fee per trade (taken from the user's collateral on each fill, like any exchange fee).

The conditions:
1. **Builder-fee path:** a delegate key must not be able to take collateral through an arbitrary builder or fee override. Run the day-1 tests and ask Phoenix about an on-chain cap or a per-trader builder allowlist. Until then, say only "withdrawals are owner-only per Phoenix's SDK and docs".
2. ~~Written consent from Phoenix for automated access~~. Resolved 2026-12-03: §6 of the terms covers API trading, and §7.5(c) is an anti-scraping clause (3.3).

If condition 1 fails, Velocity (same delegate model, user-approved maximum builder fee) keeps the custody rule, at the cost of liquidity.

Risks that do not change the verdict but must be handled: 6 days to build; mainnet-only demo; no US, Canada or UK users (geo-gate); liquidation handling as in 4.1; the extension rule (only new Solana work is scored, so document it).

Recommended scope: one wedge, done well. The AI Perp Agent with an on-chain stop on every trade, hard caps and a drawdown kill, Deploy and Revoke from Solflare, and a live dashboard. Futures Grid only if days remain. A copilot that explains and configures the agent (Base copilot research) is a plus, not the core.

## 6. Decisions for the operator

1. **Go or no-go against the calendar.** The Solana deadline is 8 December (6 days). The Base copilot research names 12 December as the Base deadline if the reported move holds. Both cannot get full attention.
2. **Venue:** Phoenix, subject to the day-1 tests, with Velocity as the fallback.
3. **Contact Phoenix** (a judging partner) before building on it: builder-fee cap, written consent for automated access, Flight onboarding allowance.
4. **Agent key custody:** Privy server wallet (free, cannot filter Phoenix bytes) or Turnkey (byte rules, $0.10 a signature) or 4lpha's own KMS.
5. **Scope:** AI Perp Agent only, or plus Futures Grid; whether the copilot ships in this build.
6. **Mainnet funds** for the demo (no devnet), and the size.
7. **Long Tail** second entry: check whether double entry is allowed.

## 7. Follow-up (2026-12-03): spot, Jupiter, custody, strategies

### 7.1 Is Phoenix alone enough? Does it have spot?

- Phoenix ("Phoenix Eternal") is **perps only**. Its "spot" is **collateral**. The docs page names USDC, native SOL and cbBTC, but the live registry also lists **wETH and wHYPE** (section 9.1) [V, `perp-api.phoenix.trade/v1/collateral/assets`]. There is no spot market to trade other tokens.
- A **collateral swap** (USDC, SOL, cbBTC) exists: `POST /v1/ix/swap` builds a `swap_native` transaction; venues are configured server side, and the SDK's test fixture names the venue `"jupiter"`. When a position authority is set, **the position authority signs the swap** and the trader PDA still belongs to the owner [V, `rust/types/src/swap.rs`, `ts/tests/mocks/swap-transaction.json`]. So a delegate agent can hold SOL or cbBTC inside the user's Phoenix account without withdraw rights. The owner can switch this off with the swap opt-out bit (section 3.4).
- For a perp-focused hackathon build, Phoenix alone is enough: 115 perp markets (crypto, US stocks, FX, commodities, pre-IPO), collateral swap through Jupiter, delegation, builder fee. Spot trading matters for 4lpha's older modes (Schedule buy, DCA, Smart Portfolio on spot), not for this build. Keep a venue adapter so Velocity can replace Phoenix.

### 7.2 Jupiter

| Product | Builder access | Agent fit |
|---|---|---|
| **Perps** | "The Perps API is still a **work in progress**"; integration only through the on-chain Anchor IDL (community parser) [V, `developers.jup.ag/docs/perps/index.md`] | Poor. Keeper-filled position requests, no delegate, so the agent would need a key that controls the user's wallet. |
| **Swap API V2** | Very open: keyless at 0.5 RPS, free key 1 RPS, paid from $25/mo; `/order` + `/execute` or `/build` for raw instructions; integrator fee via `referralAccount` + `referralFee` (50 to 255 bps on `/order`) [V, docs index and `api-reference/swap/order.md`] | Easy to call, but **whoever signs the swap controls the funds**: `/order` takes a `receiver` that can differ from the taker [V]. An agent that swaps from the user's wallet therefore holds withdraw-equivalent power unless a wallet policy pins the receiver (not verified for Privy or Turnkey on Jupiter's program). |
| **Trigger (limit) and Recurring (DCA)** | API and hosted MCP; the user signs a deposit into Jupiter's vault, Jupiter's keepers execute [V, `docs/ai/trading-mcp.md`] | Good for spot DCA without any agent key, but it is Jupiter running the schedule, not 4lpha's agent. |
| Trading MCP, CLI, agent skills | `mcp.jup.ag` (72 tools); unsigned transactions returned for the client to sign [V] | Useful for a copilot that prepares trades for the user to sign. |

Verdict: no direct Jupiter integration for the hackathon. Phoenix already routes its collateral swaps through Jupiter. Later, spot modes can use Jupiter Recurring (user signs, Jupiter executes) or a policy wallet that pins the swap receiver.

### 7.3 Doing it "like Minara" (no agent wallet, user deposits straight into the venue)

- Minara **does** have an agent wallet; it is just invisible. Minara creates the wallet, "generates and operates the controlling key... protected using AWS KMS", and the perps wallets "use the same wallet setup". The user deposits USDC on Arbitrum into that Minara-controlled address. Its Lighter page even says wrong-network deposits "must be recovered by exporting the wallet's private key" [D, `technology/wallet-security.md`, `trade/liquidity/lighter.md`].
- Copying it on Solana is technically easy: one keypair per user in KMS (or a Privy server wallet); the user sends USDC there; 4lpha deposits to Phoenix and trades with full authority.
- It is **not simpler** than the delegate design. Both need one key per user stored by 4lpha. The delegate design adds one `DelegateTrader` instruction (an SDK builder exists) that the user signs once, most likely in the same transaction as the deposit (bundling not tested). In return, a 4lpha breach cannot drain withdrawals.
- What custodial costs: 4lpha holds keys that can move user money (one breach takes everything; holding keys for leveraged trading invites regulatory questions); it drops 4lpha's own rule and the "your Solflare stays the owner" pitch to Phoenix and Solflare, both judges.
- Same UX as Minara without custody: "Connect Solflare, enter amount, sign once (deposit + delegate)". For users with no Solana wallet, a **user-owned embedded wallet** (Privy, email login, exportable) as the owner and 4lpha as position authority. Phoenix's docs describe Privy for exactly this, and Flight recommends embedded wallets per user.

### 7.4 Perp strategies buildable in the remaining time (deadline 8 Dec, 4:00 pm ET)

All strategies share one execution core (1.5 to 2 days): Phoenix delegate-signed orders, reduce-only stop on-chain at entry, hard caps in code (leverage, size, positions, market list, daily loss), drawdown kill and equity floor, Revoke and Flatten, dashboard. A strategy is then a "signal source" plugged into that core.

| # | Strategy | How it works | LLM? | Extra effort | Minara analogue |
|---|---|---|---|---|---|
| 1 | **AI Perp Agent** | Each interval, code builds a snapshot (multi-timeframe candles, EMA, RSI, MACD, ATR, funding, open interest, order-book imbalance) and the LLM returns strict JSON `{action: long/short/flat/close, entry, tp, sl, confidence, reason}`. Code rejects it if reward to risk < 1.5, stop closer than k x ATR, or any cap is broken, then sizes from risk % of equity | **Yes, the core** | 1 to 1.5 days (port of 4lpha AI Trade) | Copilot `price-analysis`, run automatically |
| 2 | **Trend Rider** | Supertrend or EMA cross on 15m/1h with an ATR stop and a trailing stop; long and short; one position per market | No | 0.5 to 1 day | Sharpe Guard v1, Super Trend Monitor |
| 3 | **Futures Grid** | Range [low, high], N levels, long, short or neutral, leverage, stops outside the range; resting limit orders refilled on fills (Phoenix maker fee 0.5 bps suits grids) | No (optional LLM range suggestion) | 1.5 to 2 days (fill tracking, refills) | Futures Grid + AI short/mid-term suggestion |
| 4 | **Funding Carry** (delta-neutral) | Swap USDC to SOL or cbBTC collateral (delegate can sign), short the same size on the perp, collect funding while it is positive, exit when it turns | No | 1 to 1.5 days, after the delegate swap is tested | none (Phoenix-specific) |
| 5 | **Regime Switch** | ADX or Bollinger width decides trend or range; trend runs #2 (or #1), range runs #3 | Optional | +0.5 to 1 day once #2 and #3 exist | Sharpe Guard V2 |
| 6 | **LLM risk veto** | A rule strategy proposes; the LLM may only veto or shrink size (news, macro calendar, abnormal funding), never add risk | Yes, filter only | 0.5 day | none observed |
| 7 | **Copilot** (not a strategy) | Explains modes; turns "long SOL on 1h EMA cross, 3 % stop" into a strategy's config slots (no code generation); signal card on request | Yes | 1 to 2 days | Copilot, Vibe Trading (without code gen) |

Out of reach this week: Strategy Studio code generation and backtesting, cross-sectional baskets, the marketplace, copy trading.

Where the LLM is truly needed: #1 (decisions), #6 (filter), #7 (copilot). #2 to #5 are deterministic; an LLM only adds cost and latency there. For Minara, the server-side Autopilot logic is not observed; its descriptions (Sharpe-based controls, Supertrend trailing, regime detection) read like quant rules, while its visible LLM work is the Copilot signal and Studio's code generation.

Suggested order: execution core, then #1 and #2 (they share almost everything; the user picks the "brain": AI or rules), then #3, or #4 if the delegate swap passes the day-1 test. #5 and #7 only if time remains.

## 8. Build plan for the chosen set (2026-12-03)

Operator's choice: **Grid + Funding Carry + Regime Switch + Neutral** (delta-neutral: long spot on one venue, short perp on the other), on **two venues**: Phoenix perps and Jupiter spot.

### 8.1 Market data that shapes it [V, `perp-api.phoenix.trade`, 2026-12-03]

Phoenix funding: when mark > index, longs pay shorts; settled hourly; with zero premium a crypto market pays F = 0.01 % per 8 hours to shorts, about 11 % a year (funding-rate page).

| Market | Phoenix 24h volume | Funding, annualised | Note |
|---|---|---|---|
| BTC | $6.1M | +11.0 % | spot leg can sit inside Phoenix (cbBTC collateral) |
| SOL | $2.1M | +10.9 % | spot leg can sit inside Phoenix (SOL collateral) |
| ZEC | $1.0M | +11.0 % | Solana spot liquidity not checked |
| ETH | $0.5M | +11.1 % | best cross-venue candidate (ETH spot on Jupiter) |
| HYPE | $0.5M | +8.2 % | Solana spot liquidity not checked |
| JUP | $0.1M | **−40.7 %** | shorts pay; carry loses |
| JTO | $0.04M | **−61.3 %** | shorts pay; carry loses |
| RAY | $0.01M | +9.0 % | perp too thin |

Two consequences:
- Carry works on the majors at about the base rate (~11 % a year before fees), and turns negative on some alts. The agent must check funding before entering and go flat when funding turns against it. It cannot flip to long perp / short spot, because Jupiter spot cannot be shorted without borrowing.
- The limit for cross-venue Neutral is **Phoenix's perp liquidity on alts**, not Jupiter's spot liquidity. Below the top four markets, Phoenix perps trade tens of thousands of dollars a day.

### 8.2 The four strategies

| Strategy | Venues | Logic | Custody |
|---|---|---|---|
| **Grid** | Phoenix | Range, N levels, long, short or neutral; resting limit orders refilled on fills (maker 0.5 bps); stops outside the range; flatten on exit | Delegate key only |
| **Funding Carry** | Phoenix only | Swap USDC to SOL or cbBTC collateral inside Phoenix (the swap routes through Jupiter; the position authority signs it), short the same size on the perp, collect funding; exit when funding < threshold or turns negative. The spot collateral counts toward margin (80 % weight), so a rally that hurts the short also raises the collateral | Delegate key only |
| **Neutral** (cross-venue) | Jupiter spot + Phoenix perp | Buy the token on Jupiter into a spot vault, short the same notional on Phoenix; for ETH and liquid alts with positive funding | **Spot vault is held by an agent-signed wallet** (8.3) |
| **Regime Switch** | both | Classifies the market (ADX and Bollinger bandwidth on 1h/4h, with hysteresis) and picks one strategy per wallet. **Proposal, to confirm:** range → Grid; trend with positive funding → Carry (or Neutral); negative funding or unclear → flat. The chosen set has no directional trend leg, so "trend" means "harvest funding, stay delta-neutral" rather than "follow the trend" (Minara's Sharpe Guard V2 trades the trend directionally) | as the strategy chosen |

Carry and Neutral are one engine with two spot-leg adapters: **Phoenix collateral** (SOL, cbBTC) and **Jupiter vault** (everything else). None of the four needs an LLM. The "agent" decision is the regime and funding selector. An LLM layer that explains each switch to the user ("switched to Carry: trend detected, funding +11 %") is cheap (about half a day) and gives judges an AI touchpoint.

### 8.3 Neutral across venues: what it costs

- **Custody of the spot leg.** Jupiter swaps must be signed by the wallet holding the tokens, and `/swap/v2/order` takes a `receiver` that can differ from the taker [V]. The Solflare owner cannot be that signer for a 24/7 agent, so the spot leg lives in a wallet 4lpha's key signs for. Privy policy cannot pin the swap output: Jupiter moves tokens by CPI, which the policy does not see, and address rules fail when the address is loaded from an ALT [V, Privy known limitations]. That leg is therefore custodial in practice. Mitigations:
  - keep it in a **separate** wallet from the Phoenix delegate key, so the Phoenix key still holds nothing;
  - make the vault **user-owned** in Privy (the user logs in with Solflare, owns the wallet and can export it; 4lpha is an added signer with a policy and can be removed);
  - restrict programs (Jupiter, Token, ATA, ComputeBudget) and allow plain transfers only to the user's own Solflare address;
  - cap the vault size; disclose it plainly in the UI.
- **Split margin.** The agent cannot add margin to Phoenix from the vault: `deposit_funds` requires the trader's authority and takes funds from the trader's own token account [V, SDK]. On a rally the short loses inside Phoenix while the gain sits in the vault. Run the short at low leverage (≤ 2x), shrink both legs together when the margin ratio falls, and ask the user to top up.
- **Legging.** One leg can fill while the other fails. Base design: perp leg first (IOC), then the Jupiter swap with a slippage bound, unwind the perp if the swap fails. Putting both legs in **one atomic transaction** (two 4lpha signers) would be a strong "why Solana" point, but it is unverified: transaction size with Phoenix's accounts, v1 transaction support in the SDKs, FOK behaviour.
- In-Phoenix Carry has none of these three problems, which is why it covers SOL and BTC.

### 8.4 Solflare owner + per-user delegate key in a Privy server wallet: easy?

Yes, for the Phoenix part.

| Part | Effort | Notes |
|---|---|---|
| Connect Solflare | Small | Standard Solana wallet adapter. |
| Register the user on Phoenix | Small | No invite needed: `POST /v1/exchange/build-register-ixs` then `send-register-ixs`, or Flight onboarding (a default allowance per builder; more via Discord) [V, `sdk/register.md`, builder docs]. |
| Create one delegate key per user | Small | `privy.wallets().create({ chain_type: 'solana', owner, policy_ids })`; sign with `privy.wallets().solana()` [V, Privy recipe]. Make a key quorum the owner, so a compromised server cannot rewrite the policy. |
| Deploy | Small | The user signs `DelegateTrader` (SDK `buildDelegateTrader`) and the swap opt-out if Carry is off. Bundling it with the deposit in one transaction is likely but untested. Revoke = the same instruction pointing back to the user's wallet. |
| Policy | Small, with a gap | Program allowlist (Phoenix, Flight, ComputeBudget) works with ALTs because it checks program IDs only [V]. It cannot block Flight's fee override (Phoenix is not Anchor); 4lpha's server must never send one, and the day-1 test decides whether the program caps it. |
| Fees | Small | The delegate key pays transaction fees: fund each key with about 0.02 to 0.05 SOL, or have a 4lpha fee payer co-sign. |
| Cost | Free at hackathon scale | 50K signatures and $1M volume a month free, up to 499 MAU [V, privy.io/pricing]. A 20-level grid with about 30 fills a day uses about 900 signatures per user a month, so the free tier covers about 50 active grid users; Carry uses very few. |

The Jupiter vault for Neutral adds about half a day: a second Privy wallet per user, user-owned with 4lpha as signer, and its own policy.

### 8.5 Order of work against the deadline

Submissions close **8 December, 4:00 pm ET = 9 December, 04:00 in Vietnam**. Four strategies, two venues, Privy and the videos in about five days is tight.

1. **3 to 4 Dec, core and day-1 gates:** delegate-signed order plus on-chain stop; the builder-fee tests (`solana-stack.md` section 3); a position-authority collateral swap (USDC to SOL); a Privy-signed Jupiter swap passing its policy with ALTs. If a gate fails, switch that piece the same day (Velocity for the venue, in-Phoenix only for the spot leg).
2. **5 Dec: Grid.**
3. **6 Dec: Carry** (in-Phoenix SOL and BTC) with the funding monitor and exits.
4. **7 Dec: Regime Switch** (Grid ↔ Carry ↔ flat) and the dashboard; **Neutral** cross-venue on ETH, capped, only if the rest works.
5. **8 Dec: demo on mainnet at small size**, 3-minute pitch, 5-minute technical video, the "built during the hackathon" list, submit before 04:00 on 9 Dec (Vietnam time).

## 9. Carry inside Phoenix vs Neutral across venues (2026-12-03)

Question: for v1, support only large markets (about $1M+ a day); when funding is positive, short on Phoenix and buy spot on Jupiter. Which is more profitable: Carry inside Phoenix, or Neutral across two venues?

### 9.1 New facts [V, 2026-12-03]

- Phoenix now accepts four spot collateral assets [V, `/v1/collateral/assets`]:

  | Asset | Margin discount | Per-trader cap | Global cap (used) |
  |---|---|---|---|
  | SOL | 20 % | 1,000 SOL | 50,000 (7,877) |
  | cbBTC | 20 % | 1 BTC | 25 (0.67) |
  | wETH | 25 % | 35 ETH | 850 (0.09) |
  | wHYPE | 35 % | 1,000 HYPE | 7,500 (1.0) |

  Section 7.1 listed only SOL and cbBTC.
- **Automatic conversion** [V, `margin-and-risk/liquidations.md`]: when projected USDC debt exceeds 50 % of the discounted value of eligible spot collateral, Phoenix sells SOL or cbBTC for USDC to cover it. Perp positions stay open.
- Markets at $1M+ a day (operator's screenshot and API): BTC $6.1M, USDJPY $4.3M, ANT $2.4M, SOL $2.1M, EURUSD $1.3M, ZEC $1.0M. One-hour funding is about 0.0012 to 0.0013 % on the crypto majors (about 10.5 to 11.4 % a year); EURUSD 0.0020 % (about 17.5 %); ANT 0.0006 %.
- Jupiter spot price impact, USDC to token [V, keyless `GET /swap/v2/order`, `priceImpactPct` is a decimal ratio]:

  | Token | $10K | $50K |
  |---|---|---|
  | SOL | 2.4 bps | 4.1 bps |
  | wETH | 1.2 bps | 3.5 bps |
  | cbBTC | 12 bps | 12 bps |
  | wHYPE | 18 bps | 18 bps |
  | ZEC (liquidity $3.1M) | 22 bps | 25 bps |
  | EURC (liquidity $0.5M) | 9 bps | 26 bps |

  ANT and USDJPY have no Solana spot to buy.

### 9.2 Profit per $10,000 (SOL, funding 10.5 % a year, Phoenix taker 3.5 bps, Jupiter ~3 bps)

| | Carry inside Phoenix | Neutral across venues |
|---|---|---|
| Layout | Swap USDC to SOL **inside Phoenix** (the swap routes through Jupiter), keep 10 % USDC as buffer, short the same SOL amount | SOL in an agent-signed vault, USDC margin on Phoenix for the short; the agent cannot top up Phoenix |
| Capital earning funding | **~90 %** ($9,000), because the spot is also the margin | ~67 % at 2x short ($6,667); ~60 % at 1.5x |
| Funding a month | ~$79 | ~$58 (2x) |
| Round-trip cost (one-time) | ~13 bps ≈ $12 | ~13 bps ≈ $9 |
| Steady yield | **~9.5 % a year** | ~7 % (2x), ~6.3 % (1.5x) |
| When it breaks | Auto-conversion only after about **+85 %** rally with the 10 % buffer (+67 % without), and the agent rebalances well before | Liquidation around **+45 %** at 2x, **+30 %** at 3x, unless the user tops up |
| Custody | None (delegate key only) | Spot vault is agent-signed |
| Operational risk | One account | Two venues, legging, split margin |

All figures computed from the inputs above; real funding moves hourly.

**Verdict: Carry inside Phoenix wins on SOL, BTC, ETH and HYPE.** It earns more (the spot doubles as margin), breaks much later, and needs no custody. "Buy spot on Jupiter" still happens: Phoenix's collateral swap is routed through Jupiter, but the spot then sits inside the user's Phoenix account.

Neutral across venues only beats it in two cases:
1. **Markets Phoenix does not take as collateral.** Among $1M+ markets that leaves ZEC (22 to 25 bps impact a side, so about 50 bps round trip, roughly 17 days of funding to break even) and EURUSD via EURC (thin above $10K; FX funding is premium-driven and can vanish).
2. **A spot leg that earns its own yield.** For example, a liquid-staking SOL token in the vault plus a short SOL perp earns staking yield plus funding. That could exceed the in-Phoenix figure, at the cost of custody and split margin. Staking yields were not checked.

### 9.3 Recommendation for v1

- **Carry inside Phoenix on SOL and BTC** (the two collateral markets above $1M a day). ETH can be added: about $0.5M a day on Phoenix, but the deepest Jupiter spot of all and wETH collateral.
- Agent rules: enter only when 24-hour average funding > a threshold; exit when it turns negative for several hours. Rebalance by selling a little spot to USDC and trimming the short as price rises, so auto-conversion never triggers. Hold for at least about a week: entry and exit cost about 4 to 5 days of funding, so Regime Switch must not flip Carry on and off often.
- **Neutral across venues: optional in v1.** If the "two venues" story matters for the demo, run it on one market (ZEC or SOL against a staking token), capped, with the custody disclosure from 8.3.

## 9. Neutral inside Phoenix only (decided 2026-12-03)

Operator's decision: drop the cross-venue vault; run Neutral entirely inside Phoenix. Long leg = spot collateral held in the user's own Phoenix account; short leg = the perp of the same asset. The delegate key signs both: the collateral swap (routed through Jupiter) and the perp orders. Nothing leaves the user's account, so the custody problems of 8.3 disappear.

### 9.1 Which assets work [V, live API 2026-12-03]

| | SOL | BTC (cbBTC) | ETH (wETH) | HYPE (wHYPE) |
|---|---|---|---|---|
| Accepted as collateral | yes | yes | yes | yes |
| Margin discount (weight) | 20 % (80 %) | 20 % (80 %) | 25 % (75 %) | 35 % (65 %) |
| Perp max leverage / maintenance margin | 25x / 2 % | 40x / 1.25 % | 25x / 2 % | 10x / 5 % |
| Per-trader collateral cap | 1,000 SOL (~$71K) | 1 cbBTC (~$59K) | 35 wETH (~$58K) | 1,000 wHYPE (~$64K) |
| Global cap, room left | ~42,100 SOL (~$3.0M) | ~24.3 BTC (~$1.44M) | ~850 ETH (~$1.41M) | ~7,500 HYPE (~$480K) |
| Funding now (annualised, shorts receive) | +10.9 % | +11.0 % | +11.1 % | +8.2 % |
| Perp slippage to short $25K / $100K | 3.1 / 5.7 bps | 0.9 / 2.0 bps | 3.6 / 7.0 bps | 3.4 / 6.5 bps |
| Jupiter price impact USDC→token, $100K quote | ~0.02 % | ~0.11 % | ~0.13 % | ~0.13 % |

Sources: `/v1/collateral/assets` (discounts, caps, used), `/v1/view/exchange/markets` (leverage tiers; maintenance = 50 % of initial margin per the margin-math page), `/v1/markets/stats/latest` (funding), `/v1/view/orderbook/{symbol}` (bids walked), Jupiter `GET /swap/v2/order` keyless quotes (quotes, not fills; Phoenix's own swap route may differ). USD values at current mark prices.

All four work. Cross-chain deposits of ETH or HYPE from Ethereum, Base, Arbitrum or HyperEVM are **converted to USDC by Relay** on arrival [V, cross-chain deposits page], so the agent gets wETH or wHYPE through the in-Phoenix collateral swap. Users who already hold SOL, cbBTC, wETH or wHYPE on Solana can deposit them directly; then the agent only opens the short (no swap at all). Pitch: "deposit your SOL, earn funding, stay delta-neutral".

### 9.2 Liquidation risk

With spot S (USD at entry), the same short notional, extra USDC U, price multiple p, discount d and maintenance rate m:

- effective collateral = U + d-weighted spot + short PnL = U + S − d·S·p
- maintenance = m·S·p
- liquidation when p > (1 + U/S) / (d + m). Falling prices only add margin.

| Price rise needed to liquidate | SOL | BTC | ETH | HYPE |
|---|---|---|---|---|
| no USDC buffer | 4.5x | 4.7x | 3.7x | 2.5x |
| 25 % USDC buffer | 5.7x | 5.9x | 4.6x | 3.1x |

Simplified: fixed discounts, fees and funding ignored, positive PnL fully credited (uPnL factor 100 % on these markets). Phoenix can change discounts and caps.

Liquidation is far off. The nearer event is **automatic spot collateral conversion**: when the short's settled losses create USDC debt, Phoenix sells spot collateral to cover it, leaving the short in place [V, liquidations page]. The position then turns net short. So:
- keep a USDC buffer (20 to 25 % of size) so a normal rally does not create debt;
- the agent rebalances first: when the buffer runs low, it swaps a slice of collateral to USDC and closes the same amount of short. It stays neutral and needs no user action, since the delegate can sign both.

### 9.3 Caps: still needed, but different ones

The custody cap (8.3) is gone. These stay, enforced in code:

1. **Phoenix capacity.** Before swapping, check the remaining per-trader and global capacity. Collateral above capacity "stays in custody and carries no margin value" [V, collateral page]: the hedge would exist on paper while the margin is not there.
2. **4lpha-wide cap per asset.** All agents exit together when funding flips. Keep the sum of agent positions to a fraction of the remaining global room and of the perp's daily volume. HYPE is tightest (about $480K of room; $0.5M a day of perp volume), ETH next.
3. **Per-user size.** A minimum, so fees do not eat the carry; a maximum for the hackathon demo.
4. **Funding rule.** Enter only when trailing funding covers round-trip costs; exit after N hours below the floor or negative. Round trip is roughly 0.15 % on SOL and 0.3 % on BTC, ETH and HYPE (swap in and out, perp fees, builder fee). At ~11 % a year (~0.03 % a day), break-even is about 5 days for SOL and about 10 days for the others (about 15 days for HYPE at 8 %).
5. **Minimum USDC buffer** and the rebalance trigger (9.2).

### 9.4 Effect on the plan

"Funding Carry" and "Neutral" are now the same strategy: Neutral is the structure, funding is the return. Build them as one, **Neutral Carry** (SOL, BTC, ETH, HYPE). That leaves three engines: Grid, Neutral Carry, Regime Switch. It also removes the Jupiter vault, the second Privy wallet and the cross-venue legging logic from the schedule in 8.5. Day-1 gate to add: a delegate-signed collateral swap into wETH and wHYPE (the SDK accepts any spot-collateral mint; not yet run).

## 10. "Deposit and let the agent do the rest" (2026-12-03)

Decided: Funding Carry and Neutral are merged into **Neutral Carry**. The product has three engines: Grid, Neutral Carry, Regime Switch.

### 10.1 What the user does, and what cannot be removed

| Step | Who | Why it stays |
|---|---|---|
| Connect Solflare | user | owner of the Phoenix account |
| Pick amount and a risk preset (default "Auto") | user | the only inputs; "Auto" = Regime Switch chooses Grid, Neutral Carry or flat |
| **Sign once at start:** Phoenix registration (first time only), USDC deposit, `DelegateTrader` to the agent key | user | only the owner can deposit and delegate. One transaction is the target; if registration plus deposit plus delegate does not fit or is refused, two signatures (not tested) |
| Everything while running: swaps into collateral, shorts, grid orders, rebalancing, regime switches, funding exits, stops | agent | delegate-signed; 4lpha's fee payer pays the agent's gas, recovered from the builder fee |
| **Stop and withdraw:** the agent closes positions, swaps collateral back to USDC, cancels orders; the user signs the withdrawal | agent, then user | withdraw is owner-only: this is the safety guarantee, not friction |

Also needed: a little SOL in the user's Solflare for the start transaction's fee and the trader account's rent (amount not checked).

Safety story for judges and users: if 4lpha disappears, the user opens phoenix.trade with the same Solflare wallet and has full control of positions and funds.

Trade-off to accept: Neutral Carry needs the delegate to swap collateral, so the swap opt-out bit cannot be set (section 3.4). A stolen delegate key could then make swaps with bad slippage. 4lpha's code bounds slippage, but the chain does not enforce that bound. Grid-only users can keep the opt-out on.

### 10.2 Deposit asset: USDC, SOL, or both

| | USDC only | SOL only | Both as account assets |
|---|---|---|---|
| Grid | clean: margin and PnL in USDC | SOL as margin at 80 %; grid PnL settles in USDC, so losses create USDC debt and trigger auto-conversion; the user also stays long SOL while running a grid | two code paths |
| Neutral Carry | swap ~75 to 80 % into the asset, keep 20 to 25 % USDC buffer (swap cost ~0.02 % for SOL, ~0.1 % for BTC, ETH, HYPE) | no swap for SOL-neutral, but still needs a USDC buffer (swap ~20 % SOL to USDC); BTC, ETH and HYPE need SOL → USDC → asset | as each |
| Regime Switch "flat" | flat = USDC, truly flat | flat = holding SOL, **still long SOL** | inconsistent |
| PnL and caps | one unit (USD); USDC has no collateral cap | SOL cap 1,000 per trader and global room | both |
| User expectation | "dollar strategy" | a SOL holder expects SOL upside; Neutral Carry removes it (the SOL becomes dollar-neutral), which must be explained | confusing |

**Recommendation: one account asset, USDC.** In the UI, accept **SOL or USDC from the wallet**. When the user pays with SOL, the deposit transaction first swaps SOL to USDC through Jupiter (user-signed, so no custody question), then deposits USDC. The user sees "pay with SOL or USDC"; the agent and the accounting see only USDC. Whether swap plus deposit plus delegate fit in one transaction is not tested; the fallback is one extra signature.

Later, not for the hackathon: a separate "Hedge my SOL" mode for holders who explicitly want their SOL made dollar-neutral to earn funding. In that mode the agent only opens the short and keeps a small USDC buffer.

## 10. Carry backtest (2026-12-03)

Script `research/backtest/carry-backtest.mjs`; results in `research/backtest/results/` (`SUMMARY.md`, `summary.json`, and one JSON per coin, funding source and mode, each with a daily equity curve for the UI). Public data only: Hyperliquid hourly funding and daily prices (from 2023-05) as the long-history proxy; Phoenix hourly funding (from 2025-11, about 70 % of hours present).

Rules mode (enter when the 7-day average funding > 5 % a year; exit when it turns < 0 after 7 days, or at once when the 24h average < −30 %), $10,000, 90 % deployed:

| Coin | Hyperliquid funding, 2023-05 to now | By year (2023 / 2024 / 2025 / 2026) | Phoenix funding, last ~12 months |
|---|---|---|---|
| SOL | 11.3 %/yr, max DD 1.9 % | 9.6 / 27.6 / 3.4 / 1.3 % | +1.3 % |
| BTC | 11.0 %/yr, max DD 3.4 % | 8.3 / 22.9 / 8.3 / 0.5 % | −1.0 % |
| ETH | 11.2 %/yr, max DD 1.5 % | 11.6 / 21.0 / 5.3 / 2.9 % | +0.2 % |
| HYPE | 8.4 %/yr (from 2024-12), max DD 9.2 % | – / 4.4 / 8.2 / 4.0 % | +1.7 % (from 2026-02) |

Findings:
- **The ~10.5 % figure in section 9 is a snapshot, not history.** Phoenix's average funding over its life: SOL +1.6 % (2025) and +3.1 % (2026); BTC +0.8 % and −1.8 %; ETH +0.3 % and −4.3 %. Always-on carry on Phoenix would have lost slightly on BTC and ETH. The funding rules keep it near zero by staying out (in the market 17 to 40 % of the time).
- **Carry has been strong historically, but has compressed in 2026.** On Hyperliquid funding: 21 to 28 % in 2024, 0.5 to 4 % in 2026. This matches Ethena's public yield trend.
- **Exit rules matter.** A twitchy 24-hour exit rule lost 2 to 7 % a year in fees; the 7-day rule matches always-on returns with less time in the market.
- To check: HYPE's −8.5 % in October 2025 (the 10 October crash; daily-close pricing and HYPE's 18 bps slippage exaggerate rebalancing costs).
- Limits: daily prices, hourly funding, no Phoenix collateral-swap fee, no yield on the USDC buffer, Hyperliquid funding as a proxy for Phoenix before 2025-11.

For the UI: show the long Hyperliquid-proxy history by year (including 2026's low figures) labelled "backtest on Hyperliquid funding", next to Phoenix's own short history, plus the current Phoenix funding. Do not quote the snapshot rate as an expected return.

## 11. Grid and Regime Switch backtest (2026-12-03)

Script `research/backtest/grid-regime-backtest.mjs` (needs the funding cache from `carry-backtest.mjs`). Results: `research/backtest/results/GRID-REGIME-SUMMARY.md`, `grid-regime-summary.json`, and `grid-*.json`, `regime-*.json`, `carry-*.json` with daily equity.

Setup:
- Prices: Binance USDT-M 1h candles; SOL, BTC and ETH from 2023-05, HYPE from 2025-05.
- Funding: Hyperliquid hourly.
- Fees: Phoenix maker 0.5 bps on grid fills; 5.5 bps on market exits; Jupiter slippage on the carry spot leg.
- Grid: neutral; 20 levels; half-width 12 x ATR(14, 4h), clamped 3 to 25 %; notional 1x capital; stop 2 steps outside the range; re-centres after a stop.
- Regime: ADX(14, 4h) < 20 means range, > 25 means trend, 3-bar confirmation. Range runs Grid; trend with 7-day funding > 5 % runs Carry; otherwise flat.

| Coin | Grid alone | Regime Switch | Carry alone (same engine) | Buy and hold |
|---|---|---|---|---|
| SOL | −11.6 %/yr, DD 37.7 % | +7.4 %/yr, DD 6.9 % | **+12.3 %/yr, DD 1.2 %** | +252 % |
| BTC | +10.0 %/yr, DD 8.6 % | +2.8 %/yr, DD 8.7 % | **+12.3 %/yr, DD 1.9 %** | +120 % |
| ETH | −6.8 %/yr, DD 35.9 % | +2.0 %/yr, DD 11.5 % | **+12.1 %/yr, DD 1.0 %** | −7.5 % |
| HYPE (1.5 yr) | +31.3 %/yr, DD 15.1 % | +2.5 %/yr, DD 7.8 % | +5.4 %/yr, DD 5.2 % | +94 % |

Parameter sweep (SOL, BTC, ETH; half-width 4 to 20 x ATR, stop 1 to 3 steps, notional 1 to 2x):
- Grid alone ranged from −24 % to +19 % a year depending on the coin and setting; no setting was positive on all three.
- The narrow default (4 x ATR) stopped out about weekly and lost 17 to 21 % a year everywhere.
- Regime Switch stayed between −1.7 % and +8.2 %, always below Carry alone.

Findings:
- **Grid is not a reliable profit strategy on these coins over 2023 to 2026.** It harvests ranges, but trends trigger stop-outs that cost more than the harvest. Results flip with parameters, which points to luck rather than an edge. These results are also optimistic: fills at exact level prices, an hourly price path, and no queue position.
- **Regime Switch as designed adds nothing over Carry.** The grid periods drag it down. The useful "regime" decision is the funding filter already inside Carry (in or out by 7-day funding).
- **Carry is the only one of the three with a stable backtest.** About 12 % a year with 1 to 2 % drawdown on Hyperliquid funding since 2023. Caveat from section 10: it has compressed to 0.5 to 4 % in 2026, and Phoenix's own funding has been near zero.

Implications for v1:
- Lead with **Carry** and its funding on/off rules.
- Offer **Grid** only as a user-configured tool with plain risk wording, not as a strategy with a profit claim. Do not show its backtest as evidence.
- Redesign or drop **Regime Switch**. One option is "Carry when funding pays, flat otherwise", which is what Carry's rules already do. Another is to restrict Grid to strict low-volatility ranges and test it again.

## 12. CEX-style grid check (2026-12-03)

Operator's point: grid profit depends on the range, and CEX grid tools (Binance Futures Grid "AI" presets) show profitable backtests with explicit ranges.

Script `research/backtest/grid-cex-style.mjs`; results in `research/backtest/results/GRID-CEX-STYLE.md`.

Setup:
- Presets shaped like the screenshot: short 14 days ±8 % with 24 grids; mid 45 days ±25 % with 59 grids; long 120 days ±37 % with 82 grids.
- Neutral grid, **no stop-loss** (the CEX default), closed at term end.
- A new grid starts every 7 days through history (2023-05 onward; HYPE from 2025-05); 62 to 184 windows per row.
- The return includes inventory still held at the end.

Results at 1x total notional:

| | Windows that made money | Median return per window | Worst 10 % of windows | Worst window |
|---|---|---|---|---|
| BTC | 57 to 59 % | +0.6 to +1.0 % | −4.8 to −20.2 % | −12.7 to −31.5 % |
| ETH | 51 to 53 % | 0.0 to +0.5 % | −7.1 to −20.0 % | −17.7 to −81.3 % |
| SOL | 45 to 56 % | −0.9 to +1.5 % | −10.5 to −82.0 % | −27.3 to −99.0 % (liquidations in 2023–24 rallies) |
| HYPE | 53 to 62 % | +0.2 to +2.3 % | −8.7 to −34.7 % | −29.9 to −70.8 % |

At 3x the medians roughly triple, but the tails become −60 to −100 %, with up to 37 liquidations per row. Ranges contained the end price only 38 to 84 % of the time.

Why CEX numbers look profitable:
- **"Profit per grid" (0.44 to 1.42 % in the screenshot)** is the gain on one completed buy-sell pair. It is not the account return; it ignores the inventory a grid holds when price leaves the range.
- **The AI range is fitted to the recent window** the backtest then measures (in-sample), so the displayed backtest is profitable almost by construction.
- **A neutral grid shorts into rallies.** Without a stop, a large trend (SOL from $20 to $260 in 2023–24) liquidates it.

CEX data reuse: Binance, Bybit and OKX publish no official API for grid backtests. Their bot "leaderboards" show live returns of surviving bots in the UI (survivorship bias); reading them through undocumented internal endpoints is against their terms. They are also their results on their venue, so they cannot be shown as 4lpha evidence.

Conclusion: the range matters, but no fixed range rule tested here gives a reliable edge. The typical outcome is a small gain with a fat left tail. If Grid ships, present it as a range tool and show this distribution (win rate, median, worst 10 %), not a single backtest.

## Appendix A: evidence index

Local copies (scratchpad, temporary; re-crawl `https://minara.ai/app/*` if gone, file names will change with the next release):
`C:\Users\Pro\AppData\Local\Temp\claude\eec9604023f21881\0e056acc-33f7-4ba3-8d99-56c6d658e588\scratchpad\` with `dl-app\site\` (crawl), `rea-out\minara-app.json` (REA, 208 MB), `dl-docs\docs` and `dl-docs\skills` (Minara repos), `tools\` (crawler and search scripts).

| File | sha256 | Offset | Fact |
|---|---|---|---|
| `6592-9110c9adb375064e.js` (109,362 B) | `0140b13f235ff8e8945cca0da4d51eb507221b00aecc1faa42125b0334c8dabd` | 32811 | pattern enum `UGC=-1, SharpeGuard=1, SuperTrendMonitor=2, FuturesGrid=3, SharpeGuardV2=5`; kinds `official, ugc, starred, featured, xstrategy, subscription` |
| same | same | 34262 | official ids `official-strategy-sharpe-guard-v2`, `-sharpe-guard`, `-futures-grid`, `-super-trend-monitor` |
| same | same | 35817 | `GET /v1/fully-managed/strategies/`, `performance/metrics/v2`, `backtestResults.estAPR / maxDrawDown` |
| same | same | 55454, 56229 | create/update-strategy body; `gridConfig` fields; `riskControl.maxTotalRiskRatio` |
| same | same | 57307 | enable-strategy; featured `applyAndStart` (leverage 10); starred subscribe `riskAcknowledged`; Studio start `drawdownStopPct`, 10 to 80 % check |
| same | same | 59497 | disable-strategy |
| same | same | 104235 to 104681 | slot definitions: `risk-control` 30..80, `leverage-symbol`, `direction`, `term-strategy`, `symbol-interval` |
| same | same | 15387 | grid `ai-decision` (shortTerm, midTerm) and `cal-*` calculators |
| same | same | 20597 | `lighter-authorization` with RSA-OAEP + AES-GCM decryption |
| `276.5c79994e9775c57a.js` (248,823 B) | `05715462b1876d4422ad60836edf92eba46859d84f4ee3f827346af4f4212b0e` | 63087 | `POST /v1/tx/perps/price-analysis` body; signal `{type, at, tp, sl}` |
| `2775.95db6f3dadefe1a2.js` (114,208 B) | `328d09c0d2316627cec552bf3009da9f85751d80b6d0c2e213253438200cdfb6` | 105005; 72780 | trading-gateway place/cancel with in-flight lock; slot renderers |
| `3918.6ec469c6226c6f9f.js` (37,754 B) | `6d7a6a34dd33ad8b579caf9979b374ab1114847ae6ff22edcfa7ebc57655da5d` | 2132 | `POST /v1/tx/perps/place-orders` raw Hyperliquid order `{a,b,p,s,r,t}`; scale 2 to 20 legs |
| `1471-a6d3f65f897fb812.js` (652,680 B) | `058d4b5c11c12de2eb77ced2ed5fd6bc1aa34acb63662a6f2a2144c2892fb9ba` | 366933 | `/v1/fully-managed/sharpe-guard/regime-ranges`: `Range` drawn as grid, otherwise side |
| `748-0fdc07a05fb672b7.js` (45,627 B) | `70329779b69336a269e8301c4094c57df1f150b8917fdb4b6cafe5a47ed581b1` | 2487, 8711 | Hyperliquid SDK `info` request `maxBuilderFee` |
| `pages/_app_autopilot.html` (711,194 B) | `5786b1d3b3e26f4006e545ccb0e9c6d52310a49f6e0dca55712821c5417983cf` | (RSC payload) | copy: strategy names and descriptions, "Initial Capital Drawdown Stop-Loss" |

Hyperliquid fees [W]: `https://hyperliquid.gitbook.io/hyperliquid-docs/trading/fees`, tier 0 perps taker 0.045 %, maker 0.015 %.

## Appendix B: first-hand Solana checks [V] (2026-12-02)

| Claim | Source read |
|---|---|
| Prize pool, deadline 8 Dec 4:00 pm ET, judging to 15 Dec, extension rule, "one wedge", Trading focus incl. bots and agents, Spark terms, Helius and OrbitFlare perks | `https://hackathons.solana.com/hackathons/perps-and-prediction-markets` (page text) |
| Judging partners Phoenix, Solflare, World | same page, partner logos (`alt` text and links) |
| `DelegateTrader`: owner signs, new authority does not, reset to owner wallet | `github.com/Ellipsis-Labs/rise-public` `rust/ix/src/delegate_trader.rs`; `docs.phoenix.trade/sdk/accounts.md` "Set position authority" |
| Withdraw needs the trader's authority | `rust/ix/src/withdraw_funds.rs` ("The trader's authority (wallet) - must sign"); accounts.md |
| Flight: builder authority read-only, `MAX_FEE_BPS_OVERRIDE = 10_000`, fee via `AuthorizedTransferCollateral` on position-authority orders | `rust/ix/src/flight/proxy_instruction.rs` |
| No fee cap or user approval in builder docs | `docs.phoenix.trade/builder-codes.md` (bounded text search: cap, max, approve, override, limit) |
| Fee permission PDA seeds `["permission", root_authority, flight_pda]`, no builder key | `rust/ix/src/flight/proxy_instruction.rs` (SDK only; on-chain program not public) |
| Restricted persons US, Canada, UK (§2.2); automated access needs express written consent (§7.5(c)) | `https://phoenix.trade/terms-of-service` |
| 115 markets, $25.1M 24h volume, $39.8M OI | `perp-api.phoenix.trade/v1/markets/stats/latest` (computed: sum of `day_volume_usd`; OI x mark) |
| Velocity is a Drift fork with a new program ID and USDT quote | `docs.velocity.exchange/developers/migrate-from-drift` |
| (2026-12-03) Terms §6 "APIs" covers trading via API; §4(i) load-based bot limit; §7.5(c) in IP guidelines | `https://phoenix.trade/terms-of-service` (last updated 2026-07-27) |
| Phoenix is perps-only; spot = USDC, SOL, cbBTC collateral; SOL 20 % discount, 1,000 SOL per trader | `perp-api.phoenix.trade/v1/collateral/assets`; `docs.phoenix.trade/phoenix/collateral-and-accounts/collateral.md` |
| Collateral swap signed by the position authority; venue `jupiter` | `rust/types/src/swap.rs`; `ts/tests/mocks/swap-transaction.json` |
| Deposit needs the trader's authority, from the trader's token account | `rust/ix/src/deposit_funds.rs` |
| Funding sign (mark > index: longs pay), hourly settlement, base 0.01 % per 8 h; live funding per market | `docs.phoenix.trade/phoenix/margin-and-risk/funding-rate.md`; `/v1/markets/stats/latest` |
| Trader registration without invite | `docs.phoenix.trade/sdk/register.md`; Flight onboarding allowance in `builder-codes.md` |
| Jupiter Perps API "work in progress"; Swap V2 keyless 0.5 RPS, referral fee 50 to 255 bps, `receiver` param | `developers.jup.ag/docs/perps/index.md`; `developers.jup.ag/llms.txt`; `api-reference/swap/order.md` |
| Privy: wallet create and Solana signing; policy fields; ALT limitation; free tier 50K signatures, $1M volume, 499 MAU | `docs.privy.io/recipes/wallets/server-side-user-wallets.md`; `controls/policies/example-policies/solana.md`; `privy.io/pricing` |
Minara docs [D]: `trading-modes-overview.md`, `features/trading-autopilot.md`, `features/trading-copilot.md`, `trade/liquidity/*`, `trade/trading-fees.md`, `trade/strategy-studio/*`, `trade/strategy-market/*`, `trading-reference/*`, `technology/wallet-security.md`, `automation/automated-trading-plans.md`; minara-skills `references/perps-autopilot.md`.
