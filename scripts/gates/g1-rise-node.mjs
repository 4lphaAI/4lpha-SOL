// Gate G1: does the Phoenix Rise SDK (@ellipsis-labs/rise) run on Node (the SDK declares engines "bun >= 1.4.4")?
// Read-only. Moves no money, signs nothing, sends nothing. Wallet addresses used below are freshly generated
// random keys that are never funded and never used to sign; instructions are built in memory and discarded.
// Usage: npm run gate:g1   (optional env: G1_RPC_URL, default public mainnet RPC)
import { createPhoenixClient, MarginType } from '@ellipsis-labs/rise';
import { generateKeyPairSigner } from '@solana/kit';

const RPC_URL = process.env.G1_RPC_URL || 'https://api.mainnet-beta.solana.com';
const results = [];

// gate: 'G1' steps decide the verdict; 'G8-preview' steps record facts for gate G8 (portfolios, sub-accounts).
async function step(name, fn, gate = 'G1') {
  const t0 = Date.now();
  try {
    const detail = await fn();
    results.push({ gate, step: name, ok: true, ms: Date.now() - t0, detail });
  } catch (err) {
    const message = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
    results.push({ gate, step: name, ok: false, ms: Date.now() - t0, error: message.slice(0, 300) });
  }
}

const client = createPhoenixClient({ rpcUrl: RPC_URL, exchangeMetadata: { stream: false }, ws: false });

await step('api.exchange().getExchange()', async () => {
  const ex = await client.api.exchange().getExchange();
  return { keys: Object.keys(ex ?? {}).slice(0, 8) };
});

await step('api.markets().getMarkets()', async () => {
  const res = await client.api.markets().getMarkets();
  const list = Array.isArray(res) ? res : (res?.markets ?? Object.values(res ?? {}));
  const symbols = list.map((m) => m?.symbol).filter(Boolean);
  return { count: symbols.length, hasCarryMarkets: ['SOL', 'BTC', 'ETH', 'HYPE'].every((s) => symbols.includes(s)) };
});

await step('api.collateral().getAssets()', async () => {
  const res = await client.api.collateral().getAssets();
  const list = Array.isArray(res) ? res : (res?.assets ?? []);
  return { symbols: list.map((a) => a?.symbol).filter(Boolean) };
});

await step('api.candles().getCandlesV2("SOL", 1h, last 24h)', async () => {
  const now = Date.now();
  const page = await client.api.candles().getCandlesV2('SOL', { timeframe: '1h', from: now - 24 * 3600_000, to: now, limit: 48, includePartial: false });
  const bars = Array.isArray(page) ? page : (page?.bars ?? page?.candles ?? page?.data ?? []);
  return { bars: bars.length };
});

await step('exchange.ready() (metadata from API and RPC)', async () => {
  const meta = await client.exchange.ready();
  return { ok: Boolean(meta) };
});

// Instruction builders, in memory only, with throwaway random addresses.
const owner = await generateKeyPairSigner();
const agent = await generateKeyPairSigner();

await step('ixs.buildRegisterTrader (portfolio 1, cross), not sent', async () => {
  const ix = await client.ixs.buildRegisterTrader({ authority: owner.address, marginType: MarginType.Cross, traderPdaIndex: 1, traderSubaccountIndex: 0 });
  return { programAddress: ix?.programAddress ?? null, accounts: ix?.accounts?.length ?? null, dataBytes: ix?.data?.length ?? null };
}, 'G8-preview');

await step('ixs.buildDelegateTrader (portfolio 0, cross, to a random agent key), not sent', async () => {
  const ix = await client.ixs.buildDelegateTrader({ traderWallet: owner.address, traderPdaIndex: 0, traderSubaccountIndex: 0, newPositionAuthority: agent.address });
  const signers = (ix?.accounts ?? []).filter((a) => a?.role === 2 || a?.role === 3 || a?.isSigner).length;
  return { programAddress: ix?.programAddress ?? null, accounts: ix?.accounts?.length ?? null, signerAccounts: signers };
});

await step('ixs.buildRegisterTrader (portfolio 0, isolated sub-account 1, collateral sweep off), not sent', async () => {
  const ix = await client.ixs.buildRegisterTrader({ authority: owner.address, marginType: MarginType.Isolated, traderPdaIndex: 0, traderSubaccountIndex: 1, disableCollateralSweep: true });
  return { programAddress: ix?.programAddress ?? null, accounts: ix?.accounts?.length ?? null, dataBytes: ix?.data?.length ?? null };
}, 'G8-preview');

await step('ixs.buildDelegateTrader (portfolio 0, isolated sub-account 1 to a random agent key), not sent', async () => {
  const ix = await client.ixs.buildDelegateTrader({ traderWallet: owner.address, traderPdaIndex: 0, traderSubaccountIndex: 1, newPositionAuthority: agent.address });
  return { programAddress: ix?.programAddress ?? null, accounts: ix?.accounts?.length ?? null };
}, 'G8-preview');

const summary = {
  gate: 'G1',
  runtime: { node: process.version, platform: process.platform },
  sdk: '@ellipsis-labs/rise 0.12.1',
  rpc: RPC_URL.includes('api.mainnet-beta.solana.com') ? 'public mainnet RPC' : 'custom RPC (not printed)',
  passed: results.filter((r) => r.gate === 'G1').every((r) => r.ok),
  g8Preview: results.filter((r) => r.gate === 'G8-preview').map((r) => ({ step: r.step, ok: r.ok, error: r.error ?? null })),
  results,
};
console.log(JSON.stringify(summary, null, 2));
process.exitCode = summary.passed ? 0 : 1;
