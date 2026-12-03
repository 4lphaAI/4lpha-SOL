// Gate G7: the owner takes control back: revoke (DelegateTrader back to the owner's own wallet), then withdraw USDC
// to the owner's wallet. As the product does it (ruling 9, "withdraw also revokes"), both go in ONE owner-signed
// transaction when it fits: the withdrawal (buildWithdrawIxs: Phoenix token account, a Token Approve of exactly the
// amount to Phoenix's Ember state, withdraw_funds, Ember withdraw) followed by DelegateTrader to the owner.
// --revoke-only sends just the revocation (it is available on its own at any time).
//
// Dry run (default): builds and measures revoke-only, withdraw-only and withdraw+revoke for GATE_OWNER_ADDRESS,
// simulates the combined transaction. Loads no key, signs nothing.
// Live (--live, the operator's go): the owner key signs and sends once; then the chain is read: position authority
// is the owner, the wallet received the USDC. A withdrawal is refused while the account holds a position or
// non-USDC collateral (the product withdraws only after the agent has flattened to USDC); --revoke-only is never
// refused, so the owner can always take control back.
//
// Usage: npm run gate:g7 -- [--usdc=all|<amount>] [--revoke-only] [--live]
import {
  MAIN_ACCOUNT,
  MAX_GATE_USDC_MICRO,
  banner,
  compileV0,
  computeBudgetIxs,
  connections,
  errorText,
  formatUsdc,
  installErrorGuard,
  instructionTemplate,
  latestBlockhash,
  measure,
  openRun,
  parseArgs,
  parseCuPrice,
  parseUsdcMicro,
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
  walletUsdcMicro,
} from './lib/gate.mjs';

installErrorGuard('G7');
const QUOTE_LOTS_PER_MICRO_USDC = 1n; // SDK units.ts: QUOTE_LOTS_PER_USD = 1_000_000 (G2 records the measured ratio)

const { live, opts, flags } = parseArgs(['usdc', 'cu-price'], ['revoke-only']);
const revokeOnly = Boolean(flags['revoke-only']);
const cuPrice = parseCuPrice(opts['cu-price']);

const { rpc, phoenix, rpcLabel } = connections({ live });
banner('G7', live, rpcLabel);
const run = openRun('G7', live ? 'live' : 'dry');
const owner = await resolveParty('owner', { live });
await phoenix.exchange.ready();

const before = await readMainTrader(rpc, owner.address);
run.stateBefore = brief(before);
const collateralMicro = before.exists ? before.quoteLotCollateral / QUOTE_LOTS_PER_MICRO_USDC : 0n;
let amountMicro;
if (revokeOnly) amountMicro = 0n;
else if (!opts.usdc || opts.usdc === 'all') {
  if (collateralMicro > 0n) amountMicro = collateralMicro;
  else if (live) throw new Error('no USDC collateral to withdraw (use --revoke-only to take the delegation back)');
  else amountMicro = 1_000_000n; // dry run without state: measure a 1 USDC withdrawal
}
else amountMicro = parseUsdcMicro(opts.usdc);
if (amountMicro > MAX_GATE_USDC_MICRO) throw new Error(`withdrawal ${formatUsdc(amountMicro)} USDC is above the 20 USDC gate cap; pass --usdc=<amount>`);
run.inputs = { revokeOnly, amountMicro, owner: partyLabel(owner) };

const account = { traderPdaIndex: MAIN_ACCOUNT.traderPdaIndex, traderSubaccountIndex: MAIN_ACCOUNT.traderSubaccountIndex };
const revoke = [{
  ix: await phoenix.ixs.buildDelegateTrader({ traderWallet: owner.address, ...account, newPositionAuthority: owner.address }),
  label: { kind: 'delegateTrader', named: { owner: owner.address, newPositionAuthority: owner.address } },
}];
let withdraw = [];
if (amountMicro > 0n) {
  const res = await phoenix.ixs.buildWithdrawIxs({ authority: owner.address, amount: amountMicro, ...account });
  const labels = new Map([
    [res.named.createPhoenixAta, { kind: 'createIdempotentAta', named: { owner: owner.address } }],
    [res.named.approveToken, { kind: 'tokenApprove', named: { owner: owner.address }, amountMicro: amountMicro.toString() }],
    [res.named.createUsdcAta, { kind: 'createIdempotentUsdcAta', named: { owner: owner.address } }],
    [res.named.withdrawFunds, { kind: 'withdrawFunds', named: { owner: owner.address }, amountMicro: amountMicro.toString() }],
    [res.named.emberWithdraw, { kind: 'emberWithdraw', named: { owner: owner.address }, amountMicro: amountMicro.toString() }],
  ]);
  withdraw = res.instructions.map((ix) => ({ ix, label: labels.get(ix) ?? { kind: 'withdrawUnlabelled', named: {} } }));
}

const withBudget = (items, unitLimit = 400_000) => {
  const cu = computeBudgetIxs({ unitLimit, microLamportsPerUnit: cuPrice });
  return [{ ix: cu[0], label: { kind: 'setComputeUnitLimit', named: {} } }, { ix: cu[1], label: { kind: 'setComputeUnitPrice', named: {} } }, ...items];
};
const size = (items) => {
  const m = measure(owner.address, items.map((i) => i.ix));
  return { bytes: m.bytes, headroom: m.headroom, fits: m.fits, signers: m.signers, instructions: items.map((i) => i.label.kind) };
};

