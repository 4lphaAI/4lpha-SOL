// One small LLM interface (provider is open decision 4). The default client speaks the OpenAI-compatible
// chat completions format, which the Bankr LLM gateway serves at https://llm.bankr.bot/v1. An Anthropic key goes to
// Anthropic instead (see providerFor): a stopgap, the operator returns to Bankr by putting a Bankr key back.
// The key is read from the server environment at call time and never logged or returned.
import { mockLab } from "./lab/mock";

export type ChatRole = "system" | "user" | "assistant" | "tool";
export type ToolCall = { id: string; name: string; arguments: string };
export type ChatMessage =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string | null; tool_calls?: ToolCall[] }
  | { role: "tool"; tool_call_id: string; content: string };

export type ToolSpec = { name: string; description: string; parameters: Record<string, unknown> };
export type ChatResult = { content: string; toolCalls: ToolCall[] };

export interface LlmClient {
  chat(messages: ChatMessage[], tools: ToolSpec[]): Promise<ChatResult>;
}

/**
 * The only models the copilot may call. Fixed in code so neither a user nor a stray env value can switch
 * to an expensive model. claude-haiku-5.5 comes first, whatever LLM_MODEL says (operator, 2026-12-29: a value left in the
 * environment had put qwen first without anybody noticing). It was picked on the numbers (operator, 2026-12-08: 60 / 65 on the eval at
 * about 5.8 s a scenario, against qwen's 58 / 65 at 13.9 s; Bankr price 0.10 / 0.50 USD per 1M tokens).
 * qwen is the fallback when haiku is down. At most two calls per step.
 */
export const ALLOWED_MODELS = ["claude-haiku-5.5", "qwen3.8-flash"] as const;
export type AllowedModel = (typeof ALLOWED_MODELS)[number];
export const DEFAULT_MODEL: AllowedModel = "claude-haiku-5.5";

/** Haiku first, then the other allowed model. Only a live evaluation (SIGMA_LIVE_EVAL=1) may ask for another order. */
export function modelOrder(wanted?: string): AllowedModel[] {
  const primary = process.env.SIGMA_LIVE_EVAL === "1" ? ALLOWED_MODELS.find((m) => m === wanted?.trim()) ?? DEFAULT_MODEL : DEFAULT_MODEL;
  return [primary, ...ALLOWED_MODELS.filter((m) => m !== primary)];
}

type Provider = { baseUrl: string; models: string[]; temperature?: number };

/**
 * The kind of key decides where it is sent, so a change of key is the whole change of provider and a key never reaches the
 * other one. Anthropic (temporary, operator 2026-12-31) serves the same format; it writes the model with a hyphen, refuses a
 * temperature for Haiku 5.5 and has no qwen, so Haiku 4.5 is the fallback there (1 / 5 USD per 1M tokens, ten times the price).
 */
export function providerFor(key: string): Provider {
  if (key.startsWith("sk-ant-")) return { baseUrl: "https://api.anthropic.com/v1", models: ["claude-haiku-5-5", "claude-haiku-4-5"] };
  return { baseUrl: (process.env.LLM_BASE_URL?.trim() || "https://llm.bankr.bot/v1").replace(/\/$/, ""), models: modelOrder(process.env.LLM_MODEL), temperature: 0.3 };
}

/**
 * Haiku 5.5 thinks before it answers unless told not to, and that counts as output. At 2,500 two of 677
 * answers reached the limit on the live sentences (2026-12-24) and one ended in the middle of a word. Only what is used is paid.
 */
export const MAX_OUTPUT_TOKENS = 6000;
/** An answer that hit the limit ends at its last whole line or sentence. Nothing is left of one that has none. */
export function wholeLines(text: string): string {
  // "The return was 12." may have been 12.5.
  const cut = text.trimEnd().replace(/\S{0,40}\d[.,]$/, "").trimEnd(), ends = [...cut.matchAll(/[.!?][*_)\]"'”’]{0,4}(?=\s)|[。！？]|\n/g)].at(-1);
  return /[.!?。！？][*_)\]"'”’]{0,4}$/.test(cut) ? cut : ends ? cut.slice(0, ends.index + ends[0].length).trimEnd() : "";
}
/** Not "try again": an order card of this very turn may stand above, and the same words would make a second one. */
const CUT_SHORT = "The copilot's answer was cut short. If it showed a card, that card still stands; ask only for what is missing.";
const isJson = (s: string): boolean => { try { JSON.parse(s || "{}"); return true; } catch { return false; } };

export class LlmError extends Error {
  override name = "LlmError";
}

type OpenAiToolCall = { id: string; type: "function"; function: { name: string; arguments: string } };

function toWire(m: ChatMessage): Record<string, unknown> {
  if (m.role === "assistant") {
    return {
      role: "assistant",
      content: m.content,
      ...(m.tool_calls?.length
        ? { tool_calls: m.tool_calls.map((t) => ({ id: t.id, type: "function", function: { name: t.name, arguments: t.arguments } })) }
        : {}),
    };
  }
  return m;
}

type Attempt = { ok: true; result: ChatResult } | { ok: false; fallback: boolean; message: string };

/** Errors worth retrying on the other model: the model or provider is down. Key, credit and rate errors are not. */
export function shouldFallback(status: number): boolean {
  return status === 404 || status === 408 || status >= 500;
}

