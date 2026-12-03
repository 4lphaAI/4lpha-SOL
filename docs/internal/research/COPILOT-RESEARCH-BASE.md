# Copilot for 4lpha Base: research and proposal

Date: 2026-12-02. Status: brainstorm for the operator. Nothing here is ruled or built. Internal research about another product: never publish this folder.

The operator's ask (2026-12-02): rebuild the copilot that 4alpha classic and 4lpha 0G had (`D:\4alpha`), upgraded for Base, so it (1) guides and explains the agent strategies and (2) creates a strategy in conversation. Example: "I want a Smart Portfolio with NVDA, GOOGL, TSLA" leads the copilot to ask for capital, allocation and term, then show a button that deploys. Study Minara's copilot with REA (`https://github.com/morluto/rea`) for evidence of how a good one is built.

## 1. Short answer

1. Minara's copilot is a general agent loop (the "Minara Harness") with three stages: **research, preview, action**. Research and preview run freely. Action (trade, transfer, deploy) always stops for the user's approval. This is in their docs and visible in the shipped web code.
2. Strategy creation in Minara is **one deploy endpoint with two phases**: the same body is sent with `confirm: false` (preview) and then `confirm: true` (execute). Clarifying questions go through a **structured question widget** (header, question, options with label and description, single or multi select, "Other", skip), answered through a separate interaction endpoint. The chat never parses free text to decide an amount.
3. The old 4alpha copilot had the same draft-then-confirm shape (`createTradeDraft`, then Confirm or Cancel), but it classified intent with regexes, called the LLM once with no tools and executed trades server side.
4. For 4lpha Base the "action" half must stay with the user: the Bankr key, the agreement box, funding and the Deploy press are user-only, and the pairing credential lives in a web cookie. So the copilot's **Deploy button opens the existing Deploy form pre-filled** (the `4lpha:hire-copy:v1` record that Hire Now already uses). It never hires from the chat.
5. The design rule that makes it reliable: **the LLM talks, code builds**. The model chooses a mode and collects choices through question cards; deterministic code builds `TradeSettings` (lane wei, pinned addresses) and a new dry-run route validates it with the hire parser before any card with a Deploy button is shown.

## 2. Evidence tiers

Every finding below carries one of these tags.

