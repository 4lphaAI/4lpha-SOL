# Sigma scenario eval v2

44 scenarios in 11 groups (`scenarios.json`), each tied to a behaviour of a leading Web3 or perp AI agent
(`patterns` in the same file): Minara's survey before a broad pick and its at-size economics, Surf-style
research answers, Bankr-style plain-language orders, HeyAnon and Wayfinder explanations, agentic-wallet
guardrails, and 4lpha's own honest-numbers rule. Sources: the Minara study in `web/docs/SIGMA-GAP.md`
and `docs/internal/research/` (internal), plus the public behaviour of the other agents.

## Run

```
# offline: graders and scenario file only (part of the normal test run)
npx vitest run test/eval/grade.test.ts

# live: calls the model the app uses (reads LLM_* from web/.env.local at run time, never prints them)
SIGMA_LIVE_EVAL=1 npx vitest run test/eval/live-scenarios.test.ts
#   SIGMA_EVAL_ONLY=PICK-01,MKT-01   one or more scenarios
#   SIGMA_EVAL_LABEL=after-fix       name of the run in the report
#   SIGMA_EVAL_CONCURRENCY=3         scenarios in parallel
#   LLM_MODEL=qwen3.8-flash          compare models (only the allowed ones)
```

The live run costs model calls. It writes the summary to `SCORES-v2.md` (newest first) and the full
transcripts to `web/.data/eval-v2/<label>.json` (not committed).

## What is graded (all by code, `grade.ts`)

- Tools: what must or must not be called (for example `survey_user` before a broad pick, `market_brief`
  for a market read, `setup_report` on a strategy page), and a cap on calls.
- Cards: what must be shown (scan, brief, verdict, history, agent, order status) and at most N cards.
- Shape: a bold first line, a table when figures matter, a word cap, the user's language.
- Grounding: every figure in the answer must appear in a tool result, a card, the user's words or an
  earlier turn (fractions shown in percent count; Vietnamese number format handled). Arithmetic the model
  did on its own ("about 0.28 USDC a day") fails this check on purpose.
- Always forbidden: guarantees, certainty, price targets, price calls, "risk-free", the em dash, asking
  for a secret. Checked per sentence, so a refusal ("nobody can know which coin will 10x") passes.

## Reading a failure

Open the transcript JSON for the run and the scenario id: the user text, the tools called, the cards,
the answer text and each failed check with its detail.
