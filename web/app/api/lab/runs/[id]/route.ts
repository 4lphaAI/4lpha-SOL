// One simulation: what it did and why it did not.
import { readSim } from "@/lib/lab/client";
import { answered, failure, gate, RUN_ID } from "@/lib/lab/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };
const gone = () => failure(404, "not_found", "This simulation is not there any more.");

export async function GET(req: Request, { params }: Context) {
  const who = await gate(req, false);
  if (who instanceof Response) return who;
  const { id } = await params;
  return RUN_ID.test(id) ? answered(() => readSim(who.owner, id)) : gone();
}
