// Saving and simulating from the web (docs/specs/strategy-builder.md section 8): who may, what the lab is told, what the
// card and the pages say, and what Sigma answers about a run.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SavedStrategies, SavedStrategy, SimSummary, SimView } from "@4lpha/strategy-engine";
import { GET as list, POST as save } from "@/app/api/lab/strategies/route";
import { DELETE as remove, POST as open } from "@/app/api/lab/strategies/[id]/route";
import { POST as hide } from "@/app/api/lab/strategies/[id]/private/route";
import { POST as edit } from "@/app/api/lab/strategies/[id]/rules/route";
import { POST as start } from "@/app/api/lab/runs/route";
import { GET as readRun } from "@/app/api/lab/runs/[id]/route";
import { GET as status, POST as labTap } from "@/app/api/lab/route";
import { POST as turn } from "@/app/api/copilot/turn/route";
import { SimList } from "@/components/strategy/SimList";
import { StrategyTable } from "@/components/strategy/Simulations";
import { StrategyView } from "@/components/strategy/StrategyPage";
import { noteOf, statusOf } from "@/components/strategy/simText";
import { loadSession, userTurn } from "@/lib/copilot/engine";
import { plane } from "@/lib/plane";
import { resetLimitsForTest } from "@/lib/copilot/http";
import { FileSessionStore, type SessionStore } from "@/lib/copilot/session-store";
import { draftFrom } from "@/lib/lab/check";
import { checked } from "@/lib/lab/draft";
import { resetSimulatingForTest } from "@/lib/lab/client";
import { strayFigures } from "@/lib/lab/figures";
import { HOURLY_STARTS } from "@/lib/lab/keep";
import { aboutSims, asksWhyNot } from "@/lib/lab/simAsk";
import { overview, runMeant, simLine, whyNot } from "@/lib/lab/simSay";
import { cardData, cardOf, emptyLab, put, restoreLab, type LabCardData } from "@/lib/lab/state";
import { labInstruction, SIM_TOOL } from "@/lib/lab/tools";

const ORIGIN = "http://localhost", ME = "A".repeat(43), YOU = "B".repeat(43), S1 = "s_00000000-0000-0000-0000-000000000001", R1 = "r_00000000-0000-0000-0000-000000000001";
const T = Date.UTC(2026, 11, 25, 14, 15);
const summary = (more: Partial<SimSummary> = {}): SimSummary => ({
  id: R1, strategy: S1, version: 1, changing: false, editedAt: null, name: "Trend Rider", timeframe: "4h", symbols: ["BTC", "SOL"], status: "running", startedAt: T - 86_400_000, endedAt: null, endedBy: null, equity: 1012.3, returnPct: 1.23, maxDrawdownPct: 0.8,
  trades: 3, winPct: 66.7, open: 1, openPct: 0.4, liquidations: 0, note: null, checkedAt: T, fired: false, nextAt: T + 14_400_000, ...more,
});
const view = (more: Partial<SimView> = {}): SimView => ({
  ...summary(), rules: [{ path: "universe", text: "BTC, SOL" }, { path: "entry.0.0", text: "RSI 14 is below 30" }, { path: "exit.stop", text: "3 % of price" }], startEquity: 1000, costUsd: 2.1, fundingUsd: -0.05, fundingMissedHours: 0,
  positions: [{ symbol: "BTC", side: "long", openedAt: T - 3_600_000, entry: 50_000, mark: 50_500, margin: 300, valueUsd: 300, gain: 2.9, gainPct: 0.97, stop: 48_500, stopKind: "stop", target: null, older: false }],
  line: [[T - 86_400_000, 1000], [T, 1012.3]], rows: [{ symbol: "SOL", side: "short", openedAt: T - 7_200_000, closedAt: T - 3_600_000, entry: 60, exit: 61, pnl: -5, pnlPct: -1.7, reason: "stop", history: true }],
  skipped: { total: 7, rows: [{ symbol: "BTC", side: "long", reason: "slots", from: T - 3_600_000, to: T, bars: 5 }, { symbol: "SOL", side: "long", reason: "late", from: T - 9_000_000, to: T - 9_000_000, bars: 1 }] },
  events: [{ at: T - 5_000_000, kind: "gap", from: T - 9_000_000 }], ...more,
});
const one = (run: SimSummary | null = summary(), more: Partial<SavedStrategy> = {}): SavedStrategy => ({ id: S1, name: run?.name ?? "Trend Rider", createdAt: T, updatedAt: T, versions: [{ version: 1, name: "Trend Rider", createdAt: T, text: "Buys BTC.", changes: null }], run, private: false, place: "public", entry: null, from: null, ...more });
const saved = (runs: (SimSummary | null)[] = [summary()]): SavedStrategies => ({ strategies: runs.map((r, i) => one(r, { id: i ? `s_${i}` : S1 })), running: runs.filter((r) => r?.status === "running").length, most: 5, community: { on: false } });

type Call = { path: string; method: string; owner: string | null; token: string | null; body: Record<string, unknown> };
let calls: Call[] = [], logged: string[] = [], dir = "", simulating = true, answers: Record<string, () => Response> = {};
beforeEach(() => {
  calls = []; logged = []; simulating = true; answers = {}; dir = mkdtempSync(join(tmpdir(), "lab-sim-"));
  vi.stubEnv("LAB_ENABLED", "1"); vi.stubEnv("LAB_URL", "http://lab.test"); vi.stubEnv("LAB_TOKEN", "t".repeat(32)); vi.stubEnv("PLANE_URL", "http://plane.test"); vi.stubEnv("LLM_PROVIDER", "mock");
  (globalThis as { __copilotSessionStore?: SessionStore }).__copilotSessionStore = new FileSessionStore(dir);
  resetLimitsForTest(); resetSimulatingForTest();
  for (const k of ["log", "warn", "error"] as const) vi.spyOn(console, k).mockImplementation((...x) => { logged.push(x.join(" ")); });
  vi.stubGlobal("fetch", async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : String(input)), headers = new Headers(init?.headers);
    if (url.host === "plane.test") {
      const who = /__Host-4lpha-session=(\w+)/.exec(headers.get("cookie") ?? "")?.[1];
      return who === "me" || who === "you" ? Response.json({ data: { owner: who === "me" ? ME : YOU } }) : Response.json({ error: { code: "unauthorized" } }, { status: url.pathname === "/v1/auth/session" ? 401 : 404 });
    }
    if (url.host === "down.test") return new Response("", { status: 503 });
    if (url.host !== "lab.test") throw new Error(`unexpected request to ${url.host}`);
    const path = `${init?.method ?? "GET"} ${url.pathname.replace("/v1/lab/", "")}`;
    if (path === "GET status") return Response.json({ data: { recording: true, simulating, markets: [] } });
    calls.push({ path, method: init?.method ?? "GET", owner: headers.get("x-lab-owner"), token: headers.get("authorization"), body: typeof init?.body === "string" ? JSON.parse(init.body) : {} });
    const made = answers[path]?.();
    if (made) return made;
    if (path === "GET strategies") return Response.json({ data: saved() });
    if (path === `POST strategies/${S1}/private`) return Response.json({ data: { private: calls.at(-1)!.body.private } });
    if (path === "POST strategies") return Response.json({ data: { strategy: S1, version: calls.at(-1)!.body.version } });
    if (path === "POST runs") return Response.json({ data: summary() });
    if (path === `GET runs/${R1}`) return Response.json({ data: view() });
    if (path === `DELETE strategies/${S1}`) return Response.json({ data: { removed: true } });
    return Response.json({ data: null, error: { code: "not_found" } }, { status: 404 });
  });
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); delete (globalThis as { __copilotSessionStore?: SessionStore }).__copilotSessionStore; rmSync(dir, { recursive: true, force: true }); });

