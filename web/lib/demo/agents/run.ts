// Runs demo agents each tick and answers the questions every route needs: which agent is active, and its valuation.
import { valuation, type Quotes } from "../exchange";
import { allSessions, type DemoState } from "../store";
import type { DemoAgent } from "./types";
import { stepGrid } from "./grid";
import { stepCarry } from "./carry";
import { stepDca } from "./dca";
import { stepRegime } from "./regime";
import { recordDaily } from "../account";

/** The owner's agent that is not stopped (one at a time, ruling 7). */
export function activeAgent(s: DemoState): DemoAgent | null {
  return s.agents.find((a) => a.state !== "stopped") ?? null;
}

export function agentById(agentId: string): { session: DemoState; agent: DemoAgent } | null {
  for (const s of allSessions()) {
    const a = s.agents.find((x) => x.agentId === agentId);
    if (a) return { session: s, agent: a };
  }
  return null;
}

/** Agent equity = account equity less what the owner held outside the agent's amount at the start. */
export function agentEquity(s: DemoState, a: DemoAgent, q: Quotes): number {
  return valuation(s.account, q).equity - a.baselineUsdc;
}

export async function stepAgents(s: DemoState, q: Quotes, now: number) {
  recordDaily(s, q, now);
  for (const a of s.agents) {
    if (a.state === "stopped" || a.state === "preparing") continue;
    switch (a.strategyId) {
      case "grid":
        await stepGrid(s, a, q, now);
        break;
      case "neutral-carry":
        await stepCarry(s, a, q, now);
        break;
      case "futures-dca":
        await stepDca(s, a, q, now);
        break;
      case "regime":
        await stepRegime(s, a, q, now);
        break;
    }
    if ((a.state as string) !== "stopped") {
      a.equityUsdc = agentEquity(s, a, q);
      a.valuationAt = now;
    }
  }
}
