# 4lpha SOL - HTTP contract (draft v0.1, 2026-12-03)

The one seam between the **plane** (Node backend, `src/`, owned by the operator's agent) and the **web app** (`web/`, including the copilot server route, owned by the colleague's agent). The web app reaches the plane only through these endpoints.

Rules:
- The plane owns this file and the behaviour behind it. A change (new field, new endpoint, renamed value) is written here first, then logged in `.agents/HANDOFF.md` with the date, so the other side sees it.
- Until an endpoint exists, the web app builds against fixtures in `web/fixtures/` that match the examples below exactly (one JSON file per example is fine).
- "v0" means shapes may still change before 2026-12-05. After that, additive changes only unless both sides agree.
- Items marked **(proposed)** depend on an open decision in `CLAUDE.md`; build them as written until the operator rules.

## Transport

- The browser never calls the plane directly. The web app exposes a same-origin proxy route (`web/app/api/plane/[...path]/route.ts`) that forwards to `PLANE_URL` and passes the session cookie through. So the session cookie is first-party (HTTP-only, `Secure`, `SameSite=Lax`) and the plane needs no CORS.
- The copilot server route calls the plane server to server with the same base URL.

## Conventions

- Every response is `{ "data": ..., "error"?: { "code": string, "message": string }, "meta"?: {...} }`. Errors are sanitized: no stack, no key, no RPC URL. `message` is a plain sentence a user can read.
- Money in USDC is a **string of integer micro-USDC** (6 decimals); field names end in `Micro` (`"25000000"` is 25 USDC). Never floats for money.
- Token quantities that are not USDC (perp sizes, spot collateral, caps) are **decimal strings in whole tokens** (`"0.5"` SOL, `"1"` cbBTC). The plane converts to and from base units and lots; the web app never does.
- Prices are decimal strings. Rates are decimal-fraction strings with the period in the name: `fundingRate1h` (per hour), `fundingApr` and every `byYear` value (annualised, `"0.109"` is 10.9 %). Basis points end in `Bps`.
- Times are ISO 8601 UTC strings. Addresses and signatures are base58 strings.
- Every series carries `source` (`"phoenix"`, `"hyperliquid"`, `"backtest"`). A missing value is `null` with a reason in `meta.missing[field]`, never `0`.
- Strategy ids: `neutral-carry`, `grid`, `regime`. Markets in v0: `SOL`, `BTC`, `ETH`, `HYPE`.
- **Agents and accounts (ruling 7, `CLAUDE.md`):** one active agent per owner, running Neutral Carry, Grid or Regime Switch in the owner's main Phoenix account, `account: { portfolioIndex: 0, subaccountIndex: 0 }`. Paths and objects keep `agentId` (and `account`) so several agents per owner can come back once Phoenix supports other portfolios. One market per agent **(proposed)**.

### Enums

- `state`: `preparing` (deploy prepared, not confirmed), `running`, `paused`, `held` (stopped acting, see `heldReason`), `stopping` (closing to USDC), `stopped`, `error`.
- `heldReason`: `funding_exit` (funding rule says stay out; normal), `cap_reached`, `reconcile_pending` (a send's outcome is unknown; the agent waits for the chain), `delegate_missing` (position authority is no longer the agent key), `foreign_positions` (the agent's portfolio holds positions or orders the agent did not open, for example placed by hand on phoenix.trade; it leaves them alone and pauses), `kill_switch`, `venue_unavailable`.
- `marginHealth`: `ok`, `watch` (rebalance soon), `act` (rebalancing now; if that cannot restore margin, the agent exits to USDC; top-up is not in v0).
- Activity `kind`: `deployed`, `opened`, `rebalanced`, `funding_paid`, `exited`, `grid_fill`, `regime_switch`, `paused`, `resumed`, `stopped`, `withdrawn`, `revoked`, `held`, `error`.
- `error.code`: `validation_failed`, `not_found`, `unauthorized`, `cap_reached`, `strategy_disabled`, `agent_exists` (the owner already has an active agent; stop it first), `main_account_not_empty` (the main account holds positions or orders the agent would not own), `expired`, `venue_unavailable`, `rate_limited`, `internal`.
- Operation `status` (deploy, withdraw, revoke): `awaiting_signatures`, `submitted`, `partially_landed` (one of two transactions landed), `confirmed`, `failed`, `expired`.
- Operation `kind`: `deploy`, `withdraw`, `revoke`.

