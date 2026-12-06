import { describe, expect, it } from "vitest";
import { ownerAgent, plane } from "@/lib/plane";
import { forwardHeaders, planePath } from "@/lib/planeProxy";

describe("plane proxy path and headers (docs/API.md Transport)", () => {
  it("forwards /v1/ paths only, with safe segments", () => {
    expect(planePath(["v1", "operations", "op_01J"])).toBe("/v1/operations/op_01J");
    expect(planePath(["v1", "agents", "ag_1", "withdraw", "prepare"])).toBe("/v1/agents/ag_1/withdraw/prepare");
    expect(planePath(["v2", "x"])).toBeNull();
    expect(planePath(["v1"])).toBeNull();
    expect(planePath(["v1", ".."])).toBeNull();
    expect(planePath(["v1", "a/b"])).toBeNull();
    expect(planePath(["v1", "http:", "evil.com"])).toBeNull();
  });

  it("passes only the allowed request headers", () => {
    const h = forwardHeaders(new Headers({ cookie: "s=1", "content-type": "application/json", host: "x", "x-forwarded-for": "1.2.3.4", authorization: "Bearer t" }));
    expect(h.get("cookie")).toBe("s=1");
    expect(h.get("content-type")).toBe("application/json");
    expect(h.get("host")).toBeNull();
    expect(h.get("x-forwarded-for")).toBeNull();
    expect(h.get("authorization")).toBeNull();
  });
});

describe("owner agents (GET /v1/owners/:owner/agents)", () => {
  it("picks the active agent, else the newest", () => {
    expect(ownerAgent([{ agentId: "a", state: "stopped" }, { agentId: "b", state: "running" }])?.agentId).toBe("b");
    expect(ownerAgent([{ agentId: "a", state: "stopped" }])?.agentId).toBe("a");
    expect(ownerAgent([])).toBeNull();
    expect(ownerAgent({ not: "a list" })).toBeNull();
  });

  it("fixtures serve the contract path, and activity follows the agent id", async () => {
    const a = (await plane.agent("7xKXsample")) as { agentId?: string } | null;
    expect(a?.agentId).toBe("ag_sample0001");
    const act = (await plane.activity("7xKXsample")) as { items?: unknown[] } | null;
    expect(Array.isArray(act?.items)).toBe(true);
  });
});

describe("plane proxy route", async () => {
  const { vi, afterEach } = await import("vitest");
  const route = await import("@/app/api/plane/[...path]/route");
  const ctx = (path: string[]) => ({ params: Promise.resolve({ path }) });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("503 when PLANE_URL is unset, 404 for a path outside /v1/", async () => {
    vi.stubEnv("PLANE_URL", "");
    expect((await route.GET(new Request("http://x/api/plane/v1/health"), ctx(["v1", "health"]))).status).toBe(503);
    expect((await route.GET(new Request("http://x/api/plane/v2/x"), ctx(["v2", "x"]))).status).toBe(404);
  });

  it("forwards to PLANE_URL with the cookie and query, returns Set-Cookie", async () => {
    vi.stubEnv("PLANE_URL", "https://plane.example/");
    const fetchMock = vi.fn(async () => new Response('{"data":{"ok":true}}', { status: 200, headers: { "content-type": "application/json", "set-cookie": "sess=abc; HttpOnly; Secure; SameSite=Lax" } }));
    vi.stubGlobal("fetch", fetchMock);
    const res = await route.GET(new Request("http://x/api/plane/v1/agents/ag_1/activity?cursor=c1", { headers: { cookie: "sess=old", host: "x" } }), ctx(["v1", "agents", "ag_1", "activity"]));
    expect(res.status).toBe(200);
    expect(res.headers.get("set-cookie")).toContain("sess=abc");
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://plane.example/v1/agents/ag_1/activity?cursor=c1");
    expect(new Headers(init.headers).get("cookie")).toBe("sess=old");
    expect(new Headers(init.headers).get("host")).toBeNull();
  });

  it("a timeout answers 504 and is not retried", async () => {
    vi.stubEnv("PLANE_URL", "https://plane.example");
    const fetchMock = vi.fn(async () => {
      throw new DOMException("timeout", "TimeoutError");
    });
    vi.stubGlobal("fetch", fetchMock);
    const res = await route.POST(new Request("http://x/api/plane/v1/deploy/confirm", { method: "POST", body: "{}" }), ctx(["v1", "deploy", "confirm"]));
    expect(res.status).toBe(504);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
