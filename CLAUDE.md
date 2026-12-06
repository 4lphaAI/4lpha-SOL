# 4lpha SOL - agent guide

4lpha SOL is the Solana edition of 4lpha: hosted agents that trade **perpetual futures on Phoenix** for a user, around the clock, while the user's own Solflare wallet stays the owner of the account. The user deposits USDC and approves one start transaction; the agent does the rest; only the user can withdraw. It is built for the Solana Foundation hackathon "Perps and Prediction Markets" and lives in its own repository, as 4lpha Base and 4lpha NEAR do.

**Status (2026-12-03; this line goes stale, `.agents/HANDOFF.md` is the current state).** Research done, decisions below. No product code yet. Docs, the design system and the API contract draft are in place. Day-1 gates (section "Build process") are next.

## Roles

Two people build this, each with their own agent. This file is the shared brief and is in force for both.

| Role | Owns | Reads next |
|---|---|---|
| **Operator's agent** (plane) | `src/`, `test/`, `scripts/`: Phoenix adapter, Privy signer, strategies, risk and caps, store, workers, the HTTP API in `docs/API.md` | `docs/API.md`, then the research sections named under "Read first" |
| **Colleague's agent** (copilot + frontend) | `web/` (Next.js app, including the copilot server route `web/app/api/copilot/`) and `web/fixtures/` | **`COPILOT-UI.md`** (role brief), `docs/API.md`, `design-system/readme.md`; for chat order commands, ruling 11 and `docs/specs/manual-trade.md` (branch `plane/manual-trade`) |

Shared, change only with a `.agents/HANDOFF.md` entry: `docs/API.md` (plane owns it; the web side requests changes there). Read-only unless the operator says otherwise: `design-system/`, `docs/internal/`, this file. Do not edit the other role's directories; ask through HANDOFF.

## Read first, in this order

1. This file, then your role brief (`COPILOT-UI.md` for the copilot and frontend role).
2. `.agents/HANDOFF.md`, top entries. Append one before you stop (format at the top of that file).
3. `docs/API.md`: the contract between plane and web.
**Precedence:** where `docs/internal/` and this file disagree, this file wins; the research records history. Superseded there, do not re-raise: getting Phoenix's written consent for automated access, setting the swap opt-out for every account, the 6-day plan in `solana-stack.md`, the cross-venue Neutral with a Jupiter vault (research section 8), and the ~11 % funding snapshots used as headline figures (research 8.1 and the 9.1 tables are snapshots, not expected returns).

4. Research, as needed (internal, never publish): `docs/internal/research/4LPHA-SOL-RESEARCH.md`. The sections that hold the decisions: "3. Solana stack", "4.1 What perps change", "9. Neutral inside Phoenix only", "10. Deposit and let the agent do the rest", "10. Carry backtest", "11. Grid and Regime Switch backtest", "12. CEX-style grid check" (two sections are numbered 9 and two 10; cite by title). `docs/internal/research/solana-stack.md` has the venue and wallet comparisons and the builder-fee checklist (its section 3). `docs/internal/research/COPILOT-RESEARCH-BASE.md` is the copilot design from 4lpha Base.

## Writing style rule

Never use the em dash character (U+2014) in any content: docs, UI copy, comments, README, submission text, posts. Use a comma, colon, period, parentheses or a plain hyphen. Repo docs, code and UI copy are in English. Replies to a person are in that person's language (to the operator: plain Vietnamese).

## Hard rules (breaking one is a stop-work event)

