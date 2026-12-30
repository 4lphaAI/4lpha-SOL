// The saved strategies of the signed-in wallet with their simulations, and saving the card of a chat: a
// simulation that runs goes on by its rules.
import { listSaved } from "@/lib/lab/client";
import { keep, keepable } from "@/lib/lab/keep";
import { answered, failure, gate } from "@/lib/lab/request";
import { cardData, emptyLab } from "@/lib/lab/state";
import { loadSession, persistSession } from "@/lib/copilot/engine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const SESSION = /^[A-Za-z0-9_-]{8,64}$/;

export async function GET(req: Request) {
  const who = await gate(req, false);
  return who instanceof Response ? who : answered(() => listSaved(who.owner));
}

export async function POST(req: Request) {
  const who = await gate(req, true);
  if (who instanceof Response) return who;
  const { sessionId, card, version } = who.body;
  if (typeof sessionId !== "string" || !SESSION.test(sessionId)) return failure(400, "validation_failed", "Missing sessionId.");
  return answered(async () => {
    const session = await loadSession(sessionId), state = (session.labState ??= emptyLab()), found = keepable(state, card, version, who.body.list);
    const { now } = await keep(session.id, state, found, who.owner);
    await persistSession(session);
    return { card: cardData(now) };
  });
}
