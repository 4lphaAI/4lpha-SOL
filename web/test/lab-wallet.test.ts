// Reading a wallet (docs/specs/strategy-builder.md section 16): the address leaves the message before anything else sees it,
// Phoenix is read slowly and whole, and the report says only what the figures and the check allow.
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Habits } from "@4lpha/strategy-engine";
import { POST as turn } from "@/app/api/copilot/turn/route";
import { POST as edit } from "@/app/api/copilot/edit/route";
import { POST as retry } from "@/app/api/copilot/retry/route";
import { POST as interject } from "@/app/api/copilot/interject/route";
import { pickAutoStep } from "@/lib/copilot/access";
import { draftOrder, emptyOrderState } from "@/lib/copilot/order/handler";
import { fixtureGet } from "@/lib/fixturePlane";
import type { Market, Strategy } from "@/lib/types";
import { loadSession, userTurn } from "@/lib/copilot/engine";
import { resetLimitsForTest } from "@/lib/copilot/http";
import { FileSessionStore, type SessionStore } from "@/lib/copilot/session-store";
import { titleFrom } from "@/lib/copilot/sessions";
import { strayFigures } from "@/lib/lab/figures";
import { labContext } from "@/lib/lab/tools";
import { emptyLab, restoreLab } from "@/lib/lab/state";
import { held, walletSentence, type WalletReport } from "@/lib/lab/habits";
import { WALLET_PLACE } from "@/lib/lab/place";
import { closedPosition, forgetWallets, noFigures, readWallet, rememberedWallets, takeAddresses, takeWallet } from "@/lib/lab/wallet";
import { clearMarketCache } from "@/lib/market/cache";
import { plane } from "@/lib/plane";
import { resetPhoenixCooldown } from "@/lib/market/phoenix-cooldown";

const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
/** Made up here, so that no real wallet stands in the repository. */
function address(seed: number, bytes = 32): string {
  let n = 0n, out = "";
  for (let i = 0; i < bytes; i++) n = n * 256n + BigInt((seed * 37 + i * 91 + 7) % 256 || 1);
  while (n > 0n) { out = B58[Number(n % 58n)] + out; n /= 58n; }
  return out;
}
const A = address(1), B = address(2);
const HOUR = 3_600_000, NOW = Date.now();
const row = (i: number, more: Record<string, unknown> = {}) => ({
  positionId: `p${i}`, userPubkey: A, marketSymbol: i % 2 ? "BTC" : "SOL", side: i % 3 ? "long" : "short", status: "closed", openedAt: new Date(NOW - (i + 2) * 5 * HOUR).toISOString(), closedAt: new Date(NOW - (i + 2) * 5 * HOUR + HOUR).toISOString(),
  closeReason: "closed", reversedFrom: null, reversedInto: null, entrySize: "2", avgEntryPrice: "100", exitSize: "2", avgExitPrice: "101", peakSize: "2", realizedPnl: "2", fundingPayment: "0.1", fees: "0.14", netPnl: i % 4 ? "1.96" : "-5.04", complete: true, ...more,
});
const HABITS: Habits = { priced: 5, entries: 5, checks: [
  { id: "move24", entries: 40, againstPct: 95, chancePct: 55, enough: true, stated: true, p: 0.002 }, { id: "move1", entries: 40, againstPct: 60, chancePct: 52, enough: true, stated: false, p: 0.3 },
  { id: "held", won: 20, lost: 20, wonMs: 40 * 60_000, lostMs: 5.4 * HOUR, enough: true, stated: true, p: 0.004 }, { id: "again", won: 5, lost: 4, afterWonPct: 0, afterLostPct: 0, enough: false, stated: false, p: null }] };

type Call = { url: string; body: string };
let calls: Call[] = [], logged: string[] = [], dir = "";
/** Phoenix and the backtest service; anything else fails the test. */
function net(phoenix: (url: URL) => Response, lab: () => Response = () => Response.json({ data: HABITS, meta: { cached: false } })) {
  vi.stubGlobal("fetch", async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    calls.push({ url: url.href, body: typeof init?.body === "string" ? init.body : "" });
    if (url.host === "perp-api.phoenix.trade") return phoenix(url);
    if (url.host === "lab.test") return lab();
    throw new Error(`unexpected request to ${url.host}`);
  });
}
const pages = (n: number, more: Record<string, unknown> = {}) => (url: URL): Response => {
  if (url.searchParams.get("status") === "open") return Response.json({ data: [{}, {}], hasMore: false });
  const from = Number(url.searchParams.get("cursor") ?? 0), data = Array.from({ length: Math.min(50, n - from) }, (_, i) => row(from + i, more));
  return Response.json({ data, hasMore: from + 50 < n, nextCursor: from + 50 < n ? String(from + 50) : null });
};
const who = { person: "p", ip: "i" };

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "wallet-"));
  (globalThis as { __copilotSessionStore?: SessionStore }).__copilotSessionStore = new FileSessionStore(dir);
  vi.stubEnv("LAB_ENABLED", "1"); vi.stubEnv("LAB_URL", "http://lab.test"); vi.stubEnv("LLM_PROVIDER", "mock"); vi.stubEnv("PLANE_URL", "");
  calls = []; logged = []; clearMarketCache(); forgetWallets(); resetPhoenixCooldown(); resetLimitsForTest();
  for (const k of ["log", "info", "warn", "error"] as const) vi.spyOn(console, k).mockImplementation((...x: unknown[]) => { logged.push(x.map(String).join(" ")); });
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); vi.useRealTimers(); delete (globalThis as { __copilotSessionStore?: SessionStore }).__copilotSessionStore; rmSync(dir, { recursive: true, force: true }); });

