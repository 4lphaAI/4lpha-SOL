// Same-origin proxy to the plane (docs/API.md "Transport"). See lib/planeProxy.ts.
import { allow, clientIp, jsonError } from "@/lib/copilot/http";
import { planeBaseUrl } from "@/lib/plane";
import { MAX_BODY_BYTES, forwardHeaders, planePath, planeUnavailable } from "@/lib/planeProxy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ path: string[] }> };

async function forward(req: Request, ctx: Ctx, method: "GET" | "POST"): Promise<Response> {
  if (!allow(`plane-proxy:${clientIp(req)}`, 120)) return jsonError(429, "Too many requests. Wait a minute.");
  const path = planePath((await ctx.params).path ?? []);
  if (!path) return Response.json({ error: { code: "not_found", message: "Unknown path." } }, { status: 404 });
  const root = planeBaseUrl();
  if (!root) return planeUnavailable();

  let body: string | undefined;
  if (method === "POST") {
    body = await req.text();
    if (new TextEncoder().encode(body).length > MAX_BODY_BYTES) return jsonError(413, "Request too large.");
  }
  const search = new URL(req.url).search;
  let res: Response;
  try {
    res = await fetch(root + path + search, { method, headers: forwardHeaders(req.headers), body, cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(15_000) });
  } catch {
    // Never resend from here: a POST that timed out may have reached the plane (check /v1/operations first).
    return Response.json({ error: { code: "venue_unavailable", message: "The 4lpha service did not answer in time." } }, { status: 504 });
  }
  const headers = new Headers({ "content-type": res.headers.get("content-type") ?? "application/json", "cache-control": "no-store" });
  for (const c of res.headers.getSetCookie()) headers.append("set-cookie", c);
  return new Response(await res.text(), { status: res.status, headers });
}

export function GET(req: Request, ctx: Ctx) {
  return forward(req, ctx, "GET");
}

export function POST(req: Request, ctx: Ctx) {
  return forward(req, ctx, "POST");
}
