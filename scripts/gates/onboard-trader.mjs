// Gate step before G2: ACTIVATE the owner's Phoenix trader account without a referral code.
//
// Found 2026-12-03: a new Phoenix trader can register but has no deposit capability (TraderCapabilityDenied at
// deposit_funds; flags CAN_PLACE_LIMIT | CAN_PLACE_MARKET only) until it is activated. Phoenix pointed us to
// https://docs.phoenix.trade/sdk/register, path "without a referral code":
//   1. POST /v1/exchange/build-register-ixs { traderAuthority, txFeePayer, maxPositions }
//   2. build the transaction locally from exactly those instructions and sign it with the FEE PAYER only
//      (the trader authority does not sign: it is only the key the trader account derives from);
//   3. POST /v1/exchange/send-register-ixs: Phoenix validates it, adds its onboarder signature, simulates it,
//      checks the onboarder pays no lamports, sends it and returns the signature.
// The fee payer pays the rent: about 0.0084 SOL for 32 positions (the Phoenix app's figure), about 0.0279 SOL for 128.
//
// Dry run (default): asks Phoenix for the instructions, checks them (Phoenix program only, the trader account is the
// owner's main account, only the fee payer and Phoenix's onboarder sign, the owner never signs), simulates them, and
// simulates the next step too (onboarding + 10 USDC deposit + enable swaps + delegate) to show the deposit would
// pass. Loads no key, signs nothing, sends nothing.
// Live (--live, the operator's go): the fee-payer key signs those exact bytes; the signature is recorded before the
// send; sent ONCE to Phoenix; then the chain is read: the trader exists and has the deposit capability.
//
// Usage: npm run gate:onboard -- [--max-positions=32] [--live]
import { TraderPreferenceToggleTarget, buildUpdateTraderPreferenceBits, decodeTrader } from '@ellipsis-labs/rise';
import {
  AccountRole,
  address,
  getBase64EncodedWireTransaction,
  getSignatureFromTransaction,
  partiallySignTransaction,
} from '@solana/kit';
import {
  MAIN_ACCOUNT,
  PHOENIX_PROGRAM,
  banner,
  compileV0,
  computeBudgetIxs,
  connections,
  errorText,
  installErrorGuard,
  latestBlockhash,
  messageHash,
  openRun,
  parseArgs,
  partyLabel,
  printSummary,
  programIds,
  readMainTrader,
  resolveParty,
  signerAddresses,
  simulate,
  solBalance,
  toJson,
  whitelistStatus,
} from './lib/gate.mjs';

installErrorGuard('ONBOARD');
const CAN_DEPOSIT = 1 << 4; // SDK referralActivationTx.ts TRADER_CAPABILITY_CAN_DEPOSIT
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const { live, opts } = parseArgs(['max-positions']);
const maxPositions = Number(opts['max-positions'] ?? 32);
if (!Number.isInteger(maxPositions) || maxPositions < 32 || maxPositions > 128) throw new Error('--max-positions must be 32..128');

const { rpc, phoenix, rpcLabel } = connections({ live });
banner('ONBOARD', live, rpcLabel);
const run = openRun('ONBOARD', live ? 'live' : 'dry');
const owner = await resolveParty('owner', { live: false }); // the owner never signs here: its key is never loaded
const agent = await resolveParty('agent', { live: false }); // address only, for the follow-up simulation
const feePayerParty = await resolveParty('feePayer', { live });
if (owner.throwaway && live) throw new Error('live mode needs GATE_OWNER_ADDRESS');
if (feePayerParty.address === owner.address) throw new Error('use the fee-payer key, not the owner, so the owner never signs');
run.inputs = { maxPositions, owner: partyLabel(owner), agent: partyLabel(agent), feePayer: partyLabel(feePayerParty) };
run.whitelist = { owner: await whitelistStatus(phoenix, owner.address) };

await phoenix.exchange.ready();
const before = await readMainTrader(rpc, owner.address);
const flagsBefore = before.exists ? await capabilityFlags(before.traderAddress) : null;
run.stateBefore = { traderAddress: before.traderAddress, exists: before.exists, capabilityFlags: flagsBefore, canDeposit: flagsBefore !== null && (flagsBefore & CAN_DEPOSIT) !== 0 };

if (run.stateBefore.canDeposit) {
  run.verdict = 'Already activated: the trader account can deposit. Nothing to do; run G2 next (it skips registration and deposit for an existing trader unless --deposit-again).';
  finish();
} else {
  const built = await buildOnboarding();
  if (!built.ok) {
    run.verdict = `Phoenix's onboarding instructions did not pass the checks; nothing signed (see run.checks${built.error ? `, ${built.error}` : ''}).`;
    finish();
    process.exitCode = 1;
  } else if (!live) {
    await dryFollowUp(built);
    run.verdict = `Onboarding ${run.simulateOnboarding.ok ? 'simulates OK' : 'FAILED in simulation'}; onboarding + deposit + enable swaps + delegate ${run.simulateFollowUp?.ok ? 'simulates OK' : 'FAILED in simulation'}${owner.throwaway ? ' (random owner address: not meaningful)' : ''}.`;
    finish();
  } else {
    try {
      await goLive(built);
    } catch (err) {
      stop(`unexpected error: ${errorText(err)}. If a signature was recorded, check it on Solscan before any rerun.`);
    }
  }
}

