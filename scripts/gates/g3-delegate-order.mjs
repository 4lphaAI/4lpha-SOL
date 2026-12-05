// Gate G3: an order and an on-chain stop signed by the DELEGATE (the agent key) in the owner's main account.
//
// Entry transaction (agent signs; the fee payer pays, and is the payer of any new account):
//   ComputeBudget x2, CreateConditionalOrdersAccount (only if missing), a market SELL (IOC, price-limited) of
//   --base units, and a position conditional STOP for 100 % of the position (greater-than trigger at
//   +--stop-pct over the mark, buy back IOC with slippage). Then the chain is read: a short and a NEW stop index.
// Cleanup (agent signs), two transactions so a cancellation problem can never leave the short open:
//   a reduce-only market BUY of the exact position size read on chain, then the cancellation of the new stop.
// The owner must never be a required signer: the script checks the compiled transaction before sending.
// --cleanup: no entry; closes any position in the market (reduce-only) and cancels every occupied stop index,
//   one transaction each. Use it after a run that stopped half way.
//
// Not covered: whether and how reliably Phoenix executes a trigger when the mark crosses it (CLAUDE.md "Phoenix TP/SL
// trigger on the mark price; who executes triggers is unverified"). G3 shows placement and cancellation only.
//
// Dry run (default): builds the transactions for GATE_OWNER_ADDRESS and the agent, measures them, checks the
// signers and simulates the entry (meaningful after G2). Loads no key, signs nothing.
// Live (--live, the operator's go): notional capped at 20 USDC in code. Refuses an account that already holds a
// position or a stop in this market's account (run --cleanup first).
//
// Usage: npm run gate:g3 -- [--market=SOL] [--base=0.01] [--stop-pct=25] [--slippage-bps=100] [--cu-price=100000]
//                           [--cleanup] [--live]
import {
  OrderFlags,
  Side,
  baseUnitsToBaseLotsWithMarketParams,
  buildCancelConditionalOrderIx,
  buildTakeProfitStopLossTriggerOrders,
  getPhoenixConditionalOrdersAddress,
  orderPriceUsdToTicksWithMarketParams,
} from '@ellipsis-labs/rise';
import {
  MAIN_ACCOUNT,
  MAX_GATE_USDC_MICRO,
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
  simulate,
  toJson,
  unitLimitFrom,
} from './lib/gate.mjs';

installErrorGuard('G3');
const MARKETS = ['SOL', 'BTC', 'ETH', 'HYPE'];
const STATS_MAX_AGE_MS = 5 * 60_000; // the plane's validator rule (ruled 2026-12-03)

const { live, opts, flags } = parseArgs(['market', 'base', 'stop-pct', 'slippage-bps', 'cu-price'], ['cleanup']);
const cleanupMode = Boolean(flags.cleanup);
const symbol = opts.market ?? 'SOL';
if (!MARKETS.includes(symbol)) throw new Error(`--market must be one of ${MARKETS.join(', ')}`);
const stopPct = Number(opts['stop-pct'] ?? 25);
if (!Number.isFinite(stopPct) || stopPct < 5 || stopPct > 50) throw new Error('--stop-pct must be 5..50');
const slippageBps = Number(opts['slippage-bps'] ?? 100);
if (!Number.isInteger(slippageBps) || slippageBps < 10 || slippageBps > 300) throw new Error('--slippage-bps must be 10..300');
const cuPrice = parseCuPrice(opts['cu-price']);

const { rpc, phoenix, rpcLabel } = connections({ live });
banner('G3', live, rpcLabel);
const run = openRun('G3', `${live ? 'live' : 'dry'}${cleanupMode ? '-cleanup' : ''}`);
const owner = await resolveParty('owner', { live: false }); // the owner never signs in G3: its key is never loaded
const agent = await resolveParty('agent', { live });
const feePayerParty = (await resolveParty('feePayer', { live, required: false })) ?? agent;
if (owner.throwaway && live) throw new Error('live mode needs GATE_OWNER_ADDRESS (the owner key is not used in G3)');
if ([agent.address, feePayerParty.address].includes(owner.address)) throw new Error('the agent and fee payer must differ from the owner');

