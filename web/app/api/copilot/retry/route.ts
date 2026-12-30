import { readPageContext, readSurface } from "@/lib/copilot/page";
import { loadSession, retryableUserMessage, retrySession, stripCodeNotes, userTurn } from "@/lib/copilot/engine";
import { clientIp, jsonError, sseResponse } from "@/lib/copilot/http";
import { labEnabled } from "@/lib/lab/client";
import { takeWalletAgain } from "@/lib/lab/wallet";
import { guardLlmRun, safeErrorMessage, quotaEvent } from "@/lib/copilot/llm-guard";
import { llmClient } from "@/lib/llm";
import { plane } from "@/lib/plane";
import { demoCopilotRun } from "@/lib/demo/copilot";
import { bindCopilotOwner } from "@/lib/copilot/owner";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: { page?: unknown; surface?: unknown; signInCard?: unknown; labCards?: unknown; sessionId?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return jsonError(400, "Send JSON with sessionId.");
  }
  if (typeof body.sessionId !== "string") return jsonError(400, "Missing sessionId.");
  const session = await loadSession(body.sessionId);
  // The screen the user asked from (checked by code); used for this run only.
  session.page = readPageContext(body.page);
  session.surface = readSurface(body.surface);
  // Only the web chat draws the Sign in card (sigma.sign_in@1); the Seeker app does not, so Sigma must not promise it there.
  session.signInCard = body.signInCard === true;
  // Strategy cards of Sigma Lab (lib/lab): only when the server has it on and this client draws them.
  session.labCards = body.labCards === true && labEnabled();
  session.labIp = clientIp(req);
  // Demo Mode: never a live chat order; drafts check the demo account.
  await demoCopilotRun(req, session);
  // The wallet Sigma reads for: the signed-in owner of this browser's 4lpha session, if any.
  await bindCopilotOwner(req, session);
  if (session.activeTurn) return jsonError(409, "Wait for the current turn to finish before retrying.");
  const again = retryableUserMessage(session), pending = again?.content ?? null;
  if (pending === null) return jsonError(409, "There is no assistant turn to retry.");
  const wallet = takeWalletAgain(session, again, stripCodeNotes(pending));
  // Same checks and quota as a new message, before the session is changed.
  const blocked = await guardLlmRun(req, session, { text: stripCodeNotes(pending) });
  if (blocked) return blocked;
  const result = await retrySession(session);
  if ("error" in result) return jsonError(409, result.error);
  const { text } = result;
  // retrySession keeps the user message; drop it so userTurn adds it once.
  session.messages = session.messages.slice(0, -1);
  return sseResponse(session.id, async (emit) => {
    emit(quotaEvent(session));
    try {
      await userTurn(session, text, llmClient(), plane, emit, undefined, req.signal, wallet);
    } catch (error) {
      emit({ type: "error", message: safeErrorMessage(error, "The turn could not be retried.") });
    }
  });
}
