// The Futures DCA screen's state: it opens on Manual at Balanced 2x with 20 USDC, the adds follow the shape and are cut
// to what the plane says the amount carries, a typed adds count stays with a fix offered, and a Marketplace link opens
// its research shape at 3x at most.
import { afterEach, describe, expect, it, vi } from "vitest";
import DcaDetailScreen from "../components/design/DcaDetail.jsx";
import { replayCatalog } from "../lib/marketplaceReplay";

vi.mock("../lib/market/live", async original => ({
  ...await original(),
  subscribeCandles: () => () => {},
  subscribeTickers: () => () => {},
  subscribeTradeMarkets: () => () => {},
}));

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

function openScreen(search = "") {
  vi.useFakeTimers();
  vi.stubGlobal("window", { location: { search }, addEventListener: () => {}, removeEventListener: () => {}, history: { state: null, replaceState: () => {} } });
  vi.stubGlobal("fetch", () => Promise.reject(new Error("offline")));
  const screen = new DcaDetailScreen({ availableUsdc: null });
  screen.setState = patch => { Object.assign(screen.state, typeof patch === "function" ? patch(screen.state) : patch); };
  screen.componentDidMount();
  // A fresh quote, as the ticker feed gives it.
  screen.state.tickers = ["SOL", "BTC", "ETH", "HYPE"].map(symbol => ({ symbol, markPrice: 60.54, indexPrice: 60.5, fundingHourlyPct: 0.0013, volume24hUsd: 1e6, change24hPct: 5, timestampMs: Date.now() }));
  return screen;
}
const refusal = (fit) => ({ ok: false, errors: [
  { field: "amountMicro", rule: "too_small_for_orders", message: "Every order must be at least one Phoenix lot and 5 USDC.", nearestValid: "27000000" },
  ...(fit ? [{ field: "params.adds", rule: "too_many_for_amount", message: "At 20 USDC, up to " + fit + " adds of this shape fit.", nearestValid: String(fit) }] : []),
] });

