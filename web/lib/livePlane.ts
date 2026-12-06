// Maps live Phoenix data (lib/market/phoenix.ts) to the plane API shapes (docs/API.md).
// Used by plane.ts when PLANE_URL is not set, so the copilot gets real prices and
// real funding rates instead of the fixture examples.
import { phoenixCandles, phoenixFunding, phoenixTickersFor } from "./market/phoenix";
import { MARKETS, type Market as MarketSymbol } from "./market/types";
import type { Market } from "./types";

const HOURS_PER_YEAR = 8760;

// Collateral facts from the Phoenix registry (2026-12-03); perTraderCap and globalRoom
// are not in the tickers endpoint so they come from the last known live values.
const COLLATERAL: Record<MarketSymbol, Market["collateral"]> = {
  SOL:  { accepted: true, symbol: "SOL",   marginDiscountBps: 2000, perTraderCap: "1000", globalRoom: "42127" },
  BTC:  { accepted: true, symbol: "cbBTC", marginDiscountBps: 2000, perTraderCap: "1",    globalRoom: "42127" },
  ETH:  { accepted: true, symbol: "wETH",  marginDiscountBps: 2500, perTraderCap: "35",   globalRoom: "42127" },
  HYPE: { accepted: true, symbol: "wHYPE", marginDiscountBps: 3500, perTraderCap: "1000", globalRoom: "42127" },
};
const MAX_LEVERAGE: Record<MarketSymbol, number> = { SOL: 25, BTC: 40, ETH: 25, HYPE: 10 };

function fmt(n: number, decimals: number): string {
  return n.toFixed(decimals).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
}

/** Plane-shape Market[] with live Phoenix mark prices and funding rates. */
export async function liveMarkets(): Promise<Market[]> {
  const tickers = await phoenixTickersFor(MARKETS);
  const now = new Date().toISOString();
  return tickers.map((t) => {
    const sym = t.symbol as MarketSymbol;
    const rate1h = t.fundingHourlyPct / 100; // pct/hour → decimal fraction/hour
    return {
      symbol: t.symbol,
      markPrice: fmt(t.markPrice, 4),
      fundingRate1h: fmt(rate1h, 10),
      fundingApr: fmt(rate1h * HOURS_PER_YEAR, 6),
      dayVolumeUsd: t.volume24hUsd.toFixed(0),
      openInterestUsd: t.openInterestUsd.toFixed(0),
      maxLeverage: MAX_LEVERAGE[sym] ?? 10,
      collateral: COLLATERAL[sym] ?? { accepted: false, symbol: sym, marginDiscountBps: 0, perTraderCap: "0", globalRoom: "0" },
      asOf: t.timestampMs ? new Date(t.timestampMs).toISOString() : now,
    };
  });
}

/** Plane-shape funding history for one of the four agent markets (always source="phoenix"). */
export async function liveFunding(symbol: string): Promise<unknown> {
  const sym = symbol.toUpperCase() as MarketSymbol;
  if (!(MARKETS as readonly string[]).includes(sym)) throw Object.assign(new Error("Unknown market."), { code: "not_found" });
  const f = await phoenixFunding(sym, Date.now());
  return {
    symbol: f.symbol,
    source: "phoenix",
    interval: "1h",
    points: f.points.map((p) => ({
      t: new Date(p.time * 1000).toISOString(),
      rate: fmt(p.aprPct / (HOURS_PER_YEAR * 100), 10),
    })),
    ...(f.apr3d !== null ? { apr3d: fmt(f.apr3d / 100, 6) } : {}),
    ...(f.apr7d !== null ? { apr7d: fmt(f.apr7d / 100, 6) } : {}),
    ...(f.apr30d !== null ? { apr30d: fmt(f.apr30d / 100, 6) } : {}),
  };
}

/** Plane-shape 4h candles for one market (trend_signal uses {t,o,h,l,c} string bars). */
export async function liveCandles(symbol: string): Promise<unknown> {
  const sym = symbol.toUpperCase() as MarketSymbol;
  if (!(MARKETS as readonly string[]).includes(sym)) throw Object.assign(new Error("Unknown market."), { code: "not_found" });
  const bars = await phoenixCandles(sym, "4h");
  return {
    symbol: sym,
    interval: "4h",
    source: "phoenix",
    bars: bars.map((b) => ({
      t: new Date(b.time * 1000).toISOString(),
      o: b.open.toFixed(4),
      h: b.high.toFixed(4),
      l: b.low.toFixed(4),
      c: b.close.toFixed(4),
    })),
  };
}
