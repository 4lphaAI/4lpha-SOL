// CoinGecko spot price for each Phoenix Trade market, looked up by symbol on the server (the key never
// reaches a browser or an app). CoinGecko answers a symbol with its top coin by market cap or volume;
// a price far from Phoenix's own price is dropped, so a coin that only shares the ticker never shows as
// that market's spot. The four agent markets keep their Solana pool candles (coingecko.ts) for charts.
import { cached } from "./cache";
import { coingeckoEndpoint } from "./coingecko-api";

export interface CoinPrice {
  readonly usd: number;
  /** CoinGecko coin id the price belongs to. */
  readonly coinId: string;
  /** CoinGecko's last update, ISO 8601. */
  readonly updatedAt: string | null;
}

export interface CoinPrices {
  readonly source: "coingecko";
  readonly prices: Record<string, CoinPrice>;
  /** Markets without a CoinGecko price that matches Phoenix's. */
  readonly missing: string[];
}

export interface CoinMarketRow {
  readonly id: string;
  readonly symbol: string;
  readonly current_price: number | null;
  readonly market_cap: number | null;
  readonly last_updated: string | null;
}

/** Largest relative gap from Phoenix's price still read as the same asset. */
export const MAX_GAP = 0.2;

/** Phoenix lists some markets per 1,000 tokens (kPEPE): the CoinGecko symbol and the multiplier. */
export function coinQuery(symbol: string): { query: string; multiplier: number } {
  const k = /^k([A-Z0-9]{2,})$/.exec(symbol);
  return k ? { query: k[1].toLowerCase(), multiplier: 1000 } : { query: symbol.toLowerCase(), multiplier: 1 };
}

export function matchPrices(markets: readonly { symbol: string; price: number }[], rows: readonly CoinMarketRow[]): CoinPrices {
  const prices: Record<string, CoinPrice> = {};
  const missing: string[] = [];
  for (const m of markets) {
    const { query, multiplier } = coinQuery(m.symbol);
    const hit = rows
      .filter((r) => typeof r.symbol === "string" && r.symbol.toLowerCase() === query && typeof r.current_price === "number" && r.current_price > 0)
      .sort((a, b) => (b.market_cap ?? 0) - (a.market_cap ?? 0))
      .find((r) => m.price > 0 && Math.abs(((r.current_price as number) * multiplier) / m.price - 1) <= MAX_GAP);
    if (hit) prices[m.symbol] = { usd: (hit.current_price as number) * multiplier, coinId: hit.id, updatedAt: hit.last_updated };
    else missing.push(m.symbol);
  }
  return { source: "coingecko", prices, missing };
}

/** At most 50 symbols per CoinGecko symbol lookup. */
const MAX_SYMBOLS = 50;

export async function coingeckoPrices(markets: readonly { symbol: string; price: number }[]): Promise<CoinPrices> {
  const ep = coingeckoEndpoint();
  if (!ep) throw new Error("CoinGecko is not configured");
  const queries = [...new Set(markets.map((m) => coinQuery(m.symbol).query))].slice(0, MAX_SYMBOLS).sort();
  const rows = await cached("coingecko:prices:" + queries.join(","), 30_000, 10 * 60_000, async () => {
    const url = ep.base + "/coins/markets?vs_currency=usd&per_page=250&symbols=" + encodeURIComponent(queries.join(","));
    const response = await fetch(url, {
      headers: { accept: "application/json", [ep.header]: ep.key },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("CoinGecko coins/markets HTTP " + response.status);
    const body: unknown = await response.json();
    if (!Array.isArray(body)) throw new Error("CoinGecko coins/markets: unexpected body");
    return body as CoinMarketRow[];
  });
  return matchPrices(markets, rows);
}