describe("taking the address out", () => {
  it("finds a wallet alone, in a sentence and in a link, and leaves everything else", () => {
    expect(A.length).toBeGreaterThan(40);
    for (const [text, clean] of [[A, WALLET_PLACE], [`xem ví này ${A} giúp tao`, `xem ví này ${WALLET_PLACE} giúp tao`], [`https://solscan.io/account/${A}?x=1`, `https://solscan.io/account/${WALLET_PLACE}?x=1`], [`(${A}).`, `(${WALLET_PLACE}).`]] as const) {
      expect(takeAddresses(text)).toEqual({ text: clean, addresses: [A] });
    }
    expect(takeAddresses(`${A} and ${B}, ${A}`)).toEqual({ text: `${WALLET_PLACE} and ${WALLET_PLACE}, ${WALLET_PLACE}`, addresses: [A, B] });
    // A signature is 64 bytes; a long word is no address.
    for (const text of ["long $100 SOL", address(3, 64), "a".repeat(40), A.slice(0, 25)]) expect(takeAddresses(text), text).toEqual({ text, addresses: [] });
  });
  const wide = (x: string) => [...x].map((c) => String.fromCharCode(c.charCodeAt(0) + 0xfee0)).join(""), inside = (x: string, by: string) => x.slice(0, 20) + by + x.slice(20);
  it("finds one that is written in link code, wide letters, with something unseen in it, or cut by a line break", () => {
    for (const [text, clean] of [[`habits of https%3A%2F%2Fsolscan.io%2Faccount%2F${A}%3Ftab%3Dx`, `habits of https%3A%2F%2Fsolscan.io%2Faccount%2F${WALLET_PLACE}%3Ftab%3Dx`], [`a%252F${A}`, `a%252F${WALLET_PLACE}`], [`x?q%3D${A}&b`, `x?q%3D${WALLET_PLACE}&b`],
      [`read ${wide(A)} now`, `read ${WALLET_PLACE} now`], [`read ${inside(A, "\u200b")}`, `read ${WALLET_PLACE}`], [`read ${inside(A, "\u00ad")}`, `read ${WALLET_PLACE}`], [`read ${inside(A, "\n")} please`, `read ${WALLET_PLACE} please`], [`read ${inside(A, " ")}`, `read ${WALLET_PLACE}`]] as const)
      expect(takeAddresses(text), JSON.stringify(text)).toEqual({ text: clean, addresses: [A] });
  });
  it("finds one that a line break cut, wherever it did and whatever stands next to it", () => {
    // Words of letters that an address has too, of every length: none of them may pass for a piece.
    const next = ["summarize", "positions", "performance", "analyse", "strategy", "please", "xem", "ví", "BTC", "Statistics", "is", "24h", ""]; let i = 0;
    for (const x of [A, B, address(5), address(9)]) for (let cut = 2; cut <= x.length - 2; cut++) for (const by of ["\n", "\r\n  ", "-\n"]) {
      const l = next[i++ % next.length]!, r = next[(i * 5) % next.length]!, text = `${l} ${x.slice(0, cut)}${by}${x.slice(cut)} ${r}`.trim(), got = takeAddresses(text);
      expect(got, JSON.stringify(text)).toEqual({ text: `${l} ${WALLET_PLACE} ${r}`.trim(), addresses: [x] });
    }
    // The figures of an order stay in it.
    for (const x of [A, B]) for (let cut = 2; cut <= x.length - 2; cut++) for (const [l, r] of [["long 25 SOL at 3x", "now"], ["short $25 BTC at 5x", "4x"], ["buy 25", "SOL 3x"]]) expect(takeAddresses(`${l} ${x.slice(0, cut)}\n${x.slice(cut)} ${r}`).text).toBe(`${l} ${WALLET_PLACE} ${r}`);
    for (let a = 3; a < 38; a++) for (const b of [a + 3, 40]) if (b > a) expect(takeAddresses(`summarize ${A.slice(0, a)}\n${A.slice(a, b)}\n${A.slice(b)} please`).text, String([a, b])).toMatch(/^summarize \(wallet address\)(?: please)?$/);
  });
  it("does not choose between two readings that are as good, and takes both out", () => {
    // Both orders of the two pieces are an address.
    const k = [...A].findIndex((ch, i) => i > 6 && /[2-9A-G]/.test(ch)), [x, y] = [A.slice(0, k), A.slice(k)];
    // The line break decides where there is one.
    expect(takeAddresses(`read ${x}\n${y} ${x} now`)).toEqual({ text: `read ${WALLET_PLACE} ${x} now`, addresses: [A] });
    expect(takeAddresses(`read ${x}\n${y}\n${x} now`)).toEqual({ text: `read ${WALLET_PLACE} now`, addresses: [], glued: true });
  });
  it("finds one with a filler or a tag in it", () => { for (const c of [0x3164, 0x115f, 0xffa0, 0x2800, 0x180b, 0xe0001, 0xe0100, 0x1d173]) expect(takeAddresses(`😀 read ${inside(A, String.fromCodePoint(c))} 😀`), c.toString(16)).toEqual({ text: `😀 read ${WALLET_PLACE} 😀`, addresses: [A] }); });
  it("takes out one that runs into other letters, and does not guess where it begins", () => {
    for (const text of [`wallet${A}`, `${A}l`, `address${A}xyz`]) expect(takeAddresses(`read ${text} now`), text).toEqual({ text: `read ${WALLET_PLACE} now`, addresses: [], glued: true });
  });
  it("leaves every other text as it was typed, letter for letter", () => {
    const words = "mua bán khi giá phá đỉnh thì vào lệnh giữ ba ngày rồi đóng set a trade when the price breaks above that high then wait until the next candle closes and take profit at five percent".split(" ");
    for (let i = 0; i < 4_000; i++) { const text = Array.from({ length: 14 }, (_, k) => words[(i * 7 + k * (1 + (i % 11))) % words.length]).join(i % 3 ? " " : "\n"); expect(takeAddresses(text)).toEqual({ text, addresses: [] }); }
    for (const text of ["100%25 long", "ＢＴＣ long", "a\u200bb", "JavaScript TradingView\nMetaMask OpenInterest", "MomentumBreakoutV3 SuperTrendStrategyV2 EmaCross", "createTransactionMessageWithFeePayerSignerAddress now", "0x9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"]) expect(takeAddresses(text)).toEqual({ text, addresses: [] });
  });
  it("reads the wallet unless the message is about something else", () => {
    const ask = (text: string, labCards = true) => { const { text: clean, wallet } = takeWallet({ labCards }, text); return { clean, ask: wallet?.ask ?? null }; };
    for (const text of [A, `how does ${A} trade?`, `phân tích ví ${A}`, `what coins does this wallet trade ${A}`, `copy ${A}`, `${A}\n${B}`]) expect(ask(text).ask?.address, text).toBe(A);
    for (const text of [`send 1 SOL to ${A}`, `is this token safe ${A}`, `CA: ${A}`, `long $100 SOL ${A}`, `chuyển tiền tới ${A}`, `rút về ví ${A}`]) { expect(ask(text).ask, text).toBeNull(); expect(ask(text).clean, text).not.toContain(A); }
    for (const text of [`what stop does this wallet use ${A}`, `does it close trades fast? ${A}`, `does this wallet buy dips ${A}`, `dùng ví này ${A}`, `stop loss of ${A}`, `ví của bạn tao ${A}`, `xem hoạt động của ${A}`]) expect(ask(text).ask?.address, text).toBe(A);
    for (const text of [`chuyen 5 usdc toi ${A}`, `rut ve ${A}`, `gui 5 sol cho ${A}`, `swap 5 USDC to ${A}`, `please bridge it to ${A}`, `close my SOL position ${A}`, `stop my agent ${A}`, `buy ${A}`, `dừng bot ${A}`, `mua ${A}`]) { expect(ask(text).ask, text).toBeNull(); expect(ask(text).clean, text).not.toContain(A); }
    expect(ask(A, false)).toEqual({ clean: A, ask: null });
  });
  it("an order with an address in it still waits for a tap, also with Full access", () => {
    const id = "ord_12345678", place = (text: string) => { const d = draftOrder({ state: emptyOrderState(), orderId: id, userText: takeWallet({ labCards: true }, text).text, markets: fixtureGet<Market[]>("/v1/markets"), strategies: fixtureGet<Strategy[]>("/v1/strategies"), sample: true, now: 0 }); return { status: d.status, unread: d.unread?.length ?? 0, step: pickAutoStep({ kind: "block", blockType: "order", version: 1, data: d }, "full-access", 0, { freshOrder: id, live: false })?.kind ?? null }; };
    expect(place("long $100 SOL")).toEqual({ status: "draft", unread: 0, step: "execute_order" });
    for (const text of [`long $100 SOL ${A}`, `${A} long $100 SOL`, `long $100 SOL like ${A}`, `long $100 SOL (${A})`, `mở lệnh long 100$ SOL x5 theo ví ${A}`, `long 100$ SOL ${A}`]) { const got = place(text); expect(got.unread, text).toBeGreaterThan(0); expect(got.step, text).not.toBe("execute_order"); }
    // Every form of an address, in every gap between the words of an order.
    for (const order of ["long $100 SOL", "short $50 BTC at 5x", "long 100$ ETH cắt lỗ 5%"]) for (const x of [A, wide(A), inside(A, "\u200b"), inside(A, "\n"), `https%3A%2F%2Fsolscan.io%2Faccount%2F${A}`, `wallet${A}`]) {
      const words = order.split(" "); for (let i = 0; i <= words.length; i++) { const text = [...words.slice(0, i), x, ...words.slice(i)].join(" "); expect(place(text).step, text).not.toBe("execute_order"); }
    }
  });
  it("shortens an address in the title of the chat", () => { expect(titleFrom(`read ${A}`)).toBe(`read ${A.slice(0, 4)}...${A.slice(-4)}`); });
});