- **Never move real money casually.** Phoenix has no devnet, so every live test is mainnet. Anything that deposits, withdraws, places or cancels an order, swaps, delegates, registers a builder or signs a transaction with a funded key runs only on an explicit per-run "go" from the operator, at tiny size, never from a test, a loop or "to check something". Scripts default to a dry run; live mode needs an explicit flag the operator types. The operator runs every live command.
- **Never start a money-moving worker in the background.** Hand the command to the operator.
- **Secrets never leave their place.** Never print, log, persist, commit or paste: the Privy app secret and authorization keys, any agent key, the builder authority key, the fee-payer key, the LLM API key, RPC keys. Files `.env`, `.env.*` (except `.env.example`) and `*.local*` are secrets: scripts read them at run time, an agent never opens them. `.env.example` holds names only; it is the one committed and may be read.
- **The agent never holds user funds and never asks for the user's key.** No seed phrase, no private key, no "export your wallet" anywhere in product or copilot. If a user pastes one, it is not read, not stored, not sent to the LLM, and the UI advises moving funds to a new wallet.
- **Code builds every number that reaches a transaction.** The LLM never produces an amount, an address, a price or a transaction. It picks options; code validates them with the plane's validator. When the user types an order in chat ("long $100 BTC with 10% stop loss"), the LLM only maps the words to fields; code parses each number from the user's own text, the plane computes size, prices and limits, and the owner signs (ruling 11). In live full access (ruling 12) the user's Sigma key signs instead, after one owner-signed delegation, inside code caps.
- **Never retry a send under a new identity without reconciling first.** A timeout is not a failure; check the chain before sending again.
- **Do not weaken a fail-closed default** (feature flags off by default, caps, the funding exit, the stop on a failed reconcile). Changing one is a spec question for the operator.
- **Stop and ask on a product decision** (what the user sees or signs, a default, a name, a flow step, a cap, dropping part of the ask), in one or two sentences with a recommendation. Keep building what does not depend on the answer.
- **Honest numbers.** Never present the current funding rate as an expected return. Yield shown to users is labelled history: the long Hyperliquid-funding backtest by year (including 2026's low figures), next to Phoenix's own shorter history, plus the current rate labelled "now". Grid shows an outcome distribution (win rate, median, worst 10 %), never a single backtest return. This binds the UI and the copilot's prompt.
- **Competition actions are the human's.** Never submit, post, make the repository public, push or force-push without the operator's explicit confirmation for that action.
- **Git hygiene.** Commit only when asked. Stage by explicit path, never `git add -A`. Never `git rm`, `git mv`, `git stash` or `git checkout --` on files you did not create. Each person works on their own branch (`plane/...`, `web/...`).

## Operator rulings (2026-12-03)

1. **Venue: Phoenix perps only.** No second venue, no Jupiter spot vault, no cross-venue legs. (Jupiter is still used indirectly: Phoenix routes its collateral swaps through Jupiter.)
2. **Custody: the user's Solflare wallet owns the Phoenix trader account.** The agent is a per-user key in a **Privy server wallet**, set as the account's `position_authority` with Phoenix's `DelegateTrader`. It can trade and swap collateral; it cannot withdraw. Details in "Custody and authority".
3. **Account asset: USDC only.** Deposits, buffers, PnL and accounting are in USDC. (Paying with SOL through a user-signed swap at deposit was raised with this ruling and is a stretch to confirm, not in v0.)
4. **Strategies: Neutral Carry, Grid, Regime Switch.** Funding Carry and Neutral are merged into **Neutral Carry**: long spot collateral inside the user's Phoenix account, short the same size on the perp, earn funding while delta-neutral. Markets: SOL, BTC, ETH, HYPE (all four are Phoenix collateral). **Grid stays in v1** as a user-configured tool shown with its outcome distribution (ruled 2026-12-03, after the backtests). **Regime Switch stays in v1** (ruled 2026-12-03), with the backtested design, labelled honestly: over 2023 to 2026 it stayed below Neutral Carry alone.
5. **"Deposit and let the agent do the rest."** The user connects Solflare, signs in (a message, moves nothing), picks an amount and a preset, approves one transaction at start (two if gate G2 says so), and signs the withdrawal at the end. Everything in between is the agent's.
Research finding (2026-12-03, a reading of the terms, not an operator ruling): **Phoenix's terms do not block an agent.** Terms section 6 covers trading through the API; section 7.5(c) is an anti-scraping clause. Confirming with Phoenix is courteous, not a gate.

## Open decisions (the operator's; do not settle them in code)

1. ~~Role of Grid and Regime Switch~~. Settled 2026-12-03: both stay in v1 (ruling 4). **Build order: Neutral Carry, then Grid, then Regime Switch** (it reuses the other two engines in the same account).
2. **Neutral Carry's design-system category and headline metric** (the system has no carry category; `cat-yield` with "Realized APR" is the proposal).
3. **Regime Switch in the UI:** a strategy card, or an "Auto" preset.
4. **Copilot LLM provider and model** (Base's Bankr gateway does not exist on Solana).
5. **Paying with SOL at deposit** (stretch).
6. **Builder fee rate** for Flight (Solflare appears to charge about 5 bps; a starting point, not a decision).

Decisions 7 to 11, ruled on 2026-12-03 and 2026-12-05 (sub-points still marked "(proposed)" here and in `docs/API.md` and `COPILOT-UI.md` are built as written until the operator rules on them):

7. **One agent per user, in the owner's main Phoenix account** (ruled 2026-12-03; replaces the earlier "one portfolio per agent" ruling and its fallback after gate G1 found that Rise SDK 0.12.1 refuses portfolio indexes other than 0 and runs collateral swaps only in sub-account 0, `FINDINGS.md`).
   - The agent runs in portfolio 0, sub-account 0 (the owner's main cross account). The user picks one strategy: Neutral Carry, Grid or Regime Switch. To change strategy, stop and deploy again (Regime Switch changes between Grid and Neutral Carry by itself).
   - Deploy is refused while the main account holds positions or orders (Solflare's in-wallet perps use the same account); the user must not trade by hand there while the agent runs (if foreign positions appear, the agent leaves them alone and holds, `foreign_positions`).
   - One agent key per user. The API keeps `agentId` in every path so several agents can return later: when Phoenix supports other portfolios, revisit one portfolio per agent.
   - Still **(proposed)**: one market per agent, the user picks it, default SOL.
8. **Three safety levels for Neutral Carry's USDC buffer** (ruled 2026-12-03, after `docs/internal/research/CARRY-SETTINGS-RESEARCH.md`): Conservative 30 %, Standard 20 % (default), Efficient 12 %; floor 10 %, cap 40 %. The user picks one at start; it is locked while the agent runs (change = stop and deploy again). Each level is shown with what it covers, computed by code: the buffer lasts until a price rise of b / (1 - b) (30 %: +43 %, 20 %: +25 %, 12 %: +14 %). **(proposed)** HYPE (35 % collateral discount, more volatile) offers Conservative 35 % and Standard 25 % only. No "Auto" preset until decision 1 or 3 creates one.
9. **Withdraw also revokes** (ruled 2026-12-03): the withdrawal transaction returns the position authority to the owner by default, so stopping leaves no live delegation. Revoke stays available on its own at any time.
10. **No geo gate in the app** (ruled 2026-12-03): no attestation and no IP block. Phoenix's own terms still bar US, Canadian and UK persons; that is between the user and Phoenix.
11. **Copilot order commands** (ruled 2026-12-05). In the trade screen's chat, the user can type an order in plain words, for example "long $100 BTC with 10% stop loss" or "short 2 SOL at 5x, take profit 8%". The copilot turns it into an order draft that pre-fills the manual order ticket (`docs/specs/manual-trade.md`, on branch `plane/manual-trade`); the owner reviews it and signs it with Solflare. This widens that spec's Chat Mode, where the copilot could only pick long, short or none from code-built trade ideas. The copilot is allowed to build these drafts; build it.
   - **The LLM maps words to fields, nothing more.** It calls one tool, `draft_order`, with: `symbol` (from the allowlist: SOL, BTC, ETH, HYPE), `side` (`long` or `short`), `size` `{ value, unit: "usd_margin" | "usd_notional" | "base" }`, and when the user said them: `leverage`, `stopLoss` and `takeProfit` `{ value, unit: "pct" | "price" | "usd_loss" }`, `orderType` (`market` or `limit`), `limitPrice`. Each `value` is the user's own number, copied as a string. Code checks that every number appears in the user's own messages of this turn and parses it; a number the user did not write is refused. A missing required field (market, side or size) gets an `ask_user` card built by code; the copilot never fills it with a guess.
   - **Code builds the order.** The web route sends the parsed fields to the plane's manual order validation (`POST /v1/manual/orders/validate` in the draft contract), which computes the size in lots, the estimated entry, the stop and take-profit trigger prices, the liquidation price, the margin used, the fees and the loss at the stop in USDC, applies every manual-order rule (leverage up to the market maximum, available margin, stop not beyond liquidation, caps) and refuses with a reason and the nearest valid value.
   - **Nothing is sent from chat.** The card shows the user's sentence and the code-computed numbers, and its button ("Review order") only pre-fills the ticket. The owner's Solflare signs every order, as in the manual-trade spec: never the agent key, never automatically, no one-click orders. Locked while an agent is active (`manual_locked`), same as the ticket. The web app's transaction check before signing applies unchanged.
   - **(proposed) Meaning of the words**, shown on the card so the user can correct it: "$100" alone is the margin in USDC (position size = margin x leverage); "$100 position" or "$100 notional" is the notional; "2 SOL" is the size in the base token. Leverage not given: the ticket's default (the lower of 5x and the market maximum), shown on the card. "10% stop loss" is a price move of 10 % against the entry, triggered on the mark price, and the card also shows what it costs in USDC (at 5x, about 50 % of the margin); "stop at 60000" is a price; "lose at most $10" is a USDC loss that code converts to a trigger price. A take profit reads the same way. When the words fit more than one reading, the copilot asks with a card instead of choosing.
   - The copilot does not judge the trade unless asked; if asked, it follows the trade-idea honesty rules (no win rate, no prediction, "Not financial advice. Nothing is placed until you sign.").
   - Build level: the `draft_order` tool and its number parser are "short plan, build, one review"; the plane's order builder and the web's transaction check before signing stay full chain.
12. **Full access places real orders with no click** (ruled 2026-12-06 by the operator; spec `docs/specs/full-access-live-orders.md`). Replaces ruling 11's "the owner's Solflare signs every order, never automatically" for live full access only; manual mode keeps ruling 11.
   - The owner signs once in Solflare to make their Sigma key (a Privy server wallet, as in G2, G3, G6) the `position_authority` of their main Phoenix account. After that, an order typed in chat in full access is placed by the plane with the Sigma key, with no button and no wallet popup.
   - Code still builds every number (ruling 11's parser and the plane's order builder). A number code cannot place stops the order; any missing or ambiguous field gets a card, never an auto order.
   - Caps (code, plane-enforced, the web checks first): 100 USDC margin and 5x per order, SOL, BTC, ETH, HYPE only, 20 orders a day, a stop loss on every order (10 % against entry when the user gave none, shown on the card), live mode turns off after a 10 % realized loss in a day, global kill switch.
   - Fail closed: off unless `SIGMA_LIVE_ORDERS=1` and `PLANE_URL` are set and the plane reports the delegation; "Don't show this again" only skips the popup. Revoke always visible.
   - Ruling 7: live full access only while no strategy agent is active (same account).
   - Build level: full chain for the plane's `POST /v1/sigma/orders`, the delegation transaction and the web's check before the owner signs it. Live test at 20 USDC or less with the operator's go.

## The product on one page

**User flow.** Connect Solflare and sign in, pick market, amount (USDC) and preset, read the permission sentences, approve the start transaction (Phoenix registration if new, deposit, delegate). The agent then runs. Dashboard: equity, funding earned, fees, USDC buffer, margin health, positions, activity with Solscan links; Pause, Stop and withdraw, Revoke always visible. Stop: the agent flattens to USDC, then the user signs the withdrawal. If 4lpha disappears, the user opens phoenix.trade with the same wallet and has full control.

**Neutral Carry** (lead strategy). Swap most of the USDC into the market's spot collateral inside Phoenix (the delegate signs; Phoenix routes the swap through Jupiter), keep a USDC buffer, short the same size on the perp, collect funding (positive funding: longs pay shorts, settled hourly). Starting rules from the backtest, to be fixed in its spec: enter when the 7-day average funding is above about 5 % a year; exit when it falls below zero after a minimum hold of about a week, or at once when the 24-hour average is below about -30 % a year; hold long enough to recover entry and exit costs (about 4 to 5 days of funding at past rates). Rebalance before Phoenix's automatic spot-collateral conversion (it sells collateral when USDC debt exceeds 50 % of the discounted spot value): swap a slice of collateral to USDC and trim the short by the same amount. Proposed for the Neutral Carry spec (from the carry-settings research, not yet ruled or backtested): rebalance when the buffer falls below 60 % of its target, urgently below 40 %, on any Phoenix auto-sale, or when net delta exceeds 3 % of notional; at most 3 non-urgent rebalances a day, 6 hours apart; entry when the 7-day average funding is at least 8 % a year, the 3-day at least 5 % and the 24-hour above 0; exit when the 3-day average turns negative after the minimum hold or the 7-day falls below 1 %, at once below -30 % a year over 24 hours, then 48 hours before re-entry. Re-run the backtest with these rules before adopting them. Liquidation needs a price rise of roughly 2.5x (HYPE) to 4.7x (BTC) with no buffer (research "9. Neutral inside Phoenix only", subsection 9.2); the conversion comes much earlier and is what the agent manages. Yield reality: about 11 % a year over 2023 to 2026 on Hyperliquid funding, but 0.5 to 4 % in 2026, and Phoenix's own average funding has been near zero (research "10. Carry backtest"). The figures the UI shows come from that engine (`docs/internal/research/backtest/carry-backtest.mjs`, rules mode); research "11." used a different hourly engine (12.3 % for SOL) and is not quoted to users.

**Grid** (in v1, ruling 4). User-configured: market, range, levels, leverage cap, mandatory stops outside the range; resting limit orders refilled on fills (Phoenix maker fee 0.5 bps). Shown with its outcome distribution (win rate, median, worst 10 %, worst), no profit claim. Research "12. CEX-style grid check" measured that distribution **without** stops; before Grid ships, the plane re-runs it with the product's stop rule for each range preset the UI offers, and only that run is shown.

**Regime Switch** (in v1, ruling 4). Switches happen inside the one main account: cancel grid orders and close the grid position, then swap and short for carry, or the reverse. As backtested: ADX(14, 4h) below 20 is range (Grid), above 25 is trend (Neutral Carry if 7-day funding is above 5 %), otherwise flat, with 3-bar confirmation.

**Caps (code, not LLM).** Phoenix collateral capacity per trader and globally (collateral above capacity carries no margin value, so check before swapping); a 4lpha-wide cap per market (all agents exit together when funding flips; HYPE and ETH are the tightest); per-user minimum and maximum; minimum USDC buffer; leverage caps; a global kill switch. Values live in plane constants and reach the UI through `GET /v1/strategies`.

## Custody and authority

- **Owner:** the user's Solflare wallet is the Phoenix trader `authority`. Only it can deposit from its token account, withdraw and change the delegation.
- **Agent key:** one per user (one agent per user, ruling 7), a Privy server wallet. The owner signs `DelegateTrader` on the main account (portfolio 0, sub-account 0) to make the key its `position_authority`; it signs orders, stops, conditionals and collateral swaps there and nowhere else. Revoke = `DelegateTrader` back to the owner's own wallet, per agent. `DelegateTrader` is per trader account (each portfolio, and each isolated sub-account, stores its own position authority); a compromised key reaches one agent's portfolio only.
- **Privy policy on every agent key:** allow only the programs a real agent transaction contains (Phoenix, Flight, ComputeBudget, plus whatever the collateral-swap transaction includes, which gate G5 records); the policy is owned by a separate key quorum so a compromised server cannot rewrite it. Policy checks by program ID work with Address Lookup Tables; address-based rules fail when the address comes from an ALT.
- **Fees:** a 4lpha fee-payer key co-signs agent transactions, so agent keys hold nothing and users never fund gas for the agent. Recovered through the Flight builder fee.
- **Swap preference:** Neutral Carry needs the delegate to swap collateral, so the swap opt-out stays off for it; a stolen key could then swap with bad slippage. Code bounds slippage, the chain does not. Grid-only accounts set the opt-out.
- **Open risk, Flight builder fee:** per the SDK, an order signed by a position authority can be wrapped through any registered builder with `fee_bps_override` up to 10,000 bps, and the builder does not sign. 4lpha never sends an override, registers one fixed low fee, keeps the builder key apart from agent keys, and runs the builder-fee tests (gate G4). Until G4 passes, the only claim is "withdrawals are owner-only per Phoenix's SDK and docs".

## Things that bite

- **No Phoenix devnet.** Use LiteSVM fixtures from the Rise SDK for offline tests; live checks are mainnet at tiny size with the operator's go.
- **Rise SDK `@ellipsis-labs/rise` 0.12.1 declares `engines: bun >= 1.4.4` but runs on Node** (gate G1 passed on Node 24.22.1, `FINDINGS.md`). It moves fast (beta, breaking changes in its CHANGELOG): pin exactly, install with `--ignore-scripts`. Limits found: no portfolio index other than 0 yet; collateral swaps only in sub-account 0; isolated sub-accounts (one position each) work.
- **Collateral facts come from the live registry**, `GET https://perp-api.phoenix.trade/v1/collateral/assets`, not from the docs page (the page lists only SOL and cbBTC; the registry also has wETH and wHYPE). Discounts on 2026-12-03: SOL 20 %, cbBTC 20 %, wETH 25 %, wHYPE 35 %; per-trader caps 1,000 SOL, 1 cbBTC, 35 wETH, 1,000 wHYPE.
- **Cross-chain deposits arrive as USDC** (Relay swaps them). ETH or HYPE exposure inside Phoenix comes only from the collateral swap or a Solana-native wETH or wHYPE deposit.
- **Deposit needs the owner's signature** and comes from the owner's token account: the agent cannot add margin. It can only rebalance inside the account.
- **Portfolios vs isolated sub-accounts:** a portfolio (`portfolio_index`) is a fully separate cross account (up to 128 positions; collateral and risk not shared with other portfolios). An isolated sub-account (`subaccount_index > 0`) sits under a portfolio and holds one position. The SDK does not support portfolios other than 0 yet, so v1 runs one agent per user in the main account (ruling 7). Creating either kind of account needs the owner's signature.
- **Maintenance margin is 50 % of initial margin** (`riskFactors.maintenance`). Max leverage: BTC 40x, SOL and ETH 25x, HYPE 10x.
- **Funding sign:** mark above index means longs pay shorts; hourly settlement; with zero premium a crypto market pays 0.01 % per 8 hours to shorts. Some alts have strongly negative funding (JUP, JTO on 2026-12-03).
- **Phoenix TP/SL trigger on the mark price**; who executes triggers and how reliably is unverified.
- **Geo:** Phoenix's terms exclude residents and citizens of the US, Canada and the UK. The operator ruled no geo gate in the app (decision 10); do not add one without asking.
- **Dead or changed in 2026:** Drift was drained and relaunched as Velocity (new program, USDT); Flash Trade, Adrena and Switchboard shut down; Pyth's Hermes API needs a key; Solana Agent Kit's perp tools target dead venues.
- **Transaction size:** Phoenix instructions carry many accounts; bundling registration, deposit and delegate into one transaction may not fit (gate G2).

## Stack

- **Plane:** Node 22 or newer (or Bun if G1 says so), TypeScript strict ESM, Hono, `node:test` offline only, Postgres, `{ data, error?, meta? }` responses, sanitized errors, zero `any`, dependency versions pinned exactly. Solana: `@ellipsis-labs/rise` 0.12.1 and the `@solana/kit` major it depends on (^8.4); do not mix `@solana/web3.js` v1 types into the same modules. Privy: `@privy-io/node` 0.42.0. RPC: Helius (hackathon perk) with Sender for landing. Market data: Phoenix public API (mark, candles, funding, order book; no key). Long funding history: Hyperliquid public API (backtest proxy only).
- **Web:** a standalone Next.js app in `web/` (npm, Node 22.12 or newer): `next` 16.4.6, `react` 19.2.9, `typescript` 7.0.2, `vitest` 4.1.12, `oxlint` 1.96.0, wallet through `@wallet-standard/react` 1.0.3 and `@solana/react` 8.6.0 with `@solana/kit` 8.6.0, the design system in `design-system/`. The browser reaches the plane only through a same-origin proxy route. Details in `COPILOT-UI.md`.
- **Environment:** variable names in `.env.example` (values never committed, never opened by an agent).
- Quote test results as three numbers (tests, pass, skipped) plus failures.

### Proposed layout

```
CLAUDE.md  COPILOT-UI.md
docs/API.md            contract (plane owns)
docs/specs/            one spec per money-touching module
docs/internal/         never publish (research, backtests)
design-system/         4lpha design system (read-only)
.agents/HANDOFF.md     coordination log, newest first
src/                   plane: config/ http/ venue/phoenix/ signer/privy/ chain/ strategies/{neutral-carry,grid,regime}/ risk/ store/ workers/
test/                  plane tests (offline)
scripts/               operator-run probes and gates (dry run by default)
web/                   Next.js app and copilot server route (colleague)
```

Only `src/venue/phoenix/` knows Phoenix; only `src/signer/privy/` signs. A strategy talks to both through those seams.

## Build process

Levels, as in the other 4lpha planes:
- **Full chain** (short spec, independent review, build, independent audit) for anything that touches money, keys or authority: the signer, the deploy transaction builder, order placement, sizing and caps, stop and withdraw, the delegate and policy setup.
- **Short plan, build, one review** for contained changes.
- **Build and test** for docs, UI without a new trust boundary, scripts, tests, small fixes.

Say the level before starting. On this deadline, keep specs short, but do not skip the review on the full-chain items. The operator names the independent reviewer for each (another agent session or a person); the author never reviews their own full-chain change. The web app's transaction check before signing is a full-chain item.

### Day-1 gates (live ones only with the operator's go, at 20 USDC or less; record results in `FINDINGS.md`)

| Gate | Check | If it fails |
|---|---|---|
| G1 | Rise SDK imports and makes read-only calls on Node 22 | Run the plane on Bun. **PASSED 2026-12-03** (`npm run gate:g1`) |
| G2 | Register a trader, deposit, `DelegateTrader` to a Privy key: one transaction or two | Two signatures at start |
| G3 | Delegate-signed order plus an on-chain stop (reduce-only trigger) | Stop; re-plan |
| G4 | Builder-fee checklist (`solana-stack.md` section 3): every withdraw variant, a cross-owner transfer, an escrow send and a foreign-builder fee override must fail with the delegate key | Ask Phoenix; fallback venue Velocity |
| G5 | Delegate-signed collateral swap USDC to SOL, wETH, wHYPE and back; list the programs in the transaction | Limit markets to those that pass |
| G6 | Privy policy accepts G3 and G5 transactions and rejects a plain transfer | Tighten or fall back to a program allowlist only |
| G7 | Revoke, then owner withdrawal | Stop; re-plan |
| G8 | Not needed for v1 (one agent per user, ruling 7). Later: check whether Phoenix and the SDK support portfolios other than 0, for several agents per user | Stay at one agent per user |

### Timeline (submissions close 2026-12-08 16:00 ET = 2026-12-09 04:00 Vietnam time)

- 12-03 and 12-04: gates; plane skeleton with `docs/API.md` stubs; web skeleton and design-system port against fixtures.
- 12-05: Neutral Carry engine; deploy flow end to end.
- 12-06: dashboard, stop and withdraw, revoke; copilot v0.
- 12-07: Grid (with its outcome distribution), then Regime Switch on top of both engines; honesty labels; polish.
- 12-08: mainnet demo at small size; 3-minute pitch video, 5-minute technical video; the "built during the hackathon" list; the operator submits.

## Competition

- Solana Foundation, "Perps and Prediction Markets": https://hackathons.solana.com/hackathons/perps-and-prediction-markets. $50,000 main track (six places, $9,900 to $7,100) plus a $1,000 pm-AMM bounty (not for us). Re-read the live page before submitting.
- Judging: "could this be a real product that people will actually use?" A real user and problem, a working end-to-end demo, a reason it belongs on Solana, execution quality. Extensions are scored only on what is built during the hackathon: document the SOL work explicitly.
- Judging partners: **Phoenix, Solflare, World**. Perks (not judged): Helius Developer plan for a month, OrbitFlare for a week; credit Helius in the submission if used.
- Submission: at least one link (GitHub, demo or video); devnet or mainnet; pitch video up to 3 minutes, technical video up to 5. The operator sends it.
- Pitch: "Minara-grade perp agents, but your Solflare wallet stays the owner": on-chain delegation that can trade and cannot withdraw.

## Resources

### CoinGecko for the Long Tail hackathon

- In this checkout, Codex and Claude Code have two project MCP entries. Use `coingecko-docs` to look up endpoints, units and WebSocket payloads. Use `coingecko` for public market data. The latter uses CoinGecko's keyless server with shared limits. To check setup in a new session, search the docs for `OnchainOHLCV` and request the USD price of coin ID `solana` with its update timestamp. [Docs MCP](https://docs.coingecko.com/ai-integration/docs-mcp) and [market data MCP](https://docs.coingecko.com/ai-integration/mcp-server).
- The proposed demo compares the Phoenix SOL perp mark with SOL spot. For spot history, select a liquid Solana SOL/USDC pool by its token mints, record its pool address and fetch its [OHLCV candles](https://docs.coingecko.com/reference/pool-ohlcv-contract-address). Subscribe to [OnchainOHLCV](https://docs.coingecko.com/websocket/onchainohlcv) for the same pool and interval. REST supports quote-token candles and the stream reports USD. Normalize units and timestamps before joining the series. Display the source, pool and data time. A stale or missing observation leaves a gap.
- For the app, fetch REST history on the server, cache by pool, interval and currency, and share live subscriptions. Read the Phoenix mark, funding and order book from Phoenix. CoinGecko supplies spot context for the chart and copilot. Credit the provider wherever its data appears. [Attribution guide](https://brand.coingecko.com/resources/attribution-guide) and [API guides](https://www.coingecko.com/learn/category/api).
- When Analyst access arrives, the operator can supply the key through the backend secret store. Paid REST uses `https://pro-api.coingecko.com/api/v3` with the `x-cg-pro-api-key` header. For paid MCP tools, use the [authenticated MCP endpoint](https://mcp.pro-api.coingecko.com/mcp) and complete the provider's sign-in. The docs MCP stays keyless. The [Long Tail Builder Kit](https://faint-thicket-5vqq.here.now/) includes a [market agent example](https://faint-thicket-5vqq.here.now/recipes/market-agent/) with a replay and source-linked evidence.

### Venue and infrastructure

- Phoenix docs https://docs.phoenix.trade (index `/llms.txt`); public API https://perp-api.phoenix.trade; Rise SDK https://github.com/Ellipsis-Labs/rise-public; Flight builder codes https://docs.phoenix.trade/builder-codes.md; terms https://phoenix.trade/terms-of-service.
- Privy docs https://docs.privy.io (index `/llms.txt`): server wallets, Solana policies and their known limitations, key quorums.
- Jupiter developer docs https://developers.jup.ag (index `/llms.txt`).
- Helius docs https://www.helius.dev/docs.
- Other 4lpha editions (operator's machine only): `D:\4lpha-BASE` (Base edition, closest conventions), `D:\4lpha-execution` (BSC original).
