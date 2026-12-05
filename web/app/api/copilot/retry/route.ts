import { getSession, retrySession, userTurn } from "@/lib/copilot/engine";
import { allow, clientIp, jsonError, sseResponse } from "@/lib/copilot/http";
import { llmClient } from "@/lib/llm";
import { plane } from "@/lib/plane";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: { sessionId?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return jsonError(400, "Send JSON with sessionId.");
  }
  if (typeof body.sessionId !== "string") return jsonError(400, "Missing sessionId.");
  const session = await getSession(body.sessionId);
  if (!allow(`ip:${clientIp(req)}`, 20) || !allow(`s:${session.id}`, 10)) return jsonError(429, "Too many messages. Wait a minute.");
  const result = await retrySession(session);
  if ("error" in result) return jsonError(409, result.error);
  const { text } = result;
  return sseResponse(session.id, async (emit) => {
    try {
      await userTurn(session, text, llmClient(), plane, emit, undefined, req.signal);
    } catch (error) {
      emit({ type: "error", message: error instanceof Error ? error.message : "The turn could not be retried." });
    }
  });
}
