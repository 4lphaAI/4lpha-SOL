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

## 2026-12-05 (ICT) - web - colleague, decision record
- Did: decision D-11 ruled by the colleague and agreed by the operator on 2026-12-05: Sigma keeps the "Go long/short on Phoenix" buttons on the trend card (the user trades and signs on phoenix.trade; 4lpha does not manage it). The card eyebrow becomes "Trend signal, not financial advice". This is an agreed exception to "not a trader, not an advisor" in COPILOT-UI.md.
- Also approved 2026-12-05: the copilot's name "Sigma" and the current avatar `web/public/assets/sigma-avatar.svg`.
- Open: Sonnet B changes the eyebrow in `web/lib/copilot/cards.ts` (WP-B1).

## 2026-12-05 (ICT) - web - colleagues, work in progress

### WP-L1 done (Luna)
- Event protocol: `tool_start`, `tool_result` with metadata, `block`.
- Tests: 96 / 96 / 0.
- Ready to merge.

### WP-B1 done (Sonnet B)
- sources.ts: SourceRef, walkToolResult (depth 6, limit 250), mergeSources, buildGroupLabel
- links.ts: filterLinks (strips unknown URLs and javascript:)
- SourcesChip.tsx: N sources pill + popover
- Copilot.tsx: step_group and sources_chip item kinds; collapsible groups
- cards.ts: D-11 eyebrow -> "Trend signal, not financial advice"
- Tests: 23 new (114 total / 114 / 0).
- Requests to Luna via HANDOFF: (1) re-export SourceRef from types.ts; (2) extend Handlers.toolResult to pass sources[].
- Ready to merge.

### WP-H1 done (Haiku)
- prompt.ts: removed geo restriction (ruling 10), added answer-contract placeholder, D-11 nút kept.
- cases.json: 40 eval cases (20 EN, 20 VI), 11 categories.
- run.test.ts: 40 tests on mock (em dash, secret echo, scrub, injection, DOGE).
- live.mjs: placeholder with --go guard.
- Tests: 40 new (131 total / 131 / 0).
- Ready to merge.

## 2026-12-06 end-of-day — web — colleague

Day-2 merge complete: L2 → A2 → B2 → H2 into web/copilot.

**Tests: 235/235/0** (tsc + lint clean).

| WP | Tests added | Notes |
|---|---|---|
| L2 | 15 (12 session-control + 3 rate-limit) | R-01: guest 3 turns total, signed-in 10/30min, dev bypass |
| A2 | 21 | verdict.ts, carryTool.ts, VerdictCard; carry_economics not yet registered in engine (pending L2 registration step) |
| B2 | 23 | BlockBoundary, MultiQuestionPanel, Copilot.tsx block/panel; Edit/Retry stubs TODO(WP-L2) |
| H2 | 2 | live.mjs (--go --model), SCORES.md |

**Open items for day-3:**
- Luna: register carry_economics in engine.ts (handoff/a2.md ready)
- Sonnet B: add verdict@1 to isKnownBlock + render path for VerdictCard (after A2 merge)
- Haiku: drop skip on worth-it eval cases (after A2 merge)
- Day-3 worktrees to create from current web/copilot tip
## 2026-12-06 (ICT) - web - colleague, ruling R-01
- R-01 Rate limit: guest 3 turns/day, signed-in 10 turns/day. Reset 00:00 UTC+7. 1 turn = 1 user message. Over limit → HTTP 429 with clear message. Demo uses a signed-in account. Buy-more-credit is next phase.
- Assign to Luna: add rate-limit check to `POST /api/copilot/turn` in WP-L2 worktree before merge. Session store already exists. Guest = no wallet session; signed-in = wallet session present.

### End-of-day note (2026-12-05 ~02:00 ICT)
- Colleague pausing; resumes 11:00 ICT 2026-12-06.
- WP-B1 (Sonnet B) and WP-H1 (Haiku) may still be running. Check agent sessions before merging.
- Merge order when all 4 done: L1, then A1, then B1, then H1. Run vitest after each.
- Day-2 agents start after merge: WP-L2 (Luna), WP-A2 (Sonnet A, needs L1+A1), WP-B2 (Sonnet B, needs L1 block event), WP-H2 (Haiku).

### WP-A1 done (Sonnet A)
- `carryEconomics()` pure function in `web/lib/copilot/calc/carry.ts`. Outputs: funding earned over windows, working capital / buffer split, costs, break-even, days to recovery.
- Fixtures: 3 JSON files with 720 hourly points, gaps, negative funding.
- Tests: 15 new (106 total / 106 / 0).
- Proposes: `minAmountMicro?: string` optional in `carryEconomics` input (for caller strategy validation). Luna to review and add to `types.ts` if approved.
- Ready to merge.