describe("reading Phoenix", () => {
  it("reads page after page with a pause, then what is open", async () => {
    net(pages(120));
    const r = await readWallet(A, who, 0);
    expect(r.figures).toMatchObject({ trades: 120, markets: 2, liquidated: 0 }); expect(r.figures!.netUsd).toBeCloseTo(90 * 1.96 - 30 * 5.04, 6); expect(r.figures!.beforeFeesUsd - r.figures!.netUsd).toBeCloseTo(120 * 0.14, 6);
    expect(r).toMatchObject({ older: false, openNow: 2, habits: HABITS });
    const asked = calls.filter((c) => c.url.includes("phoenix"));
    expect(asked.map((c) => new URL(c.url).searchParams.get("cursor"))).toEqual([null, "50", "100", null]);
    expect(asked.every((c) => new URL(c.url).searchParams.get("traderPdaIndex") === "0" && new URL(c.url).searchParams.get("limit") === "50")).toBe(true);
  });
  it("stops at 300 and says that there are older ones", async () => {
    net(pages(500));
    const r = await readWallet(A, who, 0);
    expect([r.figures!.trades, r.older]).toEqual([300, true]); expect(calls.filter((c) => c.url.includes("status=closed"))).toHaveLength(6);
    expect(walletSentence(r, "en")).toContain("The latest 300 closed trades of this wallet");
  });
  it("makes no report of half a history", async () => {
    let n = 0;
    net((url) => (++n === 3 ? new Response("", { status: 500 }) : pages(200)(url)));
    await expect(readWallet(A, who, 0)).rejects.toThrow("Phoenix did not answer");
    net((url) => (url.searchParams.get("cursor") ? Response.json({ data: [row(1)], hasMore: true, nextCursor: "50" }) : pages(200)(url)));
    await expect(readWallet(B, who, 0)).rejects.toThrow("Phoenix did not answer");
    net(pages(3, { netPnl: "1e9" }));
    await expect(readWallet(address(5), who, 0)).rejects.toThrow("does not know");
    // Fifty trades were there: the wallet is not one without any.
    net((url) => (url.searchParams.get("cursor") ? new Response("", { status: 400 }) : pages(200)(url)));
    await expect(readWallet(address(6), who, 0)).rejects.toThrow("Phoenix did not answer");
    net(() => Response.json({ data: [row(1)], hasMore: true, nextCursor: null }));
    await expect(readWallet(address(7), who, 0)).rejects.toThrow("Phoenix did not answer");
  });
  it("counts a row that comes on two pages once, and a position closed in parts for each part", async () => {
    const part = row(3, { closedAt: new Date(NOW - 23 * HOUR).toISOString() });
    net((url) => Response.json(url.searchParams.get("status") === "open" ? { data: [], hasMore: false } : url.searchParams.get("cursor") ? { data: [row(2), row(3), part], hasMore: false } : { data: [row(1), row(2), row(3)], hasMore: true, nextCursor: "x" }));
    expect((await readWallet(A, who, 0)).figures!.trades).toBe(4);
  });
  it("forgets a wallet after ten minutes, and keeps no address where it remembers", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true, advanceTimeDelta: 50 }); net(pages(5)); const reads = () => calls.filter((c) => c.url.includes("status=closed")).length;
    await readWallet(A, who, 0); expect(rememberedWallets()).toHaveLength(1); expect(rememberedWallets()[0]).not.toContain(A.slice(0, 8)); await vi.advanceTimersByTimeAsync(9 * 60_000); await readWallet(A, who, 0); expect(reads()).toBe(1);
    await vi.advanceTimersByTimeAsync(2 * 60_000); expect(vi.getTimerCount()).toBe(0); await readWallet(A, who, 0); expect(reads()).toBe(2);
  });
  it("an address without trades costs one of the ten, and is not asked for again", async () => {
    net(() => new Response("", { status: 404 }));
    for (let i = 0; i < 10; i++) await expect(readWallet(address(60 + i), who, 0)).rejects.toThrow("no trades on Phoenix");
    await expect(readWallet(address(60), who, 0)).rejects.toThrow("no trades on Phoenix"); expect(calls).toHaveLength(10);
    await expect(readWallet(address(80), who, 0)).rejects.toThrow("That is 10 wallets in an hour"); expect(calls).toHaveLength(10);
  });
  it("one person waits for one wallet at a time, and guests behind one address for two", async () => {
    net(pages(3)); const all = await Promise.allSettled([["a", "x"], ["a", "x"], ["b", "x"], ["c", "x"], ["d", "y"]].map(([person, ip], i) => readWallet(address(90 + i), { person: person!, ip: ip! }, 1)));
    expect(all.map((x) => (x.status === "fulfilled" ? "read" : (x.reason as Error).message.slice(0, 16)))).toEqual(["read", "Your last wallet", "read", "Several wallets ", "read"]);
  });
  it("Stop is heard at once; a read nobody waits for ends, and one that somebody else waits for goes on", async () => {
    net(pages(200)); const [mine, other] = [new AbortController(), { person: "q", ip: "j" }], pause = 40;
    const stopped = readWallet(A, who, pause, mine.signal), both = readWallet(A, other, pause); stopped.catch(() => undefined); await new Promise((done) => { setTimeout(done, 60); }); mine.abort(); const at = Date.now();
    await expect(stopped).rejects.toThrow(); expect(Date.now() - at).toBeLessThan(30); expect((await both).figures!.trades).toBe(200);
    calls = []; const alone = new AbortController(), left = readWallet(B, who, pause, alone.signal), queued = new AbortController(), next = readWallet(address(8), other, pause, queued.signal); left.catch(() => undefined); next.catch(() => undefined);
    await new Promise((done) => { setTimeout(done, 60); }); alone.abort(); queued.abort(); await new Promise((done) => { setTimeout(done, 150); });
    expect(calls.filter((c) => c.url.includes(B)).length).toBeLessThanOrEqual(2); expect(calls.some((c) => c.url.includes(address(8)))).toBe(false); expect((await readWallet(address(9), who, 0)).figures!.trades).toBe(200);
  });
  it("stops for the whole site when Phoenix says slow down", async () => {
    net(() => new Response("", { status: 429, headers: { "retry-after": "30" } }));
    await expect(readWallet(A, who, 0)).rejects.toThrow("Phoenix did not answer"); const before = calls.length;
    await expect(readWallet(B, who, 0)).rejects.toThrow("Phoenix did not answer"); expect(calls).toHaveLength(before);
  });
  it("tells a wallet without trades from one that could not be read", async () => {
    net(() => Response.json({ error: "User not found" }, { status: 404 }));
    await expect(readWallet(A, who, 0)).rejects.toThrow("no trades on Phoenix");
    net(pages(0));
    const r = await readWallet(B, who, 0);
    expect(r).toMatchObject({ figures: null, habits: null, openNow: 2 }); expect(walletSentence(r, "en")).toBe("This wallet has not closed a trade on Phoenix yet, so there is nothing to read. 2 open positions are not counted.");
  });
  it("keeps the figures when the habit check is down", async () => {
    net(pages(5), () => new Response("", { status: 503 }));
    const r = await readWallet(A, who, 0);
    expect(r.figures!.trades).toBe(5); expect(r.habits).toBeNull(); expect(walletSentence(r, "en")).toContain("could not be checked right now");
  });
  it("reads a wallet once in ten minutes, and ten wallets an hour", async () => {
    net(pages(5));
    await readWallet(A, who, 0); const once = calls.filter((c) => c.url.includes("phoenix")).length;
    await readWallet(A, who, 0); expect(calls.filter((c) => c.url.includes("phoenix"))).toHaveLength(once);
    for (let i = 10; i < 19; i++) await readWallet(address(i), who, 0);
    await expect(readWallet(address(30), who, 0)).rejects.toThrow("That is 10 wallets in an hour");
  });
  it("reads one wallet at a time and lets three wait at most", async () => {
    let now = 0, most = 0;
    net((url) => { most = Math.max(most, ++now); queueMicrotask(() => { now--; }); return pages(3)(url); });
    const all = await Promise.allSettled([1, 2, 3, 4].map((i) => readWallet(address(40 + i), { person: `p${i}`, ip: `i${i}` }, 1)));
    expect(all.map((x) => x.status)).toEqual(["fulfilled", "fulfilled", "fulfilled", "rejected"]); expect(most).toBe(1);
  });
  it("understands turned, liquidated and partly known positions", () => {
    expect(closedPosition(row(1, { closeReason: "reversed", reversedInto: "x" }))).toMatchObject({ turned: true, flipped: false, liquidated: false, whole: true, notional: 200 });
    expect(closedPosition(row(1, { closeReason: "liquidated", reversedFrom: "y" }))).toMatchObject({ turned: false, flipped: true, liquidated: true });
    expect(closedPosition(row(1, { complete: false, openedAt: null })).whole).toBe(false);
    for (const bad of [{ side: "up" }, { closedAt: "x" }, { openedAt: null }, { fees: null }, { marketSymbol: "<b>" }, { status: "open" }]) expect(() => closedPosition(row(1, bad)), JSON.stringify(bad)).toThrow();
  });
});

