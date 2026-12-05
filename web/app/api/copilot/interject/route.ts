import { getSession, interjectSession } from "@/lib/copilot/engine";
import { allow, clientIp, jsonError } from "@/lib/copilot/http";
import { scrub } from "@/lib/scrub";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: { sessionId?: unknown; text?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return jsonError(400, "Send JSON with sessionId and text.");
  }
  if (typeof body.sessionId !== "string" || typeof body.text !== "string") return jsonError(400, "Missing sessionId or text.");
  const text = scrub(body.text.trim()).text;
  if (!text || text.length > 2000) return jsonError(400, "Keep interjections between 1 and 2000 characters.");
  const session = await getSession(body.sessionId);
  if (!allow(`ip:${clientIp(req)}`, 20) || !allow(`s:${session.id}`, 10)) return jsonError(429, "Too many messages. Wait a minute.");
  try {
    const status = await interjectSession(session, text);
    return Response.json({ status });
  } catch {
    return jsonError(400, "Keep interjections between 1 and 2000 characters.");
  }
}
