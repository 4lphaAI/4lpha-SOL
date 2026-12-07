// Live full access (ruling 12, docs/specs/full-access-live-orders.md): a chat order the user typed is
// placed on Phoenix by the plane, signed by the user's Sigma key, with no click. The web app never
// holds a key and never signs: it sends code-parsed fields to the plane, which recomputes everything,
// applies the caps again and signs. Off unless SIGMA_LIVE_ORDERS=1 and PLANE_URL is set (fail closed).
import type { ComputedOrder, OrderError } from "./compute";
import type { OrderFields } from "./parse";

export { LIVE_CAPS, liveCapsSentence } from "./live-caps";
import { LIVE_CAPS } from "./live-caps";

function planeRoot(): string | null {
  const url = process.env.PLANE_URL?.trim();
  return url ? url.replace(/\/$/, "") : null;
}

/** Server only. True when live chat orders may be drafted and sent. */
export function liveOrdersEnabled(): boolean {
  return process.env.SIGMA_LIVE_ORDERS === "1" && planeRoot() !== null;
}

/** Fields for a live draft: a stop loss is required, so the default is added when the user gave none. */
export function withDefaultStop(fields: OrderFields): { fields: OrderFields; defaulted: boolean } {
  if (fields.stopLoss) return { fields, defaulted: false };
  return { fields: { ...fields, stopLoss: { value: LIVE_CAPS.defaultStopPct, unit: "pct" } }, defaulted: true };
}

/** Cap check on code-computed numbers. Empty means the order is inside the caps. */
export function liveCapErrors(order: ComputedOrder): OrderError[] {
  const errors: OrderError[] = [];
  if (!LIVE_CAPS.symbols.includes(order.symbol)) {
    errors.push({ code: "cap_exceeded", field: "symbol", message: `${order.symbol} is not open to live chat orders.`, hint: `Live chat orders: ${LIVE_CAPS.symbols.join(", ")}.` });
  }
  if (Number(order.marginUsdc) > LIVE_CAPS.maxMarginUsdc) {
    errors.push({ code: "cap_exceeded", field: "size", message: `Margin ${order.marginUsdc} USDC is above the live cap of ${LIVE_CAPS.maxMarginUsdc} USDC.`, hint: `Use ${LIVE_CAPS.maxMarginUsdc} USDC of margin or less.`, nearestValid: String(LIVE_CAPS.maxMarginUsdc) });
  }
  if (Number(order.leverage) > LIVE_CAPS.maxLeverage) {
    errors.push({ code: "cap_exceeded", field: "leverage", message: `${order.leverage}x is above the live cap of ${LIVE_CAPS.maxLeverage}x.`, hint: `Use ${LIVE_CAPS.maxLeverage}x or less.`, nearestValid: String(LIVE_CAPS.maxLeverage) });
  }
  if (order.stopPrice === null) {
    errors.push({ code: "cap_exceeded", field: "stopLoss", message: "Live orders need a stop loss.", hint: "Add one, for example \"stop loss 10%\"." });
  }
  return errors;
}

export type LivePlaceResult =
  | { kind: "filled"; signature: string; fillPrice: string | null }
  | { kind: "submitted"; signature: string | null }
  /** The plane did not answer in time: the order may or may not have landed. Never resend; check first. */
  | { kind: "unknown" }
  | { kind: "refused"; code: string; message: string };

const BASE58_SIG = /^[1-9A-HJ-NP-Za-km-z]{64,90}$/;

/**
 * Asks the plane to place one chat order with the user's Sigma key. Sent once: the order id is the
 * idempotency key, and a timeout returns "unknown" instead of retrying (hard rule: reconcile first).
 * The owner is identified by the session cookie the plane set at sign-in, never by a field the browser sends.
 */
export async function placeLiveOrder(input: { orderId: string; fields: OrderFields; userText: string; cookie: string | null }): Promise<LivePlaceResult> {
  const root = planeRoot();
  if (!root || !liveOrdersEnabled()) return { kind: "refused", code: "live_disabled", message: "Live chat orders are turned off." };
  if (!input.cookie) return { kind: "refused", code: "unauthorized", message: "Sign in with your wallet to place live orders." };
  let res: Response;
  try {
    res = await fetch(`${root}/v1/sigma/orders`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: input.cookie, "idempotency-key": input.orderId },
      body: JSON.stringify({ idempotencyKey: input.orderId, fields: input.fields, userText: input.userText.slice(0, 300) }),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    return { kind: "unknown" };
  }
  let json: { data?: { status?: unknown; signature?: unknown; fillPrice?: unknown }; error?: { code?: unknown; message?: unknown } };
  try {
    json = (await res.json()) as typeof json;
  } catch {
    return res.status >= 500 ? { kind: "unknown" } : { kind: "refused", code: "internal", message: "The 4lpha service returned an unreadable answer." };
  }
  if (json.error) {
    return { kind: "refused", code: typeof json.error.code === "string" ? json.error.code : "internal", message: typeof json.error.message === "string" ? json.error.message.slice(0, 300) : "The order was refused." };
  }
  const sig = typeof json.data?.signature === "string" && BASE58_SIG.test(json.data.signature) ? json.data.signature : null;
  if (json.data?.status === "filled" && sig) return { kind: "filled", signature: sig, fillPrice: typeof json.data.fillPrice === "string" ? json.data.fillPrice : null };
  if (json.data?.status === "submitted") return { kind: "submitted", signature: sig };
  return { kind: "unknown" };
}

/** Status of the user's Sigma key delegation, from the plane. */
export async function liveStatus(cookie: string | null): Promise<{ enabled: boolean; delegated: boolean }> {
  const root = planeRoot();
  if (!root || !liveOrdersEnabled()) return { enabled: false, delegated: false };
  if (!cookie) return { enabled: true, delegated: false };
  try {
    const res = await fetch(`${root}/v1/sigma/status`, { headers: { cookie }, cache: "no-store", signal: AbortSignal.timeout(8_000) });
    const json = (await res.json()) as { data?: { delegated?: unknown } };
    return { enabled: true, delegated: json.data?.delegated === true };
  } catch {
    return { enabled: true, delegated: false };
  }
}