describe("Futures DCA screen", () => {
  it("opens on Manual at Balanced 2x with 20 USDC and sends the named shape", () => {
    const screen = openScreen();
    try {
      const v = screen.renderVals();
      expect([screen.state.mode, screen.state.shapeBase, screen.state.lev, screen.state.amount, screen.state.side]).toEqual(["manual", "balanced", 2, "20", "long"]);
      expect(v.ticket.leverageOptions).toEqual([1, 2, 3]);
      expect(v.ticket.chips.map(c => c.id)).toEqual(["steady", "balanced", "active", "custom"]);
      expect(v.ticket.chips.find(c => c.on).id).toBe("balanced");
      expect(v.ticket.draft).toEqual({ strategyId: "futures-dca", market: "SOL", side: "long", shape: "balanced", params: { leverage: 2 }, amountMicro: "20000000" });
      expect(v.ticket.deployHint).toBeNull();
      expect(v.planLevels).toEqual([]);
    } finally { screen.componentWillUnmount(); }
  });

  it("cuts the adds to what the plane says 20 USDC carries, then follows the shape again after a change", () => {
    const screen = openScreen();
    try {
      screen.onValidation(refusal(5));
      let v = screen.renderVals();
      expect(v.ticket.adds).toBe("5");
      expect(v.ticket.addsNote).toBe("5 of 8 adds fit 20 USDC: each order must be at least 5 USDC");
      expect(v.ticket.addsFix).toBeNull();
      expect(v.ticket.chips.find(c => c.on).id).toBe("balanced");
      expect(v.ticket.draft).toMatchObject({ shape: "custom", params: { leverage: 2, adds: 5, stepBps: 100, baseWeight: 30, addWeight: 15, takeProfitBps: 120, stopLossBps: 1200 } });
      // A plane answer with no adds hint (accepted) keeps the cut.
      screen.onValidation({ ok: true, errors: [], normalized: { market: "SOL", side: "long" }, estimate: { base: { price: "60.54" }, adds: [{ price: "59.93" }], provisionalBracket: { takeProfitPrice: "61.88", stopLossPrice: "53.81" } } });
      v = screen.renderVals();
      expect(v.ticket.adds).toBe("5");
      expect(v.planLevels.map(l => l.title)).toEqual(["Base", "DCA 1", "TP", "SL"]);
      // A larger amount drops the cut: the full shape is asked again and the plane cuts it anew.
      v.ticket.setAmount("40");
      expect(screen.renderVals().ticket.adds).toBe("8");
    } finally { screen.componentWillUnmount(); }
  });

  it("keeps an adds count the user typed, and offers the plane's fit as a fix", () => {
    const screen = openScreen();
    try {
      screen.renderVals().ticket.set("adds", "8");
      screen.onValidation(refusal(5));
      const v = screen.renderVals();
      expect(v.ticket.adds).toBe("8");
      expect(v.ticket.addsNote).toBe("At this amount, up to 5 adds fit (each order at least 5 USDC).");
      v.ticket.addsFix.apply();
      expect(screen.renderVals().ticket.adds).toBe("5");
    } finally { screen.componentWillUnmount(); }
  });

  it("marks the shape custom once a field leaves it, and back when it matches again", () => {
    const screen = openScreen();
    try {
      screen.renderVals().ticket.set("takeProfit", "1.5");
      expect(screen.state.shapeBase).toBe("custom");
      screen.renderVals().ticket.set("takeProfit", "1.2");
      expect(screen.state.shapeBase).toBe("balanced");
      screen.renderVals().ticket.chips.find(c => c.id === "steady").pick();
      expect([screen.state.shapeBase, screen.state.step, screen.state.stepScale, screen.state.adds]).toEqual(["steady", "1.5", "1.20", "6"]);
    } finally { screen.componentWillUnmount(); }
  });

  it("guides the amount with the plane limits and blocks a bad field", () => {
    const screen = openScreen();
    try {
      screen.state.dcaMaxUsdc = 20;
      screen.renderVals().ticket.setAmount("25");
      expect(screen.renderVals().ticket.amtHint).toBe("Maximum 20 USDC on this server");
      screen.renderVals().ticket.setAmount("5");
      expect(screen.renderVals().ticket.amtHint).toBe("Minimum 10 USDC");
      screen.renderVals().ticket.setAmount("20");
      screen.renderVals().ticket.set("step", "9");
      const v = screen.renderVals();
      expect(v.ticket.fieldHint).toEqual({ field: "step", text: "Step: 0.5% to 5%, at most two decimals" });
      expect(v.ticket.draft).toBeNull();
    } finally { screen.componentWillUnmount(); }
  });

  it("opens a Marketplace link with its research shape at 3x at most", () => {
    for (const row of replayCatalog.filter(r => r.strategy === "futures-dca").slice(0, 12)) {
      const screen = openScreen(new URLSearchParams({ strategy: "futures-dca", market: row.market, preset: row.preset, leverage: String(row.leverage) }).toString());
      try {
        expect(screen.state).toMatchObject({ market: row.market, side: row.params.side, lev: Math.min(3, row.leverage), mode: "manual", step: String(row.params.step),
          takeProfit: String(row.params.tp), stopLoss: String(row.params.sl), adds: String(row.params.n), baseWeight: String(row.params.base), addWeight: String(row.params.dca) });
        if (row.leverage > 3) expect(screen.state.linkNote).toContain("Futures DCA runs at 3x at most");
      } finally { screen.componentWillUnmount(); }
    }
  });

  it("uses an Ask AI setup to fill the Manual form", () => {
    const screen = openScreen();
    try {
      screen.renderVals().modeTabs.find(t => t.label === "Ask AI").pick();
      expect(screen.renderVals().isAi).toBe(true);
      screen.renderVals().more.find(m => m.title === "Steady wide steps").pick();
      screen.renderVals().useAi();
      expect([screen.state.mode, screen.state.shapeBase, screen.state.lev]).toEqual(["manual", "steady", 1]);
    } finally { screen.componentWillUnmount(); }
  });
});