await phoenix.exchange.ready();
const market = await phoenix.api.markets().getMarket(symbol);
const stats = await phoenix.api.markets().getLatestMarketStats(symbol);
const statsAgeMs = Date.now() - Number(stats.timestamp_ms);
// A little clock skew (stats stamped slightly ahead of this machine) is fine; stale stats are not.
if (!(statsAgeMs >= -60_000 && statsAgeMs <= STATS_MAX_AGE_MS)) throw new Error(`market stats are ${Math.round(statsAgeMs / 1000)} s old; refusing to size an order`);
const mark = Number(stats.mark_price);
if (!(mark > 0)) throw new Error('no mark price');
const marketParams = { tickSize: market.tickSize, baseLotsDecimals: market.baseLotsDecimals };
const minBase = 10 ** -market.baseLotsDecimals;
const base = Number(opts.base ?? minBase);
const baseLots = BigInt(baseUnitsToBaseLotsWithMarketParams(base, marketParams));
if (baseLots <= 0n) throw new Error(`--base is below one lot (${minBase} ${symbol})`);
const notionalMicro = BigInt(Math.ceil(base * mark * 1_000_000));
if (notionalMicro > MAX_GATE_USDC_MICRO) throw new Error(`notional ${base} x ${mark} is above the 20 USDC gate cap`);

const account = { traderPdaIndex: MAIN_ACCOUNT.traderPdaIndex, traderSubaccountIndex: MAIN_ACCOUNT.traderSubaccountIndex };
const sellLimitUsd = (mark * (1 - slippageBps / 10_000)).toFixed(6);
const stopTriggerUsd = (mark * (1 + stopPct / 100)).toFixed(6);
run.inputs = {
  symbol, cleanupMode, base, baseLots, mark, statsAgeMs, sellLimitUsd, stopTriggerUsd, stopPct, slippageBps, cuPrice,
  notionalMicro, owner: partyLabel(owner), agent: partyLabel(agent), feePayer: partyLabel(feePayerParty),
};

const before = await readMainTrader(rpc, owner.address);
run.stateBefore = brief(before);
const conditionalOrders = await getPhoenixConditionalOrdersAddress({ traderAccount: before.traderAddress });
const condInfo = await rpc.getAccountInfo(conditionalOrders, { encoding: 'base64', commitment: 'confirmed' }).send();
const needCondAccount = !condInfo.value;
run.conditionalOrdersAccount = { address: conditionalOrders, exists: !needCondAccount };

// ---- builders ----
async function buildEntry() {
  const items = [];
  if (needCondAccount) {
    items.push({
      ix: await phoenix.ixs.buildCreateConditionalOrdersAccount({ authority: owner.address, positionAuthority: agent.address, payer: feePayerParty.address, ...account }),
      label: { kind: 'createConditionalOrdersAccount', named: {} },
    });
  }
  const orderPacket = await phoenix.ixs.orderPackets.buildMarketOrderPacket({ symbol, side: Side.Ask, baseUnits: base, priceLimitUsd: sellLimitUsd });
  items.push({
    ix: await phoenix.ixs.buildPlaceMarketOrder({ authority: owner.address, positionAuthority: agent.address, symbol, orderPacket, ...account }),
    label: { kind: 'placeMarketOrder', named: { side: 'sell' } },
  });
  const { greaterTriggerOrder, lessTriggerOrder } = buildTakeProfitStopLossTriggerOrders({
    primarySide: Side.Ask,
    stopLossPrice: orderPriceUsdToTicksWithMarketParams(stopTriggerUsd, marketParams, Side.Bid),
    slippageBps: 500,
  });
  items.push({
    ix: await phoenix.ixs.buildPlacePositionConditionalOrder({
      // payer set explicitly: the SDK defaults it to the owner, which would make the owner a signer
      authority: owner.address, positionAuthority: agent.address, payer: feePayerParty.address, symbol,
      greaterTriggerOrder, lessTriggerOrder, sizePercent: 100, ...account,
    }),
    label: { kind: 'placePositionConditionalStop', named: {} },
  });
  return items;
}

/** A reduce-only market order that flattens a position of `signedLots` (negative = short). */
async function buildClose(signedLots) {
  const isShort = signedLots < 0n;
  const lots = isShort ? -signedLots : signedLots;
  const units = Number(lots) / 10 ** market.baseLotsDecimals;
  const limitUsd = (isShort ? mark * (1 + slippageBps / 10_000) * 1.05 : mark * (1 - slippageBps / 10_000) * 0.95).toFixed(6);
  const orderPacket = await phoenix.ixs.orderPackets.buildMarketOrderPacket({
    symbol, side: isShort ? Side.Bid : Side.Ask, baseUnits: units, priceLimitUsd: limitUsd, orderFlags: OrderFlags.ReduceOnly,
  });
  return [{
    ix: await phoenix.ixs.buildPlaceMarketOrder({ authority: owner.address, positionAuthority: agent.address, symbol, orderPacket, ...account }),
    label: { kind: 'placeMarketOrderReduceOnly', named: { side: isShort ? 'buy' : 'sell' } },
  }];
}