## Public reads (no session)

### `GET /v1/health`

```json
{ "data": { "ok": true, "version": "0.1.0", "network": "mainnet-beta" } }
```

### `GET /v1/markets`

```json
{ "data": [ {
  "symbol": "SOL", "markPrice": "71.06", "fundingRate1h": "0.0000125", "fundingApr": "0.109",
  "dayVolumeUsd": "2070000", "openInterestUsd": "6400000", "maxLeverage": 25,
  "collateral": { "accepted": true, "symbol": "SOL", "marginDiscountBps": 2000, "perTraderCap": "1000", "globalRoom": "42127" },
  "asOf": "2026-12-03T08:00:00Z"
} ] }
```

### `GET /v1/markets/:symbol/funding?source=phoenix|hyperliquid&interval=1h|1d&from=`

```json
{ "data": { "symbol": "SOL", "source": "phoenix", "interval": "1d", "points": [ { "t": "2026-12-01T00:00:00Z", "rate": "0.0000118" } ] } }
```

`rate` is always an hourly rate (a decimal fraction per hour); for `interval=1d` it is the average hourly rate over that day.

### `GET /v1/strategies`

Product facts generated from plane constants. `enabled` is the only switch the UI reads: a disabled strategy is not shown anywhere.

```json
{ "data": [ {
  "id": "neutral-carry", "name": "Neutral Carry", "enabled": true,
  "tagline": "Holds spot and an equal short on Phoenix, and collects funding while staying neutral.",
  "markets": ["SOL", "BTC", "ETH", "HYPE"], "defaultMarket": "SOL",
  "minAmountMicro": "50000000", "maxAmountMicro": "2000000000",
  "presets": [
    { "id": "conservative", "label": "Conservative", "params": { "bufferBps": 3000 }, "bufferCoversRise": "0.43" },
    { "id": "standard", "label": "Standard", "params": { "bufferBps": 2000 }, "bufferCoversRise": "0.25" },
    { "id": "efficient", "label": "Efficient", "params": { "bufferBps": 1200 }, "bufferCoversRise": "0.14" }
  ],
  "presetsByMarket": { "HYPE": ["conservative-hype", "standard-hype"] },
  "defaultPreset": "standard",
  "fees": { "venueTakerBps": 3.5, "venueMakerBps": 0.5, "builderBps": null },
  "rules": ["Enters when the 7-day average funding is above 5 % a year.", "..."],
  "risks": ["Funding can fall or turn negative.", "..."],
  "permissions": [
    { "kind": "allow", "text": "Trade one perpetual market you choose on Phoenix from your account." },
    { "kind": "deny", "text": "Withdraw funds from your Phoenix account. Only your wallet can." }
  ]
} ] }
```

Notes: the three safety levels are ruling 8 in `CLAUDE.md`; `bufferCoversRise` is the price rise the buffer absorbs before a rebalance is needed, computed by the plane as b / (1 - b); `presetsByMarket` narrows the levels for a market (HYPE, proposed: 35 % and 25 %); the chosen level is locked while the agent runs. `builderBps` is `null` until open decision 6 is ruled. Values above are examples; the plane's constants are the truth. `permissions` here is the generic version for the detail page; the exact sentences for a user's market and amount come from `drafts/validate` and `deploy/prepare`.

### `GET /v1/strategies/:id/backtest`

Neutral Carry (from the research "10. Carry backtest" engine, rules mode):

```json
{ "data": { "strategyId": "neutral-carry", "source": "backtest", "markets": [ {
  "symbol": "SOL", "fundingSource": "hyperliquid", "from": "2023-05-12", "to": "2026-12-02",
  "byYear": { "2023": "0.096", "2024": "0.276", "2025": "0.034", "2026": "0.013" },
  "apr": "0.113", "maxDrawdown": "0.019", "timeInMarket": "0.62",
  "equity": [ { "t": "2023-05-12", "v": "10000" } ],
  "phoenix": { "from": "2025-11-20", "apr": "0.013" }
} ] } }
```