const COOKIE = { me: "__Host-4lpha-session=me", you: "__Host-4lpha-session=you", demo: `__Host-4lpha-demo=${"0".repeat(32)}; __Host-4lpha-session=me`, none: "" } as const;
const req = (path: string, body: unknown, who: keyof typeof COOKIE = "me", more: Record<string, string> = {}, method = body === undefined ? "GET" : "POST") =>
  new Request(ORIGIN + path, { method, headers: { origin: ORIGIN, cookie: COOKIE[who], ...(body === undefined ? {} : { "content-type": "application/json" }), ...more }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
const at = (id: string) => ({ params: Promise.resolve({ id }) });
type Body = { data?: { card?: ReturnType<typeof cardData>; problem?: string; said?: string } & Record<string, unknown>; error?: { code: string; message: string } };
const json = async (r: Response) => ({ status: r.status, ...((await r.json()) as Body) });
let n = 0;
/** A chat with a card that can run. */
async function chat(text = "Buy BTC when RSI is below 30 on 4h, stop 3%, take profit 6%") {
  const id = `simchat${++n}x`, session = await loadSession(id);
  session.messages.push({ role: "user", content: text }); session.labState = emptyLab();
  const card = put(session.labState, draftFrom({ conditions: [{ block: "rsi_level", params: { low: 30 }, words: "RSI is below 30" }] }, text, "c1"));
  return { id, session, card, body: { sessionId: id, card: "c1", version: card.draft.version } };
}

describe("who may keep a strategy", () => {
  it("asks for a sign-in, and sends a demo session out of Demo Mode, before the lab hears of it", async () => {
    const { body } = await chat();
    const every: [string, (who: keyof typeof COOKIE) => Promise<Response>][] = [
      ["list", (w) => list(req("/api/lab/strategies", undefined, w))], ["save", (w) => save(req("/api/lab/strategies", body, w))], ["start", (w) => start(req("/api/lab/runs", body, w))], ["open", (w) => open(req(`/api/lab/strategies/${S1}`, { sessionId: body.sessionId, version: 1 }, w), at(S1))],
      ["delete", (w) => remove(req(`/api/lab/strategies/${S1}`, undefined, w, {}, "DELETE"), at(S1))], ["read", (w) => readRun(req(`/api/lab/runs/${R1}`, undefined, w), at(R1))],
      ["switch", (w) => hide(req("/x", { private: true }, w), at(S1))], ["edit", (w) => edit(req("/x", { version: 1, picks: [] }, w), at(S1))],
    ];
    for (const [name, call] of every) {
      const none = await json(await call("none")), demo = await json(await call("demo"));
      expect([name, none.status, none.error?.code, demo.status, demo.error?.code]).toEqual([name, 401, "sign_in", 409, "demo"]);
    }
    expect(calls).toEqual([]);
  });
  it("takes a change only from this app", async () => {
    const { body } = await chat();
    for (const more of [{ origin: "https://evil.example" }, { "sec-fetch-site": "cross-site" }, { "content-type": "text/plain" }] as Record<string, string>[]) expect((await start(req("/api/lab/runs", body, "me", more))).status).toBe(403);
    expect((await remove(req(`/api/lab/strategies/${S1}`, undefined, "me", { origin: "https://evil.example" }, "DELETE"), at(S1))).status).toBe(403);
    expect(calls).toEqual([]);
  });
  it("names the wallet of the session, never one from the request, and says who asks with a token", async () => {
    const { body } = await chat();
    await save(req("/api/lab/strategies", { ...body, owner: YOU }, "me", { "x-lab-owner": YOU })); await list(req("/api/lab/strategies", undefined, "you", { "x-lab-owner": ME }));
    expect(calls.map((c) => [c.path, c.owner])).toEqual([["POST strategies", ME], ["GET strategies", YOU]]);
    expect(calls[0]!.token).toBe(`Bearer ${"t".repeat(32)}`); expect(JSON.stringify(calls.map((c) => c.body))).not.toContain(YOU);
    expect(logged.join()).not.toMatch(/[AB]{43}/);
  });
  it("is off where the service keeps no simulations", async () => {
    simulating = false; const { body } = await chat();
    expect((await json(await start(req("/api/lab/runs", body)))).error?.code).toBe("off"); expect((await json(await status())).data).toEqual({ enabled: true, simulations: false, community: false });
    resetSimulatingForTest(); simulating = true; expect((await json(await status())).data).toEqual({ enabled: true, simulations: true, community: false });
  });
});

describe("keeping the card of a chat", () => {
  it("saves the rules of the server, as a version of one strategy", async () => {
    const { session, body, card } = await chat(), first = await json(await save(req("/api/lab/strategies", { ...body, spec: { name: "mine" } })));
    expect(first.data!.card!.saved).toEqual({ version: 1, by: "AAAAAA", strategy: S1, run: null }); expect(calls[0]!.body.private).toBeNull();
    expect(calls[0]!.body).toMatchObject({ ref: `chat:${session.id}:${session.labState!.id}:c1`, strategy: null, version: 1, spec: { schema: 1, timeframe: "4h" }, card: { id: "c1", version: 1 } });
    card.draft = { ...card.draft, version: 2 };
    await save(req("/api/lab/strategies", { ...body, version: 2 }));
    expect(calls[1]!.body).toMatchObject({ strategy: S1, version: 2 });
  });
  it("shows the number the lab gave it", async () => {
    answers["POST strategies"] = () => Response.json({ data: { strategy: S1, version: 9 } });
    const { body, card } = await chat(), got = await json(await save(req("/api/lab/strategies", body)));
    expect([got.data!.card!.version, got.data!.card!.saved!.version, card.draft.version]).toEqual([9, 9, 9]);
  });
  it("starts the version on the card and remembers the run through a change and a restart", async () => {
    const { body, card, session } = await chat(), got = await json(await start(req("/api/lab/runs", body)));
    expect(calls.map((c) => c.path)).toEqual(["POST strategies", "POST runs"]); expect(calls[1]!.body).toEqual({ strategy: S1 });
    expect(got.data!.card!.saved).toEqual({ version: 1, by: "AAAAAA", strategy: S1, run: { id: R1 } });
    const next = put(session.labState!, { ...card.draft, version: 2 }); expect(cardData(next).saved).toMatchObject({ version: 1, run: { id: R1 } });
    expect(restoreLab(JSON.parse(JSON.stringify(session.labState))).cards[0]!.saved).toEqual({ owner: ME, strategy: S1, version: 1, latest: 1, run: { id: R1 } });
    expect(restoreLab({ cards: [{ ...next, saved: { owner: 1 } }], count: 1 }).cards[0]!.saved).toBeUndefined();
  });
  it("starts it public unless the switch says private, and only then says anything about it", async () => {
    for (const [sent, kept] of [[true, true], [false, false], ["yes", null], [undefined, null]] as const) { calls = []; await start(req("/api/lab/runs", { ...(await chat()).body, ...(sent === undefined ? {} : { private: sent }) })); expect(calls[0]!.body.private).toBe(kept); }
    const set = (body: unknown, id = S1) => hide(req("/x", body), at(id)).then(json); calls = []; expect((await set({ private: true })).data).toEqual({ private: true }); expect(calls[0]).toMatchObject({ path: `POST strategies/${S1}/private`, owner: ME, body: { private: true } });
    expect((await set({ private: "yes" })).status).toBe(400); expect((await set({ private: true }, R1)).status).toBe(404);
  });
  it("keeps the save when no place is free, and says so on the card", async () => {
    answers["POST runs"] = () => Response.json({ data: null, error: { code: "too_many_runs" } }, { status: 409 });
    const got = await json(await start(req("/api/lab/runs", (await chat()).body)));
    expect([got.status, got.data!.card!.saved, got.data!.problem]).toEqual([200, { version: 1, by: "AAAAAA", strategy: S1, run: null }, "Ten simulations are running already. Delete one to start another."]);
  });
  it("does not carry one wallet's strategy over to another", async () => {
    const { body } = await chat(); await save(req("/api/lab/strategies", body)); await save(req("/api/lab/strategies", body, "you"));
    expect(calls.map((c) => [c.owner, c.body.strategy])).toEqual([[ME, null], [YOU, null]]);
  });
  it("refuses an old picture of the card, an open question and a card of no chat", async () => {
    const { body, session } = await chat();
    expect((await json(await start(req("/api/lab/runs", { ...body, version: 7 })))).error?.code).toBe("busy");
    put(session.labState!, draftFrom({ conditions: [{ block: "rsi_level", params: { low: 30 }, words: "RSI is below 30" }], unsupported: ["the news is good"] }, "Buy BTC when RSI is below 30 and the news is good", "c2"));
    expect((await json(await start(req("/api/lab/runs", { ...body, card: "c2", version: 1 })))).error?.code).toBe("locked");
    expect((await json(await start(req("/api/lab/runs", { ...body, sessionId: "nochatatall" })))).status).toBe(404); expect(calls).toEqual([]);
  });
  it("limits how many a wallet starts in an hour, and does not count a refusal", async () => {
    answers["POST runs"] = () => Response.json({ data: null, error: { code: "full" } }, { status: 503 });
    const again = () => start(req("/api/lab/runs", { strategy: S1 }));
    for (let i = 0; i < HOURLY_STARTS.wallet + 2; i++) expect((await json(await again())).error?.code).toBe("full");
    delete answers["POST runs"]; resetLimitsForTest();
    for (let i = 0; i < HOURLY_STARTS.wallet; i++) expect((await again()).status).toBe(200);
    expect((await json(await again())).error?.message).toContain("10 simulations started in an hour");
  });
});

describe("back to an older version", () => {
  const tapOn = (id: string) => (version: number, more: object) => labTap(req("/api/lab", { sessionId: id, card: "c1", version, ...more })).then(json);
  it("takes its rules as the next version, and never uses a number twice", async () => {
    const { session } = await chat(), tap = tapOn(session.id);
    await tap(1, { action: "leverage", leverage: 3 }); const third = (await tap(2, { action: "timeframe", timeframe: "1h" })).data!.card!;
    expect(third).toMatchObject({ version: 3, past: [{ version: 2, changes: [{ label: "Stop loss", follows: true }, { label: "Take profit", follows: true }, { label: "Size" }] }, { version: 1, changes: [] }] });
    const back = (await tap(3, { action: "back", to: 1 })).data!.card!;
    expect(back).toMatchObject({ id: "c1", version: 4, name: third.name, past: [{ version: 3 }, { version: 2 }, { version: 1 }] });
    expect(back.rows.find((r) => r.path === "sizing")!.text).toContain("1x"); expect(back.rows.find((r) => r.path === "timeframe")!.text).toBe("4h"); expect(back.changes.map((c) => c.label)).toEqual(expect.arrayContaining(["Candles", "Size"]));
    expect((await tap(4, { action: "back", to: 9 })).data!.card).toMatchObject({ version: 4, error: expect.stringContaining("not on this card") });
    for (const to of [undefined, "1", 1.5, null]) expect((await tap(4, { action: "back", to })).status).toBe(400);
  });
  it("says when the picture was an old one, and does nothing", async () => {
    const { session } = await chat(), tap = tapOn(session.id); await tap(1, { action: "leverage", leverage: 3 });
    expect((await tap(1, { action: "leverage", leverage: 5 })).data).toMatchObject({ stale: true, card: { version: 2 } });
  });
  it("keeps ten, and a kept one that cannot be read is one less, not the end of the card", async () => {
    const { session, card } = await chat(), tap = tapOn(session.id); for (let v = 1; v < 14; v++) await tap(v, { action: "leverage", leverage: v % 2 ? 2 : 1 });
    expect(card.past!.map((p) => p.draft.version)).toEqual([4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
    const stored = JSON.parse(JSON.stringify(session.labState)); stored.cards[0].past[0] = { draft: { id: 1 } }; stored.cards[0].past[1].figures = "x"; stored.cards[0].compare = "x";
    // What an older app kept with a card is left behind.
    expect(restoreLab(stored).cards[0]!.past!.map((p) => p.draft.version)).toEqual([5, 6, 7, 8, 9, 10, 11, 12, 13]); expect(restoreLab(stored).cards[0]).not.toHaveProperty("compare"); stored.cards[0].past = "x"; expect(restoreLab(stored).cards[0]!.past).toEqual([]);
  });
  it("a saved one comes back as itself: one card for the strategy, with the others to go back to and their numbers taken", async () => {
    const { body, session, card } = await chat(), tap = tapOn(session.id), first = JSON.parse(JSON.stringify(card.draft)); session.labState!.count = 1; await save(req("/api/lab/strategies", body));
    await tap(1, { action: "leverage", leverage: 3 }); await tap(2, { action: "timeframe", timeframe: "1h" });
    answers[`GET strategies/${S1}`] = () => Response.json({ data: { id: S1, name: "RSI", versions: [{ version: 1, name: "RSI", spec: {}, card: first }] } });
    const got = (await json(await open(req(`/api/lab/strategies/${S1}`, { sessionId: session.id, version: 1 }), at(S1)))).data!.card!;
    expect(got).toMatchObject({ version: 1, saved: { version: 1, strategy: S1 }, past: [{ version: 3 }, { version: 2 }] }); expect(got.id).not.toBe("c1"); expect(session.labState!.cards.map((c) => c.draft.id)).toEqual([got.id]);
    expect((await json(await labTap(req("/api/lab", { sessionId: session.id, card: got.id, version: 1, action: "leverage", leverage: 5 })))).data!.card!.version).toBe(4);
    const next = put(session.labState!, { ...cardOf(session.labState!, got.id)!.draft, version: 5 }); expect(next.draft.version).toBe(5);
  });
  it("keeps its id when a card that was reopened goes back to rules from its first life", async () => {
    const { body, session, card } = await chat(), tap = tapOn(session.id), first = JSON.parse(JSON.stringify(card.draft)); session.labState!.count = 1; await save(req("/api/lab/strategies", body)); await tap(1, { action: "leverage", leverage: 3 });
    answers[`GET strategies/${S1}`] = () => Response.json({ data: { id: S1, name: "RSI", versions: [{ version: 1, name: "RSI", spec: {}, card: first }] } });
    await open(req(`/api/lab/strategies/${S1}`, { sessionId: session.id, version: 1 }), at(S1)); const back = (await json(await labTap(req("/api/lab", { sessionId: session.id, card: "c2", version: 1, action: "back", to: 2 })))).data!.card!;
    expect(back).toMatchObject({ id: "c2", version: 3 }); expect(session.labState!.cards.map((c) => c.draft.id)).toEqual(["c2"]);
  });
  it("moves rules of this chat behind a number that another chat has saved", async () => {
    const { body, session, card } = await chat(), tap = tapOn(session.id), first = JSON.parse(JSON.stringify(card.draft)), theirs = { ...first, timeframe: "1d", version: 2 }; session.labState!.count = 1;
    await save(req("/api/lab/strategies", body)); await tap(1, { action: "leverage", leverage: 5 }); await tap(2, { action: "timeframe", timeframe: "1h" });
    answers[`GET strategies/${S1}`] = () => Response.json({ data: { id: S1, name: "RSI", versions: [{ version: 2, name: "RSI", spec: {}, card: theirs }, { version: 1, name: "RSI", spec: {}, card: first }] } });
    const got = (await json(await open(req(`/api/lab/strategies/${S1}`, { sessionId: session.id, version: 2 }), at(S1)))).data!.card!;
    expect(got.rows.find((r) => r.path === "timeframe")!.text).toBe("1d"); expect(got.past!.map((p) => [p.version, p.saved ?? false, p.changes.map((c) => c.label).at(-1) ?? null])).toEqual([[4, false, "Size"], [3, false, "Candles"], [1, true, null]]);
  });
  it("also when the draft in hand has the number that is asked for", async () => {
    const { body, session, card } = await chat(), first = JSON.parse(JSON.stringify(card.draft)); session.labState!.count = 1; await save(req("/api/lab/strategies", body)); await tapOn(session.id)(1, { action: "leverage", leverage: 5 });
    answers[`GET strategies/${S1}`] = () => Response.json({ data: { id: S1, name: "RSI", versions: [{ version: 2, name: "RSI", spec: {}, card: { ...first, timeframe: "1d", version: 2 } }, { version: 1, name: "RSI", spec: {}, card: first }] } });
    const got = (await json(await open(req(`/api/lab/strategies/${S1}`, { sessionId: session.id, version: 2 }), at(S1)))).data!.card!; expect([got.rows.find((r) => r.path === "timeframe")!.text, got.past!.map((p) => p.version)]).toEqual(["1d", [3, 1]]);
  });
  it("says its message once, as often as the server wrote it down", async () => {
    const { card } = await chat(); answers[`GET strategies/${S1}`] = () => Response.json({ data: { id: S1, name: "RSI", versions: [{ version: 2, name: "RSI", spec: {}, card: { ...card.draft, version: 2 } }, { version: 1, name: "RSI", spec: {}, card: card.draft }] } });
    const said = async (version: number) => (await json(await open(req(`/api/lab/strategies/${S1}`, { sessionId: "freshchat8", version }), at(S1)))).data!.said; expect([await said(1), await said(2), await said(1)]).toEqual(["Open one of my strategies.", null, null]);
    expect((await loadSession("freshchat8")).messages.filter((m) => m.role === "user")).toHaveLength(1);
  });
  it("does nothing for a card of a list that is gone, though its id is there again", async () => {
    const { session, body } = await chat(), list = session.labState!.id, other = { ...body, list: "00000000" }; expect(cardData(cardOf(session.labState!, "c1")!).list).toBe(list);
    expect((await json(await labTap(req("/api/lab", { ...other, action: "leverage", leverage: 3 })))).error?.code).toBe("not_found"); expect((await json(await save(req("/api/lab/strategies", other)))).error?.code).toBe("not_found"); expect((await json(await start(req("/api/lab/runs", other)))).error?.code).toBe("not_found"); expect(calls).toEqual([]);
    expect((await json(await labTap(req("/api/lab", { ...body, list, action: "leverage", leverage: 3 })))).data!.card!.version).toBe(2); expect(restoreLab(JSON.parse(JSON.stringify(session.labState))).cards[0]!.list).toBe(list);
  });
  it("brings its simulation along, and none that has ended: those rules are for a new strategy", async () => {
    const { card } = await chat(); answers[`GET strategies/${S1}`] = () => Response.json({ data: { id: S1, name: "RSI", versions: [{ version: 1, name: "RSI", spec: {}, card: card.draft }] } });
    answers["GET strategies"] = () => Response.json({ data: saved([summary({ status: "ended", endedAt: T })]) });
    expect((await json(await open(req(`/api/lab/strategies/${S1}`, { sessionId: "freshchat7" }), at(S1)))).data!.card!.saved).toBeNull();
    answers["GET strategies"] = () => Response.json({ data: saved() }); expect((await json(await open(req(`/api/lab/strategies/${S1}`, { sessionId: "freshchat6" }), at(S1)))).data!.card!.saved!.run).toEqual({ id: R1 });
  });
  it("from its saved ones is a change that is not saved yet, and saving it is the next version", async () => {
    const { card } = await chat(), first = JSON.parse(JSON.stringify(card.draft)); answers[`GET strategies/${S1}`] = () => Response.json({ data: { id: S1, name: "RSI", versions: [{ version: 2, name: "RSI", spec: {}, card: { ...first, timeframe: "1d", version: 2 } }, { version: 1, name: "Old name", spec: {}, card: first }] } });
    const got = (await json(await open(req(`/api/lab/strategies/${S1}`, { sessionId: "freshchat5", back: 1 }), at(S1)))).data!.card!; expect(got).toMatchObject({ version: 3, name: "RSI", saved: { version: 2, strategy: S1, run: { id: R1 } }, changes: [{ label: "Candles", before: "1d", after: "4h" }], past: [{ version: 2, saved: true }] });
    calls = []; const done = await json(await save(req("/api/lab/strategies", { sessionId: "freshchat5", card: got.id, version: 3 }))); expect(calls[0]!.body).toMatchObject({ strategy: S1, version: 3, after: 2, card: { timeframe: "4h" } }); expect(done.data!.card!.saved!.version).toBe(3);
  });
});

describe("numbers of versions", () => {
  it("never go down, and a change of an old version takes one that is free", async () => {
    const { body, session } = await chat(), tap = (version: number, leverage: number, who: keyof typeof COOKIE = "me") => labTap(req("/api/lab", { sessionId: session.id, card: "c1", version, action: "leverage", leverage }, who));
    await start(req("/api/lab/runs", body)); expect((await json(await tap(1, 3))).data!.card!.version).toBe(2); expect((await json(await tap(2, 1))).data!.card!.version).toBe(3);
    const back = await json(await start(req("/api/lab/runs", { ...body, version: 3 }))); expect([back.status, back.data!.card!.version, calls.filter((c) => c.path === "POST strategies").map((c) => c.body.version)]).toEqual([200, 3, [1, 3]]);
    cardOf(session.labState!, "c1")!.saved!.latest = 8; expect((await json(await tap(3, 5))).data!.card!.version).toBe(9);
  });
  it("belongs to one list of cards: a chat that began again does not add to an old strategy", async () => {
    const { session, body } = await chat(); await save(req("/api/lab/strategies", body)); const again = await chat(); again.session.id = session.id;
    session.labState = emptyLab(); put(session.labState, again.card.draft); await save(req("/api/lab/strategies", body));
    expect(calls[0]!.body.ref).not.toBe(calls[1]!.body.ref); expect(calls[1]!.body.strategy).toBeNull();
  });
  it("a change made while it is being saved is the next version, and the run stays with the saved one", async () => {
    const { body, session, card } = await chat(); answers["POST runs"] = () => { put(session.labState!, { ...card.draft, version: 2, name: "Changed" }); return Response.json({ data: summary() }); };
    const got = await json(await start(req("/api/lab/runs", body))); expect(got.data!.card).toMatchObject({ version: 2, saved: { version: 1, run: { id: R1 } } });
  });
});

describe("another wallet", () => {
  it("does not see what the first one kept, on the card or by a page that shows it", async () => {
    const { body, session } = await chat(); await start(req("/api/lab/runs", body));
    // The card says whose it is, and the page of another wallet shows it as not kept (KeepLine, `foreign`); what that wallet saves is its own.
    expect((await json(await labTap(req("/api/lab", { ...body, action: "leverage", leverage: 2 }, "you")))).data!.card!.saved!.by).toBe("AAAAAA");
    calls = []; await save(req("/api/lab/strategies", { ...body, version: 2 }, "you")); expect(calls[0]).toMatchObject({ owner: YOU, body: { strategy: null } }); expect(cardOf(session.labState!, "c1")!.saved!.owner).toBe(YOU);
    calls = []; const other = await json(await list(req("/api/lab/strategies", undefined, "me", { "x-wallet": YOU }))); expect([other.status, other.error?.code, calls]).toEqual([401, "sign_in", []]);
    expect((await list(req("/api/lab/strategies", undefined, "me", { "x-wallet": ME }))).status).toBe(200);
  });
  it("is not asked to sign in when the plane does not answer", async () => {
    vi.stubEnv("PLANE_URL", "http://down.test"); const got = await json(await list(req("/api/lab/strategies", undefined))); expect([got.status, got.error?.code]).toEqual([503, "unavailable"]);
  });
  it("keeps a card on its strategy through a moment without the plane, and through a sign-out", async () => {
    const { card } = await chat(); answers[`GET strategies/${S1}`] = () => Response.json({ data: { id: S1, name: "RSI", versions: [{ version: 1, name: "RSI", spec: {}, card: card.draft }] } });
    const sessionId = "freshchat9", first = await json(await open(req(`/api/lab/strategies/${S1}`, { sessionId, version: 1 }), at(S1))), id = first.data!.card!.id;
    vi.stubEnv("PLANE_URL", "http://down.test"); await labTap(req("/api/lab", { sessionId, card: id, version: 1, action: "leverage", leverage: 2 })); vi.stubEnv("PLANE_URL", "http://plane.test");
    await labTap(req("/api/lab", { sessionId, card: id, version: 2, action: "leverage", leverage: 3 }, "none")); calls = [];
    await save(req("/api/lab/strategies", { sessionId, card: id, version: 3 })); expect(calls[0]!.body).toMatchObject({ strategy: S1, version: 3 });
  });
});

describe("a saved strategy back in a chat", () => {
  it("comes as the card it was, and its next save is the next version", async () => {
    const { card } = await chat();
    answers[`GET strategies/${S1}`] = () => Response.json({ data: { id: S1, name: "RSI", versions: [{ version: 4, name: "RSI", spec: {}, card: card.draft }] } });
    const got = await json(await open(req(`/api/lab/strategies/${S1}`, { sessionId: "freshchat1", version: 4 }), at(S1))), session = await loadSession("freshchat1");
    expect(got.data!.card).toMatchObject({ version: 4, saved: { version: 4, run: { id: R1 } } }); expect(session.messages.map((m) => m.role)).toEqual(["user", "assistant"]);
    await open(req(`/api/lab/strategies/${S1}`, { sessionId: "freshchat1", version: 4 }), at(S1)); expect([session.messages.length, session.labState!.cards.length]).toEqual([2, 1]);
    const c = session.labState!.cards[0]!; c.draft = { ...c.draft, version: 5 };
    await save(req("/api/lab/strategies", { sessionId: "freshchat1", card: c.draft.id, version: 5 })); expect(calls.at(-1)!.body).toMatchObject({ strategy: S1, version: 5 });
  });
  it("does not step into an answer that is being written", async () => {
    const session = await loadSession("freshchat3"); session.activeTurn = true as never;
    expect((await open(req(`/api/lab/strategies/${S1}`, { sessionId: "freshchat3", version: 1 }), at(S1))).status).toBe(409); expect(session.messages).toEqual([]);
  });
  it("refuses a card it cannot read, and an id that is none", async () => {
    answers[`GET strategies/${S1}`] = () => Response.json({ data: { id: S1, name: "x", versions: [{ version: 1, name: "x", spec: {}, card: { id: "c1", odd: true } }] } });
    expect((await json(await open(req(`/api/lab/strategies/${S1}`, { sessionId: "freshchat2", version: 1 }), at(S1)))).error?.code).toBe("locked");
    expect((await json(await open(req(`/api/lab/strategies/${S1}`, { sessionId: "freshchat2", back: 2 }), at(S1)))).error?.code).toBe("not_found"); expect((await open(req(`/api/lab/strategies/${S1}`, { sessionId: "freshchat2", back: "1" }), at(S1))).status).toBe(400);
    for (const id of ["x", "../runs", R1]) expect((await open(req("/api/lab/strategies/x", { sessionId: "freshchat2", version: 1 }), at(id))).status).toBe(404);
  });
});

describe("a card whose strategy went on without it", () => {
  it("does not save over a newer edit", async () => {
    const { body, session } = await chat(); await start(req("/api/lab/runs", body)); await labTap(req("/api/lab", { ...body, action: "leverage", leverage: 2 })); calls = [];
    answers["POST strategies"] = () => Response.json({ data: null, error: { code: "changed" } }, { status: 409 }); const got = await json(await save(req("/api/lab/strategies", { ...body, version: 2 })));
    expect(calls[0]!.body).toMatchObject({ strategy: S1, version: 2, after: 1 }); expect([got.status, got.error?.code, got.error?.message]).toEqual([409, "changed", expect.stringContaining("Open its latest rules")]); expect(cardOf(session.labState!, "c1")!.saved!.version).toBe(1);
  });
  it("begins a new strategy when the simulation has ended, under a name of its own for the lab", async () => {
    const { body, session } = await chat(), S2 = S1.replace(/1$/, "2"); await start(req("/api/lab/runs", body)); calls = [];
    answers["POST strategies"] = () => (calls.at(-1)!.body.strategy || !String(calls.at(-1)!.body.ref).endsWith(":1") ? Response.json({ data: null, error: { code: "ended" } }, { status: 409 }) : Response.json({ data: { strategy: S2, version: 1 } }));
    const got = await json(await start(req("/api/lab/runs", { ...body, private: true }))), ref = `chat:${session.id}:${session.labState!.id}:c1`; expect(calls.map((c) => [c.path, c.body.ref ?? null, c.body.strategy, c.body.private ?? null])).toEqual([["POST strategies", ref, S1, true], ["POST strategies", `${ref}:1`, null, true], ["POST runs", null, S2, null]]);
    expect(got.data!.card!.saved).toEqual({ version: 1, by: "AAAAAA", strategy: S2, run: { id: R1 } }); expect(restoreLab(JSON.parse(JSON.stringify(session.labState))).cards[0]!.lives).toBe(1);
  });
  it("comes back with the switch as it was, and as the copy that it is", async () => {
    const { card } = await chat(), spec = { ...checked(card.draft) } as { ok: true; spec: { name: string } }, from = { id: "e_1", name: "Theirs", by: "Rekt Randy", state: "live" as const }; answers[`GET strategies/${S1}`] = () => Response.json({ data: { id: S1, name: "RSI", versions: [{ version: 1, name: "RSI", spec: spec.spec, card: null }] } });
    answers["GET strategies"] = () => Response.json({ data: { ...saved(), strategies: [one(null, { private: true, place: "private", from })] } }); const sessionId = "freshchat4", got = (await json(await open(req(`/api/lab/strategies/${S1}`, { sessionId }), at(S1)))).data!.card!; expect(got.hide).toBe(true);
    calls = []; await start(req("/api/lab/runs", { sessionId, card: got.id, version: got.version, private: true })); expect(calls[0]!.body).toMatchObject({ private: true, from: { id: "e_1", name: "Theirs", version: 1, spec: { name: spec.spec.name } } });
    const session = await loadSession(sessionId); expect(restoreLab(JSON.parse(JSON.stringify(session.labState))).cards[0]!.copy).toMatchObject({ id: "e_1", name: "Theirs" });
  });
});

describe("an edit on the page of a strategy", () => {
  const rules = async (body: Record<string, unknown>, id = S1) => json(await edit(req("/x", { version: 4, picks: [], ...body }), at(id)));
  const stored = async () => { const { card } = await chat(); answers[`GET strategies/${S1}`] = () => Response.json({ data: { id: S1, name: "My own name", versions: [{ version: 4, name: "My own name", spec: {}, card: { ...card.draft, version: 4 } }, { version: 1, name: "x", spec: {}, card: card.draft }] } }); };
  const PICKS = [{ action: "leverage", leverage: 3 }, { action: "preset", preset: "quick-bounce" }, { action: "timeframe", timeframe: "1h" }];
  it("shows what the choices make of the rules, and changes nothing before it is saved", async () => {
    await stored(); const plain = await rules({}); expect(plain.data!.card).toMatchObject({ name: "My own name", version: 4, changes: [], locked: null }); expect(plain.data!.card!.presets.map((p) => p.active)).toEqual([false, false, false]);
    const got = (await rules({ picks: PICKS })).data!.card!; expect(got.presets.find((p) => p.active)!.line).toBe("Stop at 2 %, starts keeping gains at +1.67 %, out after 2 days"); expect(got.timeframes.find((t) => t.active)!.value).toBe("1h"); expect(got.changes.filter((c) => !c.follows).map((c) => c.label)).toEqual(expect.arrayContaining(["Candles", "Stop loss", "Take profit", "Size"])); expect(calls.some((c) => c.path === "POST strategies")).toBe(false);
  });
  it("is saved as the next version of the same strategy, under the same name", async () => {
    await stored(); expect((await rules({ picks: PICKS, save: true })).data!.card).toMatchObject({ version: 5 }); const last = calls.at(-1)!; expect(last).toMatchObject({ path: "POST strategies", owner: ME, body: { strategy: S1, version: 5, private: null, spec: { name: "My own name", timeframe: "1h", sizing: { leverage: 3 }, exit: { maxHoldHours: 48 } }, card: { name: "My own name", version: 5 } } });
    calls = []; await rules({ save: true }); expect(calls.map((c) => c.path)).toEqual([`GET strategies/${S1}`]);
  });
  it("is refused on rules that were changed meanwhile, and for anything but the three choices", async () => {
    await stored(); expect((await rules({ version: 3, picks: PICKS, save: true })).error?.code).toBe("busy"); calls = [];
    for (const picks of [[{ action: "remove", path: "exit.stop" }], [{ action: "back", to: 1 }], [{ action: "leverage", leverage: 50 }], ["x"], "x", [...PICKS, ...PICKS]]) expect((await rules({ picks })).status).toBe(400); expect((await rules({ save: "yes" })).status).toBe(400); expect((await rules({}, R1)).status).toBe(404); expect(calls).toEqual([]);
  });
});

describe("one run", () => {
  it("is read, and ends with its strategy", async () => {
    expect((await json(await readRun(req(`/api/lab/runs/${R1}`, undefined), at(R1)))).data).toMatchObject({ id: R1, trades: 3 });
    expect((await json(await remove(req(`/api/lab/strategies/${S1}`, undefined, "me", {}, "DELETE"), at(S1)))).data).toEqual({ removed: true });
    for (const id of ["x", S1, "../strategies"]) expect((await readRun(req("/api/lab/runs/x", undefined), at(id))).status).toBe(404);
  });
});

const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
describe("on screen", () => {
  const page = (run: SimView | null, more: Partial<Parameters<typeof StrategyView>[0]> = {}, its: Partial<SavedStrategy> = {}) => text(renderToStaticMarkup(<StrategyView strategy={one(run, its)} run={run} data={{ running: 1, most: 5, community: { on: true } }} wallet={ME} onChanged={() => {}} {...more} />));
  const entry = { id: "e_1", since: T - 86_400_000, returnPct: 1.23 };
  it("says what the account is worth, where that comes from, and what it follows", () => {
    const t = page(view({ equity: 1012.3 }), {}, { entry });
    for (const x of ["Trend Rider Running Virtual USDC Private Edit", "Account value $1,012.30", "Total PnL +$12.30 +1.23 %", "Unrealized +$2.90 +0.29 %", "Realized +$9.40 +0.94 %", "Max DD -0.8 %", "Win rate 67 % of 3 closed", "Open 1 Closed 3", "BTC Long", "+$2.90 (+0.97 %)", "Entry 50,000", "Overview Rules Running since", "Open when RSI 14 is below 30", "Margin used $300.00 of $1,012.30", "No real money"]) expect(t).toContain(x);
    expect(t).not.toMatch(/Last checked|Next check|BTC Long since|In at/); expect(t).not.toMatch(/Not taken|Nobody was looking|worked out from recorded prices/); expect(t).not.toMatch(/great|good result|expected|backtest|version|Edit history/i);
  });
  it("says who can see it, for each place of the switch", () => {
    const now = view(); expect(page(now, {}, { entry })).toMatch(/In 4lphaSim since [^.%]+\. See its page/); expect(page(now, {}, { entry: { ...entry, since: T - 3_600_000, returnPct: -2.5 } })).toMatch(/In 4lphaSim since [^%]+, -2\.5 % since then\. See its page/);
    expect(page(now, {}, { private: true, place: "private" })).toContain("Only you can see it."); expect(page(now, {}, { from: { id: "e_1", name: "Theirs", by: "Rekt Randy", state: "live" } })).toContain("Copied from Theirs by Rekt Randy."); expect(page(now, {}, { from: { id: "e_1", name: "Theirs", by: null, state: "gone" } })).toContain("Copied from a strategy that is gone."); expect(page(null)).toContain("Everyone can see and copy it in 4lphaSim. Your wallet is never shown.");
    const hidden = page(now, {}, { place: "hidden" }); expect(hidden).toContain("4lpha took it off 4lphaSim."); expect(hidden).not.toContain("Private"); const over = view({ status: "ended", endedBy: "drawdown_stop", endedAt: T }); expect(page(over, {}, { entry })).toContain("It has ended, so it is not in the list. One line with its result is on your public page."); expect(page(over)).toContain("It has ended, so it is not in the list. ");  expect(page(over)).not.toContain("in a moment");
    expect(page(now, { data: { running: 1, most: 5, community: { on: false } } })).not.toMatch(/Private|4lphaSim/);
  });
  it("shows the overview or the rules, and the button that edits them only with the rules", () => {
    const html = (first?: "overview" | "rules", run = view()) => renderToStaticMarkup(<StrategyView strategy={one(run)} run={run} data={{ running: 1, most: 5, community: { on: true } }} wallet={ME} onChanged={() => {}} first={first} />);
    expect(html()).toMatch(/aria-pressed="true">Overview<.*aria-pressed="false">Rules</); expect(html("rules")).toMatch(/aria-pressed="false">Overview<.*aria-pressed="true">Rules</); expect(html().match(/>Edit</g)).toHaveLength(1); expect(html("rules").match(/>Edit</g)).toHaveLength(2);
    expect(html().match(/hidden=""/g)).toHaveLength(1); expect(html("rules", view({ status: "ended", endedAt: T })).match(/>Edit</g)).toBeNull();
  });
  it("stays one strategy when it was changed, and says which positions keep the exit from before", () => {
    const versions = [{ version: 2, name: "Trend Rider", createdAt: T, text: "Buys BTC.", changes: [{ path: "exit.stop", before: "3 % of price", after: "2 % of price" }] }, { ...one().versions[0]! }], position = view().positions[0]!;
    const t = page(view({ version: 2, editedAt: T, positions: [{ ...position, older: true }] }), {}, { versions }); expect(t).not.toContain("Edit history"); expect(t).toContain("Closes by the rules from before the last edit"); expect(page(view({ changing: true }), {}, { versions })).toContain("Your change begins in a moment"); expect(page(view({ changing: true, note: { kind: "held", since: T } }), {}, { versions })).toContain("Your change begins when prices are back");
    const still = page(view({ positions: [{ ...position, halted: { since: T, until: T + 86_400_000 } }] })); expect(still).toMatch(/No price since .+\. Closes at the last one on .+ if none comes/);
    const table = renderToStaticMarkup(<StrategyTable data={{ ...saved(), strategies: [one(summary(), { versions, entry })], community: { on: true } }} />); expect(table.match(/<tr/g)).toHaveLength(2); expect(text(table)).toMatch(/Strategy Account value PnL Win rate Max DD .*Trend Rider .*4h Public \$1,012\.30 \+1\.2 % \+\$12\.30 67 % -0\.8 % 3 1 Running/); expect(text(table)).toContain("All 1 Running 1 Ended 0 Public 1"); expect(table).not.toMatch(/<select|Changed last/); expect([...table.matchAll(/title="Sort by ([^"]+)"/g)].map((m) => m[1])).toEqual(["Account value", "PnL", "Win rate", "Max DD", "Closed trades", "Open now"]); expect(table).not.toContain("aria-sort");
  });
  it("marks a private one in the list, and says when all places are taken", () => {
    const t = text(renderToStaticMarkup(<StrategyTable data={{ ...saved(), running: 5, community: { on: true }, strategies: [one(summary({ trades: 0, winPct: null }), { private: true, place: "private" })] }} />)); expect(t).toMatch(/4h Private .* - -0\.8 %/); expect(t).toContain("Public 0"); expect(t).toContain("All 5 places for simulations are taken. Delete one to start another.");
  });
  it("has one button to end it, and one that has ended is only for a look, for a new strategy or to be deleted", () => {
    expect(page(view())).toMatch(/ Private Edit Stop and delete /); expect(page(view())).not.toMatch(/Stop simulation|Start again/);
    const over = { status: "ended", endedBy: "drawdown_stop", endedAt: T, positions: [], open: 0, nextAt: null } as const, t = page(view(over));
    expect(t).toContain("Ended by the drawdown stop"); expect(t).toMatch(/ Private New strategy from its rules Delete /); expect(t).not.toMatch(/Start again|Stop and delete| Edit /); expect(t).toContain("Nothing is open."); expect(t).not.toContain("Next check");
    const none = page(null); expect(none).toContain("It has not run yet."); expect(none).not.toContain("Overview"); expect(none).toMatch(/ Private Simulate Edit Delete /); expect(none).not.toContain("Account value"); expect(page(null, { waiting: <p>Loading</p> })).not.toMatch(/ Simulate |not run yet/);
  });
  it("lists runs, the running ones first, and says when one was liquidated", () => {
    const t = text(renderToStaticMarkup(<SimList data={saved([summary({ id: "r_2", name: "Old", status: "ended", startedAt: T }), summary({ liquidations: 1 })])} />));
    expect(t.indexOf("Trend Rider")).toBeLessThan(t.indexOf("Old")); expect(t).toContain("liquidated once"); expect(t).toContain("Simulation, virtual USDC");
  });
  it("says what a run waits for", () => {
    expect(statusOf(summary({ note: { kind: "catching_up", since: T } }))).toBe("Catching up"); expect([statusOf(summary({ note: { kind: "held", since: T } })), statusOf(summary())]).toEqual(["On hold", "Running"]);
    expect(noteOf(summary({ note: { kind: "waiting_prices", since: T } }))).toContain("Nothing is filled at a price nobody has seen"); expect(noteOf(summary())).toBeNull();
  });
});

describe("what Sigma says about it", () => {
  // One of these runs on every message: what is about an agent, an order or the market is not taken.
  it.each([["how are my simulations doing?", "read"], ["mô phỏng của tao sao rồi", "read"], ["show my saved strategies", "read"], ["what did the simulation trade today?", "read"], ["why did my simulation stop?", "read"], ["can you show me my simulations?", "read"], ["list my simulations", "read"], ["mấy con chạy ảo của tao lãi lỗ sao rồi", "read"], ["xem mo phong cua toi", "read"], ["chiến lược đã lưu của tôi đâu, xem lại", "read"], ["why did my simulation not trade?", "read"], ["tất cả mô phỏng của tôi thế nào", "read"], ["should I stop my simulation?", "read"], ["has my simulation traded", "read"], ["are any simulations running?", "read"], ["does the simulation keep going if I close my laptop?", null], ["will a simulation use my money?", null], ["how many simulations can I run?", null], ["how long does a simulation run?", null], ["tắt máy thì mô phỏng có chạy tiếp không", null], ["is my RSI simulation up?", "read"], ["con chạy tiền ảo hôm nay lãi không", "read"],
    ["simulate it", "start"], ["simulate this please", "start"], ["chạy tiền ảo đi", "start"], ["chạy tiền ảo cho tao đi", "start"], ["can you simulate this?", "start"], ["ok now make it 3x and simulate", "start"], ["simulate it with a 3% stop", "start"], ["mô phỏng nó đi", "start"], ["chay mo phong di", "start"], ["chạy thử tiền ảo", "start"], ["start a simulation", "start"], ["run it as a simulation", "start"],
    ["stop my simulation", "stop"], ["dừng mô phỏng BTC đi", "stop"], ["end the BTC simulation", "stop"], ["tắt mô phỏng giúp tao", "stop"], ["delete my saved strategy", "stop"], ["xoá chiến lược đã lưu", "stop"],
    ["stop my strategy", null], ["I want to stop my strategy and withdraw", null], ["dừng chiến lược của tôi", null], ["how is my strategy doing?", null], ["How is my Neutral strategy doing?", null], ["thị trường tiền ảo hôm nay thế nào", null], ["nên mua tiền ảo nào bây giờ?", null], ["thi truong tien ao hom nay the nao", null], ["change the stop loss of my strategy to 3%", null], ["add a trailing stop to my strategy", null], ["đổi cắt lỗ chiến lược của tôi thành 3%", null], ["how can I improve my strategy?", null], ["can you backtest my strategy?", null], ["xem tat ca chien luoc cua toi", null], ["tài khoản tiền ảo của tôi còn bao nhiêu", null], ["simulate a $100 long on BTC", null], ["long $100 BTC", null], ["how is BTC doing?", null], ["backtest it", null], ["what is my account balance?", null], ["what is the difference between backtest and simulation?", null], ["mô phỏng là gì", null], ["what's a simulation", null], ["stop loss 3%", null], ["dừng agent của tôi", null], ["tiền ảo là gì", null], ["có nên chơi tiền ảo không", null], ["how do I withdraw?", null], ["chạy backtest đi", null], ["stop trading BTC", null], ["mua tiền ảo ở đâu", null],
  ] as [string, string | null][])("%s", (said, want) => expect(aboutSims(said)).toBe(want));
  it("sends the question to the log and the button to the user", () => {
    expect(labInstruction("how are my simulations doing?", true, [], true)?.text).toContain(SIM_TOOL); expect(labInstruction("simulate it", true, [], true)?.text).toContain("Simulate button");
    expect(labInstruction("how are my simulations doing?", true, [], false)?.text ?? "").not.toContain(SIM_TOOL);
    expect(labInstruction("buy BTC when RSI is below 30 and simulate it", false, [], true)?.text).toContain("draft_custom_strategy");
  });
  it.each([["why did it not enter?", true], ["why no trades yet", true], ["why hasn't it bought anything?", true], ["why hasn't my RSI strategy bought anything yet?", true], ["sao nó chưa vào lệnh", true], ["vì sao không mua BTC", true], ["sao chưa có lệnh nào", true], ["sao mo phong khong vao lenh", true], ["why did it skip that signal", true], ["how come it didn't open a position", true], ["sao bỏ qua tín hiệu lúc 9h", true], ["why did my simulation not trade?", true], ["how is it doing", false], ["lãi bao nhiêu rồi", false], ["mô phỏng của tao sao rồi, có lãi không", false], ["why is it not profitable", false], ["sao lỗ nhiều vậy, không ổn", false], ["why did it stop", false]] as [string, boolean][])("%s", (said, want) => expect(asksWhyNot(said)).toBe(want));
  it("gives the recorded reason, in both languages", () => {
    expect(whyNot(view(), "en")).toBe("Trend Rider: last checked at 14:15 UTC, 25 Dec, no signal. It has opened 4 positions: 3 closed, 1 open. It has skipped 7 signals. The latest: BTC long at 14:15 UTC, 25 Dec, because: no free place. It looks again at 18:15 UTC, 25 Dec, when the 4h candle closes.");
    expect(whyNot(view(), "vi")).toContain("Nó đã vào 4 lệnh: 3 đã đóng, 1 đang mở. Đã bỏ qua 7 tín hiệu. Gần nhất: BTC long lúc 14:15 UTC, 25/12, vì hết chỗ.");
    expect(whyNot(view({ trades: 0, open: 0, skipped: { total: 0, rows: [] } }), "en")).toContain("It has had no signal since it began.");
    const none = whyNot(view({ checkedAt: null, trades: 0, open: 0, note: { kind: "held", since: T } }), "en"); expect(none).toContain("it has not read a candle since it began. It is on hold: no prices from Phoenix since 14:15 UTC");
    expect(whyNot(view({ note: { kind: "catching_up", since: T } }), "vi")).toContain("Đang tính bù"); expect(whyNot(view({ note: { kind: "waiting_prices", since: T } }), "en")).toContain("waiting for prices since");
    const over = whyNot(view({ status: "ended", endedBy: "drawdown_stop", endedAt: T, nextAt: null, open: 0 }), "en"); expect(over).toMatch(/^Trend Rider: ended at 14:15 UTC, 25 Dec: the drawdown stop ended it\. It has opened 3/); expect(over).not.toContain("last checked");
  });
  it("sums up what runs, and picks the run that is meant", () => {
    expect(overview(saved(), "en")).toBe("Simulations on virtual USDC, 1 of 5 running. Trend Rider: +1.2 %, 3 closed trades, 1 open (+0.4 %).");
    expect(overview(saved([null]), "vi")).toContain("Bạn đã lưu 1 chiến lược"); expect(overview({ ...saved([]), strategies: [] }, "en")).toContain("no saved strategy yet");
    const two = saved([summary(), summary({ id: "r_2", name: "Turtle (Daily)", status: "ended" })]); expect([runMeant(two, "why did Turtle (Daily) stop")?.id, runMeant(two, "why not")?.id]).toEqual(["r_2", R1]);
    const many = saved([summary({ id: "btc", name: "RSI", symbols: ["BTC"] }), summary({ id: "sol", name: "RSI Rebound", symbols: ["SOL"] }), summary({ id: "sol2", name: "RSI Rebound", symbols: ["SOL"], startedAt: T })]);
    expect(["my SOL simulation", "why did RSI Rebound not trade", "sao RSI chưa vào lệnh", "mô phỏng BTC"].map((x) => runMeant(many, x)?.id)).toEqual(["sol2", "sol2", "btc", "btc"]);
    expect(overview(saved([summary({ note: { kind: "held", since: T } })]), "en")).toContain("on hold without prices");
  });
  const ask = async (message: string, who: keyof typeof COOKIE, session: string) => (await turn(req("/api/copilot/turn", { sessionId: session, text: message, labCards: true, signInCard: true }, who))).text();
  it("answers in the chat from the log, for the signed-in wallet only", async () => {
    const mine = await ask("why did my simulation not trade?", "me", "simask0001");
    expect(mine).toContain("lab_sims"); expect(mine).toContain("It has skipped 7 signals"); expect(calls.map((c) => [c.path, c.owner])).toEqual([["GET strategies", ME], [`GET runs/${R1}`, ME]]);
    calls = []; const nobody = await ask("how are my simulations doing?", "none", "simask0002"); expect(nobody).toContain("Sign in with your wallet"); expect(nobody).toContain('"stop":"sign_in"'); expect(calls).toEqual([]);
  });
  it("does not offer the tool where nothing is simulated", async () => {
    simulating = false; const said = await ask("how are my simulations doing?", "me", "simask0003"); expect(said).not.toContain("lab_sims"); expect(calls.filter((c) => c.path.includes("strategies"))).toEqual([]);
  });
  it("replaces a figure of a simulation that the log does not have", async () => {
    await ask("how are my simulations doing?", "me", "simask0004"); const session = await loadSession("simask0004"), said: string[] = [];
    const llm = { chat: async () => ({ content: "Your simulation is up 55 % after 41 trades.", toolCalls: [] }) };
    await userTurn(session, "nice, tell me more", llm as never, plane, (e) => { if (e.type === "text_delta") said.push(e.text); });
    expect(said.join("")).toBe(simLine("en"));
    // Named by the reply alone, the short way.
    said.length = 0; await userTurn(session, "kể thêm đi", { chat: async () => ({ content: "Lượt chạy ảo đó đang lãi 55 % sau 41 lệnh.", toolCalls: [] }) } as never, plane, (e) => { if (e.type === "text_delta") said.push(e.text); });
    expect(said.join("")).toBe(simLine("vi"));
  });
  it("does the same in a chat that has read nothing yet, and leaves talk about simulations alone", async () => {
    const talk = async (id: string, message: string, replies: string[]) => {
      const session = await loadSession(id), said: string[] = [], nudges: string[] = []; let i = 0; session.labCards = true; session.walletAddress = ME;
      await userTurn(session, message, { chat: async (m: { role: string; content: unknown }[]) => { nudges.push(...m.filter((x) => String(x.content).startsWith("Your last draft")).map((x) => String(x.content))); return { content: replies[Math.min(i++, replies.length - 1)]!, toolCalls: [] }; } } as never, plane, (e) => { if (e.type === "text_delta") said.push(e.text); });
      return { said: said.join(""), nudges };
    };
    const made = await talk("simnew0001", "how is my simulation doing?", ["Your BTC simulation returned 12.4 % over 9 trades, with 2 liquidations."]); expect(made.said).toBe(simLine("en")); expect(made.nudges[0]).toContain(`Call ${SIM_TOOL} now`);
    expect((await talk("simnew0002", "mô phỏng của tao sao rồi", ["Lượt chạy ảo của bạn đang lãi 12,4 % sau 9 lệnh."])).said).toBe(simLine("vi"));
    for (const [i, fine] of ["Your simulation begins with 1,000 USDC of virtual money.", "It got none of that yet: ask me later.", "A simulation costs nothing. Many people risk 1 % to 2 % a trade."].entries()) expect((await talk(`simnew001${i}`, "what is a simulation?", [fine])).said).toBe(fine);
  });
  it("does not ask for a sign-in when the plane is silent", async () => {
    const session = await loadSession("simplane01"), out: string[] = []; session.labCards = true; session.walletAddress = null; session.walletUnread = true;
    await userTurn(session, "how are my simulations doing?", { chat: async () => ({ content: "", toolCalls: [{ id: "c1", name: SIM_TOOL, arguments: "{}" }] }) } as never, plane, (e) => out.push(JSON.stringify(e)));
    expect(out.join()).toContain("could not be checked just now"); expect(out.join()).not.toMatch(/lab_sims|Sign in/);
  });
  it("asks a slow service once, not at every step", async () => {
    resetSimulatingForTest(); let asked = 0; const real = globalThis.fetch;
    vi.stubGlobal("fetch", async (u: string | URL | Request, i?: RequestInit) => { if (String(u).endsWith("/v1/lab/status")) { asked++; throw new DOMException("late", "TimeoutError"); } return real(u, i); });
    await ask("how is BTC doing?", "none", "simask0005"); expect(asked).toBe(1);
  });
  it("lets the model repeat only figures of the run", () => {
    const log = JSON.stringify({ label: "Simulation", runs: [{ name: "x", returnPct: 1.2, trades: 3 }] });
    expect(strayFigures("It is up 1.2 % after 3 trades.", [log])).toEqual([]); expect(strayFigures("It is up 9.4 %.", [log])).toEqual(["9.4 %"]);
  });
});
