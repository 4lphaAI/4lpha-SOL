// Live prices for one browser: nobody who left or stopped reading may cost memory (2026-12-30: the live web server grew by
// 450 MB a day).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PhoenixHub, type Topic, type TopicValue } from "../lib/market/hub";
import { MOST_WAITING, PING_MS, priceStream, STALLED_MS, type PriceSource } from "../lib/market/stream";

type Listener = (topic: Topic, value: TopicValue) => void;
const book = (mid: number, rows = 1): TopicValue => ({ kind: "book", book: { symbol: "SOL", bids: Array.from({ length: rows }, () => ({ price: mid, size: 1 })), asks: [], mid } });
function source() {
  const listeners = new Set<Listener>();
  const hub: PriceSource = { mode: "ws", subscribe: (_, l) => { listeners.add(l); return () => { listeners.delete(l); }; } };
  return { hub, listeners, say: (topic: Topic, v: TopicValue) => { for (const l of listeners) l(topic, v); } };
}
const text = (x: Uint8Array | undefined) => new TextDecoder().decode(x);
const mids = (s: string) => [...s.matchAll(/"mid":(\d+)/g)].map((m) => Number(m[1]));

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("a browser that reads", () => {
  it("gets every topic at once, then at most four updates a second, always the latest", async () => {
    const s = source(), reader = priceStream(s.hub, ["book:SOL"], new AbortController().signal).getReader();
    expect(text((await reader.read()).value)).toBe("retry: 3000\n\n");
    s.say("book:SOL", book(1)); await vi.advanceTimersByTimeAsync(0);
    expect(text((await reader.read()).value)).toBe(`event: book:SOL\ndata: ${JSON.stringify({ ...book(1), mode: "ws" })}\n\n`);
    for (const n of [2, 3, 4]) s.say("book:SOL", book(n));
    await vi.advanceTimersByTimeAsync(249); let early = false; const next = reader.read().then((x) => { early = true; return x; }); await vi.advanceTimersByTimeAsync(0); expect(early).toBe(false);
    await vi.advanceTimersByTimeAsync(1); expect(mids(text((await next).value))).toEqual([4]);
  });
  it("hears a ping, is not sent what it did not ask for, and is kept as long as it reads", async () => {
    const s = source(), reader = priceStream(s.hub, ["book:SOL"], new AbortController().signal).getReader(); await reader.read();
    s.say("book:BTC", book(9));
    for (let i = 0; i < 20; i++) { const next = reader.read(); await vi.advanceTimersByTimeAsync(PING_MS); expect(text((await next).value)).toBe(": ping\n\n"); }
    expect(s.listeners.size).toBe(1);
  });
});

describe("a browser that is gone", () => {
  it("before the stream began: nobody listens for it", async () => {
    const s = source(), gone = new AbortController(); gone.abort();
    const reader = priceStream(s.hub, ["book:SOL"], gone.signal).getReader();
    expect(s.listeners.size).toBe(0); expect(vi.getTimerCount()).toBe(0); expect((await reader.read()).done).toBe(true);
  });
  it("later, by either sign", async () => {
    const s = source(), gone = new AbortController();
    priceStream(s.hub, ["book:SOL"], gone.signal); const other = priceStream(s.hub, ["book:SOL"], new AbortController().signal);
    s.say("book:SOL", book(1)); expect(s.listeners.size).toBe(2);
    gone.abort(); expect(s.listeners.size).toBe(1);
    await other.cancel(); expect(s.listeners.size).toBe(0); expect(vi.getTimerCount()).toBe(0);
  });
});

describe("a browser that stopped reading", () => {
  it("has a limit to what waits for it, and gets the latest when it reads again", async () => {
    const s = source(), reader = priceStream(s.hub, ["book:SOL"], new AbortController().signal).getReader();
    let last = 0;
    for (let i = 0; i < 160; i++) { s.say("book:SOL", book((last = i + 1), 40)); await vi.advanceTimersByTimeAsync(250); }
    let bytes = 0; const seen: number[] = [];
    while (!seen.includes(last)) { const { value } = await reader.read(); bytes += value!.length; seen.push(...mids(text(value))); }
    expect(bytes).toBeLessThan(MOST_WAITING + 8 * 1024); expect(seen.length).toBeLessThan(last / 2); expect(seen).toEqual([...seen].sort((a, b) => a - b));
    s.say("book:SOL", book(500)); await vi.advanceTimersByTimeAsync(250); expect(mids(text((await reader.read()).value))).toEqual([500]);
  });
  it("is let go after a while, with everything that waited", async () => {
    const s = source(), stream = priceStream(s.hub, ["book:SOL"], new AbortController().signal);
    for (let i = 0; i < 4 * (STALLED_MS / 1000 + 60); i++) { s.say("book:SOL", book(i, 40)); await vi.advanceTimersByTimeAsync(250); }
    expect(s.listeners.size).toBe(0); expect(vi.getTimerCount()).toBe(0);
    await expect(stream.getReader().read()).rejects.toMatchObject({ name: "AbortError" });
  });
});

describe("the one socket to Phoenix", () => {
  it("an old one that closes late does not take the place of the new one", () => {
    const made: FakeSocket[] = [];
    class FakeSocket { onopen = () => {}; onclose = () => {}; onmessage = (_: { data: string }) => {}; onerror = () => {}; sent: string[] = []; closed = false; constructor() { made.push(this); } send(x: string) { this.sent.push(x); } close() { this.closed = true; } }
    vi.stubGlobal("WebSocket", FakeSocket); vi.stubGlobal("fetch", async () => { throw new Error("no network"); });
    const hub = new PhoenixHub(), got: number[] = [], message = (mid: number) => ({ data: JSON.stringify({ channel: "l2Book", coin: "SOL", bids: [[mid, 1]], asks: [[mid, 1]] }) });
    const leave = hub.subscribe(["book:SOL"], () => {}); made[0]!.onopen(); leave(); vi.advanceTimersByTime(60_000); expect(made[0]!.closed).toBe(true);
    hub.subscribe(["book:SOL"], (_, v) => { if (v.kind === "book" && v.book.mid) got.push(v.book.mid); }); expect(made).toHaveLength(2);
    made[1]!.onopen(); made[0]!.onclose(); made[0]!.onmessage(message(1)); made[1]!.onmessage(message(2));
    expect(hub.mode).toBe("ws"); expect(got).toEqual([2]); vi.advanceTimersByTime(60_000); expect(made).toHaveLength(2);
  });
});
