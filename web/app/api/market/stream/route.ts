// Server-Sent Events: streams the Phoenix topics a page asks for, from the shared hub.
// GET /api/market/stream?topics=stats,book:SOL,candle:SOL:1h
import { parseTopic, phoenixHub, type Topic } from "../../../../lib/market/hub";
import { fail } from "../../../../lib/market/respond";
import { phoenixCryptoSymbols } from "../../../../lib/market/phoenix";
import { priceStream } from "../../../../lib/market/stream";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_TOPICS = 12;

export async function GET(request: Request) {
  const raw = (new URL(request.url).searchParams.get("topics") ?? "").split(",").filter(Boolean);
  let known: ReadonlySet<string> = new Set();
  try {
    known = await phoenixCryptoSymbols();
  } catch {
    // Without Phoenix metadata only the four agent markets are allowed.
  }
  const topics = [...new Set(raw)].map((t) => parseTopic(t, known));
  if (!topics.length || topics.length > MAX_TOPICS || topics.some((t) => t === null)) {
    return fail(400, "validation_failed", "Ask for 1 to 12 known topics.");
  }
  return new Response(priceStream(phoenixHub(), topics as Topic[], request.signal), {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
      "x-accel-buffering": "no",
    },
  });
}