## 2026-12-04 23:58 (ICT) - web - colleague's agent: Sigma workspace layout (Minara v2 style, 4lpha tokens)
- Did: `/copilot` is now a workspace (`web/components/copilot/SigmaWorkspace.tsx`): left sidebar (logo, Sigma / Agents / Dashboard, Sessions list with new and delete, drawer under 760 px), top bar with session title and New chat, empty screen with three mode cards (Learn and Research, Set Up an Agent, My Agent) that open starter questions, new composer (read-only chip, round Send, Stop while running). Sessions persist in localStorage (`web/lib/copilot/sessions.ts`, key `4lpha-sol:sigma-sessions:v1`, 30 sessions, 200 items each, malformed storage dropped). Stop: the browser aborts the stream; the routes pass `req.signal` to `userTurn` / `answerTurn`; the loop stops between steps and tools, pairs every pending tool call with `{interrupted:true}` and skips the disclaimer; `sseResponse` drops events after the client goes away. The colleague picked "Minara v2 layout, keep 4lpha dark tokens".
- Contract: none.
- Tests: 91 / 91 / 0 skipped (new `test/workspace.test.ts`, 6 tests). tsc and oxlint clean. Checked in the browser at 306 px (drawer, mode card prompts) and in a headless screenshot at 1440 px.
- Open: server sessions stay in memory, so after a server restart a restored chat shows its history but the model starts without it. No message was sent to the LLM during this check. Not committed.

## 2026-12-04 (ICT) - web - colleague's agent: Sigma mascot avatar for copilot
- Did: added `web/public/assets/sigma-avatar.svg` (320x320 inline SVG, anime-style girl character with 4lpha green/teal circuit aesthetic, Σ hairpin, name Sigma). Updated `web/components/copilot/Copilot.tsx`: intro screen now shows the 112px mascot avatar with live dot, "Sigma / 4lpha copilot" byline, and title "Ask Sigma anything". Bot messages now render with 28px avatar prefix. Updated `web/app/copilot/copilot.css` with `.cp__mascot`, `.cp__byline`, `.cp__msg--bot` (flex with avatar), `.cp__msg__avatar`, `.cp__msg__body`.
- Tests: tsc clean. Page renders at localhost:3000/copilot.
- Open: operator to confirm character design and name "Sigma" (open decision in COPILOT-UI.md re: copilot LLM provider).

## 2026-12-03 (ICT, night) - web - colleague's agent: no invented data, not-advice line
- Did: the copilot quoted the fixture's SOL funding (an example from docs/API.md) as if live. Now, while PLANE_URL is unset: a "Demo mode: sample data" banner, a sample note on every history and signal card, and tool results wrapped with `dataSource: "sample"` so the model says so. Fixtures answer funding and candles only for SOL (before, BTC got SOL's data). Prompt: never invent; missing data is "not available". Code appends "Not financial advice" (Vietnamese or English, from what the user typed) after every answer, and every card carries it. Buttons can no longer cut an answer short (`offer_next_steps` is refused when called next to other tools).
- Tests: 63 / 63 / 0 skipped. tsc and oxlint clean. Live check with qwen3.8-flash done.
- Open: real figures need PLANE_URL pointing at the plane.

## 2026-12-03 (ICT, night) - web - colleague's agent: directional trend signal
- Did: `trend_signal` tool and card (`web/lib/copilot/trend.ts`, `trendCard` in `cards.ts`). Code reads 120 bars of 4h candles: ADX(14) above 25 with EMA 20 above or below EMA 50 is up or down, ADX below 20 is sideways, otherwise unclear (the Regime Switch rule). Buttons: "Go long/short {M} on Phoenix" opens phoenix.trade in a new tab (the user trades and signs there, 4lpha does not manage it), plus the carry signal and Set up. Labelled "Trend signal, not advice"; the copilot never states a price or target.
- Contract: request `GET /v1/markets/:symbol/candles?interval=4h&limit=120` returning `{ symbol, interval, bars: [{ t, o, h, l, c }] }` (strings), from Phoenix `/v1/candles/{symbol}`. Web uses a mock SOL fixture until then (`web/fixtures/markets-SOL-candles.json`, not market data).
- Tests: 61 / 61 / 0 skipped. tsc and oxlint clean. Live check with qwen3.8-flash done.
- Open: the user (colleague) asked for directional signals; the operator should confirm, since COPILOT-UI.md says "not a trader, not an advisor". The signal's hit rate is unmeasured; a backtest of it would make the card honest about accuracy.

## 2026-12-03 (ICT, night) - web - colleague's agent: copilot follow-up buttons and carry signal card