describe("in the chat", () => {
  const post = async (route: (r: Request) => Promise<Response>, body: object) => {
    const res = await route(new Request("https://localhost:3443/api/copilot/x", { method: "POST", headers: { "content-type": "application/json", origin: "https://localhost:3443" }, body: JSON.stringify({ sessionId: ID, labCards: true, ...body }) }));
    return { status: res.status, text: await res.text() };
  };
  let ID = "", n = 0;
  beforeEach(() => { ID = `walletchat${++n}${Date.now()}`; vi.useFakeTimers({ shouldAdvanceTime: true, advanceTimeDelta: 400 }); });
  /** Everything that leaves the message: what the browser gets, the session, its file, the log, the backtest service. */
  const clean = async (...out: string[]) => {
    const files = readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => readFileSync(join(f.parentPath, f.name), "utf8")), session = await loadSession(ID);
    expect(files.length).toBeGreaterThan(0);
    for (const x of [...out, ...files, ...logged, JSON.stringify(session.messages), JSON.stringify(session.labState ?? {}), labContext(session.labState ?? emptyLab()), ...calls.filter((c) => !c.url.includes("phoenix")).map((c) => c.url + c.body)]) for (const a of [A, B]) expect(x).not.toContain(a);
  };

  it("answers a pasted address with a card and a sentence, and without the model", async () => {
    net(pages(5));
    const { status, text } = await post(turn, { text: A });
    expect(status).toBe(200); expect(text).toContain('"blockType":"lab_wallet"'); expect(text).toContain("trades against the last 24 hours"); expect(text).toContain("All 5 closed trades of this wallet");
    expect((await loadSession(ID)).messages.map((m) => m.role)).toEqual(["user", "assistant"]);
    expect(calls.map((c) => new URL(c.url).host)).toEqual(["perp-api.phoenix.trade", "perp-api.phoenix.trade", "lab.test"]);
    await clean(text);
  });
  it("Vietnamese stays Vietnamese, also when the address comes alone", async () => {
    net(pages(5));
    expect((await post(turn, { text: `xem ví này ${A}` })).text).toContain("Cả 5 lệnh đã đóng của ví này");
    expect((await post(turn, { text: B })).text).not.toContain("closed trades of this wallet,");
    expect((await post(turn, { text: `đánh theo ví ${A}` })).text).toContain("không chạy theo lệnh mới");
  });
  it("Retry and Edit read again, and neither keeps the address", async () => {
    net(pages(5));
    await post(turn, { text: `read ${A}` });
    const again = await post(retry, {}); expect(again.text).toContain('"blockType":"lab_wallet"');
    const other = await post(edit, { userOrdinal: 0, originalText: `read ${A}`, text: `read ${B}` }); expect(other.status).toBe(200); expect(other.text).toContain('"blockType":"lab_wallet"');
    expect(calls.filter((c) => c.url.includes(`${B}/positions`))).not.toHaveLength(0);
    expect((await loadSession(ID)).messages).toHaveLength(2);
    await clean(again.text, other.text);
  });
  it("after a restart Retry asks for the address, because nobody kept it", async () => {
    net(pages(5));
    await post(turn, { text: A }); const session = await loadSession(ID); session.messages = structuredClone(session.messages);
    const before = calls.length, { text } = await post(retry, {});
    expect(text).toContain("Paste it again"); expect(calls).toHaveLength(before);
  });
  it("Retry reads the wallet of the message it repeats, not one pasted later", async () => {
    net(pages(5)); const read = () => calls.filter((c) => c.url.includes("status=closed")).map((c) => (c.url.includes(A) ? "A" : "B"));
    await post(turn, { text: `read ${A}` }); forgetWallets(); calls = [];
    expect((await post(turn, { text: `read ${B}`.padEnd(2_100, "!") })).status).toBe(400); await post(retry, {}); expect(read()).toEqual(["A"]); forgetWallets(); calls = [];
    // Stopped before B was read: Retry is about B and does not put A's report under B's message.
    const stop = new AbortController(), session = await loadSession(ID), { text, wallet } = takeWallet({ labCards: true }, `read ${B}`); net((url) => { stop.abort(); return pages(5)(url); });
    await userTurn(session, text, {} as never, plane, () => undefined, undefined, stop.signal, wallet); expect(session.messages.at(-1)).toEqual({ role: "assistant", content: "Stopped before the wallet was read. The figures above are of another wallet." });
    net(pages(5)); forgetWallets(); calls = []; expect((await post(retry, {})).text).toContain('"blockType":"lab_wallet"'); expect(read()).toEqual(["B"]);
    await clean();
  });
  it("figures of a wallet that was not read are not made up, and those of the one before may be told", async () => {
    net(pages(5)); await post(turn, { text: `read ${A}` }); net(() => new Response("", { status: 500 })); await post(turn, { text: `now read ${B}` });
    const ask = async (text: string, reply: string) => { const session = await loadSession(ID), said: string[] = []; session.labCards = true; await userTurn(session, text, { chat: async () => ({ content: reply, toolCalls: [] }) } as never, plane, (e) => { if (e.type === "text_delta") said.push(e.text); }); return said.join(""); };
    expect(await ask("so how bad is it?", "This wallet lost 71 % of its trades.")).toBe(noFigures("en")); const told = "The first wallet closed 5 trades. There are no figures of the second one."; expect(await ask("how did the first wallet do?", told)).toBe(told);
  });
  it("two messages at once do not share an address", () => {
    const session = { labCards: true }, first = takeWallet(session, `read ${A}`), second = takeWallet(session, "hello"); expect([first.wallet?.ask?.address, second.wallet]).toEqual([A, null]);
  });
  it("an address in link code or glued to a word leaks nothing either", async () => {
    net(pages(5));
    const linked = await post(turn, { text: `habits of https%3A%2F%2Fsolscan.io%2Faccount%2F${A}` }); expect(linked.text).toContain('"blockType":"lab_wallet"');
    const stuck = await post(turn, { text: `read wallet${B}` }); expect(stuck.text).toContain("runs into other letters");
    // Retry says the same: pasting it the same way again would not help.
    const again = await post(retry, {}); expect(again.text).toContain("runs into other letters"); expect(again.text).not.toContain("Paste it again"); await clean(linked.text, stuck.text, again.text);
    // Cut by a line break, next to a word that could be a piece of it.
    const cut = await post(turn, { text: `summarize ${B.slice(0, 22)}\n${B.slice(22)}` }); expect(cut.text).toContain('"blockType":"lab_wallet"'); await clean(cut.text); expect(JSON.stringify((await loadSession(ID)).messages)).not.toContain(B.slice(22));
  });
  it("a wallet that could not be read does not pass for the one before", async () => {
    net(pages(5)); await post(turn, { text: `read ${A}` }); const known = async () => labContext((await loadSession(ID)).labState ?? emptyLab()); expect(await known()).toContain("walletReport");
    net(() => new Response("", { status: 500 })); const failed = (await post(turn, { text: `now read ${B}` })).text; expect(failed).toContain("Phoenix did not answer"); expect(failed).toContain("The figures above are of another wallet."); expect(await known()).not.toContain("walletReport");
    expect((await post(retry, {})).text).toContain("another wallet"); net(pages(5)); forgetWallets(); await post(turn, { text: `read ${A}` }); net(() => new Response("", { status: 500 })); forgetWallets(); const same = (await post(turn, { text: `đọc lại ví ${A}` })).text; expect(same).toContain("lần đọc này không có số liệu nào"); expect(same).not.toContain("ví khác"); expect(await known(), "the figures of A are still those of A").toContain("walletReport");
    net(pages(5)); forgetWallets(); await post(turn, { text: `read ${A}` }); expect(await known()).toContain("walletReport"); await post(turn, { text: `read wallet${B}` }); expect(await known()).not.toContain("walletReport");
  });
  it("a message typed in between, a transfer and a failed read leak nothing", async () => {
    net(() => new Response("", { status: 500 }));
    const failed = await post(turn, { text: `habits of ${A}` }); expect(failed.text).toContain("Phoenix did not answer");
    const queued = await post(interject, { text: `and ${B}` }); expect(queued.status).toBe(200);
    const order = await post(turn, { text: `send 1 SOL to ${B}` }); expect(order.text).not.toContain("lab_wallet");
    await clean(failed.text, queued.text, order.text);
  });
  it("several addresses: the first, and it says so", async () => {
    net(pages(5));
    const { text } = await post(turn, { text: `${A} ${B}` });
    expect(text).toContain("this is the first"); expect(calls.some((c) => c.url.includes(B))).toBe(false);
    net(() => new Response("", { status: 500 })); expect((await post(turn, { text: B })).text).toContain("of another wallet");
  });
  it("without Sigma Lab nothing changes", async () => {
    vi.stubEnv("LAB_ENABLED", "0"); net(pages(5));
    const { text } = await post(turn, { text: A }); expect(text).not.toContain("lab_wallet"); expect(calls.filter((c) => c.url.includes("phoenix.trade/v1/users"))).toHaveLength(0);
  });
});

