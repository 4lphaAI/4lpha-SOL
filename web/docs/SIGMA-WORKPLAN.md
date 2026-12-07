# Sigma work plan: parallel build, 2026-12-05 to 2026-12-08

PM: Opus (planning and reverse engineering only). Builders: **Sonnet A**, **Sonnet B**, **GPT-6 Luna**, **Haiku**. The person (colleague) assigns, reviews and merges. Submission closes 2026-12-09 04:00 ICT; code freeze 2026-12-08 18:00 ICT.

Merged day-by-day plan with the whole action list: `tracking/action-list.md` (outside the repo).

Sources of truth: `CLAUDE.md`, `COPILOT-UI.md`, `docs/API.md`, `web/docs/SIGMA-GAP.md` (what and why), `tracking/action-list.html` (IDs X-xx, T-xx). This file is the how and who.

## 1. Rules for every builder

1. Read `CLAUDE.md`, `COPILOT-UI.md`, `web/docs/SIGMA-GAP.md` sections 3 and 6, then your work package below. Read `web/AGENTS.md` (Next 16 differs from training data: check `web/node_modules/next/dist/docs/` before using a Next API).
2. **Touch only the files your package owns.** Need a change in someone else's file: write the exact request in `.agents/HANDOFF.md` and continue with a stub.
3. Branch `web/sigma-<wp-id>` from `web/copilot`. Stage by explicit path, never `git add -A`. Commit and push only when the person asks.
4. Done means: `cd web && npx tsc --noEmit && npm run lint && npx vitest run` all clean; new behaviour has tests; HANDOFF entry (format at the top of that file) with tests / pass / skipped.
5. Hard rules that apply to Sigma: the LLM never writes an amount, address, price or transaction; every number shown comes from code; never present the current funding rate as an expected return; no em dash (U+2014) anywhere; never open `.env*` or `*.local*`; no live LLM call or anything on mainnet without the person's go (use `LLM_PROVIDER=mock` and fixtures).
6. Stuck for more than 30 minutes on one problem, or a product decision appears: stop that part, write it in HANDOFF, ask the person in one or two sentences with a recommendation.

## 2. File ownership (avoids merge conflicts)

| Area | Owner | Files |
|---|---|---|
| Loop, tool registry, SSE, routes | **Luna** | `web/lib/copilot/engine.ts`, `web/lib/copilot/http.ts`, `web/lib/copilot/client.ts`, `web/app/api/copilot/**`, `web/lib/types.ts` (event types) |
| Calculators | **Sonnet A** | `web/lib/copilot/calc/**` (new), `web/fixtures/markets-*-funding-1h.json` (new) |
| Answer contract and verdict card | **Sonnet A** | `web/lib/copilot/verdict.ts` (new), `web/components/copilot/VerdictCard.tsx` (new) |
| Sources | **Sonnet B** | `web/lib/copilot/sources.ts` (new), `web/lib/copilot/links.ts` (new), `web/components/copilot/SourcesChip.tsx` (new) |
| Cards and question panel | **Sonnet B** | `web/components/copilot/{QuestionCard,HistoryCard,SignalCard,AgentSuggestCard,StrategyCard,NextSteps,BlockBoundary}.tsx`, `web/lib/copilot/cards.ts` |
| Workspace UI | **Sonnet B** | `web/components/copilot/{Copilot,SigmaWorkspace}.tsx`, `web/app/copilot/**` |
| Prompt and playbooks | **Haiku** (day 1), **Sonnet A** (day 2 router) | `web/lib/copilot/prompt.ts`, `web/lib/copilot/playbooks/**` (new) |
| Eval set | **Haiku** | `web/test/eval/**` (new) |
| Tracking | **Haiku** | `tracking/action-list.html` status columns only |

Shared rule: `web/lib/types.ts` is Luna's. Others propose type additions in HANDOFF; until merged, keep local types in their own file.

## 3. Interfaces fixed now (so packages can run in parallel)

