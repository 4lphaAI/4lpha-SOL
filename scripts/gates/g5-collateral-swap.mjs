// Gate G5: a collateral swap signed by the DELEGATE (the agent key), USDC to the market's spot collateral inside
// the owner's main Phoenix account and back. Neutral Carry's entry leg is USDC -> spot (assetIn "quote").
//
// Phoenix builds the transaction (POST /v1/ix/swap, routed through Jupiter). Found 2026-12-03: that route answers
// 401 missing_bearer_token without a Phoenix API session, so the agent logs in first with a wallet signature over
// Phoenix's nonce message (off-chain, no transaction, moves nothing). Before anything is signed, the response goes
// through the SDK's own plan validation plus this gate's checks (lib/gate.mjs buildCheckedSwap): exact amount in,
// slippage within the request, capped compute budget, allowlisted programs only, one Phoenix instruction on the
// owner's trader account, the owner never a signer. A transaction that fails any check is never signed.
//
// Dry run (default): asks Phoenix for both legs (every market unless --market), runs the checks, lists the
// programs and lookup tables from the compiled bytes (the evidence for the G6 allowlist), simulates. Signs nothing
// and loads no key, except with --login: then the owner key (or the agent's, with --login-as=agent) is loaded ONLY
// to sign Phoenix's login message.
// Live (--live --market=SOL, the operator's go, 20 USDC or less): one swap in, then exactly the amount received
// (read on chain) swapped back. --swap-back swaps the market's whole spot balance back to USDC (cleanup).
// Needs G2 first: the main account delegated to the agent with position-authority swaps enabled.
//
// Usage: npm run gate:g5 -- [--market=SOL|BTC|ETH|HYPE] [--usdc=2] [--slippage-bps=50] [--login] [--login-as=owner|agent] [--swap-back] [--live]
import {
  MAIN_ACCOUNT,
  MAX_GATE_USDC_MICRO,
  banner,
  buildCheckedSwap,
  connections,
  errorText,
  installErrorGuard,
  openRun,
  parseArgs,
  parseUsdcMicro,
  partyLabel,
  phoenixWalletLogin,
  printSummary,
  readMainTrader,
  resolveParty,
  sendsSummary,
  signAndSendOnce,
  simulate,
  toJson,
  whitelistStatus,
} from './lib/gate.mjs';

installErrorGuard('G5');
const MARKETS = ['SOL', 'BTC', 'ETH', 'HYPE'];

const { live, opts, flags } = parseArgs(['market', 'usdc', 'slippage-bps', 'login-as'], ['login', 'swap-back']);
if (opts.market && !MARKETS.includes(opts.market)) throw new Error(`--market must be one of ${MARKETS.join(', ')}`);
if ((live || flags['swap-back']) && !opts.market) throw new Error('pass --market=SOL (or BTC, ETH, HYPE): live runs and --swap-back handle one market');
const markets = opts.market ? [opts.market] : MARKETS;
const amountMicro = parseUsdcMicro(opts.usdc ?? '2');
const slippageBps = Number(opts['slippage-bps'] ?? 50);
if (!Number.isInteger(slippageBps) || slippageBps < 1 || slippageBps > 100) throw new Error('--slippage-bps must be 1..100');

