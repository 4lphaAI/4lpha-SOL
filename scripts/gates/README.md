# Day-1 gates: operator runbook

Scripts for the gates in `CLAUDE.md` ("Day-1 gates"). Results go to `FINDINGS.md` (the operator decides what is recorded there). Every script is a **dry run by default**: it builds, measures and simulates, loads no key, signs nothing and sends nothing. `--live` signs and sends on mainnet. Only the operator types it, once per run, after reading the dry run.

Each run writes a JSON record to `scripts/gates/out/` (gitignored). The record holds public data only: addresses, instruction templates, sizes, signatures. Amounts are capped at 20 USDC in code. Each transaction is sent once. If a send times out, the script checks the chain and never sends again. Check Solscan before you retry anything.

## Setup (once)

1. `npm run gate:keys` creates burner keys in `.gates/*.local.json` (gitignored; never share them). It prints the public addresses as lines for `.env`.
2. Put those lines in `.env`, plus `GATE_RPC_URL` (Helius). `.env` is read only by the scripts.
3. Fund the burner wallets:
   - **owner**: at most 20 USDC and about 0.05 SOL. The SOL figure is a guess: G2 measures the real fee plus rent.
   - **fee payer**: about 0.02 SOL. Without a fee-payer key, the agent pays and needs that SOL instead.

These are burner wallets. In the product, the owner is the user's Solflare wallet and the agent is a Privy server wallet. G6 tests Privy separately. For G2 to G5, use the local burner agent: with a Privy address in `GATE_AGENT_ADDRESS`, G3 and G5 could not sign.

Before funding, run the G2 dry run with the real addresses. It prints Phoenix's whitelist status for both wallets. After funding, run it again: the simulation then shows whether registration works for a wallet that is not whitelisted.

## Order

| Step | Dry run | Live (operator's go) | What it proves |
|---|---|---|---|
| Onboard | `npm run gate:onboard` | `npm run gate:onboard -- --live` | Activates the owner's trader account without a referral code ([docs.phoenix.trade/sdk/register](https://docs.phoenix.trade/sdk/register)). The fee payer signs and pays the rent (about 0.0084 SOL with the default 32 positions). Phoenix's onboarder co-signs and sends. The owner never signs. Without it a new trader cannot deposit (`TraderCapabilityDenied`). |
| G2 | `npm run gate:g2 -- --deposit-again` | `npm run gate:g2 -- --usdc=10 --deposit-again --live` | Start transaction after onboarding: deposit, enable position-authority swaps, delegate. `--deposit-again` keeps the deposit, because onboarding already created the trader account. Records the instruction template and the SOL cost. |
| G5 | `npm run gate:g5 -- --market=SOL --login` (required before live: the first run against a real Phoenix response; send the record to the agent) | `npm run gate:g5 -- --market=SOL --usdc=2 --live`, then ETH, HYPE (BTC optional) | A collateral swap signed by the delegate, USDC to spot and back. Lists the programs (input to the G6 allowlist). The owner never signs. |
| G3 | `npm run gate:g3` | `npm run gate:g3 -- --live` | A short of one lot plus an on-chain stop, both signed by the delegate. Then close and cancel. |
| G3b | `npm run gate:g3b` | `npm run gate:g3b -- --via-builder --live` (needs a funded, activated account and `FLIGHT_BUILDER_AUTHORITY` in `.env`; owner-signed; `--cleanup` if it stops half way) | Manual trading: an owner-signed resting limit order, a market order with a reduce-only stop, a cancel and a close. It records each transaction's template and programs (they fill `expected.programs` for the web check) and the wallet's USDC and SOL change. It also answers the spec's two questions by simulation: an owner order while delegated, and whether Flight needs an owner approval. |
| G4 | `npm run gate:g4` (optional `-- --foreign-builder=<authority>`) | none: simulations only, no key, nothing sent | Every withdraw, transfer, escrow, Flight-fee, re-delegation and preference path must be rejected for the delegate key. It runs against the funded, delegated trader from G2 and prints a proposed FINDINGS line. |
| G6 | `npm run gate:g6` (add `-- --allow-login-message` to see that variant) | once `npm run gate:g6 -- --setup` (creates the policy and a test wallet in your Privy app), then `npm run gate:g6 -- --live` (add `--with-swap` after G5) | Privy signs the G3 order and stop and the G5 swap through the plane's signer key, and refuses a SOL transfer, a token transfer, a Flight-wrapped order, an arbitrary message and signAndSendTransaction. Nothing is broadcast. |
| G7 | `npm run gate:g7` | `npm run gate:g7 -- --live` | The owner withdraws USDC and revokes in one transaction. |

Run G7 last: it removes the delegation and the funds that G3 and G5 need.

## G6 setup (in the Privy dashboard, once)

1. Create the Privy app and put `PRIVY_APP_ID` and `PRIVY_APP_SECRET` in `.env`.
2. Create two key quorums:
   - **Q**, the owner of the policy and of the wallets. Its keys stay with the operator.
   - **S**, the signer. It holds the plane's authorization key; put that key in `.env` as `PRIVY_AUTHORIZATION_KEY`.
3. Put both quorum ids in `.env`: `PRIVY_OWNER_QUORUM_ID`, `PRIVY_SIGNER_QUORUM_ID`.
4. Run G5 with `--login` first, so the policy includes the swap's programs.
5. Run `npm run gate:g6 -- --setup`. It creates policy P and one test wallet, and prints `PRIVY_POLICY_ID`, `GATE_PRIVY_WALLET_ID` and `GATE_PRIVY_WALLET_ADDRESS` for `.env`.
6. Run the G6 dry run, then `--live`.

Whether P lets the agent sign Phoenix's login message (`--allow-login-message`) is an operator decision. The swap route needs a Phoenix session, while the signer spec denies `signMessage`.

## If a live run stops half way

Every script prints each signature and its Solscan link before sending. A stopped run says what may still be open. The cleanup commands, each live on the operator's go:

- A short or a stop left by G3: `npm run gate:g3 -- --market=SOL --cleanup --live`. It closes the position reduce-only, then cancels every stop, one transaction each.
- Spot collateral left by G5: `npm run gate:g5 -- --market=SOL --swap-back --live`. It swaps the market's whole spot balance back to USDC.
- Taking control back at any time: `npm run gate:g7 -- --revoke-only --live`. It is never refused, even with a position open.
- A G2 rerun on an existing trader account never deposits again unless you pass `--deposit-again`. It only enables swaps (if needed) and delegates.

## What G5 checks before signing Phoenix's bytes

Phoenix builds the swap transaction, so G5 never signs it unchecked. G5 refuses unless all of these pass:

- The SDK's own plan validation (`fetchCollateralSwapPlan`).
- The amount in is exactly the amount requested.
- The minimum out stays within `--slippage-bps` of the quote.
- The compute budget is capped.
- Only Phoenix, ComputeBudget, Associated Token, Token, System and Parrot appear at the top level.
- There is one Phoenix instruction, on the owner's trader account (lookup tables resolved).
- The fee payer comes first.
- The owner is not a signer.

The API host is pinned in live mode.

## Notes

- **G2** without a funded `GATE_OWNER_ADDRESS` still measures sizes: it builds for a throwaway address. Its simulation is then marked "not meaningful".
- **G5 `--login`** loads the agent key only to sign Phoenix's login message, which is off-chain and moves nothing. Phoenix's `/v1/ix/swap` answers 401 without a session.
- **Not covered by these scripts:**
  - Whether Solflare rewrites the start transaction. Check by signing the G2 template in Solflare once the web app can.
  - Whether Phoenix executes a stop when the mark crosses it.