run.sizes = {
  revokeOnly: size(withBudget(revoke)),
  ...(withdraw.length ? { withdrawOnly: size(withBudget(withdraw)), withdrawAndRevoke: size(withBudget([...withdraw, ...revoke])) } : {}),
};
const combinedFits = withdraw.length > 0 && run.sizes.withdrawAndRevoke.fits;
// The product order: withdraw then revoke in one transaction; if it does not fit, revoke first (control back to
// the owner at once), then withdraw.
const plan = revokeOnly ? [['revoke', revoke]] : combinedFits ? [['withdraw+revoke', [...withdraw, ...revoke]]] : [['revoke', revoke], ['withdraw', withdraw]];
run.plan = plan.map(([label, items]) => ({ label, ...size(withBudget(items)) }));
const firstSim = await simulate(rpc, compileV0({ feePayer: owner.address, instructions: withBudget(plan[0][1]).map((i) => i.ix) }).tx);
run.simulateFirst = { ...firstSim, meaningful: !owner.throwaway && before.exists };

if (!live) {
  run.verdict = verdict();
  finish();
} else {
  try {
    await goLive();
  } catch (err) {
    stop(`unexpected error: ${errorText(err)}. Sends: ${sendsSummary(run)}. Read the account (dry run) before any rerun; --revoke-only always works.`);
  }
}

async function goLive() {
  if (!before.exists) return stop('no trader account');
  if (!revokeOnly && before.positions.length > 0) return stop('the account holds a position: the agent must flatten first (gate:g3 --cleanup), or use --revoke-only');
  if (!revokeOnly && before.spotCollaterals.some((s) => s.balance > 0n)) return stop('the account holds non-USDC collateral: swap it back first (gate:g5 --swap-back), or use --revoke-only');
  if (!firstSim.ok) return stop('the first transaction failed in simulation; nothing sent');
  const lamportsBefore = BigInt((await rpc.getBalance(owner.address, { commitment: 'confirmed' }).send()).value);
  const usdcBefore = await walletUsdcMicro(rpc, owner.address);

  let lastSlot;
  for (const [label, items] of plan) {
    const probe = await simulate(rpc, compileV0({ feePayer: owner.address, instructions: withBudget(items).map((i) => i.ix) }).tx);
    const unitLimit = unitLimitFrom(probe);
    if (unitLimit === null) return stop(`${label} failed in simulation; nothing more sent. Sends so far: ${sendsSummary(run)}`);
    const finalItems = withBudget(items, unitLimit);
    const blockhash = await latestBlockhash(rpc);
    const { tx, lastValidBlockHeight } = compileV0({ feePayer: owner.address, instructions: finalItems.map((i) => i.ix), blockhash });
    run.templates = run.templates ?? {};
    run.templates[label] = { programs: programIds(tx), feePayer: owner.address, signers: signerAddresses(tx), unitLimit, instructions: instructionTemplate(tx, finalItems.map((i) => i.label)) };
    const sent = await signAndSendOnce(rpc, run, { label, tx, lastValidBlockHeight, signers: [owner.signer] });
    if (sent.status !== 'confirmed') return stop(`${label} ${sent.status}; nothing more sent. Check Solscan before any retry.`);
    lastSlot = sent.slot;
  }

  const after = await readMainTrader(rpc, owner.address, { minContextSlot: lastSlot });
  run.stateAfter = brief(after);
  const usdcAfter = await walletUsdcMicro(rpc, owner.address);
  const lamportsAfter = BigInt((await rpc.getBalance(owner.address, { commitment: 'confirmed' }).send()).value);
  run.measured = { walletUsdcDeltaMicro: usdcAfter - usdcBefore, ownerSolCostLamports: lamportsBefore - lamportsAfter };
  run.checks = {
    positionAuthorityIsOwner: after.positionAuthority === owner.address,
    walletReceivedAmount: revokeOnly ? true : usdcAfter - usdcBefore === amountMicro,
  };
  run.passed = Object.values(run.checks).every(Boolean);
  // After a revoke the gate's cleanup modes (g3 --cleanup, g5 --swap-back) no longer work: say what is still open.
  const open = [
    ...after.positions.map((p) => `position ${p.baseLots} lots on asset ${p.assetId}`),
    ...after.occupiedConditionalOrderIndices.map((i) => `stop index ${i}`),
    ...after.spotCollaterals.filter((c) => c.balance > 0n).map((c) => `spot collateral ${c.balance} atoms (asset ${c.assetIndex})`),
  ];
  run.openAfter = open;
  const openNote = open.length ? ` Still open in the account: ${open.join('; ')}. Close them on phoenix.trade with the owner wallet.` : '';
  run.verdict = `${verdict()} Live: ${run.passed ? 'PASSED' : 'CHECK FAILED'}.${openNote}`;
  finish();
}

function brief(s) {
  if (!s.exists) return { traderAddress: s.traderAddress, exists: false };
  return {
    positionAuthority: s.positionAuthority,
    quoteLotCollateral: s.quoteLotCollateral,
    spotCollaterals: s.spotCollaterals.filter((c) => c.balance > 0n),
    positions: s.positions,
  };
}

function verdict() {
  const s = run.sizes;
  const parts = [`revoke-only ${s.revokeOnly.bytes} bytes`];
  if (s.withdrawAndRevoke) parts.push(`withdraw+revoke ${s.withdrawAndRevoke.bytes} bytes (${s.withdrawAndRevoke.fits ? `fits, headroom ${s.withdrawAndRevoke.headroom}` : 'does NOT fit: revoke first, then withdraw'})`);
  parts.push(`simulation ${firstSim.ok ? 'ok' : `failed${run.simulateFirst.meaningful ? '' : ' (not meaningful without a funded trader)'}`}`);
  return parts.join('; ') + '.';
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