// The host is pinned whenever the agent key signs anything (live, or the login message with --login).
const { rpc, phoenix, rpcLabel } = connections({ withAuth: true, live: live || Boolean(flags.login) });
banner('G5', live, rpcLabel);
const run = openRun('G5', live ? 'live' : 'dry');
// Who logs in to Phoenix. Phoenix's docs (api/trader/build-spot-collateral-swap-transaction): "User callers must
// authenticate as the wallet named by `authority`; service accounts with the route scope may build for any
// authority." Logged in as the agent we got 403 "Not authorized to build swaps for this authority" (2026-12-03).
// So the gate logs in as the OWNER by default: the owner key signs ONLY Phoenix's login message (off-chain); the
// swap transaction is still signed by the agent and the fee payer only, and the checks refuse an owner signature.
// In the product the plane needs a Phoenix service account with the route scope instead (ask Phoenix).
const loginAs = opts['login-as'] ?? 'owner';
if (!['owner', 'agent'].includes(loginAs)) throw new Error('--login-as must be owner or agent');
const needLogin = live || Boolean(flags.login);
const owner = await resolveParty('owner', { live: needLogin && loginAs === 'owner' });
const agent = await resolveParty('agent', { live: live || (needLogin && loginAs === 'agent') });
const feePayerParty = (await resolveParty('feePayer', { live, required: false })) ?? agent;
if (owner.throwaway && live) throw new Error('live mode needs the owner address (the owner key signs only the Phoenix login message)');
if ([agent.address, feePayerParty.address].includes(owner.address)) throw new Error('the agent and fee payer must differ from the owner');
run.inputs = {
  markets, amountMicro, slippageBps, swapBack: Boolean(flags['swap-back']), login: live || Boolean(flags.login),
  owner: partyLabel(owner), agent: partyLabel(agent), feePayer: partyLabel(feePayerParty),
};
run.whitelist = { owner: await whitelistStatus(phoenix, owner.address), agent: await whitelistStatus(phoenix, agent.address) };
if (needLogin) {
  run.phoenixLogin = { as: loginAs, ...(await phoenixWalletLogin(phoenix, loginAs === 'owner' ? owner.signer : agent.signer)) };
  if (!run.phoenixLogin.ok && live) throw new Error(`Phoenix login as the ${loginAs} failed: ${toJson(run.phoenixLogin.attempts)}`);
}

// The live registry decides each market's collateral asset (CLAUDE.md "Collateral facts come from the live registry").
const registry = await phoenix.api.collateral().getAssets();
const assets = (Array.isArray(registry) ? registry : registry.assets ?? []).filter((a) => a.spot?.isActive);
function assetFor(market) {
  const a = assets.find((x) => x.spot?.perpMarketSymbol === market);
  if (!a) throw new Error(`no active collateral asset for ${market} in the live registry`);
  return { symbol: a.symbol, assetIndex: a.assetIndex, decimals: a.decimals, swapAsset: a.spot.mint ? { spot: a.spot.mint } : 'sol' };
}

const before = await readMainTrader(rpc, owner.address);

/** The market's mark price (USD per unit), refused when older than 5 minutes: the independent price for the checks. */
async function markUsd(market) {
  const st = await phoenix.api.markets().getLatestMarketStats(market);
  const age = Date.now() - Number(st.timestamp_ms);
  if (!(age >= -60_000 && age <= 5 * 60_000) || !(Number(st.mark_price) > 0)) throw new Error(`no fresh mark price for ${market}`);
  return Number(st.mark_price);
}
/** Fair output in atoms at the mark: USDC -> asset when buying, asset -> USDC (micro) when selling. */
function fairOut({ buying, amountAtoms, mark, decimals }) {
  return buying
    ? Math.floor((Number(amountAtoms) / 1e6 / mark) * 10 ** decimals)
    : Math.floor((Number(amountAtoms) / 10 ** decimals) * mark * 1e6);
}

function swap({ assetIn, assetOut, amountAtoms, fairExpectedOutAtoms = null }) {
  const amount = Number(amountAtoms);
  if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('swap amount out of range');
  return buildCheckedSwap({
    fairExpectedOutAtoms,
    rpc,
    phoenix,
    owner: owner.address,
    agent: agent.address,
    feePayer: feePayerParty.address,
    traderAddress: before.traderAddress,
    request: {
      authority: owner.address,
      positionAuthority: agent.address,
      assetIn,
      assetOut,
      amountAtoms: amount,
      traderPdaIndex: MAIN_ACCOUNT.traderPdaIndex,
      traderSubaccountIndex: MAIN_ACCOUNT.traderSubaccountIndex,
      feePayer: feePayerParty.address,
      slippageBps,
      transactionVersion: 0,
    },
  });
}

