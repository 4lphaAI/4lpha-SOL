import type { Playbook } from "./index";

const carry_worth_it: Playbook = {
  name: "carry_worth_it",
  instruction:
    "carry_economics first (verdict card). Then the answer shape; bold line = card state (worth_it_by_rule / not_now / unknown). Figures only from the card or tools.",
  tools: ["product_facts", "funding_history", "backtest_summary", "carry_economics", "offer_next_steps"],
  answerShape:
    "Bold verdict line, a 3 to 5 row table, two or three sentences of why, up to three risk bullets, one next step. No figures outside the card and tools.",
};

export default carry_worth_it;
