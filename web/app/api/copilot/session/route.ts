import { loadSession, restoreSession } from "@/lib/copilot/engine";
import { jsonError } from "@/lib/copilot/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("sessionId");
  if (!id || !/^[A-Za-z0-9_-]{8,64}$/.test(id)) return jsonError(400, "A valid sessionId is required.");
  await loadSession(id);
  const session = await restoreSession(id);
  return Response.json({ session });
}
