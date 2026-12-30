// Taps on a strategy card of Sigma Lab. The browser sends ids and named choices; the card, its rules and every number are
// read from the chat's session on the server (lib/lab/state.ts). Nothing here can place an order.
import { appOrigin } from "@/lib/origin";
import { loadSession, persistSession } from "@/lib/copilot/engine";
import { bindCopilotOwner } from "@/lib/copilot/owner";
import { allow, clientIp, jsonError } from "@/lib/copilot/http";
import { features, labEnabled } from "@/lib/lab/client";
import { activity, readTap, tapCard, useTemplate } from "@/lib/lab/actions";
import { cardData, cardOf, emptyLab } from "@/lib/lab/state";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SESSION = /^[A-Za-z0-9_-]{8,64}$/;
const gone = () => Response.json({ error: { code: "not_found", message: "This card is from an older chat. Describe the strategy again to rebuild it." } }, { status: 404 });

/** Whether this deployment has Sigma Lab and its simulations, so that the chat shows them. */
export async function GET() {
  const on = await features();
  return Response.json({ data: { enabled: labEnabled(), simulations: on.simulating, community: on.publishing } }, { headers: { "cache-control": "no-store" } });
}

export async function POST(req: Request) {
  if (req.headers.get("origin") !== appOrigin(req) || req.headers.get("sec-fetch-site") === "cross-site" || req.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return Response.json({ error: { code: "forbidden", message: "Open this action from the 4lpha app." } }, { status: 403 });
  }
  if (!labEnabled()) return Response.json({ error: { code: "off", message: "Sigma Lab is turned off right now." } }, { status: 503 });
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await req.json();
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) throw new Error("shape");
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonError(400, "Send JSON with sessionId, card and action.");
  }
  if (typeof body.sessionId !== "string" || !SESSION.test(body.sessionId)) return jsonError(400, "Missing sessionId.");
  const ip = clientIp(req);
  if (!allow(`lab:${ip}`, 60)) return jsonError(429, "Too many taps. Wait a minute.");
  const session = await loadSession(body.sessionId), state = (session.labState ??= emptyLab());

  // Sigma may be changing the same card, or be between a tool call and its result.
  if (session.activeTurn) return Response.json({ error: { code: "busy", message: "Wait for the answer to finish, then tap again." } }, { status: 409 });
  if (body.action === "use") {
    // Only a chat that has begun is kept: a made-up session id leaves no file behind.
    if (!session.messages.some((m) => m.role === "user")) return gone();
    const card = typeof body.template === "string" ? useTemplate(state, body.template) : null;
    if (!card) return jsonError(400, "Unknown template.");
    // The chat that follows talks about this card, so the history says where it came from.
    session.messages.push({ role: "assistant", content: `Put the ready strategy ${card.draft.name} on a card.` });
    await persistSession(session);
    return Response.json({ data: { card: cardData(card) } });
  }
  if (body.action === "activity") {
    const card = typeof body.card === "string" ? cardOf(state, body.card, body.list) : null;
    if (!card || card.draft.version !== body.version) return gone();
    // The hourly limit counts for the signed-in wallet, else for this chat.
    await bindCopilotOwner(req, session);
    const got = await activity(state, card, { person: session.walletAddress ?? session.id, ip });
    if (got) await persistSession(session);
    return Response.json({ data: { activity: got } });
  }
  const tap = readTap(body);
  if (!tap || typeof body.card !== "string" || typeof body.version !== "number") return jsonError(400, "Unknown action.");
  const done = tapCard(state, body.card, body.version, tap, body.list);
  if (!done) return gone();
  await persistSession(session);
  return Response.json({ data: done });
}
