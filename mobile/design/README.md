# Mobile UI source: the Claude Design prototype

The app's screens are compiled from the operator's Claude Design canvas "4lpha SOL mobile app" (artifact `28db928d-9630-42a6-afe9-7387af976224`, version `1796806538-31ac`, pulled 2026-12-09). The operator asked for a 1:1 port: no new copy, labels or explanations. Only the chart, wallet connect and sign confirmation may differ from the prototype.

## Files

- `claude-design/*.dc.html`, `canvas.json`: the canvas files as published. `Main.dc.html` is the whole prototype; the other boards open it at a given state (`start`). `QuickGuide.dc.html` is the strategy guide animation that Main imports.
- `claude-design/app.css`: the canvas stylesheet (uploaded asset `daeaca06…`).
- `claude-design/SHA256SUMS`: hashes of the files above and of `assets/proto/*`. Each was checked against the artifact's own sha256 when pulled.
- `../assets/proto/`: token, wallet and venue logos, the pet sprites and two strategy icons, named by what they show.

## Pipeline

`npm run design:compile` runs `scripts/compile-design.mjs`, which writes `src/proto/generated/`:

| File | What it is |
|---|---|
| `MainView.tsx`, `QuickGuideView.tsx` | the template as React Native elements (`E`, `X`, `R`, `Ic`, `Img`, `SvgE`, `Pet`, `Launch` from `src/proto/runtime/E.tsx`) |
| `MainLogic.ts`, `QuickGuideLogic.ts` | the prototype's logic class, run as a React class component |
| `stylesheet.ts` | the CSS rules, matched at run time by `src/proto/runtime/sheet.ts` |
| `icons.ts`, `assets.ts` | stroke icons from the CSS masks, and the image assets |
| `ADAPTATIONS.md` | every change made on top of the design, with its reason |

Never edit `src/proto/generated/` by hand. Change the design (then pull it again and recompile), the compiler, or the runtime.

## State of the data

**Live:** market data. `src/live/market.ts` polls the web app's public routes (`/api/market/tickers`, `markets`, `spot`, `candles`, `orderbook`, `funding` on `https://sol.4lpha.tech`, or `EXPO_PUBLIC_API_BASE`; the routes hold the Phoenix and CoinGecko access, the APK holds no key). It covers the Markets list, the market detail page (header, 24h high and low, performance, the three charts drawn by `src/live/charts.tsx`, basis stats, funding history), the Trade header, order book, buy and sell ratio and funding countdown, and the mark the ticket and the agent setup read. The price chart is a candle chart with volume (operator request). Trade and the Markets list offer the top 20 Phoenix markets (SOL, BTC, ETH, HYPE first, then by volume from `/api/market/markets`, every 10 s; the web offers 50), with Phoenix's logos; Basis charts and funding history exist only for the four agent markets; CG spot for the other markets comes from `/api/market/cg-prices` (CoinGecko's price per symbol, matched to Phoenix's price on the server; branch `web/coingecko-trade-prices`, live once deployed, `--` until then). On the Agents tab, each card's Running is the plane's public count for that strategy and market (`/api/agent/plane/marketplace/running`, every 15 s); All shows only positive setups, at most 10, the best of each agent first. The Running tab shows the plane's public running agents as the web's run cards (`/api/agent/plane/agents/:id`), and a tap opens the agent dashboard read only (no Revoke, Pause or Stop; Copy strategy fills the deploy page's Manual tab). The cards' backtest figures are the web marketplace's own catalog (`web/fixtures/marketplace-ranked.json`, bundled by sol.4lpha.tech; there is no endpoint for it): the prototype's `SETUPS` snapshot is checked against it at compile time and takes its 30-day window statistics from it, and Grid cards show Win rate, Median 30d, Worst 10% and a histogram of the windows instead of a single return. The compiler patches the prototype's logic to read it (`liveLogic` in `scripts/compile-design.mjs`; each patch fails the compile if its anchor moves). A missing value shows `--`, never a fixture; the design's loading, stale and error states follow the data.

**Live: Sigma chat.** The Chat tab and the mini chat send each message to the web app's copilot (POST /api/copilot/turn on EXPO_PUBLIC_API_BASE, default https://sol.4lpha.tech) and stream its server-sent events (`src/live/sigma.ts`, patched in by `scripts/patches/sigma.mjs`). A seed phrase, private key or API key is removed on the phone before anything is sent (`src/live/scrub.ts`, a port of the web's check). Drafts use the server's numbers; Review order only pre-fills the ticket and nothing is sent from chat. Replies the design has no card for show as text in the server's words. A guest session gets 3 turns and an IP 20 a day in production; New chat starts a new session.

**Live: wallet sign-in.** "Sign in with ..." opens the phone's wallet through Mobile Wallet Adapter (`src/live/wallet.tsx`, `@wallet-ui/react-native-kit` on mainnet) and signs a Sign In With Solana message (domain sol.4lpha.tech; it moves nothing). The address shows on Assets and Account; the wallet's authorization is cached, so a restart keeps the user signed in; Disconnect wallet signs out. The nonce is made on the phone and no server checks the signature yet, and the account of a signed-in wallet is not read yet (its totals show `--`, the design's sample account and activity are hidden). On the emulator, Fake Wallet answers (it makes a new key each run); wallets report "Verification failed" until sol.4lpha.tech publishes Digital Asset Links for the app. No transaction is signed by the wallet in this build: an action that needs the wallet (order, hire, funds, close, TP/SL) switches a real wallet to Demo Mode and continues there.

**Still fixtures:** everything about an account (positions, orders, balances, PnL, the Assets tab, agents and their dashboards), the deploy page's "Market now" (regime, ADX, mode) and its AI read text, alerts. The Trade ticket's Size, Liq. price and Fees are the prototype's own formulas applied to the live mark; the real figures come from the plane's order validation (ruling 11). With live prices, the fixture positions (entries near 140 for SOL and 98,100 for BTC) now show absurd PnL. **Do not record the app for the demo or submission until each screen on the video reads live data from the plane or the demo plane**: fabricated results disqualify a Long Tail entry, and "Honest numbers" is a hard rule. The wallet sheets are visual only; Mobile Wallet Adapter connect and sign-in come next, and any transaction signing goes through the full-chain process.

## Opening the app

Double-click `Start 4lpha Mobile.cmd` in the repo root (runs `mobile/scripts/start-mobile.ps1`): it starts the `seeker-test` emulator and Metro in their own windows (or reuses them), forwards port 8081 and opens the installed development build. On an emulator without the app it builds and installs it first. Close the emulator and Metro windows to stop.

## Checking a state

Development builds open a given prototype state from a deep link:

```
adb shell am start -a android.intent.action.VIEW -d "mobile://?start=trade"
```

States: guest, welcome, signin, markets, loading, stale, error, demo, mini, miniMax, detail, detailBasis, detailFunding, alerts, alertCreate, heads, trade, tradeLimit, leverage, confirm, walletWait, walletOk, walletNo, walletTimeout, locked, insufficient, orders, close, posTpsl, agents, deployAi, deployPicked, deployManual, deployGrid, deployArb, picker, perm, dashboard, dashboardRounds, dashboardArb, dashboardDemo, stop, chat, chatSetupMode, chatDraft, chatPick, chatAsk, chatAgent, chatAlert, assets, assetsPositions, assetsAgents, empty, account.
