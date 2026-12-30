// The scripted model's part for Sigma Lab (LLM_PROVIDER=mock): a few phrases, so that the card and its simulation can be
// tried in the browser and in tests without a key. It knows far less than a real model and is never used in production.
import type { ChatMessage, ChatResult, ToolSpec } from "../llm";
import { aboutSims } from "./simAsk";
import { NO_BACKTEST } from "./tools";

const CONDITIONS: readonly (readonly [RegExp, (m: RegExpMatchArray) => { block: string; params: Record<string, unknown> }])[] = [
  [/rsi[^,.]*?(?:below|under|dưới|<)\s*(\d+)/i, (m) => ({ block: "rsi_level", params: { low: Number(m[1]) } })],
  [/rsi[^,.]*?(?:above|over|trên|>)\s*(\d+)/i, (m) => ({ block: "rsi_level", params: { high: Number(m[1]) } })],
  [/ema ?(\d+)[^,.]*?(?:cross\w*|cắt|vượt)[^,.]*?ema ?(\d+)/i, (m) => ({ block: "ma_cross", params: { ma: "ema", fast: Number(m[1]), slow: Number(m[2]) } })],
  [/macd[^,.]*?(?:cross\w*|cắt)\s?(?:up|lên)?/i, () => ({ block: "macd_cross", params: {} })],
  [/(?:breaks?|phá|vượt)[^,.]*?(\d+)[ -](?:day|bar|ngày|nến)[^,.]*/i, (m) => ({ block: "breakout", params: { bars: Number(m[1]) } })],
  [/\d+ (?:coins? )?(?:strongest|mạnh)[^.]*/i, () => ({ block: "top_bottom", params: {} })],
  [/(?:strongest|mạnh nhất)[^.]*?(\d+) (?:days?|ngày)/i, (m) => ({ block: "leader", params: { hours: Number(m[1]) * 24 } })],
];

export function mockLab(messages: readonly ChatMessage[], tools: readonly ToolSpec[], id: string): ChatResult | null {
  if (!tools.some((t) => t.name === "draft_custom_strategy")) return null;
  const last = messages.filter((m) => m.role !== "system").at(-1), call = (name: string, args: unknown): ChatResult => ({ content: "", toolCalls: [{ id, name, arguments: JSON.stringify(args) }] });
  const user = messages.filter((m) => m.role === "user").at(-1), text = typeof user?.content === "string" ? user.content : "";
  const conditions = CONDITIONS.flatMap(([re, make]) => { const m = re.exec(text); return m ? [{ ...make(m), words: m[0].trim() }] : []; });
  const hasCard = messages.some((m) => m.role === "system" && typeof m.content === "string" && m.content.includes('"strategyCard"'));
  if (last?.role === "user") {
    if (tools.some((t) => t.name === "my_custom_strategies") && aboutSims(text) === "read") return call("my_custom_strategies", {});
    const changes = /(?:đổi|change|set|thành)[^.]*?(?:\d+ ?x\b|\d+ ?%)/i.test(text);
    if (hasCard && changes && !conditions.length) return call("change_custom_strategy", {});
    if (hasCard && /back ?test|chạy thử/i.test(text) && !conditions.length) return { content: NO_BACKTEST, toolCalls: [] };
    if (conditions.length) return call("draft_custom_strategy", { conditions });
    if (hasCard && /stop|cắt lỗ|leverage|đòn bẩy|take profit|chốt lời|\dx/i.test(text)) return call("change_custom_strategy", {});
    if (/strateg|chiến lược/i.test(text)) return call("suggest_custom_strategies", {});
    return null;
  }
  if (last?.role !== "tool" || typeof last.content !== "string") return null;
  if (last.content.includes('"retry"')) return call(hasCard && !conditions.length ? "change_custom_strategy" : "draft_custom_strategy", { conditions });
  return null;
}