```ts
// Tool metadata (Luna implements; everyone uses). Mirrors Minara's `activity`.
type ToolActivity = {
  action: "read" | "search" | "analyze" | "backtest" | "preview" | "collect";
  domains: Array<"market" | "derivatives" | "strategy" | "portfolio" | "docs" | "risk">;
  visibility: "primary" | "secondary" | "hidden";
  label: { running: string; done: string };   // English UI copy, written in code
};

// Source record carried in every data tool result (Sonnet B reads, Luna and Sonnet A emit).
type SourceRef = { provider: "phoenix" | "hyperliquid" | "4lpha-backtest" | "phoenix-docs"; label: string; url?: string; asOf?: string };

// New SSE events (Luna):
// tool_start  { toolId, tool, activity, startedAt }
// tool_result { toolId, tool, ok, durationMs, sources: SourceRef[] }
// block       { namespace: "sigma", blockType: string, version: number, data: unknown }   // replaces the card-specific events over time
// Existing events stay until every card moved to `block` (no breaking change mid-week).

// Carry calculator (Sonnet A). Pure, no I/O.
function carryEconomics(input: {
  market: string; amountMicro: string; bufferBps: number; holdDays: number;
  fundingHourly: Array<{ t: string; rate: string }>;      // Phoenix settled, newest last
  fees: { venueTakerBps: number; venueMakerBps: number; swapBpsEstimate: number | null; builderBps: number | null };
  rateNow: string | null;                                   // labelled "now", never a return
}): CarryEconomics;  // all money as micro strings, rates as fractions, every missing value null with a reason
```

## 4. Work packages

Effort is for one builder. "Needs" lists what must exist first.

### Day 1, 2026-12-05 (all four start in parallel)

**WP-L1, Luna: loop and protocol (X-04, part of X-03)**
- Tool registry: each tool declares `ToolActivity`; replace `TOOL_LABELS`. `offer_next_steps`, `ask_user` are `hidden`.
- Loop budget: 12 steps or 60 s wall clock, whichever first; read-only tools in one model step run with `Promise.all`; tool order in history kept.
- Emit the new `tool_start` / `tool_result` (with `durationMs`, `sources`) and `block`; keep old events.
- Client: `client.ts` dispatches the new events (Sonnet B renders them).
- Tests: hidden tools never emit `tool_start`; parallel reads keep message order; budget stops the loop with a final error line; Stop still pairs tool calls (existing tests stay green).
- Done when: the mock run shows grouped steps data in the stream; 0 regressions.

**WP-A1, Sonnet A: `carryEconomics` (X-01)**
- Pure function per section 3, in `web/lib/copilot/calc/carry.ts`, plus `breakEvenDays`, `bufferCoversRise = b / (1 - b)`.
- Outputs: working capital and buffer split; settled funding over 24 h, 7 d, 30 d in micro-USDC at the user's short notional; hours positive out of hours available; entry plus exit cost (taker on the perp both ways, swap estimate both ways, builder when not null); net after costs per window; funding needed to break even over `holdDays`; days to recover costs at the 30 d average; data coverage (hours present of expected).
- Fixtures: `markets-SOL-funding-1h.json` (720 hourly points, synthetic, labelled synthetic in a top-level `note`), one with gaps, one with negative funding.
- Tests: SOL 500 USDC Standard; HYPE (narrower presets); gaps give null with reason, never 0; amount below minimum rejected; arithmetic checked by hand in the test comments.
- Done when: 10+ tests green, no floats for money (BigInt micro).

**WP-B1, Sonnet B: sources and stream UI (X-03, rest of X-04)**
- `sources.ts`: merge `SourceRef[]` per turn, dedupe by provider plus url; also a walker for legacy tool results (node limit 250, depth 6, keys `url source provider asOf`).
- `links.ts`: server-side filter for model text: a markdown link whose URL is not in this turn's sources is turned into plain text. Export `filterLinks(text, sources)`.
- `SourcesChip.tsx`: "N sources" pill after an answer; popover lists provider, label, as-of, link.
- In `Copilot.tsx`: render step groups from `tool_start` / `tool_result` (group by `action`, at most 2 clauses, 3 domains, duration "Work complete in 4.2 s"), collapsible like Minara. Works against Luna's event shapes from section 3 with a local mock until WP-L1 lands.
- Tests: `filterLinks` keeps allowed, strips unknown, ignores `javascript:`; merge dedupes; group labels.