run.markets = {};
if (!live) {
  for (const market of markets) {
    const entry = (run.markets[market] = {});
    try {
      const asset = assetFor(market);
      entry.asset = asset;
      const mark = await markUsd(market);
      entry.markUsd = mark;
      const buy = await swap({ assetIn: 'quote', assetOut: asset.swapAsset, amountAtoms: amountMicro, fairExpectedOutAtoms: fairOut({ buying: true, amountAtoms: amountMicro, mark, decimals: asset.decimals }) });
      entry.usdcToSpot = buy.report ?? { error: buy.error, sdk: buy.sdk };
      if (buy.tx) entry.usdcToSpot.simulation = { ...(await simulate(rpc, buy.tx)), meaningful: !owner.throwaway };
      if (buy.payload?.minAmountOutAtoms) {
        const backAtoms = BigInt(buy.payload.minAmountOutAtoms);
        const back = await swap({ assetIn: asset.swapAsset, assetOut: 'quote', amountAtoms: backAtoms, fairExpectedOutAtoms: fairOut({ buying: false, amountAtoms: backAtoms, mark, decimals: asset.decimals }) });
        entry.spotToUsdc = back.report ?? { error: back.error, sdk: back.sdk };
        if (back.tx) entry.spotToUsdc.simulation = { ...(await simulate(rpc, back.tx)), meaningful: false, note: 'the account holds no spot before the first leg lands' };
      }
    } catch (err) {
      entry.error = errorText(err);
    }
  }
  run.verdict = verdictText();
  finish();
} else {
  try {
    await goLive(markets[0]);
  } catch (err) {
    stop(`unexpected error: ${errorText(err)}. Sends: ${sendsSummary(run)}. If the first leg landed, spot collateral may be in the account: run "npm run gate:g5 -- --market=${markets[0]} --swap-back --live".`);
  }
}

async function goLive(market) {
  const asset = assetFor(market);
  const entry = (run.markets[market] = { asset });
  entry.stateBefore = brief(before, asset);
  if (!before.exists) return stop('no trader account: run G2 first');
  if (before.positionAuthority !== agent.address) return stop('the main account is not delegated to this agent key: run G2 first');
  if (before.disablePositionAuthoritySwap) return stop('position-authority swaps are disabled on this account (G2 with --strategy=neutral-carry enables them)');

  const mark = await markUsd(market);
  entry.markUsd = mark;
  let mid = before;
  if (!flags['swap-back']) {
    // Leg 1: USDC -> spot.
    const buy = await swap({ assetIn: 'quote', assetOut: asset.swapAsset, amountAtoms: amountMicro, fairExpectedOutAtoms: fairOut({ buying: true, amountAtoms: amountMicro, mark, decimals: asset.decimals }) });
    entry.usdcToSpot = buy.report ?? { error: buy.error, sdk: buy.sdk };
    if (!buy.ok) return stop('the USDC -> spot transaction failed a check; nothing signed (see usdcToSpot.checks)');
    entry.usdcToSpot.simulation = await simulate(rpc, buy.tx);
    if (!entry.usdcToSpot.simulation.ok) return stop('USDC -> spot failed in simulation; nothing sent');
    const s1 = await signAndSendOnce(rpc, run, { label: `${market} usdc->spot`, tx: buy.tx, lastValidBlockHeight: BigInt(buy.payload.lastValidBlockHeight ?? 0), signers: [agent.signer, feePayerParty.signer] });
    if (s1.status !== 'confirmed') return stop(`USDC -> spot ${s1.status}; nothing more sent. Check Solscan before any retry; if it landed, use --swap-back.`);
    mid = await readMainTrader(rpc, owner.address, { minContextSlot: s1.slot });
    entry.stateMid = brief(mid, asset);
    entry.receivedAtoms = spotBalance(mid, asset) - spotBalance(before, asset); // code-built from chain state
    entry.receivedAtLeastMinimum = entry.receivedAtoms >= BigInt(buy.payload.minAmountOutAtoms);
    if (entry.receivedAtoms <= 0n) return stop('no spot collateral received; stopping before the swap back');
  }

  // Leg 2: spot -> USDC: exactly what leg 1 received, or with --swap-back the whole spot balance.
  const sellAtoms = flags['swap-back'] ? spotBalance(mid, asset) : entry.receivedAtoms;
  if (sellAtoms <= 0n) return stop(`no ${asset.symbol} collateral in the account; nothing to swap back`);
  const sellFairMicro = fairOut({ buying: false, amountAtoms: sellAtoms, mark, decimals: asset.decimals });
  // The 20 USDC rule covers the swap back too (10 % headroom for price moves since leg 1).
  if (BigInt(sellFairMicro) > (MAX_GATE_USDC_MICRO * 11n) / 10n) return stop(`the ${asset.symbol} balance is worth about ${(sellFairMicro / 1e6).toFixed(2)} USDC, above the gate cap; swap it on phoenix.trade instead`);
  const back = await swap({ assetIn: asset.swapAsset, assetOut: 'quote', amountAtoms: sellAtoms, fairExpectedOutAtoms: sellFairMicro });
  entry.spotToUsdc = back.report ?? { error: back.error, sdk: back.sdk };
  if (!back.ok) return stop('the spot -> USDC transaction failed a check; nothing signed. The spot collateral stays in the account.');
  entry.spotToUsdc.simulation = await simulate(rpc, back.tx);
  if (!entry.spotToUsdc.simulation.ok) return stop('spot -> USDC failed in simulation; nothing sent. The spot collateral stays in the account.');
  const s2 = await signAndSendOnce(rpc, run, { label: `${market} spot->usdc`, tx: back.tx, lastValidBlockHeight: BigInt(back.payload.lastValidBlockHeight ?? 0), signers: [agent.signer, feePayerParty.signer] });
  if (s2.status !== 'confirmed') return stop(`spot -> USDC ${s2.status}. Check Solscan before any retry.`);

  const after = await readMainTrader(rpc, owner.address, { minContextSlot: s2.slot });
  entry.stateAfter = brief(after, asset);
  entry.roundTripQuoteLotDelta = after.quoteLotCollateral - before.quoteLotCollateral;
  const quoteFromLeg2 = after.quoteLotCollateral - mid.quoteLotCollateral; // quote lots = micro-USDC
  run.checks = {
    ...(flags['swap-back'] ? {} : { receivedAtLeastMinimum: entry.receivedAtLeastMinimum }),
    spotBackToStart: spotBalance(after, asset) === (flags['swap-back'] ? 0n : spotBalance(before, asset)),
    quoteFromLeg2AtLeastMinimum: quoteFromLeg2 >= BigInt(back.payload.minAmountOutAtoms),
    positionAuthorityStillAgent: after.positionAuthority === agent.address,
  };
  run.passed = Object.values(run.checks).every(Boolean);
  run.verdict = `${verdictText()}\nLive ${market}${flags['swap-back'] ? ' (swap back)' : ''}: ${run.passed ? 'PASSED' : 'CHECK FAILED'}; quote collateral changed by ${entry.roundTripQuoteLotDelta} micro-USDC overall.`;
  finish();
}

