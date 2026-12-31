// The chart on top of 4lphaSim from the web: who may read it, where its points stand, and what it says and does not say.
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Performance, PublicEntry } from "@4lpha/strategy-engine";
import { GET } from "@/app/api/lab/community/chart/route";
import { PerformanceView } from "@/components/strategy/PerformanceChart";
import { resetLimitsForTest } from "@/lib/copilot/http";
import { resetSimulatingForTest } from "@/lib/lab/client";
import { ageText, colours, domainOf, drawnOf, heightAt, pathOf, pointAt, scaleOf, snap, ticksOf, type Axis } from "@/lib/lab/performance";

const T = Date.UTC(2026, 11, 25, 12), H = 3_600_000, DAY = 24 * H, id = (n: number) => `e_00000000-0000-0000-0000-00000000000${n}`;
const entry = (n: number, more: Partial<PublicEntry> = {}): PublicEntry => ({ id: id(n), name: `Rider ${n}`, by: { id: "u_1", nickname: "Rekt Randy" }, symbols: ["BTC", "ETH"], timeframe: "4h", direction: "both", leverage: 5, since: T - 2 * DAY, days: 2, editedAt: null, winPct: 60, equity: 1_062, returnPct: 6.2, maxDrawdownPct: 3.1, trades: 11, open: 1, openPct: 0.4, liquidations: 0, note: null, copies: 0, from: null, ...more });
const sample = (more: Partial<Performance> = {}): Performance => ({
  at: T, begins: T - 2 * DAY, from: T - 2 * DAY, range: "all",
  lines: [{ entry: entry(1), parts: [[[T - 2 * DAY, 0], [T - DAY, 3]], [[T - 12 * H, 5], [T, 6.2]]] }, { entry: entry(2, { since: T - DAY, returnPct: -4.26, equity: 957.4 }), parts: [[[T - DAY, 0], [T, -4.26]]] }],
  benchmark: { symbol: "BTC", returnPct: 1.5, parts: [[[T - 2 * DAY, 0], [T, 1.5]]] }, total: 9, traded: 5, positive: 3, medianPct: 2.61, ...more,
});
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const draw = (data: Performance | null, more: { axis?: Axis; failure?: { code: string; message: string }; readAt?: number } = {}) => renderToStaticMarkup(<PerformanceView data={data} failure={more.failure ?? null} readAt={more.readAt ?? null} axis={more.axis ?? "date"} range="all" onAxis={() => {}} onRange={() => {}} onAgain={() => {}} first={{ width: 900, height: 330 }} />);

