// Reads the 4lpha web app's public market routes. They proxy Phoenix and CoinGecko on the
// server, so the APK holds no API key. EXPO_PUBLIC_API_BASE points the app at another server
// (a local web app during development); the default is production.

const DEFAULT_BASE = 'https://sol.4lpha.tech'

export const API_BASE = (process.env.EXPO_PUBLIC_API_BASE || DEFAULT_BASE).replace(/\/+$/, '')

const TIMEOUT_MS = 12_000

/** GET a `{ data, error? }` route and return its data; throws on HTTP, network or route errors. */
export function getData<T>(path: string): Promise<T> {
  return request<T>(path, { method: 'GET' })
}

/**
 * GET a public route without cookies. With a demo session, the web answers every plane call that carries
 * the demo cookie from the demo plane (web/lib/demo/plane.ts), so the live public reads (the marketplace's
 * running agents, a public agent's view and activity) go without it.
 */
export function getPublic<T>(path: string): Promise<T> {
  return request<T>(path, { method: 'GET', credentials: 'omit' })
}

/** POST JSON to a `{ data, error? }` route and return its data; same errors as getData. */
export function postData<T>(path: string, body: unknown, timeoutMs = TIMEOUT_MS): Promise<T> {
  return request<T>(path, { method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json' } }, timeoutMs)
}

async function request<T>(path: string, init: RequestInit, timeoutMs = TIMEOUT_MS): Promise<T> {
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), timeoutMs)
  try {
    const headers = { accept: 'application/json', ...((init.headers as Record<string, string> | undefined) ?? {}) }
    const res = await fetch(API_BASE + path, { ...init, signal: ctl.signal, headers })
    const body = (await res.json().catch(() => null)) as { data?: T; error?: { message?: string } } | null
    if (!res.ok || !body || body.data === undefined) {
      throw new Error(body?.error?.message || `HTTP ${res.status}`)
    }
    return body.data
  } finally {
    clearTimeout(timer)
  }
}
