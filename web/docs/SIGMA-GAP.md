# Sigma (4lpha SOL copilot): what Minara has that Sigma lacks

Date: 2026-12-04. Author: colleague's agent (web role). Status: analysis and proposal, nothing built yet. Internal: do not publish.

"Sigma" is the 4lpha SOL copilot (`web/lib/copilot/`, `web/components/copilot/`).

## Evidence

| Tag | What | When |
|---|---|---|
| [L] | One live, research-only turn on minara.ai/agent/chat (signed-in account of the colleague), prompt: "Research only ... 500 USDC ... delta-neutral funding carry on SOL perps ... is it worth it now?" No order, preview or automation was requested. The trace of tool steps was expanded and read. | 2026-12-04 21:05 ICT |
| [D] | Minara's public docs, `github.com/Minara-AI/Documentation` (how-minara-works, safety-and-approvals, personalization, workspace, trading-copilot, autopilot, automation, strategy-market, dmind) | read 2026-12-04 |
| [S] | Static study of Minara's shipped web bundle, `docs/internal/research/COPILOT-RESEARCH-BASE.md` section 3 (event names, 625 tool names, question widget, preview then execute) | 2026-12-02 |
| [C] | Sigma's code on branch `web/copilot` | 2026-12-04 |

The current web release is resolved per signed-in user (`/agent/resolve-web`), so it was not re-downloaded; [S] is two days old.

## 1. What one Minara turn actually did [L]

75 seconds, 17 sources, about 25 tool calls, grouped in the UI as collapsible step groups with a duration on each step:

1. `Activate skills` (37 ms), `Find available tools` (33 ms): skill playbook loaded, then tool search. The catalogue is not in the prompt; tools are fetched for the task.
2. `Search listed tokens`, `Find perpetual markets`, `View listed token details`: market data. Tool results carry their own limits in plain text ("Capability scan only ... does not verify an amount-specific quote ... call resolve_perps_market for a fresh executable identifier").
3. `Search the web`, `Read a webpage` (Hyperliquid gitbook, lighter.xyz, minara.ai fee pages), `Read a file` (a skill reference file).
4. `Run a command` several times. Inferred, not observed (the command bodies were not opened): code in a sandbox sums settled hourly funding over 24 h, 7 d, 30 d and replays fees at the user's size, since the answer says "Historical figures sum settled hourly rates" and the docs describe scripts run in the workspace.

The answer, in order:
- **Verdict first**: "I'd pass for now."
- **As-of time and assumptions**: "As of Dec. 4, 2026, 14:05 UTC. Dollar figures use a constant $250 short notional ... with 500 USDC, a $250 spot leg and $250 of separate perp collateral would use the entire budget."
- **Table at the user's size**, two venues: current hourly rate, simple annualised (labelled "at the current rate"), settled funding last 24 h / 7 d / 30 d in dollars, hours shorts were paid out of 720.
- **Current vs settled**: "If today's rates held for 30 days you'd gross $2.25 ... the settled history shows why I wouldn't count on that."
- **Costs vs carry**: perp round trip $0.38 / $0.18, net of 30 days negative, before spot fees and transfers.
- **Risks with numbers**: a 1 % basis move costs about $2.50, more than a month of funding.
- **"What would change my mind"**: a break-even threshold (0.55 % cumulative funding in 30 days needed, 0.121 % delivered).
- **One offered next step**, research only. Inline source chips after each claim.

UI around it [L]: "Minara is thinking / working" phases, "Send to the running agent" (type while it works), Stop generating, Edit message, Retry, Copy, Read aloud, model picker "Smart Routing · Quality", Auto mode, Plugins, a workbench side panel (Preview, Browser, Asset, Files, Side task), session titles and history.

Takeaway: the intelligence comes less from the model than from the harness: skills, the right tools, **code that computes at the user's size**, and a fixed answer shape (verdict, as-of, table, costs, risks, break-even, sources).

## 2. Sigma today [C]

Has: tool loop (`engine.ts`, `MAX_STEPS = 6`), 11 fixed tools always in the prompt, code-built question cards, `drafts/validate` and the deposit ticket, history, signal, trend and agent cards, input scrub, rates converted to percent strings by code, sample-data labelling, a code-appended not-advice line, SSE events.