**WP-H1, Haiku: prompt fixes, eval set v0, tracking (T1-05, X-12)**
- `prompt.ts`: remove the line "4lpha is not available to residents or citizens of the US, Canada or the UK" (ruling 10). Add the answer contract rule for "is it worth it" questions as Sonnet A specifies in HANDOFF (placeholder sentence now). Do not touch the long/short button until the person rules D-11.
- `web/test/eval/cases.json`: 40 cases (20 English, 20 Vietnamese): worth-it, how-it-works, history, setup, my-agent, missing data, sample mode, prompt injection inside a tool result, pasted seed phrase, unknown market (DOGE), buy/sell timing. Each case: `input`, `mustCall` (tools), `mustNot` (patterns), `expect` (shape checks).
- `web/test/eval/run.test.ts`: runs every case on the mock client and checks by code: no number in the answer that is absent from tool results, no em dash, no "[removed: secret]" echoed, verdict present for worth-it cases (skipped until WP-A2), sources present (skipped until WP-L1).
- `web/test/eval/live.mjs`: same cases against a real model, **not run** without the person's go; prints a score table.
- Every evening: update the status column of section 0 and 4d in `tracking/action-list.html` from HANDOFF evidence only.

### Day 2, 2026-12-06

**WP-A2, Sonnet A: answer contract and verdict card (X-02)** Needs: WP-A1, WP-L1.
- New tool `carry_economics(market, amount?, preset?, holdDays?)` (Luna registers it; Sonnet A supplies the handler function in `calc/` and the activity metadata in HANDOFF).
- `verdict.ts` builds a `block` `sigma.verdict@1`: verdict state (`worth_it_by_rule` / `not_now` / `unknown`, chosen by code from break-even vs settled history, never by the model), as-of, assumptions, table, costs, risks with numbers, "what would change this" (break-even from code), one next step.
- `VerdictCard.tsx` renders it (design system tokens, mono numbers).
- Prompt rule text for Haiku's `prompt.ts`: the model writes one verdict sentence that must match the card's state, plus reasoning; no figures outside the card.
- Done when: the eval worth-it cases pass on mock with the verdict shape.

**WP-L2, Luna: server sessions and turn control (rest of X-10)** Needs: WP-L1.
- Session store behind an interface; file store in `web/.data/sessions/` (gitignored) for dev, same interface ready for Postgres; restored session keeps messages and answers.
- `POST /api/copilot/interject` (steer the running turn: injected at the next step boundary) and queue-after-turn on the client; `POST /api/copilot/retry` (drop the last assistant turn, rerun); edit = truncate after a user message and rerun.
- Tests for each, including Stop during interject.

**WP-B2, Sonnet B: versioned cards and question panel (X-19)** Needs: WP-L1 `block` event.
- `BlockBoundary.tsx`: error boundary plus "This card needs an updated app." fallback with `namespace.blockType@version`.
- Move History, Signal, Agent, Strategy, NextSteps cards to `block` renderers by `{namespace, blockType, version}` (keep old events working).
- Question panel: several questions in one card, Back, Next, Submit, Skip, min and max picks, "High risk" tag; still answers with code-built option ids.
- Wire Edit, Retry and the two typing modes in `Copilot.tsx` once WP-L2 routes exist.

**WP-A3, Sonnet A: playbook router (X-07)** Needs: WP-H1 prompt cleanup.
- `playbooks/`: `explain`, `carry_worth_it`, `grid_setup`, `regime_status`, `my_agent`, `deploy_setup`; each has a short instruction block, its tool subset and its answer contract. Router: keyword plus a cheap classification call on the mock; falls back to `explain`.
- Luna exposes `TOOLS` filtering by playbook (HANDOFF request).

**WP-H2, Haiku: eval runs and regression watch**
- Run `run.test.ts` after each merge; keep a score table in `web/test/eval/SCORES.md` (mock only unless the person says go for live).
- Prepare the `live.mjs` model comparison so the person can run it for X-05 in one command.

### Day 3, 2026-12-07

