# Phoenix session of the owner, for the agent's collateral swaps - spec v0.1 (2026-12-04)

**Level: FULL CHAIN.** It stores a credential for every user, and that credential is what lets the agent swap collateral. **Status: spec only.** It needs an independent reviewer named by the operator before it is built. Items marked **(proposed)** are built as written unless the operator rules otherwise.

## 1. Why

- Phoenix builds a collateral swap (`POST /v1/ix/swap`) only for two kinds of caller: a session of the `authority` wallet (the owner), or a Phoenix service account. The agent's own session is refused (G5, G6). Neutral Carry swaps to enter, rebalance and exit.
- **Operator rulings (2026-12-04):**
  1. Path B: the plane keeps a Phoenix session of the owner. G5 built swaps this way: owner session, `positionAuthority` = the agent key, and the agent signs the transaction.
  2. The owner signs Phoenix's login message **at deploy**, as a separate step. The 4lpha sign-in stays Sign In With Solana. Reason: Phoenix's message has no domain, so a wallet cannot warn when another site asks for it.
- A service account (path C) has been requested. If Phoenix grants it, it replaces sections 3 and 4 only: the agent's swaps would no longer need the owner's session.

## 2. What the owner sees and signs

At start, on the deploy screen, in this order:

1. The 4lpha sign-in message (already done).
2. **Phoenix's login message.** It has four lines: `phoenix-wallet-login-v1`, `wallet:<address>`, `nonce:<id>`, `expires_at:<time>`. It is signed before the start transaction is built. If the owner declines, nothing is deposited.
3. The start transaction.

Copy shown before step 2 **(proposed; the web side owns the wording)**: "Sign in to Phoenix for 4lpha. This lets 4lpha's agent ask Phoenix to build collateral swaps for your account. It is a message: it moves nothing, and Revoke ends it."

The owner signs it again only when the session is lost (section 5). 4lpha never asks for this message anywhere else.

## 3. Endpoints (contract change for `docs/API.md`)

All of them need the owner session (SIWS cookie). The owner is always the session's wallet.

| Method and path | Purpose |
|---|---|
| `POST /v1/phoenix-session/nonce` | The plane calls Phoenix `GET /v1/auth/nonce?wallet_pubkey=<owner>` and checks the message (below). It keeps `{ nonceId, message hash, owner, expiresAt }` server-side, keyed to the 4lpha session. Returns `{ message, expiresAt }`. |
| `POST /v1/phoenix-session/verify` with `{ signature }` | The plane verifies the base58 ed25519 signature itself, over the exact message bytes and against the owner's key, and checks expiry. Then it calls Phoenix `POST /v1/auth/login/wallet` and stores the session (section 4). Returns `{ status: "active" }`. |
| `GET /v1/phoenix-session` | Returns `{ status: "active" \| "lost" \| "none", refreshExpiresAt? }`. Never returns token material. |

Checks on Phoenix's message. Any failure answers `503 venue_unavailable` and nothing is shown to the owner:
- exactly four lines;
- line 1 is exactly `phoenix-wallet-login-v1`;
- line 2 is `wallet:` followed by the session owner;
- line 3 is `nonce:` followed by a value;
- line 4 is `expires_at:` followed by a time no more than 5 minutes ahead.

This stops a changed or compromised Phoenix nonce endpoint from putting other text in front of the user.

Changes to the existing routes:
- `POST /v1/deploy/prepare` refuses with a new `error.code` `phoenix_session_missing` unless the owner has an `active` session. It applies to Neutral Carry and Regime Switch only. Grid never swaps.
- New `heldReason` `phoenix_session_lost` (section 5).
- The nonce is single use, and a second verify of the same nonce answers 401. Expired: 410. Bad proof: 401.

## 4. Storage and use

- **What is stored, per owner:** the Phoenix session id (`sid`), the access token, the refresh token, the proof-of-possession key, the PoP counter, `expiresAt` and `refreshExpiresAt`. This is the SDK's `AuthSessionSnapshot`.
- **Encryption:** AES-256-GCM with a key from the new secret `PHOENIX_SESSION_KEY` (32 random bytes). Each row gets a fresh 12-byte IV. The AAD is `owner || sid`, so a row cannot be moved to another owner.
- **Where:** Postgres only. The memory store refuses to store a session, so deploy refuses too. The row is never logged, never returned and never sent to the LLM. Errors are sanitized.
- **One session per owner.** A new verify replaces the old row, and the plane then calls Phoenix `POST /v1/auth/logout` for the old session.
- **Use:**
  - Only `src/venue/phoenix/` reads the session, through the SDK client set to `sessionControl: "external"`. The plane supplies a Postgres-backed `AuthSessionStorage` and `AuthSessionRefreshLock` for that owner.
  - It is used for `POST /v1/ix/swap` only, with `authority` = the owner, `positionAuthority` = that owner's agent key, `traderPdaIndex` 0 and `traderSubaccountIndex` 0. No other authenticated Phoenix route is called with it.
  - Every swap the session builds goes through the existing checks before the agent signs: the SDK plan validation, exact amount in, min out against the mark, program allowlist, signers, and the trader binding. These are the G5 checks, which belong to the signer and executor specs.
