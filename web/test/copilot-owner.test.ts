// Sigma reads an owner's agent only for the signed-in owner of the browser's 4lpha session (lib/copilot/owner.ts).
// 2026-12-13: no copilot route set the session's wallet, so "How is my agent doing?" always answered "no wallet".
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { bindCopilotOwner, signedInOwner } from "@/lib/copilot/owner";

const OWNER = "acmKWssXsrrnWFvGeUZ6xEK4GCx4QBmBTNipEoRPTrV";
const SESSION = "__Host-4lpha-session=" + "ab".repeat(32);

function plane(reply: { status: number; body?: unknown } | "throw") {
  const calls: { url: string; headers: Record<string, string> }[] = [];
  const f = (async (url: URL | string, init?: RequestInit) => {
    calls.push({ url: String(url), headers: { ...(init?.headers as Record<string, string>) } });
    if (reply === "throw") throw new Error("network");
    return new Response(reply.body === undefined ? null : JSON.stringify(reply.body), { status: reply.status });
  }) as unknown as typeof fetch;
  return { f, calls };
}
const req = (cookie?: string) => new Request("https://localhost:3443/api/copilot/turn", { method: "POST", headers: cookie ? { cookie } : {} });

describe("copilot owner binding", () => {
  const saved = process.env.PLANE_URL;
  beforeEach(() => {
    process.env.PLANE_URL = "http://plane";
  });
  afterEach(() => {
    if (saved === undefined) delete process.env.PLANE_URL;
    else process.env.PLANE_URL = saved;
  });

  it("reads the plane's session route with only the session cookie", async () => {
    const p = plane({ status: 200, body: { data: { owner: OWNER } } });
    expect(await signedInOwner(req("a=1; " + SESSION), p.f)).toBe(OWNER);
    expect(p.calls).toHaveLength(1);
    expect(p.calls[0]!.url).toBe("http://plane/v1/auth/session");
    expect(p.calls[0]!.headers.cookie).toBe(SESSION);
  });

  it("a plane that does not answer is told from nobody being signed in", async () => {
    const session: { walletAddress?: string | null; walletUnread?: boolean } = {};
    for (const [p, unread] of [[plane("throw"), true], [plane({ status: 503 }), true], [plane({ status: 401 }), false], [plane({ status: 200, body: { data: { owner: OWNER } } }), false]] as const) { await bindCopilotOwner(req(SESSION), session, p.f); expect(session.walletUnread).toBe(unread); }
    expect(session.walletAddress).toBe(OWNER);
  });

  it("no session cookie, a refused session or a plane that does not answer is no owner", async () => {
    const none = plane({ status: 200, body: { data: { owner: OWNER } } });
    expect(await signedInOwner(req("a=1"), none.f)).toBeNull();
    expect(none.calls).toHaveLength(0);
    expect(await signedInOwner(req(SESSION), plane({ status: 401 }).f)).toBeNull();
    expect(await signedInOwner(req(SESSION), plane("throw").f)).toBeNull();
    expect(await signedInOwner(req(SESSION), plane({ status: 200, body: { data: { owner: "not an address" } } }).f)).toBeNull();
  });

  it("sets the session wallet on every run, and clears a stale one", async () => {
    const session: { walletAddress?: string | null } = { walletAddress: "stale" };
    await bindCopilotOwner(req(SESSION), session, plane({ status: 200, body: { data: { owner: OWNER } } }).f);
    expect(session.walletAddress).toBe(OWNER);
    await bindCopilotOwner(req(), session, plane({ status: 200, body: { data: { owner: OWNER } } }).f);
    expect(session.walletAddress).toBeNull();
  });
});
