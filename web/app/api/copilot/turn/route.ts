import { readPageContext, readSurface } from "@/lib/copilot/page";
import { loadSession, userTurn } from "@/lib/copilot/engine";
import { clientIp, jsonError, sseResponse } from "@/lib/copilot/http";
import { labEnabled } from "@/lib/lab/client";
import { takeWallet } from "@/lib/lab/wallet";
import { guardLlmRun, safeErrorMessage, quotaEvent } from "@/lib/copilot/llm-guard";
import { llmClient } from "@/lib/llm";
import { plane } from "@/lib/plane";
import { scrub } from "@/lib/scrub";
import { liveOrdersEnabled } from "@/lib/copilot/order/live";
import { demoCopilotRun } from "@/lib/demo/copilot";
import { bindCopilotOwner } from "@/lib/copilot/owner";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_INPUT = 2000;

export async function POST(req: Request) {
  let body: { page?: unknown; surface?: unknown; signInCard?: unknown; labCards?: unknown; sessionId?: unknown; text?: unknown; select?: unknown; live?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return jsonError(400, "Send JSON with sessionId and text.");
  }
  const raw = typeof body.text === "string" ? body.text.trim() : "";
  if (!raw) return jsonError(400, "Type a message.");
  if (raw.length > MAX_INPUT) return jsonError(400, `Keep messages under ${MAX_INPUT} characters.`);
  // Scrub before the text reaches the LLM, a log or the session history (the browser scrubs too).
  const { text: typed } = scrub(raw);

  const sessionId = typeof body.sessionId === "string" ? body.sessionId : undefined;
  const session = await loadSession(sessionId);
  // The screen the user asked from (checked by code); used for this run only.
  session.page = readPageContext(body.page);
  session.surface = readSurface(body.surface);
  // Only the web chat draws the Sign in card (sigma.sign_in@1); the Seeker app does not, so Sigma must not promise it there.
  session.signInCard = body.signInCard === true;
  // Strategy cards of Sigma Lab (lib/lab): only when the server has it on and this client draws them.
  session.labCards = body.labCards === true && labEnabled();
  session.labIp = clientIp(req);
  const { text, wallet } = takeWallet(session, typed);
  const blocked = await guardLlmRun(req, session, { text, sessionPerMinute: 100 });
  if (blocked) return blocked;
  // Live full access (ruling 12): only when the server allows it; the plane still checks the delegation.
  session.liveOrders = body.live === true && liveOrdersEnabled();
  // Demo Mode: never a live chat order; drafts check the demo account's free margin.
  await demoCopilotRun(req, session);
  // The wallet Sigma reads for: the signed-in owner of this browser's 4lpha session, if any.
  await bindCopilotOwner(req, session);

  // A choice made on an agent card. Code checks it against the strategy list before keeping it.
  const sel = body.select as { strategyId?: unknown; market?: unknown } | undefined;
  const select = sel && typeof sel.strategyId === "string" && typeof sel.market === "string" ? { strategyId: sel.strategyId, market: sel.market } : undefined;
  return sseResponse(session.id, async (emit) => {
    emit(quotaEvent(session));
    try {
      await userTurn(session, text, llmClient(), plane, emit, select, req.signal, wallet);
    } catch (error) {
      // Only code-written messages reach the browser; anything else stays on the server.
      emit({ type: "error", message: safeErrorMessage(error, "The copilot hit an error. Try again.") });
    }
  });
}
