// Server-sent events and rate limiting for the copilot routes.
import type { CopilotEvent } from "../types";

const buckets = new Map<string, { tokens: number; at: number }>();

/** Token bucket: `perMinute` requests a minute, bursts up to the same number. */
export function allow(key: string, perMinute: number): boolean {
  const now = Date.now();
  const b = buckets.get(key) ?? { tokens: perMinute, at: now };
  b.tokens = Math.min(perMinute, b.tokens + ((now - b.at) / 60_000) * perMinute);
  b.at = now;
  if (b.tokens < 1) {
    buckets.set(key, b);
    return false;
  }
  b.tokens -= 1;
  buckets.set(key, b);
  if (buckets.size > 5000) buckets.clear();
  return true;
}

export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}

export function sseResponse(sessionId: string, run: (emit: (e: CopilotEvent) => void) => Promise<void>): Response {
  const enc = new TextEncoder();
  // Set when the browser stops reading (Stop, closed tab): later events are dropped, not thrown.
  let gone = false;
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const emit = (e: CopilotEvent) => {
        if (gone) return;
        const { type, ...rest } = e;
        const payload = "question" in rest ? rest.question : "card" in rest ? rest.card : rest;
        try {
          controller.enqueue(enc.encode(`event: ${type}\ndata: ${JSON.stringify(payload)}\n\n`));
        } catch {
          gone = true;
        }
      };
      try {
        await run(emit);
      } catch (err) {
        const message = err instanceof Error && err.name === "LlmError" ? err.message : "The copilot hit an error. Try again.";
        emit({ type: "error", message });
      }
      emit({ type: "done" });
      if (!gone) controller.close();
    },
    cancel() {
      gone = true;
    },
  });
  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      "x-copilot-session": sessionId,
    },
  });
}

export function jsonError(status: number, message: string): Response {
  return Response.json({ error: { code: status === 429 ? "rate_limited" : "validation_failed", message } }, { status });
}
