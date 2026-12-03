// Gate G3b (manual trading, docs/specs/manual-trade.md on plane/manual-trade): orders, cancels and closes signed by
// the OWNER (as Solflare would), in the owner's main account. The agent key is never used.
//
// Steps, each its own owner-signed transaction (fee payer the owner), each simulated before it is sent:
//   1. limit:   a resting limit BUY of one lot at --limit-pct below the mark (inside the plane's 10 % fat-finger guard)
//   2. market:  a market SELL of one lot (an IOC limit at the mark minus --slippage-bps) with an attached reduce-only
//               stop-loss trigger (position conditional order, 100 %) at +--stop-pct over the mark
//   3. cancel:  the resting limit order, by its id from Phoenix's trader state (cancel-all for the market if the id
//               cannot be read)
//   4. close:   a reduce-only market BUY of the exact position read on chain
//   5. cancel-stop: the new stop, by its index read on chain
// For every step the record holds the exact instruction template, the programs (they fill `expected.programs` for
// the web app's check) and, from the simulation, the owner wallet's SOL and USDC change: the spec's check 2 says an
// order moves nothing out of the wallet but the network fee.
//
// The spec's two questions, answered by SIMULATION (nothing signed or sent, in dry and live runs alike):
//   Q1  is an owner-signed order accepted while position_authority is delegated to another key?
//       (simulated as DelegateTrader to a random key, then the owner's order, in one transaction; or the order alone
//       when the account is already delegated)
//   Q2  does routing an owner-signed order through a Flight builder need a one-time approval signed by the owner?
//       (simulated with a builder registered inside the simulation at 10 bps, the highest fee Flight accepted in G4)
//
// Dry run (default): builds everything for GATE_OWNER_ADDRESS, measures, simulates step 1 and the two questions.
// Loads no key, signs nothing. Live (--live, the operator's go): the owner key signs and sends each step once; one
// lot of notional (capped at 20 USDC in code). --cleanup: cancels every order and stop in the market and closes any
// position (owner-signed), for a run that stopped half way.
//
// --via-builder routes the orders through 4lpha's Flight builder (FLIGHT_BUILDER_AUTHORITY, its registered fee, never a
// fee override), as the spec wants for real orders, so the recorded programs include Flight.
//
// Usage: npm run gate:g3b -- [--market=SOL] [--limit-pct=8] [--stop-pct=25] [--slippage-bps=50] [--cu-price=100000]
//                            [--via-builder] [--cleanup] [--live]
import { randomBytes } from 'node:crypto';
import {
  MarginType,
  OrderFlags,
  Side,
  buildCancelConditionalOrderIx,
  buildTakeProfitStopLossTriggerOrders,
  createPhoenixClient,
  flight,
  getAssociatedTokenAccountAddress,
  getPhoenixConditionalOrdersAddress,
  orderPriceUsdToTicksWithMarketParams,
} from '@ellipsis-labs/rise';
import { address, getAddressDecoder } from '@solana/kit';
import {
  MAIN_ACCOUNT,
  MAX_GATE_USDC_MICRO,
  USDC_MINT,
  banner,
  compileV0,
  computeBudgetIxs,
  connections,
  errorText,
  installErrorGuard,
  instructionTemplate,
  latestBlockhash,
  measure,
  openRun,
  parseArgs,
  parseCuPrice,
  partyLabel,
  printSummary,
  programIds,
  readMainTrader,
  resolveParty,
  sendsSummary,
  signAndSendOnce,
  signerAddresses,
  simulateDetailed,
  systemTransferIx,
  unitLimitFrom,
} from './lib/gate.mjs';

installErrorGuard('G3b');
const MARKETS = ['SOL', 'BTC', 'ETH', 'HYPE'];
const { live, opts, flags } = parseArgs(['market', 'limit-pct', 'stop-pct', 'slippage-bps', 'cu-price'], ['cleanup', 'via-builder']);
const symbol = opts.market ?? 'SOL';
if (!MARKETS.includes(symbol)) throw new Error(`--market must be one of ${MARKETS.join(', ')}`);
const limitPct = Number(opts['limit-pct'] ?? 8);
if (!(limitPct >= 2 && limitPct <= 10)) throw new Error('--limit-pct must be 2..10 (the plane refuses limit prices more than 10 % from the mark)');
const stopPct = Number(opts['stop-pct'] ?? 25);
if (!(stopPct >= 5 && stopPct <= 50)) throw new Error('--stop-pct must be 5..50');
const slippageBps = Number(opts['slippage-bps'] ?? 50);
if (!Number.isInteger(slippageBps) || slippageBps < 10 || slippageBps > 300) throw new Error('--slippage-bps must be 10..300 (the ticket range)');
const cuPrice = parseCuPrice(opts['cu-price']);
const cleanupMode = Boolean(flags.cleanup);

