// Same-origin proxy to the plane (docs/API.md "Transport"): the browser never calls the plane directly.
// Forwards GET and POST under /v1/ to PLANE_URL with the session cookie, and passes the plane's
// Set-Cookie back, so the session cookie stays first-party. Pure helpers here; the route is thin.

const SEGMENT = /^[A-Za-z0-9_~-][A-Za-z0-9_.~-]{0,127}$/;
export const MAX_BODY_BYTES = 64 * 1024;
/** Request headers the plane may see. Nothing else (no host, no forwarded-for, no auth header) is passed. */
const FORWARD_REQUEST_HEADERS = ["content-type", "cookie", "idempotency-key", "accept"];

/** The plane path for the route's segments, or null when it is not a /v1/ path the proxy may forward. */
export function planePath(segments: string[]): string | null {
  if (segments.length < 2 || segments.length > 8 || segments[0] !== "v1") return null;
  for (const s of segments) {
    if (!SEGMENT.test(s) || s === "." || s === "..") return null;
  }
  return "/" + segments.join("/");
}

export function forwardHeaders(req: Headers): Headers {
  const out = new Headers();
  for (const name of FORWARD_REQUEST_HEADERS) {
    const v = req.get(name);
    if (v) out.set(name, v);
  }
  return out;
}

export function planeUnavailable(): Response {
  return Response.json({ error: { code: "venue_unavailable", message: "The 4lpha service is not connected yet." } }, { status: 503 });
}
