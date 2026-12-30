// Changes the exits, the candles or the leverage of a saved strategy from its page. Without `save` it only shows what the
// choices would make of it. The browser sends named choices; every rule and number is worked out here.
import { readTap, type Tap } from "@/lib/lab/actions";
import { EDITS, editSaved } from "@/lib/lab/keep";
import { answered, failure, gate, SAVED_ID } from "@/lib/lab/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const who = await gate(req, true);
  if (who instanceof Response) return who;
  const { id } = await params, { version, picks = [], save = false } = who.body;
  if (!SAVED_ID.test(id)) return failure(404, "not_found", "This strategy is not there any more.");
  const taps = Array.isArray(picks) && picks.length <= EDITS.length ? picks.map((x: unknown) => (typeof x === "object" && x !== null && (EDITS as readonly unknown[]).includes((x as { action?: unknown }).action) ? readTap(x as Record<string, unknown>) : null)) : [null];
  if (typeof version !== "number" || typeof save !== "boolean" || taps.includes(null)) return failure(400, "validation_failed", "Unknown change.");
  return answered(async () => ({ card: await editSaved(who.owner, who.ip, id, version, taps as Tap[], save) }));
}