| Tag | Kind | Source |
|---|---|---|
| [S] | Static, shipped code (REA) | Minara web release `502e8e77...5bc5313b`, fetched 2026-12-02 from `https://minara.ai/agent/releases/<id>/assets/`. REA Evidence `ev_0f4e2244cd703d61cf46da381f1a144a78171a468193e0ec163d06dd307269c9` (main bundle, ChatPanel, ChatWorkbenchPanel, StrategyStudioDetail). The bootstrap shell under `/agent/assets/` is Evidence `ev_f1447a739c0e64dcd622bbd5fb3df6ae807ccef0246bb348e79d0c2d3a1e9dcd`. Offsets in Appendix A. |
| [R] | Runtime, observed | Chrome, not signed in to Minara: the asset loads of `/agent/chat` and the sign-in screen only. No chat turn was sent (it would act on the operator's Minara account), so no chat traffic was observed. |
| [D] | Minara's own public docs | `github.com/Minara-AI/Documentation` and `github.com/Minara-AI/minara-skills`, read 2026-12-02. |
| [M] | Minara's model talking about itself | The operator's shared chat (`minara.ai/share/chat/6b0ff993...`). The model declined to show its prompt; what it says about its rules is a self-description, not proof. |
| [W] | Third-party web pages | Search results; secondhand. |
| [C] | Our own code | `D:\4alpha` (old copilot) and this repository. |

What REA itself produced for [S]: the inventory and hashes of the release, its module graph, 212 endpoint candidates (among them the `prefill` query and the `/memory/...`, `financial-safety` and `learned-preferences` routes) and storage candidates. The deploy preview and execute split, the question payload, the stream event names and the copy keys were found by text search of the same files and located with an offset script (Appendix A); REA's endpoint extractor does not see calls made through Minara's generic `getJSON` and `postJSON` client.

REA was used on the shipped bundle because Minara's agent repository is not public: agent.minara.ai links `github.com/minara-ai/minara-agent` (Apache-2.0) [S], but the GitHub API answers 404 for it on 2026-12-02. The server side (agent loop, real system prompt, tool schemas) is therefore **not observed**.

## 3. What Minara does

### 3.1 Architecture

- `/agent/chat` is a small shell that asks `/agent/resolve-web?...profileId=prod-e2b-tango&templateId=...&programReleaseId=prod-1.13.0-...` for a release id (`{"webReleaseId":"502e8e77...","canonicalRoutes":true}`), then loads `/agent/releases/<id>/assets/main-*.js` [R].
- On the web every user gets a private cloud sandbox [D, how-minara-works]. The `e2b` in the profile id suggests an E2B sandbox per user (inference).
- The docs split the work: the model reasons and proposes, the harness controls what the model sees, which tools it may call and when it must stop for the user; specialised tools are loaded only for tasks that need them [D].
- They train their own model family (DMind) [D, technology/dmind]. The page's meta keywords mention "Anthropic Claude agent" [S]; which model serves a chat is unknown.

### 3.2 Chat transport and message model

- A turn is `POST /v1/chat/stream`, whose answer is only an acknowledgement `{session_id, kind, is_new}`; events then arrive on a WebSocket at `/v1/stream` [S].
- Side channels: `/v1/chat/interject` (add a message mid-turn), `/v1/chat/interrupt`, a follow-up queue (`/v1/chat/follow-ups`, `/claim`), `sessions/:id/fork`, `/compact`, `/goal`, `/settings`, and `/v1/chat/recommendation` [S].
- Event types handled by the client include `text_delta`, `reasoning_start|delta|end`, `tool_call_start`, `tool_call_result`, `tool_progress`, `ui_block`, `pending_question_added|resolved`, `plan_draft_start|delta|end`, `todo_snapshot`, `skill_activated`, `session_title`, `transaction_receipt`, `settlement_progress`, `strategy_studio_deploy`, `strategy_apply_start`, `context_compaction_start|end`, `user_interjection` [S].
- An assistant message is an ordered list of **segments**: `{kind:"text"}`, `{kind:"tool", toolId}` and `{kind:"block", block}` (a `ui_block` appends a block segment). An interaction result carries `{id, requests, questions, answer, settlement, execution_phase}` [S].
- Phases shown to the user: queued, preparing, thinking, running tools, responding, done, reconnecting, offline [S, copy keys `chat.phase.*`].

### 3.3 Clarifying questions

- The question widget takes `{header, question, multiSelect, options:[{label, description, ...}]}` with `minSelections`, `maxSelections`, `allowCustom` ("Other"), Skip, Back and Next, a "High risk" tag and an answered state [S].
- Options can carry rich payloads: the wallet picker is the same widget with each option holding a wallet card (balance, equity, exchange, status) [S].
- Answers go to `POST /v1/interactions/:id/answer` or `/skip` [S]. A default asset question exists ("Please clarify which asset(s) to use:") [S, copy].
- This is the same shape as Claude Code's own question tool. The point for us: amounts and choices come back as **selected labels**, not as prose the model must parse.

### 3.4 Preview, then execute

- `POST /v1/strategy-studio/deploy` is sent twice with the same body: `confirm: false` is "preview", `confirm: true` is "execute"; the mutation is keyed by chat id, sub-account and phase, with no retry [S].
- The approval card for a `strategy_studio_deploy` lists version, action, execution mode, strategy id, symbol and interval, leverage [S].
- Docs: a preview never becomes an action on its own, and only the user can approve; the model's own judgement, a remembered preference or earlier approval, and instructions found in a file or web page never count as approval [D, safety-and-approvals].
- A grid suggestion endpoint exists, `GET /v1/autopilot/managed/grid/suggestion`, whose answer is checked against the request before use [S].
- When an order or transfer may have gone through despite an error, the docs say the agent checks its status rather than retrying [D]. Same rule as our D11/D20.

### 3.5 Tools, skills and tool search

- The release's copy names **625 tools** (`chat.toolNames.*`) [S]. Most are general (files, shell, browser, simulators, coding). The strategy subset: `ask_a_question`, `present_a_plan`, `generate_a_strategy`, `configure_a_strategy`, `view_strategy_templates`, `apply_a_strategy_template`, `backtest_a_strategy`, `confirm_backtest_settings`, `confirm_a_strategy`, `optimize_a_strategy`, `save_a_strategy_version`, `start_following_a_strategy`, `manage_strategy_execution`, `create|plan|pause|resume|close_an_ongoing_task`, `view_pending_task_approvals`, `preview_a_brokerage_order`, `submit_a_brokerage_order`, `tokenized_stocks`, `view_stock_details`, `assess_financial_risk` [S].
- Preview and submit are separate tools (`preview_a_brokerage_order` and `submit_a_brokerage_order`) [S].
- Tool search and skills: the UI has "searching tools / found N tools" and "preparing skills" states [S]; the model says it must read a skill's playbook before acting in that skill's scope [M]. So the catalogue is not loaded into every prompt.

### 3.6 Permission modes

Plan mode ("plan first, then execute after approval"), Ask for approval, Approve for me (a reviewer approves ordinary changes), Auto, Full access [S]. These govern local changes in the desktop agent; money actions always ask [D].

### 3.7 Personalization and memory

- App routes `/memory/portrait/financial-profile`, `/memory/behavior`, `learned-preferences`, `preference-learning`, `financial-safety` [S].
- Docs: profile tags (risk Aggressive, Balanced or Conservative; decision style; frequency) inferred from conversations, never overwritten once set by the user; a custom prompt; memories [D, personalization].
- The model labelled its inferred profile of the operator as inference and asked to be corrected [M].

### 3.8 Entry points

The chat reads `?prefill=<text>` into the composer (then removes it), `?send` to send it, `?new=1` for a new session, and listens for a `minara:prefill-chat` window event [S]. Any page can open the copilot with a question already typed.

### 3.9 Distribution through other agents

`minara-skills` publishes a skill (`skills/minara/SKILL.md` plus one reference file per capability: swap, perps, autopilot, chat...) that drives Minara through its CLI from Claude Code, OpenClaw or Hermes [D]. The 4lpha BSC product already has the same channel (the `4lpha-hire`, `4lpha-agent-status` skills and `web/app/mcp`).

### 3.10 Unknown

The real system prompt, the server's tool schemas, which model answers, how strategy code is generated server side, and the live event sequence of a strategy-creation turn. A signed-in capture of one turn (with the operator's go, on a throwaway Minara account) would settle the last item.

