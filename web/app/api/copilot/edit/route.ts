import { readPageContext, readSurface } from "@/lib/copilot/page";
import { editSession, loadSession, ownUserMessageIndex, stripCodeNotes, userTurn } from "@/lib/copilot/engine";
import { clientIp, jsonError, sseResponse } from "@/lib/copilot/http";
import { labEnabled } from "@/lib/lab/client";
import { takeAddresses, takeWallet } from "@/lib/lab/wallet";
import { guardLlmRun, safeErrorMessage, quotaEvent } from "@/lib/copilot/llm-guard";
import { llmClient } from "@/lib/llm";
import { plane } from "@/lib/plane";
import { demoCopilotRun } from "@/lib/demo/copilot";
import { bindCopilotOwner } from "@/lib/copilot/owner";
import { scrub } from "@/lib/scrub";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: { page?: unknown; surface?: unknown; signInCard?: unknown; labCards?: unknown; sessionId?: unknown; userOrdinal?: unknown; originalText?: unknown; text?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return jsonError(400, "Send JSON with sessionId, userOrdinal, originalText and text.");
  }
  const ordinal = body.userOrdinal;
  if (typeof body.sessionId !== "string" || typeof ordinal !== "number" || !Number.isInteger(ordinal) || ordinal < 0 || typeof body.text !== "string" || typeof body.originalText !== "string") {
    return jsonError(400, "Missing sessionId, userOrdinal, originalText or text.");
  }
  const typed = scrub(body.text.trim()).text;
  if (!typed || typed.length > 2000) return jsonError(400, "Keep messages between 1 and 2000 characters.");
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
  if (session.activeTurn) return jsonError(409, "Wait for the current turn to finish before editing.");

  // The browser counts its own messages; check the server's message at that place is the same one.
  const index = ownUserMessageIndex(session, ordinal);
  const current = index >= 0 ? session.messages[index] : undefined;
  const original = scrub(body.originalText.trim()).text;
  // The browser still has a wallet address that this server took out of the message.
  if (!current || current.role !== "user" || ![original, takeAddresses(original).text].includes(stripCodeNotes(current.content).trim())) {
    return jsonError(409, "That message is no longer in this session. Send it as a new message.");
  }

  const { text, wallet } = takeWallet(session, typed);
  const blocked = await guardLlmRun(req, session, { text });
  if (blocked) return blocked;
  const result = await editSession(session, index);
  if ("error" in result) return jsonError(409, result.error);
  // editSession keeps the old message; drop it so userTurn adds the edited text once.
  session.messages = session.messages.slice(0, index);
  return sseResponse(session.id, async (emit) => {
    emit(quotaEvent(session));
    try {
      await userTurn(session, text, llmClient(), plane, emit, undefined, req.signal, wallet);
    } catch (error) {
      emit({ type: "error", message: safeErrorMessage(error, "The edited turn could not be rerun.") });
    }
  });
}
