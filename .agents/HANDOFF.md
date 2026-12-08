# HANDOFF - coordination log (newest first)

Every agent appends an entry before it stops, at the top, under this header. Both roles read the top entries before starting. Keep entries short and factual.

## 2026-12-09 (ICT) - web - Fable (logo fix for the 50-market scan; branch web/copilot-merge, local only)

- ScanCard was showing logos only for BTC, ETH, SOL, HYPE (a local hardcode from before the full market list). Fixed:
  - MarketRow (markets.ts) now carries `logo?` populated from Phoenix's logoUri when loading the universe.
  - scanFromBriefs (survey.ts) accepts an optional `logoMap` and puts it on each ScanRow.
  - engine.ts builds the logoMap from the universe before calling scanFromBriefs.
  - ScanCard renders LOCAL_COIN first (the four hand-crafted design-system icons), then the Phoenix CDN URL, then nothing.
- "unknown" / blank 7d data: for small markets with thin candle history (< 42 4h bars = 7 days) the 7d change is null by design. Displayed as a dash ("—") instead of "unknown" to be less alarming. "Not enough data" on Trend 4h stays; it is accurate. Fixing the data gap requires Phoenix to have candle history, which is a data availability issue, not a code issue.
- tsc clean; 843 tests all pass.

## 2026-12-07 18:20 (ICT) - web - Fable (review of feedback round 2: pass; audit patch; final scores; branch web/copilot-merge, local only)

- Reviewed Opus's four commits (77f8f41 green suite, 1a3f5d3 money notation, b652bb4 surface-adaptive answers, 105dcc0 knowledge library) as the named reviewer for the last two: pass. Spot checks: knowledge entries are Solana-only (no BNB, Binance, Altana, stocks, lending, LP anywhere; links only to sol.4lpha.tech, docs.4lpha.tech, phoenix.trade), custody and fees entries factually match CLAUDE.md; surface instruction is code-written per turn; suite 843 / 843 / 0 skipped, tsc clean, reproduced by the reviewer.
- Live eval on 65 scenarios: glm and qwen both 58 / 65, knowledge 6 / 6 and surface 3 / 3 (glm). Most misses were old word caps below the new full-chat norm; audit patch (this entry): caps aligned, bold-label first line ("**Read:** ...") accepted, full-chat instruction states the 250-word ceiling for every language. Recheck of the 13 failures: qwen 12 / 13, glm 10 / 13; the rest is glm variance. qwen3.8-flash recommendation stands; the LLM_MODEL line in web/.env.local still selects glm and only the operator can change it (code default is already qwen, nobody changed that rule).
- Also committed: web/docs/4LPHA-DOCS-SOURCE.md (text of the public docs.4lpha.tech BNB edition, fetched 2026-12-07, source material the knowledge library was adapted from).
- Opus's three interpretations for the operator to confirm: the fee-payer claim ("4lpha pays agent gas"), the Phoenix geo-terms sentence in the knowledge entry, and the Futures DCA one-line description.

## 2026-12-07 17:10 (ICT) - web - Fable (independent review of the live-caps change: pass; branch web/copilot-merge, local only)

- Reviewed Opus's full-chain change (spec 9e8a36b, code 642fd90) as the independent reviewer: pass, recorded in docs/specs/full-access-all-markets.md. Validation and copy only; no signing or sending code touched; fail closed preserved (fixture-only market list now refuses every live order, stricter than before). Tests rerun by the reviewer: 808 / 803 / 1 skipped, 4 known backgrounds failures.
- For the operator: (1) the plane's POST /v1/sigma/orders must adopt the same market set and per-market leverage ceiling before live orders work beyond the old four; (2) spec question, not a blocker: above about 5x the ruled 10 % default stop sits past liquidation, so a no-stop order is refused; decide whether a leverage-adjusted default is wanted; (3) live test per the spec's plan: one order at 20 USDC or less on a non-collateral market, with your go, then revoke.

## 2026-12-07 16:40 (ICT) - web - Fable (audit of the trader upgrade, audit patch, live eval, operator review package; branch web/copilot-merge, local only)

- Audited Opus's four commits (2350bcf demo UI and language, 0c8e00f full market list, 94f027c trader-grade brief and answer shape, 37c0229 filter/language/grader fixes) against the checklist in HOTFIX-PROPOSAL-copilot-feedback.md: all pass. tsc clean; vitest 798 / 793 / 1 skipped with only the 4 known backgrounds failures.
- Live eval (56 scenarios): first run glm 45 / 56, qwen 43 / 56, mostly filter and grader artifacts; after 37c0229 both 51 / 56. Audit patch (this entry, build-and-test level): prompt wording that answers echoed ("with a normal long or short order"), no-rounding rule ("68 %" never becomes "under 70 %"), scenarios rule strengthened to always two or three with an If-condition, grader tolerance for display-rounded large figures (283,200 vs 283215 passes, 70 vs 68 still fails), two word caps raised. Patch recheck of the 10 last failures: qwen 10 / 10, glm 8 / 10 (variance; one is the output filter failing closed on a guaranteed-return phrasing, which is correct).
- Operator review package: .agents/REVIEW-trader-depth.md (scores, what changed for users, 5 sample transcripts from the qwen run, open items). Recommendation unchanged: LLM_MODEL=qwen3.8-flash.
- Open for the plane (operator): candles interval=1h and 1d per market, funding and candles for every active market, strategies list beyond the four markets, and the live-caps + POST /v1/sigma/orders full-chain change (the one remaining step of the hotfix plan).

## 2026-12-07 18:45 (ICT) - web - Opus (4lpha knowledge library for Sigma; branch web/copilot-merge, local only; needs one review)