## 4. The old 4alpha copilot [C]

| Part | What it did | Keep or drop for Base |
|---|---|---|
| `app/api/chat/route.ts` | Body checks, 20 requests per 5 minutes per session, a 5 minute response cache, trade and transfer interceptors first, then the LLM | Keep the limits and the secret scrubbing (`sanitizeSecretLikeText`). |
| Streaming (`route.ts:290-349`) | The whole answer was generated first, then cut into 18-character SSE `delta` events with artificial delays | Drop: stream real tokens and real tool events. |
| `lib/ai/copilot.ts:539` `classifyIntent` | Weighted regexes choose an intent; many intents answered by templates with no LLM | Drop for routing; the model plus tools decide. |
| `copilot.ts:139-197`, `:876` | One LLM call, context stuffed into the user prompt, system prompt as a list of rules, no tool calling | Drop the stuffing; keep the rule style (short, absolute rules). |
| `lib/ai/copilotTrade.ts:184-230`, `app/api/chat/trade/route.ts` | Draft with id and expiry, Confirm or Cancel, re-quote on confirm, executed server side; drafts in memory | Keep the draft card idea; drop server-side execution and in-memory state. |

## 5. What 4lpha Base offers a copilot today [C]

- **Prefill exists, by sessionStorage only.** `HIRE_COPY_KEY = "4lpha:hire-copy:v1"`, a record `{v:1, kind, settings, termDays, termEndAction, from, savedAtMs}` read once and dropped after 10 minutes (`web/lib/hireCopy.ts:9-15`). Written today by Hire Now on the public agent page (`web/components/agentic/AgenticPublicScreen.tsx:400`). No URL prefill exists.
- **The hire parser** is `parseAgenticHireParams` (`src/agentic/domain.ts:412`) and `parseTradeSettings` (`src/trade/settings.ts:337`), plus the Base gates inside `hire()` (`src/agentic/routes.ts:411-428`). It runs only inside a real hire with a pairing; there is no settings-only check.
- **User-only steps:** create and paste the Bankr key, tick the agreement, fund, press Deploy (`web/components/deploy/HireAgenticTradeDeploy.tsx`, `web/components/agentic/BankrKeyConnect.tsx`). The four trading modes, Grid and LP need no wallet signature.
- **LLM client:** `createTradeLlm` (`src/trade/llm.ts:554-609`) posts plain chat completions to Bankr's LLM Gateway with `reasoning: {effort: "none"}`; no tool calling. Models: `qwen3.8-flash`, `glm-5.3-flash`. FINDINGS 2.7 measured plain completions only; tool calling on the gateway is unmeasured. Documented limit: 60 requests a minute per key.
- **Read data:** `GET /agentic/wallets/:addr` (status and hire template), `/agentic/grid/pools`, `/agentic/grid/ohlcv`, `/agentic/running`, `/agentic/lp/market`, `/agentic/lp/liquidity`. No dedicated stock price endpoint (a price can come from the grid pools tick or `lp/market`).
- **Stale MCP text:** `web/lib/mcp/server.ts:38-84` still describes BNB Chain, USDT and Altana. Product facts written by hand drift; generate them from code.

