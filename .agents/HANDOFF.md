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
