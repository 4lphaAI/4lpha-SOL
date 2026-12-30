// The one door to the public market APIs for a running lab. Phoenix limits requests per address and does not say how many,
// so this counts them (section 8.2): 25 a minute, 40 in the minute after a quarter hour, the most urgent first, and a part
// of them kept free for orders.
import { QUARTER } from '../../packages/strategy-engine/index.ts';

/** In order of urgency: the book for an exit, prices while the feed is down, closed candles, the book for an entry, the rest. */
export const WANTS = ['exit', 'marks', 'candles', 'entry', 'rest'] as const;
export type Want = (typeof WANTS)[number];
export type Read = (url: string, options?: { readonly body?: unknown; readonly want?: Want }) => Promise<unknown>;
export const PHOENIX = 'https://perp-api.phoenix.trade';
export const HYPERLIQUID = 'https://api.hyperliquid.xyz/info';
export const PER_MINUTE = 25, BURST = 40;
/** Hyperliquid allows a weight of 1,200 a minute and address, and one of these requests weighs 20 or a little more. */
const ELSEWHERE = 45;
/** Of Phoenix's minute, what candles and the rest leave free: with 51 markets they alone would fill it for minutes, and an order would find no room. */
const KEPT_FREE: Partial<Record<Want, number>> = { candles: 5, rest: 10 };
const MINUTE = 60_000;
/** An order does not wait: without an answer in this time it fills at the recorded cost. */
const PATIENCE: Partial<Record<Want, number>> = { exit: 3_000, marks: 4_000, entry: 6_000 };
const ATTEMPTS = 4;
/** Phoenix answers 429 to many calls in one second, whatever the minute. What can wait goes out one by one. */
const GAP_MS = 100, REST_GAP_MS = 1_000, AT_ONCE = 4;

export class SourceError extends Error {
  override readonly name = 'SourceError';
  readonly status: number;
  constructor(message: string, status = 0) { super(message); this.status = status; }
}
export interface SourceOptions {
  readonly fetch?: typeof fetch;
  readonly now?: () => number;
  /** Runs something later; tests drive it themselves. */
  readonly later?: (ms: number, work: () => void) => void;
}
interface Task { readonly url: string; readonly body: unknown; readonly want: Want; readonly from: number; attempts: number; notBefore: number; readonly resolve: (x: unknown) => void; readonly reject: (err: Error) => void }
interface Host { restAt: number; readonly sent: number[]; readonly queue: Task[]; flying: number; pausedUntil: number; waking: boolean }

export function createSource(options: SourceOptions = {}): { readonly read: Read; /** Calls to Phoenix in the last minute. */ used(): number } {
  const { now = Date.now, later = (ms, work) => { setTimeout(work, ms).unref?.(); } } = options, f = options.fetch ?? fetch;
  const hosts = new Map<string, Host>();
  const hostOf = (url: string): [string, Host] => {
    const name = new URL(url).host;
    let h = hosts.get(name);
    if (!h) hosts.set(name, h = { restAt: 0, sent: [], queue: [], flying: 0, pausedUntil: 0, waking: false });
    return [name, h];
  };
  const phoenix = new URL(PHOENIX).host;
  const recent = (h: Host) => { const t = now(); while (h.sent.length && h.sent[0]! <= t - MINUTE) h.sent.shift(); return h.sent.length; };
  const limitOf = (name: string, want: Want) => (name !== phoenix ? ELSEWHERE : (now() % QUARTER < MINUTE ? BURST : PER_MINUTE) - (KEPT_FREE[want] ?? 0));

  const wake = (name: string, h: Host, ms: number) => {
    if (h.waking) return;
    h.waking = true;
    later(Math.max(20, ms), () => { h.waking = false; pump(name, h); });
  };
  const send = async (name: string, h: Host, task: Task) => {
    h.sent.push(now()); h.flying++; task.attempts++;
    if (task.want === 'rest') h.restAt = now() + REST_GAP_MS;
    const hurried = PATIENCE[task.want] !== undefined;
    try {
      const init = task.body === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(task.body) };
      const r = await f(task.url, { ...init, signal: AbortSignal.timeout(PATIENCE[task.want] ?? 20_000) });
      if (r.ok) { task.resolve(await r.json()); return; }
      const wait = Math.max(1, Number(r.headers.get('retry-after')) || 5) * 1_000;
      if (r.status === 429) h.pausedUntil = Math.max(h.pausedUntil, now() + wait);
      const err = new SourceError(`HTTP ${r.status} from ${name}`, r.status);
      if (hurried || task.attempts >= ATTEMPTS || (r.status !== 429 && r.status < 500)) { task.reject(err); return; }
      task.notBefore = now() + wait * task.attempts;
      h.queue.push(task);
    } catch (err) {
      if (hurried || task.attempts >= ATTEMPTS) { task.reject(err instanceof Error ? err : new Error('request failed')); return; }
      task.notBefore = now() + 2_000 * task.attempts;
      h.queue.push(task);
    } finally { h.flying--; pump(name, h); }
  };
  function pump(name: string, h: Host): void {
    for (;;) {
      const t = now();
      for (const task of h.queue.filter((x) => t - x.from > (PATIENCE[x.want] ?? Number.POSITIVE_INFINITY))) {
        h.queue.splice(h.queue.indexOf(task), 1);
        task.reject(new SourceError('no room for this request in time'));
      }
      if (!h.queue.length) return;
      if (t < h.pausedUntil) return wake(name, h, Math.min(1_000, h.pausedUntil - t));
      if (h.flying >= AT_ONCE) return wake(name, h, 250);
      const gap = name === phoenix ? (h.sent.at(-1) ?? 0) + GAP_MS - t : 0;
      if (gap > 0) return wake(name, h, gap);
      const sent = recent(h), ready = h.queue.filter((x) => x.notBefore <= t && sent < limitOf(name, x.want) && (x.want !== 'rest' || name !== phoenix || h.restAt <= t)).sort((a, b) => WANTS.indexOf(a.want) - WANTS.indexOf(b.want) || a.from - b.from)[0];
      if (!ready) return wake(name, h, 250);
      h.queue.splice(h.queue.indexOf(ready), 1);
      void send(name, h, ready);
    }
  }
  return {
    read: (url, { body, want = 'rest' } = {}) => new Promise((resolve, reject) => {
      const [name, h] = hostOf(url);
      h.queue.push({ url, body, want, from: now(), attempts: 0, notBefore: 0, resolve, reject });
      pump(name, h);
    }),
    used: () => recent(hostOf(PHOENIX)[1]),
  };
}