describe("what Sigma knows afterwards", () => {
  const report: WalletReport = { figures: { trades: 132, markets: 4, most: [{ symbol: "SOL", trades: 90 }, { symbol: "BTC", trades: 30 }], from: Date.UTC(2026, 10, 1), to: Date.UTC(2026, 11, 24), netUsd: -437.214, beforeFeesUsd: -327.1, feesUsd: 110.114, fundingUsd: -3.2, wonPct: 37.9, bestUsd: 211, withoutBestUsd: -648.2, liquidated: 43, heldWonMs: 14 * HOUR, heldLostMs: 6.3 * HOUR, partial: 0 }, older: false, openNow: 1, habits: HABITS, readAt: NOW };
  it("the figures, and which habits stand out", () => {
    const text = labContext({ ...emptyLab(), wallet: report }), facts = (JSON.parse(text.slice(text.indexOf("{"))) as { walletReport: Record<string, unknown> }).walletReport;
    expect(text).toMatch(/^No strategy card yet\. /);
    expect(facts).toMatchObject({ closedTrades: 132, from: "2026-11-01", afterFeesUsd: -437.21, winPct: 38, notWonPct: 62, tradesWon: 50, medianHeldLosers: "6 h 18 min", couldBeChance: ["trading with or against the last hour"], tooFewTradesToTell: ["coming back soon after a loss"] });
    expect(facts.habitsBeyondChance).toEqual(["Trades against the last 24 hours. 95 % of 40 trades went against the price move of the last 24 hours. The same trades at shuffled times: about 55 %.", "Holds losing trades longer. Median time held: 5 h 24 min for losers, 40 min for winners."]);
  });
  it("a figure Sigma gives must be in the report", () => {
    const known = [labContext({ ...emptyLab(), wallet: report })];
    for (const s of ["It lost $437.21 after fees over 132 closed trades and won 38 % of them.", "Ví này lỗ 437,21 USD sau phí, thắng 38 % trong 132 lệnh.", "Fees took $110.11, and 62 % of its trades lost.", "95 % of its 40 entries went against the last 24 hours, against about 55 % by chance.", "It won 50 trades and lost 82 trades.", "95 % trong 40 lệnh vào ngược chiều giá 24 giờ trước đó.", "Without the best trade it would be -$648.20.", "That is -$3.31 per trade on average, mostly SOL with 90 trades."]) expect(strayFigures(s, known), s).toEqual([]);
    for (const [s, wrong] of [["It lost $437.21, about $4.10 per trade.", "$4.10"], ["It wins 45 % of the time.", "45 %"], ["It made 140 trades.", "140 trades"]] as const) expect(strayFigures(s, known), s).toEqual([wrong]);
  });
  it("an invented one is sent back once, then code answers; other talk is left alone", async () => {
    net(() => new Response("", { status: 500 }));
    const id = `walletfig${Date.now()}`, ask = async (text: string, replies: string[]) => {
      const session = await loadSession(id); let i = 0; const events: string[] = [];
      session.labCards = true; session.labState = { ...emptyLab(), wallet: report }; session.messages = [{ role: "user", content: `read ${WALLET_PLACE}` }, { role: "assistant", content: walletSentence(report, "en") }];
      await userTurn(session, text, { chat: async () => ({ content: replies[Math.min(i++, replies.length - 1)]!, toolCalls: [] }) }, plane, (e) => { if (e.type === "text_delta") events.push(e.text); });
      return { said: events.join(""), asked: i };
    };
    expect(await ask("so how bad is it?", ["This wallet lost 71 % of its trades.", "This wallet lost 62 % of its trades."])).toEqual({ said: "This wallet lost 62 % of its trades.", asked: 2 });
    expect((await ask("so how bad is it?", ["This wallet lost 71 % of its trades."])).said).toBe(walletSentence(report, "en"));
    expect(await ask("what stop is usual on SOL?", ["Many people use 2 % to 5 %."])).toEqual({ said: "Many people use 2 % to 5 %.", asked: 1 });
  });
  it("comes back with a stored chat, and a broken one is dropped", () => {
    expect(restoreLab(JSON.parse(JSON.stringify({ cards: [], count: 0, wallet: report }))).wallet).toEqual(report);
    for (const wallet of [{}, { ...report, figures: {} }, { ...report, habits: {} }, "x"]) expect(restoreLab({ cards: [], count: 0, wallet }).wallet).toBeUndefined();
  });
  it("in words: no verdict, no promise", () => {
    const en = walletSentence(report, "en"), vn = walletSentence(report, "vi");
    expect(en).toBe("All 132 closed trades of this wallet, 1 Nov 2026 to 24 Dec 2026: -$437.21 after fees, 38 % of them won. 1 open position is not counted. Habits that stand out from chance: trades against the last 24 hours (95 % of entries, about 55 % at shuffled times); holds losing trades longer (median 5 h 24 min, winners 40 min).");
    expect(vn).toContain("Thói quen rõ hơn mức may rủi: hay vào lệnh ngược chiều giá của 24 giờ trước đó (95 % số lệnh, vào lúc ngẫu nhiên thì khoảng 55 %)");
    const none = { ...report, habits: { ...HABITS, checks: HABITS.checks.map((c) => ({ ...c, stated: false })) } };
    expect(walletSentence(none, "en")).toContain("None of the habits checked stands out from chance."); expect(walletSentence({ ...none, habits: { ...none.habits, checks: none.habits.checks.map((c) => ({ ...c, enough: false })) } }, "vi")).toContain("quá ít lệnh");
    for (const x of [en, vn]) expect(x).not.toMatch(/\b(?:good|bad|skilled|profitable trader)\b|\u2014/i);
  });
  it("times read the way people say them", () => { expect([20_000, 35 * 60_000, HOUR, 5.333 * HOUR, 24 * HOUR, 77.6 * HOUR].map((x) => held(x))).toEqual(["under 1 min", "35 min", "1 h", "5 h 20 min", "1 d", "3 d 6 h"]); expect(held(26 * HOUR, "vi")).toBe("1 ngày 2 giờ"); });
});
