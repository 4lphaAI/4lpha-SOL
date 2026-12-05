import type { Playbook } from "./index";

const explain: Playbook = {
  name: "explain",
  instruction:
    "Answer the question directly in one to two sentences. Call backtest_summary or funding_history if the user asks about history or numbers. End with offer_next_steps.",
  tools: ["product_facts", "market_snapshot", "funding_history", "backtest_summary", "offer_next_steps"],
  answerShape:
    "One to two sentences answering the question, then offer_next_steps with up to 3 relevant action ids.",
};

export default explain;
