# 4lpha SOL

Hosted perpetual futures agents on [Phoenix](https://phoenix.trade), where your Solflare wallet stays the owner of the account. You deposit USDC into your own Phoenix trader account and sign a start transaction. That transaction gives a per-user agent key permission to trade the account. The agent can trade, but it cannot withdraw. Only your wallet can take funds out, and the withdrawal also takes the permission back.

Built for the Solana Foundation hackathon "Perps and Prediction Markets".

## How it works

1. **Connect Solflare and sign in.** Sign-in is a message signature (Sign In With Solana). It moves nothing.
2. **Set up a Phoenix account if you do not have one.** You sign a setup message. 4lpha's fee payer pays for the account's activation.
3. **Pick a strategy, a market and a USDC amount.** The app checks every setting against the server's rules before you can continue. A review popup then shows the plan, the agent's permissions and the fees.
4. **Sign the start transaction in Solflare.** In one transaction it deposits your USDC into your Phoenix account and delegates trading to your agent key. The agent then runs around the clock. Arbitrage also asks you to sign its collateral swaps (see below).
5. **Stop when you want.** The agent cancels its orders and closes its position. Then you sign the withdrawal, which sends the USDC back to your wallet and returns the trading permission in the same transaction.

**Revoke is always available.** It returns the trading permission to your wallet at once. It is an emergency brake, not a normal exit: it does not cancel orders or close positions, so you close them yourself on Phoenix.

**If 4lpha disappears**, open [phoenix.trade](https://phoenix.trade) with the same wallet. You are the account owner and have full control there.

There is one agent per user, and it trades in your main Phoenix account. A new agent cannot start while that account holds positions or orders. Do not trade by hand in it while an agent runs.

## Custody and safety

**Owner and agent key.** Your Solflare wallet is the Phoenix trader account's authority. Only the owner can deposit, withdraw and change the delegation. The agent key is a Privy server wallet, one per user. Phoenix's `DelegateTrader` sets it as the account's `position_authority`. It can trade your main account (place and cancel orders and on-chain stops). It cannot withdraw.

**The agent key cannot move value out.** We built each attack as a transaction signed by the agent key and simulated it against a funded, delegated mainnet account. Phoenix rejected every withdraw variant, every transfer to another trader, escrow sends, re-delegation and changes to account settings. These checks were simulations, not live attempts. Some risks remain:

- Trading losses.
- Builder fees on orders the agent key routes through a builder. Phoenix's builder program currently caps them on-chain at 10 bps per order.
- On Arbitrage accounts, the start transaction turns on Phoenix's collateral swap preference. With it on, the agent key could also swap collateral, possibly at a bad price. 4lpha's agents never sign a swap: you sign each one.

**A policy on every agent key.** Each agent wallet sits under a Privy policy that allows the programs a real agent transaction contains. In live signing tests it refused plain SOL and USDC transfers, arbitrary messages and orders wrapped through a builder. A separate key quorum owns the policy, so the server that signs cannot rewrite it.

**The HTTP server holds no signing key.** The plane's HTTP API refuses to start if an agent signing secret is in its environment. Only the hosted agent workers sign.

**4lpha pays the agent's gas.** A 4lpha fee-payer key co-signs agent transactions, so agent keys hold nothing and you never fund gas for the agent. Your wallet still needs a small amount of SOL for the transactions you sign yourself: start, swaps, withdrawal.

**Code builds every number in a transaction.** Amounts, prices, sizes and addresses come from code, never from the language model. The copilot only maps your words to fields, and code parses each number from your own text. A number you did not write is refused.

**Checked before you sign.** Before Solflare opens, the browser and the web server each check the transaction independently against what you reviewed. They also simulate the balance changes. If a transaction does not match, nothing is signed or sent.

**Caps and fail-closed defaults.** These are enforced in code:

- Every strategy is behind a flag that is off unless set. Deploy has its own flag, also off by default.
- A global kill switch.
- Minimum and maximum amounts per agent, plus a server-wide ceiling.
- Leverage caps.
- Mandatory stops where the strategy needs them.
- An agent holds instead of acting when the account does not match what it expects, for example when positions it did not open appear.

**Verified on Solana mainnet at small size.** We ran these checks on mainnet with burner wallets:

- The start transaction (deposit and delegation) fits in one owner signature.
- An agent-signed order and on-chain stop.
- Collateral swaps inside the account for SOL, ETH and HYPE.
- Owner-signed manual orders through 4lpha's builder while the account is delegated.
- Withdraw and revoke in one owner transaction.

## Strategies and tools

Agents trade the SOL, BTC, ETH and HYPE perps.

| Name in the app | What it does | Status |
|---|---|---|
| **Grid** | You set the range, the number of grids, the leverage and stops outside the range. The agent keeps post-only limit orders resting, refills them on fills and keeps an on-chain stop. Pause cancels the resting orders and keeps the position and its stop. | Tested live on mainnet from the app: deploy, fills and refills, Stop. |
| **Futures DCA** | One market and one side (long or short), up to 3x. A base order, then safety orders on the losing side. The take profit is measured from the average entry, and the stop loss covers the whole position. A take profit starts the next round. A stop loss ends the agent. | Run live on mainnet at small size. |
| **Arbitrage** (Neutral Carry) | Delta-neutral funding carry inside your account. Most of the USDC becomes spot collateral (long), and the agent shorts the same size on the perp to collect funding, with no leverage. You pick one of three safety levels for the USDC buffer, locked while the agent runs. **You sign every collateral swap.** At start you sign Phoenix's login message (it moves nothing), then the start transaction, then the swap. The agent opens the short after the swap lands. To stop, you sign the swap back, then the withdrawal. If funding turns against the position, the agent keeps the hedge and asks you to stop. | Built and hosted. Early live runs at small size. |
| **Smart Switch** (Regime Switch) | Switches inside the same account between Grid and Arbitrage. A trend indicator (ADX on 4-hour candles) decides: Grid while the market moves in a range, Arbitrage in a trend when funding is high enough, USDC otherwise. You sign Phoenix's login message at hire, and each move into Arbitrage needs your swap signature. The wallet prompt opens only while the app is open; until you sign, the agent waits in USDC. In backtests it did worse than Arbitrage alone, and the app says so. | Built. Not yet run live. |
| **Manual trading** | The Trade screen lists active Phoenix perps, with a chart and order book. Your wallet signs each order, routed through 4lpha's Phoenix builder. It covers deposits, take profit and stop loss, positions and open orders. Locked while an agent is active. | Owner-signed orders proven on mainnet. |
| **Sigma copilot** | Chat in a full page or a side panel, Analyze cards on the Trade screen, and Ask AI on most strategy screens. It helps pick a strategy and settings, which code then validates. On the Trade screen you can type an order, for example "long $100 BTC with 10% stop loss". The card shows how your words were read and the numbers code computed, and "Review order" fills the manual ticket for you to review and sign in Solflare. Outside the Trade screen, chat orders go to a paper account with practice funds. | Built. Requires an LLM endpoint. |

## Architecture

```
Solflare (owner) --- Wallet Standard --- Browser
                                           |  same-origin /api/* only
                                           v
                     web/  Next.js server routes
                       - market data: Phoenix public API, CoinGecko
                       - Sigma copilot (LLM picks options, code builds numbers)
                       - transaction check and simulation before signing
                       - proxy to the plane
                                           |
                                           v
                     plane HTTP API  (src/, Hono, Postgres; no signing keys)
                       - validates settings, builds owner transactions,
                         relays owner-signed bytes, stores agents and activity
                                           |
                                           v
                     agent workers  (one per agent, run by a supervisor)
                       - sign with the agent's Privy server wallet
                         and 4lpha's fee payer
                                           |
                                           v
                     Phoenix perps on Solana mainnet  (Rise SDK, Helius RPC)
```

- **Plane:** Node.js and TypeScript (strict ESM), Hono, Postgres, `@ellipsis-labs/rise` 0.12.1 (Phoenix's Rise SDK), `@solana/kit` 8, Privy server wallets (`@privy-io/node`), Helius RPC.
- **Web:** Next.js 16 and React 19. The wallet connects through Wallet Standard (`@wallet-standard/react`) with `@solana/kit`. The browser reaches the plane only through a same-origin proxy route.
- **Market data:** mark price, candles, funding and order books come from the Phoenix public API, with no key needed. CoinGecko on-chain pool candles provide the spot context line.

### Repository layout

```
src/                      plane
  http/                   HTTP API (Hono)
  venue/phoenix/          the only module that talks to Phoenix
  signer/privy/           the only module that signs for agents
  chain/deploy/           start, withdraw, revoke and swap transactions
  strategies/             neutral-carry, grid, futures-dca, regime
  executor/ workers/      sending, reconciliation, strategy workers
  store/                  Postgres
test/                     plane tests (node:test, offline fixtures)
web/                      Next.js app: screens, Sigma copilot, server routes
packages/phoenix-manual/  Phoenix builders and checks for owner-signed orders,
                          deposits, owner actions and swaps (used by plane and web)
scripts/                  hosted agent workers and their supervisor (dry unless --live)
data/                     stored price history behind the Grid and Futures DCA distributions
```

## Running locally

> **Phoenix has no devnet.** Anything live runs on Solana mainnet with real funds. Use tiny amounts.

### Prerequisites

- Node.js 22.18 or newer, with npm. The plane runs TypeScript directly. The web app alone needs 22.12 or newer.
- PostgreSQL (the plane creates its tables on start).
- A Solana mainnet RPC endpoint, and the Solflare browser extension.
- For hosted agents: a Privy app with an agent policy and two key quorums, and a fee-payer keypair funded with a little SOL.

### Install

```sh
npm ci --ignore-scripts              # plane, at the repository root
cd web && npm ci --ignore-scripts    # web app
```

### Configure

Copy `.env.example` to `.env` at the repository root and fill in what you need. Never commit either file below.

- **`.env.http`:** the plane's HTTP server (`npm start`) reads only this file. Put the plane core, agent wallet creation, Phoenix session and flag names there. Never put `PRIVY_AUTHORIZATION_KEY` or `FEE_PAYER_SECRET` in it: the HTTP server refuses to start if either is set.
- **`.env`:** the web app reads only its own names from it. The agent supervisor takes its variables from the process environment.
- On a host such as Railway, set the same names as service variables instead of files.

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

### Run

```sh
npm start                                   # plane HTTP API (reads .env.http), at the repository root
cd web && npm run build && npm start        # web app (production build)
npm run agents:host                         # agent supervisor, dry: workers read only and send nothing
```

For development, `cd web && npm run dev` serves the web app with hot reload.

The supervisor signs and sends only when started with `npm run agents:host -- --live --max-usdc=20`, with the agent signing variables in its environment. Live mode is always typed by the operator. Closing the supervisor detaches the workers: their orders and on-chain stops stay, and the next start resumes.

### Tests

```sh
npm test && npm run typecheck                              # plane: node:test, offline
cd web && npm test && npm run typecheck && npm run lint    # web: vitest, tsc, oxlint
```

Plane tests that need Postgres are skipped when no database is available.

## Honest numbers

- Backtest figures are shown as history, labelled with their period. They are never presented as an expected return.
- Before you hire a Grid agent, the review shows the outcome distribution of that exact setting: how often it made money, the median, the worst 10 % and the worst case.
- The current funding rate is labelled "now" and is never shown as a return.
- The copilot follows the same rules. It makes no predictions and no profit claims.

## Risks and disclaimer

This is hackathon software, not financial advice. Perpetual futures use leverage and can lose money quickly, including through liquidation. Strategies can lose money in every market condition, and a backtest says nothing certain about the future. Stops and take-profits on Phoenix trigger on the mark price; how fast they execute is not guaranteed. Use only amounts you can afford to lose.

Phoenix's terms of service exclude residents and citizens of the United States, Canada and the United Kingdom. That is between the user and Phoenix. The app has no geographic gate.

## Credits

- [Phoenix](https://phoenix.trade): the perpetual futures venue, its public API and the [Rise SDK](https://github.com/Ellipsis-Labs/rise-public).
- [Solflare](https://solflare.com): the owner's wallet.
- [Privy](https://privy.io): server wallets and signing policies for agent keys.
- [Helius](https://www.helius.dev): Solana RPC (hackathon perk).
- [Jupiter](https://jup.ag): liquidity for the collateral swaps Phoenix builds.
- [CoinGecko](https://www.coingecko.com): on-chain spot price data, credited wherever it appears in the app.

## License

License: to be decided.