describe("the way to it", () => {
  let asked: { path: string; owner: string | null; cookie: string | null }[] = [], on = true;
  beforeEach(() => {
    asked = []; on = true; vi.stubEnv("LAB_ENABLED", "1"); vi.stubEnv("LAB_URL", "http://lab.test"); vi.stubEnv("LAB_TOKEN", "t".repeat(32)); resetLimitsForTest(); resetSimulatingForTest();
    vi.stubGlobal("fetch", async (input: string | URL, init?: RequestInit) => {
      const url = new URL(String(input)), h = new Headers(init?.headers);
      if (url.pathname === "/v1/lab/status") return Response.json({ data: { simulating: true, publishing: on } });
      asked.push({ path: url.pathname + url.search, owner: h.get("x-lab-owner"), cookie: h.get("cookie") });
      return Response.json({ data: sample() });
    });
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
  const get = (q = "") => GET(new Request(`http://localhost/api/lab/community/chart${q}`, { headers: { cookie: `__Host-4lpha-demo=${"0".repeat(32)}; __Host-4lpha-session=me` } }));
  it("is open to everybody, and the service is not told who asks", async () => {
    const all = await get(), week = await get("?range=7d"); expect([all.status, week.status]).toEqual([200, 200]); expect((await all.json()).data).toEqual(sample());
    expect(asked).toEqual([{ path: "/v1/lab/community/chart?range=all", owner: null, cookie: null }, { path: "/v1/lab/community/chart?range=7d", owner: null, cookie: null }]);
  });
  it("asks for no other range, and for nothing where there is no list", async () => {
    for (const q of ["?range=1h", "?range=../x", "?range=7d%26x"]) expect((await get(q)).status).toBe(400);
    on = false; expect((await get()).status).toBe(503); expect(asked).toEqual([]);
  });
});

describe("the geometry", () => {
  const lines = drawnOf(sample(), "date"), parts = lines[0]!.parts;
  it("reads recorded points only, and nothing in a hole or outside a line", () => {
    expect(pointAt(parts, T - 30 * H)).toEqual([T - 2 * DAY, 0]); expect(pointAt(parts, T - DAY)).toEqual([T - DAY, 3]); expect(pointAt(parts, T - 18 * H)).toBeNull(); expect(heightAt(parts, T - 18 * H)).toBeNull(); expect(heightAt(parts, T - 36 * H)).toBe(1.5);
    expect(pointAt(lines[1]!.parts, T - 30 * H)).toBeNull(); expect(pointAt(parts, T + 1)).toBeNull(); expect(snap(lines, T - 14 * H)).toBe(T - 12 * H); expect(snap([], T)).toBeNull();
  });
  it("draws each part on its own, straight from point to point", () => {
    const d = pathOf(parts, (v) => (v - T) / H, (v) => v); expect(d).toBe("M-48.0 0.0L-24.0 3.0M-12.0 5.0L0.0 6.2"); expect(pathOf([[[1, 2]]], (v) => v, (v) => v)).toBe("M1.0 2.0h0");
  });
  it("lets all begin at the same place by age", () => {
    const by = drawnOf(sample(), "age"); expect(by.map((l) => l.parts[0]![0])).toEqual([[0, 0], [0, 0]]); expect(by[1]!.parts[0]!.at(-1)).toEqual([DAY, -4.26]); expect(domainOf(sample(), "age")).toEqual([0, 2 * DAY]); expect(domainOf(sample({ from: T - DAY }), "date")).toEqual([T - DAY, T]);
  });
  it("has round numbers around every value, with zero among them", () => {
    for (const v of [[0, 0], [6.2, -4.26], [0.02], [-0.3, -12], [140, -87], [3, 9]]) { const { low, high, ticks } = scaleOf(v); expect(low).toBeLessThanOrEqual(Math.min(0, ...v)); expect(high).toBeGreaterThanOrEqual(Math.max(0, ...v)); expect(ticks).toContain(0); expect(ticks.length).toBeGreaterThan(1); expect(ticks.length).toBeLessThan(9); }
    expect(scaleOf([12.3, -5.4]).ticks).toEqual([-10, -5, 0, 5, 10, 15]);
  });
  it("labels hours, days and ages without crowding", () => {
    expect(ticksOf([0, 17 * H], "age", 9).map((t) => t.text).slice(0, 3)).toEqual(["0 h", "2 h", "4 h"]); expect(ticksOf([0, 40 * DAY], "age", 9).map((t) => t.text).slice(0, 3)).toEqual(["Day 0", "Day 5", "Day 10"]); expect(ticksOf([0, 2 * DAY], "age", 5).map((t) => t.text)).toEqual(["0 h", "12 h", "Day 1", "36 h", "Day 2"]);
    for (const span of [H, 6 * H, DAY, 9 * DAY, 60 * DAY, 900 * DAY]) for (const axis of ["date", "age"] as const) { const got = ticksOf(axis === "age" ? [0, span] : [T - span, T], axis, 6); expect(got.length).toBeLessThanOrEqual(8); expect(got.every((t, i) => !i || t.at > got[i - 1]!.at)).toBe(true); }
    expect([ageText(9 * H + 600_000), ageText(3 * DAY + 5 * H), ageText(120_000)]).toEqual(["9 h 10 min", "Day 3, 5 h", "2 min"]);
  });
  it("keeps the colour of a strategy when its place changes", () => {
    const a = colours({}, ["x", "y", "z"]); expect(a).toEqual({ x: 0, y: 1, z: 2 }); expect(colours(a, ["z", "x", "y"])).toBe(a); expect(colours(a, ["z", "n", "x"])).toEqual({ z: 2, x: 0, n: 1 });
  });
});

describe("on screen", () => {
  it("has the figures of the list beside the lines, and says what they are", () => {
    const html = draw(sample()), said = text(html);
    expect(said).toContain("Top 2 strategies by PnL 9 simulations running, 5 traded so far: median PnL +2.6 % , 3 in profit"); expect(said).toContain("1 Rider 1 +6.2 % 2 Rider 2 -4.3 %"); expect(said).toContain("BTC price +1.5 %");
    expect(said).toContain("Virtual USDC at live Phoenix prices"); expect(said).toContain("Past results do not predict future ones."); expect(html).toContain('href="/community/' + id(1) + '"'); expect(html.match(/<path/g)).toHaveLength(3); expect(html).toMatch(/aria-label="Return of 2 strategies since each became public\. Rider 1 \+6\.2 %, Rider 2 -4\.3 %\."/);
    expect(html).not.toContain("\u2014");
  });
  it("leaves BTC out where the lines do not share a date", () => { const html = draw(sample(), { axis: "age" }); expect(text(html)).not.toContain("BTC price"); expect(html.match(/<path/g)).toHaveLength(2); });
  it("offers a range only when there is more to see than it shows", () => {
    const ranges = (days: number) => ["24h", "7d", "30d", "All"].filter((x) => draw(sample({ begins: T - days * DAY, from: T - days * DAY })).includes(`>${x}</button>`)); expect([ranges(0.7), ranges(2), ranges(9), ranges(50)]).toEqual([[], ["24h", "All"], ["24h", "7d", "All"], ["24h", "7d", "30d", "All"]]);
  });
  it("says when it is loading, empty, or could not be read, and keeps what it has", () => {
    expect(draw(null)).toContain('aria-label="Loading the chart"'); const none = { lines: [], benchmark: null, traded: 0, positive: 0, medianPct: null };
    expect(text(draw(sample({ ...none, total: 0 })))).toContain("No public simulation is running yet."); expect(text(draw(sample({ ...none, total: 4 })))).toContain("4 simulations running, 0 traded so far No simulation has opened a position yet.");
    const failure = { code: "failed", message: "x" }; expect(text(draw(null, { failure }))).toContain("The chart did not load. The list below is not affected. Try again"); const old = text(draw(sample(), { failure, readAt: T })); expect(old).toContain("Could not refresh."); expect(old).toContain("Rider 1");
  });
  it("shows a stranger's name as text", () => { const one = sample(), html = draw({ ...one, lines: [{ ...one.lines[0]!, entry: entry(1, { name: "<img src=x>" }) }] }); expect(html).not.toContain("<img"); expect(text(html)).toContain("&lt;img src=x&gt;"); });
});