## 6. Proposed design

### 6.1 Principle

The LLM decides what to say and which tool to call. Code decides every number that reaches a hire. The model never writes wei, an address or a raw settings object (decimals are this repository's classic port bug). It returns a mode and the user's choices; a builder in code turns them into `TradeSettings`.

### 6.2 Components

```
Web (Next.js)                          Plane (Node)
CopilotPanel  --POST /copilot/turn-->  copilot loop (Bankr LLM Gateway, own key)
   renders text, tool status,            tools: read-only lookups + draft builder
   question cards, strategy card <--SSE--   validate: parseTradeSettings + sizing (dry run)
Deploy button: writes hire-copy, goes to /deploy/<kind>; the user pastes the key, funds, presses Deploy
```

### 6.3 Tools (a small fixed set, not hundreds)

| Tool | Kind | Returns |
|---|---|---|
| `product_facts(mode?)` | read | Mode description, limits and minimums generated from code constants, fees (Bankr 0.5 % a side), prerequisites |
| `stock_universe()` | read | The 11 pinned stocks with symbol, name, icon |
| `stock_quote(symbols)` | read | Indicative price per stock (from pool ticks), with source and block |
| `grid_pools()` | read | The existing `/agentic/grid/pools` rows |
| `agent_status(wallet)` | read | The public view of a hired agent, for "explain my agent" |
| `ask_user(questions)` | interaction | Renders question cards; options built by code (see 6.6) |
| `draft_strategy(mode, choices)` | build | Code builds `TradeSettings`, runs the dry-run validator, returns `{ok, errors, summary, minimums, hireCopy}` |

No tool hires, swaps, reads a key or moves money.

### 6.4 Stream events (SSE)

`text_delta`, `tool_start` and `tool_result` (shown as one status line, for example "Checking NVDAc price"), `question` (cards), `strategy_card` (summary plus Deploy), `error`, `done`. This is a subset of Minara's event list (3.2).

### 6.5 The Deploy button

The strategy card shows the validated summary: mode, stocks and weights, capital, schedule or rebalance, term and term-end action, estimated fees, and what the user still has to do (Bankr key, location check, USDC on Base, ETH for Grid and LP). The button writes the `hire-copy` record and navigates to `/deploy/<kind>`. The form's own checks and the hire's server gates still run. This is Minara's "preview" (3.4); our "execute" is the existing form, where the key and funds stay with the user.

Why not hire from the chat: the key must never pass through a chat (it would reach the LLM and the logs), the pairing cookie is web-side, and CLAUDE.md puts the hire flow in the full-chain process.

### 6.6 Collecting the choices

Each mode has required slots. The copilot asks only for what is missing, at most two questions per turn, as cards whose options code builds from constants, with "Other" for a custom value.

| Mode | Slots | Limits the cards encode (from code) |
|---|---|---|
| Smart Portfolio | stocks (2 to 5), weights, capital, rebalance interval, drift, term | weights whole %, each at least 10, sum 100; capital at least `portfolioMinCapitalWei(n)` = 50 + 25 x (n - 2) USDC; drift 0.5 to 15 % in 0.5 steps; 4h, 8h, 12h or daily; 7 or 30 days, keep only |
| Schedule buy | stock, amount per buy, interval, end rule, term | at least 3 USDC a buy; 1h, 4h, 8h, 12h, daily; budget, date or run count |
| Auto DCA | stock, base order, step, max orders, take profit, term | as `src/trade/settings.ts:492-520` and the form's 25 USDC base order |
| AI Trade | capital, entry size, max positions (1 to 10), TP, SL, hold time, models, term end sell-all or keep | as `settings.ts`; CMC off on Base |
| Grid, LP | later phase | pool data, ETH for gas, dynamic floors |

### 6.7 Worked example

User: "I want a Smart Portfolio with NVDA, GOOGL, TSLA."

1. Copilot resolves NVDAc, GOOGLc, TSLAc from `stock_universe()` (the Base tickers end in `c`) and says in one line what Smart Portfolio does: keeps fixed weights and rebalances when a weight drifts past the threshold.
2. Card 1, Capital: "75 USDC (minimum for 3 stocks)", "150 USDC", "300 USDC", Other.
3. Card 2, Allocation: "Equal 34 / 33 / 33", "NVDA heavier 50 / 25 / 25", Other (each at least 10 %, sum 100).
4. Card 3, Rebalance and term: interval (4h, 8h, 12h, daily), drift (suggested from the form's default), term 7 or 30 days; term end keeps the holdings (no sell-all for this mode).
5. `draft_strategy` validates. On failure the copilot names the exact rule broken and offers the nearest valid value. On success it shows the card with the fee line (0.5 % a side through Bankr) and the prerequisites, and the Deploy button.
6. If the user asks for a stock outside the 11 ("add AMD"), the copilot says 4lpha Base trades only the 11 pinned stocks, lists them, and offers the closest choice. It never invents a ticker or address.

### 6.8 System prompt skeleton

Written fresh for 4lpha (not Minara's text). Sections, each short:

- **Role:** 4lpha's copilot on Base: explains the agents, helps a user configure one, hands off to the Deploy form. Not a trader, not an advisor.
- **Absolute rules:** never ask for, accept or repeat a Bankr API key or any secret (if one is pasted, say it was not read and advise revoking it); never say an agent was deployed or a trade happened; every number comes from a tool; missing data is "unknown", not zero; never change a choice the user stated without naming the difference and asking; no promised returns, no urgency; only the 11 pinned stocks.
- **Product map:** injected from `product_facts` (generated from code, see 6.9), including what 4lpha does not do.
- **How to explain a mode:** where the result comes from, where the risk is, what it costs (0.5 % a side; a buy and a sell of a stock about 1.55 % in FINDINGS 1.6), when it fits, when it does not.
- **Configuring:** pick the mode, ask only missing slots with `ask_user`, call `draft_strategy`, show the card. One suggestion at a time, dropped if declined.
- **Prerequisites to state early:** a Bankr account, its location check (stocks are not offered in the US and the UK), USDC on Base, a dedicated wallet while the agent runs, ETH for Grid and LP.
- **Shape:** answer first, short, the user's language, explain a term the first time it appears.

### 6.9 Facts generated from code

`product_facts` is built at boot from the constants the parser uses (`BASE_PINNED_STOCKS`, the portfolio, schedule and DCA limits, `portfolioMinCapitalWei`, the model list, the fee) and from the feature flags (a mode that is off is not offered). One test fails when a constant changes and the facts did not.

### 6.10 Explain my agent

With `agent_status(wallet)` the copilot explains a running agent: state, positions, PnL, and why it is held (for example `region_unverified` means the Bankr location check expired). An "Ask Copilot" link on the agent page opens the panel with the question prefilled, as Minara's `?prefill=` (3.8).

## 7. Gaps and risks to close before building

- **Form refill:** the Deploy form takes the record in an effect keyed on `[id]` (`DeployAgentScreen.tsx:2192-2216`). If the copilot panel sits on `/deploy/trading` itself, a new record does not refill the form without a remount.
- **Mapper losses:** `tradingFormValues` drops `instructions` and `skillMarkdown` (`hireCopy.ts:111-145`); Schedule buy's first buy is forced to "Now" (`:118`). The record's `from` field was designed for "copied from 0x..."; check what the form shows for a copilot draft.
- **Term end:** `termEndAction` must be "keep" for every mode except AI Trade (`domain.ts:436-444`).
- **CMC:** off on Base; never offer it.
- **LLM key and rate:** `TRADE_LLM_API_KEY` is the live AI Trade key and the gateway allows about 60 requests a minute per key. A public copilot on the same key can starve trading decisions. Use a separate Bankr LLM key with its own daily budget, per-IP and per-session limits, and always send `reasoning: {effort: "none"}`.
- **Tool calling:** unmeasured on the gateway. Design the loop so it also works with a strict JSON reply (`{say, tool, args}`) parsed and validated by code.
- **Secrets in chat:** scrub `bk_...` keys and hex private keys from user input before it reaches the LLM or any log.
- **Prompt injection:** tool results (agent names, pool labels) are data; the prompt says so and the builder ignores any instruction found there.

## 8. Decisions for the operator

1. **Ruling:** a copilot is new UI, outside the 1:1 port ruling of 2026-11-19 and 2026-11-27. Confirm it is in scope.
2. **Process level:** it touches no key and moves no money, but it pre-fills the hire form. Suggested: short plan, build, one independent review. Full chain if the operator prefers, since it feeds the hire flow.
3. **LLM:** a separate Bankr LLM key and daily budget; which of the two models.
4. **Probe:** one paid tool-calling call per model on the gateway (cost about 0.01 USD, as in FINDINGS 2.7).
5. **MVP scope against the deadline** (2026-12-12 if the reported move holds): explain all modes, configure the four trading modes, Deploy handoff, explain my agent. Grid and LP configuration later.
6. **Placement:** a floating panel on the marketplace, agent detail and Deploy pages, plus "Ask Copilot" on agent pages.
7. **Optional:** a Minara capture on a throwaway account to observe one strategy-creation turn.

## 9. Suggested order

1. Probe tool calling (operator's go).
2. Plane: `product_facts`, `draft_strategy` with the dry-run validator, the read tools, the loop and `/copilot/turn` with SSE, limits and scrubbing. Tests offline (`node:test`), the LLM stubbed.
3. Web: panel, question cards, strategy card, Deploy handoff (fix the `[id]` refill gap), "Ask Copilot" links.
4. Review, then a live check on the local stack (`start-dev.cmd`) before Railway.

## Appendix A: evidence index

Local working copies (scratchpad, temporary):
`C:\Users\Pro\AppData\Local\Temp\claude\ea7269e628b841a6\17dcc369-f366-4eaf-83b4-f9ea4851943f\scratchpad\` with `minara-release\` (698 files, 40.7 MB), `minara-agent-app\` (shell, 139 files), `rea-out\minara-release.json` (218 MB), `rea-out\minara-agent.json` (165 MB), `minara-docs\`. Re-fetch from the URLs above if gone; a later release will have other file names and offsets.

| File (release `502e8e77...`) | sha256 | Line:column | Fact |
|---|---|---|---|
| `main-BhrQ3d-C.js` (4,185,591 bytes) | `b881dcba93a19aadbf334b8434af488df985d5c357a44c9bd777694561c67e4a` | 865:169847, 865:169976 | deploy `confirm ? "execute" : "preview"`, `POST /v1/strategy-studio/deploy` |
| same | same | 858:25141 | `POST /v1/chat/stream` acknowledgement check |
| same | same | 7:153529, 7:155556, 7:155835, 7:157920 | `text_delta`, `ui_block`, `tool_call_start`, `pending_question_added` handlers |
| same | same | 901:31478 | `strategy_studio_deploy` approval detail rows |
| same | same | 872:9957 | question payload `{header, question, multiSelect, options}` (wallet picker) |
| same | same | 933:111247 | `/v1/interactions/:id/answer` |
| same | same | 856:159450 | `/v1/autopilot/managed/grid/suggestion` |
| same | same | 856:58661 | `prefill` query read |
| `ChatPanel-B1MrcqG1.js` | `7b18f1c022e0eb8ecb1a9844de0906e3701a603ff157b397a2c1dc97a0066ca3` | 13:61654, 13:61753 | `minara:prefill-chat` event, `?prefill=` |
| `english-copy-AWDOHUcE.js` | `90d3b27f0c161b4cd88c26737176774a23cf06a4c6b4ecd3175a5fb92341bba5` | 4:6692, 4:31507, 4:65831, 4:77372 | `widgets.askQuestion.*`, `ask_a_question`, `confirm_a_strategy`, permission modes |

REA limitations that apply: static parsing only, no bundle code was executed; four of 685 inventoried files were selected; graph coverage partial; semantic graphs of two files were cut by the result budget (module facts kept).

Sources [D]: `https://github.com/Minara-AI/Documentation` (`guide/getting-started/how-minara-works.md`, `technology/safety-and-approvals.md`, `features/personalization.md`, `features/vibe-trading.md`, `features/trading-copilot.md`), `https://github.com/Minara-AI/minara-skills`.