/** Phoenix's instructions for this owner, converted, checked and simulated. Never signed here. */
async function buildOnboarding() {
  let res;
  try {
    res = await phoenix.api.exchange().buildRegisterIxs({ traderAuthority: owner.address, txFeePayer: feePayerParty.address, maxPositions });
  } catch (err) {
    return { ok: false, error: errorText(err) };
  }
  const instructions = res.instructions.map((i) => ({
    programAddress: address(i.programId),
    accounts: i.keys.map((k) => ({
      address: address(k.pubkey),
      role: k.isSigner ? (k.isWritable ? AccountRole.WRITABLE_SIGNER : AccountRole.READONLY_SIGNER) : (k.isWritable ? AccountRole.WRITABLE : AccountRole.READONLY),
    })),
    data: Uint8Array.from(i.data),
  }));
  const { tx, size } = compileV0({ feePayer: feePayerParty.address, instructions });
  const signers = signerAddresses(tx);
  run.phoenixResponse = {
    traderPda: res.traderPda, traderOnboarder: res.traderOnboarder, txFeePayer: res.txFeePayer,
    maxPositions: res.maxPositions, includeRegisterTrader: res.includeRegisterTrader,
    instructions: res.instructions.map((i) => ({ programId: i.programId, accounts: i.keys.length, signers: i.keys.filter((k) => k.isSigner).map((k) => k.pubkey) })),
  };
  run.checks = {
    onlyPhoenixProgram: programIds(tx).every((p) => p === PHOENIX_PROGRAM),
    traderIsOwnersMainAccount: res.traderPda === before.traderAddress,
    feePayerAsRequested: res.txFeePayer === feePayerParty.address && signers[0] === feePayerParty.address,
    ownerIsNotSigner: !signers.includes(owner.address),
    onlyFeePayerAndOnboarderSign: signers.every((s) => s === feePayerParty.address || s === res.traderOnboarder),
    onboarderIsNotFeePayer: res.traderOnboarder !== feePayerParty.address,
    maxPositionsAsRequested: res.maxPositions === maxPositions,
    fits: size <= 1232,
  };
  run.size = { bytes: size, signers };
  run.simulateOnboarding = { ...(await simulate(rpc, tx)), meaningful: !owner.throwaway && !feePayerParty.throwaway };
  return { ok: Object.values(run.checks).every(Boolean), res, instructions };
}

/** Dry only: onboarding followed by what G2 sends next, in one simulated transaction (no signatures checked). */
async function dryFollowUp({ instructions }) {
  const account = { traderPdaIndex: MAIN_ACCOUNT.traderPdaIndex, traderSubaccountIndex: MAIN_ACCOUNT.traderSubaccountIndex };
  const deposit = await phoenix.ixs.buildDepositIxs({ authority: owner.address, amount: 10_000_000n, ...account });
  const toggle = await buildUpdateTraderPreferenceBits({ traderWallet: owner.address, ...account, toggles: [{ target: TraderPreferenceToggleTarget.PositionAuthoritySwap, set: true }] });
  const delegate = await phoenix.ixs.buildDelegateTrader({ traderWallet: owner.address, ...account, newPositionAuthority: agent.address });
  const all = [...computeBudgetIxs({ unitLimit: 600_000, microLamportsPerUnit: 100_000 }), ...instructions, ...deposit.instructions, toggle, delegate];
  const { tx } = compileV0({ feePayer: feePayerParty.address, instructions: all });
  run.simulateFollowUp = { ...(await simulate(rpc, tx)), meaningful: !owner.throwaway && !agent.throwaway, note: 'one simulated transaction; live, onboarding goes through Phoenix first and G2 sends the rest' };
}

