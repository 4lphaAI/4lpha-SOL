// One saved strategy: into a chat as it is now, or with earlier rules to go back to; or gone with its simulation.
import { LabError, removeSaved } from "@/lib/lab/client";
import { reopen } from "@/lib/lab/keep";
import { answered, failure, gate, SAVED_ID } from "@/lib/lab/request";
import { emptyLab } from "@/lib/lab/state";
import { loadSession, persistSession } from "@/lib/copilot/engine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const SESSION = /^[A-Za-z0-9_-]{8,64}$/;
type Context = { params: Promise<{ id: string }> };
const gone = () => failure(404, "not_found", "This strategy is not there any more.");

export async function POST(req: Request, { params }: Context) {
  const who = await gate(req, true);
  if (who instanceof Response) return who;
  const { id } = await params, { sessionId, back = null } = who.body;
  if (!SAVED_ID.test(id)) return gone();
  if (typeof sessionId !== "string" || !SESSION.test(sessionId) || !(back === null || typeof back === "number")) return failure(400, "validation_failed", "Missing sessionId.");
  return answered(async () => {
    const session = await loadSession(sessionId);
    if (session.activeTurn) throw new LabError("busy", "Wait for the answer to finish, then try again.");
    const card = await reopen((session.labState ??= emptyLab()), who.owner, id, back);
    // The chat that follows talks about this card, so its history says where it came from. Without its name: that of a copied
    // strategy was typed by somebody else, and this line stands there as the user's own words.
    const said = "Open one of my strategies.";
    const again = session.messages.some((m) => m.role === "user" && m.content === said);
    if (!again) session.messages.push({ role: "user", content: said }, { role: "assistant", content: "Put the saved strategy on a card." });
    await persistSession(session);
    // The chat on screen counts the user's messages as this one does, so that one of them can be edited.
    return { card, said: again ? null : said };
  });
}

export async function DELETE(req: Request, { params }: Context) {
  const who = await gate(req, true);
  if (who instanceof Response) return who;
  const { id } = await params;
  return SAVED_ID.test(id) ? answered(() => removeSaved(who.owner, id)) : gone();
}