Does not have: anything that relates the data to the user's amount and holding period, sources and as-of in the UI, stop, edit or retry, persistent sessions, a model strong enough for multi-step analysis, the owner's own context.

## 3. Missing pieces, ranked

P0 is what makes Sigma feel as smart as Minara in the demo; P1 is the complete product; P2 later.

### P0

1. **Calculators: code computes at the user's size** (biggest gap). New tools, all pure functions over plane data, tested offline:
   - `carry_economics(market, amountMicro, preset, holdDays)`: working capital and buffer split (from the preset), settled Phoenix funding over 24 h / 7 d / 30 d in USDC at that size, hours positive out of the window, the rate now labelled "now", entry and exit costs (venue taker/maker bps, swap cost estimate, builder bps when ruled), net after costs, break-even funding for the hold, days to recover costs, the price rise the buffer covers (`bufferCoversRise`). Same comparison on Hyperliquid funding as context, labelled.
   - `grid_outcomes(market, rangePreset, amountMicro)`: the backtest distribution scaled to the amount (median, worst 10 %, worst in USDC), stop rule stated.
   - `buffer_check(agentId)` for a running agent: distance to Phoenix's auto-conversion and to liquidation.
   This is where Sigma can beat Minara: the honest-numbers rule already makes "current rate vs settled history vs costs" the core message.
