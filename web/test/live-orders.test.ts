import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { executeOrder, getSession } from "@/lib/copilot/engine";
import { draftOrder } from "@/lib/copilot/order/handler";
import { liveOrdersEnabled, placeLiveOrder } from "@/lib/copilot/order/live";
import { fixtureGet } from "@/lib/fixturePlane";
import type { Strategy } from "@/lib/types";

const strategies = fixtureGet<Strategy[]>("/v1/strategies");
const markets = fixtureGet("/v1/markets");
const plane = { sample: true, markets: async () => markets, strategies: async () => strategies } as unknown as Parameters<typeof executeOrder>[2];
const SIG = "5KTqQMEt9J6RaCXUpAzqnMJdnQjhiEzACHexsSMbTZNyKzpBRGmSxhvHemLg4WpBgYmz8ARHWS4nn8FiAfMNWzau";

function liveSession(id: string, orderId: string) {
  const s = getSession(id);
  draftOrder({ state: s.orderState, orderId, userText: "Long $50 SOL x3", markets, strategies, sample: true, now: Date.now(), execution: "live" });
  return s;
}

describe("live chat orders (ruling 12)", () => {
  beforeEach(() => {
    vi.stubEnv("SIGMA_LIVE_ORDERS", "1");
    vi.stubEnv("PLANE_URL", "https://plane.example");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("off unless both the switch and PLANE_URL are set (fail closed)", () => {
    expect(liveOrdersEnabled()).toBe(true);
    vi.stubEnv("SIGMA_LIVE_ORDERS", "");
    expect(liveOrdersEnabled()).toBe(false);
    vi.stubEnv("SIGMA_LIVE_ORDERS", "1");
    vi.stubEnv("PLANE_URL", "");
    expect(liveOrdersEnabled()).toBe(false);
  });

  it("no cookie: refused before any request", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const r = await placeLiveOrder({ orderId: "ord_live0001", fields: {}, userText: "x", cookie: null });
    expect(r.kind).toBe("refused");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("filled: one request with the cookie and the order id as idempotency key, Solscan signature kept", async () => {
    const fetchMock = vi.fn(async () => Response.json({ data: { status: "filled", signature: SIG, fillPrice: "71.1" } }));
    vi.stubGlobal("fetch", fetchMock);
    const s = liveSession("live-test-filled-0001", "ord_live0002");
    const d = await executeOrder(s, "ord_live0002", plane, { cookie: "session=abc" });
    expect(d?.status).toBe("filled");
    expect(d?.signature).toBe(SIG);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://plane.example/v1/sigma/orders");
    expect((init.headers as Record<string, string>).cookie).toBe("session=abc");
    expect((init.headers as Record<string, string>)["idempotency-key"]).toBe("ord_live0002");
    const body = JSON.parse(String(init.body)) as { fields: { stopLoss?: { value: string } } };
    expect(body.fields.stopLoss?.value).toBe("10");
  });

  it("timeout: status unknown and the same draft is never sent again", async () => {
    const fetchMock = vi.fn(async () => {
      throw new DOMException("timeout", "TimeoutError");
    });
    vi.stubGlobal("fetch", fetchMock);
    const s = liveSession("live-test-timeout-0001", "ord_live0003");
    const first = await executeOrder(s, "ord_live0003", plane, { cookie: "session=abc" });
    expect(first?.status).toBe("unknown");
    const second = await executeOrder(s, "ord_live0003", plane, { cookie: "session=abc" });
    expect(second?.status).toBe("unknown");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("refused by the plane: nothing placed, the draft may be tried again", async () => {
    const fetchMock = vi.fn(async () => Response.json({ error: { code: "cap_reached", message: "Daily order cap reached." } }, { status: 409 }));
    vi.stubGlobal("fetch", fetchMock);
    const s = liveSession("live-test-refused-0001", "ord_live0004");
    const d = await executeOrder(s, "ord_live0004", plane, { cookie: "session=abc" });
    expect(d?.status).toBe("rejected");
    expect(d?.errors[0]?.message).toBe("Daily order cap reached.");
    expect(s.orderState.orders["ord_live0004"]?.sentAt).toBeUndefined();
  });

  it("switch turned off after drafting: the live draft is refused, not placed on paper", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const s = liveSession("live-test-off-0001", "ord_live0005");
    vi.stubEnv("SIGMA_LIVE_ORDERS", "0");
    const d = await executeOrder(s, "ord_live0005", plane, { cookie: "session=abc" });
    expect(d?.status).toBe("rejected");
    expect(d?.execution).toBe("live");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