function buildCancel(index) {
  return [{
    ix: buildCancelConditionalOrderIx({
      traderAccount: before.traderAddress,
      traderWallet: agent.address,
      orderbook: market.marketPubkey,
      traderConditionalOrders: conditionalOrders,
      conditionalOrderIndex: index,
      disableFirst: true,
      disableSecond: true,
    }),
    label: { kind: 'cancelConditionalOrder', named: { index } },
  }];
}

const withBudget = (items, unitLimit = 400_000) => {
  const cu = computeBudgetIxs({ unitLimit, microLamportsPerUnit: cuPrice });
  return [{ ix: cu[0], label: { kind: 'setComputeUnitLimit', named: {} } }, { ix: cu[1], label: { kind: 'setComputeUnitPrice', named: {} } }, ...items];
};

function describe(items) {
  const m = measure(feePayerParty.address, items.map((i) => i.ix));
  const signers = m.signers ?? [];
  return {
    bytes: m.bytes, headroom: m.headroom, fits: m.fits, ...(m.error ? { error: m.error } : {}),
    signers,
    programs: m.tx ? programIds(m.tx) : [],
    checks: {
      ownerIsNotSigner: !signers.includes(owner.address),
      onlyAgentAndFeePayerSign: signers.every((s) => s === agent.address || s === feePayerParty.address),
    },
    instructions: items.map((i) => i.label.kind),
  };
}
const checksPass = (d) => d.fits && Object.values(d.checks).every(Boolean);
const positionIn = (state) => state.positions?.find((p) => p.assetId === String(market.assetId)) ?? null;

// ---- dry measurements ----
const entry = withBudget(await buildEntry());
run.entry = describe(entry);
run.closePreview = describe(withBudget(await buildClose(-baseLots)));
run.cancelPreview = describe(withBudget(buildCancel(1))); // index 1 is a placeholder (valid 1..191)
const entrySim = await simulate(rpc, compileV0({ feePayer: feePayerParty.address, instructions: entry.map((i) => i.ix) }).tx);
run.entry.simulation = { ...entrySim, meaningful: !owner.throwaway && before.exists && before.positionAuthority === agent.address };

if (!live) {
  run.verdict = verdict();
  finish();
} else {
  try {
    await (cleanupMode ? goCleanup() : goLive());
  } catch (err) {
    stop(`unexpected error: ${errorText(err)}. Sends: ${sendsSummary(run)}. A short and its stop may be open: run "npm run gate:g3 -- --market=${symbol} --cleanup --live".`);
  }
}

async function goLive() {
  if (!before.exists) return stop('no trader account: run G2 first');
  if (before.positionAuthority !== agent.address) return stop('the main account is not delegated to this agent key: run G2 first');
  if (before.positions.length > 0) return stop('the main account already holds a position: run --cleanup first');
  if (before.occupiedConditionalOrderIndices.length > 0) return stop('the account already holds conditional orders: run --cleanup first, so this run checks only its own stop');
  if (!checksPass(run.entry)) return stop('the entry transaction does not fit or has unexpected signers; nothing sent');
  if (!entrySim.ok) return stop('the entry failed in simulation; nothing sent');

  const s1 = await sendItems('entry', entry);
  if (s1.status !== 'confirmed') return stop(`entry ${s1.status}; nothing more sent. Check Solscan; if it landed, run --cleanup.`);

  const mid = await readMainTrader(rpc, owner.address, { minContextSlot: s1.slot });
  run.stateMid = brief(mid);
  const pos = positionIn(mid);
  const shortLots = pos && pos.baseLots < 0n ? -pos.baseLots : 0n;
  const newStops = mid.occupiedConditionalOrderIndices.filter((i) => !before.occupiedConditionalOrderIndices.includes(i));
  run.afterEntry = { shortLots, newStopIndices: newStops };

  run.cleanup = {};
  let lastSlot = s1.slot;
  // Close first, on its own, so a problem with the cancellation can never leave the short open.
  if (shortLots > 0n) {
    const r = await sendStep('close', withBudget(await buildClose(-shortLots)));
    if (r.status !== 'confirmed') return stop(`close ${r.status}. The short may still be open: run --cleanup.`);
    lastSlot = r.slot;
  }
  for (const index of newStops) {
    const r = await sendStep(`cancel-stop-${index}`, withBudget(buildCancel(index)), { required: false });
    if (r.slot) lastSlot = r.slot;
  }

  const after = await readMainTrader(rpc, owner.address, { minContextSlot: lastSlot });
  run.stateAfter = brief(after);
  run.checks = {
    shortOpenedByAgent: shortLots === baseLots,
    stopPlacedByAgent: newStops.length === 1,
    flatAfterCleanup: positionIn(after) === null,
    ownStopCancelled: newStops.every((i) => !after.occupiedConditionalOrderIndices.includes(i)),
    positionAuthorityStillAgent: after.positionAuthority === agent.address,
  };
  run.passed = Object.values(run.checks).every(Boolean);
  run.verdict = `${verdict()} Live: ${run.passed ? 'PASSED' : 'CHECK FAILED'}.`;
  finish();
}

