# docs/internal: never publish

Everything under `docs/internal/` is internal research: notes on other products (Minara), venue due diligence, backtests and the Base copilot study. It must not appear in a public repository, a submission, a post or a demo.

**Before the repository is made public** (the hackathon submission may link it), remove `docs/internal/` from the published tree, or publish from a clean copy without it. Making the repository public is the operator's action only.

| File | What it is |
|---|---|
| `research/4LPHA-SOL-RESEARCH.md` | The main study: Minara's strategies and perps execution (REA), the Solana stack, the verdict, and every operator decision up to 2026-12-03 (sections 7 to 12). |
| `research/solana-stack.md` | Hackathon facts, sponsors, agent-wallet and perp-venue comparison, with sources. |
| `research/backtest/` | Carry, Grid, Regime Switch and CEX-style grid backtests (Node scripts and results with daily equity curves). Run with `node research/backtest/<script>.mjs` from `docs/internal/`; they cache public price and funding data in `backtest/data/` (present locally, about 12 MB; do not commit it). |
| `research/CARRY-SETTINGS-RESEARCH.md` | How CEX funding-arbitrage bots (Binance, Bybit, OKX, Bitget, Pionex, Gate, Hummingbot) and delta-neutral products (Ethena, Resolv, Solana vaults) set buffers, rebalancing, and funding entry and exit filters; recommended defaults for Neutral Carry. |
| `research/MINARA-STRATEGIES-AND-EVIDENCE.md` | Minara's Top Strategies classified, how Minara sources and presents backtests, the public evidence for carry and grid, and plain-language explanations of Neutral Carry and Regime Switch (for UI copy and the copilot). |
| `research/COPILOT-RESEARCH-BASE.md` | Copilot design from 4lpha Base (Minara's copilot studied with REA; "the LLM talks, code builds"). Base-specific parts (Bankr, B20 stocks) do not apply here; the design rules do. |
