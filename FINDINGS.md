# FINDINGS - gate results and proven facts

Newest first. Section 1 records what a gate proved; it wins over any prose in the other docs. Every live (money-moving) gate needs the operator's go for that run.

## 1. Gate results

### G1 - Rise SDK on Node: PASSED (2026-12-03)

- **Question:** does `@ellipsis-labs/rise` 0.12.1, which declares `engines: { bun: ">=1.4.4" }`, run on Node?
- **Run:** `npm run gate:g1` (`scripts/gates/g1-rise-node.mjs`), read-only: no wallet, no signature, nothing sent. Node 24.22.1 on Windows, public mainnet RPC. Installed with `npm install --ignore-scripts` (54 packages, 0 vulnerabilities reported by npm).
- **Result:** every G1 step passed: `api.exchange().getExchange()`, `api.markets().getMarkets()` (115 markets, SOL, BTC, ETH and HYPE present), `api.collateral().getAssets()` (USDC, SOL, cbBTC, wETH, wHYPE), `api.candles().getCandlesV2("SOL", 1h)` (23 bars), `exchange.ready()`, and an in-memory `buildDelegateTrader` on portfolio 0 (Phoenix program `EtrnLzgbS7nMMy5fbD42kXiUzGg8XQzJ972Xtk1cjWih`, 6 accounts, 1 signer: the owner).
- **Verdict:** the plane runs on Node (22 or newer); no Bun needed. (The local Bun is 1.4.0, below the SDK's declared 1.4.4, so it was not a usable fallback anyway.)

### G8 preview - portfolios and sub-accounts (from the G1 run and the SDK changelog, 2026-12-03)

- **Portfolio index other than 0 is not supported by the SDK yet.** `buildRegisterTrader({ traderPdaIndex: 1 })` throws "Non-zero traderPdaIndex is not yet supported." The guard is in the SDK's own code (`src/ixs/operations.ts:1072` of 0.12.1). Ruling 7 (one portfolio per agent) cannot be built on the SDK as it is.
- **Isolated sub-accounts under portfolio 0 are supported.** `buildRegisterTrader({ marginType: Isolated, traderPdaIndex: 0, traderSubaccountIndex: 1, disableCollateralSweep: true })` and `buildDelegateTrader` on that sub-account both build (7 and 6 accounts). An isolated sub-account holds one position (`max_positions = 1`) with its own collateral and position authority.
- **Collateral swaps run only in sub-account 0.** SDK changelog (0.11.1 consumer notes): "Swap requests accept only `traderSubaccountIndex: 0` and `transactionVersion: 0`. Other values are rejected before any request is sent." Neutral Carry swaps to enter, rebalance and exit, so today it can only run in the owner's main cross account (portfolio 0, sub-account 0).
- **Not yet checked live:** that a delegate can trade an isolated sub-account, how collateral reaches it (owner transfer at start), and whether the collateral-sweep preference holds. These stay in G8.