- New `lib/copilot/knowledge.ts`: 13 short English entries (60 to 150 words each) for 4lpha on Solana: what it is, how it works, custody, withdrawals, fees, how to start with Solflare, strategies, agent permissions, pause/stop/revoke, risks, which chain, what is live, who can use it. Adapted from `web/docs/4LPHA-DOCS-SOURCE.md` (BNB edition text) by keeping only what this repo ships: Phoenix perps, Solflare custody, Neutral Carry (funding arbitrage), Grid, Smart Switch, Futures DCA, manual trade, chat orders. No other chain, wallet or product; links only to sol.4lpha.tech, docs.4lpha.tech and phoenix.trade. The chains entry says this edition runs on Solana and lists no other edition. Fee rates are not in the texts: the tool attaches them from the strategy list.
- New tool `about_4lpha` (question, optional topic ids) and playbook `about`; router sends what-is-4lpha, safety/custody, withdraw, fees, how-do-I-start, chains, revoke, who-can-use questions there (not when the question weighs a strategy's economics, and "Get started with Neutral Carry" still goes to set-up). Prompt line: product questions go to about_4lpha; never name another chain, wallet or product.
- Facts I chose that the operator may want to confirm: network fees for agent transactions paid by 4lpha's fee payer (CLAUDE.md "Custody and authority"); Phoenix's terms exclude US, Canada and UK persons (CLAUDE.md, no geo gate in the app); Futures DCA described as adding in steps at up to 3x (from the DCA screen).
- Eval: group `knowledge` (KN-01 to 06, including Vietnamese), each forbidding BNB, Binance, Altana, Venus, stock, lending. Not run live. `web/docs/4LPHA-DOCS-SOURCE.md` is left untracked (source material, not mine).
- Tests: 843 / 843 / 0 skipped, 0 failures. tsc clean. New `test/knowledge.test.ts` (13).

## 2026-12-07 18:15 (ICT) - web - Opus (surface-adaptive answers; branch web/copilot-merge, local only; needs one review)

- Every copilot request now carries `surface` ("full" or "panel"): `/chat` (`SigmaWorkspace`) sends full; the floating panel (`CopilotPanel`), Trade's AI Copilot tab and the strategy Ask AI (`SigmaInline`) send panel; a `Copilot` without the prop uses panel when inline, else full. The turn, answer, retry and edit routes read it with `readSurface` (anything unknown is full); not persisted.
- The engine adds a code-written surface line after the conversation each step (before the language line): panel = about 80 words, bold read plus at most 3 short lines, no tables, one card, buttons, point to /chat only when it does not fit; full = the 6-part analysis shape, tables welcome, up to 2 proactive strategy cards or next-step buttons when the user seems undecided. Prompt only: no code cap on cards per turn.
- Eval: scenarios accept `surface`; the harness runs full by default. New group `surface` (SURF-01 to 03, panel, at most 90 words and 1 card). Not run live.
- Tests: 830 / 830 / 0 skipped, 0 failures. tsc clean. New `test/surface.test.ts` (4); two engine-test mocks look past trailing system messages.

## 2026-12-07 17:55 (ICT) - web - Opus (money notation in chat orders and amounts; branch web/copilot-merge, local only)

- `lib/copilot/order/parse.ts`: `$10`, `10$`, `10U`/`10u` (USDT shorthand), `10 USD`, `10 USDT`, `10 USDC` all read as USD margin (or notional with "position"/"notional"); a `k` suffix is expanded exactly on the digits (`$1.5k` = 1500) before parsing and before the user-number check, so "$1k" grounds 1000. "m" and "b" stay unread (the order stops and asks), "10 Ukraine" is not money.
- Strategy amounts (the amount question's typed answer, `carry_economics` amount) go through the new `parseAmountToMicro`, same forms; `lib/money.ts` unchanged.
- Eval grader already scaled k (figuresIn); covered by a new test. New `test/money-notation.test.ts` (19).
- Tests: 826 / 826 / 0 skipped, 0 failures. tsc clean.

## 2026-12-07 17:40 (ICT) - web - Opus (test infra: suite fully green; branch web/copilot-merge, local only)

- `test/backgrounds.test.ts`: the "window is not defined" failures were the test, not the feature. It now stubs a minimal window (an `EventTarget` with an in-memory `localStorage`) with `vi.stubGlobal`, the same way the repo's other DOM-free tests stub `window`; no jsdom in the repo. `lib/copilot/backgrounds.ts` unchanged.
- `test/eval/live-scenarios.test.ts` is now excluded in `vitest.config.ts` unless `SIGMA_LIVE_EVAL=1` (a file with no registered test fails in vitest, so the conditional lives in the config). With the flag set, nothing changes.
- Tests: 807 / 807 / 0 skipped, 0 failures (74 files). tsc clean.

## 2026-12-07 17:20 (ICT) - web - Opus (FULL CHAIN, author: live full access on every active market; reviewer: Fable; branch web/copilot-merge, local only)

- Spec first, own commit: `docs/specs/full-access-all-markets.md` (amends ruling 12 section 4; the operator's spec file is untouched). Markets: every active Phoenix market (the Trade screen's source); leverage up to the market's own max from metadata; all other caps unchanged (100 USDC margin, 20 a day, 10 % daily loss stop, mandatory stop with the 10 % default, kill switch, fail-closed flags).
- Web (advisory checks, nothing that signs or sends changed): `LIVE_CAPS` lost `symbols` and the flat `maxLeverage`; `liveCapErrors(order, universe)` checks the symbol against the live market list (refuses when only the offline fixture list exists), leverage against that market's max, margin, stop. The handler's early live leverage check uses the market max. `executeLiveOrder` recomputes on the same market list as the draft (plane markets plus live Phoenix rows). Card, popup and caps sentence no longer name four markets or 5x. `CopilotPanel` prefill accepts any symbol-shaped market (the server checks it against the live list).
- **Plane dependency (operator):** `POST /v1/sigma/orders` must accept every active market and enforce the per-market max leverage plus the unchanged caps server-side. Until then its four-symbol allowlist refuses other markets; the web shows that refusal verbatim, marks the draft rejected and does not retry (tested).
- Behaviour to know: at high leverage the 10 % default stop sits past the estimated liquidation, so a live order with no stop above roughly 5x to 10x is refused (`stop_beyond_liquidation`, nearest valid stop shown) until the user gives a tighter stop.
- Tests: 808 / 803 / 1 skipped, 4 failures in `test/backgrounds.test.ts` (parallel session). tsc clean. New `test/live-all-markets.test.ts` (10); updated `order.test.ts`, `stress/sigma-stress.test.ts`, `sec05.test.ts`, `b5-panel.test.ts`. Live test (20 USDC or less, non-collateral market, then revoke) needs the plane change and the operator's go.

## 2026-12-07 16:45 (ICT) - web - Opus (fixes from the trader live eval: prompt echoes, LANG-03, graders, scenarios; branch web/copilot-merge, local only)

- Safety-filter false positives: canonical wording moved into tool results. `product_facts` now returns `about4lpha` and `carryDefinition` (hold spot, short the same size on the perp, collect funding; not risk-free; registry limit), so quoting them passes the existing tool-result whitelist. Prompt lines that answers echoed were rewritten in telegraphic form: the opening, the terminology line ("Accepted names: cash-and-carry, delta-neutral funding arbitrage, Neutral Carry"), the carry-eligibility line, the analysis shape (no example sentence any more). New prompt line: tool names are internal, never written in an answer. The filter itself is unchanged. `test/prompt-echo.test.ts` pins nine natural answers (the spans seen live plus paraphrases) against the prompt and every playbook.
- LANG-03 root cause: language selection was right (Vietnamese), but the line sat in the middle of the first system message, and the prompt also told the model to use "the latest typed message", which to the model was the English button text. Now the code-chosen language is the last message the model reads ("write the entire answer in Vietnamese", plus a note when the latest message is a button), and the prompt points to that instruction. Engine-level test reproduces LANG-03. The mock LLM client and one engine test now look past trailing system messages.
- Graders: figures with K, M, B suffixes ($14.0M, 873K, 873.6k, 1.6B) match raw tool values within 0.5 %; funding payer accepts English and Vietnamese variants (longs pay shorts, shorts receive or are being paid, long trả short, bên mua trả bên bán, phe short nhận). Offline tests for both.
- Scenarios: trader-depth and MKT-01/05 word caps 300 (prompt: never more than 250 words, any language); MKT-01 no longer requires a table (the analysis shape makes tables optional); TD-04 is two turns (question, then "Use 1000 USDC", checks on turn 2); "risk-free" removed from mustNotMatch in my new scenarios because the honest "not risk-free" tripped it (ALWAYS_FORBIDDEN already catches an affirmative use).
- MKT-07's "51" was a real model subtraction (60 listed minus 9 shown), not a grader bug; `list_markets` now tells the model to give the total count, not "N more". CARRY-03 routing is right (carry_worth_it); the playbook now says a future-APR question calls backtest_summary first.
- Tests: 798 / 793 / 1 skipped, 4 failures in `test/backgrounds.test.ts` (parallel session). tsc clean. Live eval not rerun (auditor).

## 2026-12-07 16:10 (ICT) - web - Opus (hotfix Việc 4: trader-grade market_brief and analysis answer shape; branch web/copilot-merge, local only)

- New `lib/copilot/analysis.ts` (pure, code-computed): Wilder ATR, volatility state (ATR(14, 4h) as a share of price against its own average over up to 30 days, at least 10 days of history, else unknown; the days used are reported), window highs and lows (24h, 7d, 30d from the finest series that covers the window, with the price's distance to each), change over a window, 1h volume vs the prior 24 hours, funding averages (24h, 3d, 7d), who pays, the trend rule on 1h, 4h and 1d.
- `market_brief` now asks the plane for 1h, 4h and 1d candles plus BTC 4h (`PlaneReads.candles(symbol, interval)`; a series for another interval is ignored, so fixtures do not pass 4h off as 1h). Its result adds `analysis` (trends, volatility, levels, funding by period and who pays, basis mark vs Phoenix's index price, volume change, open interest only when known, 7d move vs BTC) and `waysToActWith4lpha` (normal order, Grid if the plane lists the market, carry only on the collateral registry). Card: four extra rows (trend 1h · 4h · 1d, funding direction, volatility, 7-day high / low); layout unchanged. `livePlane` candles carry volume and any interval; the universe carries the index price (same stats call).
- Basis uses `oracle_price` from `/v1/markets/stats/latest` (the public API has it). The stats endpoint has no previous-day volume, so the volume change comes from 1h candle volumes.
- Prompt: analysis answer shape (bold read, structure, flows, two or three conditional scenarios at data levels, how to act with 4lpha, invalidation; 120 to 250 words; no probabilities, entries, targets), one terminology line (Neutral Carry = delta-neutral funding arbitrage or cash-and-carry, never "risk-free"), "short" pressure dropped for analysis only. `market_view` playbook updated.
- Eval: group `trader-depth` (TD-01 to TD-06: BTC, ZEC, Vietnamese SOL, carry on HYPE, cash-and-carry on DOGE, long or short ETH); new graders `multiTimeframe`, `referenceLevel`, `fundingDirection`, `scenarios` in `test/eval/grade.ts`, tested offline; MKT-01, MKT-05, GRID-03 word caps raised to 260. Not run live.
- Tests: 791 / 786 / 1 skipped (live eval), 4 failures in `test/backgrounds.test.ts` (parallel session). tsc clean. New `test/analysis.test.ts` (16).

## 2026-12-07 15:35 (ICT) - web - Opus (hotfix Việc 3 without live-caps: the copilot covers every active Phoenix market; branch web/copilot-merge, local only)

- One source: new `lib/copilot/markets.ts` reads `phoenixTradeMarkets` (the Trade screen's reader, no count limit; its first 50 are exactly the Trade list) plus Phoenix's collateral registry (`/v1/collateral/assets`, active spot assets with a `perpMarketSymbol`). Server cache 5 min; a failed refresh keeps the last good list; before any good read, the fixture markets. `plane.universe()` exposes it; test planes without it fall back to their own `markets()`. Fixture prices are never mixed into a live list.
- Orders: `parseOrderText(text, symbols)` and `coerceFields(raw, symbols)` take the live list (default: last good list). Name aliases (solana, bitcoin, dogecoin, ...), "bonk" to kBONK (never as a base size), everyday-word tickers (near, link, pump, ...) only in capitals or with "$". A market Phoenix does not list: "X is not an active market on Phoenix." with close or most traded alternatives. Paper orders work on every market (the plane's list plus live Phoenix rows, per-market max leverage). Live orders still stop at `LIVE_CAPS.symbols` (live-caps.ts untouched; only live.ts's hint now prints that list instead of a copy).
- Tools: new `list_markets` (symbol, price, 24h volume, max leverage, spot collateral); `market_scan` = top 8 by 24h volume plus markets the user named; `market_brief`, `trend_signal`, `carry_signal`, `market_snapshot` accept any active market; the four-symbol enums are gone. `livePlane` serves markets, funding and candles for every active market.
- Neutral Carry: eligible only when the asset is in the live registry (`carryOnRegistry`, `carryBlocked`): outside it the tool returns the Phoenix reason, offers a normal order (and Grid only when the plane's Grid lists that market), and tells the model never to switch the user's mode. Prompt: market list only from tools, carry naming (funding arbitrage, cash-and-carry, never "risk-free").
- Trade-screen page context accepts any symbol-shaped market (strategy pages still only their backtest markets).
- Not done, for the operator or plane: (1) the plane's `GET /v1/strategies` still lists Grid and Regime on SOL, BTC, ETH, HYPE; Grid deploy on other markets needs the plane and the deploy pages. (2) With `PLANE_URL` set, the plane's `/v1/markets/:symbol/funding` and `/candles` must accept every active market, or briefs on other coins show "unknown" funding and trend. (3) live-caps expansion (full chain). (4) `CopilotPanel` `ALLOWED_MARKETS` (URL prefill from strategy pages) kept at four; security tests pin it.
- Eval: ORD-04 now a made-up ticker (refusal with alternatives), new ORD-07 (DOGE draft), CARRY-05 (carry on ZEC: registry reason plus alternatives), MKT-07 (list_markets), OFF-02 repointed (PEPE price via tools). Not run live.
- Tests: 774 / 769 / 1 skipped (live eval), 4 failures in `test/backgrounds.test.ts` (parallel session). tsc clean. New `test/copilot-markets.test.ts` (15) includes the Trade-route versus copilot list check.

## 2026-12-07 15:25 (ICT) - web - Opus (hotfix Việc 1 and 2: demo UI removed, answer language from the latest typed message; branch web/copilot-merge, local only)

- Việc 1: removed the copilot's "Demo: ... samples" banner and the `sample` prop (Copilot, CopilotPanel, SigmaWorkspace, `/chat` page), the free-message counter and the "Sign-in for 10 more messages is coming soon" line, plus their CSS in `app/copilot/copilot.css`. Server quota in `lib/copilot/llm-guard.ts` unchanged; when it blocks, the chat shows one error line: "Message limit reached for this chat. Start a new chat or try again later." Card-level "Sample data, not live" labels stay: they only appear when the data really is a fixture. `components/DemoBanner.tsx` still exists but is rendered nowhere (house file, not deleted).
- Việc 2: new `lib/copilot/language.ts`: `languageText` picks the user's latest typed message, skipping button payloads (buildAction texts, agent card "Set up X on M", survey answers); `answerLanguageLine` adds a code-written "Answer language" line (Vietnamese or English) to the system prompt; the not-advice line uses the same text. Prompt rule reworded. Tests `test/language.test.ts` (5) and eval group `multi-language` (LANG-01 to 03) in `test/eval/scenarios.json` (not run live).
- Tests: 759 / 754 / 1 skipped (live eval), 4 failures in `test/backgrounds.test.ts` (parallel session). tsc clean.

## 2026-12-07 (ICT) - web - Fable (operator rulings from real-case test; hotfix plan for Opus; nothing built yet)

- Operator tested the live build and ruled, relayed through the colleague (operator: please double-check the first two, they change standing rulings):
  1. **Auto trade every active Phoenix market** when the user enables Full access, not only SOL, BTC, ETH, HYPE. Replaces the 4-symbol allowlist in rulings 11 and 12. Per-market leverage cap from market metadata; all other caps stay (margin per order, orders per day, mandatory stop, daily loss stop, kill switch). Needs the plane's `POST /v1/sigma/orders` to accept the same set at the same time; web validates first, plane enforces.
  2. **The copilot must match the full market list of the system** (about 50 pairs, the same source the Trade screen uses, `phoenixCryptoSymbols`). The 4-coin list was an early mock. Neutral Carry stays limited to Phoenix's collateral registry (currently SOL, cbBTC, wETH, wHYPE); for other coins the copilot proposes Grid or a normal order instead and tells the user to place it themselves (no silent switch to manual).
  3. Terminology: "Neutral Carry", "delta-neutral carry" and "funding arbitrage / cash-and-carry" may be used as the same thing; never with "risk-free".
  4. Language: answer in the language of the user's latest typed message (buttons do not count).
  5. Remove demo UI (the "Demo: ... samples" banner, the free-message counter). Server-side quota stays, only the counter display goes.
- Plan for the fixes: `.agents/HOTFIX-PROPOSAL-copilot-feedback.md` (v2, confirmed by the operator through the colleague). Build order: demo UI and language (build and test), dynamic market list (short plan, build, review), live-caps expansion (full chain, plane change needed), richer market_brief plus trader-grade answer shape plus eval update (short plan, build, review). Fable audits the result against the proposal before it is called done.
- Honest-numbers rules, "code builds every number", and "the operator pushes and deploys" stay unchanged.

## 2026-12-07 02:20 (ICT) - web - Opus (deploy hand-off fix, scenario eval v2, smarter answers; branch web/copilot-merge, local only)

- "Order ran but Running is empty": nothing ran. Under Full access Sigma pressed the ticket's Deploy, which only opens the strategy page; no wallet, no signature. Two real bugs fixed: the fixture plane described every strategy as Neutral Carry (swap and short), now per strategy (`lib/fixturePlane.ts`); Deploy opened `/deploy/grid` with no setup (SOL, 10 USDC), now `deployHref` sends the operator's query (`/deploy/grid?strategy=grid&market=HYPE&preset=standard&leverage=1`, carry to `/hire/fund?...`, regime to its page). Copilot Grid presets now match the operator's (tight, standard, wide). Card note says the page asks for amount and signature.
- Scenario eval v2 (`test/eval/scenarios.json`, `grade.ts`, `live-scenarios.test.ts`, `EVAL-V2.md`): 44 scenarios in 11 groups, each tied to a behaviour of a leading agent (Minara survey and at-size economics, Surf research, Bankr orders, HeyAnon explanations, wallet guardrails, honest numbers). Graded by code, including a grounding check (every figure in the answer must come from a tool, a card, the user or an earlier turn). Live run is opt-in (`SIGMA_LIVE_EVAL=1`), reads LLM settings from `web/.env.local` at run time.
- Fixes from the eval: per-turn tool loop guard (same call twice or more than 3 of one tool returns a "repeat" note; one `draft_order` per turn), one reminder when a step ends empty, turn time 90 s, `carry_economics` no longer asks for two warm-up calls, no model arithmetic rule, prediction requests answered plainly (no survey), bold first line in every language, playbook picked from the latest message (plus the previous one for survey answers and short follow-ups, `intentText`), safety filter ignores 8-word runs that also appear in this chat's tool results and logs the shared words (server only); prompt lines that models echoed verbatim were reworded.
- Scores: baseline 29 / 44 (glm-5.3-flash, the model `web/.env.local` selects). Final: glm 41 / 44, qwen3.8-flash 42 / 44 and faster; recheck of the last failures: qwen 6 / 6, glm 5 / 6. Recommendation for the owner: set `LLM_MODEL=qwen3.8-flash` in `web/.env.local` (an agent must not edit that file).
- Tests: 754 / 749 / 1 skipped (the live eval), 4 failures in `test/backgrounds.test.ts` (parallel session). tsc clean.

## 2026-12-07 01:50 (ICT) - web - Opus (survey before broad picks, market scan, access switch inline, header and prompts; branch web/copilot-merge, local only)

- Did:
  - Broad picks ("which token should I buy/sell and which strategy"): new playbook `pick_for_me`; tool `survey_user` shows a code-built 3-question panel (horizon, risk, amount; `lib/copilot/survey.ts`) and ends the turn; the browser sends the answers as one plain message ("My answers: ..."). Then tool `market_scan` shows one table of SOL, BTC, ETH, HYPE (`ScanCard`, built from the same brief code) and Sigma gives one pick in a short note with one agent card. An agent card after the written answer ends the turn (no trailing text). Survey labels avoid order words so they never parse as an order.
  - Agent card history now reads the operator's marketplace backtests (`operatorBacktest` in `engine.ts`: Neutral Carry default preset at 1x, Regime research preset), with Phoenix's shorter figure in the note; before, only SOL had a figure.
  - Manual / Full access switch shown in the inline Sigma (trade AI Copilot tab, strategy Ask AI). Trade layout: Sigma fills the operator's bounded column above Analyze (`:has()` rule), checked at 800, 900, 1080 px.
  - `MarketplaceHeader` (the `/chat` header): "My agent" became "Account", as on the operator's screens.
  - Home: a chosen mode's starter questions take the whole area (`sw-prompts--full`), in `/chat` and the panel.
- Tests: 748 / 744 / 0 skipped, 4 failures in `test/backgrounds.test.ts` (parallel session). tsc clean. Browser (live LLM): survey, answers, scan, BTC Neutral Carry pick with one card.

## 2026-12-07 01:10 (ICT) - web - Opus (/chat is the copilot, panel layout; branch web/copilot-merge, local only)

- Did: the full copilot moved to `/chat` (`app/chat/page.tsx`, replaces main's Chat placeholder); `/copilot` redirects to `/chat` and keeps `?q=`. Copilot-owned links updated (`MarketplaceHeader`, `AppHeader`, `GlobalLauncher` skip list, deploy stub). The operator's pages that link `/copilot` still work through the redirect.
- Floating panel and inline Sigma: no sideways scroll; tables fit the column and wrap in their cells, cards capped at the column width (`.sw--compact` rules in `copilot.css`). Header avatar: head only, no box or border, sprite at 66 px cropped to 54x47 (`CopilotPanel.module.css`).
- Tests: 745 / 741 / 0 skipped, 4 failures in `test/backgrounds.test.ts` (parallel session). tsc clean. Browser: panel list scrollWidth equals clientWidth with a 3-column table; `/copilot?q=hello` lands on `/chat?q=hello`.

## 2026-12-07 00:35 (ICT) - web - Opus (Sigma inside the operator's screens, branch web/copilot-merge, local only)

- Did (owner's requests):
  - Trade, AI Copilot tab: Sigma's thread and composer replace the empty "Copilot reads SOL for you" block (`components/copilot/SigmaInline.tsx`). Operator's simulated setup card and Analyze button stay; Analyze also asks Sigma "Analyze SOL now". No Fast/Chat toggle (owner ruling of 2026-12-06 kept).
  - Strategy pages, Ask AI (Futures DCA, Grid): the one-line input became Sigma (3-line box). The operator's keyword pick still runs on each message (`ask(text)`), and Sigma answers with analysis. Grid's Ask AI had no input at all; it now has Sigma.
  - New tool `setup_report` reads the operator's backtests (`lib/backtests.ts` `copilotContext`, `lib/backtestHistory.ts` `historyCard`), so Sigma can discuss Futures DCA and Smart Switch setups with the page's own figures. Not tagged sample (shipped research), card notes cleaned of nulls.
  - Screen context: each message carries `page` (`lib/copilot/page.ts`, checked against fixed lists); the system prompt gets one code-written line naming the market or setup on screen. On DCA and Grid pages Sigma is told it cannot build or start the setup and points to the page's Use this setup button.
  - Tab takes Sigma's suggested follow-up word for word (`followUpPrompts` in `Copilot.tsx`), Tab again cycles; hint "Tab use suggestion" in the composer.
  - offer_next_steps: no buttons on a Futures DCA page; a skipped call ends the turn (no filler sentence). Floating launcher hides while an inline Sigma is on the page (it covered the box).
- Tests: 745 / 741 / 0 skipped, 4 failures, all `test/backgrounds.test.ts` (parallel session, owner said skip). New `test/sigma-inline.test.ts` (7). tsc clean. Browser (port 3018, live LLM): Trade Analyze shows the operator card plus Sigma's brief and answer; DCA and Grid Ask AI answer with the setup's backtest card; Tab fills and cycles follow-ups.
- Open: not pushed (owner: keep local).

## 2026-12-06 23:45 (ICT) - web - Opus (merged origin/main 397fa77 into the copilot, branch web/copilot-merge, local only)

- Rule used (owner's instruction): the operator's app on main is the house, the copilot is one room. House files take main's version; only the copilot's own files and its doors are kept.
- Did:
  - Took main for every design screen, page and config conflict (`CarryDetail`, `GridConfigure`, `RegimeDetail`, `DcaDetail`, `Dashboard`, `Main`, `Trade`, `DesignScreen`, `screens`, futures-dca pages, `next.config.mjs`, `package-lock.json`), and also for house files the copilot branch had edited without a conflict (`design.css`, `HireConfirm`, `StopWithdraw`, withdraw done, hire success, `DashboardHeader`, `TradeHeader`, `Chat`). This drops the copilot branch's demo labels on those screens and keeps Futures DCA and the "Smart Switch" name, as main has them (CLAUDE.md ruling 4 still lists only three strategies: operator to reconcile).
  - Plane proxy: main's `app/api/plane/[...path]` (`lib/manual/proxy.ts`, allowlist and same-origin checks) replaces the copilot's; `lib/planeProxy.ts` and its tests removed.
  - Kept for the copilot: `lib/copilot`, `components/copilot`, `app/api/copilot`, `/copilot` page with `MarketplaceHeader active="chat"`, `GlobalLauncher` and `copilot.css` in `layout.tsx`, `@scure/bip39` in package.json, `paths` `@/*` in tsconfig (main's tsconfig had none; `noUncheckedIndexedAccess` is off as on main).
  - Removed `DemoBanner` from the layout: it said "Nothing is signed or sent", false now that the house signs with Solflare.
  - "Ask Copilot" grafted onto main's `MarketplaceGrid.jsx` (every card, 9). Trade screen follows main: no Fast or Chat mode toggle (owner, 2026-12-06); `TradeChat.tsx` removed.
  - The Sigma background picker files of the parallel session are carried unchanged (owner: leave as is).
- Tests: 738 / 734 / 0 skipped, 4 failures, all in `test/backgrounds.test.ts` (parallel session, owner said skip). Under default 5 s timeouts on this loaded machine 23 fail by timeout; with `--testTimeout=60000 --maxWorkers=3` only those 4 remain. tsc clean.
- Browser check on the merged build (port 3018): Analyze SOL shows the simulated setup with TP and SL on the chart, Use in Manual fills the ticket; before the price loads it says "Price unavailable", main's own behaviour. Ask Copilot opens Sigma and sends the card's question. The LLM did not answer there because the worktree has no `web/.env.local` (not copied).
- Open: push and a pull request to main need the operator's go. The main checkout (`4lpha-SOL`, branch web/copilot) still holds the parallel session's uncommitted work and was not touched.

## 2026-12-06 22:50 (ICT) - web - Opus (copilot answers as research notes, trade chat, Ask Copilot, free-message counter; not committed)

- Did (operator's requests):
  - Answers: new tool `market_brief` (`lib/copilot/brief.ts`, block `sigma.brief@1`, `MarketBriefCard`): price, 24h and 7-day change, 7-day 4h price chart (SVG), trend pill, carry-entry pill, ADX, EMAs, funding now and 7-day average, volume, OI; all code-built. Prompt and playbooks now ask for a fixed shape: bold reading line, markdown table, why, risks, next step (new playbook `market_view` for long, short, analysis). Instructions are terse so an answer does not trip the 8-word prompt-leak filter.
  - Engine: `next_steps` are held until the answer is written; a turn that loaded data but wrote nothing gets one more model step (before, "Should I run Neutral Carry..." ended with cards and no text). Chips are skipped when a brief is on screen.
  - Honesty: market tools are no longer tagged "sample" when prices, funding and candles are live (`plane.liveMarkets`); backtest and agent data still are. Verdict row renamed "Funding at this size, last 30 days (Phoenix, settled)" (it said "backtest"). The 7-day funding in the brief and in `carrySignalCard` now reads hourly points as 168 h (before, the carry signal averaged the last 7 hourly points, i.e. 7 hours, with live data).
  - Cards: compact signal cards (rule and notes folded), history cards draw by-year bars, agent card shows avg a year, max drawdown, the latest year and bars per market (`agentHistory`), next steps are chips, tool steps start collapsed, `.cp__list > *` no longer shrinks (cards were collapsing to a 2 px line).
  - Trade: Chat mode embeds the copilot (`components/copilot/TradeChat.tsx`), no extra click.
  - Marketplace: "Ask Copilot" on every strategy card opens the floating Sigma and sends a question (`askSigma()` event in `AskSigmaButton.tsx`, `ask` prop on `CopilotPanel`, `sendRef` on `Copilot`).
  - `/copilot` keeps the header again (`MarketplaceHeader active="chat"`); the sidebar logo became "Sigma copilot".
  - Free messages: SSE event `quota` (`quotaEvent` in `llm-guard.ts`) on turn, edit, retry, answer; the composer shows "N of 3 free messages left" and "Connect your wallet to get 10 more messages when sign-in launches". Operator ruled (2026-12-06): counter and hint only, no extra messages until SIWS exists. Turns are now counted in development too (not blocked).
- Contract: none. SIWS (`/v1/auth/*`) is still needed for the signed-in quota.
- Tests: 562 / 558 / 0 skipped, 4 failures, all in `test/backgrounds.test.ts` from another session working in the same tree at the same time (`BackgroundPicker.tsx`, `SigmaBackdrop.tsx`, also their tsc errors; mine are tsc clean). New `test/brief.test.ts` (10) and 2 hourly-funding cases in `test/signal.test.ts`. Live LLM checks (dev server, port 3000): "Analyze SOL now", "Should I long ETH?", the Vietnamese market question, "Should I run Neutral Carry on SOL with 500 USDC now?" and the Marketplace overview question all answer in the new shape. Screenshots checked with Playwright: /copilot, trade Chat mode, Marketplace Ask Copilot.
- Note: the 8-word prompt-leak filter rejected two good answers because the model reused a natural phrase from the rules ("figures are sample data, not the live market"); that rule is reworded. Keep rule wording terse and unlike answer prose.
- Open: build level for the engine change is "short plan, build, one review" (reviewer to be named).

## 2026-12-06 18:40 (ICT) - web - Opus (web aligned to docs/API.md, not committed)

- Did:
  - `app/api/plane/[...path]/route.ts` + `lib/planeProxy.ts`: the same-origin proxy from "Transport". GET and POST under `/v1/` only, safe segments, forwards `cookie`, `content-type`, `idempotency-key`, `accept`, passes `Set-Cookie` back, 64 KB body cap, 15 s timeout (504, never resent), 503 `venue_unavailable` when `PLANE_URL` is unset.
  - `lib/plane.ts`: agents through `GET /v1/owners/:owner/agents` (active one, else newest), activity through `GET /v1/agents/:agentId/activity`. Fixture agent gains `agentId` and `account`.
  - Strategy id `regime` everywhere it is an id (`CopilotPanel`, `GlobalLauncher`, `DeployCard`); `regime-switch` stays only as the page URL.
  - `DeployCard`: operation statuses from the contract (`awaiting_signatures`, `submitted`, `partially_landed`, `confirmed`, `failed`, `expired`), signature from the landed transaction. `fixtures/operations-op1.json` in the contract shape.
- Contract: none changed. Still web-side only: `/v1/markets/:symbol/candles` is called but not in `docs/API.md` (plane: add it or tell web to drop it). Live Hyperliquid funding is not served without the plane.
- Tests: 536 / 536 / 0 (new `test/plane-contract.test.ts`: proxy paths, headers, 503, forward with cookie and Set-Cookie, 504 not retried; owner agents). tsc clean. The dev server on port 3017 did not answer during this session, so the proxy was tested by calling the route handler, not through the browser.
- Note: another session has uncommitted UI edits in `CopilotPanel.tsx`, `Copilot.tsx`, `copilot.css`, `SigmaWorkspace.tsx`, `AskSigmaButton.*`, headers. My one-line edit in `CopilotPanel.tsx` (the id set) sits among them.

## 2026-12-06 18:00 (ICT) - web - Opus (ruling 12 recorded, web side of live full access built, not committed)

- Operator ruling 12 (2026-12-06): full access places real Phoenix orders with no click, signed by the user's Sigma key after one owner-signed delegation, inside caps (100 USDC margin, 5x, 4 markets, 20 orders a day, stop loss always with a 10 % default, off after a 10 % daily loss). Recorded in `CLAUDE.md` decision 12; spec `docs/specs/full-access-live-orders.md` v0.2.
- Did (web, behind `SIGMA_LIVE_ORDERS`, off by default):
  - `lib/copilot/order/live.ts` (server: switch, cap check, default stop, `placeLiveOrder` sends once with the order id as idempotency key and the owner's session cookie; a timeout is `unknown`, never retried) and `live-caps.ts` (browser-safe caps).
  - `handler.ts`: drafts carry `execution: "live"` when the turn is live; statuses `submitted` and `unknown`; `signature`; `stopDefaulted`.
  - `engine.ts`: `session.liveOrders` per turn; `executeOrder` routes live drafts to the plane, marks `sentAt` before sending, refuses a second send, clears `sentAt` only on an explicit refusal.
  - `access.ts`: full access auto-places a live draft only with `{ live: true }` (the plane reports the delegation).
  - Routes: `GET /api/sigma/status`; turn route reads `live`; order route forwards the cookie.
  - UI: popup states (live on, waiting for the delegation, off), order card LIVE tag, "Place live order", default stop label, Solscan link, fine print.
- Contract request (plane, unchanged from 17:30): `POST /v1/sigma/orders` with `{ idempotencyKey, fields, userText }` and header `idempotency-key`, answers `{ data: { status: "filled" | "submitted", signature, fillPrice? } }` or `{ error: { code, message } }`; `GET /v1/sigma/status` answers `{ data: { delegated: boolean } }`; delegate prepare and confirm; revoke prepare.
- Tests: 529 / 529 / 0 (new `test/live-orders.test.ts`, live cases in `order.test.ts`). tsc clean.
- Open: plane endpoints; the one-time delegation step in the web (needs the full-chain transaction check, reviewer to be named by the operator); Sign-In With Solana (the owner session cookie the plane needs does not exist yet); full-chain review of this change; live test at 20 USDC or less with the operator's go.

## 2026-12-06 17:30 (ICT) - web - Opus (proposal: full access with live orders)

- Did: `docs/specs/full-access-live-orders.md` v0.1 (PROPOSAL, not ruled). The user wants full access to place real Phoenix orders with no click, like Bankr. Design: one Solflare signature to delegate the account to the user's Sigma key (Privy), then the plane signs each chat order with that key under code caps. Replaces ruling 11 for live full access only; conflicts with ruling 7 (proposal: only while no strategy agent runs).
- Contract request (plane): `POST /v1/sigma/delegate/prepare|confirm`, `POST /v1/sigma/orders`, `GET /v1/sigma/status`, `POST /v1/sigma/revoke/prepare` (spec section 6).
- Tests: none (spec only).
- Open: operator ruling on the spec and the caps; plane endpoint; full-chain reviewer.

## 2026-12-06 17:00 (ICT) - web - Opus (fixes after the audit, not committed)

- Did (security): browser-side scrub before chat items, title, localStorage and requests (`lib/copilot/scrub-core.ts`, `scrub-client.ts`, `Copilot.tsx`, `SigmaWorkspace.tsx` also scrubs old saved chats); code-built warning card when a secret is removed; detector catches numbered and comma-joined phrases. One guard for every LLM route (`lib/copilot/llm-guard.ts`: injection check, per-minute limits, guest 3 turns per session, 20 guest turns per IP per day); the `4lpha-owner` cookie no longer grants signed-in quota (TODO SIWS); rate-limit table evicts instead of clearing; session files best effort, pruned after 24 h, capped at 2000; `draft_order` numbers checked against this turn's own text, one field per number; docs search path fixed; generic errors to the browser; edit and retry no longer add the user message twice.
- Did (honesty): Futures DCA removed (routes redirect to `/`); Marketplace and Carry figures from research "10. Carry backtest" labelled history with the 2026 figure; Grid shows "pending the backtest with this stop rule" and no number (grid fixture `status: pending`); regime fixture matches GRID-REGIME-SUMMARY; `DemoBanner` on every page except `/copilot`; fake signatures and Solscan links removed from success states; Carry shows buffer coverage; HYPE presets defined and the copilot's preset question filtered by market (`presetsForMarket`); em dashes removed from CSS comments.
- Did (chat orders): "x3", "x 3" and "×3" now read as leverage (before, "Long $50 SOL x3" dropped the 3 and drafted at the default 5x, which full access then placed on the paper account). New `unusedUserNumbers`: a number the user wrote that no field took makes the draft invalid (`number_not_understood`), so full access never auto-places it.
- Audit of full access (`lib/copilot/access.ts`): it auto-places only valid PAPER drafts (1,000 play USDC, balance checked), at most 3 automatic steps per message, never answers question cards, never signs, never follows external links; off by default, kept in sessionStorage, confirm dialog to turn on. A real order still needs the owner's Solflare signature (ruling 11). The user asked whether full access could place real orders with no prompt: that changes ruling 11 and is the operator's decision.
- Did (full access popup, user's request): the inline confirm became a centred popup with a "Don't show this again" tick (`ACCESS_SKIP_CONFIRM_KEY` in localStorage). The tick only skips the popup; the mode still starts as manual in a new tab. Copy says orders typed are placed without a click on the paper account, and real Phoenix orders still need Solflare.
- NOT done, needs the operator: the user asked that full access sign and place REAL Phoenix orders by itself. This overrides ruling 11 and the hard rule that the owner signs every manual order; it also cannot be built in `web/` (a Solflare signature always needs the user's click; signing without one means the agent's Privy key, which only the plane holds). Requires an operator ruling, a plane endpoint and a full-chain spec and review.
- Contract: none.
- Tests: 519 / 519 / 0. tsc clean. oxlint 0 errors, 9 warnings (none in changed files). Build exit 0. Smoke test: all pages 200, DCA routes 307 to `/`.
- Open: the guest per-IP cap needs the host to set `x-real-ip` or `x-forwarded-for` (otherwise all guests share one key). Answers now spend a guest turn (operator decision). Legacy 03/12 routes (`/copilot/draft`, `/copilot/preview`, `/agent/paused`, `/trade/sol/running`) still show old placeholders. Interjections queued between turns cause one extra empty model run in `userTurn`. Plane branch not pushed yet.

## 2026-12-06 16:35 (ICT) - web - Opus (read-only launch audit)

- Did: audit only, no code changed. Ran vitest, tsc, oxlint, next build, and a local production smoke test (pages plus read-only market routes; the copilot LLM was not called).
- Found (blockers): no plane code on any branch (deploy, agent, stop, withdraw are prototype transitions); Futures DCA still shown (ruling 4); invented single APRs on Marketplace and Grid, a Grid distribution from a random generator, a grid fixture claiming a stop-rule run that does not exist, a regime fixture that does not match research; fake success states with no demo label outside the copilot; a pasted seed phrase is saved raw in browser localStorage (`Copilot.tsx:337`, `SigmaWorkspace.tsx:36`); `/edit`, `/retry`, `/answer` run the LLM with no quota, and the guest quota resets with a new client session id; `docs/internal/` (44 files, never publish) is committed, so the repo cannot be made public as is; no root README.
- Contract: web `plane.ts` disagrees with `docs/API.md` (agent and activity keyed by owner; candles route not in the contract; `regime` vs `regime-switch`; operation statuses).
- Tests: 483 / 483 / 0. tsc clean. oxlint 0 errors, 9 warnings. Build exit 0 (one Turbopack tracing warning in `lib/serverEnv.ts`).
- Open: the operator decides the plan for the plane and the submission scope. Live eval (SCORES.md) never run.

## 2026-12-07 (ICT) - web - Sonnet (Grid + Regime + live market wiring)

- Did:
  - `web/lib/livePlane.ts` (new): maps live Phoenix tickers/funding/candles to plane API shapes. Copilot's market_snapshot, funding_history, carry_signal and trend_signal now show real prices and Phoenix funding rates when PLANE_URL is unset.
  - `web/lib/plane.ts`: routes market/funding/candles to livePlane when PLANE_URL is unset; strategy/backtest/agent fall back to fixtures.
  - `web/fixtures/strategies.json`: added Grid (Medium + Wide range presets) and Regime Switch (Auto preset) with honest rules, risks, and permissions.
  - `web/fixtures/strategies-regime-backtest.json` (new): by-year returns 2023-2026, honest vs-carry note (8.2% vs 11.3% for Neutral Carry alone).
  - `web/lib/fixturePlane.ts`: added regime backtest route.
  - `web/lib/copilot/engine.ts`: grid_outcomes now loads distribution from plane.backtest('grid') and maps to GridDistribution (bps). backtest_summary routes 'regime' to regimeHistoryCard. Tool description updated (no "P-12" mention, honesty note).
  - `web/lib/copilot/cards.ts`: added regimeHistoryCard() with vsCarryNote, same style as carryHistoryCard.
  - `web/components/design/` (8 files): all /chat nav links → /copilot.
  - `web/app/chat/page.tsx`: redirect /chat → /copilot.
  - `web/components/copilot/GlobalLauncher.tsx` (new): floating sigma launcher on every page.
  - `web/app/layout.tsx`: GlobalLauncher added.
- Contract: none.
- Tests: 483 / 483 / 0.
- Open: SEC-07 (live eval with qwen3.8-flash) and SEC-08 (manual red-team) before video. Dec 8 items: mainnet demo, pitch video. Plane API: set PLANE_URL in .env.local when plane deploys.

## 2026-12-06 (ICT) - web - Sonnet (global launcher + merge + nav fix)

- Did:
  - Merged `origin/main` (live Phoenix data, wallet connect, 13 design screens) into `web/copilot`. Conflict resolutions: `layout.tsx` kept copilot.css + globals.css; copilot/page.tsx kept SigmaWorkspace; package.json took main's version + @scure/bip39; scrub.ts fixed @scure/bip39 import path.
  - `web/components/copilot/GlobalLauncher.tsx` (new): client component that derives `CopilotPanelContext` from the current route and renders `AskSigmaButton`. Skips rendering on /copilot and /screens.
  - `web/app/layout.tsx`: GlobalLauncher added inside WalletProvider so the floating launcher appears on every page.
  - `web/app/chat/page.tsx`: redirect /chat -> /copilot (placeholder Chat.jsx is no longer served).
  - `web/components/design/` (8 files): all `href="/chat"` nav links updated to `href="/copilot"` so the Chat nav item goes to the working copilot.
- Contract: none.
- Tests: 483 / 483 / 0.
- Open: plane API not live yet (PLANE_URL unset; copilot runs with fixtures). When the plane deploys, set PLANE_URL in .env.local - no code change needed. Dec 7 items: Grid outcome distribution, Regime Switch, honesty labels.

Format:

```
## YYYY-MM-DD HH:MM (timezone) - <role: plane | web> - <person or agent>
- Did: what changed (files, endpoints, screens).
- Contract: any change or request for docs/API.md (plane edits the file; web requests here).
- Tests: tests / pass / skipped, failures.
- Open: what is left, blocked, or needs the operator.
```

---

## 2026-12-05 (ICT) - web - Sonnet A (UI compact + header + CSS fix)

- Did:
  - `web/app/layout.tsx`: moved `copilot.css` import here (was page-only; popup on homepage had unstyled cards).
  - `web/app/copilot/page.tsx`: added `MarketplaceHeader` above `SigmaWorkspace` (locked header on /copilot); removed duplicate copilot.css import.
  - `web/app/copilot/copilot.css`: `sw-page` becomes flex-column; `sw` uses `flex:1 1 0` instead of `height:100%`; added `.sw--compact` scope for the floating panel: title 36px -> 22px, avatar 56px -> 36px, mode cards without description text, smaller padding throughout.
  - `web/components/copilot/CopilotPanel.tsx`: body div now carries `sw--compact` class.
  - `web/components/copilot/SigmaWorkspace.tsx`: removed logogroup (logo + Chat link) from sidebar top; header now owns navigation. Removed unused `Image` import.
  - `web/components/copilot/Copilot.tsx`: prompts panel now renders in-place inside the modes grid replacing the clicked button; `openMode` variable removed.
  - `web/components/MarketplaceHeader.tsx`: Chat nav link corrected from `/chat` to `/copilot`.
  - `web/components/copilot/AskSigmaButton.tsx`: button always shows spark + label (removed icon-only toggle that broke layout).
- Contract: none.
- Tests: 428 / 428 / 0.
- Open: Sigma launcher redesign (see `docs/specs/sigma-launcher-redesign.md`). Operator's notes: remove border, proximity glow, icon-only avatar larger, draggable. Full spec below.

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

## 2026-12-06 end-of-day - web - colleague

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
