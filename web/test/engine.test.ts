import { describe, expect, it } from "vitest";
import { answerTurn, getSession, userTurn, type PlaneReads } from "@/lib/copilot/engine";
import { amountOptions } from "@/lib/copilot/questions";
import { fixtureGet, fixtureValidate } from "@/lib/fixturePlane";
import { mockClient, type LlmClient } from "@/lib/llm";
import type { CopilotEvent, QuestionEvent, Strategy } from "@/lib/types";

const plane: PlaneReads = {
  strategies: async () => fixtureGet<Strategy[]>("/v1/strategies"),
  markets: async () => fixtureGet("/v1/markets"),
  funding: async () => fixtureGet("/v1/markets/SOL/funding"),
  backtest: async (id) => fixtureGet(`/v1/strategies/${id}/backtest`),
  agent: async () => fixtureGet("/v1/agents/x"),
  activity: async () => fixtureGet("/v1/agents/x/activity"),
  validate: async (d) => fixtureValidate(d),
};

function collect() {
  const events: CopilotEvent[] = [];
  return { events, emit: (e: CopilotEvent) => events.push(e) };
}
const questions = (ev: CopilotEvent[]) => ev.flatMap((e) => (e.type === "question" ? [e.question] : []));

describe("copilot loop", () => {
  it("asks with code-built options, then emits a validated strategy card", async () => {
    const s = getSession("test-session-1");
    const client = mockClient();
    const a = collect();
    await userTurn(s, "Set up Neutral Carry", client, plane, a.emit);
    const qs = questions(a.events);
    expect(qs.map((q) => q.header)).toEqual(["Market", "Amount"]);
    expect(qs[0]!.options.map((o) => o.id)).toEqual(["SOL", "BTC", "ETH", "HYPE"]);

    const b = collect();
    await answerTurn(s, { questionId: qs[0]!.questionId, optionIds: ["ETH"] }, client, plane, b.emit);
    expect(b.events).toEqual([]); // waits for the second answer

    const c = collect();
    await answerTurn(s, { questionId: qs[1]!.questionId, optionIds: [], otherText: "150" }, client, plane, c.emit);
    const card = c.events.find((e) => e.type === "strategy_card");
    expect(card && card.type === "strategy_card" && card.card.normalized).toEqual({
      strategyId: "neutral-carry",
      market: "ETH",
      preset: "standard",
      params: { bufferBps: 2000 },
      amountMicro: "150000000",
    });
  });

  it("rejects an option id that was not offered and an unparseable amount", async () => {
    const s = getSession("test-session-2");
    const a = collect();
    await userTurn(s, "go", mockClient(), plane, a.emit);
    const [market, amount] = questions(a.events) as [QuestionEvent, QuestionEvent];
    const b = collect();
    await answerTurn(s, { questionId: market.questionId, optionIds: ["DOGE"] }, mockClient(), plane, b.emit);
    expect(b.events[0]).toEqual({ type: "error", message: "Pick one of the options." });
    const c = collect();
    await answerTurn(s, { questionId: amount.questionId, optionIds: [], otherText: "lots" }, mockClient(), plane, c.emit);
    expect(c.events[0]).toEqual({ type: "error", message: "Type an amount in USDC, for example 150." });
  });

  it("never lets the model's own amount through draft_strategy", async () => {
    const s = getSession("test-session-3");
    const sneaky: LlmClient = {
      async chat(messages) {
        if (messages.at(-1)?.role === "user")
          return { content: "", toolCalls: [{ id: "t1", name: "draft_strategy", arguments: '{"strategyId":"neutral-carry","amountMicro":"999000000"}' }] };
        return { content: "ok", toolCalls: [] };
      },
    };
    const a = collect();
    await userTurn(s, "deploy 999", sneaky, plane, a.emit);
    expect(a.events.some((e) => e.type === "strategy_card")).toBe(false);
    const toolMsg = s.messages.find((m) => m.role === "tool");
    expect(toolMsg && "content" in toolMsg && toolMsg.content).toContain('"missing":["amount"]');
  });

  it("caps questions at two per turn", async () => {
    const s = getSession("test-session-4");
    const greedy: LlmClient = {
      async chat() {
        return {
          content: "",
          toolCalls: ["strategy", "market", "preset"].map((slot, i) => ({ id: `g${i}`, name: "ask_user", arguments: JSON.stringify({ slot, strategyId: "neutral-carry" }) })),
        };
      },
    };
    const a = collect();
    await userTurn(s, "hi", greedy, plane, a.emit);
    expect(questions(a.events)).toHaveLength(2);
  });
});

describe("amountOptions", () => {
  it("stays inside the strategy limits", async () => {
    const [s] = fixtureGet<Strategy[]>("/v1/strategies");
    expect(amountOptions(s!)).toEqual(["50000000", "100000000", "250000000", "500000000"]);
  });
});

describe("percentify", async () => {
  const { percentify } = await import("@/lib/copilot/rates");
  it("turns API fractions into labelled percents", () => {
    expect(percentify({ fundingApr: "0.109", fundingRate1h: "0.0000125", byYear: { "2024": "0.276" }, apr: "0.113", markPrice: "71.06" })).toEqual({
      fundingApr: "10.9 %",
      fundingRate1h: "0.00125 % per hour",
      byYear: { "2024": "27.6 %" },
      apr: "11.3 %",
      markPrice: "71.06",
    });
  });
});
