import { editSession, getSession, userTurn } from "@/lib/copilot/engine";
import { allow, clientIp, jsonError, sseResponse } from "@/lib/copilot/http";
import { llmClient } from "@/lib/llm";
import { plane } from "@/lib/plane";
import { scrub } from "@/lib/scrub";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: { sessionId?: unknown; userMessageIndex?: unknown; text?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return jsonError(400, "Send JSON with sessionId, userMessageIndex and text.");
  }
  if (typeof body.sessionId !== "string" || !Number.isInteger(body.userMessageIndex) || typeof body.text !== "string") return jsonError(400, "Missing sessionId, userMessageIndex or text.");
  const text = scrub(body.text.trim()).text;
  if (!text || text.length > 2000) return jsonError(400, "Keep messages between 1 and 2000 characters.");
  const session = await getSession(body.sessionId);
  if (!allow(`ip:${clientIp(req)}`, 20) || !allow(`s:${session.id}`, 10)) return jsonError(429, "Too many messages. Wait a minute.");
  const result = await editSession(session, body.userMessageIndex as number);
  if ("error" in result) return jsonError(409, result.error);
  session.messages[body.userMessageIndex as number] = { role: "user", content: text };
  return sseResponse(session.id, async (emit) => {
    try {
      await userTurn(session, text, llmClient(), plane, emit, undefined, req.signal);
    } catch (error) {
      emit({ type: "error", message: error instanceof Error ? error.message : "The edited turn could not be rerun." });
    }
  });
}
