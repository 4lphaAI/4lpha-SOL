# 4lpha on Solana: hackathon, agent-wallet and perps-venue research

Researched 2026-12-02 from live pages. Every claim carries a source URL or "unverified". Where I computed something myself (for example from a public API), the note says so.

**Bottom line**
- **Venue:** Phoenix perps. It is a judging partner, it lets the owner give an agent key **position authority** (the key can trade; withdrawals stay with the owner's wallet), and its "Flight" builder codes let 4lpha take a fee on each trade.
- **User's wallet:** the user keeps their normal **Solflare** or Phantom wallet. Solflare is also a judging partner.
- **Agent key:** one per user, held in a **Privy server wallet** with a program allowlist.
- **Fallbacks:** Velocity (the relaunched Drift fork, which has the same delegate model) and Bullet (ex-Zeta).
- **Caveat on Phoenix:** the withdraw instructions are owner-only per the SDK and docs. But the SDK lets the order signer route through any Flight builder with a fee override up to 100%, and no user-approved cap is documented. Treat "cannot extract value" as **unverified** until the section 3 day-1 checklist passes.
- **Changes since mid-2025 that the team may not know about:**
  - Drift was drained on 2026-04-01 and relaunched as **Velocity**.
  - Flash Trade and Adrena are shut down.
  - Switchboard shut down in September 2026.
  - Pyth's Hermes API now needs a paid key.
  - Solana Agent Kit's perps actions are stale.

---

## 1) Hackathon facts

Unless noted, the source is https://hackathons.solana.com/hackathons/perps-and-prediction-markets (HP).

**Event**
- **Organizer:** Solana Foundation, on its self-serve platform hackathons.solana.com, which launched 2026-09-11 [HP; https://solanacompass.com/news/solana-foundation-launches-hackathonssolanacom-a-self-serve-builder-competition-hub].
- **Status on 2026-12-02:** live, about 1,283 registered and 51 submissions [HP].

**Dates**
- **Build start:** builds opened 2026-12-01, a one-week build [https://solanacompass.com/news/solana-perps-and-prediction-markets-hackathon-offers-51k-as-superteam-and-coingecko-open-the-long-tail-hackathon; https://hackathons.solana.com/hackathons]. The generic how-it-works page says 14 days [https://hackathons.solana.com/how-it-works]; for this event, 1 Dec is what the news report gives.
- **Submissions close:** Tue 2026-12-08, 4:00pm ET. This is a hard deadline: "Late submissions aren't accepted" [HP; https://hackathons.solana.com/how-it-works].
- **Judging:** through 2026-12-15. Winners are announced on the site [HP].

**Prizes**
- **Total:** $51,000. This is a $50,000 main track (Solana Foundation) plus a $1,000 Spark bounty [HP].
- **Main track:** 1st $9,900 · 2nd $9,000 · 3rd $8,500 · 4th $8,000 · 5th $7,500 · 6th $7,100 [HP].
- **Focus areas** (themes only; they carry no separate prizes):
  - Perpetuals
  - Prediction markets
  - Trading: "terminals, aggregators and routers, bots and agents, mobile trading". 4lpha fits here.
  - Infrastructure
  - Consumer: social and copy trading [HP]

**Judging (main track)**
- The test: "could this be a real product that people will actually use?" Judges look at a real user and problem, a working end-to-end demo, a reason to be on Solana, and execution quality [HP].
- **Extensions of existing projects are scored only on what was built during the hackathon** [HP]. 4lpha should document its Solana delta explicitly.
- Judges are picked by the Solana Foundation and score each project 1–10 [https://hackathons.solana.com/how-it-works].
- **Judging partners:** World, Phoenix and Solflare [HP].

**Submission requirements**
- Register. One submission per team.
- At least one link: GitHub, a live demo, or a video.
- Invite teammates on the submit form. Edits are allowed until close.
- If extending a project, describe what was added. Open-source components are fine if disclosed [HP].
- Optional fields:
  - Repository (open source is not required)
  - Live demo "deployed to devnet or mainnet" (mainnet is not required)
  - Pitch video, 3 min max
  - Technical video, 5 min code walkthrough
- Projects stay private until after judging [https://hackathons.solana.com/how-it-works].
- **Eligibility:** "for everyone". KYC and country restrictions are not stated (unverified) [https://hackathons.solana.com/how-it-works].
- **Payouts:** the Solana Foundation contacts main-track winners. Sponsor bounties pay out of onchain escrow to the winner's wallet [https://hackathons.solana.com/how-it-works].

**Discrepancies (recorded, not resolved)**
- On 2026-09-12, Solana Compass said the event would launch 18 Sept with $100K. The live page says $51K with a Dec 8 deadline [https://solanacompass.com/news/solana-foundation-launches-hackathonssolanacom-a-self-serve-builder-competition-hub].
- The index says "3 tracks". The page shows one main track, one $1K bounty and two RPC perks that are not judged [https://hackathons.solana.com/hackathons].
- solana.com/prediction-markets-hack ($30K) is a different, earlier event [https://solana.com/prediction-markets-hack].

---

## 2) Sponsors and partners

| Name | Role | Bounty / side-track | Prize | What they want | How 4lpha could use it |
|---|---|---|---|---|---|
| **Solana Foundation** | Organizer; funds the main track | Main track | $50K over 6 places (above) | A real product people use, a working end-to-end demo, a reason to be on Solana [HP] | The main target. Pitch: an agent trades Phoenix perps from the user's own Solflare wallet through an onchain delegate; it can trade but not withdraw. |
| **Phoenix** (Ellipsis Labs) | Judging partner [HP] | None | None | Not stated. Phoenix runs builder codes ("Flight") for "a trading app, terminal, bot, or agent" [https://docs.phoenix.trade/builder-codes.md] | **Primary venue** (section 4). It has native position-authority delegation and Flight fees. Building on a judge's venue helps. |
| **Solflare** | Judging partner [HP] | None | None | Not stated. Solflare has in-wallet perps routed to Phoenix (since about Aug 2026) [https://solanacompass.com/news/solflare-adds-native-phoenixtrade-perps-giving-users-65-leveraged-markets-inside-the-wallet; https://help.solflare.com/en/articles/16198174-getting-started-with-solflare-perps] | Make Solflare the demo wallet. The user signs the one-time delegate transaction and any revoke with Solflare. Solflare has no agent or delegation SDK of its own (section 3). |
| **World** (world.xyz) | Judging partner [HP] | None | None | A Solana prediction market, launched inside Phantom on 2026-07-01. It settles in Phantom's CASH stablecoin and resolves through Chainlink [https://theblock.co/news/business/2026-07-01-solana-based-prediction-market-app-on-phantom-wallet-launches-406900; https://thedefiant.io/news/markets/world-xyz-opens-solana-prediction-market-to-1m-person-waitlist-with-chainlink-powering-resolution] | No public trading API found (unverified), so it does not fit a perps agent. Mention it only as a future "event-hedge" mode. |
| **Spark / $PREDICT pm-AMM** | Sponsor bounty [HP] | "Best use of the pm-AMM" | **$1,000 investment, not a grant**, plus Spark help raising up to $25K on Backable. No winner if no entry qualifies [HP] | The pm-AMM must be **core, not a side feature or mock**. Traction carries the most weight. Needs working code, a public repo and a demo [HP]. The program `GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y` is the same on devnet and mainnet; SDK `@pm-amm/sdk`; 2% fee; a central authority resolves markets; "trust-based proof of concept" [https://predict-pm-amm.dev/] | **Poor fit.** It only makes sense if 4lpha adds a prediction-market agent mode built on the pm-AMM. Skip unless time is left over. |
| **Helius** | Sponsor perk, not judged [HP] | Free RPC | Developer plan ($49/mo value) free for **1 month**. Claim by signing up, then Telegram @bradyowen [HP] | Mention Helius in the submission if it helped [HP] | Use it for RPC, Sender (transaction landing), the Priority Fee API and webhooks (section 5). |
| **OrbitFlare** | Sponsor perk, not judged [HP] | Free RPC | Developer plan ($49/mo value) free for **1 week**. Claim through a Discord ticket [HP] | Mention OrbitFlare if it helped [HP] | Backup RPC or gRPC. Not needed if Helius is used. |
| *Adjacent:* **CoinGecko API + Superteam "Long Tail"** (a separate hackathon) | Not part of this event | Tracks include **"AI agents"** and **"Trading and financial markets"** | $25K USDC plus CoinGecko API plans over 20 winners. Deadline 2026-12-15 23:59 UTC [https://solanacompass.com/news/solana-perps-and-prediction-markets-hackathon-offers-51k-as-superteam-and-coingecko-open-the-long-tail-hackathon; https://superteam.fun/earn/hackathon/long-tail/] | A working Solana product using CoinGecko data. Any screen showing the data must say "Data by Coingecko API". Leaked API keys disqualify. The Analyst plan is free until Dec 31 [same sources] | A possible second submission if CoinGecko is a real data source for the agent. **Whether double entry and prior work are allowed is unverified** (FAQ answers did not load). |
| *Adjacent:* **Frontier Traders Season 1** (a Solana Foundation rewards season) | Not a bounty | Perps volume on Phoenix and Solflare | $1M+ in rewards, opened 2026-09-23 [https://solanacompass.com/news/frontier-traders-season-1-opens-with-1m-in-perps-rewards-on-phoenix-and-solflare] | Volume on Phoenix | A user hook: agent volume on Phoenix *may* earn users rewards. Unverified whether delegated or Flight-routed volume counts, or whether the season is still running. |

---

## 3) Agent wallet comparison

**Key discriminator.** Withdraw usually lives in the *same program* as place-order. A program-ID allowlist alone therefore does not stop withdrawals. What counts is instruction-level filtering, or delegation built into the venue.

**Who is a sponsor.** None of these wallet vendors is a sponsor. Solflare is a judging partner.

Dev-effort figures are estimates for a team with 6 days.

| Wallet | Custody model | Restrict to one program? | Instruction/account-level (can block withdraw in same program)? | Amount/size limits | Revoke | Dev effort | Cost | Maturity / notes | Sources |
|---|---|---|---|---|---|---|---|---|---|
| **Venue-native delegate** (Phoenix position authority; Velocity and Bullet delegates) | The user keeps their own wallet. The agent holds only a delegate key | Yes, by construction | **Yes, enforced by the venue** (per docs and SDK). **Phoenix:** the owner signs `DelegateTrader`; the delegate signs orders; all withdraw variants need the trader's authority. *But the Flight builder-fee override path is an open question (see below).* **Velocity:** the delegate cannot withdraw or borrow. **Bullet:** delegates "can only trade" | Venue-level margin only; caps must live in 4lpha's agent | Owner signs a reset (Phoenix: set authority back to own wallet; Velocity: `PublicKey.default`) | 0.5–1 day | Free | **Phoenix:** docs plus SDK (MIT, pushed 2026-12-01). **Velocity:** relaunched Sept 2026. **Bullet:** live | https://docs.phoenix.trade/sdk/accounts.md · https://github.com/Ellipsis-Labs/rise-public (rust/ix/src/delegate_trader.rs, withdraw_funds.rs) · https://docs.velocity.exchange/protocol/getting-started/delegated-accounts · https://tradingapi.bullet.xyz/docs/delegate-accounts.html |
| **Privy** (server wallets; signers on user-owned embedded wallets) | Keys in a TEE; owned by Stripe since Jun 2025 | Yes (`programId`) | **Yes**, through `solana_instruction_data` with an **Anchor ≥0.30 IDL** (instruction_name, discriminator, args, named accounts). Limits: IDL ≤32 KB; enums, vectors and floats can't be compared; no template variables. **Phoenix programs are not Anchor**, so for Phoenix use a program allowlist only (an IDL would have to be hand-built; unverified) | Per-transaction amounts and argument caps, plus a time window. Cumulative limits are EVM-only (per subagent reading of docs) | User calls `removeSigners`; time-window policy | 1–2 days (TypeScript/REST) | Free up to 499 MAU and 50K signatures/month | 75M accounts. Aug 2026 Metabase vendor breach exposed emails only. Phoenix supports "Log in with Privy token" | https://docs.privy.io/controls/policies/example-policies/solana-idls.md · https://docs.privy.io/controls/policies/overview.md · https://privy.io/pricing · https://docs.phoenix.trade/api/auth/log-in-with-privy-token.md · https://privy.io/blog/post-mortem-on-august-6-2026-metabase-security-incident |
| **Turnkey** | Secure enclaves. Server wallet, or a "delegated access" user inside the end user's sub-organization | Yes (`solana.tx.program_keys`) | **Yes.** IDL-parsed instruction name, args and accounts, **plus raw `instruction_data_hex` and account-key checks**, so it can match Phoenix's first-byte discriminants without an Anchor IDL | Per-transaction caps; time field | Delete the delegated-access user (inferred) | 1.5–3 days | 25 free signatures/month, then $0.10 each (Pro $99/mo plus $0.05). **Expensive for 24/7 agents** | No incidents found | https://docs.turnkey.com/concepts/policies/examples/solana · https://docs.turnkey.com/concepts/policies/smart-contract-interfaces · https://turnkey.com/pricing |
| **Coinbase CDP** Server Wallet v2 | Coinbase-managed | Yes | **Partly.** `solData` with an Anchor ≥0.30 IDL matches instruction names and primitive args only. Server (API-key) wallets only; user-owned embedded wallets get program-ID checks only | `solValue`, `mintAddress` | Delegation `expiresAt`; `useRevokeDelegation` | About 1 day | 5K operations/month free, then $0.005 | Mature | https://docs.cdp.coinbase.com/server-wallets/v2/using-the-wallet-api/policies/solana-idl-policies · https://docs.cdp.coinbase.com/server-wallets/v2/introduction/pricing |
| **Swig** (anagrambuild) | Onchain smart-wallet PDA; root can be the user's Phantom or Solflare key | Yes (`Program*` actions) | **No instruction-data filter** | **Best onchain caps:** SOL/token limits, recurring limits, destination limits; `Ed25519Session` expiry | Root removes the authority, onchain | 2–4 days. A PDA owner must be accepted by the venue via CPI (unverified for Phoenix) | Free (rent and fees only) | Audited by Accretion (2025) and Halborn (Aug 2026) | https://github.com/anagrambuild/swig-wallet |
| **Squads Smart Account** policies / Grid | Onchain PDA | Yes | **Yes, onchain** (`ProgramInteractionPolicy`: bytes at offset, accounts). But **no public TypeScript SDK for policies**, and the published IDL is out of date | `SpendingLimitV2` | Settings authority | 5+ days. Not workable now | Free | Audited by OtterSec and Certora (policy-code coverage unverified). The Drift hack went through a Squads multisig by social engineering, not a program bug | https://github.com/Squads-Protocol/smart-account-program · https://squads.xyz/blog/squads-smart-account-program-live-on-mainnet |
| **Crossmint** | Smart wallet on Squads | No | **No.** "The only supported scope type is `transfer`" | Per-token limit with interval | `expiresAt` | Not applicable | unverified | Delegated signers since Feb 2025 | https://docs.crossmint.com/wallets/guides/signers/scopes.md |
| **Para** | MPC (unverified) | Target-level | **No.** Guardrails apply only to app-owned or unclaimed wallets | Windowed limits | Disable policy | Not applicable | unverified | | https://docs.getpara.com/v3/rest/permissions |
| **Phantom** (Connect / Server SDK / MCP) | TEE KMS | unverified | Not documented. The Server SDK is experimental and needs a partnership | - | - | Not available | - | Phantom MCP trades Hyperliquid perps, not Solana venues | https://docs.phantom.com/sdks/server-sdk · https://docs.phantom.com/phantom-mcp-server/perps |
| **Solflare** (judging partner) | Self-custody user wallet | - | No embedded, agent or delegation product. Its AI assistant needs manual confirmation | - | - | 0.5 day (wallet adapter) | Free | Phoenix-powered in-wallet perps | https://docs.solflare.com · https://github.com/solflare-wallet/solflare-sdk · https://help.solflare.com/en/articles/16198174-getting-started-with-solflare-perps |
| **Lit Vincent** | PKPs; permission contracts on Base | unverified | unverified (Solana listed as "what's next") | Policies | Yes | 3+ days | - | Early access (2025) | https://spark.litprotocol.com/vincent-early-access-now-live/ |
| **Dynamic** | MPC; delegated access | unverified | unverified | unverified | Yes | About 2 days | - | | https://dynamic.xyz/docs/overview/agents/overview |
| **MagicBlock / Gum session keys** | Ephemeral key plus onchain session token | Only if the target program integrates the crate | Same | Top-up amount | Expiry | Not applicable (no perp venue integrates it) | Free | | https://docs.magicblock.gg/pages/tools/session-keys/integrating-sessions-in-your-program |
| **SendAI Solana Agent Kit** wallets | Adapter layer: `KeypairWallet` or any wallet adapter; examples for Privy, Turnkey, Crossmint, Para, Phantom | Inherits | Inherits | Inherits | Inherits | - | Free | SAK 2.0.10 (2025-09-24) is stale; its perps tools target Drift and Adrena, both dead | https://github.com/sendaifun/solana-agent-kit · https://registry.npmjs.org/solana-agent-kit |
| Magic, Fireblocks, Openfort, thirdweb, Ika, Solana Developer Platform | unverified | | | | | | | | https://platform.solana.com/docs/wallet-operations/policies (returned 429) |

### Pick

**The scoped permission comes from the venue, not from a policy wallet.**

1. The **user keeps Solflare** (or Phantom) as the owner of their Phoenix trader account.
2. In the 4lpha UI the user presses Deploy and signs one `DelegateTrader` transaction. It sets `new_position_authority` to a **per-user agent key** [https://github.com/Ellipsis-Labs/rise-public/blob/master/rust/ix/src/delegate_trader.rs].
3. Withdrawals keep requiring the owner. The Phoenix docs say the design keeps "collateral withdrawals controlled by the user's authority wallet", and the SDK's `withdraw_funds` requires the trader authority as signer [https://docs.phoenix.trade/sdk/accounts.md; rust/ix/src/withdraw_funds.rs].
4. To revoke, the user signs `DelegateTrader` with their own wallet as the new position authority.

**Where the agent key lives:** a **Privy server wallet** per user. It is free at hackathon scale and simple in TypeScript.
- **Policy:** allow only the Phoenix program `EtrnLzgbS7nMMy5fbD42kXiUzGg8XQzJ972Xtk1cjWih` [rise-public rust/ix/src/constants.rs], plus the Flight program, plus ComputeBudget. Add a time window.
- **Owner:** make the wallet's owner a separate key quorum, so a compromised server cannot rewrite the policy (subagent reading of https://docs.privy.io/controls/policies/overview.md).
- **Alternative:** Turnkey, if byte-level discriminator rules are wanted (raw `instruction_data_hex`). At $0.10 per signature it is expensive for a 24/7 agent.

### How far "cannot withdraw" is verified on Phoenix

I read the Rise SDK source at https://github.com/Ellipsis-Labs/rise-public (rust/ix/src). The on-chain program is not public, so every line below is an SDK or doc statement, not a program audit.

**Direct withdrawals: blocked**
- `withdraw_funds`: "The trader's authority (wallet) - must sign."
- `withdraw_native_sol` and `withdraw_spot`: "A position authority cannot sign this instruction."

**Collateral transfers: internal only**
- `transfer_collateral`, `transfer_spot` and `transfer_native_sol` take an optional permission account for a "secondary position authority".
- Per the module docs, they move collateral between the *same owner's* subaccounts (cross to isolated, child to parent).

**Swaps: the user can switch them off**
- A position authority can sign `SwapNative`, a swap through an external venue, unless the trader's opt-out preference bit is set. With the bit set the program rejects it with error `AuthPositionAuthoritySwapDisabled`.
- **Set that opt-out at Deploy**, so a compromised key cannot sandwich the user through swaps.

**OPEN RISK: Flight builder fee**
- The Flight proxy instruction takes `builder_authority` as **read-only**, so the builder does not sign.
- The order signer, which can be the position authority, picks the builder and can set `fee_bps_override`. The SDK bounds it at `MAX_FEE_BPS_OVERRIDE = 10_000` (100%).
- On a position-authority path the fee moves through `AuthorizedTransferCollateral` [rust/ix/src/flight/proxy_instruction.rs].
- The docs state no fee cap and no end-user approval step [https://docs.phoenix.trade/builder-codes.md].
- **Unless the Flight program caps fees on-chain (unverified), a stolen delegate key could route orders through an attacker-registered builder at a huge fee. That is an exfiltration path.**
- Velocity and Pacifica make the user approve a maximum builder fee. Phoenix, as far as the docs show, does not.

**Escrow: not checked**
- `CreateEscrowRequest`, `AcceptEscrowRequest` and `UpsertEscrowRequest` move cash between traders.
- A position-authority PDA can sign the *receiving* side (CHANGELOG v0.9.3).
- Whether a position authority can create a *sending* request is unverified.

**Capability toggles: semantics unclear**
- The delegated-onboarding path (`OnboardTraderDelegated` / `SetTraderCapabilitiesDelegated`) has toggles: PlaceLimitOrder, PlaceMarketOrder, RiskIncreasingTrade, RiskReducingTrade, DepositCollateral, **WithdrawCollateral**.
- The SDK's default set enables **all** of them, including WithdrawCollateral [rust/ix/src/onboard_trader_delegated.rs].
- How they relate to the primary position authority is undocumented. This matters for option (b) in section 4 (embedded wallet, Flight onboarding).

**Day-1 checklist (mainnet at tiny size, or LiteSVM)**

With the delegate key, each of these must fail:
1. `withdraw_funds`
2. `withdraw_native_sol`
3. `withdraw_spot`
4. `WithdrawFundsWithFee`
5. A transfer to another owner's trader account
6. `CreateEscrowRequest` (sending side)
7. A Flight-wrapped order through a *different* builder with a high `fee_bps_override`
8. `SwapNative` with the opt-out bit set

**Then ask Phoenix (a judging partner) directly:**
- Is there an on-chain builder-fee cap, or a per-trader builder allowlist?
- Does the ToS §7.5(c) automated-access clause need written consent for 4lpha?

Until this is done, describe the guarantee as **"withdraw instructions verified owner-only in SDK and docs; other value-moving paths untested"**.

---

## 4) Perp venue comparison

**Where the numbers come from**
- **Volume and OI:**
  - Phoenix: computed by me from Phoenix's public API (`/v1/markets/stats/latest`, snapshot 2026-12-02 16:35 UTC; OI = OI × mark).
  - Others: DefiLlama snapshot 2026-12-02, fetched by a research subagent (https://defillama.com/perps/chain/solana). DefiLlama returned 403 to my own fetch, so I did not re-check them.
- **Sponsor status:** Phoenix is a judging partner. No other venue is a sponsor or partner [HP].

| Venue | Live mainnet | 24h vol / OI | Markets / max leverage | Order types | SDK / API | Delegated / agent trading | Builder / referral fee | Devnet / testnet | Geo restrictions | Incidents / risks | Sources |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Phoenix** (Ellipsis Labs) **(judging partner)** | Yes. Private beta Dec 2025, now public in app/web; no general-launch date found | **≈$25.7M / ≈$39.7M** (my computation). Top markets: BTC $6.1M, USDJPY $4.3M, ANT (Anthropic pre-IPO) $2.4M, SOL $2.1M | **115 markets:** 56 crypto, 52 equities/ETFs, 4 commodities, 3 FX. BTC 40x, ETH/SOL 25x, gold/silver 25x, big equities 20x, FX 100x, alts 3–15x. Taker 3.5 bps, maker 0.5 bps | Market, limit, post-only, IOC, FOK, reduce-only, **TP/SL triggers on mark price**, attached conditionals, TWAP (SDK). Cross and isolated subaccounts | **TypeScript `@ellipsis-labs/rise` and Rust `phoenix-rise`** (MIT, repo pushed 2026-12-01). REST + WebSocket (`perp-api.phoenix.trade`); public reads need no key; service-signature login for bots. No Python | **Yes, onchain "position authority".** The owner signs `DelegateTrader`; the delegate signs orders, stop-losses and conditionals; withdraw needs the owner. The TypeScript SDK has a documented "Position-Authority (Delegate-Signed) Orders" path that works with Flight | **Flight builder codes:** fee in bps set at registration, added on top of the base fee. Paid instantly for taker fills, T+1 for resting and conditional fills. **No user-approved builder-fee cap is documented**: the order signer can set `fee_bps_override` up to 10,000 bps per the SDK (see section 3 risk). **Default onboarding allowance is limited**; more via Discord. Flight in Rise is beta. Solflare charges "up to 0.085%" against a 0.035% base, which suggests about 5 bps of builder fee (inference) | **No public devnet documented.** LiteSVM local fixtures only. The SDK has a "beta" program ID `phDEVv…` (network unverified) | **ToS bars residents/citizens of US, Canada, UK**, plus sanctioned regions. ToS §7.5(c) forbids "robot… or other automated device" without written consent, so get Phoenix's written OK for 4lpha | No outage or exploit found. **No published perps audit** found as of Nov 2026; upgrade-key holder unconfirmed; ADL (auto-deleveraging); USDC withdrawal rate limits and queue; weekend gaps on stock perps | https://phoenix.trade/ · https://perp-api.phoenix.trade/v1/markets/stats/latest · https://perp-api.phoenix.trade/v1/view/exchange/markets · https://docs.phoenix.trade/phoenix/matching-engine/order-types.md · https://docs.phoenix.trade/sdk/rise.md · https://docs.phoenix.trade/sdk/accounts.md · https://github.com/Ellipsis-Labs/rise-public (ts/src/flight/README.md) · https://docs.phoenix.trade/builder-codes.md · https://docs.phoenix.trade/sdk/litesvm-testing.md · https://phoenix.trade/terms-of-service · https://solanacompass.com/projects/Phoenix |
| **Velocity (ex-Drift)** | Yes. **New program `vELoC1audYbSYVRXn1vPaV8Axoa9oU6BYmNGZZBDZ1P`.** Fork of Drift v2; whitelist removed about 2026-09-21; open about 2026-09-29. The Drift program is paused | **~$10K / ~$0.2M** (30d $11.5M) [DL via subagent]. Very thin | BTC/ETH/SOL 20x, HYPE 10x, ZEC (full count unverified). **USDT collateral** | Market (JIT auction), limit, oracle, trigger-market and trigger-limit (TP/SL), post-only | TypeScript `@velocity-exchange/sdk` 0.27.0 (npm 2026-10-26; docs still say 0.20.0). No Python. Swift signed-order API | **Yes, onchain subaccount delegate.** It can deposit, swap, and place/modify/cancel orders. It **cannot withdraw, borrow, close, or change the delegate** | Builder codes ≤1% on top of fees; whether switched on for mainnet is unverified. Referrals pay 10–20% of the referee's taker fee | **Yes:** devnet with the same program ID, dUSDT, and an SDK faucet. Whether devnet has fillers or keepers is unverified | Unverified (terms page returned 500) | **Drift drained 2026-04-01** (≈$280M; admin takeover via durable-nonce social engineering, not a contract bug). Rebranded 2026-07-01. Tether recovery about $127.5M. Claims paid just over 1% initially. OtterSec post-fork audit: 154 issues, none critical. Co-founder left 2026-09-29 | https://docs.velocity.exchange/developers/migrate-from-drift · https://docs.velocity.exchange/protocol/getting-started/delegated-accounts · https://docs.velocity.exchange/developers/builder-codes · https://www.theblock.co/news/regulation/2026-04-01-solana-trading-platform-drift-exploited-at-least-200-million-396107 · https://thedefiant.io/news/defi/drift-protocol-rebrands-to-velocity-dex-ahead-of-relaunch · https://solanacompass.com/news/drift-co-founder-cindy-leow-steps-down-hands-rebuilt-velocity-exchange-to-new-team |
| **Pacifica** | Yes, since Jun 2025. Off-chain matching, Solana settlement | **~$260M / ~$40M** (30d $9.8B) [DL via subagent]. **Largest Solana venue** | 69 markets. BTC/ETH 50x, SOL 20x, FX 50x, stocks 10x | Market, limit, stop-market, stop-limit, TWAP, scale, OCO, trailing, position TP/SL | REST + WebSocket (trading over WS too), **Python SDK**, MCP | **API Agent Keys** ("agent wallets") sign on behalf of the account; IP whitelist; revocable. **Whether agent keys can sign withdraw or transfer is undocumented** (the withdraw schema accepts an `agent_wallet` header), so assume they might (unverified) | **Builder codes:** the user approves `max_fee_rate`; each order carries `fee_rate`. Onboarding by contacting ops | Yes (test-api.pacifica.fi) | **US blocked by IP**, plus sanctioned countries | None found | https://docs.pacifica.fi/api-documentation/api/signing/api-agent-keys.md · https://pacifica.gitbook.io/docs/api-documentation/api/rest-api/account/request-withdrawal · https://docs.pacifica.fi/programs/builder-program.md · https://github.com/pacifica-fi/python-sdk · https://pacifica.gitbook.io/docs/trading-on-pacifica/overview |
| **Bullet (ex-Zeta)** | Yes. Mainnet 2025-09-29. A network extension that settles on Solana | ~$27M / ~$3M [DL via subagent] | **7 markets, all 20x** | TP/SL per its API guide (full list unverified) | **Binance-FAPI-compatible REST** + WebSocket; Rust and TypeScript/WASM SDKs | **Delegates "can only trade, they cannot deposit or withdraw."** Revoke is immediate. **Delegates are created only in the webapp** | **No builder codes.** Affiliate program needs approval | Yes (mock assets) | Starter repo says host "outside the US" (US likely restricted; unverified) | None found. **Runs its own hosted AI bots, a competitor** | https://tradingapi.bullet.xyz/docs/delegate-accounts.html · https://docs.bullet.xyz/exchange/help-center/delegate-accounts-and-api/how-to-create-a-delegate-account.md · https://docs.bullet.xyz/exchange/programs/affiliates.md · https://github.com/bulletxyz/bullet-bot-starter |
| **Jupiter Perps** (JLP and GUM order-book beta) | Yes. GUM "Beta" markets added 2026-09-22 | ~$170M / ~$70M [DL via subagent] | JLP: SOL/ETH/BTC up to 250x. GUM beta: JUP, HYPE, ZEC, BNB, NEAR and stock perps at about 20x | Market, limit, TP/SL (TP/SL on JLP markets only) | **"The Perps API is still a work in progress."** Integration is onchain via IDL, or `@jup-ag/cli` (`jup perps open … --dry-run`). The GUM REST API needs the wallet to sign every quote | **None.** Keepers fill onchain requests. GUM mentions session keys, but they are undocumented for the API | No perps integrator fee found (unverified) | GUM devnet host; JLP devnet unverified | Unverified. Jupiter Prediction blocks US and Korean IPs | None found | https://developers.jup.ag/docs/perps · https://docs.jup.ag/user-docs/trade/perps · https://docs.gum.ag/trading-api/overview · https://github.com/jup-ag/cli |
| **GMTrade** (GMX on Solana) | Yes. Mar 2025; renamed Nov 2025 | ~$200M / ~$150M [DL via subagent] | Pool-based; leverage falls as OI rises | Market, limit, TP/SL | Rust `gmsol-sdk` and CLI | **None documented** (unverified) | "Builder Fees" docs page returned 404 | Unverified | Unverified | Unverified | https://docs.gmtrade.xyz/ · https://docs.rs/crate/gmsol-sdk/0.9.0 |
| **BULK** | **Invite-only** mainnet since about 2026-09-05 (third-party source). Runs on its own network | ~$35M / ~$13M [DL via subagent] | 26 of 38 markets; BTC 40x | Limit, market, stop, stop-limit, TP, trigger, trailing | REST + WebSocket; `bulk-keychain` signing library (Node/Python/Rust) | Agent wallets trade for the master account. Whether an agent can sign external transfers is unverified | Builder codes 1–15 bps (live) | Yes (faucet) | Unverified | None found | https://docs.bulk.trade/api-reference/manageAgentWallet.md · https://docs.bulk.trade/bulk-exchange/builder-codes.md · https://cryptobriefing.com/bulktrade-launches-solana-perps-exchange/ |
| **Flash Trade** | **No.** Wind-down announced 2026-08-07; withdrawals only | - | - | - | - | - | - | - | - | Shut down | https://solanacompass.com/news/flash-trade-winds-down-solana-perpetuals-exchange-after-three-years-seeks-acquirer |
| **Adrena** | **No.** Maintenance mode from 2025-11-12; support ended 2026-08-27 | - | - | - | - | - | - | - | - | Shut down | https://solanacompass.com/projects/adrena |
| **Ranger Finance** | Perps router appears gone; docs cover only Earn vaults | - | - | - | No public perps API | - | - | - | - | It routed to Drift, Flash, Adrena and Jupiter, three of which are dead | https://docs.ranger.finance/llms.txt |
| **Drift (legacy)** | **Paused.** Do not build on it. `@drift-labs/sdk` last published 2026-05-11; driftpy 2026-02-18 | - | - | - | Frozen | - | - | - | - | See Velocity | https://docs.velocity.exchange/developers/migrate-from-drift · https://registry.npmjs.org/@drift-labs/sdk |

### Pick

**Primary: Phoenix.** It is the only venue that meets all four requirements:
- **Delegation:** native onchain agent delegation that cannot withdraw.
- **Liquidity and markets:** real flow (about $26M/day) and broad markets, including stocks, FX and pre-IPO.
- **SDK:** an actively maintained TypeScript SDK with a documented delegate-signed order path.
- **Revenue:** a working builder-fee program (Flight).

It is also a **judging partner**, and Solflare, another judging partner, already routes its in-wallet perps to it.

Costs and risks of Phoenix:
- No devnet: demo on mainnet with small size.
- ToS geo bans on the US, Canada and the UK.
- An automated-access clause that needs Phoenix's written consent.
- Flight is in beta, with a limited onboarding allowance.
- No published perps audit.

**Design note for a user who brings their own Solflare wallet.** Flight docs recommend *embedded wallets per user*, because external wallets share Phoenix trader state across every dapp [rise-public README]. For 4lpha this means the agent would share margin with any manual Solflare Perps positions. Two options:
- **(a) Hackathon option:** delegate on the user's own account and manage only the positions the agent opened.
- **(b) Later:** a dedicated user-owned embedded wallet (Phoenix supports Privy login) that the user funds from Solflare, with 4lpha as position authority.

Isolated subaccounts (one position each, own position authority) are another route. How "sync copies the parent's value" interacts with delegation is unverified [https://docs.phoenix.trade/sdk/accounts.md].

**Fallbacks**
- **Velocity:** same "delegate cannot withdraw" model, onchain, with devnet, a faucet and builder codes. But liquidity is about $10K/day, it carries post-exploit trust damage, and collateral is USDT. The order-flow model is close to Phoenix's, so it is a cheap swap if Phoenix fails.
- **Bullet:** delegates verified trade-only, a Binance-style REST API, and about $27M/day. But delegates are created only in the webapp, there is no builder fee, it has only 7 markets, and it competes with its own bots.
- **Pacifica:** best liquidity and API. It becomes the upgrade **only if** Pacifica confirms in writing that agent keys cannot sign withdraw or transfer. It also IP-blocks the US.
- **Avoid:** Jupiter Perps (no API, no delegation), GMTrade (no delegation documented), BULK (invite-only), and Flash, Adrena, Ranger and legacy Drift.

---

## 5) Other infra

**Oracles and prices**
- **Phoenix's own public API** is the simplest source for the agent. Mark price, candles, funding and order book, with **no key**: `/v1/market/{symbol}/mark-price`, `/v1/candles/{symbol}`, `/v1/funding/{symbol}/rates`, `/v1/view/orderbook/{symbol}` [https://docs.phoenix.trade/openapi/phoenix-public-api.json]. Phoenix TP/SL triggers on mark price [https://docs.phoenix.trade/phoenix/matching-engine/order-types.md], so use the venue's mark for risk logic.
- **Pyth:**
  - Hermes now needs an API key, "since August 26, 2026". The upgrade blog gives a different date, July 31 [https://docs.pyth.network/llms-price-feeds.txt; https://www.pyth.network/blog/the-pyth-core-upgrade]. The subagent got 401 on unauthenticated Hermes and Benchmarks calls.
  - Pricing per the plans page: Free (delayed), Plus $20, Premium from $119, Elite from $799 [https://app.pyth.com/plans]. The blog lists different tiers, so this conflicts.
  - Free path: **sponsored push feeds** read over RPC (1-minute heartbeat or 0.5% move), good enough for sanity checks [https://docs.pyth.network/pro/sponsored-feeds].
- **Switchboard: shut down.** Announced 2026-09-19; migration deadline 2026-09-25; Pyth and RedStone named as replacements [https://cryptobriefing.com/switchboard-oracle-shuts-down-migration/].

**Data and RPC**
- **Helius (sponsor perk):**
  - Developer plan $49: 10M credits, 50 RPS, webhooks.
  - **LaserStream is devnet-only on Developer.** Mainnet LaserStream needs Business, $499 [https://www.helius.dev/docs/laserstream].
  - **Sender** (multi-route transaction landing, no credits; a tip of ≥0.001 SOL for "Max" or 0.000005 SOL for SWQOS-only) is on all plans. Default limit is 5 sends per second [https://www.helius.dev/docs/sending-transactions/sender; https://www.helius.dev/pricing].
  - The Priority Fee API costs 1 credit per call [https://www.helius.dev/docs/priority-fee-api].
- **OrbitFlare (sponsor perk):** RPC in 11 regions, Yellowstone gRPC, Jetstream, Shredstream, and Apex transaction sending. Free tier 10 RPS; paid from $49 [https://orbitflare.com/].
- **Triton One:** Yellowstone gRPC pay-as-you-go ($0.08/GB streaming, $10 per million calls, $50 minimum deposit; no free tier) [https://triton.one/pricing].
- **Birdeye:** free Standard tier (1 rps) includes OHLCV. x402 pay-per-call at $0.003 in USDC on Solana via PayAI [https://data.birdeye.so/docs/guides/payment/pricing; https://data.birdeye.so/docs/agents/x402-agentic-payments].
- **CoinGecko / GeckoTerminal:** onchain OHLCV, up to 1000 candles per call. Analyst plan free to Long Tail registrants until Dec 31 [https://docs.coingecko.com/reference/pool-ohlcv-contract-address; https://solanacompass.com/news/solana-perps-and-prediction-markets-hackathon-offers-51k-as-superteam-and-coingecko-open-the-long-tail-hackathon].

**Agent frameworks**
- **Solana Agent Kit:** 2.0.10 (2025-09-24). `plugin-defi` has Drift, Adrena and Flash perps actions, all now dead venues. `solana-mcp` 1.0.1 dates from Apr 2025 [https://registry.npmjs.org/solana-agent-kit; https://registry.npmjs.org/@solana-agent-kit/plugin-defi].
- **ElizaOS** `plugin-solana` 1.2.6 has no perps [https://npmjs.com/package/@elizaos/plugin-solana]. The **GOAT SDK** repo is archived [https://github.com/goat-sdk/goat].
- **Recommendation:** 4lpha's own LLM tool layer (open/close/set-TP-SL/flatten), wrapping the Rise SDK. Jupiter publishes agent skills and an MCP for docs [https://developers.jup.ag/docs/ai/skills.md]. Third-party perps MCPs exist but are unaudited, for example the Toreva kit and perp-cli for Pacifica [https://mcpservers.org/servers/toreva/kit; https://mcp.so/servers/perp-cli].

**Payments, fees and identity**
- **x402 on Solana:**
  - Coinbase CDP facilitator: Solana mainnet and devnet, first 1,000 settlements per month free [https://docs.cdp.coinbase.com/x402/network-support].
  - PayAI facilitator [https://facilitator.payai.network/].
  - Faremeter (Corbits) [https://github.com/faremeter/faremeter].
  - `@x402/svm` 2.33.0, published 2026-12-01 [https://registry.npmjs.org/@x402/svm].
  - x402 is pay-per-call, initiated by the payer, so it does not suit subscriptions.
- **Solana Subscriptions & Allowances** program (`De1egAFMkMWZSN5rYXRj9CAdheBamobVNubTsi9avR44`): live 2026-06-02, audited by Cantina. It supports recurring pulls with per-period caps, which suits a 4lpha subscription or capped performance fee that is kept separate from the trading key [https://docs.chainstack.com/docs/solana-subscriptions-and-allowances; https://solana.com/news/subscriptions-and-allowances (429 to us)].
- **Primary revenue:** Phoenix Flight builder fees (section 4).
- **Agent identity** (4lpha used ERC-8004 on BNB):
  - Solana Agent Registry, described as "interoperable with ERC-8004" (snippet only, unverified) [https://solana.com/agent-registry].
  - SATI: Token-2022 identity, program `satiRkx…`; audit unverified [https://cdn.jsdelivr.net/gh/cascade-protocol/sati@main/SKILL.md].
  - Metaplex MPL Agent Registry [https://metaplex.com/docs/smart-contracts/mpl-agent].

**Prediction-market venues (brief)**
- **World:** a judging partner, but no public trading API found (unverified) [links in section 2].
- **Jupiter Prediction:** API in beta at `api.jup.ag/prediction/v1`, unsigned-transaction flow, **blocks US and KR IPs** [https://developers.jup.ag/docs/prediction.md].
- **DFlow** (tokenized Kalshi): every trading wallet must be KYC-verified via Proof [https://www.quicknode.com/guides/solana-development/3rd-party-integrations/kalshi-prediction-markets-with-dflow].
- **Spark pm-AMM:** see section 2.
- **Drift BET:** gone with the Velocity fork, which removed prediction markets [https://docs.velocity.exchange/developers/migrate-from-drift].

**Transaction landing for a 24/7 agent**
- Send routine orders through Helius Sender SWQOS-only plus a priority fee. Use Sender "Max" (Jito and others) for stop-loss or flatten-now exits [https://www.helius.dev/docs/sending-transactions/sender].
- Jito bundles take ≤5 transactions with a minimum tip of 1000 lamports [https://docs.jito.wtf/lowlatencytxnsend/].
- Phoenix stop-losses rest onchain as trigger orders on mark price [https://docs.phoenix.trade/phoenix/matching-engine/take-profit-stop-loss.md]. Exits then depend on Phoenix's trigger execution rather than on the agent being online. Who executes triggers, and how reliably, is unverified.

---

## 6) Recommendation and risks

### Stack

| Layer | Choice | Why |
|---|---|---|
| User wallet | **Solflare** (Phantom also works) | Judging partner. The user signs only Deploy (`DelegateTrader`), deposits, withdrawals and Revoke. |
| Scoped permission | **Phoenix position authority** | Enforced onchain: the delegate can trade, the owner withdraws. Revoke is one owner transaction. |
| Agent key custody | **Privy server wallet per user** | Program allowlist (Phoenix, Flight, ComputeBudget) plus a time window; the owner is a separate key quorum. Free tier covers the hackathon. Turnkey is the alternative if byte-level rules are wanted. |
| Venue | **Phoenix** primary; **Velocity**, then **Bullet**, as fallbacks | See section 4. Pacifica only if they confirm agent keys cannot withdraw. |
| Data | Phoenix public API (mark, candles, funding, book); Pyth sponsored feeds for sanity checks; CoinGecko if entering Long Tail | No paid keys needed. |
| RPC and landing | **Helius** (sponsor perk) with Sender plus the Priority Fee API; OrbitFlare as backup | Free for the hackathon window. |
| Revenue | **Flight builder fee** (start at about 5 bps, matching Solflare's apparent markup); optionally the Subscriptions & Allowances program for subscriptions | Per-trade revenue without touching user funds. |

### 6-day plan

- **Day 1:** go/no-go gate.
  - Onboard a test trader via the API and register a Flight builder.
  - Run `DelegateTrader`, then a delegate-signed market order, a stop-loss, and a reset.
  - **Run the section 3 checklist:** every withdraw variant, a cross-owner transfer, an escrow send, and a foreign-builder fee override must fail. Ask Phoenix about a fee cap and written consent.
  - If any step fails, switch to Velocity on devnet the same day.
- **Days 2–4:** agent modes on perps.
  - AI Trade: LLM long/short with mandatory TP/SL.
  - Grid on perps.
  - DCA into a leveraged long, capped.
  - Hard risk caps outside the LLM.
- **Day 5:** a dashboard (positions, PnL, margin health), plus Revoke and Flatten buttons.
- **Day 6:** submission.
  - Live mainnet demo at small size.
  - A 3-minute pitch and a 5-minute technical video.
  - A written "what we built during the hackathon" section, because the extension rule scores only new work.

### Bounties 4lpha can realistically stack
1. **Main track ($7.1K–$9.9K per place).** The only meaningful cash. The pitch matches "bots and agents" and the judges' venues.
2. **Helius / OrbitFlare perks.** Not prizes; credit Helius in the submission.
3. **Long Tail (CoinGecko + Superteam, deadline Dec 15).** A separate submission in the "AI agents" or "Trading" track, if CoinGecko data is real and double entry is allowed (unverified).
4. **Spark pm-AMM ($1K investment).** Only with a real pm-AMM agent mode. Low expected value; skip by default.

Ongoing upside: Flight fees, and possibly Frontier Traders rewards for users (unverified).

### Main risks
- **Builder-fee exfiltration on Phoenix (biggest open item).** Per the SDK, a position-authority-signed order can be wrapped through *any* registered Flight builder with a fee override up to 10,000 bps, and the builder does not sign. No user-approved cap is documented (section 3).
  - If the on-chain program does not cap it, a stolen delegate key could drain collateral as "fees".
  - The same holds for 4lpha itself, which would hold both the delegate and the builder role. That is an operator-trust issue judges may ask about.
  - **Mitigations:**
    - Get Phoenix to confirm an on-chain cap or a per-trader builder allowlist.
    - Register a fixed, low 4lpha fee and never use the override.
    - Keep the builder key fully separate from delegate keys.
    - In the Privy policy, deny the `proxy_instruction_with_fee_override` discriminant. This needs Turnkey-style raw-byte rules, or Privy raw-data support (unverified).
  - If none of these can be confirmed, Velocity (user-approved max builder fee ≤1%) is the safer fallback on this one axis.
- **Delegate key compromise.** A delegate cannot withdraw, but it can "trade the position badly" and burn margin: max leverage, churn fees, self-trade against a counterparty (the Velocity docs make the same point) [https://docs.velocity.exchange/protocol/getting-started/delegated-accounts]. Mitigations:
  - One key per user in Privy, with the policy owned by a separate quorum.
  - Per-user caps on leverage, size, daily loss and market allowlist, enforced in code and not by the LLM.
  - A kill switch, and a one-click owner Revoke.
- **Liquidation handling.** Every agent position must carry a resting onchain stop-loss (trigger on mark). Also:
  - Monitor margin through the API or Hawkeye, and de-lever before maintenance margin.
  - Account for ADL on winning positions, weekend gaps on stock perps (Phoenix uses its own book on weekends), and FX at 100x. Cap FX leverage well below that [https://solanacompass.com/projects/Phoenix].
- **Venue risk.**
  - Phoenix perps have no published audit (as of Nov 2026) and an unconfirmed upgrade-key holder. USDC withdrawals have rate limits and queues [https://solanacompass.com/projects/Phoenix].
  - The Drift exploit shows the admin and social-engineering vector. The lesson is to never sign durable-nonce transactions [https://www.theblock.co/news/regulation/2026-04-01-solana-trading-platform-drift-exploited-at-least-200-million-396107].
  - Velocity has very thin liquidity.
  - Flash and Adrena show that Solana perp venues can shut down. Keep the venue adapter swappable.
- **Regulatory and geo.**
  - Phoenix ToS excludes **US, Canada and UK** persons. Pacifica IP-blocks the US. Jupiter Prediction blocks US and KR.
  - 4lpha must geo-gate users and host agents in a non-US region (where the venue's API is reachable).
  - Phoenix ToS §7.5(c) bars automated access without written consent. Get it in writing from Phoenix (a partner, so feasible).
  - A hosted agent trading leveraged derivatives for users may look like investment management in some jurisdictions (unverified). Keep the "user-configured strategy, user-owned account, user can revoke" framing and add disclaimers.
- **Execution and ops risk.**
  - Phoenix has no devnet, so testing uses real funds at small size.
  - The Flight onboarding allowance is limited by default.
  - The Rise SDK is beta and moves fast (frequent breaking changes in CHANGELOG).
  - The external-wallet shared-state issue (section 4).
  - Solana Agent Kit is stale, so budget time for a custom tool layer.

---

## 7) Sources

**Hackathon**
- https://hackathons.solana.com/hackathons/perps-and-prediction-markets
- https://hackathons.solana.com/how-it-works
- https://hackathons.solana.com/hackathons
- https://solanacompass.com/news/solana-perps-and-prediction-markets-hackathon-offers-51k-as-superteam-and-coingecko-open-the-long-tail-hackathon
- https://solanacompass.com/news/solana-foundation-launches-hackathonssolanacom-a-self-serve-builder-competition-hub
- https://solana.com/prediction-markets-hack
- https://superteam.fun/earn/hackathon/long-tail/

**Sponsors and partners**
- https://predict-pm-amm.dev/
- https://orbitflare.com/
- https://www.helius.dev/
- https://world.xyz/
- https://theblock.co/news/business/2026-07-01-solana-based-prediction-market-app-on-phantom-wallet-launches-406900
- https://thedefiant.io/news/markets/world-xyz-opens-solana-prediction-market-to-1m-person-waitlist-with-chainlink-powering-resolution
- https://solanacompass.com/news/solflare-adds-native-phoenixtrade-perps-giving-users-65-leveraged-markets-inside-the-wallet
- https://help.solflare.com/en/articles/16198174-getting-started-with-solflare-perps
- https://solanacompass.com/news/frontier-traders-season-1-opens-with-1m-in-perps-rewards-on-phoenix-and-solflare

**Phoenix**
- https://phoenix.trade/
- https://phoenix.trade/terms-of-service
- https://docs.phoenix.trade/llms.txt
- https://docs.phoenix.trade/sdk/accounts.md
- https://docs.phoenix.trade/sdk/register.md
- https://docs.phoenix.trade/sdk/rise.md
- https://docs.phoenix.trade/sdk/on-chain-programs.md
- https://docs.phoenix.trade/sdk/litesvm-testing.md
- https://docs.phoenix.trade/builder-codes.md
- https://docs.phoenix.trade/phoenix/matching-engine/order-types.md
- https://docs.phoenix.trade/phoenix/margin-and-risk/leverage-tiers.md
- https://docs.phoenix.trade/openapi/phoenix-public-api.json
- https://perp-api.phoenix.trade/v1/markets/stats/latest
- https://perp-api.phoenix.trade/v1/view/exchange/markets
- https://github.com/Ellipsis-Labs/rise-public (README; ts/src/flight/README.md; rust/ix/src/{delegate_trader,withdraw_funds,native_sol,spot,transfer_collateral,market_order,place_stop_loss,onboard_trader_delegated,constants,discriminants,cpi}.rs; rust/ix/src/flight/{proxy_instruction,register_builder,update_fee}.rs; rust/CHANGELOG.md)
- https://docs.phoenix.trade/phoenix/matching-engine/take-profit-stop-loss.md
- https://solanacompass.com/projects/Phoenix

**Velocity / Drift**
- https://docs.velocity.exchange/developers/migrate-from-drift
- https://docs.velocity.exchange/protocol/getting-started/delegated-accounts
- https://docs.velocity.exchange/developers/velocity-sdk/users
- https://docs.velocity.exchange/developers/builder-codes
- https://docs.velocity.exchange/developers/velocity-sdk/swift
- https://registry.npmjs.org/@velocity-exchange/sdk
- https://www.theblock.co/news/regulation/2026-04-01-solana-trading-platform-drift-exploited-at-least-200-million-396107
- https://cointelegraph.com/news/drift-protocol-exploit-preparation-preliminary-findings
- https://thedefiant.io/news/defi/drift-protocol-rebrands-to-velocity-dex-ahead-of-relaunch
- https://www.theblock.co/amp/post/397735/drift-127-million-tether-recovery-pivots-circle-usdc-usdt-280-million-exploit
- https://www.theblock.co/news/ecosystems/2026-10-02-drift-opens-exploit-recovery-claims-initial-payouts-just-over-1-user-losses-417581
- https://solanacompass.com/news/drift-co-founder-cindy-leow-steps-down-hands-rebuilt-velocity-exchange-to-new-team
- https://www.drift.trade/updates/drift-builder-codes

**Other venues**
- https://docs.pacifica.fi/api-documentation/api/signing/api-agent-keys.md
- https://pacifica.gitbook.io/docs/api-documentation/api/rest-api/account/request-withdrawal
- https://docs.pacifica.fi/programs/builder-program.md
- https://pacifica.gitbook.io/docs/trading-on-pacifica/overview
- https://tradingapi.bullet.xyz/docs/delegate-accounts.html
- https://docs.bullet.xyz/exchange/programs/affiliates.md
- https://github.com/bulletxyz/bullet-bot-starter
- https://developers.jup.ag/docs/perps
- https://docs.gum.ag/trading-api/overview
- https://github.com/jup-ag/cli
- https://docs.gmtrade.xyz/
- https://docs.bulk.trade/api-reference/manageAgentWallet.md
- https://docs.bulk.trade/bulk-exchange/builder-codes.md
- https://solanacompass.com/news/flash-trade-winds-down-solana-perpetuals-exchange-after-three-years-seeks-acquirer
- https://solanacompass.com/projects/adrena
- https://docs.ranger.finance/llms.txt
- https://defillama.com/perps/chain/solana (via subagent; 403 to my direct fetch)

**Wallets**
- https://docs.privy.io/controls/policies/example-policies/solana-idls.md
- https://docs.privy.io/controls/policies/overview.md
- https://privy.io/pricing
- https://docs.turnkey.com/concepts/policies/examples/solana
- https://turnkey.com/pricing
- https://docs.cdp.coinbase.com/server-wallets/v2/using-the-wallet-api/policies/solana-idl-policies
- https://github.com/anagrambuild/swig-wallet
- https://github.com/Squads-Protocol/smart-account-program
- https://docs.crossmint.com/wallets/guides/signers/scopes.md
- https://docs.getpara.com/v3/rest/permissions
- https://docs.phantom.com/sdks/server-sdk
- https://docs.solflare.com
- https://dynamic.xyz/docs/overview/agents/overview
- https://github.com/sendaifun/solana-agent-kit

**Infra**
- https://docs.pyth.network/llms-price-feeds.txt
- https://www.pyth.network/blog/the-pyth-core-upgrade
- https://app.pyth.com/plans
- https://docs.pyth.network/pro/sponsored-feeds
- https://cryptobriefing.com/switchboard-oracle-shuts-down-migration/
- https://www.helius.dev/pricing
- https://www.helius.dev/docs/laserstream
- https://www.helius.dev/docs/sending-transactions/sender
- https://triton.one/pricing
- https://data.birdeye.so/docs/guides/payment/pricing
- https://docs.coingecko.com/reference/pool-ohlcv-contract-address
- https://registry.npmjs.org/@solana-agent-kit/plugin-defi
- https://docs.cdp.coinbase.com/x402/network-support
- https://github.com/faremeter/faremeter
- https://docs.chainstack.com/docs/solana-subscriptions-and-allowances
- https://metaplex.com/docs/smart-contracts/mpl-agent
- https://developers.jup.ag/docs/prediction.md
- https://docs.jito.wtf/lowlatencytxnsend/

**Method note**
- Wallet, non-Phoenix venue and infra rows were gathered by three research subagents reading live docs on 2026-12-02.
- I re-checked the load-bearing claims myself: the Drift exploit, the Velocity fork and its delegate, the Switchboard shutdown, the Flash wind-down, Pacifica agent keys, and Privy IDL policies.
- All Phoenix facts are first-hand: docs, the SDK source, and the public API.
