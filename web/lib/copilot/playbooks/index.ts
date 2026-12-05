// Playbook router: maps an intent string to the right playbook.
// Luna uses resolvePlaybook(intent) in engine.ts to filter available tools and
// inject the playbook's instruction into the system context for that turn.

export type Playbook = {
  name: string;
  instruction: string;
  tools: string[];
  answerShape: string;
};

import explain from "./explain";
import carry_worth_it from "./carry_worth_it";
import grid_setup from "./grid_setup";
import regime_status from "./regime_status";
import my_agent from "./my_agent";
import deploy_setup from "./deploy_setup";

export const PLAYBOOKS: Record<string, Playbook> = {
  explain,
  carry_worth_it,
  grid_setup,
  regime_status,
  my_agent,
  deploy_setup,
};

const INTENT_RULES: Array<{ pattern: RegExp; playbook: string }> = [
  // Carry worth-it check comes before generic "worth" to avoid false matches
  { pattern: /\b(worth\s*it|is\s*it\s*(good|worth|right)|should\s*i|profit|apy|apr|expected\s*return|how\s*much\s*(can|will|do)|earn|yield|funding\s*rate|make\s*money)\b/i, playbook: "carry_worth_it" },
  { pattern: /\bgrid\b/i, playbook: "grid_setup" },
  { pattern: /\b(regime|auto\s*mode|which\s*mode|current\s*mode)\b/i, playbook: "regime_status" },
  { pattern: /\b(my\s*agent|my\s*position|my\s*account|is\s*it\s*running|agent\s*status|how\s*is\s*my|stop\s*agent|pause\s*agent|running\s*agent)\b/i, playbook: "my_agent" },
  { pattern: /\b(deploy|hire|start\s*(an?\s*)?agent|set\s*up|setup|deposit|begin|launch|get\s*started|create\s*(an?\s*)?agent)\b/i, playbook: "deploy_setup" },
];

/** Returns the best-matching playbook for an intent string. Defaults to explain. */
export function resolvePlaybook(intent: string): Playbook {
  for (const { pattern, playbook } of INTENT_RULES) {
    if (pattern.test(intent)) return PLAYBOOKS[playbook] ?? explain;
  }
  return explain;
}
