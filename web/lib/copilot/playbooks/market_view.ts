import type { Playbook } from "./index";

const market_view: Playbook = {
  name: "market_view",
  instruction:
    "market_brief first (market named, else SOL). Then the answer shape. Cases: long / short / carry. No price target, entry or stop level.",
  tools: ["market_brief", "product_facts", "funding_history", "backtest_summary", "offer_next_steps"],
  answerShape:
    "Bold reading line, 3 to 6 row table, two or three sentences of analysis, up to three risk bullets, one next step. No price forecast.",
};

export default market_view;
