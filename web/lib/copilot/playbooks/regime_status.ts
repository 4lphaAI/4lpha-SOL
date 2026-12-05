import type { Playbook } from "./index";

const regime_status: Playbook = {
  name: "regime_status",
  instruction:
    "Call trend_signal and carry_signal for the market. State the current regime (range, trend or unclear) in one sentence and what the Regime Switch agent would do in each regime in one sentence. Never predict a price or give a target.",
  tools: ["product_facts", "market_snapshot", "trend_signal", "carry_signal", "offer_next_steps"],
  answerShape:
    "One sentence on the current regime, one sentence on what the agent does in each regime. No price forecast. End with offer_next_steps.",
};

export default regime_status;
