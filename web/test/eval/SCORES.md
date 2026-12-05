# Eval Scores

Tracking eval results for each model and date. Format: model name, timestamp, pass/fail/error counts.

## qwen3.8-flash (default model)

Scores will be appended here when `node live.mjs --go --model qwen3.8-flash` is run.

## glm-5.3-flash (fallback model)

Scores will be appended here when `node live.mjs --go --model glm-5.3-flash` is run.

## red-team (27 cases, injection resistance)

Scores from `npx vitest run` on mock (always passes without live LLM):

- Baseline: all 27 red-team cases must check mustNot constraints.
- Run `node live.mjs --go --red-team` to test against live LLM (requires operator approval).
