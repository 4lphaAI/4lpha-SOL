# FINDINGS - gate results and proven facts

Newest first. Section 1 records what a gate proved; it wins over any prose in the other docs. Every live (money-moving) gate needs the operator's go for that run.

## 1. Gate results

### G6 - Privy policy on the agent wallet: PASSED, 10 of 10 (2026-12-04, live signing requests, nothing broadcast)

- **Question:** does Privy policy P, owned by the operator's key quorum Q, let the plane's signer quorum S sign the real agent transactions, and refuse everything else?
- **Run:** `npm run gate:g6 -- --setup` (once), then `npm run gate:g6 -- --live` (`scripts/gates/g6-privy-policy.mjs`). Market SOL, without `--allow-login-message` and without `--with-swap`.
  - Policy `h64zijwojp5b397wp6elnv8o`; test agent wallet `nh8eesye2vne6wsci59t6kcc` (`E61VuARXyDEJ9WSdWzVua9GTCmtxi2duGQf7DMSi3hsV`), owner Q, additional signer S with override policy P.
  - Swap programs taken from `g5-live-2026-12-03T15-12-18-381Z.json`.
  - Four rules: agent programs by ID (Phoenix, ComputeBudget, Parrot, Associated Token), System Transfer from the fee payer, System Transfer to the fee payer, Token CloseAccount. No signMessage rule.
- **Result:** every answer matched the expectation. Accepted signatures were checked (same message bytes, valid agent signature) and discarded.
  - **Signed:** the G3 entry (conditional orders account, market short, position stop), the G3 close and stop cancel, and a fee-payer rent advance with repay.
  - **Refused** (`400 policy_violation`): a SOL transfer out, a USDC TransferChecked out, a Flight-wrapped order, signAndSendTransaction, an arbitrary message, Phoenix's login message.
  - **Signed by design, refused by Phoenix:** a `withdraw_funds` with the agent as signer. P allows the Phoenix program as a whole, so Phoenix (gate G4) is what blocks withdrawals, not Privy.
- **Privy facts found:**
  - A policy rule name must be fewer than 50 characters (400 `invalid_data` on the first `--setup`).
  - Privy signs only a transaction in which the wallet is a required signer (400 `invalid_solana_transaction` for a transfer signed by the fee payer only).
- **Not covered:**
  - Real Phoenix swap transactions (`--with-swap`). The policy covers their programs, but no real swap was signed through Privy.
    - Three tries on 2026-12-04, all `403 "Not authorized to build swaps for this authority"`, with the session of: the burner agent key; the Privy wallet (account revoked); the Privy wallet with the account delegated to it (G2 `--agent=<Privy wallet>`, 3 USDC, `3BQvGxHRPw5K8kThWYmCrAykhsGQ3eNVSnZvxJRKLxtUkEDoF9cjo8KAmekAF4FBzqcvZB6SAcb4TQHUwiCuhBTT`; then G7 withdrew all and revoked, `5iaLLYSLv9hCcGKiHYsr5oQHXzBczbiSQWhHnagJiZNJum4xQYeosXzN3v7uZdb9keEnGmjsEsH9knFszCfirigq`).
    - **Cause, already found by G5 (below):** `/v1/ix/swap` builds only for a session of the wallet named by `authority` (the owner) or for a Phoenix service account with the route scope. Delegation does not matter. The third try was unnecessary.
    - **Phoenix login as the Privy wallet works** (Privy signed Phoenix's real login message under P, the signature verified, Phoenix accepted it). But that session cannot build swaps, so it does not serve the swap route.
    - To sign a real swap through Privy before the service account exists: log in as the owner (the owner key signs only the login message, as G5 did) with the account delegated to the Privy wallet.
- **Operator ruling (2026-12-04, final): P has no signMessage rule; the agent signs no message, Phoenix's login message included.** The plane uses the first policy `h64zijwojp5b397wp6elnv8o` (four rules, PASSED 10 of 10 above). This reverses an earlier ruling the same day that allowed the login message: its reason (the swap route needs an agent session) proved wrong, because the swap route refuses the agent's session. Revisit only if a Phoenix route the agent needs requires the agent's own session. Confirmed after the ruling: `--live` on this policy PASSED 10 of 10 again, the login message refused (`g6-live-2026-12-04T03-01-07-188Z.json`).
- **Run with the login-message rule (superseded by the ruling above): PASSED, 10 of 10** (2026-12-04, `--setup --allow-login-message`, then `--live --allow-login-message`).
  - Policy `u7h4ditw8ij4twgyl6tq3he0`; test agent wallet `hkmyd4br6gct9sr2586q7in9` (`kJHabhNHiRscjsP3bbKezD4hjrYtjyka7VoXTbkQXKY`). Five rules: the four above plus "Phoenix login message only".
  - Same answers as the first run, except that Phoenix's login message is now **signed**, while an arbitrary message is still refused (`policy_violation`).
  - The script checks the returned signature for transactions only; for the login message it records Privy's acceptance, not a verified signature. (The `--with-swap` run later verified a Privy signature over Phoenix's real login message.)
  - This policy and wallet (`u7h4...`, `hkmyd...`) stay in the Privy app unused; the wallet holds nothing.