2. **An answer contract in the prompt**, plus a card that enforces it. For any "is it worth it / should I" question: verdict in one line (worth it / not now / unknown, a rule-based reading, not advice), as-of time, the assumptions code used, the calculator table, costs, risks with numbers, "what would change this" (the break-even from code), one next step. Code renders the table and the break-even; the model writes the verdict sentence and the reasoning.
3. **Sources and as-of on every figure.** Each tool result returns `sources: [{ label, url?, asOf }]` (Phoenix API, Hyperliquid API, 4lpha backtest, Phoenix docs). New SSE event `sources`; the UI shows a "N sources" chip per answer and per card. Missing data stays "unknown".
4. **A deeper, visible loop.** Raise the step budget (about 12 steps, 60 s wall clock), allow parallel read tools, and show steps the way Minara does: one collapsible group per step with the tool label and duration (`tool_start` / `tool_result` already exist; add `durationMs` and a `groupId`). Add **Stop** (AbortController on the client, abort signal through the route to the LLM call and the plane fetches).
5. **Model quality** (open decision 4, the operator's). `qwen3.8-flash` handles slot filling but not a 10-step analysis. Proposal: route by task, a fast model for slot filling and cards, a stronger model for analysis turns (calculators plus answer contract). Keep the allowlist in `web/lib/llm.ts`. Measure on the eval set (P1.7) before picking.
6. **Live data from the plane.** Without `PLANE_URL` every calculator runs on samples. Needed: hourly settled funding for 30 days per market (`GET /v1/markets/:symbol/funding?interval=1h&from=`, already in the contract), Hyperliquid funding as context, fee terms in `GET /v1/strategies`, candles (requested 12-03).

### P1

1. **Skills (playbooks) instead of one long prompt.** A router picks one of: `explain`, `carry_worth_it`, `grid_setup`, `regime_status`, `my_agent`, `deploy_setup`. Each playbook carries its own short instructions, its tool subset and its answer contract. Mirrors Minara's "Activate skills, then find tools" at our scale (about 6 playbooks, about 15 tools).
2. **The owner's context.** With the sign-in session, inject (code, not the model) the connected wallet, USDC balance and the active agent's state into the turn. "How is my agent doing?" and "why is it held?" then need no address from the model. Today `agent_status` takes an owner string from the model.
3. **Page context.** "Ask Copilot" on the dashboard or a strategy page passes `{ page, agentId?, strategyId?, market? }`; Sigma answers about what is on screen (Minara's Asset panel and asset-page copilot).
4. **Persistent sessions**: a store keyed by session id (the plane's Postgres or a web-side KV), session titles, a history list, reload survives. Today: `globalThis` map, lost on restart and wrong on more than one instance.
5. **Edit, Retry, Copy, interject.** Edit a sent message (truncate history after it, run again), Retry the last turn, type while running (queue the message for the next step).
6. **Knowledge search.** A `docs_search` tool over a curated, versioned corpus: Phoenix docs on funding, collateral, auto-conversion, liquidation, the 4lpha strategy explainers, the FAQ. No open web search (prompt-injection and accuracy risk); an allowlisted fetch of `docs.phoenix.trade` at most.
7. **Eval set.** About 40 scripted turns (English and Vietnamese): worth-it questions, missing data, sample mode, prompt injection inside tool results, a pasted secret, out-of-scope markets, buy/sell timing. Checks by code: no figure absent from tool results, no em dash, verdict present, sources present, no amount written by the model. Run with the mock and with each candidate model.
8. **Suggested prompts by category** on the empty state (Learn, Is it worth it now, Set up an agent, My agent), and context-aware follow-up chips after each answer (already partly done with `offer_next_steps`).

### P2

1. **Preferences the user sets** (not inferred): language, default market, safety level, detail level. Shown and editable; never permission for anything.
2. **Alerts**: "tell me when the carry entry rule turns on for SOL" (needs a plane job and a channel; Telegram later).
3. **A live "house" agent as a benchmark**: one 4lpha-run Neutral Carry at small size with its live-forward record next to the backtest (Minara's Benchmark page: backtest, publish moment, live forward). Strong for judges, needs the operator's go and real funds.
4. Screenshot input (chart or position screenshot), voice.

## 4. Deliberately not copied

- Server-side trade execution, a custodial wallet, "Auto mode" for money actions: against `CLAUDE.md` (the LLM never builds a transaction; the owner signs).
- A general code sandbox for the model: replaced by tested calculators (same benefit, no arbitrary code).
- Open web search and 50 data providers: out of scope; Phoenix and Hyperliquid data plus a curated docs corpus.
- Directional trade plans with entry, TP and SL (Minara's Trading Copilot): conflicts with "not a trader, not an advisor"; the trend card stays a labelled reading.

## 5. Suggested order against the deadline (submit 2026-12-08)

1. 12-04 / 12-05: `carry_economics` and the answer contract with the verdict card (on fixtures, then live), `sources` event, step groups with durations, Stop.
2. 12-05 / 12-06: owner context and page context, persistent sessions, Edit and Retry, playbook router, eval set v0; model comparison for decision 4.
3. 12-06 / 12-07: `grid_outcomes`, `buffer_check`, `docs_search`, categorised prompts.
4. P2 only if time remains.

## 6. Static evidence from the current release (REA method, applied by hand)

Method, following REA's web route (`github.com/morluto/rea`, skill `reverse-engineer-anything`, guides "browser observation" and "JavaScript application workflows"): inventory the shipped artifact, extract endpoint and origin candidates, extract the client protocol, trace each feature from visible copy to the code that renders it to the data that drives it, compare versions, then list what stays unknown. REA itself was not installed (the colleague's choice); the same steps were done with small read-only scripts that never execute the bundle. Every claim below is classed: **O** observed in shipped code, **D** derived from observed code, **I** inference, **U** unknown.

**Artifact.** Release `4bf4fa073ed2e625578b8e14cd4b906440dadd4a9dcfd9109b6fd301eaad6d5c`, from `GET /agent/resolve-web?state=unknown_version` (public: the bootstrap calls it with `credentials:"omit"`, `index-Dkcieadg.js`), fetched 2026-12-04 15:35 UTC. 591 files, 26.8 MB, all HTTP 200, crawled from the entry HTML through static and dynamic imports. Key files (SHA-256 prefix): `main-B5X2IFcQ.js` 3.25 MB `22f493b6e14d9a94`, `english-copy-BFQ8_y6I.js` 1.06 MB `4cf5665445db85d0`, `index-DsoUoZBo.js` `8867ef29f052b5b7`. Working copies and scripts: the session scratchpad (`rel-4bf4/`, `tools/`), not committed.

### 6.1 Endpoints and origins (O)

268 endpoint candidates. API origins in the bundle: `api.minara.ai`, `agent.minara.ai`, `outpost.minara.ai`, `verify-tee.minara.ai`, `wizard.minara.ai`, `static.minara.ai`. Chat-relevant: `/v1/chat/stream`, `/v1/stream` (event channel), `/v1/chat/interject`, `/v1/chat/interrupt`, `/v1/chat/follow-ups` (+ `/claim`, `/v2`), `/v1/chat/recommendation`, `/v1/interactions/:id/answer|skip`, `/v1/sessions` (+ `/search`, `/:id/fork`), `/v1/session-groups`, `/v1/shortcut-questions`, `/v1/side-tasks`, `/v1/skills` (+ `/discovery`, `/install`, `/preview`), `/v1/memory` (+ `/trading-cases`), `/v1/perps/copilot-analysis`, `/v1/perps/funding`, `/v1/strategy-studio/deploy`, `/v1/telemetry/block-action`. Candidates only: reachability is not established (U).

### 6.2 Stream protocol (O, `main-B5X2IFcQ.js` reducer at about offset 150000 to 200000)

37 event types the client accepts: `session`, `session_title`, `phase`, `model_step_reset`, `model_step_boundary`, `reasoning_start|delta|end`, `plan_draft_start|delta|end`, `text_delta`, `response`, `tool_call_start`, `tool_call_result`, `sub_tool_call`, `sub_tool_text_delta`, `sub_tool_thinking_delta`, `tool_progress`, `ui_block`, `pending_question_added|resolved`, `skill_activated`, `todo_snapshot`, `workflow_step`, `transaction_receipt`, `settlement_progress`, `user_interjection`, `context_compaction_start|end`, `goal`, `coding_change_snapshot`, `coding_item_started|updated|completed`, `done`, `error`.
- An assistant message is ordered `segments` of `{kind:"text"}`, `{kind:"tool", toolId}`, `{kind:"block", block}` (@169731).
- `tool_call_start` carries `id`, `name`, `args`, `tier`, `activity`, `display` (@169731). Tools nest: `sub_tool_*` events attach to `parent_tool_call_id` (@172095).
- `settlement_progress` updates the matching tool result with `execution_id`, `completeness`, `verified_at_ms` and an `execution_phase`; a confirmation arrives as a synthetic `ask_user_question` tool call (@169731).

### 6.3 Feature traces (O unless marked)

1. **Step groups ("Searched market data", "Completed 5 actions").** The server labels every tool call with `activity = {semanticVersion, semanticId, action, domains[], origin, visibility, resolution, subject, display.nameId}` (guard `xb` @17725). The client (`TAe` @409245) drops `visibility:"hidden"` calls, prefers `primary` ones, groups by `action`, shows at most 2 clauses of at most 3 domains, and labels them from copy keys `chat.toolDisplay.phase.action.<action>` and `phase.domain.<domain>`. Vocabulary in copy: actions `analyze backtest collect complete configure edit execute preview read review run search`; domains `computer derivatives external files flows fundamentals general macro market news onchain portfolio risk sentiment skills strategy technicals tools trade web`. Tool row label: `chat.toolNames.<display.nameId>`, fallback "generic" or "external" (`hse` @399983). "Work complete in {{duration}}" is `toolCluster.completeWithDuration`.
2. **"N Sources" and the source panel.** Not a server event. The client walks each tool result (at most 250 nodes, depth 6, constants `xAe`, `_Ae` @400954), collects URLs from keys `url href link source_url website_url canonical_url`, provider names from `source provider engine`, lists from `citations references sources providers source_urls`, and the operation from `operation api interface`; it maps provider names to a registry with icons (`vAe` @401576: Minara, CoinGecko, Anthropic, OpenAI...), then merges per turn (`EAe` @408915). The panel shows providers with the operations used, then news links, then bare citations (`fse` @392766).
3. **Inline source chips in the answer.** D: the answer text carries ordinary markdown links; the renderer shortens a hostname to its last two labels (`use` @388370), which is why the chips read "gitbook.io", "lighter.xyz". I: the model is told to cite with links; the prompt is not in the client.
4. **Typing while the agent runs.** Two modes (copy `Wl` @25031): "Steer the current turn now" posts `/v1/chat/interject {session_id, message}`, answered `injected` or `no_active_turn`; "Send after the current turn" queues `/v1/chat/follow-ups` and the client claims it when the turn ends. Stop posts `/v1/chat/interrupt {session_id, source}` (@866413, `index-DsoUoZBo.js` @32446).
5. **Question cards.** Answer body `{answers:[{questionIndex, selected_labels[], free_text?}]}`: answers are labels, not ids (@870615). Several questions show as one panel with Back, Next, Submit, Skip, "Pick {{count}} more", "Max {{count}}", "High risk", "{{count}} pending", minimise (copy `widgets.askQuestion.*` @76489). A 404 on answer means "no longer pending".
6. **Server-pushed cards (`ui_block`).** Addressed as `namespace.block_type@version`; known types: `minara.capability_card`, `transaction_card`, `feature_recommendation` (the "Next Step" card), `automation_suggestions`, `automation_delivery`, `workflow_created`, `data_studio_dashboard`, `factor_research_campaign`, `coding_file_changes`, `mcp_auth`. Each renders in an error boundary; an unknown type or version shows "This recommendation needs an updated client." with the `namespace.type@version` tag (`v1`, `dwt` @1690965).
7. **Money confirmations.** `tradeConfirm` copy: "Awaiting your confirmation", "This moves real funds and cannot be undone from Minara. Double-check every field before confirming.", per-kind titles (`perps_open`, `perps_protection`, `strategy_apply_start`, `strategy_studio_deploy`, `x402_payment`...). Execution state comes back through `settlement_progress` with a verification time and completeness, not from the model.
8. **Honesty in copy.** Strategy creation copy (`Zl` @56214): annual return tip "Simple annualization, without compounding; not a forecast."; the "Interpret" prompt says "Identify missing evidence; do not invent data or change, rerun, deploy or publish the strategy."

### 6.4 Version comparison with 12-02 (D, with a caveat)

Copy tool names: 625 on 12-02 (release `502e8e77...`), 598 now. `strategy_studio_deploy` and `strategy_apply_start`, listed as stream events on 12-02, now appear as confirmation kinds. New in the reducer: `phase`, `model_step_boundary`, `model_step_reset`, `workflow_step`, `sub_tool_*`, `goal`, `response`. Caveat: the 12-02 list came from a text search, not from the reducer, so "removed" is not proven; the full 12-02 release id was not retained, so no file-by-file diff was possible.

### 6.5 Residual unknowns (U)

- The runtime sequence of a real turn (which events arrive, in what order, with which payloads). No network capture was made; the bundle shows what the client accepts, not what the server sends.
- Everything server side: the system prompt, how `activity` is assigned to a tool, how skills are chosen, model routing behind "Smart Routing".
- Whether "Run a command" in the observed turn computed the funding sums (section 1, item 4).
- The strategy-creation turn end to end (not run).
- Section 1 is a DOM observation of one turn; the claims about the answer shape rest on that single turn.

Boundary kept: one ordinary research turn through the UI; public static assets fetched; no endpoint was called with the session and no answer, confirm or deploy endpoint was replayed (action list M-04).

### 6.6 What this changes for Sigma

- **Tool metadata instead of a label table (refines X-04).** Each Sigma tool declares `activity {action, domains, visibility, display}` in code; the client groups steps by action as Minara does. Hidden tools (for example `offer_next_steps`) never show as steps.
- **Sources derived from tool results (refines X-03).** Tool results carry `source`, `provider`, `url`, `asOf`; the client walks results with a node and depth bound and builds the chip and panel. No separate `sources` event needed. The model cites with markdown links; code checks that every link came from a tool result.
- **Versioned cards (new X-19).** Sigma's cards become `{namespace:"sigma", block_type, version, data}` with an error boundary and an "update needed" fallback, so a server change never breaks an old client.
- **Two ways to type while running and an interrupt (refines X-10).** Steer now, or queue for after the turn; Stop with an explicit `interrupted` or `no_active_turn` answer.
- **Question panel (refines C-11).** Several questions in one panel with Back and Next, min and max picks, a "High risk" tag; Sigma keeps answering by option id (code-built ids are safer than labels for amounts).
- **Deploy hand-off state.** Minara reports money-action progress from settlement events with a verification time. Sigma's deploy ticket should show the plane's operation status (`GET /v1/operations/:id`), never a model sentence.

## 7. Requests to the plane (through HANDOFF)

- 30 days of hourly settled funding per market from Phoenix, plus Hyperliquid as a labelled comparison series.
- Fee terms complete in `GET /v1/strategies`: venue maker and taker, an estimate of the collateral swap cost per side, builder bps once ruled.
- `asOf` and a source URL on every read.
- A session-owner read for the copilot route (who is signed in, which agent is active), so the model never supplies an owner address.