const { rpc, phoenix, rpcLabel } = connections({ live });
banner('G3b', live, rpcLabel);
const run = openRun('G3b', `${live ? 'live' : 'dry'}${cleanupMode ? '-cleanup' : ''}`);
const owner = await resolveParty('owner', { live });
await phoenix.exchange.ready();

const market = await phoenix.api.markets().getMarket(symbol);
const stats = await phoenix.api.markets().getLatestMarketStats(symbol);
const statsAgeMs = Date.now() - Number(stats.timestamp_ms);
const statsFresh = statsAgeMs >= -60_000 && statsAgeMs <= 5 * 60_000;
if (!statsFresh && !cleanupMode) throw new Error(`market stats are ${Math.round(statsAgeMs / 1000)} s old; refusing to price orders`);
const mark = Number(stats.mark_price);
if (!(mark > 0)) throw new Error('no mark price');
const marketParams = { tickSize: market.tickSize, baseLotsDecimals: market.baseLotsDecimals };
const baseUnits = 10 ** -market.baseLotsDecimals;
const lot = 1n;
if (BigInt(Math.ceil(baseUnits * mark * 1e6)) > MAX_GATE_USDC_MICRO) throw new Error('one lot is above the 20 USDC gate cap');
const account = { traderPdaIndex: MAIN_ACCOUNT.traderPdaIndex, traderSubaccountIndex: MAIN_ACCOUNT.traderSubaccountIndex };
const prices = {
  limitBuyUsd: (mark * (1 - limitPct / 100)).toFixed(6),
  marketSellLimitUsd: (mark * (1 - slippageBps / 10_000)).toFixed(6),
  stopTriggerUsd: (mark * (1 + stopPct / 100)).toFixed(6),
  closeBuyLimitUsd: (mark * (1 + slippageBps / 10_000) * 1.05).toFixed(6),
};
run.inputs = { symbol, cleanupMode, mark, statsAgeMs, baseUnits, limitPct, stopPct, slippageBps, cuPrice, prices, owner: partyLabel(owner) };

const builderAuthority = process.env.FLIGHT_BUILDER_AUTHORITY ? address(process.env.FLIGHT_BUILDER_AUTHORITY.trim()) : null;
const viaBuilder = Boolean(flags['via-builder']);
if (viaBuilder && !builderAuthority) throw new Error('--via-builder needs FLIGHT_BUILDER_AUTHORITY (4lpha\'s registered Flight builder) in .env');
const orderClient = viaBuilder
  ? createPhoenixClient({
    apiUrl: process.env.PHOENIX_API_URL || 'https://perp-api.phoenix.trade',
    rpcUrl: process.env.GATE_RPC_URL || process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
    exchangeMetadata: { stream: false }, ws: false, flight: { builderAuthority }, // registered fee only: no override
  })
  : phoenix;
if (viaBuilder) await orderClient.exchange.ready();
run.inputs.viaBuilder = viaBuilder ? builderAuthority : false;
if (!statsFresh) run.warning = 'market stats are stale: the close price limit uses them with a 5 % margin';

const before = await readMainTrader(rpc, owner.address);
run.stateBefore = brief(before);
const conditionalOrders = await getPhoenixConditionalOrdersAddress({ traderAccount: before.traderAddress });
const ownerUsdcAta = await getAssociatedTokenAccountAddress(owner.address, USDC_MINT);