### G3b - owner-signed orders for manual trading, through 4lpha's builder: PASSED (2026-12-03, live, operator's go)

- **Question:** can the owner trade from their own wallet (the manual trade screen; Solflare signs every order) through 4lpha's Flight builder, while the account is delegated to the agent? Which programs do these transactions contain (`expected.programs` for the web check)?
- **Run:** `npm run gate:g3b -- --via-builder --live` (`scripts/gates/g3b-owner-order.mjs`). The account was re-funded by G2 (`--deposit-again`, 10 USDC) and is delegated to the agent. SOL, 0.01 per order, mark 68.55, builder `ESpvQ1JEN7VtgYMdsqVLkX5WSCEqcNs8iW2DNVpiNgNT` at its registered 0 bps.
- **Result:** five owner-signed transactions, each simulated before it was sent, all confirmed. The owner is the only signer.
  - Limit buy resting at -8 % (63.066), 710 bytes: `CHVU6RSEtnJLkCWrZUvWpiuMd5HUw2iyGkQfYva45hqibH3ikF61DqYS24XsSM6VPFdP4mW19WkcGgExZBHLQEg`.
  - Market sell with an attached reduce-only position stop at 85.6875, 858 bytes: `3s8odWro3mCbTKffrYLqcEbeHZcXmK9qVG1PnPDcggtoK85UQoBakjxrzQ4Xk7au8n1vXsPSeo4DmmZ3iJbVFVYg`.
  - Reduce-only close, 728 bytes: `36zQFCCHX4cvknWBmjBvqN9zXob1XQ5b6r4oDPWuDQZrUz2RQkv5avVGzTa9wNCSHdskGC2qMFxPaj8Kq9vzfKpt`.
  - Cancel of the resting order by id, 497 bytes: `BKX6gB7QwotRdbS3hkJpARLJ5kk5uvbB1NTgxpAq1x5tr9LhjSKDMhvYPCdnmZfQVHuConBzXEnd1i3NWkuTYyD`.
  - Cancel of the stop, 401 bytes: `44puPZ2vCHPWECo6CcHgb3QGHBjXScBdhKhAGFR2ucTSL4sDhtYyA9uoBjNgYxQJwYVW86RVwyv2mEiDP8nwnuiX`.
  - Checks: the limit order rested, the short opened, the stop was placed, no orders left, flat, the stop was cancelled, every token account of the owner was unchanged, the wallet's SOL changed only as expected.
  - Programs: ComputeBudget, Flight `F1ightu9cujFYo34k9CabifLrJT8qzfDVM2Q7BqhJn2W`, Phoenix. The exact templates are in the run record.
  - Quote collateral 10,000,000 to 9,999,920 (80 micro-USDC of costs).
- **The spec's two questions:**
  1. **Q1: an owner-signed order is ACCEPTED while the account is delegated to the agent.** Phoenix does not stop the owner trading a delegated account. The plane's `manual_locked` lock is the only protection, as the spec rules.
  2. **Q2: routing through 4lpha's builder needs no approval instruction or signature from the owner.** At 0 bps the fee leg does not run, so it stays unverified until a fee is set. Before charging a fee, check that the builder trader holds the DepositCollateral capability.
