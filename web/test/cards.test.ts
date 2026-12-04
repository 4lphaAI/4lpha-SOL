import { describe, expect, it } from "vitest";
import { agentCard, carryHistoryCard, gridHistoryCard } from "@/lib/copilot/cards";
import { getSession, userTurn, type PlaneReads } from "@/lib/copilot/engine";
import { fixtureGet, fixtureValidate } from "@/lib/fixturePlane";
import type { LlmClient } from "@/lib/llm";
import type { CopilotEvent, Market, Strategy } from "@/lib/types";

const markets = fixtureGet<Market[]>("/v1/markets");
const carry = fixtureGet("/v1/strategies/neutral-carry/backtest");

describe("carryHistoryCard", () => {
  const card = carryHistoryCard(carry, "SOL", markets)!;
  it("lists every year as a table row, signed, in percent", () => {
    expect(card.columns).toEqual(["Year", "Return"]);
    expect(card.rows.map((r) => r.cells)).toEqual([
      ["2023", "+9.6 %"],
      ["2024", "+27.6 %"],
      ["2025", "+3.4 %"],
      ["2026 (to date)", "+1.3 %"],
    ]);
  });
  it("labels the source, Phoenix's own figure and the rate now", () => {
    expect(card.eyebrow).toBe("Backtest, not a forecast");
    expect(card.subtitle).toContain("Hyperliquid");
    expect(card.notes.join(" ")).toContain("1.3 % a year since 2025-11-20");
    expect(card.notes.join(" ")).toContain("10.9 % a year");
    expect(card.notes.join(" ")).toContain("not an expected return");
  });
  it("returns no card for a market without a backtest", () => expect(carryHistoryCard(carry, "ETH", markets)).toBeNull());
});

describe("gridHistoryCard", () => {
  it("shows the distribution and stop rule, never a single return", () => {
    const card = gridHistoryCard(fixtureGet("/v1/strategies/grid/backtest"))!;
    expect(card.columns).toEqual(["Preset", "Windows", "Win rate", "Median", "Worst 10 %", "Worst"]);
    expect(card.rows[0]!.cells).toEqual(["SOL, 45 days, about 25 % each side", "160", "51.0 %", "+0.4 %", "-18.0 %", "-41.0 %"]);
    expect(card.notes[0]).toBe("Stop rule: 2 steps outside the range.");
  });
});

describe("agentCard", () => {
  it("shows facts from the strategy list and no return figure", () => {
    const [s] = fixtureGet<Strategy[]>("/v1/strategies");
    const card = agentCard(s!, "ETH");
    expect(card.market).toBe("ETH");
    expect(card.facts).toContainEqual({ label: "Deposit", value: "50 to 2,000 USDC" });
    expect(card.facts).toContainEqual({ label: "4lpha fee", value: "Not set yet" });
    expect(JSON.stringify(card)).not.toMatch(/apr|return/i);
  });
  it("falls back to the default market for an unknown one", () => {
    const [s] = fixtureGet<Strategy[]>("/v1/strategies");
    expect(agentCard(s!, "DOGE").market).toBe("SOL");
  });
});

describe("agent card choice", () => {
  const plane: PlaneReads = {
    strategies: async () => fixtureGet<Strategy[]>("/v1/strategies"),
    markets: async () => markets,
    funding: async () => ({}),
    backtest: async () => carry,
    agent: async () => ({}),
    activity: async () => ({}),
    validate: async (d) => fixtureValidate(d),
  };
  const quiet: LlmClient = { chat: async () => ({ content: "ok", toolCalls: [] }) };

  it("keeps a valid market chosen on the card", async () => {
    const s = getSession("cards-session-1");
    await userTurn(s, "Set up", quiet, plane, () => {}, { strategyId: "neutral-carry", market: "HYPE" });
    expect(s.answers).toMatchObject({ strategyId: "neutral-carry", market: "HYPE" });
  });
  it("ignores a market the strategy does not list", async () => {
    const s = getSession("cards-session-2");
    await userTurn(s, "Set up", quiet, plane, () => {}, { strategyId: "neutral-carry", market: "DOGE" });
    expect(s.answers.market).toBeUndefined();
  });
  it("shows the history card once even if the model asks twice", async () => {
    const s = getSession("cards-session-3");
    let n = 0;
    const twice: LlmClient = {
      chat: async () =>
        ++n === 1
          ? { content: "", toolCalls: [1, 2].map((i) => ({ id: `b${i}`, name: "backtest_summary", arguments: '{"strategyId":"neutral-carry","symbol":"SOL"}' })) }
          : { content: "done", toolCalls: [] },
    };
    const events: CopilotEvent[] = [];
    await userTurn(s, "history?", twice, plane, (e) => events.push(e));
    expect(events.filter((e) => e.type === "history_card")).toHaveLength(1);
  });
});

describe("agent card turn", () => {
  it("holds questions back while the agent card waits for Set up", async () => {
    const { getSession: gs, userTurn: ut } = await import("@/lib/copilot/engine");
    const plane: PlaneReads = {
      strategies: async () => fixtureGet<Strategy[]>("/v1/strategies"),
      markets: async () => markets,
      funding: async () => ({}),
      backtest: async () => carry,
      agent: async () => ({}),
      activity: async () => ({}),
      validate: async (d) => fixtureValidate(d),
    };
    let n = 0;
    const eager: LlmClient = {
      chat: async () =>
        ++n === 1
          ? {
              content: "",
              toolCalls: [
                { id: "s1", name: "suggest_agent", arguments: '{"strategyId":"neutral-carry"}' },
                { id: "q1", name: "ask_user", arguments: '{"slot":"market","strategyId":"neutral-carry"}' },
              ],
            }
          : { content: "Pick a market on the card.", toolCalls: [] },
    };
    const events: CopilotEvent[] = [];
    await ut(gs("cards-session-4"), "I want to deposit", eager, plane, (e) => events.push(e));
    expect(events.filter((e) => e.type === "agent_card")).toHaveLength(1);
    expect(events.filter((e) => e.type === "question")).toHaveLength(0);
  });
});
