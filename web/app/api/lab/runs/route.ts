// Starts a simulation on virtual USDC, or goes on with one that ended: of the card in a chat, which is saved first, or of a
// saved strategy.
import { LabError } from "@/lib/lab/client";
import { keep, keepable, simulate } from "@/lib/lab/keep";
import { answered, failure, gate, SAVED_ID } from "@/lib/lab/request";
import { cardData, cardOf, emptyLab } from "@/lib/lab/state";
import { loadSession, persistSession } from "@/lib/copilot/engine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const SESSION = /^[A-Za-z0-9_-]{8,64}$/;

export async function POST(req: Request) {
  const who = await gate(req, true);
  if (who instanceof Response) return who;
  const { sessionId, card, version, strategy } = who.body;
  if (typeof strategy === "string") {
    if (!SAVED_ID.test(strategy)) return failure(400, "validation_failed", "Missing strategy.");
    return answered(async () => ({ run: await simulate(who.owner, who.ip, strategy) }));
  }
  if (typeof sessionId !== "string" || !SESSION.test(sessionId)) return failure(400, "validation_failed", "Missing sessionId.");
  return answered(async () => {
    const session = await loadSession(sessionId), state = (session.labState ??= emptyLab()), found = keepable(state, card, version, who.body.list);
    const { kept } = await keep(session.id, state, found, who.owner, typeof who.body.private === "boolean" ? who.body.private : null), now = () => cardOf(state, found.draft.id) ?? found;
    // Saved is saved, also when all places are taken: the card comes back either way.
    try {
      const run = await simulate(who.owner, who.ip, kept.strategy);
      const card = now();
      if (card.saved) card.saved = { ...card.saved, run: { id: run.id } };
      return { card: cardData(card) };
    } catch (e) {
      if (e instanceof LabError) return { card: cardData(now()), problem: e.message };
      throw e;
    } finally { await persistSession(session); }
  });
}
