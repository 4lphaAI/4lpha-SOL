// Requests about saved strategies and simulations. An error keeps its code: `sign_in` and `demo` bring up a button.
export type SimAnswer<T> = { readonly data: T; readonly code?: undefined; readonly message?: undefined } | { readonly data: null; readonly code: string; readonly message: string };
const FAILED = "That did not work. Try again.";
/** Sent on the window after something was saved, started, ended or removed. */
export const CHANGED = "lab:changed";
export type SimRequest = {
  /** With a body it is a POST, without one a GET. */
  readonly body?: unknown;
  readonly method?: "GET" | "POST" | "DELETE";
  /** The wallet this page shows. The server only compares it with its own session: another wallet's data is not shown or changed. */
  readonly wallet: string | null;
  /** It changes nothing, although it is a POST. */
  readonly quiet?: boolean;
};
export async function simRequest<T>(path: string, { body, method = body === undefined ? "GET" : "POST", wallet, quiet = false }: SimRequest): Promise<SimAnswer<T>> {
  try {
    const res = await fetch(path, { method, cache: "no-store", headers: { ...(body === undefined ? {} : { "content-type": "application/json" }), ...(wallet ? { "x-wallet": wallet } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    const json = (await res.json()) as { data?: T; error?: { code?: string; message?: string } };
    if (res.ok && json.data) {
      // What lists strategies elsewhere on the page reads again.
      if (method !== "GET" && !quiet) window.dispatchEvent(new Event(CHANGED));
      return { data: json.data };
    }
    return { data: null, code: json.error?.code ?? "failed", message: json.error?.message ?? FAILED };
  } catch { return { data: null, code: "failed", message: FAILED }; }
}
