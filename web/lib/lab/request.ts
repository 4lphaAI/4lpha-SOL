// Who may touch saved strategies and simulations: a signed-in wallet, from this app, outside Demo Mode. The wallet is the
// one the plane reports for the browser's own session; an address in a request is never read.
import { appOrigin } from "../origin";
import { hasDemoCookie } from "../demo/store";
import { allow, clientIp } from "../copilot/http";
import { sessionOwner } from "../copilot/owner";
import { features, LabError, simulating } from "./client";

export const DEMO_FIRST = "Exit Demo Mode first. A demo sign-in is not a wallet, so nothing can be kept for it.";
export const SIGN_IN_FIRST = "Sign in with your wallet first. It is a message signature: no transaction, no funds move.";
/** Codes that the screens act on: `demo` and `sign_in` bring up a button. */
export const failure = (status: number, code: string, message: string) => Response.json({ error: { code, message } }, { status, headers: { "cache-control": "no-store" } });
export const answer = (data: unknown) => Response.json({ data }, { headers: { "cache-control": "no-store" } });

/** Reads and changes a minute for one address. */
const READS = 120, WRITES = 30;
export type Gate = { owner: string; ip: string; body: Record<string, unknown> };
export async function gate(req: Request, writes: boolean): Promise<Gate | Response> {
  if (hasDemoCookie(req)) return failure(409, "demo", DEMO_FIRST);
  let body: Record<string, unknown> = {};
  if (writes) {
    if (req.headers.get("origin") !== appOrigin(req) || req.headers.get("sec-fetch-site") === "cross-site" || (req.method === "POST" && req.headers.get("content-type")?.split(";")[0] !== "application/json")) return failure(403, "forbidden", "Open this action from the 4lpha app.");
    if (req.method === "POST") {
      const x: unknown = await req.json().catch(() => null);
      if (typeof x !== "object" || x === null || Array.isArray(x)) return failure(400, "validation_failed", "Send JSON.");
      body = x as Record<string, unknown>;
    }
  }
  const ip = clientIp(req);
  if (!allow(`${writes ? "simw" : "simr"}:${ip}`, writes ? WRITES : READS)) return failure(429, "limit", "Too many requests. Wait a minute.");
  if (!await simulating()) return failure(503, "off", "Simulations are turned off right now.");
  const owner = await sessionOwner(req);
  if (owner === "unknown") return failure(503, "unavailable", "The sign-in service did not answer. Try again in a moment.");
  // The page says which wallet it shows. It is only compared: with another wallet connected, this session is not that person's.
  const shown = req.headers.get("x-wallet");
  return owner && (shown === null || shown === owner) ? { owner, ip, body } : failure(401, "sign_in", SIGN_IN_FIRST);
}
const STATUS: Record<string, number> = { not_found: 404, validation_failed: 400, too_many_runs: 409, too_many_strategies: 409, too_many_versions: 409, ended: 409, changed: 409, nickname_taken: 409, no_data: 422, limit: 429, locked: 409, busy: 409 };
/** Runs the work and says what went wrong in the words of client.ts. */
export async function answered(work: () => Promise<unknown>): Promise<Response> {
  try { return answer(await work()); } catch (e) {
    if (e instanceof LabError) return failure(STATUS[e.code] ?? 503, e.code, e.message);
    console.warn(`[lab] request failed: ${e instanceof Error ? e.name : "unknown"}`);
    return failure(500, "internal", "That did not work. Try again in a moment.");
  }
}
export const SAVED_ID = /^s_[0-9a-f-]{36}$/, RUN_ID = /^r_[0-9a-f-]{36}$/, ENTRY_ID = /^e_[0-9a-f-]{36}$/, PERSON_ID = /^u_[0-9a-f-]{36}$/;
/** What everybody may read, in Demo Mode too: it belongs to no account (section 9.5). */
export async function openRead(req: Request, work: () => Promise<unknown>): Promise<Response> {
  if (!allow(`comm:${clientIp(req)}`, READS)) return failure(429, "limit", "Too many requests. Wait a minute.");
  if (!(await features()).publishing) return failure(503, "off", "4lphaSim is not open right now.");
  return answered(work);
}