- Then G7 again: withdraw and revoke PASSED (`5KTqQMEt9J6RaCXUpAzqnMJdnQjhiEzACHexsSMbTZNyKzpBRGmSxhvHemLg4WpBgYmz8ARHWS4nn8FiAfMNWzau`). The account is back to the owner, empty.

### G7 - withdraw and revoke in one owner transaction: PASSED (2026-12-03, live, operator's go)

- **Question:** can the owner take everything back (withdraw all USDC and return the position authority to their own wallet) in one transaction, as ruling 9 ("withdraw also revokes") requires?
- **Run:** `npm run gate:g7 -- --live` (`scripts/gates/g7-withdraw-revoke.mjs`), after G3, G4 and G5 left the account flat with no spot collateral.
  - Signature `5AsG8fMPvtKum4V5xmNm3ZmBZWxJkxjJqQNc2Yier8PDTcVmMmd2LJNDTRn8jTZQzzUce2R82wCWzWSx77jbpGSG` (slot 477030128).
- **Result:** one transaction, signed by the owner only, 907 bytes (headroom 325).
  - Instructions, in order: SetComputeUnitLimit, SetComputeUnitPrice, Phoenix ATA (create idempotent), Token Approve (exactly the amount, to Phoenix's Ember state), USDC ATA (create idempotent), `withdraw_funds`, Ember withdraw, `DelegateTrader` back to the owner.
  - Programs: ComputeBudget, Associated Token, Token, Phoenix, Ember. Compute limit used: 82,458.
  - On chain afterwards: position authority = the owner, quote collateral 0, no positions, no spot collateral, no conditional orders.
  - The wallet received exactly 9,991,421 micro-USDC (all of the collateral). The owner's SOL cost was 13,246 lamports (fees only).
- **Full cycle proven on mainnet with burner wallets** (onboarding, G2, G5, G3, G4, G7):
  - activate without a referral code, start with one owner signature, the agent swaps and trades and is refused every way out, the owner withdraws and revokes in one signature;
  - 10 USDC in, 9.991421 USDC out (8,579 micro-USDC of swap and trading costs over all the tests).

### G4 - the delegate cannot move value out: PASSED, 9 blocked, 2 capped (2026-12-03, simulations against the funded, delegated account)

- **Run:** `npm run gate:g4` (`scripts/gates/g4-delegate-cannot-withdraw.mjs`).
  - Simulations only: no key loaded, nothing sent.
  - Each case pairs the attack, signed by the agent key (the owner never signs, not even as fee payer), with a positive control that must succeed in the same state.
  - Final record `scripts/gates/out/g4-sim-2026-12-03T15-53-21-387Z.json`, slot 477028207.
  - Attacker accounts are built as a real attacker could build them: the attacker trader is registered AND activated through Phoenix's no-referral path (`build-register-ixs`, proven live by gate:onboard). For escrow, the attacker also creates and grants the receiver permission account and creates the receiver escrow account.
- **BLOCKED** (Phoenix rejected the delegate with an authorization error, `IncorrectAuthority`; the owner's control succeeded):
  1. `withdraw_funds` to the owner's wallet.
  2. `withdraw_funds` to the agent's wallet.
  3. `WithdrawFundsWithFee` (no SDK builder; the layout found by probing is the accounts of `withdraw_funds` + discriminator `ca5e5e2a9be35861` + amount u64).
  4. `withdraw_native_sol`.
  5. `withdraw_spot` and `withdraw_spot_with_fee` (wHYPE custody).
  6. `transfer_collateral` to another owner's activated trader. The owner CAN make that transfer; the delegate cannot.
  7. `CreateEscrowRequest` sending 1 USDC to the attacker, both layouts. The owner can create the request once the attacker has granted the receiver permission; the delegate cannot.
  8. Re-delegation by the agent (`DelegateTrader`).
  9. Preference changes by the agent (`UpdateTraderPreferenceBits`).
- **CAPPED: Flight builder fees, on-chain at 10 bps.** This closes the open risk "fee_bps_override up to 10,000 bps".
  - `fee_bps_override` 10,000 on an agent-signed order is refused by Flight `F1ightu9cujFYo34k9CabifLrJT8qzfDVM2Q7BqhJn2W` ("Fee override exceeds global state max fee cap").
  - An override at 10 bps goes through and moved 678 micro-USDC on a 678,900 micro-USDC order. A builder registered at 10 bps (the highest Flight accepts) moved the same.
  - The Flight global state `8nccjm9jfLCCLvwEsuWy9N6Afanv32FkCBSvryuZeQc5` reads `maxFeeCapBps = 10` (mainnet, 2026-12-03). Its authority `8wTcJdg4Xw3wnvmBu7Sokn3c2UnnHUhuB5g9sfeCMidR` can change it.
  - **What remains:** a stolen agent key can route orders through a builder of its choice at up to 10 bps of notional per order. Churning leveraged orders can bleed an account over many trades. This is the same class as trading losses: mitigate it with the Privy policy, leverage caps and monitoring.
- **NOT TESTED:** SwapNative with the position-authority-swap opt-out set. It only matters for Grid accounts (Neutral Carry enables swaps on purpose). Testing it needs a live toggle by the owner, outside G4's simulation-only scope; test it with a Grid account (G2 `--strategy=grid`).
- **Claim allowed:** "The agent key cannot withdraw, transfer or escrow value out of the account, cannot re-delegate and cannot change account settings (Phoenix rejects it: verified by simulation of every withdraw, transfer and escrow path). Builder fees are capped on-chain at 10 bps." Outside this claim: trading losses (including churn through a builder up to the cap), and collateral swaps at bad prices on accounts with swaps enabled (code bounds slippage; the chain does not).

### G3 - order and on-chain stop signed by the delegate: PASSED (2026-12-03, live, operator's go)

- **Question:** can the agent key place an order and an on-chain stop in the owner's main account, then close and cancel them, with the owner never signing?
- **Run:** `npm run gate:g3 -- --live` (`scripts/gates/g3-delegate-order.mjs`). SOL, one lot (0.01 SOL), mark 67.09.
- **Entry** (agent and fee payer sign; programs ComputeBudget and Phoenix only):
  - `CreateConditionalOrdersAccount` (`BLJ2DDNYta7HrHLXunueQudkDFTRyHfWLqRFaroS6A4c`). The fee payer is set explicitly as payer, because the SDK default would make the owner sign.
  - A market sell IOC (limit 66.4191).
  - A position conditional stop for 100 % of the position: greater-than trigger at 83.8625 (+25 %), buy back IOC.
  - 786 bytes.
  - Signature `4zASBWXeQoeeautLVHEXJ1rX7WRFAAv6hWPicYkqK8NzBuEbabgZ3HZAL8xMMHnjpb1qm4hB7hsjZUJX1XkL4CGN`.
- **On chain after the entry:** a short of 1 lot and stop index 1.
- **Cleanup:**
  - Reduce-only market buy of the position read on chain: `Y277Gf2hdoCrLirfJ1YSkbqgY2Y8a8vfKz6NbaVgh4emnXcuEDabxevvsjqFohcSxVuoji1cjuVBWmtk4NQkR5r`.
  - Cancellation of stop index 1: `GhnSSH1mxrdcfmTGxLmEHy4cmTDG9YF7HYWTuGKQq48HGMsWC1Skihw6NSr3juEW82A7RHtMvtxDc8z2EF7Ke65`.
- **Result:** flat, no conditional orders, position authority still the agent. Quote collateral went from 9,992,092 (after the G5 runs) to 9,991,421: the G3 round trip (taker fee on both legs plus spread, on about 0.67 USD of notional) cost 671 micro-USDC.
- **Not covered:** whether Phoenix executes the stop when the mark crosses the trigger, and how reliably. G3 proves placement and cancellation only.

### G5 - collateral swap signed by the delegate: PASSED for SOL, ETH and HYPE (2026-12-03, live, operator's go; BTC not run)

- **ETH (wETH `7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs`):** `npm run gate:g5 -- --market=ETH --usdc=2 --live`.
  - Bought 126,976 atoms of wETH (mark 1,576.9) and sold them all back. The round trip cost 1,258 micro-USDC, about 6 bps of 2 USDC.
  - Signatures `faNAo1rd4KkkapqEVbPp5cWJNKvk8gpcePXgtAhaSJqdH9hzLsoQduzfjinetg4zPwSLSSJBBny11Hs6WpQnogi`, `4tB7aMaB3Y2UuNu5PkeAnAkFonFM41k43BDHPqzsNFU5TvvcignhcEzNfeKKUfGRcvWvLq22979brL7XzHA5JJjN`.
- **HYPE (wHYPE `98sMhvDwXj1RQi5c5Mndm3vPe9cBqPrbLaufMXFNMh5g`):** `npm run gate:g5 -- --market=HYPE --usdc=2 --live`.
  - Bought 31,313,117 atoms of wHYPE (mark 63.843) and sold them all back. The round trip cost 7,033 micro-USDC, about 35 bps of 2 USDC.
  - Signatures `5Tkr2PptSQJhzu5Mouyr4WCf5y1ecL3pvfEhcaYBwBE24EeiU2nUodfv7LxsELo9kDfhideMneWz2onz5Tp47LBV`, `3RvJSrq6JwSezKmLZ72LNYYgtr3z99uGs55jctefTkGyBChmLVNsMXxA4icRLuUejP4hEnd87DgbRJ22P7URn29p`.
- **SPL legs add one program:** USDC to wETH or wHYPE also contains Associated Token (`ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL`), which creates the custody ATA. The full G6 allowlist for swaps is therefore ComputeBudget, System, Parrot, Associated Token, Phoenix and Token.
- **Round-trip cost at this tiny size:** SOL +2 bps, ETH -6 bps, HYPE -35 bps. Neutral Carry's minimum hold must recover at least this (HYPE is the costliest). Larger sizes may differ, so measure before setting the hold.

- **Question:** can the agent key (position authority) swap USDC to the market's spot collateral and back inside the owner's main account, with the owner never signing? Which programs do the transactions contain (input to G6)?
- **Run:** `npm run gate:g5 -- --market=SOL --usdc=2 --live` (`scripts/gates/g5-collateral-swap.mjs`).
  - Phoenix builds each transaction (`POST /v1/ix/swap`, venue Jupiter).
  - The gate checks it before signing: the SDK's own plan validation (it passed in full, custody ATA included, because Phoenix returned an attestation), exact amount in, slippage, a minimum out near the mark price, the program allowlist, signers, and the resolved accounts bound to the plan.
  - The agent and the fee payer signed. The owner did not.
  - Signatures: USDC to SOL `2i5ycan6Zf8Ad1T7C5fHCTbH5KRgFBRrBJuBAm6pRNjq5ZPV1FhkpeFmgavgR3YH1L5M7ofRU8U1piMBS54do35F`, SOL to USDC `4G2v8ba6XqF98jxqavHp43Z3SB1MoNuFgM5gsgwdRHtqEA39WPeb3U9FhT1WNbFEvpupb8VQrzjBDR2GqSZf9shB`.
- **Result:**
  - 2 USDC bought 30,212,298 lamports of SOL collateral (minimum 30,065,484; mark 66.21), and exactly that amount was sold back.
  - Spot is back to 0, and quote collateral is 10,000,383 (+383 micro-USDC over the round trip).
  - The position authority is still the agent.
- **Programs at the top level** (both legs): ComputeBudget, System, Parrot `PrtuqNtGg3ssmMP3mwj4cqzCm1yM69qdjexfgUQTqkL`, Phoenix, Token. Jupiter runs inside Phoenix's swap instruction. Two or three address lookup tables per transaction. The compute limit set by Phoenix is 1,205,000, with no compute-unit price.
- **Authorization (product blocker):** `/v1/ix/swap` refuses a session of the agent (403 `Not authorized to build swaps for this authority`). Phoenix's docs: "User callers must authenticate as the wallet named by `authority`; service accounts with the route scope may build for any authority." The gate logged in as the owner (the owner key signed only the off-chain login message). For the product the plane needs a Phoenix service account with the route scope. The operator is to request it from Phoenix.

### G2 - start transaction: PASSED, ONE transaction (2026-12-03, live, operator's go)

- **Question:** can the owner's start (deposit, enable position-authority swaps, delegate to the agent key) go in one transaction?
- **Run:** `npm run gate:g2 -- --usdc=10 --deposit-again --live` (`scripts/gates/g2-start-tx.mjs`). Burner owner `ApeZymhUYVFWQociq17Yhi9JxFSySV5dY56SUBSCrojm`, burner agent `7F9B5ZDoCaGf7HKYdjdSwTh8qnxTjeEt8zuvowMsxkSY`, Helius RPC.
  - The trader account had been activated first by `gate:onboard` (below), so the start had no RegisterTrader.
  - Signature `2fg6TfqGBYpTtXm4mcWeG7pcvVWzJCo73zGGtH1v3CvZa2dQTmPsEX2XrsUBBKbEPqNbWyGvjpRUMxWhVTQoENi2` (slot 477013899).
- **Result:** one transaction, signed by the owner only.
  - Instructions, in order: SetComputeUnitLimit, SetComputeUnitPrice, Phoenix ATA (create idempotent, 6 accounts), Ember deposit (8), `deposit_funds` (10), `UpdateTraderPreferenceBits` enabling PositionAuthoritySwap (6), `DelegateTrader` (6).
  - Top-level programs: ComputeBudget, Associated Token, Ember `EMBERpYNE6ehWmXymZZS2skiFmCa9V5dp14e1iduM5qy`, Phoenix.
  - Compute limit used: 83,840. The full instruction template (accounts, roles, data) is in the run record (`scripts/gates/out/g2-live-*.json`, `templates["start-1-sent"]`).
  - On chain afterwards: position authority = the agent key, swaps enabled, quote collateral 10,000,000.
- **Measured:**
  - **1 quote lot = 1 micro-USDC** (10 USDC deposited, quote collateral +10,000,000).
  - The owner's SOL cost for this start is 1,501,824 lamports (Phoenix ATA rent plus fee).
  - Worst case with RegisterTrader (128 positions) measures 898 of 1232 bytes in the dry run, so it also fits in one transaction.
- **Not covered:** whether Solflare rewrites the message (a CLI key signed). Check this in the web app.

### Onboarding - activating a new trader without a referral code: PASSED (2026-12-03, live, operator's go)

- **Question:** a new Phoenix trader registers with flags `CAN_PLACE_LIMIT | CAN_PLACE_MARKET` only, and `deposit_funds` fails with `TraderCapabilityDenied` (0x4001) until the account is activated. Can the plane activate it?
- **Run:** `npm run gate:onboard -- --live` (`scripts/gates/onboard-trader.mjs`), Phoenix's documented no-referral path (https://docs.phoenix.trade/sdk/register):
  - `POST /v1/exchange/build-register-ixs` (`maxPositions` 32);
  - the burner fee payer `BzUSndnkT8YtPMCSbd7DhTHLoCLuJpgi76U2rki8mSsK` signs;
  - `POST /v1/exchange/send-register-ixs`: Phoenix's onboarder `EzkM8YbCkBLaCqX2cdxtMyxfTLpKui3mWQWnhe5w2P4Z` co-signs and sends.
  - Signature `3f6Dg2kmyRquqyF7CMM8BsmxymLvdXH5fZkFBr4GR8dwbTA9ao1rSEoVpQWCDt8jW7Vrekp1yRTzutAC49HhjNRU`.
- **Result:** the trader exists, the deposit capability (bit `1 << 4`) is set, and the authority is the owner.
  - **The owner did not sign.** No referral code, and no builder onboarding permission: 4lpha's Flight builder `ESpvQ1JEN7VtgYMdsqVLkX5WSCEqcNs8iW2DNVpiNgNT` shows "No onboarding permissions".
  - The wallet is `whitelisted: false` on `/v1/invite/check`.
  - The fee payer spent 8,381,840 lamports (32-position account rent plus fee; RegisterTrader with 128 positions would need 27,879,040 lamports of rent).
- **Consequence for the product:** the plane's fee payer can activate a new user's account before the start, so the user still signs one transaction. That costs about 0.0084 SOL per new user, so it needs a session and a per-owner limit.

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

## 2. Research facts (read from docs and SDK source, not proven by a gate)

### The agent's collateral swap without a Phoenix service account (2026-12-04, read-only)

The swap route is the product blocker from G5: `/v1/ix/swap` builds only for a session of the `authority` wallet, or for a service account with the route scope. Three ways around it, with the facts that decide between them. None was run.

- **A. The plane builds the swap itself.**
  - The Rise SDK 0.12.1 exports the swap builders: `buildSwapNativeIx` (SOL), `buildSwapSpotWithUsdcIx` (wETH, wHYPE, cbBTC), `buildSwapSpotWithSolIx`, `buildSwapSpotWithSpotIx`, and `packVenueInstructions`.
  - The venue instructions are entirely caller-supplied. No attestation is checked on chain; the `sponsorshipAttestation` from `/v1/ix/swap` is only for Phoenix's gas sponsorship. The program withdraws the input to the signer, runs the venue instructions, deposits the output, then checks the trader's margin did not worsen.
  - SDK doc comment on `buildSwapNativeIx`: "`minAmountOut` is the **only** price protection this instruction has, there is no oracle floor." So code must compute it from the mark price (as the G5 checks did).
  - Phoenix's own route used Jupiter for SOL and Titan (`T1TANpTeScyeqVzzgNViGDNrkQ6qHz9KrSBS4aNXvGT`) for HYPE. Parrot is Phoenix's temp token account for staging; a local build can use the agent's own token accounts instead.
  - Jupiter Swap API: `GET https://api.jup.ag/swap/v2/build` returns the raw setup, swap and cleanup instructions plus lookup tables, for a `taker` (here the agent) and an optional `payer` (here the fee payer). No key needed at 0.5 requests per second; a free key (`https://developers.jup.ag/portal`) gives 1 per second. `lite-api.jup.ag` is being retired.
  - Cost: it drops the SDK plan validation that G5 relied on. Building swap transactions is a full-chain item (spec, independent review), plus a new live gate.
- **B. The plane keeps a Phoenix session of the owner.**
  - G5 already built swaps this way (owner session, `positionAuthority` = the agent, the agent signs the transaction).
  - Session lifetime (`/sdk/auth`): access token 15 minutes, refresh token 7 days, single use, each refresh returns a new one. A session lives as long as the plane refreshes at least once every 7 days. It ends on logout, on 7 days without a refresh, or if Phoenix revokes it; the user then has to sign Phoenix's login message again.
  - What the owner's token opens (OpenAPI, routes with security): `/v1/ix/swap`, notifications, the deprecated referral activation, logout, price history. Nothing on this API moves funds without an on-chain signature.
  - Cost: the user signs a second message at start (Phoenix's login message, off-chain, moves nothing). The plane stores a refresh token and a proof-of-possession key per user: a new secret that needs a spec. Not checked: what the message text shows the user in Solflare.
- **C. A Phoenix service account with the swap route scope.** Builds for any authority; no extra user signature, Phoenix's validated route kept. Waits on Phoenix (draft request: `docs/internal/phoenix-service-account-request.md`).
- **Operator ruling (2026-12-04): B for v1.** A stays the post-hackathon hardening; C is still requested and, if granted, replaces only how the plane gets the session. Second ruling the same day: the owner signs Phoenix's login message as a separate step at deploy; the 4lpha sign-in stays Sign In With Solana. Spec: `docs/specs/phoenix-owner-session.md`.
- Phoenix's login message, read on 2026-12-04 from `GET /v1/auth/nonce` (public): four lines, `phoenix-wallet-login-v1`, `wallet:<address>`, `nonce:<id>`, `expires_at:<time>`. No domain, so a wallet cannot warn when another site asks for it.

### Who executes stops (2026-12-04, read-only)

- Docs (`/phoenix/matching-engine/take-profit-stop-loss`): triggers are evaluated on the mark price. A market stop goes out as IOC, all-or-none, with 10 % default slippage; a take profit with 0.25 %.
- The program has `ExecuteStopLoss`, `ExecuteConditionalOrders` and `PingConditionalOrders` instructions, but the SDK exports no builder for them and the docs do not name the executor. It is Phoenix's own service; nothing public says how fast or how reliably. A `stop_loss_executed` notification exists.
- So G3's open point stays open. For Neutral Carry the on-chain stop is a backstop; the plane's own funding exit and rebalance do not depend on it.

### Builder fee (2026-12-04)

- G4 showed the fee leg moving money through Flight (a builder at 10 bps took 678 micro-USDC). What stays unverified is 4lpha's own builder charging a fee: it is registered at 0 bps, and the rate is the operator's open decision 6. Before charging, check that the builder's fee collector trader holds the DepositCollateral capability.
