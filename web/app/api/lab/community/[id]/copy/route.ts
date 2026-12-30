// Makes a strategy of the signed-in wallet with the rules of a public one. It opens in a chat, where it can be changed.
import { copyEntry } from "@/lib/lab/client";
import { hourly } from "@/lib/lab/keep";
import { answered, ENTRY_ID, failure, gate } from "@/lib/lab/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
/** Proposed (section 14.5). */
const HOURLY = { wallet: 20, ip: 40 };

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const who = await gate(req, true);
  if (who instanceof Response) return who;
  const { id } = await params;
  if (!ENTRY_ID.test(id)) return failure(404, "not_found", "This strategy is not in 4lphaSim.");
  return answered(() => hourly("copy", who.owner, who.ip, HOURLY, (n) => `That is ${n} copies in an hour. Try again a little later.`, () => copyEntry(who.owner, id)));
}
