// Browser side of the copilot transport: POST, then read server-sent events from the response body.
import type { AgentCardEvent, HistoryCardEvent, NextStepsEvent, QuestionEvent, SignalCardEvent, StrategyCardEvent } from "../types";

export type Handlers = {
  text: (t: string) => void;
  toolStart: (label: string) => void;
  toolResult: (label: string) => void;
  question: (q: QuestionEvent) => void;
  card: (c: StrategyCardEvent) => void;
  history: (c: HistoryCardEvent) => void;
  agent: (c: AgentCardEvent) => void;
  nextSteps: (c: NextStepsEvent) => void;
  signal: (c: SignalCardEvent) => void;
  disclaimer: (text: string) => void;
  error: (message: string) => void;
};

export async function streamCopilot(path: string, body: unknown, h: Handlers, signal?: AbortSignal): Promise<void> {
  const res = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal });
  if (!res.ok || !res.body) {
    let message = "The copilot is not available right now.";
    try {
      const j = (await res.json()) as { error?: { message?: string } };
      if (j.error?.message) message = j.error.message;
    } catch {
      // keep the default sentence
    }
    h.error(message);
    return;
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let idx: number;
    while ((idx = buf.indexOf("\n\n")) >= 0) {
      const chunk = buf.slice(0, idx);
      buf = buf.slice(idx + 2);
      dispatch(chunk, h);
    }
  }
}

export function dispatch(chunk: string, h: Handlers) {
  let event = "message";
  let data = "";
  for (const line of chunk.split("\n")) {
    if (line.startsWith("event: ")) event = line.slice(7).trim();
    else if (line.startsWith("data: ")) data += line.slice(6);
  }
  let payload: Record<string, unknown> = {};
  try {
    payload = data ? (JSON.parse(data) as Record<string, unknown>) : {};
  } catch {
    return;
  }
  switch (event) {
    case "text_delta":
      h.text(String(payload.text ?? ""));
      break;
    case "tool_start":
      h.toolStart(String(payload.label ?? ""));
      break;
    case "tool_result":
      h.toolResult(String(payload.label ?? ""));
      break;
    case "question":
      h.question(payload as unknown as QuestionEvent);
      break;
    case "strategy_card":
      h.card(payload as unknown as StrategyCardEvent);
      break;
    case "history_card":
      h.history(payload as unknown as HistoryCardEvent);
      break;
    case "agent_card":
      h.agent(payload as unknown as AgentCardEvent);
      break;
    case "next_steps":
      h.nextSteps(payload as unknown as NextStepsEvent);
      break;
    case "signal_card":
      h.signal(payload as unknown as SignalCardEvent);
      break;
    case "disclaimer":
      h.disclaimer(String(payload.text ?? ""));
      break;
    case "error":
      h.error(String(payload.message ?? "Something went wrong."));
      break;
  }
}

export const DRAFT_KEY = "4lpha-sol:draft:v1";
