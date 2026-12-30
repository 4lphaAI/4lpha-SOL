// The switch "Private" of a strategy: whether everybody can see it in Community.
import { setPrivate } from "@/lib/lab/client";
import { answered, failure, gate, SAVED_ID } from "@/lib/lab/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const who = await gate(req, true);
  if (who instanceof Response) return who;
  const { id } = await params, on = who.body.private;
  if (!SAVED_ID.test(id)) return failure(404, "not_found", "This strategy is not there any more.");
  return typeof on === "boolean" ? answered(() => setPrivate(who.owner, id, on)) : failure(400, "validation_failed", "Say whether it is private.");
}