- **Refresh:**
  - Refresh tokens are single use and rotate, so each owner has one refresher at a time. The refresh lock is a Postgres advisory lock on the owner.
  - The rotated tokens are written in the same step that reads them. If the write fails after Phoenix rotated, the session is treated as lost.
  - The access token is refreshed on use when it has less than 2 minutes left.
  - The PoP key and counter: SDK 0.12.1 stores them in the session, but no request signs with them (`advanceCounter` is never called), so the lock covers refresh only. If a later SDK signs each request with them, the lock must cover every call that uses the session, and the counter must be saved after each call. Recheck this whenever the SDK version changes.
  - A daily worker refreshes every active session whose refresh token expires within 3 days. The refresh token lives 7 days, so a session lasts as long as the worker runs.

## 5. Loss, revoke and stop

- **Lost:**
  - A terminal refresh error (`invalid_refresh_token`, `session_missing`, `refresh_expired`, or a 401 on refresh) marks the session `lost`.
  - Every agent of that owner that needs swaps goes to `held` with `phoenix_session_lost`.
  - The dashboard shows "Sign in to Phoenix again" with the same nonce and verify routes. A good verify resumes the agent.
- **While held for this reason:**
  - No new entry and no swap.
  - The hedge stays as it is, and orders and stops still work.
  - If the buffer runs low, Phoenix's own automatic conversion sells collateral first. That is the same effect as the planned rebalance, on Phoenix's terms.
  - **Stop (RULED 2026-12-04): Stop first asks for the Phoenix sign-in.** Without it, the agent keeps the hedge and holds; it never closes the short while spot it cannot swap back is still in the account. Reason: closing the short alone would leave the user long and unhedged, and withdraw is USDC-only once the agent is `stopped` (deploy-builder section 4). After a good verify, Stop runs as usual (close the short, swap collateral to USDC, cancel orders). Revoke stays available at any time, as now.
  - The Neutral Carry spec owns the details.
- **Revoke, and withdraw with revoke:** once the confirm marks the agent `stopped`, the plane calls Phoenix logout for the session and deletes the row.
- **4lpha logout** does not end the Phoenix session. The agent keeps running when the owner closes the tab.

## 6. What the token can and cannot do

- On Phoenix's public API, an owner session opens these routes: `/v1/ix/swap`, notifications, the deprecated referral activation, logout and price history (OpenAPI, 2026-12-04). None of them moves funds without an on-chain signature.
- Someone who holds the plane's database and `PHOENIX_SESSION_KEY` can build swap transactions for the owner. Those transactions still need the agent's Privy signature and pass the Privy policy. The policy and Phoenix bound such a swap only by its min out (G4: "code bounds slippage; the chain does not").
- The Privy agent policy is unchanged. The agent signs no message (ruling of 2026-12-04). The owner signs Phoenix's message from Solflare.

## 7. Tests (offline)

- **Message check:** each malformed message is refused (wrong line 1, wrong wallet, extra line, expiry too far).
- **Verify:**
  - a bad signature, a signature over other bytes, and another wallet's signature are refused;
  - an expired nonce answers 410, and a replayed nonce answers 401.
- **Storage:**
  - the encrypt and decrypt round trip works;
  - a row moved to another owner fails to decrypt because of the AAD;
  - no token appears in logs or responses (snapshot the responses and the logger).
- **Refresh:**
  - two concurrent refreshes for one owner make exactly one Phoenix call;
  - a failed write after a rotation leads to `lost`;
  - each terminal error leads to `lost`, and the agent goes to `held` with `phoenix_session_lost`.
- **Deploy:**
  - refused with `phoenix_session_missing`, and refused on the memory store;
  - Grid deploys without a session.
- **Revoke:** logout is called and the row is deleted.
- **Swap request:** it always carries the owner as `authority`, the agent as `positionAuthority`, and indexes 0 and 0.

## 8. Live check (the operator's go, after the review)

One small round:
1. Sign in through the web app with Solflare, then sign Phoenix's message.
2. Deploy at 2 to 3 USDC. Compare the landed start transaction's message hash with the prepared one: this answers G2's open question (does Solflare rewrite the transaction).
3. One agent swap built with the stored session and signed through Privy under policy `h64zijwojp5b397wp6elnv8o`.
4. Sign in on phoenix.trade with the same wallet, then force a plane refresh and one more swap build. If the plane's session died, Phoenix keeps one session per wallet, and the agent would lose its swaps whenever the user opens phoenix.trade or Solflare's in-wallet perps. That would change this spec.
5. Withdraw with revoke, then confirm that the session row is gone.

This closes the gap G6 left open: a real swap signed through Privy.
