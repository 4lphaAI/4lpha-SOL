// The wallet a copilot run speaks for. Sigma reads an owner's agent, balance and activity only for the wallet the
// browser's 4lpha session belongs to, as the plane reports it (GET /v1/auth/session), never for an address the
// browser sends. Demo Mode and a browser that never signed in get none.
import { appOrigin } from "../origin";
import { planeBaseUrl } from "../plane";
import { hasDemoCookie } from "../demo/store";
import { sessionCookie } from "./order/live";
import type { Session } from "./engine";

const ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

/** The signed-in owner of this request's 4lpha session, or null when there is none or the plane does not answer. For callers that treat both alike. */
export const signedInOwner = async (req: Request, f: typeof fetch = fetch): Promise<string | null> => { const who = await sessionOwner(req, f); return who === "unknown" ? null : who; };

/** The same, with `unknown` when the plane did not answer: that is no reason to ask anybody to sign in again. */
export async function sessionOwner(req: Request, f: typeof fetch = fetch): Promise<string | null | "unknown"> {
  const root = planeBaseUrl();
  const cookie = sessionCookie(req.headers.get("cookie"));
  if (!root || !cookie) return null;
  try {
    const res = await f(root + "/v1/auth/session", {
      headers: { cookie, accept: "application/json", "content-type": "application/json", origin: appOrigin(req) },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) return res.status === 401 || res.status === 403 || res.status === 404 ? null : "unknown";
    const body = (await res.json().catch(() => null)) as { data?: { owner?: unknown } } | null;
    const owner = body?.data?.owner;
    return typeof owner === "string" && ADDRESS.test(owner) ? owner : null;
  } catch {
    return "unknown";
  }
}

/** Before every copilot run: the session's wallet is the signed-in owner of this request, set again each time. */
export async function bindCopilotOwner(req: Request, session: Pick<Session, "walletAddress" | "walletUnread">, f: typeof fetch = fetch): Promise<void> {
  const who = hasDemoCookie(req) ? null : await sessionOwner(req, f);
  session.walletAddress = who === "unknown" ? null : who;
  session.walletUnread = who === "unknown";
}