async function goLive({ res, instructions }) {
  if (!run.simulateOnboarding.ok) return stop('onboarding failed in simulation; nothing signed');
  const lamportsBefore = await solBalance(rpc, feePayerParty.address);
  const blockhash = await latestBlockhash(rpc);
  const { tx, lastValidBlockHeight } = compileV0({ feePayer: feePayerParty.address, instructions, blockhash });
  // Re-check the exact bytes about to be signed.
  const signers = signerAddresses(tx);
  if (signers[0] !== feePayerParty.address || signers.includes(owner.address) || !signers.every((s) => s === feePayerParty.address || s === res.traderOnboarder)) {
    return stop('unexpected signers in the transaction to sign; nothing signed');
  }
  const signed = await partiallySignTransaction([feePayerParty.signer.keyPair], tx);
  const signature = getSignatureFromTransaction(signed); // the fee payer signs first: this is the transaction id
  const entry = { label: 'onboard', signature, messageHash: messageHash(signed), lastValidBlockHeight, status: 'sending' };
  run.sends.push(entry);
  run.save(); // on disk before the send
  console.error(`[onboard] sending through Phoenix ${signature}  https://solscan.io/tx/${signature}`);
  try {
    const sent = await phoenix.api.exchange().sendRegisterIxs({
      transaction: getBase64EncodedWireTransaction(signed),
      traderAuthority: owner.address,
      txFeePayer: feePayerParty.address,
      maxPositions,
      traderPdaIndex: MAIN_ACCOUNT.traderPdaIndex,
      traderSubaccountIndex: MAIN_ACCOUNT.traderSubaccountIndex,
    });
    entry.phoenixSignature = sent.signature;
    entry.signatureMatches = sent.signature === signature;
  } catch (err) {
    entry.sendError = errorText(err); // Phoenix may or may not have sent it: decide from chain status below
  }
  entry.status = await waitFor(signature, lastValidBlockHeight, blockhash.blockhash);
  run.save();
  console.error(`[onboard] ${entry.status}`);
  if (entry.status !== 'confirmed') return stop(`onboarding ${entry.status}${entry.sendError ? ` (Phoenix answered: ${entry.sendError})` : ''}. Nothing more sent; check Solscan before any rerun.`);

  const after = await readMainTrader(rpc, owner.address, { minContextSlot: entry.slot });
  const flagsAfter = after.exists ? await capabilityFlags(after.traderAddress) : null;
  const lamportsAfter = await solBalance(rpc, feePayerParty.address);
  run.stateAfter = { exists: after.exists, capabilityFlags: flagsAfter, positionAuthority: after.positionAuthority ?? null };
  run.measured = { feePayerSolCostLamports: lamportsBefore - lamportsAfter };
  run.liveChecks = {
    traderExists: after.exists,
    canDeposit: flagsAfter !== null && (flagsAfter & CAN_DEPOSIT) !== 0,
    authorityIsOwner: after.authority === owner.address,
  };
  run.passed = Object.values(run.liveChecks).every(Boolean);
  run.verdict = `Onboarding without a referral code: ${run.passed ? 'PASSED (the owner can deposit now)' : 'CHECK FAILED'}; the fee payer spent ${run.measured.feePayerSolCostLamports} lamports. Next: npm run gate:g2 -- --deposit-again (dry), then live.`;
  finish();
}

async function capabilityFlags(traderAddress) {
  const { value } = await rpc.getAccountInfo(traderAddress, { encoding: 'base64', commitment: 'confirmed' }).send();
  return value ? Number(decodeTrader(Buffer.from(value.data[0], 'base64')).state.flags) : null;
}

async function waitFor(signature, lastValidBlockHeight, blockhash) {
  const deadline = Date.now() + 180_000;
  for (;;) {
    try {
      const { value } = await rpc.getSignatureStatuses([signature], { searchTransactionHistory: true }).send();
      const s = value[0];
      if (s && (s.confirmationStatus === 'confirmed' || s.confirmationStatus === 'finalized')) {
        run.sends.at(-1).slot = BigInt(s.slot);
        return s.err ? 'failed_on_chain' : 'confirmed';
      }
      const height = BigInt(await rpc.getBlockHeight({ commitment: 'confirmed' }).send());
      if (height > BigInt(lastValidBlockHeight)) {
        const { value: valid } = await rpc.isBlockhashValid(blockhash, { commitment: 'confirmed' }).send();
        if (!valid) return s ? 'unknown_check_solscan' : 'expired_not_landed';
      }
    } catch {
      // keep waiting until the deadline; never resend
    }
    if (Date.now() > deadline) return 'unknown_check_solscan';
    await sleep(2000);
  }
}

function stop(reason) {
  run.stopped = reason;
  run.verdict = `Stopped: ${reason}`;
  finish();
  process.exitCode = 1;
}

function finish() {
  run.finishedAt = new Date().toISOString();
  run.save();
  const lines = [];
  if (run.stateBefore) lines.push(`trader account: ${run.stateBefore.exists ? `exists, flags ${run.stateBefore.capabilityFlags}, can deposit ${run.stateBefore.canDeposit ? 'yes' : 'no'}` : 'does not exist yet'}`);
  if (run.checks) {
    const failed = Object.entries(run.checks).filter(([, v]) => !v).map(([k]) => k);
    lines.push(`checks on Phoenix's instructions: ${failed.length ? `FAILED (${failed.join(', ')})` : 'all passed'}`);
  }
  if (run.simulateOnboarding) lines.push(`simulation of onboarding: ${run.simulateOnboarding.ok ? 'ok' : `failed (${typeof run.simulateOnboarding.err === 'string' ? run.simulateOnboarding.err : toJson(run.simulateOnboarding.err)})`}`);
  if (run.liveChecks) lines.push(`live checks: ${Object.entries(run.liveChecks).map(([k, v]) => `${k} ${v ? 'ok' : 'FAILED'}`).join(', ')}`);
  printSummary(run, lines);
}
