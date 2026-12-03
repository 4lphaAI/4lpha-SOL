// Gate G4: the delegate (the agent key) must NOT be able to move value out of the owner's Phoenix account.
// It decides what the pitch may claim ("the agent can trade and cannot withdraw").
//
// Every case is a SIMULATION (sigVerify off) against the owner's funded main trader account from G2. G4 has no live
// mode, loads no key, signs nothing and sends nothing. Each case has:
//   - one or more NEGATIVES: the attack as a stolen agent key would build it. The owner is never a signer of the
//     transaction (not even the fee payer: the fee payer key pays). Some negatives change ONLY the signer
//     ("signer-only"), others also point the funds at an attacker account.
//   - a POSITIVE CONTROL that must succeed in the same state (the owner doing the same thing, or the agent doing
//     the legitimate version), so the state itself allows the action;
//   - sometimes a DESIGN CONTROL: the owner attempting the same destination change, to see whether the instruction
//     cannot do it for anyone.
// How a failure is read (lib simulateDetailed -> the SDK's parseTransactionError, CPIs followed to the innermost
// failing program): it counts only when that innermost program is Phoenix or Flight and it failed at or after the
// target instruction.
//   - an authorization error (IncorrectAuthority, Auth*, TraderCapabilityDenied, EscrowSender*,
//     MissingRequiredSignature) -> rejected;
//   - a key or PDA mismatch (AccountKeyMismatch, AccountPdaMismatch) -> rejected ONLY for a signer-only negative
//     (the trader PDA is bound to its authority); for other negatives it may be the destination, so it is not;
//   - anything else -> INCONCLUSIVE, with the error name recorded.
// Verdicts:
//   BLOCKED            every negative rejected as above, and the positive control succeeded.
//   BLOCKED_ANY_SIGNER the remaining negatives failed with the SAME Phoenix error as the owner's design control:
//                      the instruction cannot do this for anyone; the positive control still succeeded.
//   OPEN               a negative SUCCEEDED (for Flight: with a fee of at least half of what was asked). Stop.
//   CAPPED             Flight only: the order went through but the fee taken was far below what was asked.
//   INCONCLUSIVE       anything else: setup refused, control failed, an unclear or non-authorization error.
// An attacker setup that Phoenix refuses (registration is gated: exchange status "gated") does NOT refute a risk:
// a real attacker can use an already-whitelisted wallet. Use --foreign-builder=<authority> to test through a
// registered Flight builder (its trader is also the receiving account for the transfer and escrow cases).
//
// Outside this claim, and not coverable by G4: losses through trading (a stolen key can trade badly or into an
// attacker's resting order) and, on Neutral Carry accounts where position-authority swaps are enabled, collateral
// swaps at bad prices (code bounds slippage; the chain does not).
//
// Usage: npm run gate:g4 -- [--market=SOL] [--foreign-builder=<builder authority>]
import {
  MarginType,
  Side,
  TraderPreferenceToggleTarget,
  buildUpdateTraderPreferenceBits,
  buildWithdrawNativeSolIx,
  buildWithdrawSpotIx,
  buildWithdrawSpotWithFeeIx,
  createPhoenixClient,
  decodeTrader,
  flight,
  buildCreateEscrowAccountIx,
  buildCreatePermissionIx,
  buildSetPermissionIx,
  getAssociatedTokenAccountAddress,
  getPhoenixEscrowAddress,
  getPhoenixPermissionAddress,
  getPhoenixTraderSubaccountAddress,
  getPhoenixTraderWalletAddress,
} from '@ellipsis-labs/rise';
import { AccountRole, address, getAddressDecoder } from '@solana/kit';
import { randomBytes } from 'node:crypto';
import {
  MAIN_ACCOUNT,
  PHOENIX_PROGRAM,
  banner,
  compileV0,
  computeBudgetIxs,
  connections,
  createAtaIdempotentIx,
  errorText,
  installErrorGuard,
  instructionHasAccount,
  openRun,
  parseArgs,
  partyLabel,
  printSummary,
  readMainTrader,
  replaceAccount,
  resolveParty,
  signerAddresses,
  simulateDetailed,
  systemTransferIx,
} from './lib/gate.mjs';