// ---- builders (owner signs everything; payer the owner) ----
const budget = (unitLimit = 400_000) => computeBudgetIxs({ unitLimit, microLamportsPerUnit: cuPrice }).map((ix, i) => ({ ix, label: { kind: i ? 'setComputeUnitPrice' : 'setComputeUnitLimit', named: {} } }));
const placeIOC = async (side, limitUsd, flagsValue = null, client = orderClient) => client.ixs.buildPlaceMarketOrder({
  authority: owner.address, symbol, ...account,
  orderPacket: await client.ixs.orderPackets.buildMarketOrderPacket({ symbol, side, baseUnits, priceLimitUsd: limitUsd, ...(flagsValue === null ? {} : { orderFlags: flagsValue }) }),
});
let limitTicks = null; // the exact price of our resting order, to cancel that order and no other
async function stepLimit() {
  const orderPacket = await orderClient.ixs.orderPackets.buildLimitOrderPacket({ symbol, side: Side.Bid, priceUsd: prices.limitBuyUsd, baseUnits });
  limitTicks = String(orderPacket.priceInTicks);
  return [{ ix: await orderClient.ixs.buildPlaceLimitOrder({ authority: owner.address, symbol, orderPacket, ...account }), label: { kind: 'placeLimitOrder', named: { side: 'buy', priceUsd: prices.limitBuyUsd } } }];
}
async function stepMarketWithStop() {
  const items = [];
  const exists = (await rpc.getAccountInfo(conditionalOrders, { encoding: 'base64', commitment: 'confirmed' }).send()).value;
  if (!exists) items.push({ ix: await phoenix.ixs.buildCreateConditionalOrdersAccount({ authority: owner.address, payer: owner.address, ...account }), label: { kind: 'createConditionalOrdersAccount', named: {} } });
  items.push({ ix: await placeIOC(Side.Ask, prices.marketSellLimitUsd), label: { kind: 'placeMarketOrder', named: { side: 'sell' } } });
  const triggers = buildTakeProfitStopLossTriggerOrders({ primarySide: Side.Ask, stopLossPrice: orderPriceUsdToTicksWithMarketParams(prices.stopTriggerUsd, marketParams, Side.Bid), slippageBps: 500 });
  items.push({ ix: await orderClient.ixs.buildPlacePositionConditionalOrder({ authority: owner.address, payer: owner.address, symbol, ...triggers, sizePercent: 100, ...account }), label: { kind: 'placePositionConditionalStop', named: {} } });
  return items;
}
async function stepCancelOrder(found) {
  if (found) {
    return [{ ix: await phoenix.ixs.buildCancelOrdersById({ authority: owner.address, symbol, orders: [{ priceInTicks: found.priceTicks, orderSequenceNumber: found.orderSequenceNumber }], ...account }), label: { kind: 'cancelOrdersById', named: {} } }];
  }
  return [{ ix: await phoenix.ixs.buildCancelAll({ authority: owner.address, symbol, ...account }), label: { kind: 'cancelAll', named: {} } }];
}
async function stepClose(signedLots) {
  const isShort = signedLots < 0n;
  const units = Number(isShort ? -signedLots : signedLots) / 10 ** market.baseLotsDecimals;
  const limitUsd = isShort ? prices.closeBuyLimitUsd : (mark * (1 - slippageBps / 10_000) * 0.95).toFixed(6);
  const orderPacket = await orderClient.ixs.orderPackets.buildMarketOrderPacket({ symbol, side: isShort ? Side.Bid : Side.Ask, baseUnits: units, priceLimitUsd: limitUsd, orderFlags: OrderFlags.ReduceOnly });
  return [{ ix: await orderClient.ixs.buildPlaceMarketOrder({ authority: owner.address, symbol, orderPacket, ...account }), label: { kind: 'placeMarketOrderReduceOnly', named: { side: isShort ? 'buy' : 'sell' } } }];
}
const stepCancelStop = (index) => [{
  ix: buildCancelConditionalOrderIx({ traderAccount: before.traderAddress, traderWallet: owner.address, orderbook: market.marketPubkey, traderConditionalOrders: conditionalOrders, conditionalOrderIndex: index, disableFirst: true, disableSecond: true }),
  label: { kind: 'cancelConditionalOrder', named: { index } },
}];