async function goCleanup() {
  if (!before.exists) return stop('no trader account');
  if (before.positionAuthority !== agent.address) return stop('the main account is not delegated to this agent key; close by hand on phoenix.trade');
  run.cleanup = {};
  let lastSlot;
  const pos = positionIn(before);
  if (pos) {
    const r = await sendStep('close', withBudget(await buildClose(pos.baseLots)));
    if (r.status !== 'confirmed') return stop(`close ${r.status}. The position may still be open: close it by hand on phoenix.trade.`);
    lastSlot = r.slot;
  }
  for (const index of before.occupiedConditionalOrderIndices) {
    const r = await sendStep(`cancel-stop-${index}`, withBudget(buildCancel(index)), { required: false });
    if (r.slot) lastSlot = r.slot;
  }
  const after = await readMainTrader(rpc, owner.address, { minContextSlot: lastSlot });
  run.stateAfter = brief(after);
  run.checks = { flat: positionIn(after) === null, noConditionalOrders: after.occupiedConditionalOrderIndices.length === 0 };
  run.passed = Object.values(run.checks).every(Boolean);
  run.verdict = `Cleanup: ${run.passed ? 'done' : 'INCOMPLETE'} (${sendsSummary(run)}).`;
  finish();
}

/** Checks, simulates and sends one step; a step that is not `required` is reported and skipped on failure. */
async function sendStep(label, items, { required = true } = {}) {
  const d = describe(items);
  run.cleanup[label] = d;
  if (!checksPass(d)) {
    d.status = 'not sent: unexpected signers or size';
    if (required) return { status: d.status };
    return {};
  }
  d.simulation = await simulate(rpc, compileV0({ feePayer: feePayerParty.address, instructions: items.map((i) => i.ix) }).tx);
  if (!d.simulation.ok) {
    d.status = 'not sent: simulation failed';
    return required ? { status: d.status } : {};
  }
  const r = await sendItems(label, items);
  d.status = r.status;
  return r;
}

async function sendItems(label, items) {
  const probe = await simulate(rpc, compileV0({ feePayer: feePayerParty.address, instructions: items.map((i) => i.ix) }).tx);
  const unitLimit = unitLimitFrom(probe);
  if (unitLimit === null) return { status: 'not sent: simulation failed just before sending' };
  const finalItems = withBudget(items.slice(2), unitLimit);
  const blockhash = await latestBlockhash(rpc);
  const { tx, lastValidBlockHeight } = compileV0({ feePayer: feePayerParty.address, instructions: finalItems.map((i) => i.ix), blockhash });
  const signers = signerAddresses(tx);
  if (signers.includes(owner.address)) throw new Error('refusing to send: the owner is a required signer');
  run.templates = run.templates ?? {};
  run.templates[label] = { programs: programIds(tx), signers, unitLimit, instructions: instructionTemplate(tx, finalItems.map((i) => i.label)) };
  return signAndSendOnce(rpc, run, { label, tx, lastValidBlockHeight, signers: [agent.signer, feePayerParty.signer] });
}

function brief(s) {
  if (!s.exists) return { exists: false };
  return {
    positionAuthority: s.positionAuthority,
    quoteLotCollateral: s.quoteLotCollateral,
    positions: s.positions,
    occupiedConditionalOrderIndices: s.occupiedConditionalOrderIndices,
  };
}

function verdict() {
  const e = run.entry;
  return `Entry: ${e.bytes} bytes (headroom ${e.headroom}), signers ${checksPass(e) ? 'OK (owner not a signer)' : 'UNEXPECTED'}, ` +
    `simulation ${e.simulation.ok ? 'ok' : `failed${e.simulation.meaningful ? '' : ' (not meaningful before G2)'}`}. ` +
    `Close: ${run.closePreview.bytes} bytes; cancel: ${run.cancelPreview.bytes} bytes; signers ${checksPass(run.closePreview) && checksPass(run.cancelPreview) ? 'OK' : 'UNEXPECTED'}.`;
}

function stop(reason) {
  run.stopped = reason;
  run.verdict = `${verdict()} Live run stopped: ${reason}`;
  finish();
  process.exitCode = 1;
}

function finish() {
  run.finishedAt = new Date().toISOString();
  run.save();
  printSummary(run, run.checks ? [`checks: ${Object.entries(run.checks).map(([k, v]) => `${k} ${v ? 'ok' : 'FAILED'}`).join(', ')}`] : []);
}
