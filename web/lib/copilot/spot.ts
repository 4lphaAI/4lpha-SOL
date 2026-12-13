// CoinGecko spot for Sigma: the price the market brief compares the Phoenix mark with.
// The four agent markets read their Solana pool's latest 1h candle (the same series the charts draw);
// every other market reads CoinGecko's coin price matched to Phoenix by symbol and price. The key stays
// on the server. Any failure is null: Sigma then says nothing about spot, it never guesses one.
import { coingeckoSpot } from "../market/coingecko";
import { coingeckoPrices } from "../market/coingecko-prices";
import { isMarket } from "../market/types";

export type CgSpot = {
  /** CoinGecko spot price in USD. */
  usd: number;
  /** Where the price comes from: a Solana pool (agent markets) or CoinGecko's coin price. */
  kind: "pool" | "coin";
  /** The pool's name (for example "Orca SOL/USDC") or the CoinGecko coin id. */
  label: string;
  /** Time of the CoinGecko observation, ISO 8601, when known. */
  asOf: string | null;
};

/** A spot older than this is not shown (same limit as the app's Markets screen). */
export const SPOT_MAX_AGE_MS = 60 * 60_000;

export async function cgSpotFor(symbol: string, phoenixPrice: number, now = Date.now()): Promise<CgSpot | null> {
  try {
    if (isMarket(symbol)) {
      const r = await coingeckoSpot(symbol, "1h");
      const last = r.spot?.bars.at(-1);
      if (!r.spot || !last || !Number.isFinite(last.close) || last.close <= 0) return null;
      // The bar's open time; the pool may have traded later inside the hour.
      const timeMs = last.time * 1000;
      if (now - timeMs > SPOT_MAX_AGE_MS + 60 * 60_000) return null;
      return { usd: last.close, kind: "pool", label: r.spot.poolName, asOf: new Date(timeMs).toISOString() };
    }
    if (!Number.isFinite(phoenixPrice) || phoenixPrice <= 0) return null;
    const r = await coingeckoPrices([{ symbol, price: phoenixPrice }]);
    const p = r.prices[symbol];
    if (!p || !Number.isFinite(p.usd) || p.usd <= 0) return null;
    if (p.updatedAt && now - Date.parse(p.updatedAt) > SPOT_MAX_AGE_MS) return null;
    return { usd: p.usd, kind: "coin", label: p.coinId, asOf: p.updatedAt };
  } catch {
    return null;
  }
}
