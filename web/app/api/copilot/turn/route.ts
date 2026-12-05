import { consumeTurn, getSession, loadSession, userTurn } from "@/lib/copilot/engine";
import { allow, clientIp, jsonError, sseResponse } from "@/lib/copilot/http";
import { llmClient } from "@/lib/llm";
import { plane } from "@/lib/plane";
import { scrub } from "@/lib/scrub";
import { sanitizeUserInput } from "@/lib/copilot/security";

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
  const inputCheck = sanitizeUserInput(raw);
  if (!inputCheck.safe) return Response.json({ error: "input_rejected", reason: inputCheck.reason }, { status: 400 });

  const sessionId = typeof body.sessionId === "string" ? body.sessionId : undefined;
  const session = process.env.NODE_ENV === "production" ? await loadSession(sessionId) : getSession(sessionId);
  if (!allow(`ip:${clientIp(req)}`, 20) || !allow(`s:${session.id}`, 100)) return jsonError(429, "Too many messages. Wait a minute.");
  if (process.env.NODE_ENV === "production") {
    const signedIn = isOwnerSession(req, sessionId);
    const turnQuota = await consumeTurn(session, signedIn ? 10 : 3, signedIn);
    if (!turnQuota.allowed) {
      return Response.json({ error: "rate_limit_exceeded", limit: turnQuota.limit, resetAt: turnQuota.resetAt }, { status: 429 });
    }
  }

  // Scrub before the text reaches the LLM, a log or the session history.
  const { text } = scrub(raw);
  // A choice made on an agent card. Code checks it against the strategy list before keeping it.
  const sel = body.select as { strategyId?: unknown; market?: unknown } | undefined;
  const select = sel && typeof sel.strategyId === "string" && typeof sel.market === "string" ? { strategyId: sel.strategyId, market: sel.market } : undefined;
  return sseResponse(session.id, async (emit) => {
    try {
      await userTurn(session, text, llmClient(), plane, emit, select, req.signal);
    } catch (error) {
      emit({ type: "error", message: error instanceof Error ? error.message : "A turn is already running for this session." });
    }
  });
}

function isOwnerSession(req: Request, sessionId: string | undefined): boolean {
  if (!sessionId) return false;
  const value = req.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith("4lpha-owner="))?.slice("4lpha-owner=".length);
  return value === sessionId;
}
