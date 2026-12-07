# Full access on every active market (v0.1, amends `full-access-live-orders.md`)

Status: operator ruling of 2026-12-07 (relayed by the colleague, recorded in `.agents/HANDOFF.md`, Fable entry of 2026-12-07, and in `.agents/HOTFIX-PROPOSAL-copilot-feedback.md`). This file amends section 4 of `docs/specs/full-access-live-orders.md` (ruling 12); the operator can fold it in. Build level: full chain. Author: Opus. Independent reviewer: Fable.

Review (Fable, 2026-12-07): **pass**. Checked: the diff touches validation and copy only (no signing or sending code); the fixture-only refusal, the per-market leverage ceiling and the unchanged caps match this spec; tsc clean; 808 tests, 803 pass, 1 skipped, 4 known failures outside this change. Two notes for the operator, not blockers:
1. Behavior change: when the live market list cannot be read, live orders are refused on every market, including SOL, BTC, ETH and HYPE, which previously always passed. This is the fail-closed reading and the reviewer endorses it.
2. Open spec question: with the ruled 10 % default stop, an order above roughly 5x to 10x with no explicit stop is refused because the default stop would sit past liquidation. Keeping the ruled default is correct; whether to add a leverage-adjusted default is the operator's call.

## 1. What changes

| Cap (ruling 12, section 4) | Before | Now |
|---|---|---|
| Markets | SOL, BTC, ETH, HYPE only | Every active crypto market on Phoenix |
| Leverage per order | 5x, or the market maximum if lower | The market's own maximum, from Phoenix market metadata |

The market list is the one the Trade screen uses: `phoenixTradeMarkets` in `web/lib/market/phoenix.ts` (active, asset class crypto, with stats), read through `web/lib/copilot/markets.ts`. Max leverage is the first leverage tier of that market (BTC 40x, SOL and ETH 25x, HYPE 10x, most others lower).

## 2. What stays exactly as ruled

- Margin per order: 100 USDC.
- Orders per day: 20. Daily realized loss stop: 10 % of account equity, then live full access turns off. Both are counted and enforced by the plane.
- A stop loss on every live order; 10 % against entry when the user gave none, shown on the card.
- Slippage bound from the mark price; global kill switch (plane).
- Fail closed: off unless `SIGMA_LIVE_ORDERS=1` and `PLANE_URL` are set and the plane reports the delegation. "Don't show this again" never grants it. Revoke always visible.
- Every number from code (parser, `computeOrder`); a number code cannot place stops the order.
- Not changed: manual mode (ruling 11: the owner's Solflare signs every order), the owner-signs rule everywhere outside live full access, the one-time delegation flow and its transaction check, ruling 7 (no live full access while a strategy agent runs).

## 3. Web checks before sending (advisory)

Run when the draft is built and again, on fresh data, just before `POST /v1/sigma/orders`:

1. The symbol is an active market in the live Phoenix market list (the same source as the Trade screen). If that list could not be read live (only the offline fixture is available), refuse: "The Phoenix market list is unavailable right now. Nothing was placed."
2. Leverage is at most that market's `maxLeverage` (checked in `computeOrder` against the market terms, and again against the live list's metadata).
3. Margin is at most 100 USDC.
4. A stop loss is present, or the 10 % default is added and shown. With high leverage the default stop can sit past the estimated liquidation; `computeOrder` then refuses with `stop_beyond_liquidation` and the nearest valid stop, and nothing is sent.
5. Any missing field, number not understood or stale market data: a card asks, nothing is sent.

The web check is advisory: it explains refusals before anything leaves the browser's session. **The plane is the enforcer.**

## 4. Plane dependency

`POST /v1/sigma/orders` must accept the same market set and enforce the same caps server-side (per-market max leverage, 100 USDC margin, 20 a day, daily loss stop, mandatory stop, kill switch). Until the plane changes, its old four-symbol allowlist refuses other markets. The web then shows the plane's refusal message as returned, marks the draft "rejected", and does not retry or resend. A refusal before signing frees the draft to be placed again by the user. A timeout is reported as "unknown", never resent (hard rule: reconcile first).

## 5. Risk

Higher leverage ceilings (up to 40x on BTC, 25x on SOL and ETH) put the liquidation price much closer to the entry, and long-tail markets are thinner and move faster. The mitigations are the 100 USDC margin cap (the most one order can lose), the mandatory stop loss (refused when it would sit past liquidation), the 20-orders-a-day cap and the 10 % daily loss stop. The card always shows leverage, the estimated liquidation price and the loss at the stop in USDC before the order is placed.

## 6. Test plan

Offline (web, `vitest`):
- A live order on an active market outside the old four, without spot collateral (DOGE), passes the web checks when the flags are on.
- Unknown or inactive symbol: refused. Market list only from the fixture: refused.
- Leverage above the market maximum: refused for a live order (and for paper).
- Margin above 100 USDC: refused.
- No stop given: the 10 % default is added and flagged.
- Flags: off by default, off with only one of `SIGMA_LIVE_ORDERS` and `PLANE_URL`.
- A plane refusal (old allowlist) is shown verbatim and not retried.

Plane (operator): the same cases against `POST /v1/sigma/orders`. Live: one order at 20 USDC or less on a non-collateral market with the operator's go, then revoke.