async function callModel(model: string, key: string, { baseUrl, temperature }: Provider, messages: ChatMessage[], tools: ToolSpec[]): Promise<Attempt> {
  let res: Response;
  try {
    res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        max_tokens: MAX_OUTPUT_TOKENS,
        ...(temperature === undefined ? {} : { temperature }),
        messages: messages.map(toWire),
        tools: tools.map((t) => ({ type: "function", function: t })),
        tool_choice: "auto",
      }),
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    return { ok: false, fallback: true, message: "The copilot's model did not answer in time." };
  }
  if (!res.ok) {
    // Status only: the provider's body may echo request details.
    const message =
      res.status === 401 || res.status === 403
        ? "The copilot's model key was refused."
        : res.status === 402
          ? "The copilot's model account is out of credit."
          : res.status === 429
            ? "The copilot is busy. Try again in a minute."
            : `The copilot's model is not available (HTTP ${res.status}).`;
    return { ok: false, fallback: shouldFallback(res.status), message };
  }
  let json: { choices?: Array<{ finish_reason?: string; message?: { content?: string | null; tool_calls?: OpenAiToolCall[] } }>; usage?: Record<string, unknown> };
  try {
    json = (await res.json()) as typeof json;
  } catch {
    return { ok: false, fallback: true, message: "The copilot's model returned an unreadable answer." };
  }
  const choice = json.choices?.[0];
  const msg = choice?.message;
  if (!msg) return { ok: false, fallback: true, message: "The copilot's model returned an empty answer." };
  const cut = choice.finish_reason === "length" || choice.finish_reason === "max_tokens", content = cut ? wholeLines(msg.content ?? "") : (msg.content ?? "");
  if (cut) {
    // In production too: a cut answer is otherwise invisible. Counts only, never message content.
    console.warn(`[llm] ${model} reached the output limit of ${MAX_OUTPUT_TOKENS}: tools=${msg.tool_calls?.length ?? 0} content=${(msg.content ?? "").length}`);
    // Half a tool call would run with no fields at all. The other model would get the same long question, so it is not asked and paid as well.
    if (msg.tool_calls?.some((t) => !t.function.arguments?.trim() || !isJson(t.function.arguments))) return { ok: false, fallback: false, message: CUT_SHORT };
    if (!msg.tool_calls?.length && !content) return { ok: false, fallback: false, message: CUT_SHORT };
  }
  if (process.env.NODE_ENV !== "production") {
    // Counts only: never message content.
    console.info(`[llm] ${model} finish=${choice?.finish_reason} tools=${(msg.tool_calls ?? []).map((t) => t.function.name).join(",") || 0} content=${(msg.content ?? "").length} usage=${JSON.stringify(json.usage ?? {})}`);
  }
  return {
    ok: true,
    result: {
      content,
      toolCalls: (msg.tool_calls ?? []).map((t) => ({ id: t.id, name: t.function.name, arguments: t.function.arguments || "{}" })),
    },
  };
}

export function openAiCompatibleClient(): LlmClient {
  return {
    async chat(messages, tools) {
      const key = process.env.LLM_API_KEY?.trim();
      if (!key) throw new LlmError("The copilot is not configured yet.");
      const provider = providerFor(key);
      let last = "The copilot's model is not available.";
      for (const model of provider.models) {
        const a = await callModel(model, key, provider, messages, tools);
        if (a.ok) return a.result;
        last = a.message;
        if (!a.fallback) break;
        console.warn(`[llm] ${model} failed, trying the next model of the list`);
      }
      throw new LlmError(last);
    },
  };
}

/**
 * Scripted client for local development and tests (LLM_PROVIDER=mock). It walks the happy path:
 * facts, then a market and amount question, then a draft.
 */
export function mockClient(): LlmClient {
  let n = 0;
  return {
    async chat(messages, tools) {
      n++;
      const lab = mockLab(messages, tools, `m${n}lab`);
      if (lab) return lab;
      // Code-added system messages (the answer language) may follow the conversation.
      const last = messages.filter((m) => m.role !== "system").at(-1);
      const toolResults = messages.filter((m) => m.role === "tool").length;
      if (last?.role === "user") {
        return { content: "", toolCalls: [{ id: `m${n}a`, name: "product_facts", arguments: '{"strategyId":"neutral-carry"}' }] };
      }
      if (toolResults === 1) {
        return {
          content: "Arbitrage holds spot and an equal short on Phoenix and collects funding. Two quick choices first.",
          toolCalls: [
            { id: `m${n}b`, name: "ask_user", arguments: '{"slot":"market","strategyId":"neutral-carry"}' },
            { id: `m${n}c`, name: "ask_user", arguments: '{"slot":"amount","strategyId":"neutral-carry"}' },
          ],
        };
      }
      if (toolResults === 3) {
        return { content: "", toolCalls: [{ id: `m${n}d`, name: "draft_strategy", arguments: '{"strategyId":"neutral-carry"}' }] };
      }
      return { content: "Here is your draft. Review it and press Deploy to continue in the deploy flow.", toolCalls: [] };
    },
  };
}

export function llmClient(): LlmClient {
  return process.env.LLM_PROVIDER === "mock" ? mockClient() : openAiCompatibleClient();
}