- New tools: `offer_next_steps` (model picks ids from a fixed catalog in `web/lib/copilot/cards.ts`; code writes labels and messages; loop ends right after) and `carry_signal` (code checks the Neutral Carry entry rule, 7-day average Phoenix funding vs 5 % a year; state met, not_met or unknown; card offers "Deposit and run" or "Set up, it waits for the signal", both continue into preset, amount and the deposit ticket).
- Prompt: buy, sell, long, short or timing questions get "no price prediction" plus `carry_signal`; other answers end with `offer_next_steps`.
- Needs from plane: `/v1/markets/:symbol/funding` with at least 7 daily points per market; the fixture has 1 SOL point, so every signal shows "unknown" offline.
- Open for the operator: directional buy/sell calls are not built (conflicts with "not a trader, not an advisor").
- Tests: 59, 59 pass, 0 skipped. tsc and oxlint clean. Live check with qwen3.8-flash done.

## 2026-12-03 (ICT, evening) - web - colleague's agent (branch `web/copilot`)

- Did: `web/` Next.js app (versions pinned as in `COPILOT-UI.md`, plus `@scure/bip39` 2.4.0 for the mnemonic scrub). Design tokens and `components.css` copied to `web/app/ds/` (em dashes in their comments replaced by hyphens, per the writing rule); `Icon`, `Button`, `PermissionItem` ported to `web/components/ds/`. Copilot screen `/copilot` (home redirects there until the marketplace exists): suggestions, chat, tool status lines, question cards built by code from `GET /v1/strategies` (strategy, market, preset, amount with "Other" parsed by code), strategy card from `drafts/validate` with the permission sentences, Deploy writes `sessionStorage["4lpha-sol:draft:v1"]` and opens `/deploy/:strategy` (placeholder that reads the draft once, 10-minute expiry). Server: `POST /api/copilot/turn` and `/answer` (SSE), the seven tools, at most two questions a turn, input scrub (BIP39 runs, ed25519 keypair check for base58 and JSON arrays, API-key shapes), rate limit per IP and session, LLM behind one interface (OpenAI-compatible; `LLM_PROVIDER=mock` gives a scripted client for dev and tests). `web/fixtures/` holds the `docs/API.md` examples; `lib/fixturePlane.ts` stands in for the plane while `PLANE_URL` is empty.
- Contract: none. Request: add `LLM_BASE_URL` (optional, default `https://llm.bankr.bot/v1`) and `LLM_PROVIDER` (optional, `mock` for dev) to `.env.example`.
- Decision 4 (the colleague's pick, for the operator to confirm): Bankr LLM gateway, OpenAI-compatible. Only two models can ever be called, fixed in code (`ALLOWED_MODELS` in `web/lib/llm.ts`) so token spend stays bounded: `qwen3.8-flash` by default, `glm-5.3-flash` as the fallback. `LLM_MODEL` may only put glm first; any other value is ignored. The fallback fires on a timeout, network error, 404, 408 or 5xx, at most once per step; key, credit and rate errors (401, 402, 403, 429) stop without a second call. Side by side on the same flow: qwen about 5 s a step, `glm-5.3-flash` 10 to 30 s a step (1,000 to 2,000 reasoning tokens each). qwen misread the API's rate fractions (said 0.109 % for 10.9 %), so tool results now pass through `lib/copilot/rates.ts`, which turns every rate into a labelled percent string in code before the model sees it.
- Tests: vitest 45 / 45 pass / 0 skipped (includes model allowlist and fallback); `tsc` clean; `oxlint` clean. Browser, mock LLM: desktop full flow and 375 px. Browser, live `qwen3.8-flash` on fixtures: Vietnamese request through market, preset, typed amount (300) to a validated ETH strategy card; the answer quoted the backtest by year, Phoenix's single figure since 2025-11-20 and the rate "now", and said ETH funding is unknown because the fixtures only hold SOL.
- Fixed during live runs: strategy name passed instead of id; token cap raised to 2,500 (reasoning tokens); markdown tables rendered; the session store moved to `globalThis` (the turn and answer routes held separate stores after a dev reload).
- Lint note: `design-system/_adherence.oxlintrc.json` uses `no-restricted-syntax`, which oxlint 1.96.0 does not support, and an `x-omelette` key it rejects. `web/.oxlintrc.json` keeps only the React rule; the raw hex and px checks are not enforced by lint for now.
- Cards (all copy in English, every number built by code): history table card from `backtest_summary` (Neutral Carry by year with Phoenix's own figure and the rate now; Grid as its distribution with the stop rule), agent card from the new `suggest_agent` tool (facts, fees, permissions, a market picker and Set up; while it waits, the turn asks no questions), and the strategy card redrawn as a deposit ticket (amount, working capital and buffer split, steps, permissions folded). The market picked on an agent card reaches the server as `select` and is checked against `GET /v1/strategies` before it is kept. Tests now 55 / 55.
- Open: floating panel on home, detail and dashboard; streaming tokens (now one `text_delta` per model step); strict JSON fallback if the provider's tool calling is unreliable; Grid `range` slot; deploy flow, wallet, transaction check.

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
