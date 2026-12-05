import type { Playbook } from "./index";

const my_agent: Playbook = {
  name: "my_agent",
  instruction:
    "Call agent_status with the owner address. Report state, strategy, market, positions, buffer and margin health from the tool result in one short paragraph. If no active agent exists, say so and suggest set_up.",
  tools: ["agent_status", "offer_next_steps"],
  answerShape:
    "One short paragraph covering agent state, strategy, market, positions, buffer and margin health. If no agent: one sentence saying so, then offer_next_steps with set_up.",
};

export default my_agent;
