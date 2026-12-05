import type { Playbook } from "./index";

const carry_worth_it: Playbook = {
  name: "carry_worth_it",
  instruction:
    "Call carry_economics to get the verdict card, then write one sentence that matches the card state (worth_it_by_rule, not_now, or unknown) and one sentence of reasoning. Never quote a figure that is not in the card.",
  tools: ["product_facts", "funding_history", "backtest_summary", "carry_economics", "offer_next_steps"],
  answerShape:
    "One sentence matching the verdict card state, one sentence of reasoning. No figures outside the card. End without offer_next_steps (the card already has a next step).",
};

export default carry_worth_it;
