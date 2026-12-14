# 4LPHA for Seeker

**Long Tail hackathon (CoinGecko API and Superteam), track: Seeker Mobile Apps.**

4LPHA is a native Android app for [Phoenix](https://phoenix.trade), the perpetual futures exchange on Solana. Your own wallet trades and owns the account through Mobile Wallet Adapter. You can place orders, and you can hire 4lpha's trading agents with 10 to 20 USDC, then stop them and withdraw. The app shows a CoinGecko spot price next to every Phoenix mark. Demo Mode runs every feature on virtual USDC. Sigma, the copilot, turns "long $100 SOL at 5x" into an order ticket whose numbers are computed by code. 4lpha never holds your funds and never asks for your seed phrase.

| | |
|---|---|
| **APK** | [`4lpha_app.apk`](https://github.com/4lphaAI/4lpha-SOL/releases/download/v1.0.3/4lpha_app.apk), version 1.0.3 ([release v1.0.3](https://github.com/4lphaAI/4lpha-SOL/releases/tag/v1.0.3)). arm64-v8a and x86_64: runs on Seeker, other Android phones (Android 7 or newer) and the x86_64 emulator with Fake Wallet |
| **Demo video** | https://x.com/4lpha_agent/status/2132437386135306707 |
| **Solana dApp Store** | 4LPHA (`tech.alpha4.sol`) is approved on the Solana dApp Store; version 1.0.3 is submitted for review. Download page: https://sol.4lpha.tech/mobile |
| **App source** | [`mobile/`](mobile) (Expo, React Native, scaffolded from Solana Mobile's `expo-kit-wallet` template) |
| **Server the app talks to** | https://sol.4lpha.tech. Source: [`web/`](web) (public market routes, the CoinGecko proxy, transaction checks, Sigma) and [`src/`](src) (the trading plane) |
| **Proof on mainnet** | [Below](#proof-on-mainnet): an agent hired from the phone, plus the agents, orders and custody checks of the same server |

<table>
  <tr>
    <td><img src="mobile/store/screenshots/1-markets.png" width="200" alt="Markets: Phoenix marks with CoinGecko spot and basis"></td>
    <td><img src="mobile/store/screenshots/2-market-chart.png" width="200" alt="SOL-PERP candles with the CoinGecko spot line"></td>
    <td><img src="mobile/store/screenshots/3-trade.png" width="200" alt="Order ticket, signed in the wallet"></td>
    <td><img src="mobile/store/screenshots/4-sigma-order-draft.png" width="200" alt="Sigma turns a sentence into an order draft"></td>
  </tr>
  <tr>
    <td>Markets with CoinGecko spot and basis</td><td>Phoenix candles with the CoinGecko spot line</td><td>Order ticket, signed in your wallet</td><td>Sigma order draft</td>
  </tr>
</table>

## For judges: try the APK

1. Install the APK on a Seeker, any Android phone or an x86_64 emulator.
2. **Without a wallet:** on the Trade tab, tap Long and choose "Try demo". Or open Assets, tap the wallet chip and switch on Demo mode. With 1,000 virtual USDC on live prices you can place and close an order, and hire, stop and withdraw an agent.
3. **Wallet flow:** tap Connect wallet. Mobile Wallet Adapter opens your wallet: [Fake Wallet](https://github.com/solana-mobile/mock-mwa-wallet) on an emulator, or Seed Vault Wallet, Phantom or Solflare on a phone. Approve the connection and the Sign In With Solana message, which moves no funds. The first trading action asks the wallet once more, to sign 4lpha's server sign-in message (also no funds). A new wallet has no Phoenix account yet, so Assets shows "No Phoenix account yet" with a setup button.
4. **Real funds:** Phoenix runs on Solana mainnet only (it has no devnet), so a real order or agent needs USDC on mainnet. Fake Wallet holds nothing, so on an emulator use Demo Mode for trading. The demo video shows the real flow on a phone, and [Proof on mainnet](#proof-on-mainnet) lists the transactions.

## What the app does

- **Markets.** The 20 most traded Phoenix perpetuals with live mark price, 24-hour change, funding and its next settlement, order book and candles. For SOL, BTC, ETH and HYPE the app adds the CoinGecko spot price, a spot line on the chart and the basis (Phoenix mark against spot, in basis points). Other markets show CoinGecko's coin price where one matches.
- **Trade from your wallet.** Sign in with your Solana wallet, set up your Phoenix account, deposit USDC, then place market or limit orders and close positions. 4lpha's server builds every Phoenix transaction from the ticket, the phone checks it, and your wallet signs it through Mobile Wallet Adapter. Nothing is sent without your signature.
- **Agents with your own funds.** Hire Grid, Futures DCA, Arbitrage (funding carry) or Smart Switch with 10 to 20 USDC from your own Phoenix account. Your wallet signs the start transaction, which lets a per-user agent key trade but never withdraw. It also signs each swap an Arbitrage agent needs between USDC and spot collateral, and the withdrawal that returns the USDC and the trading permission. Pause and Stop are on the agent's page. Each strategy shows its backtest results labelled as history. You can also follow agents other people run, read only.
- **Demo Mode.** A demo account with 1,000 virtual USDC on live Phoenix prices for every feature above, with a banner on every screen. No wallet and no funds needed.
- **Sigma.** Ask about a market or a strategy, or type an order in plain words ("long $100 SOL at 5x, stop at 55"). The AI only maps words to fields: code parses each number from your own text, and the server computes size, entry, liquidation, fees and the loss at the stop. "Review order" fills in the ticket, and nothing is placed from the chat.
- **Share cards.** A PnL card for a position or an agent. Cards made in Demo Mode say so in the picture.

## How Solana Mobile is used

- **Official template.** Scaffolded with `npx solana-mobile@latest create` from the `expo-kit-wallet` template (Expo 58, React Native 0.88, `@wallet-ui/react-native-kit`, `@solana/kit`). It runs as a native release or development build, never in Expo Go.
- **Connect and Sign In With Solana.** `walletSignIn()` in [`mobile/src/live/wallet.tsx`](mobile/src/live/wallet.tsx) connects the wallet and signs a SIWS message (domain `sol.4lpha.tech`, a nonce made on the phone, 10-minute expiry) in one wallet prompt, through `MobileWalletProvider` on `solana:mainnet`.
- **Server session.** For trading, the app signs the 4lpha server's sign-in message with `signMessages` inside `transact()`. The server verifies the signature before it opens a session for that wallet's own account.
- **Signing transactions the server built.** Orders, closes, account setup, deposits, agent starts, collateral swaps and withdrawals are Phoenix transactions built by 4lpha's server. The app decodes each one and checks it against what the review screen showed. Then it asks the wallet for `signTransactions` inside `transact()`: sign only, never sign-and-send. It checks the exact bytes the wallet returned. Only the owner's signature may be added, and wallet safety checks only when the review screen showed them and the server's second check accepts them. Only then is the transaction submitted. Code: [`wallet.tsx`](mobile/src/live/wallet.tsx), [`owner.ts`](mobile/src/live/owner.ts), [`ownerAgents.ts`](mobile/src/live/ownerAgents.ts), [`owner/`](mobile/src/live/owner), [`funding.tsx`](mobile/src/live/funding.tsx).
- **Verified app identity.** `https://sol.4lpha.tech/.well-known/assetlinks.json` lists `tech.alpha4.sol` with its signing certificates, so wallets can verify the app that asks them to sign.
- **Phone-first details.** Android Back steps back through sheets and screens, and a second press within 2 seconds leaves the app. The app explains wallet outcomes in plain words ("The wallet was closed before it signed. Nothing was sent.", a Battery Saver hint when the wallet connection times out). After the wallet answers, it waits for the app to return to the foreground before any network call. If the wallet closes before an agent's swap is signed, "Sign the swap" on the agent's page asks again.
- **Solana dApp Store.** Signed with a release key and published under package `tech.alpha4.sol`.

## How CoinGecko API is used

- **Spot price next to every Phoenix mark** for SOL, BTC, ETH and HYPE. For each market the server reads one liquid Solana pool of the collateral Phoenix holds from CoinGecko's on-chain API: `GET /onchain/networks/solana/pools/{pool}/ohlcv/{timeframe}`. The pools are Orca SOL/USDC, cbBTC/USDC, wETH/SOL and wHYPE/SOL; their addresses are in [`coingecko.ts`](web/lib/market/coingecko.ts).
- **Spot line on the candle chart**, joined to the Phoenix candles by bar time. A missing or stale spot bar stays a gap and is never filled in.
- **Basis:** the Phoenix mark against CoinGecko spot, in basis points, on Markets and on each market's Basis tab.
- **Prices for the other markets:** `GET /coins/markets?vs_currency=usd&symbols=...`, matched to Phoenix markets by symbol and price ([`coingecko-prices.ts`](web/lib/market/coingecko-prices.ts)).
- **Sigma:** the market brief compares the Phoenix mark with CoinGecko spot and names its source and time ([`spot.ts`](web/lib/copilot/spot.ts)). If no fresh spot is available, Sigma says nothing about spot and never guesses one.
- **Attribution:** "Data by CoinGecko" with the CoinGecko logo wherever spot data appears. Account, Data sources says "Mark, candles, funding, orders: Phoenix. Spot price: CoinGecko."
- **The key stays on the server.** The APK holds no API key. The phone calls only 4lpha's server (`EXPO_PUBLIC_API_BASE`, default `https://sol.4lpha.tech`): `/api/market/candles/{symbol}`, `/api/market/spot/{symbol}` and `/api/market/cg-prices`. The server calls CoinGecko's Pro API with `x-cg-pro-api-key` from its environment (`COINGECKO_API`, or the demo key `COINGECKO_DEMO_API`) and caches each pool and timeframe. Code: phone [`market.ts`](mobile/src/live/market.ts) and [`charts.tsx`](mobile/src/live/charts.tsx); server [`coingecko.ts`](web/lib/market/coingecko.ts), [`coingecko-api.ts`](web/lib/market/coingecko-api.ts), [`coingecko-prices.ts`](web/lib/market/coingecko-prices.ts) and the routes in [`web/app/api/market/`](web/app/api/market).

## How Solana is used

- Trading happens on Phoenix perpetuals on Solana mainnet, in the user's own Phoenix trader account. The user's wallet is the account's authority.
- Every real action from the phone is a Solana transaction or message signed by the user's wallet through Mobile Wallet Adapter.
- Agents trade through Phoenix's on-chain delegation (`DelegateTrader`): a per-user agent key can trade the account but cannot withdraw. The withdrawal, signed by the owner, also returns the trading permission. Revoke is available at any time.
- 4lpha's fee payer co-signs agent transactions, so agent keys hold nothing, and it pays for activating a new Phoenix account.

## Proof on mainnet

Phoenix has no devnet, so everything below ran on Solana mainnet with small amounts of real USDC.

### Signed on a phone through Mobile Wallet Adapter

An Arbitrage (funding carry) agent on BTC, hired from this app on 2026-12-14 on a Samsung Galaxy S24 Ultra with Phantom, using 20 USDC already in the owner's Phoenix account. Owner wallet [9kpa6fSY…](https://solscan.io/account/9kpa6fSYE8GfJLpmADCis5j5kEheniRJG6Wn2NqgHXH6), agent key [ByzKzg68…](https://solscan.io/account/ByzKzg686ETcGcp3S2gmrYRz1ZQYvgfAfE9yizMUs1pF), [public run page](https://sol.4lpha.tech/marketplace/runs/ag_ac7e0e64-eb1a-4475-8369-782ec10d6790).

| Step | Signed by | Transaction |
|---|---|---|
| Start: gives the agent key trading permission in the owner's main Phoenix account | The owner's wallet, on the phone through Mobile Wallet Adapter | [3XGcg63P…](https://solscan.io/tx/3XGcg63PU7Uz9N5KRjxHrbQY7cpdjzC27oQPVGWjVpgsW6A775NNThBrjfepH3HML6P29dd3aFgbZrXban9rAvs2) |
| Swap 16 USDC into cbBTC spot collateral | The owner's wallet. This one was signed in the web app: the wallet app crashed on the phone when asked, which is why 1.0.3 adds "Sign the swap" on the agent's page | [3oWvqXYy…](https://solscan.io/tx/3oWvqXYyEdnYr2o7yzQTdwtKieuJEvig9r4yHvm994A7d99XcPH5wpdgK4jyyVy1wKK3Pie2p4HvP6a2BhoL224V) |
| Hedge: short 3 lots of the BTC perp against the spot | The agent key and 4lpha's fee payer; the owner does not sign | [2RdKnYjF…](https://solscan.io/tx/2RdKnYjFjNmS5LKq1J6nH9K1dmV6fc3scH7v5k5UF8urd4458PwrZb8RFcZJgnvzn2VCJESw2xjTJzz3UE6A6Ast) |

### The same server, signed in the web app

The phone uses the same server, the same transaction builders and the same agents as 4lpha's web app at [sol.4lpha.tech](https://sol.4lpha.tech).

**Agents hired from the web app.** Each was hired at 20 USDC and runs on Solana mainnet. The owner's wallet signed only the start transaction (and, for Arbitrage, its swaps). After that, the agent's transactions are signed by its agent key and 4lpha's fee payer, never by the owner. Transaction counts are as of 2026-12-08.

| Agent | Market | Hired | Owner's start transaction (deposit and delegation) | Agent key on Solscan | Public run page |
|---|---|---|---|---|---|
| Grid | HYPE | 2026-12-07 | [vE6nmr4t…](https://solscan.io/tx/vE6nmr4tKmC24axgNaJr8YaPkfEjxaci59nGMEKmXKNCnh1xUfhsKHVANFdrW22FA4f72vwC6ppbeLJdMjY1GD3) | [BtudFAbQ…](https://solscan.io/account/BtudFAbQUm7cBdLcCpTkQT8sjjMsmCgU81mXKASv4ECa), 439 transactions, mostly the grid's limit orders | [Run](https://sol.4lpha.tech/marketplace/runs/ag_5c80a7da-757d-4ad7-87fa-421ffc37b27e) |
| Futures DCA | BTC | 2026-12-07 | [43nTrs95…](https://solscan.io/tx/43nTrs95GUhPZAcmCVH3mNrbUXwTCpGhkbf1puidLY4BdUCjsKbWJ2BctMfdw2PCAzpCQPZJraPCuNsLfhepxncP) | [EnE3faWC…](https://solscan.io/account/EnE3faWC69kVc75Y8LLbyTB1h5UDi96UNjLdPR1FgD5r), 295 transactions (orders and cancels); two rounds closed at take profit, round 1 opened in [5KYGtEpj…](https://solscan.io/tx/5KYGtEpj8qe2YbbbJ74sgFpuMVHD6hgsoy9eaA8gca445NK3qqXDvquPD1MYQLwYLXwvYfYpqbKhvY9MaLyxDT4e) | [Run](https://sol.4lpha.tech/marketplace/runs/ag_dfaf7932-8236-482b-b3e1-a6ac66ecebea) |
| Arbitrage | ETH | 2026-12-07 | [49cSAJ9o…](https://solscan.io/tx/49cSAJ9oa664ypwdLgw7j4ZW1kkQjPhN7ZoCKYCxtdeXSQoW4FmNuj9toQJ7AwPRgxenVbxfvrUgPHQcDVeK9rCg) | [F4HXgMDw…](https://solscan.io/account/F4HXgMDwahasA4AcNjSWdXAbvwddkzB6Bb8DmbpYNPP2), hedge opened by the agent (market order with a position stop): [3taDKWPX…](https://solscan.io/tx/3taDKWPXAYHniUqh9ndUPf3oFMkYhrV47Xsb2wcg5QuqHLkfjbkaH1BBVm79dgJvkext8LV1gyH1uyFh6BSQbCmb) | [Run](https://sol.4lpha.tech/marketplace/runs/ag_0270b806-d6b5-4e09-9b0e-a7b533bb5969) |
| Smart Switch | SOL | 2026-12-08 | [3W5hf4a2…](https://solscan.io/tx/3W5hf4a256if2jw5c1qjxW7bYuxiaJz7gdhN6xV1imnT36ZeYHXSqHnhqyWyVtfhCdiCassiKTJjGcLfrJKQikrF) | [AGzJTgnW…](https://solscan.io/account/AGzJTgnWnG4j4hT5vocW95ozawHwXrSydwBx3Hu3YDCv), switched from USDC into Arbitrage, hedge opened by the agent (market order with a position stop): [62nEgejq…](https://solscan.io/tx/62nEgejqN1k5Qxr8kviFJ2ZPZyypkxshuHT1gYXEvYMUNUZgPtTrYQBxhKDQjoxJJ6fHGyxkzJRr2ZXv84wPRZ7F) | [Run](https://sol.4lpha.tech/marketplace/runs/ag_f805f911-b97d-473a-b475-785624d1c302) |

The [marketplace](https://sol.4lpha.tech) lists every running agent with its PnL, open orders and activity, each with a Solscan link. The phone's Agents tab shows the same running agents.

**Manual trading.** Owner-signed orders routed through 4lpha's Phoenix builder:

- [pPcKx8Bi…](https://solscan.io/tx/pPcKx8BifMhegYPfpXCx6iwDH78aaEze62iGMpf6nELpFLoqTGdhNDFNboMgP8yahCz65eJYfddeaSj6Zv6BwXY) and [Xeqh1X2a…](https://solscan.io/tx/Xeqh1X2a6vhDQeETbCvr7CMVPPRCGn4zWnNtLzbVHJtC2hoUfJdSYt3nxqKj8f4ZGXfN8HUDK26gm9HXv6x46PL) (market orders, 2026-12-07)
- [4JJ7zw6b…](https://solscan.io/tx/4JJ7zw6bmvXV8pTWty7G8YbfJxBpYMTunegGMxivT8w3SqbPRnzXtPkHvfET51LWeBQvgE2UR42wfyD93JPgdQfe) and [5hMFG9hU…](https://solscan.io/tx/5hMFG9hUd1T3oZ2mf7tCnTybYKZ5B3Uo6ihrw6CQwPCYBmSoBtm54r1BSkhBkYKkj3UFT9T1NMRdiKQoJkhcHPgd) (market orders, 2026-12-06)
- The first check of every order type, on 2026-12-03, sent while the account was delegated to an agent key: limit buy [CHVU6RSE…](https://solscan.io/tx/CHVU6RSEtnJLkCWrZUvWpiuMd5HUw2iyGkQfYva45hqibH3ikF61DqYS24XsSM6VPFdP4mW19WkcGgExZBHLQEg), market sell with an attached reduce-only stop [3s8odWro…](https://solscan.io/tx/3s8odWro3mCbTKffrYLqcEbeHZcXmK9qVG1PnPDcggtoK85UQoBakjxrzQ4Xk7au8n1vXsPSeo4DmmZ3iJbVFVYg), reduce-only close [36zQFCCH…](https://solscan.io/tx/36zQFCCHX4cvknWBmjBvqN9zXob1XQ5b6r4oDPWuDQZrUz2RQkv5avVGzTa9wNCSHdskGC2qMFxPaj8Kq9vzfKpt), cancel the resting order [BKX6gB7Q…](https://solscan.io/tx/BKX6gB7QwotRdbS3hkJpARLJ5kk5uvbB1NTgxpAq1x5tr9LhjSKDMhvYPCdnmZfQVHuConBzXEnd1i3NWkuTYyD), cancel the stop [44puPZ2v…](https://solscan.io/tx/44puPZ2vCHPWECo6CcHgb3QGHBjXScBdhKhAGFR2ucTSL4sDhtYyA9uoBjNgYxQJwYVW86RVwyv2mEiDP8nwnuiX)

**Custody building blocks.**

| Check | Transaction |
|---|---|
| Activate a new Phoenix trader, paid by 4lpha's fee payer | [3f6Dg2km…](https://solscan.io/tx/3f6Dg2kmyRquqyF7CMM8BsmxymLvdXH5fZkFBr4GR8dwbTA9ao1rSEoVpQWCDt8jW7Vrekp1yRTzutAC49HhjNRU) |
| Deposit and delegation in one owner signature | [2fg6TfqG…](https://solscan.io/tx/2fg6TfqGBYpTtXm4mcWeG7pcvVWzJCo73zGGtH1v3CvZa2dQTmPsEX2XrsUBBKbEPqNbWyGvjpRUMxWhVTQoENi2) |
| Order and on-chain stop signed by the agent key, owner not signing | [4zASBWXe…](https://solscan.io/tx/4zASBWXeQoeeautLVHEXJ1rX7WRFAAv6hWPicYkqK8NzBuEbabgZ3HZAL8xMMHnjpb1qm4hB7hsjZUJX1XkL4CGN) |
| Withdraw and revoke in one owner transaction | [5AsG8fMP…](https://solscan.io/tx/5AsG8fMPvtKum4V5xmNm3ZmBZWxJkxjJqQNc2Yier8PDTcVmMmd2LJNDTRn8jTZQzzUce2R82wCWzWSx77jbpGSG) |

## Built during the hackathon

Everything in this repository was built from 1 December 2026. 4lpha SOL started on 2026-12-03 with its server and web app, which were also entered in the Solana Foundation hackathon "Perps and Prediction Markets" (closed 2026-12-09). The Seeker app is new work for Long Tail: it was started on 2026-12-09 and reached `main` on 2026-12-10. That covers the native app, Mobile Wallet Adapter sign-in and owner signing (orders, deposits, agent starts, swaps and withdrawals from the phone), the CoinGecko spot line and basis on the phone, Demo Mode on the phone and the dApp Store release. It reuses the 4lpha SOL server and the 4lpha design system.

## How the agents work

1. **Sign in.** Sign-in is a message signature (Sign In With Solana). It moves nothing.
2. **Set up a Phoenix account if you do not have one.** You sign a setup message. 4lpha's fee payer pays for the account's activation.
3. **Pick a strategy, a market and a USDC amount.** The server checks every setting against its rules before you can continue. A review screen then shows the plan, the agent's permissions and the fees.
4. **Sign the start transaction in your wallet.** It gives your agent key permission to trade your Phoenix account (the web app also deposits the USDC in the same transaction). The agent then runs around the clock. Arbitrage also asks you to sign its collateral swaps.
5. **Stop when you want.** The agent cancels its orders and closes its position. Then you sign the withdrawal, which sends the USDC back to your wallet and returns the trading permission in the same transaction.

**Revoke is always available.** It returns the trading permission to your wallet at once. It is an emergency brake, not a normal exit: it does not cancel orders or close positions, so you close them yourself on Phoenix.

**If 4lpha disappears**, open [phoenix.trade](https://phoenix.trade) with the same wallet. You are the account owner and have full control there.

There is one agent per user, and it trades in your main Phoenix account. A new agent cannot start while that account holds positions or orders. Do not trade by hand in it while an agent runs.

## Strategies and tools

Agents trade the SOL, BTC, ETH and HYPE perps.

| Name in the app | What it does |
|---|---|
| **Grid** | You set the range, the number of grids, the leverage and stops outside the range. The agent keeps post-only limit orders resting, refills them on fills and keeps an on-chain stop. Pause cancels the resting orders and keeps the position and its stop. Its backtest is shown as a distribution of outcomes (win rate, median, worst 10 %), not a single return. |
| **Futures DCA** | One market and one side (long or short), up to 3x. A base order, then safety orders on the losing side. The take profit is measured from the average entry, and the stop loss covers the whole position. A take profit starts the next round. A stop loss ends the agent. |
| **Arbitrage** (funding carry) | Delta-neutral funding carry inside your account. Most of the USDC becomes spot collateral (long), and the agent shorts the same size on the perp to collect funding, with no leverage. You pick one of three safety levels for the USDC buffer, locked while the agent runs. **You sign every collateral swap.** To stop, you sign the swap back, then the withdrawal. Funding history is shown as history, never as an expected return. |
| **Smart Switch** | Switches inside the same account between Grid and Arbitrage. A trend indicator (ADX on 4-hour candles) decides: Grid while the market moves in a range, Arbitrage in a trend when funding is high enough, USDC otherwise. Each move into Arbitrage needs your swap signature. In backtests it did worse than Arbitrage alone. |
| **Manual trading** | Every listed Phoenix perp, with chart, order book and funding. Your wallet signs each order, routed through 4lpha's Phoenix builder. Locked while an agent is active. |
| **Sigma copilot** | Market reads, strategy help and chat orders. The model only maps words to fields; code parses every number from your own text and refuses one you did not write. |
| **Demo Mode** | Every feature on 1,000 virtual USDC at live Phoenix prices, with no wallet. Nothing is signed or sent. Also on the web at [sol.4lpha.tech/demo](https://sol.4lpha.tech/demo). |

## Custody and safety

**Owner and agent key.** Your wallet is the Phoenix trader account's authority. Only the owner can deposit, withdraw and change the delegation. The agent key is a Privy server wallet, one per user. Phoenix's `DelegateTrader` sets it as the account's `position_authority`. It can trade your main account (place and cancel orders and on-chain stops). It cannot withdraw.

**The agent key cannot move value out.** We built each attack as a transaction signed by the agent key and simulated it against a funded, delegated mainnet account. Phoenix rejected every withdraw variant, every transfer to another trader, escrow sends, re-delegation and changes to account settings. These checks were simulations, not live attempts. Some risks remain:

- Trading losses.
- Builder fees on orders the agent key routes through a builder. Phoenix's builder program currently caps them on-chain at 10 bps per order.
- On Arbitrage accounts, the start transaction turns on Phoenix's collateral swap preference. With it on, the agent key could also swap collateral, possibly at a bad price. 4lpha's agents never sign a swap: you sign each one.

**A policy on every agent key.** Each agent wallet sits under a Privy policy that allows only the programs a real agent transaction contains. In live signing tests it refused plain SOL and USDC transfers, arbitrary messages and orders wrapped through a builder. A separate key quorum owns the policy, so the server that signs cannot rewrite it.

**The HTTP server holds no signing key.** The plane's HTTP API refuses to start if an agent signing secret is in its environment. Only the hosted agent workers sign.

**Code builds every number in a transaction.** Amounts, prices, sizes and addresses come from code, never from the language model.

**Checked before you sign.** Before the wallet opens, the phone (or the browser) and the server each check the transaction against what you reviewed. If a transaction does not match, nothing is signed or sent.

**Caps and fail-closed defaults**, enforced in code: every strategy and deploy behind a flag that is off unless set, a global kill switch, minimum and maximum amounts per agent (10 to 20 USDC from the phone), leverage caps, mandatory stops where the strategy needs them, and an agent that holds instead of acting when the account does not match what it expects.

## Architecture

```mermaid
flowchart TB
    subgraph phone["Seeker or any Android phone"]
        mapp["4LPHA app<br/>checks every transaction before and after signing"]
        mwallet["Wallet over Mobile Wallet Adapter<br/>owner of the Phoenix account"]
    end

    subgraph browser["Browser"]
        app["4lpha web app"]
        wallet["Solflare or Phantom"]
    end

    subgraph servers["4lpha servers"]
        web["web: Next.js server routes<br/>market routes and CoinGecko proxy<br/>check every owner transaction<br/>Sigma copilot"]
        plane["plane: HTTP API, Hono<br/>validates settings, builds owner transactions<br/>holds no signing key"]
        db[("Postgres<br/>agents, operations, activity")]
        workers["agent supervisor<br/>one worker per agent"]
    end

    subgraph signing["Agent signing"]
        privy["Privy server wallet<br/>one agent key per user<br/>program allowlist policy"]
        feepayer["4lpha fee payer<br/>pays the agent's gas"]
    end

    subgraph solana["Solana mainnet"]
        rpc["Helius RPC"]
        phoenix["Phoenix perps<br/>the user's own trader account"]
    end

    data["Phoenix public API, CoinGecko API, LLM"]

    mapp <-->|"sign in, orders, agent start, swaps, withdraw"| mwallet
    mapp -->|"HTTPS, no API key in the APK"| web
    app <--> wallet
    app -->|"same-origin /api only"| web
    web --> plane
    plane --> db
    workers --> db
    workers -->|"sign request"| privy
    workers -->|"co-sign"| feepayer
    web -->|"owner-signed transactions"| rpc
    plane -->|"owner-signed transactions"| rpc
    workers -->|"agent transactions: trade only, never withdraw"| rpc
    rpc --> phoenix
    web -.-> data
    plane -.-> data
```

- **Phone:** Expo and React Native from Solana Mobile's `expo-kit-wallet` template, `@wallet-ui/react-native-kit` and `@solana/kit`. The screens are compiled from the 4lpha design prototype (`mobile/src/proto/generated/`, never edited by hand); live data, wallet and owner flows are in `mobile/src/live/`.
- **Plane:** Node.js and TypeScript (strict ESM), Hono, Postgres, `@ellipsis-labs/rise` 0.12.1 (Phoenix's Rise SDK), `@solana/kit` 8, Privy server wallets (`@privy-io/node`), Helius RPC.
- **Web:** Next.js 16 and React 19, Wallet Standard with `@solana/kit`. It serves the browser app and the public routes the phone uses.
- **Market data:** mark price, candles, funding and order books from the Phoenix public API; spot from CoinGecko.

### Repository layout

```
mobile/                   Seeker app (Expo, React Native): screens, wallet, owner signing
web/                      Next.js app: screens, Sigma copilot, server routes (market data,
                          CoinGecko proxy, transaction checks)
src/                      plane
  http/                   HTTP API (Hono)
  venue/phoenix/          the only module that talks to Phoenix
  signer/privy/           the only module that signs for agents
  chain/deploy/           start, withdraw, revoke and swap transactions
  strategies/             neutral-carry, grid, futures-dca, regime
  executor/ workers/      sending, reconciliation, strategy workers
  store/                  Postgres
test/                     plane tests (node:test, offline fixtures)
packages/phoenix-manual/  Phoenix builders and checks for owner-signed orders, deposits,
                          owner actions and swaps (used by plane and web)
scripts/                  hosted agent workers and their supervisor (dry unless --live)
data/                     stored price history behind the Grid and Futures DCA distributions
```

## Build and run

> **Phoenix has no devnet.** Anything live runs on Solana mainnet with real funds. Use tiny amounts.

### The Android app

Requirements: Node 22.12 or newer, JDK 17, the Android SDK (platform tools 33 or newer) and an emulator or a phone. Check your setup with `npx solana-mobile@latest doctor`.

```sh
cd mobile
npm install
cp .env.example .env.local   # optional: EXPO_PUBLIC_API_BASE, defaults to https://sol.4lpha.tech
npx expo run:android         # development build on an emulator or a connected phone
```

Release APK (`android/` is generated by Expo prebuild and is not committed):

```sh
cd mobile
npx expo prebuild --platform android
cd android
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a,x86_64
```

The app needs no keys of its own: it talks to `https://sol.4lpha.tech` unless `EXPO_PUBLIC_API_BASE` points at your own server. More in [`mobile/README.md`](mobile/README.md).

### The server

Prerequisites: Node.js 22.18 or newer with npm (the web app alone needs 22.12 or newer), PostgreSQL, a Solana mainnet RPC endpoint, and for hosted agents a Privy app with an agent policy and two key quorums plus a fee-payer keypair funded with a little SOL.

```sh
npm ci --ignore-scripts              # plane, at the repository root
cd web && npm ci --ignore-scripts    # web app
```

Copy [`.env.example`](.env.example) to `.env` at the repository root and fill in what you need; never commit it. The plane's HTTP server (`npm start`) reads only `.env.http`: put the plane core, agent wallet creation, Phoenix session and flag names there, never `PRIVY_AUTHORIZATION_KEY` or `FEE_PAYER_SECRET` (the HTTP server refuses to start if either is set). The web app reads only its own names from `.env`. On a host such as Railway, set the same names as service variables.

| Purpose | Variables |
|---|---|
| Plane core | `PORT`, `DATABASE_URL`, `SOLANA_RPC_URL`, `PHOENIX_API_URL`, `SESSION_SECRET`, `SIWS_DOMAIN`, `FLIGHT_BUILDER_AUTHORITY`, `KILL_SWITCH` |
| Agent wallet creation (HTTP plane) | `PRIVY_APP_ID`, `PRIVY_APP_SECRET`, `PRIVY_POLICY_ID`, `PRIVY_OWNER_QUORUM_ID`, `PRIVY_SIGNER_QUORUM_ID`, `FEE_PAYER_ADDRESS` |
| Agent signing (workers only) | the Privy names above, plus `PRIVY_AUTHORIZATION_KEY`, `FEE_PAYER_SECRET` |
| Owner's Phoenix session (Arbitrage, Smart Switch) | `PHOENIX_SESSION_KEY`, `PHOENIX_SESSION_KEY_PREVIOUS` |
| Feature flags (off unless set to `1`) | `STRATEGY_GRID_ENABLED`, `STRATEGY_FUTURES_DCA_ENABLED`, `STRATEGY_NEUTRAL_CARRY_ENABLED`, `STRATEGY_REGIME_ENABLED`, `OWNER_ACTIONS_ENABLED` (deploy), `MANUAL_TRADING_ENABLED`, `MANUAL_SOLFLARE_ASSERTIONS`, `OWNER_SOLFLARE_ASSERTIONS` |
| Account activation budget (optional) | `ONBOARDING_SPONSOR_CONFIG` |
| Web app | `PLANE_URL`, `WEB_SOLANA_RPC_URL`, `COINGECKO_API` or `COINGECKO_DEMO_API`, `LLM_API_KEY`, `LLM_MODEL`, `LLM_BASE_URL`, `NEXT_PUBLIC_SOLANA_CLUSTER`, `SITE_URL` |

The web app runs without any key: Phoenix data needs none. Without a CoinGecko key the spot line is hidden. Without an LLM key the copilot says it is not configured.

```sh
npm start                                   # plane HTTP API (reads .env.http), at the repository root
cd web && npm run build && npm start        # web app (production build)
npm run agents:host                         # agent supervisor, dry: workers read only and send nothing
```

For development, `cd web && npm run dev` serves the web app with hot reload. The supervisor signs and sends only when started with `npm run agents:host -- --live --max-usdc=20` with the agent signing variables in its environment; live mode is always typed by the operator.

### Tests

```sh
npm test && npm run typecheck                              # plane: node:test, offline
cd web && npm test && npm run typecheck && npm run lint    # web: vitest, tsc, oxlint
cd mobile && npx tsc --noEmit && node --test scripts/check-agent-records.mts scripts/check-run-view.mts scripts/check-format.mts
```

Plane tests that need Postgres are skipped when no database is available.

## Safety

4lpha never holds your funds and never asks for your seed phrase or private key. Perpetual futures are risky: leverage can lose your whole margin, and funding can turn against you. Nothing in the app is financial advice. Phoenix's terms do not allow residents or citizens of the United States, Canada or the United Kingdom to use Phoenix.

## Credits

- [CoinGecko](https://www.coingecko.com): on-chain pool candles and coin prices, credited wherever they appear in the app.
- [Solana Mobile](https://solanamobile.com): the `expo-kit-wallet` template, Mobile Wallet Adapter and the Solana dApp Store.
- [Phoenix](https://phoenix.trade): the perpetual futures venue, its public API and the [Rise SDK](https://github.com/Ellipsis-Labs/rise-public).
- [Phantom](https://phantom.com), [Solflare](https://solflare.com) and Seed Vault Wallet: the owner's wallet.
- [Privy](https://privy.io): server wallets and signing policies for agent keys.
- [Helius](https://www.helius.dev): Solana RPC.
- [Jupiter](https://jup.ag): liquidity for the collateral swaps Phoenix builds.

## License

The Seeker app in [`mobile/`](mobile) is Apache 2.0 ([LICENSE](mobile/LICENSE)). The rest of the repository: to be decided.