// ---- simulation with the owner wallet's SOL and USDC change (spec check 2) ----
async function walletDelta(items) {
  const unitLimit = 400_000;
  const tx = compileV0({ feePayer: owner.address, instructions: [...budget(unitLimit), ...items].map((i) => i.ix) }).tx;
  // Before: the wallet's SOL, whether the conditional orders account exists, and EVERY token account of the owner.
  const lamportsBefore = BigInt((await rpc.getBalance(owner.address, { commitment: 'confirmed' }).send()).value);
  const condBefore = (await rpc.getAccountInfo(conditionalOrders, { encoding: 'base64', commitment: 'confirmed' }).send()).value;
  const tokenAccounts = (await rpc.getTokenAccountsByOwner(owner.address, { programId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA' }, { encoding: 'jsonParsed', commitment: 'confirmed' }).send()).value
    .map((a) => ({ address: a.pubkey, amount: BigInt(a.account.data.parsed.info.tokenAmount.amount) }));
  const sim = await simulateDetailed(rpc, tx, { accounts: [owner.address, conditionalOrders, ...tokenAccounts.map((t) => t.address)] });
  const out = { ok: sim.ok, failedIndex: sim.failedIndex, errorName: sim.failure?.errorName ?? (typeof sim.err === 'string' ? sim.err : null), logs: sim.ok ? undefined : sim.logs };
  if (sim.ok) {
    // Tokens: no token account of the owner may change (the spec says an order moves no tokens).
    out.walletTokensUnchanged = tokenAccounts.every((t, i) => sim.accounts[2 + i] && sim.accounts[2 + i].readBigUInt64LE(64) === t.amount);
    out.tokenAccountsChecked = tokenAccounts.length;
    // SOL: only the rent of an account the order creates (the conditional orders account on the first stop) and,
    // if the simulated state includes it, the fee. Anything else fails the step.
    const rent = !condBefore && sim.accountLamports[1] ? sim.accountLamports[1] : 0n;
    const fee = 5_000n + (BigInt(unitLimit) * BigInt(cuPrice) + 999_999n) / 1_000_000n;
    const delta = sim.accountLamports[0] === null || sim.accountLamports[0] === undefined ? null : sim.accountLamports[0] - lamportsBefore;
    out.walletLamportsDelta = delta;
    out.rentForCreatedAccounts = rent;
    out.walletSolAsExpected = delta === null ? null : delta === -rent || delta === -(rent + fee);
  }
  return out;
}

function describe(items) {
  const m = measure(owner.address, items.map((i) => i.ix));
  return { bytes: m.bytes, headroom: m.headroom, fits: m.fits, signers: m.signers, programs: m.tx ? programIds(m.tx) : [], instructions: items.map((i) => i.label.kind), ownerOnlySigner: (m.signers ?? []).length === 1 && m.signers[0] === owner.address };
}
const templateOf = (items) => {
  const { tx } = compileV0({ feePayer: owner.address, instructions: items.map((i) => i.ix) });
  return { programs: programIds(tx), feePayer: owner.address, signers: signerAddresses(tx), instructions: instructionTemplate(tx, items.map((i) => i.label)) };
};

// ---- the two questions (simulation only) ----
async function questionDelegated() {
  const order = { ix: await placeIOC(Side.Ask, prices.marketSellLimitUsd), label: { kind: 'placeMarketOrder', named: { side: 'sell' } } };
  const items = [{ ix: await phoenix.ixs.buildDelegateTrader({ traderWallet: owner.address, ...account, newPositionAuthority: getAddressDecoder().decode(randomBytes(32)) }), label: { kind: 'delegateTrader', named: {} } }, order];
  const sim = await simulateDetailed(rpc, compileV0({ feePayer: owner.address, instructions: [...budget(1_400_000), ...items].map((i) => i.ix) }).tx);
  const orderIndex = 2 + items.length - 1;
  return {
    setup: 'DelegateTrader to a random key, then the owner-signed order, in one simulated transaction',
    accepted: sim.ok,
    ...(sim.ok ? {} : { failedAt: sim.failedIndex === orderIndex ? 'the order' : sim.failedIndex === null ? 'transaction' : 'setup', errorName: sim.failure?.errorName ?? (typeof sim.err === 'string' ? sim.err : null), logs: sim.logs }),
    meaningful: !owner.throwaway && before.exists,
  };
}
async function questionFlightApproval() {
  // 4lpha's registered builder (FLIGHT_BUILDER_AUTHORITY, a public address) when set; otherwise a builder registered
  // inside the simulation (whose fresh trader cannot receive the fee: see below).
  const realBuilder = process.env.FLIGHT_BUILDER_AUTHORITY ? address(process.env.FLIGHT_BUILDER_AUTHORITY.trim()) : null;
  const builder = realBuilder ?? getAddressDecoder().decode(randomBytes(32));
  const setup = realBuilder ? [] : [
    { ix: systemTransferIx(owner.address, builder, 50_000_000n), label: { kind: 'fundBuilder (sim only)', named: {} } },
    { ix: await phoenix.ixs.buildRegisterTrader({ authority: builder, marginType: MarginType.Cross, ...account }), label: { kind: 'registerBuilderTrader (sim only)', named: {} } },
    { ix: await flight.buildRegisterBuilderIx({ traderAuthority: builder, feeBps: 10n }), label: { kind: 'registerBuilder 10 bps (sim only)', named: {} } },
  ];
  const c = createPhoenixClient({
    apiUrl: process.env.PHOENIX_API_URL || 'https://perp-api.phoenix.trade',
    rpcUrl: process.env.GATE_RPC_URL || process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
    exchangeMetadata: { stream: false }, ws: false, flight: { builderAuthority: builder },
  });
  await c.exchange.ready();
  const wrapped = { ix: await placeIOC(Side.Ask, prices.marketSellLimitUsd, null, c), label: { kind: 'flightProxyMarketOrder', named: { side: 'sell' } } };
  if (wrapped.ix.programAddress !== flight.FLIGHT_PROGRAM_ADDRESS) return { accepted: null, reason: 'the order was not wrapped by Flight', meaningful: false };
  const setupSim = await simulateDetailed(rpc, compileV0({ feePayer: owner.address, instructions: [...budget(1_400_000), ...setup].map((i) => i.ix) }).tx);
  if (!setupSim.ok && setup.length) return { accepted: null, reason: 'the in-simulation builder could not be registered', errorName: setupSim.failure?.errorName ?? null, meaningful: false };
  const sim = await simulateDetailed(rpc, compileV0({ feePayer: owner.address, instructions: [...budget(1_400_000), ...setup, wrapped].map((i) => i.ix) }).tx);
  const outOfCompute = !sim.ok && (sim.allLogs ?? []).some((l) => /exceeded CUs meter|compute units/i.test(l) && /exceeded/i.test(l));
  // Seen 2026-12-03: the order itself executes, then the builder-fee transfer into the builder's trader fails because
  // a freshly registered trader lacks the DepositCollateral capability. That is about the BUILDER's account, not an
  // approval by the owner.
  // The order's own instruction must have finished (position added) before the fee leg (Transfer Collateral) began,
  // and the DepositCollateral denial must come in that fee leg.
  const logs = sim.allLogs ?? [];
  const iAdded = logs.findIndex((l) => /Successfully added position/.test(l));
  const iFee = logs.findIndex((l, i) => i > iAdded && /Transfer Collateral/.test(l));
  const iDenied = logs.findIndex((l, i) => i > iFee && /Capability DepositCollateral/.test(l));
  const builderCannotReceive = !sim.ok && sim.failure?.errorName === 'TraderCapabilityDenied' && iAdded >= 0 && iFee > iAdded && iDenied > iFee;
  const programsOfWrapped = programIds(compileV0({ feePayer: owner.address, instructions: [...budget(), wrapped].map((i) => i.ix) }).tx);
  return {
    accepted: sim.ok,
    answer: sim.ok
      ? (realBuilder
        ? 'no approval instruction or signature needed: the owner-signed order went through 4lpha\'s builder at its registered fee (at 0 bps the fee leg does not run, so it is unverified until the fee is set)'
        : 'no approval instruction or signature needed: the owner-signed wrapped order went through, fee leg included')
      : outOfCompute ? 'not answered: the simulation ran out of compute units'
      : builderCannotReceive ? 'no approval was required up to the fee leg: the owner-signed order executed, then the builder-fee transfer failed on a trader without the DepositCollateral capability (most likely the fresh builder trader); the fee leg itself is unverified'
      : `the wrapped order failed (${sim.failure?.errorName ?? 'see logs'}): an approval may be needed, or another cause`,
    sdkNote: 'Rise 0.12.1 has no Flight approval instruction: its Flight builders are OnboardTrader, ProxyInstruction, RegisterBuilder, SetOnboarderSigner and UpdateFee',
    ...(builderCannotReceive ? { ownerApprovalNeeded: false, builderNeedsDepositCapability: true } : {}),
    ...(sim.ok ? {} : { errorName: sim.failure?.errorName ?? (typeof sim.err === 'string' ? sim.err : null), logs: sim.logs }),
    builder: realBuilder ? `4lpha's registered builder ${realBuilder}` : 'a builder registered inside the simulation (10 bps)',
    wrappedOrderPrograms: programsOfWrapped,
    meaningful: !owner.throwaway && before.exists,
  };
}

// ---- dry: build, measure, simulate the first step and the questions ----
if (!cleanupMode) {
  const limitItems = [...budget(), ...(await stepLimit())];
  const marketItems = [...budget(), ...(await stepMarketWithStop())];
  run.steps = {
    limit: { ...describe(limitItems), template: templateOf(limitItems) },
    market: { ...describe(marketItems), template: templateOf(marketItems) },
    cancel: describe([...budget(), ...(await stepCancelOrder(null))]),
    close: describe([...budget(), ...(await stepClose(-lot))]),
    cancelStop: describe([...budget(), ...stepCancelStop(1)]),
  };
  run.steps.limit.simulation = await walletDelta(limitItems.slice(2));
}
run.questions = { ownerOrderWhileDelegated: await questionDelegated(), flightBuilderApproval: await questionFlightApproval() };

if (!live) {
  run.verdict = verdict();
  finish();
} else {
  try {
    await (cleanupMode ? goCleanup() : goLive());
  } catch (err) {
    stop(`unexpected error: ${errorText(err)}. Sends: ${sendsSummary(run)}. Orders, a position or a stop may be open: run "npm run gate:g3b -- --market=${symbol} --cleanup --live".`);
  }
}

async function goLive() {
  if (!before.exists) return stop('no trader account: run G2 first');
  if (before.positions.length > 0) return stop('the main account holds a position: run --cleanup first');
  if (before.occupiedConditionalOrderIndices.length > 0) return stop('the main account holds conditional orders: run --cleanup first');
  const existing = await openOrders();
  if (existing === null) return stop('cannot read the open orders from Phoenix\'s trader state; nothing sent');
  if (existing.length > 0) return stop('the market already has open orders: run --cleanup first, so the cancel step can only hit this run\'s order');
  for (const k of Object.keys(run.steps)) if (!run.steps[k].fits || !run.steps[k].ownerOnlySigner) return stop(`step ${k} does not fit or is not signed by the owner alone; nothing sent`);
  if (!run.steps.limit.simulation.ok) return stop(`the limit order failed in simulation (${run.steps.limit.simulation.errorName ?? 'see logs'})${before.positionAuthority !== owner.address ? '; the account is delegated: revoke first (gate:g7 --revoke-only)' : ''}; nothing sent`);

  // 1. limit order
  let r = await sendStep('limit', await stepLimit());
  if (r.status !== 'confirmed') return stop(`limit ${r.status}; nothing more sent. Check Solscan; then --cleanup.`);
  const found = await findRestingOrder();
  run.steps.limit.restingOrder = found ?? 'not visible in Phoenix trader state within 20 s';

  // 2. market order with the stop
  r = await sendStep('market', await stepMarketWithStop());
  if (r.status !== 'confirmed') return stop(`market ${r.status}; the limit order is still resting: run --cleanup.`);
  const mid = await readMainTrader(rpc, owner.address, { minContextSlot: r.slot });
  const pos = mid.positions.find((p) => p.assetId === String(market.assetId));
  const newStops = mid.occupiedConditionalOrderIndices.filter((i) => !before.occupiedConditionalOrderIndices.includes(i));
  run.afterMarket = { position: pos ?? null, newStopIndices: newStops };

  // 3. close first (so nothing else can leave the short open), 4. cancel the limit order, 5. cancel the stop
  let lastSlot = r.slot;
  if (pos) {
    r = await sendStep('close', await stepClose(pos.baseLots));
    if (r.status !== 'confirmed') return stop(`close ${r.status}: a short of ${-pos.baseLots} lots, its stop and the resting limit BUY may all be open: run --cleanup.`);
    lastSlot = r.slot;
  }
  r = await sendStep('cancel', await stepCancelOrder(found));
  if (r.status !== 'confirmed') return stop(`cancel ${r.status}: the resting limit BUY and the stop may be open: run --cleanup.`);
  lastSlot = r.slot;
  for (const index of newStops) {
    const c = await sendStep(`cancel-stop-${index}`, stepCancelStop(index));
    if (c.slot) lastSlot = c.slot;
  }

  const after = await readMainTrader(rpc, owner.address, { minContextSlot: lastSlot });
  run.stateAfter = brief(after);
  const ordersLeft = await openOrdersSettled();
  run.checks = {
    limitOrderRested: Boolean(found),
    shortOpened: Boolean(pos) && pos.baseLots === -lot,
    stopPlaced: newStops.length === 1,
    noOrdersLeft: ordersLeft === null ? null : ordersLeft.length === 0,
    flat: !after.positions.find((p) => p.assetId === String(market.assetId)),
    stopCancelled: newStops.every((i) => !after.occupiedConditionalOrderIndices.includes(i)),
    walletTokensUnchanged: Object.values(run.steps).every((st) => !st.simulationBeforeSend || st.simulationBeforeSend.walletTokensUnchanged === true),
    walletSolAsExpected: Object.values(run.steps).every((st) => !st.simulationBeforeSend || st.simulationBeforeSend.walletSolAsExpected !== false),
  };
  run.passed = Object.values(run.checks).every((v) => v === true);
  run.verdict = `${verdict()} Live: ${run.passed ? 'PASSED' : 'CHECK FAILED (or unknown)'}.`;
  finish();
}

async function goCleanup() {
  run.steps = run.steps ?? {};
  if (!before.exists) return stop('no trader account');
  let lastSlot;
  const orders = await openOrders();
  if (orders === null || orders.length > 0) {
    const r = await sendStep('cancel-all', await stepCancelOrder(null));
    run.cleanupCancelAll = r.status;
    if (r.slot) lastSlot = r.slot;
  }
  const pos = before.positions.find((p) => p.assetId === String(market.assetId));
  if (pos) {
    const r = await sendStep('close', await stepClose(pos.baseLots));
    if (r.status !== 'confirmed') return stop(`close ${r.status}: close the position by hand on phoenix.trade`);
    lastSlot = r.slot;
  }
  for (const index of before.occupiedConditionalOrderIndices) {
    const r = await sendStep(`cancel-stop-${index}`, stepCancelStop(index));
    if (r.slot) lastSlot = r.slot;
  }
  const after = await readMainTrader(rpc, owner.address, { minContextSlot: lastSlot });
  run.stateAfter = brief(after);
  const left = await openOrdersSettled();
  run.checks = { flat: !after.positions.find((p) => p.assetId === String(market.assetId)), noStops: after.occupiedConditionalOrderIndices.length === 0, noOrdersLeft: left === null ? null : left.length === 0 };
  run.passed = Object.values(run.checks).every((v) => v === true);
  run.verdict = `Cleanup ${run.passed ? 'done' : 'INCOMPLETE'} (${sendsSummary(run)}).`;
  finish();
}

/** Simulates (with the wallet delta), then sends once. A failed simulation sends nothing. */
async function sendStep(label, items) {
  const sim = await walletDelta(items);
  const step = (run.steps[label] = { ...(run.steps[label] ?? {}), simulationBeforeSend: sim });
  if (!sim.ok) return { status: `not sent: simulation failed (${sim.errorName ?? 'see logs'})` };
  if (sim.walletTokensUnchanged === false) return { status: 'not sent: the simulation changes a token account of the owner' };
  if (sim.walletSolAsExpected === false) return { status: `not sent: the simulation moves ${sim.walletLamportsDelta} lamports in the owner wallet (only rent for created accounts and the fee are expected)` };
  const probe = await simulateDetailed(rpc, compileV0({ feePayer: owner.address, instructions: [...budget(), ...items].map((i) => i.ix) }).tx);
  const unitLimit = unitLimitFrom(probe);
  if (unitLimit === null) return { status: 'not sent: simulation failed just before sending' };
  const finalItems = [...budget(unitLimit), ...items];
  const blockhash = await latestBlockhash(rpc);
  const { tx, lastValidBlockHeight } = compileV0({ feePayer: owner.address, instructions: finalItems.map((i) => i.ix), blockhash });
  const signers = signerAddresses(tx);
  if (signers.length !== 1 || signers[0] !== owner.address) throw new Error('refusing to send: the owner must be the only signer');
  step.sentTemplate = { programs: programIds(tx), feePayer: owner.address, signers, unitLimit, instructions: instructionTemplate(tx, finalItems.map((i) => i.label)) };
  return signAndSendOnce(rpc, run, { label, tx, lastValidBlockHeight, signers: [owner.signer] });
}

/** Open orders in this market from Phoenix's trader state (null when it cannot be read). */
async function openOrders() {
  try {
    const s = await phoenix.api.traders().getTraderStateSnapshot(owner.address, { traderPdaIndex: 0 });
    const sub = (s.snapshot?.subaccounts ?? []).find((x) => x.subaccountIndex === 0);
    return (sub?.orders ?? []).filter((o) => o.symbol === symbol).flatMap((o) => o.orders ?? []).filter((o) => !o.isConditionalOrder && !o.isStopLoss);
  } catch {
    return null;
  }
}
/** Open orders, read a few times so the indexer can catch up (an empty answer is only trusted twice in a row). */
async function openOrdersSettled() {
  let emptyStreak = 0;
  let last = null;
  for (let i = 0; i < 8; i++) {
    last = await openOrders();
    if (last && last.length === 0 && ++emptyStreak >= 2) return last;
    if (last && last.length > 0) emptyStreak = 0;
    await new Promise((res) => setTimeout(res, 2000));
  }
  return last;
}
async function findRestingOrder() {
  for (let i = 0; i < 10; i++) {
    const orders = await openOrders();
    const o = orders?.find((x) => x.side === 'bid' && String(x.priceTicks) === limitTicks);
    if (o) return { orderSequenceNumber: o.orderSequenceNumber, priceTicks: o.priceTicks, priceUsd: o.priceUsd, sizeRemainingLots: o.sizeRemainingLots };
    await new Promise((res) => setTimeout(res, 2000));
  }
  return null;
}

function brief(s) {
  if (!s.exists) return { traderAddress: s.traderAddress, exists: false };
  return { positionAuthority: s.positionAuthority, quoteLotCollateral: s.quoteLotCollateral, positions: s.positions, occupiedConditionalOrderIndices: s.occupiedConditionalOrderIndices };
}

function verdict() {
  const q1 = run.questions.ownerOrderWhileDelegated;
  const q2 = run.questions.flightBuilderApproval;
  const lines = [];
  if (run.steps?.limit) lines.push(`Steps (bytes): limit ${run.steps.limit.bytes}, market+stop ${run.steps.market.bytes}, cancel ${run.steps.cancel.bytes}, close ${run.steps.close.bytes}, cancel-stop ${run.steps.cancelStop.bytes}; programs ${[...new Set(Object.values(run.steps).flatMap((s) => s.programs ?? []))].join(', ')}.`);
  const ls = run.steps?.limit?.simulation;
  if (ls?.ok) lines.push(`Simulated limit order: wallet SOL change ${ls.walletLamportsDelta} lamports (${ls.walletSolAsExpected ? 'as expected' : 'UNEXPECTED'}), ${ls.tokenAccountsChecked} token accounts ${ls.walletTokensUnchanged ? 'unchanged' : 'CHANGED'}.`);
  const q2p = run.questions.flightBuilderApproval?.wrappedOrderPrograms ?? [];
  if (run.steps?.limit && !viaBuilder && q2p.length) lines.push(`Programs for orders routed through Flight (expected.programs): ${[...new Set([...Object.values(run.steps).flatMap((st) => st.programs ?? []), ...q2p])].join(', ')}.`);
  lines.push(`Q1 owner order while delegated: ${q1.accepted ? 'ACCEPTED' : `refused (${q1.errorName ?? 'see logs'}, at ${q1.failedAt})`}${q1.meaningful ? '' : ' (not meaningful without a funded trader)'}.`);
  lines.push(`Q2 Flight builder approval: ${q2.accepted === null ? `not answered (${q2.reason})` : q2.answer}${q2.meaningful ? '' : ' (not meaningful without a funded trader)'}.`);
  return lines.join('\n');
}

function stop(reason) {
  run.stopped = reason;
  run.verdict = `${verdict()}\nLive run stopped: ${reason}`;
  finish();
  process.exitCode = 1;
}

function finish() {
  run.finishedAt = new Date().toISOString();
  run.save();
  printSummary(run, run.checks ? [`checks: ${Object.entries(run.checks).map(([k, v]) => `${k} ${v === null ? 'unknown' : v ? 'ok' : 'FAILED'}`).join(', ')}`] : []);
}