function spotBalance(state, asset) {
  return state.spotCollaterals?.find((s) => s.assetIndex === asset.assetIndex)?.balance ?? 0n;
}

function brief(state, asset) {
  if (!state.exists) return { exists: false };
  return {
    positionAuthority: state.positionAuthority,
    disablePositionAuthoritySwap: state.disablePositionAuthoritySwap,
    quoteLotCollateral: state.quoteLotCollateral,
    spotAtoms: spotBalance(state, asset),
  };
}

function verdictText() {
  const lines = [];
  for (const [market, e] of Object.entries(run.markets)) {
    if (e.error) { lines.push(`${market}: ${e.error.split('\n')[0]}`); continue; }
    for (const [leg, r] of [['usdc->spot', e.usdcToSpot], ['spot->usdc', e.spotToUsdc]]) {
      if (!r) continue;
      if (r.error) {
        const hint = /missing_bearer_token|401|auth session/i.test(r.error) ? ' (needs a Phoenix API session: rerun with --login)' : '';
        lines.push(`${market} ${leg}: not built${hint}: ${r.error.split('\n')[0]}`);
        continue;
      }
      const failed = Object.entries(r.checks).filter(([, v]) => !v).map(([k]) => k);
      lines.push(`${market} ${leg}: checks ${failed.length ? `FAILED (${failed.join(', ')})` : 'all passed'}, programs ${r.programs.length}, lookup tables ${r.lookupTables.length}, simulation ${r.simulation?.ok ? 'ok' : `failed${r.simulation?.meaningful === false ? ' (not meaningful)' : ''}`}`);
    }
  }
  return lines.join('\n');
}

function stop(reason) {
  run.stopped = reason;
  run.verdict = `${verdictText()}\nLive run stopped: ${reason}`;
  finish();
  process.exitCode = 1;
}

function finish() {
  run.finishedAt = new Date().toISOString();
  run.save();
  printSummary(run, [
    ...(run.phoenixLogin ? [`Phoenix login as the ${run.phoenixLogin.as ?? "agent"}: ${run.phoenixLogin.ok ? `ok (${run.phoenixLogin.signatureEncoding})` : 'FAILED'}`] : []),
    ...(run.checks ? [`checks: ${Object.entries(run.checks).map(([k, v]) => `${k} ${v ? 'ok' : 'FAILED'}`).join(', ')}`] : []),
  ]);
}
