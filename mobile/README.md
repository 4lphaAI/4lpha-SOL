# 4LPHA for Seeker

A native Android app for trading perpetual futures on [Phoenix](https://phoenix.trade), the Solana perps exchange, from your own wallet. It shows live Phoenix markets next to CoinGecko spot prices. You can trade with your wallet through Mobile Wallet Adapter, try everything in Demo Mode with virtual USDC, browse 4lpha's trading agents and ask Sigma, the 4lpha copilot. Your wallet owns your Phoenix account the whole time: 4lpha never holds funds and never asks for a seed phrase.

- **APK:** [download `4lpha_app.apk`](https://github.com/4lphaAI/4lpha-SOL/releases/download/v1.0.3/4lpha_app.apk) from the [v1.0.3 release](https://github.com/4lphaAI/4lpha-SOL/releases/tag/v1.0.3) (version 1.0.3, arm64-v8a and x86_64, so it runs on Seeker, other Android phones and the x86_64 emulator; Android 7 or newer)
- **Demo video:** https://x.com/4lpha_agent/status/2132437386135306707
- **Website:** https://sol.4lpha.tech (the web app the phone talks to)

<table>
  <tr>
    <td><img src="store/screenshots/1-markets.png" width="200" alt="Markets: Phoenix marks with CoinGecko spot and basis"></td>
    <td><img src="store/screenshots/2-market-chart.png" width="200" alt="SOL-PERP candles with the CoinGecko spot line"></td>
    <td><img src="store/screenshots/3-trade.png" width="200" alt="Order ticket, signed in the wallet"></td>
    <td><img src="store/screenshots/6-demo-mode.png" width="200" alt="Demo Mode with virtual USDC"></td>
  </tr>
  <tr>
    <td>Markets</td><td>Chart with spot line</td><td>Order ticket</td><td>Demo Mode</td>
  </tr>
</table>

## What the app does

- **Markets.** The 20 most traded Phoenix perpetuals with live mark price, 24-hour change, funding and its next settlement, order book and candles. For SOL, BTC, ETH and HYPE the app adds the CoinGecko spot price, a spot line on the chart and the basis (Phoenix mark against spot, in basis points).
- **Trade from your wallet.** Sign in with your Solana wallet, set up your Phoenix account, deposit USDC, then place market or limit orders and close positions. 4lpha's server builds every Phoenix transaction from the ticket. The phone checks it, and your wallet signs it through Mobile Wallet Adapter. Nothing is sent without your signature. <!-- operator: add "and withdraw" once the first live withdrawal from the phone has passed -->
- **Demo Mode.** A demo account with 1,000 virtual USDC on live Phoenix prices: orders, limit orders, closes, cancels and agents, with a banner on every screen. No wallet and no funds needed.
- **Agents.** Arbitrage (funding carry), Grid, Smart Switch and Futures DCA, each with backtest results labelled as history, plus a read-only view of agents other people are running. Hire one with 10 to 20 USDC from your own Phoenix account: the wallet signs the start transaction that lets a per-user agent key trade but never withdraw (an Arbitrage agent also asks the wallet to sign its swaps between USDC and spot), and Stop and withdraw returns the USDC and the permission to the wallet.
- **Sigma.** Ask about a market or a strategy, or type an order in plain words ("long $100 SOL at 5x, stop at 55"). The AI only maps words to fields. 4lpha's server computes size, entry, liquidation, fees and the loss at the stop. "Review order" fills in the ticket, and nothing is placed from the chat.
- **Share cards.** A PnL card for a position or an agent (cards made in Demo Mode say so in the picture).

## For judges: trying the APK

1. Install the APK on a Seeker, an Android phone or an x86_64 emulator.
2. **Without a wallet:** on the Trade tab, tap Long and choose "Try demo". Or open Assets, tap the wallet chip and switch on Demo mode. You can place an order, close it, and start, stop and withdraw an agent with virtual USDC.
3. **Wallet flow:** tap Connect wallet. Mobile Wallet Adapter opens your wallet: [Fake Wallet](https://github.com/solana-mobile/mock-mwa-wallet) on an emulator, or Seed Vault Wallet, Solflare or Phantom on a phone. Approve the connection and the Sign In With Solana message, which moves no funds. The app then reads your Phoenix account. The first trading action asks the wallet once more, to sign 4lpha's server sign-in message (also no funds). A new wallet has no Phoenix account yet, so Assets shows "No Phoenix account yet" with a setup button. Demo Mode stays one tap away under the wallet chip (Account, Demo mode).
4. Phoenix runs on Solana mainnet only (it has no devnet), so a real order needs a wallet holding USDC on mainnet. The demo video shows a real order signed through Mobile Wallet Adapter.

## How Solana Mobile is used

- **Official template.** Scaffolded with `npx solana-mobile@latest create` from the `expo-kit-wallet` template (Expo 58, React Native 0.88, `@wallet-ui/react-native-kit`, `@solana/kit`). It runs as a native development or release build, never in Expo Go.
- **Connect and Sign In With Solana.** `walletSignIn()` in [`src/live/wallet.tsx`](src/live/wallet.tsx) connects the wallet and signs a SIWS message (domain `sol.4lpha.tech`, a nonce made on the phone, 10-minute expiry) in one wallet prompt, through `MobileWalletProvider` on `solana:mainnet`.
- **Server session.** For trading, the app signs the 4lpha server's sign-in message with `signMessages` inside `transact()`, and the server verifies the signature before it opens a session for that wallet's own account.
- **Signing transactions the server built.** Orders, closes, account setup and deposits are built by 4lpha's server as Phoenix transactions. The app decodes each one, checks it against the reviewed ticket, and asks the wallet for `signTransactions` (sign only, never sign-and-send) inside `transact()`. It then checks the exact bytes the wallet returned: only the owner's signature, and wallet-added safety checks only when the review screen showed them and the server's second check accepts them. Only then does it submit. Code: [`src/live/wallet.tsx`](src/live/wallet.tsx), [`src/live/owner.ts`](src/live/owner.ts), [`src/live/owner/`](src/live/owner), [`src/live/funding.tsx`](src/live/funding.tsx).
- **Phone-first details.** Android Back steps back through sheets and screens, and a second press within 2 seconds leaves the app. The app also handles wallet cancels ("The wallet was closed before it signed. Nothing was sent.") and waits for the app to return to the foreground before any network call after the wallet answers.

## How CoinGecko API is used

- **Spot price next to every Phoenix mark** for SOL, BTC, ETH and HYPE. For each market, the server reads one liquid Solana pool of the collateral token (for example Orca SOL/USDC) from CoinGecko's on-chain API: `GET /onchain/networks/solana/pools/{pool}/ohlcv/{timeframe}`.
- **Spot line on the candle chart**, joined to the Phoenix candles by bar time. A missing or stale spot bar stays a gap and is never filled in.
- **Basis:** the Phoenix mark against CoinGecko spot in basis points, on Markets and on each market's Basis tab.
- **Attribution:** "Data by CoinGecko" with the CoinGecko logo wherever spot data appears. Account, Data sources says "Mark, candles, funding, orders: Phoenix. Spot price: CoinGecko."
- **The key stays on the server.** The APK holds no API key. The phone calls only 4lpha's server (`EXPO_PUBLIC_API_BASE`, default `https://sol.4lpha.tech`), route `/api/market/spot/{symbol}`, which calls CoinGecko's Pro API with the key from the server's environment and caches the result. Phone code: [`src/live/market.ts`](src/live/market.ts), [`src/live/charts.tsx`](src/live/charts.tsx). Server code (from the 4lpha SOL web app): the CoinGecko client [`coingecko.ts`](../web/lib/market/coingecko.ts) with its pool list and candle normalization, the key and endpoint choice in [`coingecko-api.ts`](../web/lib/market/coingecko-api.ts), and the route [`spot/[symbol]/route.ts`](../web/app/api/market/spot/%5Bsymbol%5D/route.ts).

## How Solana is used

- Trading happens on Phoenix perpetuals on Solana mainnet, in the user's own Phoenix trader account, which the wallet owns.
- Every real action from the phone is a Solana transaction or message signed by the user's wallet through Mobile Wallet Adapter.
- 4lpha's agents, hired from the phone or the web, trade through Phoenix's on-chain delegation (`DelegateTrader`): a per-user agent key can trade the account but cannot withdraw, the owner's withdrawal also returns the permission, and the owner can revoke it at any time.

## Build from source

Requirements: Node 22.12 or newer, JDK 17, the Android SDK (platform tools 33 or newer) and an emulator or a phone. Check your setup with `npx solana-mobile@latest doctor`.

```bash
npm install
cp .env.example .env.local   # optional: EXPO_PUBLIC_API_BASE, defaults to https://sol.4lpha.tech
npx expo run:android         # development build on an emulator or a connected phone
```

Release APK (`android/` is generated by Expo prebuild and is not committed):

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a,x86_64
```

The screens are compiled from the 4lpha Claude Design prototype by `npm run design:compile` (see [`design/README.md`](design/README.md)). Files in `src/proto/generated/` are generated and never edited by hand. Live data, wallet and owner flows live in `src/live/`.

## Built during the hackathon

4lpha SOL started on 2026-12-03 (its server and web app). This app is new: its first commit is from 2026-12-09, and everything in this repository was built from 1 Dec. It reuses the 4lpha SOL server (the web app's public market routes and the trading plane) and the 4lpha design system.

## Safety

4lpha never holds your funds and never asks for your seed phrase or private key. Perpetual futures are risky: leverage can lose your whole margin, and funding can turn against you. Nothing in the app is financial advice. Phoenix's terms do not allow residents or citizens of the United States, Canada or the United Kingdom to use Phoenix.

## License

Apache 2.0, see [LICENSE](LICENSE).
