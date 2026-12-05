// Server-side client for the plane (docs/API.md). Falls back to fixtures when PLANE_URL is not set.
import type { ApiResponse, DraftRequest, DraftResult, Market, Strategy } from "./types";
import { fixtureGet, fixtureValidate } from "./fixturePlane";

export class PlaneError extends Error {
  constructor(public code: string, message: string) {
    super(message);
  }
}

function base(): string | null {
  const url = process.env.PLANE_URL?.trim();
  return url ? url.replace(/\/$/, "") : null;
}

export function usingFixtures(): boolean {
  return base() === null;
}

export function planeBaseUrl(): string | null {
  return base();
}

async function call<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  const root = base();
  if (!root) {
    if (method === "POST" && path === "/v1/drafts/validate") return fixtureValidate(body as DraftRequest) as T;
    return fixtureGet<T>(path);
  }
  const res = await fetch(root + path, {
    method,
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  let json: ApiResponse<T>;
  try {
    json = (await res.json()) as ApiResponse<T>;
  } catch {
    throw new PlaneError("internal", "The 4lpha service returned an unreadable response.");
  }
  if (json.error) throw new PlaneError(json.error.code, json.error.message);
  if (!res.ok) throw new PlaneError("internal", "The 4lpha service is not available right now.");
  return json.data;
}

export const plane = {
  /** True while PLANE_URL is unset: every figure is a fixture from docs/API.md, not live Phoenix data. */
  get sample() {
    return usingFixtures();
  },
  strategies: async () => (await call<Strategy[]>("GET", "/v1/strategies")).filter((s) => s.enabled),
  markets: () => call<Market[]>("GET", "/v1/markets"),
  funding: (symbol: string, source: string) =>
    call<unknown>("GET", `/v1/markets/${encodeURIComponent(symbol)}/funding?source=${encodeURIComponent(source)}&interval=1h`),
  balances: (owner: string) => call<unknown>("GET", `/v1/wallets/${encodeURIComponent(owner)}/balances`),
  candles: (symbol: string) =>
    call<unknown>("GET", `/v1/markets/${encodeURIComponent(symbol)}/candles?interval=4h&limit=120`),
  backtest: (strategyId: string) => call<unknown>("GET", `/v1/strategies/${encodeURIComponent(strategyId)}/backtest`),
  agent: (owner: string) => call<unknown>("GET", `/v1/agents/${encodeURIComponent(owner)}`),
  activity: (owner: string) => call<unknown>("GET", `/v1/agents/${encodeURIComponent(owner)}/activity`),
  validate: (draft: DraftRequest) => call<DraftResult>("POST", "/v1/drafts/validate", draft),
};
