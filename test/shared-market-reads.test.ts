import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { PhoenixClient } from '@ellipsis-labs/rise';
import { createSharedMarketReads, directMarketReads } from '../src/venue/phoenix/shared-market-reads.ts';

function fakeClient() {
  const calls = { markets: 0, stats: 0, assets: 0 };
  const f = { failStats: false };
  const client = {
    api: {
      markets: () => ({
        getMarkets: async () => { calls.markets++; return [{ symbol: 'SOL' }]; },
        getLatestMarketsStats: async () => { calls.stats++; if (f.failStats) throw new Error('phoenix 429'); return { markets: [{ symbol: 'SOL', n: calls.stats }] }; },
      }),
      collateral: () => ({ getAssets: async () => { calls.assets++; return []; } }),
    },
  } as unknown as PhoenixClient;
  return { client, calls, f };
}

it('shares each market read within its window, in flight included', async () => {
  let now = 1_000_000;
  const { client, calls } = fakeClient();
  const reads = createSharedMarketReads(client, { ttlMs: 10_000, now: () => now });
  await Promise.all([reads.markets(), reads.markets(), reads.stats(), reads.stats(), reads.assets()]);
  assert.deepEqual(calls, { markets: 1, stats: 1, assets: 1 });
  now += 9_999;
  await reads.stats();
  assert.equal(calls.stats, 1);
  now += 1;
  const fresh = await reads.stats() as unknown as { markets: { n: number }[] };
  assert.equal(calls.stats, 2);
  assert.equal(fresh.markets[0]!.n, 2);
});

it('never keeps a failed read: the next caller asks Phoenix again', async () => {
  const { client, calls, f } = fakeClient();
  const reads = createSharedMarketReads(client, { now: () => 5 });
  f.failStats = true;
  await assert.rejects(reads.stats(), /429/);
  f.failStats = false;
  await reads.stats();
  assert.equal(calls.stats, 2);
});

it('direct reads call Phoenix every time', async () => {
  const { client, calls } = fakeClient();
  const reads = directMarketReads(client);
  await reads.stats(); await reads.stats();
  assert.equal(calls.stats, 2);
});