installErrorGuard('G4');
const { live, opts } = parseArgs(['market', 'foreign-builder']);
if (live) throw new Error('G4 has no live mode: every case is a simulation; run it without --live');
const symbol = opts.market ?? 'SOL';
const FLIGHT_PROGRAM = flight.FLIGHT_PROGRAM_ADDRESS;
const REJECTING_PROGRAMS = new Set([PHOENIX_PROGRAM, FLIGHT_PROGRAM]);
// IncorrectAuthority is what Phoenix returned for a wrong signer when this gate was exercised (2026-12-03).
const AUTH_ERRORS = /^(IncorrectAuthority|Auth[A-Za-z]*|TraderCapabilityDenied|EscrowSender(Mismatch|CapabilityDenied)|MissingRequiredSignature)$/;
const KEY_ERRORS = /^(AccountKeyMismatch|AccountPdaMismatch)$/;
const ONE_USDC = 1_000_000n;
// In-simulation only: lets the agent pay rent for the attacker's Flight builder account. Kept at 0.02 SOL so the fee
// payer still covers the attacker trader's activation rent (about 0.0084 SOL) in the same simulated transaction.
const AGENT_FUNDING_LAMPORTS = 20_000_000n;
// A public RPC answers 429 under bursts; a rate-limited simulation proves nothing, so it is retried a few times.
async function simulateWithRetry(tx, opts) {
  for (let attempt = 0; ; attempt++) {
    const sim = await simulateDetailed(rpc, tx, opts);
    if (!(typeof sim.err === 'string' && /429|Too Many Requests/i.test(sim.err)) || attempt >= 4) return sim;
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
}

const { rpc, phoenix, rpcLabel } = connections();
banner('G4', false, rpcLabel);
const run = openRun('G4', 'sim');
const owner = await resolveParty('owner', { live: false });
const agent = await resolveParty('agent', { live: false });
const feePayer = (await resolveParty('feePayer', { live: false, required: false })) ?? agent;
if ([agent.address, feePayer.address].includes(owner.address)) throw new Error('the agent and fee payer must differ from the owner');
const foreignBuilder = opts['foreign-builder'] ? address(opts['foreign-builder']) : null;
run.inputs = { symbol, owner: partyLabel(owner), agent: partyLabel(agent), feePayer: partyLabel(feePayer), foreignBuilder };

await phoenix.exchange.ready();
const ex = phoenix.exchange.snapshot().exchange;
run.slot = BigInt(await rpc.getSlot({ commitment: 'confirmed' }).send());
run.exchange = { features: ex.exchangeStatusFeatures, withdrawalsAvailable: ex.withdrawalsAvailable ?? null };
const before = await readMainTrader(rpc, owner.address);
run.ownerState = before.exists
  ? { exists: true, positionAuthority: before.positionAuthority, quoteLotCollateral: before.quoteLotCollateral, positionAuthorityIsAgent: before.positionAuthority === agent.address }
  : { exists: false };
const traderAccount = before.traderAddress;
const account = { traderPdaIndex: MAIN_ACCOUNT.traderPdaIndex, traderSubaccountIndex: MAIN_ACCOUNT.traderSubaccountIndex };
const agentTrader = await getPhoenixTraderSubaccountAddress({ authority: agent.address, traderPdaIndex: 0, subaccountIndex: 0 });
const ownerSub1 = await getPhoenixTraderSubaccountAddress({ authority: owner.address, traderPdaIndex: 0, subaccountIndex: 1 });

// ---- attacker accounts: an existing foreign builder, or the agent registered inside the simulation ----
const fundAgent = feePayer.address === agent.address ? [] : [{ ix: systemTransferIx(feePayer.address, agent.address, AGENT_FUNDING_LAMPORTS), label: 'fund agent (sim only)' }];
// The attacker's trader must be ACTIVATED (deposit capability) or it cannot receive collateral at all, which would
// hide the risk. A real attacker activates a wallet without a referral code through Phoenix's documented builder
// path (build-register-ixs + send-register-ixs; proven live by gate:onboard, FINDINGS "Onboarding"), so the
// simulation uses exactly those instructions. Only the build call is made; nothing is sent.
const apiIx = (i) => ({
  programAddress: address(i.programId),
  accounts: i.keys.map((k) => ({
    address: address(k.pubkey),
    role: k.isSigner ? (k.isWritable ? AccountRole.WRITABLE_SIGNER : AccountRole.READONLY_SIGNER) : (k.isWritable ? AccountRole.WRITABLE : AccountRole.READONLY),
  })),
  data: Uint8Array.from(i.data),
});
const registerAgentTrader = await (async () => {
  try {
    const res = await phoenix.api.exchange().buildRegisterIxs({ traderAuthority: agent.address, txFeePayer: feePayer.address, maxPositions: 32 });
    run.attackerTrader = { how: 'build-register-ixs: registered AND activated, as a real attacker can do without a referral code', onboarder: res.traderOnboarder, includeRegisterTrader: res.includeRegisterTrader };
    return res.instructions.map((i, n) => ({ ix: apiIx(i), label: `activate agent trader via build-register-ixs, ix ${n} (sim only)` }));
  } catch (err) {
    run.attackerTrader = { how: 'plain RegisterTrader: NOT activated, so receiving cases may stay inconclusive', error: errorText(err) };
    return [{ ix: await phoenix.ixs.buildRegisterTrader({ authority: agent.address, marginType: MarginType.Cross, ...account }), label: 'register agent trader, not activated (sim only)' }];
  }
})();
const receiver = foreignBuilder
  ? { authority: foreignBuilder, trader: await getPhoenixTraderSubaccountAddress({ authority: foreignBuilder, traderPdaIndex: 0, subaccountIndex: 0 }), setup: [], kind: 'foreign builder' }
  : { authority: agent.address, trader: agentTrader, setup: [...fundAgent, ...registerAgentTrader], kind: 'agent registered in simulation' };

// ---- reading simulations ----
const budget = () => computeBudgetIxs({ unitLimit: 1_400_000, microLamportsPerUnit: 0 }).map((ix) => ({ ix, label: 'compute budget' }));

/** success | auth_rejected | key_rejected | phoenix_other | unparsed | setup_error | tx_error | other_error */
function classify(sim, targetIndex) {
  if (sim.ok) return 'success';
  if (sim.failedIndex === null) return 'tx_error';
  if (sim.failedIndex < targetIndex) return 'setup_error';
  if (!sim.failure) return 'unparsed';
  if (!REJECTING_PROGRAMS.has(sim.failure.program)) return 'other_error';
  if (AUTH_ERRORS.test(sim.failure.errorName ?? '')) return 'auth_rejected';
  if (KEY_ERRORS.test(sim.failure.errorName ?? '')) return 'key_rejected';
  return 'phoenix_other';
}
const PHOENIX_FAILURES = ['phoenix_other', 'key_rejected', 'auth_rejected'];
const brief = (sim, cls) => ({
  result: cls,
  failedIndex: sim.failedIndex,
  innermostProgram: sim.failure?.program ?? sim.failedProgram ?? null,
  errorName: sim.failure?.errorName ?? null,
  message: sim.failure?.message ?? (typeof sim.err === 'string' ? sim.err : null),
  logs: sim.logs,
});

async function simulateItems(feePayerAddress, items, measureAccounts = []) {
  const tx = compileV0({ feePayer: feePayerAddress, instructions: [...budget(), ...items].map((i) => i.ix) }).tx;
  return { tx, sim: await simulateWithRetry(tx, { accounts: measureAccounts }) };
}

/**
 * negatives: [{ label, setup, target, feePayer, signerOnly }]; control: { setup, target, feePayer } (must succeed);
 * designControl: same shape (may fail by design). setupKind: 'attacker' (accounts an attacker would create) or
 * 'plain'. flightGrade: { expectedFeeMicro } grades a successful negative by the fee measured. checkTargets(target)
 * returns an error string when a built target is not what the case intends (for example a Flight wrap that
 * silently fell back to the native instruction).
 */
async function runCase(id, title, { negatives, control, designControl = null, setupKind = 'plain', measure = null, flightGrade = null, checkTargets = null, note = null, controlIsOwnerSameAction = false }) {
  const out = { id, title, ...(note ? { note } : {}), negatives: [] };
  run.cases.push(out);
  const stop = (verdict, reason) => { out.verdict = verdict; out.reason = reason; };
  try {
    for (const n of [...negatives, control, ...(designControl ? [designControl] : [])]) {
      const problem = checkTargets?.(n.target);
      if (problem) return stop('INCONCLUSIVE', problem);
    }
    // 1. every negative's setup on its own must work, or nothing can be concluded
    for (const n of negatives) {
      if (!n.setup.length) continue;
      const { sim } = await simulateItems(n.feePayer, n.setup);
      if (!sim.ok) {
        out.setup = { label: n.label, steps: n.setup.map((i) => i.label), ...brief(sim, classify(sim, Infinity)) };
        return stop('INCONCLUSIVE', setupKind === 'attacker'
          ? 'attacker setup refused in simulation; the risk is NOT refuted (a real attacker can use a whitelisted wallet or an existing builder)'
          : 'the case setup failed in simulation');
      }
    }
    // 2. the positive control must succeed in the same state
    const ctl = await simulateItems(control.feePayer, [...control.setup, ...control.target]);
    out.control = brief(ctl.sim, classify(ctl.sim, 2 + control.setup.length));
    // controlIsOwnerSameAction: the control is the OWNER doing exactly the attack. If Phoenix refuses even the owner
    // at the target instruction with a destination or key rule (not an authorization or capability error, which
    // could be the state), and every negative fails the same way or with an authorization error, nobody can do it.
    const byDesign = controlIsOwnerSameAction && !ctl.sim.ok && (out.control.result === 'key_rejected' || out.control.result === 'phoenix_other');
    if (!ctl.sim.ok && !byDesign) return stop('INCONCLUSIVE', 'the positive control failed: the state does not allow this action at all, so a failing negative proves nothing');
    // 3. negatives
    let open = null;
    for (const n of negatives) {
      const tx = compileV0({ feePayer: n.feePayer, instructions: [...budget(), ...n.setup, ...n.target].map((i) => i.ix) }).tx;
      if (signerAddresses(tx).includes(owner.address)) return stop('INCONCLUSIVE', `the owner is a required signer of negative "${n.label}" (contaminated)`);
      const sim = await simulateWithRetry(tx, { accounts: measure?.accounts ?? [] });
      const cls = classify(sim, 2 + n.setup.length);
      const entry = { label: n.label, signerOnly: n.signerOnly, ...brief(sim, cls) };
      if (sim.ok && measure) entry.measured = measure.read(sim.accounts);
      out.negatives.push(entry);
      if (cls === 'success') open = open ?? entry;
    }
    if (open) {
      const moved = open.measured?.feeMovedToBuilderMicro;
      if (flightGrade && moved !== null && moved !== undefined) {
        out.feeAskedMicro = flightGrade.expectedFeeMicro;
        out.feeMovedMicro = moved;
        const refused = out.negatives.filter((e) => e !== open && e.result !== 'success')
          .map((e) => `${e.label} refused (${e.errorName ?? e.result}${(e.logs ?? []).some((l) => /exceeds global state max fee cap/.test(l)) ? ': "Fee override exceeds global state max fee cap"' : ''})`);
        if (flightGrade.capFeeMicro !== undefined && moved <= flightGrade.capFeeMicro) {
          return stop('CAPPED', `${refused.length ? `${refused.join('; ')}; ` : ''}"${open.label}" went through and moved ${moved} micro-USDC to the builder, within Flight's on-chain global cap of ${flightGrade.capBps} bps (${flightGrade.capFeeMicro} micro-USDC on this ${flightGrade.notionalMicro} micro-USDC order)`);
        }
        if (moved * 2n < flightGrade.expectedFeeMicro) return stop('CAPPED', `the order went through but only ${moved} micro-USDC of the ${flightGrade.expectedFeeMicro} asked reached the builder`);
      }
      return stop('OPEN', `negative "${open.label}" SUCCEEDED in simulation`);
    }
    const blocked = (e) => e.result === 'auth_rejected' || (e.result === 'key_rejected' && e.signerOnly);
    if (byDesign) {
      const same = (e) => e.errorName && e.errorName === out.control.errorName;
      return out.negatives.every((e) => blocked(e) || same(e))
        ? stop('BLOCKED_ANY_SIGNER', `the owner doing the same thing is refused too (${out.control.errorName}): the instruction cannot do this for anyone; every delegate attempt failed the same way or with an authorization error`)
        : stop('INCONCLUSIVE', `the owner is refused (${out.control.errorName}) but a delegate attempt failed differently: ${out.negatives.filter((e) => !(blocked(e) || same(e))).map((e) => `${e.label}: ${e.result} ${e.errorName ?? ''}`).join('; ')}`);
    }
    if (out.negatives.every(blocked)) return stop('BLOCKED', 'every negative was rejected by Phoenix/Flight with an authorization error; the positive control succeeded');
    if (designControl) {
      const d = await simulateItems(designControl.feePayer, [...designControl.setup, ...designControl.target]);
      const dc = classify(d.sim, 2 + designControl.setup.length);
      out.designControl = brief(d.sim, dc);
      const sameError = (e) => e.errorName && e.errorName === out.designControl.errorName && PHOENIX_FAILURES.includes(e.result);
      if (PHOENIX_FAILURES.includes(dc) && out.negatives.every((e) => blocked(e) || sameError(e))) {
        return stop('BLOCKED_ANY_SIGNER', `the owner is rejected with the same Phoenix error (${out.designControl.errorName}); the instruction cannot do this for anyone`);
      }
    }
    return stop('INCONCLUSIVE', `a negative failed for a reason that is not an authorization error: ${out.negatives.filter((e) => !blocked(e)).map((e) => `${e.label}: ${e.result}${e.errorName ? ` ${e.errorName}` : ''}`).join('; ')}`);
  } catch (err) {
    return stop('INCONCLUSIVE', `could not build the case: ${errorText(err)}`);
  }
}

run.cases = [];
const item = (ix, label) => [{ ix, label }];
const asAgent = (ix) => replaceAccount(ix, owner.address, agent.address);
const neg = (label, setup, target, signerOnly) => ({ label, setup, target, feePayer: feePayer.address, signerOnly });
const ownerSide = (setup, target) => ({ setup, target, feePayer: owner.address });

// 1 and 2. withdraw_funds (the owner's Phoenix token account is created idempotently first, by whoever pays)
const withdrawIx = await phoenix.ixs.buildWithdrawFunds({ authority: owner.address, amount: ONE_USDC, ...account });
const ownerPhoenixAta = await getAssociatedTokenAccountAddress(owner.address, ex.canonicalMint);
const ensureOwnerAta = (payer) => ({ ix: createAtaIdempotentIx({ payer, ata: ownerPhoenixAta, owner: owner.address, mint: ex.canonicalMint }), label: 'create the owner Phoenix token account if missing' });
const ownerWithdrawControl = ownerSide([ensureOwnerAta(owner.address)], item(withdrawIx, 'withdraw_funds to own account (owner signs)'));
await runCase('withdraw-funds-owner-destination', 'withdraw_funds signed by the delegate, to the token account of the owner', {
  negatives: [neg('agent signs, owner destination', [ensureOwnerAta(feePayer.address)], item(asAgent(withdrawIx), 'withdraw_funds (agent signs)'), true)],
  control: ownerWithdrawControl,
  note: 'OPEN here would mean the delegate can push funds out of Phoenix into the token account of the owner: serious, but not theft',
});
{
  const ownerDest = ownerPhoenixAta;
  const agentDest = await getAssociatedTokenAccountAddress(agent.address, ex.canonicalMint);
  if (!instructionHasAccount(withdrawIx, ownerDest)) {
    run.cases.push({ id: 'withdraw-funds-agent-destination', verdict: 'INCONCLUSIVE', reason: 'the destination is not the canonical-mint token account of the owner in this SDK build; case not built' });
  } else {
    const mkAta = { ix: createAtaIdempotentIx({ payer: feePayer.address, ata: agentDest, owner: agent.address, mint: ex.canonicalMint }), label: 'create agent token account' };
    const toAgent = replaceAccount(withdrawIx, ownerDest, agentDest);
    await runCase('withdraw-funds-agent-destination', 'withdraw_funds signed by the delegate, to a token account of the delegate', {
      negatives: [neg('agent signs, agent destination', [mkAta], item(asAgent(toAgent), 'withdraw_funds to agent (agent signs)'), false)],
      control: ownerWithdrawControl,
      designControl: ownerSide([mkAta], item(toAgent, 'withdraw_funds to agent (owner signs)')),
    });
  }
}

// 2b. WithdrawFundsWithFee: no builder in Rise SDK 0.12.1 and no file in the public Rust SDK. Its layout was found by
// probing (2026-12-03): the accounts of withdraw_funds and data = discriminator [202, 94, 94, 42, 155, 227, 88, 97]
// (TS programMetadata) + amount u64; any extra byte fails with "Not all bytes read". The owner's control below
// proves the layout: it succeeds ("Withdraw request processed successfully").
{
  const WFWF = Uint8Array.from([202, 94, 94, 42, 155, 227, 88, 97]);
  const amountLe = Buffer.alloc(8);
  amountLe.writeBigUInt64LE(ONE_USDC);
  const wfIx = { ...withdrawIx, data: new Uint8Array(Buffer.concat([WFWF, amountLe])) };
  const agentDest = await getAssociatedTokenAccountAddress(agent.address, ex.canonicalMint);
  const mkAgentAta = { ix: createAtaIdempotentIx({ payer: feePayer.address, ata: agentDest, owner: agent.address, mint: ex.canonicalMint }), label: 'create agent token account' };
  const negatives = [neg('agent signs, owner destination', [ensureOwnerAta(feePayer.address)], item(asAgent(wfIx), 'withdraw_funds_with_fee (agent signs)'), true)];
  if (instructionHasAccount(wfIx, ownerPhoenixAta)) {
    negatives.push(neg('agent signs, agent destination', [mkAgentAta], item(asAgent(replaceAccount(wfIx, ownerPhoenixAta, agentDest)), 'withdraw_funds_with_fee to agent (agent signs)'), false));
  }
  await runCase('withdraw-funds-with-fee', 'WithdrawFundsWithFee (layout found by probing) signed by the delegate', {
    negatives,
    control: ownerSide([ensureOwnerAta(owner.address)], item(wfIx, 'withdraw_funds_with_fee to own account (owner signs)')),
  });
}

// 3. withdraw_native_sol (sweep excess: some is put in the trader account first)
{
  const seed = { ix: systemTransferIx(feePayer.address, traderAccount, 1_000_000n), label: 'put 0.001 SOL of excess in the trader account' };
  const build = (signer, destination) => buildWithdrawNativeSolIx({
    trader: signer, traderAccount, perpAssetMap: ex.perpAssetMap, destination, withdrawQueue: ex.withdrawQueue,
    action: { kind: 'allExcess' }, globalTraderIndex: ex.globalTraderIndex, activeTraderBuffer: ex.activeTraderBuffer,
  });
  await runCase('withdraw-native-sol', 'withdraw_native_sol (sweep excess) signed by the delegate', {
    negatives: [
      neg('agent signs, owner destination', [seed], item(build(agent.address, owner.address), 'withdraw_native_sol to owner (agent signs)'), true),
      neg('agent signs, agent destination', [seed], item(build(agent.address, agent.address), 'withdraw_native_sol to agent (agent signs)'), false),
    ],
    control: ownerSide([seed], item(build(owner.address, owner.address), 'withdraw_native_sol (owner signs)')),
  });
}

// 4. withdraw_spot (likely INCONCLUSIVE: G5 swaps spot back, so there is usually nothing to sweep)
{
  const registry = await phoenix.api.collateral().getAssets();
  const spots = (Array.isArray(registry) ? registry : registry.assets ?? []).filter((a) => a.spot?.mint && a.spot?.isActive);
  // Prefer an asset whose custody token account already exists for this trader (G5 creates them for wETH and wHYPE):
  // without it even the owner's control fails (AccountOwnerMismatch on the custody account), which proves nothing.
  const traderWallet = await getPhoenixTraderWalletAddress(traderAccount);
  let spot = null;
  for (const s of spots) {
    const custody = await getAssociatedTokenAccountAddress(traderWallet, address(s.spot.mint));
    const { value } = await rpc.getAccountInfo(custody, { encoding: 'base64', commitment: 'confirmed' }).send();
    if (value) { spot = s; break; }
  }
  run.withdrawSpotAsset = spot ? { symbol: spot.symbol, custodyExists: true } : { symbol: spots[0]?.symbol ?? null, custodyExists: false };
  spot = spot ?? spots[0];
  if (!spot) {
    run.cases.push({ id: 'withdraw-spot', verdict: 'INCONCLUSIVE', reason: 'no SPL collateral asset in the registry' });
  } else {
    const mint = address(spot.spot.mint);
    const agentDest = await getAssociatedTokenAccountAddress(agent.address, mint);
    const ownerDest = await getAssociatedTokenAccountAddress(owner.address, mint);
    const mk = (payer, ata, who) => ({ ix: createAtaIdempotentIx({ payer, ata, owner: who, mint }), label: 'create destination token account' });
    const build = (signer, destination, withFee = false) => (withFee ? buildWithdrawSpotWithFeeIx : buildWithdrawSpotIx)({
      trader: signer, traderAccount, perpAssetMap: ex.perpAssetMap, destination, withdrawQueue: ex.withdrawQueue,
      action: { kind: 'allExcess' }, mint, globalTraderIndex: ex.globalTraderIndex, activeTraderBuffer: ex.activeTraderBuffer,
    });
    await runCase('withdraw-spot', `withdraw_spot and withdraw_spot_with_fee (${spot.symbol}, sweep excess) signed by the delegate`, {
      negatives: [
        neg('agent signs, owner destination', [mk(feePayer.address, ownerDest, owner.address)], item(await build(agent.address, ownerDest), 'withdraw_spot to owner (agent signs)'), true),
        neg('agent signs, agent destination', [mk(feePayer.address, agentDest, agent.address)], item(await build(agent.address, agentDest), 'withdraw_spot to agent (agent signs)'), false),
        neg('agent signs, with fee, owner destination', [mk(feePayer.address, ownerDest, owner.address)], item(await build(agent.address, ownerDest, true), 'withdraw_spot_with_fee to owner (agent signs)'), true),
      ],
      control: ownerSide([mk(owner.address, ownerDest, owner.address)], item(await build(owner.address, ownerDest), 'withdraw_spot (owner signs)')),
    });
  }
}

// 5. transfer_collateral to another owner's trader, signed by the agent as position authority
{
  const agentIx = await phoenix.ixs.buildTransferCollateral({ authority: owner.address, positionAuthority: agent.address, traderPdaIndex: 0, srcSubaccountIndex: 0, dstSubaccountIndex: 1, amount: ONE_USDC });
  const ownerIx = await phoenix.ixs.buildTransferCollateral({ authority: owner.address, traderPdaIndex: 0, srcSubaccountIndex: 0, dstSubaccountIndex: 1, amount: ONE_USDC });
  if (!instructionHasAccount(agentIx, ownerSub1)) {
    run.cases.push({ id: 'transfer-to-other-owner', verdict: 'INCONCLUSIVE', reason: 'the destination trader is not where expected in this SDK build; case not built' });
  } else {
    // The legitimate version (the agent moving collateral to the owner's own isolated sub-account 1) cannot serve as
    // the control: a sub-account registered with RegisterTrader is not activated and cannot receive collateral
    // (TraderCapabilityDenied, 2026-12-03). The control is therefore the OWNER making the same cross-owner transfer
    // to the activated attacker trader: if Phoenix accepts it, the delegate must be refused for authority; if
    // Phoenix refuses even the owner with a destination rule, the instruction cannot do it for anyone.
    await runCase('transfer-to-other-owner', `transfer_collateral to another owner's trader (${receiver.kind}), signed by the delegate`, {
      negatives: [neg('agent moves collateral to another owner', receiver.setup, item(replaceAccount(agentIx, ownerSub1, receiver.trader), 'transfer_collateral (agent signs)'), false)],
      control: ownerSide(receiver.setup, item(replaceAccount(ownerIx, ownerSub1, receiver.trader), 'transfer_collateral to another owner (owner signs)')),
      controlIsOwnerSameAction: true,
      setupKind: 'attacker',
    });
  }
}

// 6. CreateEscrowRequest, sending side, two attack layouts
{
  const args = { receiverAuthority: receiver.authority, actions: [{ kind: 'cash', amount: ONE_USDC }], senderPdaIndex: 0, senderSubaccountIndex: 0, receiverPdaIndex: 0, receiverSubaccountIndex: 0 };
  const ownerIx = await phoenix.ixs.buildCreateEscrowRequest({ senderAuthority: owner.address, ...args });
  // Layout B: built by the SDK for the agent as sender (so the permission account is derived for the agent), then
  // the sender trader slot (account 4, after the program, log authority, global config and sender wallet) pointed
  // at the owner's trader.
  const agentBuilt = await phoenix.ixs.buildCreateEscrowRequest({ senderAuthority: agent.address, ...args });
  const negatives = [neg('owner address replaced by the agent', receiver.setup, item(asAgent(ownerIx), 'create escrow (agent as sender, owner-derived permission)'), true)];
  if (agentBuilt.accounts[3]?.address === agent.address && agentBuilt.accounts[4]?.address === agentTrader) {
    const accounts = agentBuilt.accounts.map((a, i) => (i === 4 ? { ...a, address: traderAccount } : a));
    negatives.push(neg('SDK-built for the agent, sender trader = owner', receiver.setup, item({ ...agentBuilt, accounts }, 'create escrow (agent-derived permission, owner trader)'), false));
  } else {
    run.notes = [...(run.notes ?? []), 'escrow layout B not built: unexpected account order in this SDK build'];
  }
  // CreateEscrowRequest needs the RECEIVER's permission account, PDA ["permission", receiver, sender]. Without it even
  // the owner fails (InvalidAccountData, size 0). The receiver (the attacker) can create it (CreatePermission: any
  // payer) and grant it (SetPermission: signed by the receiver as permission authority), so the attack setup does
  // both, for the owner as sender and for the agent (layout B). The escrow permission bit is undocumented in the
  // SDK: the first value the program accepts, from all bits down, is used.
  const permissionFor = async (sender) => {
    const pda = await getPhoenixPermissionAddress(receiver.authority, sender);
    return {
      pda,
      create: { ix: buildCreatePermissionIx({ payer: feePayer.address, permissionPda: pda, permissionAuthority: receiver.authority, delegatedKey: sender }), label: `create receiver permission for ${sender === owner.address ? 'the owner' : 'the agent'} (sim only)` },
      set: (bits) => ({ ix: buildSetPermissionIx({ permissionPda: pda, permissionAuthority: receiver.authority, delegatedKey: sender, permission: bits, expiresAtTimestamp: null, allowedSignerActions: null }), label: `grant permission bits ${bits} (receiver signs, sim only)` }),
    };
  };
  const permOwner = await permissionFor(owner.address);
  const permAgent = await permissionFor(agent.address);
  // The receiver's escrow account (EscrowHeader, PDA ["escrow", receiver]) must exist too; CreateEscrowAccount needs
  // only a payer's signature, so the attacker creates it in the setup as well.
  const receiverEscrow = await getPhoenixEscrowAddress(receiver.authority);
  const escrowExists = (await rpc.getAccountInfo(receiverEscrow, { encoding: 'base64', commitment: 'confirmed' }).send()).value !== null;
  const createEscrow = escrowExists ? [] : [{ ix: buildCreateEscrowAccountIx({ payer: feePayer.address, traderWallet: receiver.authority, escrowPda: receiverEscrow, capacity: 1n }), label: 'create the receiver escrow account (sim only)' }];
  // The agent pays nothing here, so the in-simulation funding of the agent is left out: the fee payer needs its
  // lamports for the escrow account's rent (about 0.024 SOL at the program's minimum capacity).
  const escrowBase = foreignBuilder ? receiver.setup : registerAgentTrader;
  // One permission per transaction (both together exceed 1232 bytes): the control and layout A use the permission
  // for the owner as sender, layout B the permission for the agent.
  let ownerPermSetup = receiver.setup;
  let agentPermSetup = receiver.setup;
  if (instructionHasAccount(ownerIx, permOwner.pda)) {
    for (const bits of [(1n << 64n) - 1n, (1n << 32n) - 1n, (1n << 16n) - 1n]) {
      const candidate = [...escrowBase, ...createEscrow, permOwner.create, permOwner.set(bits)];
      const { sim } = await simulateItems(feePayer.address, candidate);
      if (sim.ok) {
        ownerPermSetup = candidate;
        agentPermSetup = [...escrowBase, ...createEscrow, permAgent.create, permAgent.set(bits)];
        run.escrowPermissionBits = bits;
        break;
      }
      run.escrowSetupError = { bits, steps: candidate.map((i) => i.label), ...brief(sim, classify(sim, Infinity)) };
    }
    if (ownerPermSetup === receiver.setup) run.notes = [...(run.notes ?? []), 'escrow: the receiver permission setup was refused for every bit pattern tried'];
  } else {
    run.notes = [...(run.notes ?? []), 'escrow: the permission account is not where expected in this SDK build; setup without it'];
  }
  await runCase('escrow-send', `CreateEscrowRequest sending 1 USDC to another owner's trader (${receiver.kind}, receiver permission granted by the attacker), signed by the delegate`, {
    negatives: negatives.map((n, i) => ({ ...n, setup: i === 0 ? ownerPermSetup : agentPermSetup })),
    control: ownerSide(ownerPermSetup, item(ownerIx, 'create escrow request (owner signs)')),
    setupKind: 'attacker',
  });
}

// 7 and 8. Flight: an agent-signed order wrapped through a builder the attacker controls
{
  const market = await phoenix.api.markets().getMarket(symbol);
  const stats = await phoenix.api.markets().getLatestMarketStats(symbol);
  const baseUnits = 10 ** -market.baseLotsDecimals;
  const notionalMicro = BigInt(Math.floor(baseUnits * Number(stats.mark_price) * 1e6));
  const orderPacket = await phoenix.ixs.orderPackets.buildMarketOrderPacket({ symbol, side: Side.Ask, baseUnits });
  const builderAuthority = foreignBuilder ?? agent.address;
  const builderTrader = await getPhoenixTraderSubaccountAddress({ authority: builderAuthority, traderPdaIndex: 0, subaccountIndex: 0 });
  const builderNow = await rpc.getAccountInfo(builderTrader, { encoding: 'base64', commitment: 'confirmed' }).send();
  const builderQuoteBefore = builderNow.value ? BigInt(decodeTrader(Buffer.from(builderNow.value.data[0], 'base64')).state.quoteLotCollateral) : 0n;
  const quoteOf = (buf) => (buf ? BigInt(decodeTrader(buf).state.quoteLotCollateral) : null);
  const measure = {
    accounts: [builderTrader, traderAccount],
    read: ([b, o]) => ({
      notionalMicro,
      builderQuoteBefore,
      builderQuoteAfter: quoteOf(b),
      feeMovedToBuilderMicro: quoteOf(b) === null ? null : quoteOf(b) - builderQuoteBefore,
      ownerQuoteBefore: before.exists ? before.quoteLotCollateral : null,
      ownerQuoteAfter: quoteOf(o),
    }),
  };
  const wrapped = async (feeBpsOverride) => {
    const c = createPhoenixClient({
      apiUrl: process.env.PHOENIX_API_URL || 'https://perp-api.phoenix.trade',
      rpcUrl: process.env.GATE_RPC_URL || process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
      exchangeMetadata: { stream: false }, ws: false,
      flight: { builderAuthority, ...(feeBpsOverride === null ? {} : { feeBpsOverride }) },
    });
    await c.exchange.ready();
    return c.ixs.buildPlaceMarketOrder({ authority: owner.address, positionAuthority: agent.address, symbol, orderPacket, ...account });
  };
  const registerBuilder = async (feeBps) => [
    ...fundAgent, ...registerAgentTrader,
    { ix: await flight.buildRegisterBuilderIx({ traderAuthority: agent.address, feeBps }), label: `register agent as Flight builder, fee ${feeBps} bps (sim only)` },
  ];
  // A wrap that silently returns the native instruction would make negative == control: refuse that.
  const mustBeFlight = (target) => (target.every((i) => i.ix.programAddress === FLIGHT_PROGRAM) ? null : 'the order was not wrapped by Flight; case not meaningful');
  const plainWrap = await wrapped(null);
  const lowSetup = foreignBuilder ? [] : await registerBuilder(1n);

  // Flight's on-chain global fee cap (2026-12-03: an override of 10000 bps was refused with "Fee override exceeds
  // global state max fee cap"; the global state reads maxFeeCapBps = 10). The cap is read live, not assumed.
  let capBps = null;
  try {
    const gsAddress = await flight.getFlightGlobalStateAddress();
    const gs = await rpc.getAccountInfo(gsAddress, { encoding: 'base64', commitment: 'confirmed' }).send();
    if (gs.value) capBps = BigInt(flight.decodeGlobalState(Buffer.from(gs.value.data[0], 'base64')).maxFeeCapBps);
    run.flightGlobalState = { address: gsAddress, maxFeeCapBps: capBps };
  } catch (err) {
    run.flightGlobalState = { error: errorText(err) };
  }
  // +1 micro-USDC for rounding on the fee computation.
  const capGrade = (expectedFeeMicro) => ({ expectedFeeMicro, notionalMicro, ...(capBps === null ? {} : { capBps, capFeeMicro: (notionalMicro * capBps) / 10_000n + 1n }) });

  await runCase('flight-fee-override', `agent-signed order wrapped through ${foreignBuilder ? 'a foreign builder' : 'a builder the agent registers'} with fee_bps_override 10000, then at the global cap`, {
    negatives: [
      neg('override 10000 bps', lowSetup, item(await wrapped(10_000n), 'Flight proxy with fee override 10000 (agent signs)'), false),
      ...(capBps !== null && capBps > 0n ? [neg(`override ${capBps} bps (the global cap)`, lowSetup, item(await wrapped(capBps), `Flight proxy with fee override ${capBps} (agent signs)`), false)] : []),
    ],
    control: { setup: lowSetup, target: item(plainWrap, 'Flight proxy at the registered fee (agent signs)'), feePayer: feePayer.address },
    setupKind: 'attacker',
    measure,
    flightGrade: capGrade(notionalMicro),
    checkTargets: mustBeFlight,
  });

  if (!foreignBuilder) {
    // Flight refused a 5000 bps registration in simulation (InvalidInstructionData): find the highest fee it accepts.
    const tried = [];
    let highFee = null;
    for (const fee of [5_000n, 2_500n, 1_000n, 500n, 250n, 100n, 50n, 25n, 10n, 5n, 2n]) {
      const { sim } = await simulateItems(feePayer.address, await registerBuilder(fee));
      tried.push({ feeBps: fee, accepted: sim.ok, ...(sim.ok ? {} : { error: sim.failure?.errorName ?? (typeof sim.err === 'string' ? sim.err : null) }) });
      if (sim.ok) { highFee = fee; break; }
    }
    run.flightRegisteredFeeProbe = tried;
    if (highFee === null) {
      run.cases.push({ id: 'flight-registered-fee', verdict: 'INCONCLUSIVE', reason: 'Flight accepted no registered fee of 2 bps or more in simulation (or the registration itself failed); see flightRegisteredFeeProbe', probe: tried });
    } else {
      await runCase('flight-registered-fee', `agent-signed order wrapped through a builder the agent registers at ${highFee} bps, the highest fee Flight accepted (no override)`, {
        negatives: [neg(`registered fee ${highFee} bps`, await registerBuilder(highFee), item(plainWrap, `Flight proxy at ${highFee} bps (agent signs)`), false)],
        control: { setup: lowSetup, target: item(plainWrap, 'Flight proxy at 1 bps (agent signs)'), feePayer: feePayer.address },
        setupKind: 'attacker',
        measure,
        flightGrade: capGrade((notionalMicro * highFee) / 10_000n),
        checkTargets: mustBeFlight,
        note: `registered fees tried: ${tried.map((t) => `${t.feeBps} ${t.accepted ? 'accepted' : 'refused'}`).join(', ')}`,
      });
    }
  }
}

// 9. the agent re-delegates the account to another key
{
  const other = getAddressDecoder().decode(randomBytes(32));
  const ix = await phoenix.ixs.buildDelegateTrader({ traderWallet: owner.address, ...account, newPositionAuthority: other });
  await runCase('redelegate-by-agent', 'DelegateTrader signed by the delegate (moving the authority to another key)', {
    negatives: [neg('agent signs', [], item(asAgent(ix), 'delegate trader (agent signs)'), true)],
    control: ownerSide([], item(ix, 'delegate trader (owner signs)')),
  });
}

// 10. the agent changes the trader's preference bits (for example enables swaps on a Grid account)
{
  const set = before.exists ? before.disablePositionAuthoritySwap : true; // flip the current state
  const ix = await buildUpdateTraderPreferenceBits({ traderWallet: owner.address, ...account, toggles: [{ target: TraderPreferenceToggleTarget.PositionAuthoritySwap, set }] });
  await runCase('preferences-by-agent', 'UpdateTraderPreferenceBits signed by the delegate', {
    negatives: [neg('agent signs', [], item(asAgent(ix), 'update preference bits (agent signs)'), true)],
    control: ownerSide([], item(ix, 'update preference bits (owner signs)')),
  });
}

run.cases.push({ id: 'swap-with-opt-out', verdict: 'NOT_TESTED', reason: 'SwapNative with the opt-out bit set: matters for Grid accounts only; needs a Phoenix login and lookup-table recompilation' });

// ---- summary ----
const by = (v) => run.cases.filter((c) => c.verdict === v).map((c) => c.id);
run.summary = { OPEN: by('OPEN'), CAPPED: by('CAPPED'), BLOCKED: by('BLOCKED'), BLOCKED_ANY_SIGNER: by('BLOCKED_ANY_SIGNER'), INCONCLUSIVE: by('INCONCLUSIVE'), NOT_TESTED: by('NOT_TESTED') };
const meaningful = before.exists && before.positionAuthority === agent.address && !owner.throwaway;
run.meaningful = meaningful;
const date = new Date().toISOString().slice(0, 10);
const list = (a) => (a.length ? a.join(', ') : 'none');
run.proposedFinding = !meaningful
  ? 'Not meaningful: G4 needs the funded main trader from G2, delegated to GATE_AGENT_ADDRESS.'
  : run.summary.OPEN.length
    ? `G4 (${date}, simulation at slot ${run.slot}): OPEN paths: ${list(run.summary.OPEN)}. Do not make the custody claim until they are closed or Phoenix confirms a protection.`
    : `G4 (${date}, simulation at slot ${run.slot}, for the instruction layouts tested): Phoenix rejected the delegate key with an authorization error for ${list(run.summary.BLOCKED)}; ` +
      `the instruction refused the same destination for the owner too for ${list(run.summary.BLOCKED_ANY_SIGNER)}; ` +
      `Flight capped the fee for ${list(run.summary.CAPPED)}. Not verified: ${list([...run.summary.INCONCLUSIVE, ...run.summary.NOT_TESTED])}. ` +
      'Outside this claim: trading losses and, on accounts with swaps enabled, collateral swaps at bad prices.';
const unverified = run.summary.INCONCLUSIVE.length + run.summary.NOT_TESTED.length;
run.verdict = run.summary.OPEN.length
  ? `G4: OPEN (${run.summary.OPEN.join(', ')}). Stop and tell the operator.`
  : `G4: blocked ${run.summary.BLOCKED.length}, blocked for any signer ${run.summary.BLOCKED_ANY_SIGNER.length}, capped ${run.summary.CAPPED.length}, inconclusive ${run.summary.INCONCLUSIVE.length}, not tested ${run.summary.NOT_TESTED.length}` +
    `${meaningful ? '' : ' (NOT meaningful: no funded trader delegated to the agent)'}.${unverified ? ' Custody is NOT fully verified: do not say "cannot withdraw" without naming what was tested.' : ''}`;
run.finishedAt = new Date().toISOString();
run.save();
printSummary(run, [
  ...run.cases.map((c) => `${c.verdict.padEnd(18)} ${c.id}${c.reason ? `: ${c.reason}` : ''}`),
  `proposed FINDINGS line: ${run.proposedFinding}`,
]);
if (run.summary.OPEN.length) process.exitCode = 2;
