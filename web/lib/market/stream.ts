// One browser's live prices as Server-Sent Events, from the shared hub. A browser that is gone or has stopped reading
// (a phone with its screen off) must cost nothing: prices are only ever worth their latest value, so what it has not
// read yet is replaced and never piled up, and after a while it is let go.
import type { Topic, TopicValue } from "./hub";

/** The part of the hub that a stream needs. */
export interface PriceSource {
  subscribe(topics: readonly Topic[], listener: (topic: Topic, value: TopicValue) => void): () => void;
  readonly mode: "ws" | "rest";
}

export const MIN_GAP_MS = 250; // at most four updates a second per topic
export const PING_MS = 15_000;
/** What may wait for the browser to read it. */
export const MOST_WAITING = 64 * 1024;
/** A browser that read nothing for so long is let go. One that comes back asks again by itself (`retry`). */
export const STALLED_MS = 60_000;

export function priceStream(hub: PriceSource, wanted: readonly Topic[], signal: AbortSignal): ReadableStream<Uint8Array> {
  const enc = new TextEncoder();
  const sentAt = new Map<Topic, number>(), pending = new Map<Topic, TopicValue>(), timers = new Map<Topic, ReturnType<typeof setTimeout>>();
  let closed = false, readAt = Date.now(), cleanup = () => {};
  let flush: (topic: Topic) => void = () => {};
  return new ReadableStream<Uint8Array>({
    start(controller) {
      let ping: ReturnType<typeof setInterval> | undefined, unsubscribe = () => {};
      const end = (how: () => void) => {
        if (closed) return;
        closed = true;
        clearInterval(ping);
        for (const t of timers.values()) clearTimeout(t);
        timers.clear();
        pending.clear();
        signal.removeEventListener("abort", cleanup);
        unsubscribe();
        try {
          how();
        } catch {
          // already closed
        }
      };
      cleanup = () => end(() => controller.close());
      // Gone while the server was still preparing: no "abort" comes any more, and nobody reads or cancels this stream.
      if (signal.aborted) return cleanup();
      signal.addEventListener("abort", cleanup);
      const room = () => (controller.desiredSize ?? 0) > 0;
      const write = (chunk: string) => {
        if (closed) return;
        try {
          controller.enqueue(enc.encode(chunk));
        } catch {
          cleanup();
        }
      };
      flush = (topic) => {
        timers.delete(topic);
        const v = pending.get(topic);
        // Without room the latest value waits in `pending` until the browser reads again.
        if (!v || closed || !room()) return;
        pending.delete(topic);
        sentAt.set(topic, Date.now());
        write("event: " + topic + "\ndata: " + JSON.stringify({ ...v, mode: hub.mode }) + "\n\n");
      };
      write("retry: 3000\n\n");
      ping = setInterval(() => {
        if (room()) write(": ping\n\n");
        // An error, not an end: it also drops what still waits. By this name Next takes it for a browser that left.
        else if (Date.now() - readAt >= STALLED_MS) end(() => controller.error(new DOMException("The browser stopped reading.", "AbortError")));
      }, PING_MS);
      unsubscribe = hub.subscribe(wanted, (topic, value) => {
        if (closed || !wanted.includes(topic)) return;
        pending.set(topic, value);
        if (timers.has(topic) || !room()) return;
        const wait = Math.max(0, (sentAt.get(topic) ?? 0) + MIN_GAP_MS - Date.now());
        timers.set(topic, setTimeout(() => flush(topic), wait));
      });
      if (closed) unsubscribe();
    },
    // Called when the browser has read and there is room again.
    pull() {
      readAt = Date.now();
      for (const topic of [...pending.keys()]) if (!timers.has(topic)) flush(topic);
    },
    cancel() {
      cleanup();
    },
  }, new ByteLengthQueuingStrategy({ highWaterMark: MOST_WAITING }));
}
