# HANDOFF - coordination log (newest first)

Every agent appends an entry before it stops, at the top, under this header. Both roles read the top entries before starting. Keep entries short and factual.

Format:

```
## YYYY-MM-DD HH:MM (timezone) - <role: plane | web> - <person or agent>
- Did: what changed (files, endpoints, screens).
- Contract: any change or request for docs/API.md (plane edits the file; web requests here).
- Tests: tests / pass / skipped, failures.
- Open: what is left, blocked, or needs the operator.
```

---

## 2026-12-04 (ICT, ~11:40) - plane - operator's session (swap path ruling)

- Operator rulings (2026-12-04): the agent's collateral swaps use **path B**, a Phoenix session of the owner kept by the plane. The owner signs Phoenix's login message **as a separate step at deploy**, before the start transaction. The 4lpha sign-in stays Sign In With Solana (Phoenix's message has no domain).
- Did: spec `docs/specs/phoenix-owner-session.md` v0.1 (FULL CHAIN, needs the operator's independent reviewer). Recorded the ruling in `FINDINGS.md` section 2.
- Contract (plane applies it to `docs/API.md` on the branch that builds it; this branch's copy is behind): new `POST /v1/phoenix-session/nonce`, `POST /v1/phoenix-session/verify`, `GET /v1/phoenix-session`; `deploy/prepare` refuses with `phoenix_session_missing` for Neutral Carry and Regime Switch; new `heldReason` `phoenix_session_lost`; new secret name `PHOENIX_SESSION_KEY`.
- **For web:** the deploy screen gets one step before the start transaction: fetch the nonce, show the copy in spec section 2, have Solflare sign the exact message bytes, post the base58 signature to verify, then call `deploy/prepare`. The dashboard needs a "Sign in to Phoenix again" banner for `phoenix_session_lost`. Do not keep a Phoenix session in the browser: only the plane may refresh it.
- Tests: none (spec only).
- Ruled 2026-12-04: while the Phoenix session is lost, Stop first asks the owner to sign in to Phoenix again; without it the agent keeps the hedge and holds (spec section 5). **For web:** the Stop button shows the Phoenix sign-in step in that state.
- Open: the operator names the reviewer for the spec. Then build it and run the small live round in spec section 8 (it also checks whether a phoenix.trade login kills the plane's session).

## 2026-12-04 (ICT, ~11:00) - plane - operator's session (open items after the gates)

- Did: read-only research on the open items, recorded in `FINDINGS.md` section 2. Nothing was sent or signed.
  - Agent swap without a service account: three paths, with the deciding facts. (A) The plane builds the swap itself (the SDK exports the swap builders; venue instructions are caller-supplied; Jupiter `/swap/v2/build` works without a key). (B) The plane keeps the owner's Phoenix session (refresh every 7 days, forever; costs a second message at start and a stored token per user). (C) A Phoenix service account.
  - Stops: the docs do not name who executes triggers; it is Phoenix's own service. G3's open point stays open.
  - Builder fee: unverified only for 4lpha's own builder charging a fee (registered at 0 bps; rate is open decision 6).
- Draft for the operator to send to Phoenix: `docs/internal/phoenix-service-account-request.md` (asks for the service account, whether a local swap build is supported, and who executes stops).
- Contract: none.
- Tests: none run.
- **For web:** G2 signed the start transaction with a CLI key. Please check in the web app that Solflare signs that message without rewriting it (for example, adding a compute-unit price or priority fee). If it does rewrite, the plane's pre-sign check and the hash it records need to know. Report here.
- Open, the operator's: pick the swap path (A, B or C). G5 for BTC is optional and live (G2 to fund and delegate, then `npm run gate:g5 -- --market=BTC --usdc=2 --live`, then G7).

## 2026-12-04 (ICT, ~09:40) - plane - operator's session (gate G6)

- Did: walked the operator through G6. Two fixes in `scripts/gates/g6-privy-policy.mjs`:
  - shortened a policy rule name and added a guard (Privy refuses rule names of 50 characters or more);
  - the `fee-payer-transfer` case is now a rent advance plus repay, so the agent is a required signer (Privy refuses to sign otherwise).
- Result: **G6 PASSED, 10 of 10** (operator ran `--setup` and `--live`; nothing broadcast). Recorded in `FINDINGS.md`. Policy and test wallet ids are in the operator's `.env`.
- Tests: no unit tests touched; G6 dry run 10 of 10 after each fix.
- A run with a login-message rule also passed (policy `u7h4ditw8ij4twgyl6tq3he0`), but that rule is dropped (ruling below).
- `--with-swap`: three tries, all 403 from Phoenix. The cause was already in FINDINGS from G5: `/v1/ix/swap` builds only for the owner's session or a Phoenix service account. One of the tries delegated the account to the Privy wallet (G2 with the new `--agent=<address>` option, 3 USDC); G7 then withdrew everything and revoked. The account is back to the owner and empty.
- Script changes, not committed: G6 `--with-swap` logs in as the Privy wallet; a live NOT_BUILT case makes the verdict INCOMPLETE; `phoenixWalletLogin` accepts a remote signer; G2 takes `--agent=<address>`.
- **Operator ruling (2026-12-04, final): the agent policy has no signMessage rule** (the agent signs no message, Phoenix's login message included). An earlier ruling the same day allowed the login message; it was reversed because the swap route refuses the agent's session anyway. `docs/specs/signer-privy.md` already says this: no spec change. The plane's policy is `h64zijwojp5b397wp6elnv8o` (PASSED 10 of 10).
- Open: the real swap is still not signed through Privy. It needs the Phoenix service account with the swap route scope (the operator asks Phoenix), or a test that logs in as the owner.

## 2026-12-03 (ICT, night, ~22:55) - plane - operator's session (finished G4)

- Did: finished `scripts/gates/g4-delegate-cannot-withdraw.mjs` at the operator's request (it was written by the G4 session, which had stopped). Changes:
  - The attacker trader is activated through `build-register-ixs` (a plain RegisterTrader cannot receive collateral, which hid the risk).
  - The transfer case uses the owner's own cross-owner transfer as the control. A new `controlIsOwnerSameAction` mode yields BLOCKED_ANY_SIGNER when Phoenix refuses even the owner with a destination rule.
  - The escrow attacker setup creates the receiver escrow account and the receiver permission, and grants that permission. The permission for the agent goes in its own transaction (both together exceed 1232 bytes).
  - `withdraw_spot` uses an asset whose custody account exists (wHYPE after G5).
  - Flight cases read `maxFeeCapBps` from the Flight global state and test an override at the cap. A fee at or below the cap is graded CAPPED.
  - `WithdrawFundsWithFee` is tested with the layout found by probing.
  - In-simulation agent funding is 0.02 SOL, and simulations retry on 429.
- Result: **9 BLOCKED, 2 CAPPED (Flight cap 10 bps), 0 INCONCLUSIVE, 1 NOT_TESTED** (swap with the opt-out bit: Grid accounts only). Recorded in `FINDINGS.md`. Run by this session on the public RPC with the burner public addresses (simulations only).
- Open: the operator should update `CLAUDE.md` "Open risk, Flight builder fee": the on-chain cap is 10 bps, and churn through a builder is the residual risk. G7 can run now.

## 2026-12-03 (ICT, night, ~22:05) - plane - operator's session (gate G3b, manual trading)

- Did: `scripts/gates/g3b-owner-order.mjs` (`npm run gate:g3b`), for `docs/specs/manual-trade.md` (on `plane/manual-trade`).
  - Five owner-signed steps, each simulated before it is sent:
    - a resting limit BUY at -8 % (inside the plane's 10 % guard);
    - a market SELL (an IOC at the mark minus the slippage) with an attached reduce-only position stop;
    - a cancel by order id, read from Phoenix's trader state (cancel-all as the fallback);
    - a reduce-only close;
    - a stop cancel.
  - For each step the record holds the exact instruction template and programs (they fill `expected.programs`), plus the simulated change of the wallet's USDC (must be 0) and SOL (rent for the conditional orders account on the first stop is the one expected outflow).
  - `--cleanup` cancels every order and stop in the market and closes any position.
  - lib: `simulateDetailed` also returns `accountLamports` and `allLogs`.
- Found (simulation only, against a public trader wallet with margin, nothing signed; the spec's two questions):
  1. **Q1: an owner-signed order is ACCEPTED while `position_authority` is delegated to another key.** Phoenix does not stop the owner trading a delegated account, so the plane's `manual_locked` lock is the only protection, as the spec already rules ("the lock stays either way"). The same goes for hand trading on phoenix.trade while an agent runs (the agent's `foreign_positions` hold).
  2. **Q2: routing an owner-signed order through Flight needs NO approval instruction or signature from the owner.**
     - With 4lpha's registered builder (`FLIGHT_BUILDER_AUTHORITY` `ESpvQ1...`, 0 bps), the wrapped owner order went through.
     - With a builder registered inside the simulation, the order executed, but the fee transfer into that builder's fresh trader failed with `TraderCapabilityDenied` (`DepositCollateral` missing). This is the same deposit gate the operator's fork found in G2 (entry below).
     - Before 4lpha charges a fee above 0 bps, check that its builder trader holds the `DepositCollateral` capability.
  3. Programs in an owner order transaction: ComputeBudget and Phoenix, plus Flight once orders go through the builder. The only signer is the owner. Sizes: limit 536, market with stop 690, cancel 497, close 554, stop cancel 401 bytes.
- Contract: none. The web check's `expected.programs` comes from G3b's live record.
- Tests: dry runs (throwaway addresses; public-wallet simulation for Q1 and Q2; `--via-builder`; `--cleanup`).
- Review (same reviewer): fixed all of it.
  - `--via-builder` routes the live orders through 4lpha's builder at its registered fee, never an override, so the recorded `expected.programs` include Flight. Through the builder: limit 710, market with stop 878, close 728 bytes. Without the flag, the verdict prints the routed program set from Q2.
  - Step 1 refuses a market that already has open orders, and the cancel matches this run's order by its exact price ticks (cancel-all as the fallback).
  - The close now comes before the cancel, and failure messages name what may be open.
  - Cleanup checks that no orders are left, reading the indexer until it settles.
  - Check 2: every token account of the owner must stay unchanged. The wallet's SOL may change only by the rent of the account the order creates, plus the fee; a step whose simulation moves anything else is not sent.
  - Q1 always simulates an explicit DelegateTrader first.
  - Q2 is worded to what the simulation shows. With the in-simulation builder, no approval was required up to the fee leg, and the fee leg is unverified. With 4lpha's 0 bps builder the order passed, and the fee leg does not run at 0 bps. Note: Rise 0.12.1 has no Flight approval instruction at all.
- **Spec change to rule (operator):** the spec's check 2 says an order moves no SOL out of the owner's wallet except the network fee. But the first stop creates the conditional orders account, and the owner pays its rent. The web check must allow that exact rent for that known account, or the plane must have the fee payer fund it.
- Open: G3b live needs a funded and ACTIVATED owner account (deposits are gated, see the entry below).
---

## 2026-12-03 21:37 (ICT) - web - Codex

- Did: ported the supplied Claude Design HTML to the standalone Next.js app on branch `web/html-port`. Marketplace opens at `/`, all 20 mock screens and states are listed at `/screens`, and the old HTML links resolve. Local fonts and Solana, Bitcoin, Ethereum, HYPE and Solflare marks are included.
- Contract: no changes. Wallet and agent actions show the exported prototype states with example data.
- Tests: 21 tests / 21 pass / 0 skipped, 0 failures. Production build, typecheck and Oxlint pass. Chrome checked 21 full-page pairs at each of 1440x900 and 390x844, plus eight navigation transitions at each width. With original logo slots restored for comparison, screen dimensions match and RGB channels differ by at most one level.
- Preview: http://127.0.0.1:3017/ on the operator's machine. Source is in the chat's web-html-port worktree. Comparison screenshots are in `D:/4lpha-SOL/node_modules/.cache/ui-port/shots/` (local QA cache).
- Open: live integration is separate. The design-system lint template's ESLint-only no-restricted-syntax rule is unsupported by pinned Oxlint and is omitted from the web lint configuration.

## 2026-12-03 (ICT, night, ~21:30) - plane - operator's session (gate G2 dry runs with the burner owner)

- Did: the operator funded the burner owner (`ApeZym...rojm`, 12 USDC) and ran the G2 dry run. G2's summary now names a SOL shortfall and a missing deposit capability explicitly.
- Found (simulation, nothing sent):
  1. **RegisterTrader needs 27,879,040 lamports of rent** (about 0.0279 SOL) for the trader account, plus Phoenix ATA rent and fees. `minSolLamportsToStart` must cover at least 0.035 SOL for a new trader. The first run failed with 0.003 SOL.
  2. **Phoenix gates deposits, not registration.** With 0.053 SOL, RegisterTrader, the Phoenix ATA and the Ember deposit pass. `deposit_funds` fails with `TraderCapabilityDenied` (0x4001). Log: `Capability DepositCollateral, trader flags 0x06: CAN_PLACE_LIMIT | CAN_PLACE_MARKET`. A new trader has no deposit capability (bit `1 << 4`) until it is **activated**, and the wallet is `whitelisted: false`. The SDK documents two paths:
     - a **referral code**: `invite().activateReferral` with a Phoenix session, or `activateReferralTx` (the trader signs an OnboardTraderDelegated transaction built from Phoenix's onboarder permission, and Phoenix submits it through `/v1/referral/activate-tx`; it can include `register_trader`);
     - **builder onboarding**: a Flight builder with onboarding quota set by Phoenix (`/v1/exchange/build-register-ixs` and `/v1/exchange/send-register-ixs`, `flight.buildOnboardTraderIx`).

     Access codes are retired (SDK CHANGELOG).
  3. **Onboarding without a referral code looks possible (simulation, not proven live).**
     - `POST /v1/exchange/build-register-ixs` with only `{ traderAuthority, txFeePayer }` (no code, no builder authority) returned RegisterTrader (signed by the owner) plus an onboarding instruction signed by Phoenix's onboarder `EzkM8YbCkBLaCqX2cdxtMyxfTLpKui3mWQWnhe5w2P4Z`.
     - Simulating onboarding, then deposit 10 USDC, enable swaps and delegate for the burner owner: **OK** (77,786 CU, 1,061 bytes, signers owner + Phoenix onboarder).
     - Live, Phoenix must co-sign through `send-register-ixs`, so the start probably becomes two transactions: onboarding through Phoenix, then deposit, enable swaps and delegate. Whether Phoenix co-signs for any wallet is only known from a live send.
     - `maxPositions` 32 (the API allows 32 to 128) cuts the trader account rent from about 0.0279 SOL (128 positions) to about 0.0084 SOL. One agent per user needs far fewer than 128.
  4. **4lpha's Flight builder is registered** (the operator, through Phoenix's Builder Dashboard, 2026-12-03):
     - builder authority `ESpvQ1JEN7VtgYMdsqVLkX5WSCEqcNs8iW2DNVpiNgNT` (`FLIGHT_BUILDER_AUTHORITY`), PDA index 0, subaccount 0;
     - builder trader account `5riy5Zku2PyzHYP8qKXa32CFVYNz9Pes9s7T24s2RTm1`;
     - fee 0 bps for now (decision 6 still open);
     - **onboarding permissions: none.** The dashboard says to contact Phoenix to get access. This confirms that builder onboarding needs Phoenix's grant.
     - For G4, this builder is NOT foreign: the foreign-builder fee test needs another builder's authority.
  5. **Phoenix answered** (to the operator): read https://docs.phoenix.trade/sdk/register and try it. The page documents the no-referral path:
     - `build-register-ixs`, then the fee payer signs, then `send-register-ixs`. Phoenix validates the transaction, co-signs as onboarder, simulates it, checks that the onboarder pays no lamports, and sends it.
     - The trader authority does not sign, and off-curve authorities (PDAs) are allowed.
     - `pda_index` and `subaccount_index` must be 0; `max_positions` is 32 to 128.
     - The page does not mention builder onboarding permission or a whitelist.
     - The referral path (`/v1/referral/activate-tx`) needs a code and an authenticated session. `/v1/invite/activate` and `/v1/referral/activate` are deprecated.
     - **Product consequence:** the plane's fee payer can activate a user's account without the user's signature, so the user still signs ONE start transaction (deposit, enable swaps, delegate). The fee payer pays about 0.0084 SOL of rent per new user, so it needs a session and a per-owner limit against abuse.
  - Did (later): `scripts/gates/onboard-trader.mjs` (`npm run gate:onboard`). Dry run with the burner addresses: every check on Phoenix's instructions passed (Phoenix program only, the owner's main trader account, signers = fee payer and Phoenix onboarder, owner not a signer, 32 positions). The onboarding simulation is OK, and so is the simulation of onboarding, then deposit, enable swaps and delegate. Not reviewed.
  - **Onboarding live, PASSED** (the operator, 2026-12-03 ~21:57 ICT): the burner owner `ApeZym...rojm` was activated without a referral code and without builder onboarding permission. Signature `3f6Dg2kmyRquqyF7CMM8BsmxymLvdXH5fZkFBr4GR8dwbTA9ao1rSEoVpQWCDt8jW7Vrekp1yRTzutAC49HhjNRU`.
    - Checks: the trader exists, CAN_DEPOSIT is set, the authority is the owner.
    - The fee payer spent 8,381,840 lamports (32 positions: rent plus fee), matching the Phoenix app's 0.00838 SOL.
    - The owner never signed.
    - Next: G2 with `--deposit-again`.
  - **G2 live PASSED, one transaction** (recorded in `FINDINGS.md`).
  - **G5 blocker for the product: swap building needs the owner's session or a Phoenix service account.**
    - Logged in to Phoenix as the agent (wallet signature, base58, accepted), `/v1/ix/swap` answered 403 `Not authorized to build swaps for this authority`.
    - Phoenix's docs (api/trader/build-spot-collateral-swap-transaction): "User callers must authenticate as the wallet named by `authority`; service accounts with the route scope may build for any authority."
    - The delegate still SIGNS `swap_native` (`positionAuthority` is the swapper); only the API build call needs that authorization.
    - G5 now logs in as the owner by default (`--login-as=owner`). The owner key signs only the login message, and the swap is signed by the agent and the fee payer, with the checks refusing an owner signature. So the gate can prove the on-chain delegate swap.
    - **Product (operator):** ask Phoenix for a service account with the route scope for the plane, so it can build swaps for delegated traders 24/7. The alternatives are worse: keep each owner's Phoenix session (a login message from the user, fragile refresh), or build `swap_native` locally from Jupiter routes (unproven and slow to build).
- Contract: the deploy flow gains an activation step for a non-activated owner (product decision pending). Solflare in-wallet perps users are probably already activated (unverified).
- Open (operator):
  - Gates: a referral code to activate the burner owner, or Phoenix's help. G2 live is blocked until the owner can deposit.
  - Product: how real users get activated. Options: 4lpha's referral code inside the start flow, or Phoenix granting 4lpha's Flight builder an onboarding quota.

## 2026-12-03 (ICT, night, ~21:15) - plane - operator's session (gate G6)

- Did: `scripts/gates/g6-privy-policy.mjs` (`npm run gate:g6`).
  - Modes:
    - dry run (default): prints policy P and predicts every test with a local copy of Privy's rule logic;
    - `--setup`: creates P, owned by quorum Q, and a test wallet (owner Q, policy P, additional signer S with `override_policy_ids: [P]`);
    - `--live`: asks Privy to sign each test through S. Nothing is broadcast, and signed answers are verified (same message, valid signature).
  - Tests:
    - must ALLOW: the G3 entry, G3 close and cancel, and the G5 swap legs (with `--with-swap`);
    - must DENY: a SOL transfer, a token TransferChecked, a Flight-wrapped order, signAndSendTransaction, and an arbitrary message;
    - recorded as allowed by Privy but refused by Phoenix (G4): a Phoenix withdraw signed by the agent.
  - `@privy-io/node` 0.42.0 added, with an `overrides` entry. Its optional peer is `@solana/kit ^5`, while Rise needs kit 8; 0.42.0 is the latest release.
  - Privy and G6 names added to `.env.example`; G6 setup steps added to the README.
  - The operator's values in the working copy of `.env.example` were blanked at the operator's request. Commit 567ecd4 never contained them.
- Found:
  1. **Privy evaluates every instruction of a Solana transaction separately.** No match means DENY, and DENY wins.
     - If the System or Token program were in the program allowlist, every Transfer would pass. So P allowlists by program only Phoenix, ComputeBudget and the swap wrappers from the newest G5 record.
     - For System it allows only transfers from or to the fee payer (the swap's rent advance). A transfer from the fee payer still needs the fee payer's own signature.
     - For Token it allows only CloseAccount by name.
  2. **The signMessage conflict.** The signer spec denies `signMessage`, but G5 found the swap route needs a Phoenix session, logged in with a wallet signature.
     - Phoenix's login message is `phoenix-wallet-login-v1
wallet:<wallet>
nonce:...
expires_at:...`. A rule `starts_with "phoenix-wallet-login-v1
wallet:"` plus `byte_length <= 256` allows that message and nothing else; G6 adds it only with `--allow-login-message`.
     - The alternative is a Phoenix service account for the plane.
     - Operator decision.
  3. Privy supports a per-signer `override_policy_ids`. G6 sets it to P for S, so requests authorized by S are checked against P even if the wallet-level policy did not apply to additional signers. The docs read today do not say whether it does.
- Contract: none.
- Tests: dry run, with and without `--allow-login-message`: the local prediction matches the expectation for all 9 tests. Not run against Privy: there is no Privy app yet.
- Review (same reviewer as the other gates): the policy JSON and the setup calls matched the SDK types; nothing can broadcast or export, and no secret reaches the record. Fixed:
  - messages are sent as bytes (the SDK takes a string as base64, so both message tests were sending garbage);
  - `caip2` added to signAndSendTransaction;
  - DENY counts only for HTTP 400 or 403 with a body that names a policy decision; everything else is ERROR, with status and body recorded (Privy's real denial format is confirmed at the first live run);
  - swap programs come only from G5 legs where every check passed, from the newest record by `startedAt`, and must sit inside the swap allowlist (setup refuses otherwise);
  - `--setup` requires `GATE_FEE_PAYER_ADDRESS` and refuses an agent or Privy address (the System rules name the fee payer);
  - a failed answer verification is ERROR; predictions are per method;
  - the policy idempotency key is deterministic, so a rerun never leaves an orphan policy.
  - Documented, not changed: CloseAccount by name and the ATA and wrapper programs in full. Narrowing them needs one policy per wallet, an operator decision; agent wallets hold nothing. The spec's explicit DENY on export is covered by Privy's default deny.
- Open:
  - Operator: create the Privy app and the quorums Q and S, run `--setup`, then `--live`.
  - Decide the login-message question (2).
  - Gate G3b (owner-signed orders for manual trading, `docs/specs/manual-trade.md` on `plane/manual-trade`) is not written; it is needed only for the trade screen.
---

## 2026-12-03 (ICT, night, ~19:45) - plane - operator's session (gate scripts)

- Did: branch `plane/gates` from `main` (not committed, not pushed). Gate scripts, dry run by default, `--live` only by the operator:
  - `scripts/gates/lib/gate.mjs` (shared harness: 20 USDC cap in code, no key loaded in dry runs, each send once with signature and message hash on disk first, timeouts reconciled from chain, no RPC URL or key printed);
  - `keys.mjs` (burner keys in `.gates/*.local.json`);
  - `g2-start-tx.mjs`, `g3-delegate-order.mjs`, `g5-collateral-swap.mjs`, `g7-withdraw-revoke.mjs`;
  - runbook in `scripts/gates/README.md`.
  - Also: `package.json` gate scripts plus `@solana/kit` 8.6.0 pinned exactly, `.gitignore` (`.gates/`, `scripts/gates/out/`), `GATE_*` names in `.env.example`.
- Found in the dry runs (public RPC, throwaway addresses, nothing signed):
  1. **G2 size:** the worst-case start fits in ONE transaction (2 ComputeBudget, RegisterTrader, Phoenix ATA, Ember deposit, deposit_funds, enable swaps, DelegateTrader): 898 of 1232 bytes, headroom 334. Top-level programs: ComputeBudget, Phoenix `EtrnLzgb...`, Associated Token, Ember `EMBERpYNE6ehWmXymZZS2skiFmCa9V5dp14e1iduM5qy`. The only signer is the owner. Not yet known: whether Solflare rewrites the message.
  2. **Registration always disables position-authority swaps** (SDK CHANGELOG; registration masks bit 1 off). Neutral Carry and Regime Switch therefore need an owner-signed `UpdateTraderPreferenceBits` (PositionAuthoritySwap, `set: true`) in the start transaction. G2 includes it.
     - It is missing from the start template in `docs/specs/deploy-builder.md` (skeleton branch).
     - `CLAUDE.md` "the swap opt-out stays off" reads as if off were the default; the operator should correct it.
     - Open product question: should the permission sentences say "lets the agent swap your collateral"?
  3. **Phoenix `/v1/ix/swap` needs an API session** (401 `missing_bearer_token`, also unsponsored). The plane must log in to Phoenix for each agent: a wallet signature over Phoenix's nonce message, which for Privy means `signMessage` (the Privy policy and the signer spec must allow it), or a Phoenix service account. G5 logs in as the agent and records whether Phoenix accepts it and which signature encoding works.
  4. **Phoenix keeps a wallet whitelist, but on-chain registration is NOT gated in simulation.** Evidence:
     - `GET /v1/invite/check/:wallet` answers `whitelisted: false` for a new wallet.
     - The exchange snapshot lists `exchangeStatusFeatures: ["initialized","active","gated"]`.
     - The SDK documents three ways in: a referral code (`/v1/referral/activate-tx`), an access code (`/v1/invite/activate`), and "builder onboarding without a referral code" (`api.exchange().buildRegisterIxs` / `sendRegisterIxs`, which Phoenix co-signs as onboarder; it needs 4lpha registered as a Flight builder).
     - **Later the same night (G4 exercise):** RegisterTrader for a fresh random wallet SUCCEEDED in simulation (registering both a trader and a Flight builder at 1 bps). So the gate is probably at the API or app level (the swap route already needs a session).
     - Consequences:
       - **For the gates:** G2's dry run with a funded owner settles it. G2's verdict states "gated" only when Phoenix rejects RegisterTrader itself; otherwise it says "may be gated".
       - **For the product:** whether a non-whitelisted wallet can trade, and log in to the API that swaps need, is untested. It remains an operator question how new users onboard: users already whitelisted (Solflare in-wallet perps users may be), a referral or access code, or 4lpha builder onboarding (ties into decision 6).
  5. The sponsored swap helper does not support USDC to spot; G5 uses the unsponsored route.
  6. **G3:** entry (conditional-orders account, sell IOC, position stop) is 690 bytes; programs ComputeBudget and Phoenix only. The SDK defaults the payer of conditional orders to the owner, which would make the owner a signer, so the payer must be set explicitly (the fee payer).
  7. **G7:** withdraw plus revoke fits in one transaction, 907 bytes.
  8. **Flight caps registered builder fees (simulation, 2026-12-03):** RegisterBuilder accepted 10 bps and refused 25, 50, 100 bps and up with `InvalidInstructionData`. The "attacker registers a high-fee builder" route is closed on chain. The `fee_bps_override` route is still untested: G4 runs it against the real delegated account. Relevant to decision 6 (the builder fee rate; Solflare charges about 5 bps).
- Contract: none yet. G2's live record fills `expected.instructions`, `programs` and `minSolLamportsToStart`.
- Tests: no unit tests (scripts). Dry runs of G2, G3, G5 and G7 run end to end, before and after the review fixes.
- Review: one independent read-only review of the live paths (a subagent; it ran only dry runs).
  - Verdicts: properties 1 (no key in a dry run), 3 (send once), 4 (owner never signs in G3 and G5) and 5 (no secrets) held. Property 6 (nothing left open silently) did not hold.
  - Fixed after the review:
    - **G5 signs Phoenix-built bytes only after checks:** the SDK's own `fetchCollateralSwapPlan` validation, plus exact amount in, slippage, a compute-budget cap, a program allowlist, one Phoenix instruction on the owner's trader with lookup tables resolved, and signers. The API host is pinned in live mode.
    - Each signature and its Solscan link are printed before the send, and the record path when the run starts.
    - Every live path has try/catch, and its message names what may be open.
    - Reads after a send use `minContextSlot`.
    - Expiry is decided by `isBlockhashValid` on our own RPC, and `processed` no longer counts as confirmed.
    - Cleanup modes: `gate:g3 --cleanup`, `gate:g5 --swap-back`, and `gate:g7 --revoke-only` (never refused).
    - G3 refuses accounts that already hold stops and cancels only its own new stop.
    - Pass checks: G5 checks both legs; G2 checks that the quote collateral rose and no longer fails grid runs.
    - G2 never deposits again into an existing trader without `--deposit-again`.
    - The compute-unit price is capped in all scripts.
    - A declared fee payer without its key file is an error.
    - Addresses are validated.
    - The secret scrub also covers `wss://` and `api-key=`.
    - `keys.mjs` never echoes a corrupt key file.
  - **Re-review** (same reviewer, only the rewritten live paths): G2, G3, the harness and the capture wrapper verified (the string the SDK validates is the string that is signed).
  - Fixed after the re-review:
    - **For SPL legs the SDK skipped the custody-ATA check** (unsponsored plans stop at `missing_attestation`), and it accepts lookup-table accounts unchecked. G5 now binds every resolved account of the Phoenix instruction, and its data, to the validated plan, and requires the mint, the custody ATA and the trader-wallet PDA in it.
    - G5 refuses to sign without `lastValidBlockHeight` or with an invalid blockhash.
    - Independent minimum-out bound: within slippage plus 1.5 % of the market's mark price.
    - `--swap-back` is capped at about 20 USDC of value.
    - G7 `--revoke-only` lists what is still open and says to close it on phoenix.trade.
    - Lagging-node retry for `minContextSlot` reads.
- **`buildCheckedSwap` has never seen a real Phoenix response.** The G5 dry run with `--login` is required before G5 live, and its record goes to the agent. If `sdkValidation` fails for USDC to spot, report it: it is Neutral Carry's entry leg and a finding, not something to loosen.
- G4 written (`scripts/gates/g4-delegate-cannot-withdraw.mjs`, `npm run gate:g4`).
  - Simulations only: no key, no `--live`, nothing sent.
  - Ten negative/control cases:
    - withdraw_funds to the owner's own account and to the agent's account;
    - withdraw_native_sol and withdraw_spot;
    - transfer_collateral to another owner;
    - CreateEscrowRequest, sending side;
    - a Flight order through an attacker builder, with `fee_bps_override` 10000 and with a 5000 bps registered fee (fee moved measured from simulated account state);
    - re-delegation by the agent;
    - preference bits changed by the agent.
  - WithdrawFundsWithFee (no SDK builder) and SwapNative with the opt-out set (Grid only) are listed as not tested.
  - A rejection counts only at the target instruction and from Phoenix or Flight. An attacker setup refused because registration is gated gives INCONCLUSIVE, never BLOCKED. `--foreign-builder=<authority>` tests through an already-registered builder.
  - Self-test: with throwaway addresses, all 10 cases are INCONCLUSIVE.
  - **Exercise** (simulation only, nothing signed): run against a public Phoenix trader wallet as "owner" and another public wallet as fee payer, with a random agent that was not delegated. Purpose: run the verdict logic on real Phoenix errors.
    - Phoenix answers a wrong signer with `IncorrectAuthority`, now counted as an authorization error.
    - withdraw_native_sol, re-delegation and the preference bits came out BLOCKED (control passed, agent rejected).
    - The other controls failed for that wallet's own state (no free collateral, the agent not its delegate), so those cases are INCONCLUSIVE as designed.
    - This is not a custody finding: it tests the code.
  - Review of G4 (same reviewer): fixed all of it.
    - Failures are decoded with the SDK's `parseTransactionError` down to the innermost program, and only authorization errors count; key or PDA mismatches count only for signer-only negatives.
    - BLOCKED_ANY_SIGNER needs a passing positive control and the same error from the owner's design control.
    - Escrow is tested in two layouts.
    - The Flight control is the same builder without the override; G4 checks that the order is really wrapped and grades by the fee measured.
    - The proposed FINDINGS line names slot, layouts and the exclusions.
    - Not re-reviewed after these fixes; exercised as above.
  - G4 cannot cover trading losses through a stolen key.
- Open:
  - G6 (needs the Privy app) is not written.
  - Live runs need the operator's go.
  - The operator should record findings 2 to 4 in `CLAUDE.md` and `FINDINGS.md`.

## 2026-12-03 (ICT, late night) - plane - operator's session

- Did: gate G1 run and PASSED: Rise SDK 0.12.1 works on Node 24.22.1 (read-only API calls, metadata, in-memory instruction builds). Added root `package.json` (plane, `@ellipsis-labs/rise` 0.12.1 exact, installed with `--ignore-scripts`), `package-lock.json`, `scripts/gates/g1-rise-node.mjs` (`npm run gate:g1`), `FINDINGS.md`.
- Found: the SDK refuses portfolio indexes other than 0 ("not yet supported"), and collateral swaps run only in sub-account 0; isolated sub-accounts under portfolio 0 build fine. Ruling 7 (one portfolio per agent) is blocked until the operator picks a fallback.
- Tests: G1 script, all G1 steps OK (exit 0).
- Then ruled the ruling 7 fallback: the swap-using agent (Neutral Carry, or Regime Switch if kept) in the owner's main account, one per owner; each Grid in its own isolated sub-account. `docs/API.md` uses `account: { portfolioIndex, subaccountIndex }`, errors `main_account_taken`, `main_account_not_empty`, `subaccount_limit`; gate G8 revised to test the isolated sub-account path.
- Then (same night) the operator replaced that fallback: **one agent per user**, running Neutral Carry, Grid or Regime Switch in the owner's main account; Regime Switch stays in v1. `docs/API.md`: errors `agent_exists` and `main_account_not_empty`, one active agent per owner (paths keep `agentId`); gate G8 not needed for v1. Build order: Neutral Carry, Grid, Regime Switch.
- Open: gates G2 to G7 (live, need the operator's go); decisions 2 to 6.

## 2026-12-03 (ICT, night) - setup - operator's research session

- Did: operator rulings recorded: 7 several agents per user, one Phoenix portfolio each (portfolio 0 untouched, one agent key per agent); 9 withdraw also revokes; 10 no geo gate. `docs/API.md` moved to per-agent endpoints (`GET /v1/owners/:owner/agents`, `/v1/agents/:agentId/...`, `agentId` and `portfolioIndex`, `portfolio_limit`); `CLAUDE.md` gate G8 (portfolios) added. New research `docs/internal/research/CARRY-SETTINGS-RESEARCH.md` (buffers, rebalancing and funding filters of CEX bots and delta-neutral products; two arithmetic slips corrected).
- Contract: `docs/API.md` v0.1 changed as above (web: the dashboard is a list of agents).
- Then ruled 8: three safety levels for the Neutral Carry buffer (Conservative 30 %, Standard 20 % default, Efficient 12 %; locked while running; HYPE proposed 35 % and 25 % only). `docs/API.md` presets carry `bufferCoversRise`. Rebalance and funding-filter values from the research are recorded as proposals for the Neutral Carry spec, to be backtested first.
- Open: decisions 1 to 6.

## 2026-12-03 (ICT, evening) - setup - operator's research session

- Did: repository created and pushed: https://github.com/4lphaAI/4lpha-SOL (private). Initial commit on `main` with the docs, the design system copy and the preview script; the 80 MB design-system zip and the backtest data cache are gitignored and not pushed.
- Branches: work on `plane/...` (operator's agent) and `web/...` (colleague's agent), merge through pull requests; never push to `main` directly or force-push.
- Open: decisions 1 to 6 and proposed defaults 7 to 10 deferred by the operator (2026-12-03); build against the proposed defaults until ruled.

## 2026-12-03 (ICT, late afternoon) - setup - operator's research session

- Did: a second cold read (same fresh agent) said the web app and copilot skeleton can start now on fixtures and a mock wallet. Fixed what it found: `docs/API.md` (per-user permission sentences from validate and prepare, one `operationId` and `GET /v1/operations/:id` for deploy, withdraw and revoke, `expected.withdrawMicro`, `account_not_empty` and `foreign_positions`, hourly `rate` unit, geo header), `COPILOT-UI.md` (UI layout is the colleague's call; transaction check simulates through the web app's own read-only RPC `WEB_SOLANA_RPC_URL`), `CLAUDE.md` (presets 20 % and 30 % buffer, foreign-position rule, reviewer named by the operator, `.env.example` readable), `MINARA-STRATEGIES-AND-EVIDENCE.md` wording. Added `scripts/preview-design-system.mjs` (verified: renders the standard UI kit).
- Contract: `docs/API.md` v0.1 updated as above.
- Open: from a human: git repository, Phoenix, Solflare, Solana and USDC logos, LLM provider and key, `PLANE_URL`, the G2 record of a real start transaction (fills `expected.programs`), decisions 1 to 6 and proposed defaults 7 to 10.

## 2026-12-03 (ICT, afternoon) - setup - operator's research session

- Did: Grid kept in v1 (ruling 4). Design system: the standard look is `design-system/reference/standard-marketplace-home.webp` plus the live UI kit `ui_kits/marketplace/index.html`; the old full-page HTML exports were removed from the copy (the operator's re-exported zip was checked: identical content to the first one). A cold read of the docs by a fresh agent in the colleague's role found gaps; fixed: `docs/API.md` v0.1 (JSON examples, enums, units, proxy transport, balances, deployment status, withdraw and revoke confirm), `COPILOT-UI.md` rewritten (setup versions, wallet libraries, transaction check before signing, copilot tools without model-written amounts, SSE schemas, scrubber rules, design-system precedence and known inconsistencies), `CLAUDE.md` proposed defaults 7 to 10, `.gitignore`, `.env.example`. Removed the duplicate root `research/` (its data cache moved to `docs/internal/research/backtest/data/`). Added `docs/internal/research/MINARA-STRATEGIES-AND-EVIDENCE.md`.
- Contract: `docs/API.md` is v0.1.
- Tests: none (no code yet).
- Open: proposed defaults 7 to 10 and open decisions 1 (Regime Switch) to 6 wait for the operator. Gates G1 to G7 not run. No git repository yet.

## 2026-12-03 (ICT) - setup - operator's research session

- Did: created the repository docs. `CLAUDE.md` (shared brief, rulings, open decisions, gates, timeline), `COPILOT-UI.md` (copilot and frontend role brief), `docs/API.md` (contract draft v0), `docs/internal/` (research, backtests, Base copilot study; never publish), `design-system/` (4lpha design system source, copied from the operator's zip without exports, uploads and standalone HTML), `.claude/skills/4lpha-design/`.
- Contract: `docs/API.md` v0 written; nothing implemented yet. Web builds against `web/fixtures/` until endpoints exist.
- Tests: none (no code yet).
- Open: no git repository yet (the operator sets up the repository and remote to share with the colleague). Day-1 gates G1 to G7 not run. Open decisions 1 to 6 in `CLAUDE.md` wait for the operator, decision 1 (Grid and Regime Switch) first.
