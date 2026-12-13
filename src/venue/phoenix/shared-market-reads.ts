// The three public market reads (market configs, latest stats, collateral assets) that a carry tick asks for twice: once
// for its price snapshot, once again inside the valuation. A hosted worker shares one read of each for a few seconds, so
// a tick costs Phoenix three of these calls instead of six (Phoenix rate-limits this machine's reads, 2026-12-06/07).
import type { PhoenixClient } from '@ellipsis-labs/rise';

type MarketsApi = ReturnType<PhoenixClient['api']['markets']>;
type CollateralApi = ReturnType<PhoenixClient['api']['collateral']>;
export type MarketConfigs = Awaited<ReturnType<MarketsApi['getMarkets']>>;
export type MarketStatsList = Awaited<ReturnType<MarketsApi['getLatestMarketsStats']>>;
export type CollateralAssets = Awaited<ReturnType<CollateralApi['getAssets']>>;

export interface MarketReads {
  markets(): Promise<MarketConfigs>;
  stats(): Promise<MarketStatsList>;
  assets(): Promise<CollateralAssets>;
}

/** Every call goes to Phoenix (the default everywhere except the hosted carry workers). */
export function directMarketReads(client: PhoenixClient): MarketReads {
  return {
    markets: async () => await client.api.markets().getMarkets(),
    stats: async () => await client.api.markets().getLatestMarketsStats(),
    assets: async () => await client.api.collateral().getAssets(),
  };
}

export const SHARED_MARKET_READS_TTL_MS = 10_000;

/**
 * Each read is shared for `ttlMs` (in flight included); a failed read is never kept, so the next caller asks again.
 * The callers keep their own freshness checks on the stats' timestamp (the snapshot's 5 minute limit, the executor's
 * 60 s mark limit), so a read up to `ttlMs` old changes no price guard.
 */
export function createSharedMarketReads(client: PhoenixClient,
  options: { readonly ttlMs?: number; readonly now?: () => number } = {}): MarketReads {
  const direct = directMarketReads(client);
  const ttl = options.ttlMs ?? SHARED_MARKET_READS_TTL_MS;
  const now = options.now ?? Date.now;
  function shared<T>(load: () => Promise<T>): () => Promise<T> {
    let kept: { value: T; at: number } | null = null;
    let inFlight: Promise<T> | null = null;
    return () => {
      if (kept && now() - kept.at < ttl) return Promise.resolve(kept.value);
      if (!inFlight) {
        const started = now();
        inFlight = load().then(
          (value) => { kept = { value, at: started }; inFlight = null; return value; },
          (err: unknown) => { inFlight = null; throw err; },
        );
      }
      return inFlight;
    };
  }
  return { markets: shared(direct.markets), stats: shared(direct.stats), assets: shared(direct.assets) };
}
