// Live full access status (ruling 12): whether the server allows live chat orders and whether the
// owner's Phoenix account is delegated to their Sigma key. Read only; the plane identifies the owner
// from the session cookie, never from a parameter.
import { liveStatus } from "@/lib/copilot/order/live";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const status = await liveStatus(req.headers.get("cookie"));
  return Response.json({ data: status }, { headers: { "cache-control": "no-store" } });
}
