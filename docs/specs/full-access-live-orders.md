# Full access with live orders (v0.2, ruled)

Status: **ruled 2026-12-06 by the operator as ruling 12 in `CLAUDE.md`, with the caps in section 4 as written.** Web side built behind `SIGMA_LIVE_ORDERS` (off by default): live drafts, caps, the send-once call to the plane, status, card and popup. Not built: the plane endpoints (section 6) and the one-time delegation step in the web, which needs the full-chain transaction check before the owner signs. A FULL CHAIN review is still required before any live use.

## 1. What the user gets

In full access, a typed order such as "long $50 SOL 3x" is placed on Phoenix with real funds, with no button and no wallet popup, as long as the account has the margin and the order passes every cap.

The user signs once, when they turn live full access on: one Solflare transaction that makes their Sigma key the `position_authority` of their Phoenix account (`DelegateTrader`, the same instruction gates G2 and G3 passed live). After that, every chat order is signed by the Sigma key, not by Solflare. This is how Bankr-style agents work: the agent's own server wallet signs, the user's wallet never pops up per trade.

No design can place an order from the user's own Solflare wallet with zero clicks: a browser wallet always asks. The one-time delegation is what removes the per-order click.

## 2. What the Sigma key can and cannot do

- Can: place, cancel and close orders and stops in the owner's main Phoenix account (G3).
- Cannot: withdraw, transfer or move value out (G4: 9 blocked, 2 capped at Flight's 10 bps on-chain cap).
- Privy policy as in G6 (Phoenix and ComputeBudget only, no plain transfer), owned by a separate key quorum.
- Revoke is one button at all times (`DelegateTrader` back to the owner) and is part of withdraw (ruling 9).

Worst case of a parser bug or a compromised server: bad trades up to the caps in section 4, not theft.

## 3. Flow

1. Web (code, not the LLM) parses the user's own text of this turn into fields (`lib/copilot/order/parse.ts`). Every number must come from the user; a number code cannot place stops the order (`number_not_understood`).
2. Web sends the fields to the plane: `POST /v1/sigma/orders` with the owner session, `{ turnId, fields, userText }`.
3. The plane recomputes everything (size in lots, entry, stop and take-profit triggers, liquidation, margin, fees), applies the manual-order rules and the caps, signs with the Sigma key plus the fee payer, sends once, and reconciles from the chain before any resend.
4. The chat card shows the code-computed numbers, the fill and the Solscan link.

## 4. Caps (code, plane constants; values are the operator's)

| Cap | Proposed |
|---|---|
| Margin per order | 100 USDC |
| Leverage | 5x, or the market maximum if lower |
| Markets | SOL, BTC, ETH, HYPE only |
| Orders per day | 20 |
| Daily realized loss stop | 10 % of account equity, then live full access turns off |
| Stop loss | required on every auto order; default 10 % against entry if the user gave none (shown on the card) |
| Slippage | bounded from the mark price, as in the G3 checks |
| Kill switch | global, plane-side |

Auto placement is refused (the card asks instead) when: any field is missing or ambiguous, a number is not understood, the market data is stale, or a cap would be crossed.

## 5. Conflicts with current rulings

- **Ruling 11** ("the owner's Solflare signs every order, never automatically, no one-click orders"): replaced for live full access only. Manual mode keeps ruling 11 unchanged.
- **Ruling 7** (one agent per user in the main account; manual orders locked while an agent runs): live full access and a strategy agent cannot share the account. Proposal: live full access is available only while no strategy agent is active; deploying a strategy turns it off.
- Default stays off (fail closed). Turning it on always needs the one-time signature; "Don't show this again" never grants it.

## 6. Contract request (plane owns `docs/API.md`)

- `POST /v1/sigma/delegate/prepare` and `/confirm`: the one-time `DelegateTrader` transaction to the user's Sigma key.
- `POST /v1/sigma/orders`: place one chat order with the Sigma key (section 3); refuses with a code and the nearest valid value.
- `GET /v1/sigma/status`: delegated or not, caps used today, off reason.
- `POST /v1/sigma/revoke/prepare`: owner-signed revoke.

## 7. Web work once ruled

- Full access popup gains a "Live (real funds)" step with the one-time Solflare signature.
- `OrderCard` `execution: "live"`; `pickAutoStep` allows live only when the plane reports the delegation active.
- Web flag `SIGMA_LIVE_ORDERS` off by default.

## 8. Tests before live

Offline: parser cases (including "x3", "3 x", ambiguous text), cap refusals, no auto order on any error. Live: one order at 20 USDC or less with the operator's go, then revoke (G7).