Grid (a distribution per offered range preset; must come from a run with the product's stop rule, see `CLAUDE.md`):

```json
{ "data": { "strategyId": "grid", "source": "backtest", "presets": [ {
  "id": "mid", "label": "45 days, about 25 % each side", "symbol": "SOL", "stopRule": "2 steps outside the range",
  "windows": 160, "winRate": "0.51", "median": "0.004", "worst10": "-0.18", "worst": "-0.41"
} ] } }
```

### `GET /v1/owners/:owner/agents`

The owner's agents, newest first: at most one active, plus stopped ones from the last 30 days for history. `{ "data": [ <agent object as below> ] }`. An empty list when there are none.

### `GET /v1/agents/:agentId`

One agent. `404` with `error.code: "not_found"` if unknown.

```json
{ "data": {
  "agentId": "ag_01J...", "owner": "7xKX...gAsU", "account": { "portfolioIndex": 0, "subaccountIndex": 0 }, "agentKey": "4dfE...9pQ2", "state": "running", "heldReason": null,
  "strategyId": "neutral-carry", "market": "SOL", "preset": "standard", "params": { "bufferBps": 1500 },
  "startedAt": "2026-12-05T03:00:00Z",
  "depositedMicro": "100000000", "equityMicro": "100420000", "fundingEarnedMicro": "520000", "feesPaidMicro": "100000",
  "bufferMicro": "15000000", "marginHealth": "ok",
  "positions": [ { "symbol": "SOL", "side": "short", "size": "1.19", "entryPrice": "71.40", "markPrice": "71.06", "unrealizedPnlMicro": "404600" } ],
  "collateral": [ { "symbol": "SOL", "amount": "1.19" } ],
  "asOf": "2026-12-05T09:00:00Z"
} }
```

### `GET /v1/agents/:agentId/activity?cursor=`

```json
{ "data": { "items": [ { "t": "2026-12-05T03:01:10Z", "kind": "opened", "text": "Opened a 1.19 SOL short to stay neutral.", "signature": "5Qm...x9" } ], "nextCursor": null } }
```

### `GET /v1/wallets/:owner/balances`

The plane reads the owner's wallet through its RPC (the web app has no RPC key).

```json
{ "data": { "owner": "7xKX...gAsU", "usdcMicro": "250000000", "solLamports": "45000000", "minSolLamportsToStart": "20000000", "asOf": "2026-12-05T02:59:00Z" } }
```

`minSolLamportsToStart` covers the start transaction's fee and the trader account's rent (value set after gate G2).

## Copilot support (no session, no side effects)

### `POST /v1/drafts/validate`

The same validator the deploy path uses. Never signs, stores or reserves anything. `amountMicro` comes from the user (an option built by code, or a number the user typed and code parsed), never from the model.

```json
// request
{ "strategyId": "neutral-carry", "market": "SOL", "preset": "standard", "params": {}, "amountMicro": "100000000" }
// response
{ "data": { "ok": true, "errors": [], "normalized": { "strategyId": "neutral-carry", "market": "SOL", "preset": "standard", "params": { "bufferBps": 2000 }, "amountMicro": "100000000" },
  "summary": ["Swaps about 80 USDC into SOL inside your Phoenix account.", "Shorts the same amount of SOL.", "Keeps 20 USDC as a buffer."],
  "permissions": [
    { "kind": "allow", "text": "Trade the SOL perpetual on Phoenix from your account." },
    { "kind": "allow", "text": "Swap between USDC and SOL inside your Phoenix account. 4lpha sets a slippage limit on every swap; the chain does not enforce it." },
    { "kind": "allow", "text": "Keep at least 20 USDC of your deposit as a safety buffer." },
    { "kind": "deny", "text": "Withdraw funds from your Phoenix account. Only your wallet can." },
    { "kind": "info", "text": "You can revoke this at any time, on-chain, from your wallet." }
  ],
  "minimums": { "amountMicro": "50000000" }, "warnings": [] } }
// failure
{ "data": { "ok": false, "errors": [ { "field": "amountMicro", "rule": "min", "message": "The minimum is 50 USDC.", "nearestValid": "50000000" } ] } }
```

The copilot uses only the public reads and this endpoint. It never calls an owner action.

## Owner session

| Method and path | Purpose |
|---|---|
| `POST /v1/auth/nonce` with `{ wallet }` | Returns `{ message, expiresAt }`: a Sign In With Solana style message (domain, nonce, expiry). Signing it is a message signature, not a transaction, and moves nothing. |
| `POST /v1/auth/verify` with `{ wallet, message, signature }` | Verifies the signature; sets the session cookie. Returns `{ owner }`. |
| `POST /v1/auth/logout` | Clears it. |

## Owner actions (session required; the owner signs anything that moves money)

### `POST /v1/deploy/prepare`

Request: the `normalized` object from validate (validated again here). The plane creates the agent in the owner's main account with the owner's agent key (created on first deploy). Refused with `agent_exists` while another agent is active, or `main_account_not_empty` while the main account holds positions or orders. Response (the same shape for every prepare: deploy, withdraw, revoke):

```json
{ "data": { "operationId": "op_01J...", "kind": "deploy", "agentId": "ag_01J...", "account": { "portfolioIndex": 0, "subaccountIndex": 0 }, "agentKey": "4dfE...9pQ2",
  "permissions": [ { "kind": "allow", "text": "Trade the SOL perpetual on Phoenix from your main Phoenix account." } ],
  "transactions": [ { "id": "start-1", "base64": "AQAB...", "summary": ["Deposits 100 USDC into your main Phoenix account (registering it first if you are new to Phoenix).", "Lets 4lpha's agent key 4dfE...9pQ2 trade and swap collateral in that account. It cannot withdraw.", "Do not trade by hand in this account while the agent runs."] } ],
  "expected": { "depositMicro": "100000000", "positionAuthority": "4dfE...9pQ2", "programs": ["<Phoenix program id>", "<Ember proxy program id>", "ComputeBudget111111111111111111111111111111", "<Token>", "<Associated Token>", "11111111111111111111111111111111"] },
  "expiresAt": "2026-12-05T03:05:00Z" } }
```

`expected` is what the web app must check in each transaction before asking the wallet to sign (`COPILOT-UI.md`, "Before every signature"). Phoenix deposits go through its Ember proxy (USDC to Phoenix collateral, then `deposit_funds`), so the real program and account list is recorded at gate G2 and `expected.programs` is filled from that record.

`expected` fields by `kind`: `deploy` has `depositMicro` and `positionAuthority` (the agent key); `withdraw` has `withdrawMicro` and, when it also revokes, `positionAuthority` (the owner's wallet); `revoke` has `positionAuthority` (the owner's wallet). All have `programs`.

### `POST /v1/deploy/confirm` with `{ operationId, signatures: [{ id, signature }] }`

The web app sends the signed transactions through the wallet, then posts the signatures. The plane verifies on-chain (deposit landed, position authority equals `agentKey`) and starts the agent. Returns the agent status.

### `GET /v1/operations/:id`

`{ kind, status, transactions: [{ id, signature, landed: boolean, error? }], updatedAt }` for any deploy, withdraw or revoke. The web app calls this before ever offering to resend; it never resends a transaction whose status is unknown. On `partially_landed` the UI says "One of two transactions went through." and offers only what the plane's status allows (sign the remaining one before `expiresAt`, or stop).

### Running agent

All are per agent; the session's owner must own the agent.

| Method and path | Purpose |
|---|---|
| `POST /v1/agents/:agentId/pause` and `/resume` | Pause keeps positions and their on-chain stops; resume continues. |
| `POST /v1/agents/:agentId/stop` | The agent closes positions, swaps collateral back to USDC and cancels orders in its portfolio; `state` goes `stopping` then `stopped`. |
| `POST /v1/agents/:agentId/withdraw/prepare` with `{ amountMicro?, revoke?: true }` | The prepare shape above, `kind: "withdraw"`. By default (ruled 2026-12-03) the withdrawal transaction also returns the position authority to the owner (`revoke: true`), so stopping and withdrawing leaves no live delegation. |
| `POST /v1/agents/:agentId/withdraw/confirm` with `{ operationId, signatures }` | The plane verifies and records it. |
| `POST /v1/agents/:agentId/revoke/prepare` | The prepare shape, `kind: "revoke"`: a `DelegateTrader` on that agent's portfolio back to the owner's wallet. Works in any state. If positions are open, `summary` says they stay open with their on-chain stops but the agent stops managing them. |
| `POST /v1/agents/:agentId/revoke/confirm` with `{ operationId, signatures }` | The plane verifies and marks the agent `stopped`. |

## Open in v0.1

- `regime` parameters (Regime Switch is in v1; its parameters come with its spec, after Neutral Carry and Grid).
- Whether start fits in one transaction or needs two (gate G2); `transactions` is an array for that reason, and `partially_landed` covers the gap.
- Top-up (deposit more) while running: not in v0; under `marginHealth: "act"` the agent rebalances or exits to USDC.
- Paying with SOL at deposit (a user-signed Jupiter swap to USDC before the deposit) is a stretch, not in v0.