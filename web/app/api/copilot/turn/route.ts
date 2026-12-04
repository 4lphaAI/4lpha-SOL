import { getSession, userTurn } from "@/lib/copilot/engine";
import { allow, clientIp, jsonError, sseResponse } from "@/lib/copilot/http";
import { llmClient } from "@/lib/llm";
import { plane } from "@/lib/plane";
import { scrub } from "@/lib/scrub";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_INPUT = 2000;

export async function POST(req: Request) {
  let body: { sessionId?: unknown; text?: unknown; select?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return jsonError(400, "Send JSON with sessionId and text.");
  }
  const raw = typeof body.text === "string" ? body.text.trim() : "";
  if (!raw) return jsonError(400, "Type a message.");
  if (raw.length > MAX_INPUT) return jsonError(400, `Keep messages under ${MAX_INPUT} characters.`);

  const session = getSession(typeof body.sessionId === "string" ? body.sessionId : undefined);
  if (!allow(`ip:${clientIp(req)}`, 20) || !allow(`s:${session.id}`, 10)) return jsonError(429, "Too many messages. Wait a minute.");

  // Scrub before the text reaches the LLM, a log or the session history.
  const { text } = scrub(raw);
  // A choice made on an agent card. Code checks it against the strategy list before keeping it.
  const sel = body.select as { strategyId?: unknown; market?: unknown } | undefined;
  const select = sel && typeof sel.strategyId === "string" && typeof sel.market === "string" ? { strategyId: sel.strategyId, market: sel.market } : undefined;
  return sseResponse(session.id, (emit) => userTurn(session, text, llmClient(), plane, emit, select, req.signal));
}
