import { describe, expect, it } from "vitest";

import { coinQuery, matchPrices, type CoinMarketRow } from "../lib/market/coingecko-prices";

const row = (id: string, symbol: string, price: number, cap: number): CoinMarketRow => ({
  id,
  symbol,
  current_price: price,
  market_cap: cap,
  last_updated: "2026-12-09T15:00:00.000Z",
});

describe("coinQuery", () => {
  it("lowercases the symbol", () => {
    expect(coinQuery("ZEC")).toEqual({ query: "zec", multiplier: 1 });
  });
  it("reads a k prefix as 1,000 tokens", () => {
    expect(coinQuery("kPEPE")).toEqual({ query: "pepe", multiplier: 1000 });
  });
  it("keeps symbols that only start with k", () => {
    expect(coinQuery("KAITO")).toEqual({ query: "kaito", multiplier: 1 });
  });
});

describe("matchPrices", () => {
  it("takes the coin whose price matches Phoenix", () => {
    const out = matchPrices([{ symbol: "ZEC", price: 790 }], [row("zcash", "zec", 788, 13e9)]);
    expect(out.prices.ZEC).toEqual({ usd: 788, coinId: "zcash", updatedAt: "2026-12-09T15:00:00.000Z" });
    expect(out.missing).toEqual([]);
  });
  it("skips a coin that only shares the ticker", () => {
    const rows = [row("other-lit", "lit", 9, 5e9), row("litentry", "lit", 1.02, 1e8)];
    const out = matchPrices([{ symbol: "LIT", price: 1.0 }], rows);
    expect(out.prices.LIT.coinId).toBe("litentry");
  });
  it("leaves a market out when no price is close", () => {
    const out = matchPrices([{ symbol: "MON", price: 0.0073 }], [row("monero-ish", "mon", 2.5, 1e9)]);
    expect(out.prices.MON).toBeUndefined();
    expect(out.missing).toEqual(["MON"]);
  });
  it("prices a k market per 1,000 tokens", () => {
    const out = matchPrices([{ symbol: "kPEPE", price: 0.0101 }], [row("pepe", "pepe", 0.00001, 4e9)]);
    expect(out.prices.kPEPE.usd).toBeCloseTo(0.01, 10);
  });
  it("ignores rows without a price", () => {
    const rows: CoinMarketRow[] = [{ id: "x", symbol: "jup", current_price: null, market_cap: null, last_updated: null }];
    expect(matchPrices([{ symbol: "JUP", price: 0.2 }], rows).missing).toEqual(["JUP"]);
  });
});