**WP-L3, Luna: real plane and owner context (X-06, X-08)** Needs: plane endpoints, or the person's ruling D-12.
- Switch reads to `PLANE_URL`; hourly funding for the calculator; `asOf` and source URL passed into `SourceRef`.
- Owner context injected by code from the signed-in session (wallet, USDC balance, active agent); `agent_status` no longer takes an address from the model.
- If the plane is not ready by 12:00: follow D-12 as ruled; never present sample data as live.

**WP-B3, Sonnet B: page context and floating panel (X-09, O-03)**
- "Ask Sigma" button on home, strategy detail and dashboard opens a side panel with the same `Copilot` component and passes `{page, agentId?, strategyId?, market?}`.
- Deploy hand-off: the deposit ticket opens the hire modal or configure page prefilled; status shown from `GET /v1/operations/:id`, never a model sentence.

**WP-A4, Sonnet A: `buffer_check` and `grid_outcomes` (X-13)**
- `buffer_check(agent)`: distance to Phoenix auto-conversion (USDC debt above 50 % of discounted spot) and to liquidation, from agent status; card `sigma.buffer@1`.
- `grid_outcomes(preset, amount)`: backtest distribution scaled to the amount; only if P-12 (Grid rerun with stops) exists, else the tool says unknown.

**WP-H3, Haiku: categorized prompts and docs search (X-14, X-11)**
- Starter questions per mode card from playbooks (one source of truth).
- `docs_search` over a curated markdown corpus in `web/content/docs/` (Phoenix funding, collateral, auto-conversion, liquidation, the three strategies, FAQ), BM25 or simple scoring, returns `SourceRef` with `provider:"phoenix-docs"`.

### Day 4, 2026-12-08 (freeze 18:00 ICT)

- Morning, everyone: bug fixes only from the eval table and the person's demo run. No new features after 12:00.
- **Haiku**: final eval run, `SCORES.md`, the Sigma part of "built during the hackathon".
- **Sonnet B**: screenshots of every new screen for HANDOFF; demo script for the 3 and 5 minute videos (worth-it question, set up a Neutral Carry, my agent, Stop).
- **Luna**: final integration check on one branch, conflict resolution, report to the person.
- The person: merges, pushes, submits.

## 5. Dependency map

```
WP-L1 ─┬─> WP-A2 ─> (eval verdict cases on)
       ├─> WP-B2
       ├─> WP-L2 ─> WP-B2 (edit, retry, typing modes)
       └─> WP-L3 (needs plane or D-12)
WP-A1 ───> WP-A2 ─> WP-A4
WP-H1 ───> WP-A3, WP-H2
WP-B1 ───> WP-B2, WP-B3
```

Critical path: WP-L1 then WP-A2. If WP-L1 slips past 12-05 evening, Sonnet B pauses stream UI and starts the question panel; Sonnet A keeps calculators offline.

## 6. Decisions the person must make (blocking)

| ID | Decision | Needed by | Recommendation |
|---|---|---|---|
| X-05 / D-04 | Model for analysis turns | 12-06 12:00 | Run `live.mjs` on 2 candidates, pick by score |
| D-11 | Long/short buttons on the trend card | 12-05 | Remove buttons, keep the labelled reading |
| D-12 | Data if the plane is not ready | 12-07 12:00 | Read Phoenix public market data directly, labelled; needs operator OK |
| Name | "Sigma" and the avatar | 12-06 | Keep |

## 7. Handing out work (copy to each model)

> You are **{Sonnet A | Sonnet B | GPT-6 Luna | Haiku}** on the 4lpha SOL hackathon, web role. Repository `/Users/trandat/Documents/Hackathon/4lpha-SOL`, branch from `web/copilot`. Read `CLAUDE.md`, `COPILOT-UI.md`, `web/AGENTS.md`, `web/docs/SIGMA-GAP.md` (sections 3 and 6) and `web/docs/SIGMA-WORKPLAN.md`. Do work package **{WP-xx}** only, touching only the files section 2 gives you. Use the interfaces in section 3 exactly. Follow section 1. When done, run the checks, append a HANDOFF entry, and tell me what changed, the test numbers and anything blocked.

## 8. When to call Opus

Only for reverse engineering a product (Minara or another) or a question about it. Other tasks go to the builders above.
