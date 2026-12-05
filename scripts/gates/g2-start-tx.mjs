// Gate G2: the start transaction. One transaction or two?
//
// The owner signs: RegisterTrader (main cross account, only for a new trader), the USDC deposit (Phoenix's Ember
// path, buildDepositIxs), UpdateTraderPreferenceBits to ENABLE position-authority swaps (Neutral Carry and Regime
// Switch need the agent to swap collateral; Phoenix registration always DISABLES them, SDK CHANGELOG), and
// DelegateTrader to the agent key. Grid leaves swaps disabled.
//
// Dry run (default): builds every instruction, measures the one- and two-transaction layouts against 1232 bytes
// (worst case: a new trader), reads the owner's state when GATE_OWNER_ADDRESS is set, and simulates the first
// transaction (sigVerify off). Loads no key, signs nothing, sends nothing.
// Live (--live, only on the operator's go, 20 USDC or less): the owner key signs and sends each transaction once
// (start-2 is built only after start-1 is confirmed), then the trader account is checked on chain.
//
// What this cannot show: whether Solflare rewrites the message (adds compute budget or guard instructions). A CLI
// key signs here, so the headroom figure matters, not only "fits".
//
// A rerun never deposits again into an existing trader account unless --deposit-again is given: for an account
// that already exists it only enables swaps (if needed) and delegates.
//
// Usage: npm run gate:g2 -- [--usdc=10] [--strategy=neutral-carry|grid|regime-switch] [--cu-price=100000]
//                           [--agent=<address>] [--deposit-again] [--live]
import {
  MarginType,
  TraderPreferenceToggleTarget,
  buildUpdateTraderPreferenceBits,
} from '@ellipsis-labs/rise';
import { address, getAddressDecoder } from '@solana/kit';
import { randomBytes } from 'node:crypto';
import {
  MAIN_ACCOUNT,
  PHOENIX_PROGRAM,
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
  simulateDetailed,
  solBalance,
  toJson,
  unitLimitFrom,
  walletUsdcMicro,
  whitelistStatus,
} from './lib/gate.mjs';

installErrorGuard('G2');
const STRATEGIES = ['neutral-carry', 'grid', 'regime-switch'];
const MIN_OWNER_LAMPORTS = 10_000_000n; // 0.01 SOL before we even simulate; the real cost is measured below
const DEFAULT_UNIT_LIMIT = 400_000; // for size measurement only; sends use a simulated limit

const { live, opts, flags } = parseArgs(['usdc', 'strategy', 'cu-price', 'agent'], ['deposit-again']);
const strategy = opts.strategy ?? 'neutral-carry';
if (!STRATEGIES.includes(strategy)) throw new Error(`--strategy must be one of ${STRATEGIES.join(', ')}`);
const enableSwap = strategy !== 'grid';
const amountMicro = parseUsdcMicro(opts.usdc ?? '10');
const cuPrice = parseCuPrice(opts['cu-price']);

const { rpc, phoenix, rpcLabel } = connections({ live });
banner('G2', live, rpcLabel);
const run = openRun('G2', live ? 'live' : 'dry');
const owner = await resolveParty('owner', { live });
// Only the agent's address is needed (it never signs here). In live mode a declared GATE_AGENT_ADDRESS is checked
// against the agent key file when that file exists; without the file the declared address is used as is (for
// example a Privy server wallet).
// --agent=<address> delegates to that address instead (for example the G6 Privy test wallet, so G6 --with-swap can
// ask Phoenix for a real swap: Phoenix builds swaps only for the account's on-chain position authority).
const agent = opts.agent
  ? { name: 'agent', address: address(opts.agent.trim()), signer: null, throwaway: false }
  : await resolveParty('agent', { live, addressOnly: true });
if (agent.address === owner.address) throw new Error('the agent key must differ from the owner');
if (process.env.GATE_FEE_PAYER_ADDRESS && agent.address === process.env.GATE_FEE_PAYER_ADDRESS.trim()) throw new Error('the agent must not be the fee payer');
Object.assign(run, { inputs: { strategy, enableSwap, amountMicro, cuPrice, owner: partyLabel(owner), agent: partyLabel(agent) } });

await phoenix.exchange.ready();

/** Every piece of the start, built for `ownerAddress`, each with its template label. */
async function buildPieces(ownerAddress, { depositMicro, withRegister = true }) {
  const account = { traderPdaIndex: MAIN_ACCOUNT.traderPdaIndex, traderSubaccountIndex: MAIN_ACCOUNT.traderSubaccountIndex };
  // The SDK's register builder throws "Cross-margin trader account already exists" for an existing trader
  // (an account activated by gate:onboard, for example), so build it only when the account is missing.
  const register = withRegister
    ? await phoenix.ixs.buildRegisterTrader({ authority: ownerAddress, marginType: MarginType.Cross, ...account })
    : null;
  const deposit = depositMicro > 0n
    ? await phoenix.ixs.buildDepositIxs({ authority: ownerAddress, amount: depositMicro, ...account })
    : null;
  const toggle = await buildUpdateTraderPreferenceBits({
    traderWallet: ownerAddress,
    ...account,
    toggles: [{ target: TraderPreferenceToggleTarget.PositionAuthoritySwap, set: true }],
  });
  const delegate = await phoenix.ixs.buildDelegateTrader({ traderWallet: ownerAddress, ...account, newPositionAuthority: agent.address });

  const depositLabels = new Map(deposit ? [
    [deposit.named.createPhoenixAta, { kind: 'createIdempotentAta', named: { owner: ownerAddress } }],
    [deposit.named.emberDeposit, { kind: 'emberDeposit', named: { owner: ownerAddress }, amountMicro: depositMicro.toString() }],
    [deposit.named.depositFunds, { kind: 'depositFunds', named: { owner: ownerAddress }, amountMicro: depositMicro.toString() }],
  ] : []);
  return {
    register: register ? [{ ix: register, label: { kind: 'registerTrader', named: { owner: ownerAddress } } }] : [],
    deposit: (deposit?.instructions ?? []).map((ix) => ({ ix, label: depositLabels.get(ix) ?? { kind: 'depositUnlabelled', named: {} } })),
    toggle: [{ ix: toggle, label: { kind: 'enablePositionAuthoritySwap', named: { owner: ownerAddress } } }],
    delegate: [{ ix: delegate, label: { kind: 'delegateTrader', named: { owner: ownerAddress, newPositionAuthority: agent.address } } }],
  };
}

function withBudget(parts, unitLimit = DEFAULT_UNIT_LIMIT) {
  const cu = computeBudgetIxs({ unitLimit, microLamportsPerUnit: cuPrice });
  return [
    { ix: cu[0], label: { kind: 'setComputeUnitLimit', named: {} } },
    { ix: cu[1], label: { kind: 'setComputeUnitPrice', named: {} } },
    ...parts.flat(),
  ];
}

/** The candidate layouts. start-1 never contains the delegation when the start is split (deploy spec, step 9). */
function layouts(p, { register, deposit, toggle }) {
  const reg = register ? p.register : [];
  const dep = deposit ? p.deposit : [];
  const tog = toggle ? p.toggle : [];
  return {
    one: { 'start-1': withBudget([reg, dep, tog, p.delegate]) },
    two: { 'start-1': withBudget([reg, dep, tog]), 'start-2': withBudget([p.delegate]) },
    twoToggleLate: { 'start-1': withBudget([reg, dep]), 'start-2': withBudget([tog, p.delegate]) },
  };
}

function measureLayout(feePayer, layout) {
  const out = {};
  for (const [id, items] of Object.entries(layout)) {
    if (items.length <= 2) continue; // budget only: nothing to send
    const m = measure(feePayer, items.map((i) => i.ix));
    out[id] = { bytes: m.bytes, headroom: m.headroom, fits: m.fits, instructions: items.map((i) => i.label.kind), ...(m.error ? { error: m.error } : {}) };
  }
  out.fits = Object.values(out).every((t) => t.fits);
  return out;
}

// ---- 1. Size, worst case: a brand-new trader (built for a throwaway owner; the structure is the same) ----
const worstOwner = getAddressDecoder().decode(randomBytes(32));
const worstPieces = await buildPieces(worstOwner, { depositMicro: amountMicro });
const worst = layouts(worstPieces, { register: true, deposit: true, toggle: enableSwap });
run.sizeWorstCase = {
  note: 'new trader, deposit, enable swap (unless grid), delegate; v0 message without lookup tables; limit 1232 bytes',
  one: measureLayout(worstOwner, worst.one),
  two: measureLayout(worstOwner, worst.two),
  twoToggleLate: enableSwap ? measureLayout(worstOwner, worst.twoToggleLate) : null,
  delegateOnly: measureLayout(worstOwner, { 'start-1': withBudget([worstPieces.delegate]) }),
};

// ---- 2. The owner's real state and the layout this owner would need ----
// Phoenix keeps a wallet whitelist (invite codes). Whether it gates on-chain registration is unknown: the
// simulation of start-1 for a funded owner answers it.
run.whitelist = { owner: await whitelistStatus(phoenix, owner.address), agent: await whitelistStatus(phoenix, agent.address) };
const before = await readMainTrader(rpc, owner.address);
run.ownerStateBefore = summarize(before);
const ownerLamports = owner.throwaway ? null : await solBalance(rpc, owner.address);
const ownerUsdc = owner.throwaway ? null : await walletUsdcMicro(rpc, owner.address);
run.ownerWallet = { lamports: ownerLamports, usdcMicro: ownerUsdc };

const needRegister = !before.exists;
const needToggle = enableSwap && (!before.exists || before.disablePositionAuthoritySwap);
// Never a second deposit into an existing trader by accident (a rerun after a partial start, for example).
const needDeposit = !before.exists || Boolean(flags['deposit-again']);
const pieces = await buildPieces(owner.address, { depositMicro: amountMicro, withRegister: needRegister });
const candidates = layouts(pieces, { register: needRegister, deposit: needDeposit, toggle: needToggle });
const chosenName = measureLayout(owner.address, candidates.one).fits ? 'one' : measureLayout(owner.address, candidates.two).fits ? 'two' : 'twoToggleLate';
const chosen = candidates[chosenName];
run.plan = { layout: chosenName, needRegister, needDeposit, needToggle, transactions: measureLayout(owner.address, chosen) };

// ---- 3. Simulate start-1 (a later start-2 cannot be simulated before start-1 lands) ----
const sim1 = await simulateDetailed(rpc, compileV0({ feePayer: owner.address, instructions: chosen['start-1'].map((i) => i.ix) }).tx);
run.simulateStart1 = { ...sim1, meaningful: !owner.throwaway };

// ---- 4. Templates as built now (owner-signed, fee payer the owner) ----
run.templates = {};
for (const [id, items] of Object.entries(chosen)) {
  const { tx } = compileV0({ feePayer: owner.address, instructions: items.map((i) => i.ix) });
  run.templates[id] = {
    programs: programIds(tx),
    feePayer: owner.address,
    signers: signerAddresses(tx),
    instructions: instructionTemplate(tx, items.map((i) => i.label)),
  };
}

if (!live) {
  run.verdict = verdictText();
  finish();
} else {
  try {
    await goLive();
  } catch (err) {
    stop(`unexpected error: ${errorText(err)}. Sends: ${sendsSummary(run)}. Read the trader account (a dry run of G2 prints it) before any rerun.`);
  }
}

// ---------------------------------------------------------------------------------------------------------

async function goLive() {
  // Preconditions, all fail closed.
  if (before.exists && before.positionAuthority !== owner.address && before.positionAuthority !== agent.address) {
    return stop(`the main account is already delegated to another key (${before.positionAuthority}); revoke first`);
  }
  if (before.exists && before.positionAuthority === agent.address && !needToggle) {
    return stop('already started: the main account is delegated to this agent key; nothing sent (no second deposit)');
  }
  if (before.exists && before.positions.length > 0) return stop('the main account holds positions; G2 needs an empty account');
  if (ownerLamports < MIN_OWNER_LAMPORTS) return stop(`the owner wallet needs at least ${MIN_OWNER_LAMPORTS} lamports of SOL`);
  if (needDeposit && ownerUsdc < amountMicro) return stop(`the owner wallet holds ${formatUsdc(ownerUsdc)} USDC, less than ${formatUsdc(amountMicro)}`);
  if (!sim1.ok) return stop('start-1 failed in simulation; nothing sent (see simulateStart1.logs)');

  let lastSlot;
  for (const id of Object.keys(chosen)) {
    let items = chosen[id];
    if (items.length <= 2) continue; // compute budget only: nothing to send
    if (id === 'start-2') {
      // Built only now, after start-1 is confirmed, with its own blockhash (deploy spec step 9).
      const mid = await readMainTrader(rpc, owner.address, { minContextSlot: lastSlot });
      if (!mid.exists) return stop('start-1 confirmed but the trader account is not readable; stopping before start-2');
      const p2 = await buildPieces(owner.address, { depositMicro: 0n, withRegister: false });
      items = layouts(p2, { register: false, deposit: false, toggle: needToggle && mid.disablePositionAuthoritySwap })[chosenName]['start-2'];
      const sim2 = await simulate(rpc, compileV0({ feePayer: owner.address, instructions: items.map((i) => i.ix) }).tx);
      run.simulateStart2 = sim2;
      if (!sim2.ok) return stop('start-2 failed in simulation; nothing more sent. Start-1 landed: rerun G2 (it skips the deposit for an existing trader and sends only the delegation).');
    }
    // Compute limit from a fresh simulation of exactly these instructions, with margin.
    const probe = await simulate(rpc, compileV0({ feePayer: owner.address, instructions: items.map((i) => i.ix) }).tx);
    const unitLimit = unitLimitFrom(probe);
    if (unitLimit === null) return stop(`${id} failed in simulation just before sending; nothing sent for it. Sends so far: ${sendsSummary(run)}`);
    const finalItems = [...withBudget([], unitLimit), ...items.slice(2)];
    const blockhash = await latestBlockhash(rpc);
    const { tx, lastValidBlockHeight } = compileV0({ feePayer: owner.address, instructions: finalItems.map((i) => i.ix), blockhash });
    run.templates[`${id}-sent`] = {
      programs: programIds(tx),
      feePayer: owner.address,
      signers: signerAddresses(tx),
      unitLimit,
      instructions: instructionTemplate(tx, finalItems.map((i) => i.label)),
    };
    const sent = await signAndSendOnce(rpc, run, { label: id, tx, lastValidBlockHeight, signers: [owner.signer] });
    if (sent.status !== 'confirmed') return stop(`${id} ${sent.status}; nothing more sent. Check Solscan before any retry.`);
    lastSlot = sent.slot;
  }

  // Verify on chain.
  const after = await readMainTrader(rpc, owner.address, { minContextSlot: lastSlot });
  const lamportsAfter = await solBalance(rpc, owner.address);
  const usdcAfter = await walletUsdcMicro(rpc, owner.address);
  run.ownerStateAfter = summarize(after);
  run.measured = {
    ownerSolCostLamports: ownerLamports - lamportsAfter, // fee plus rent: feeds minSolLamportsToStart
    walletUsdcDeltaMicro: usdcAfter - ownerUsdc,
    quoteLotCollateralDelta: (after.exists ? after.quoteLotCollateral : 0n) - (before.exists ? before.quoteLotCollateral : 0n),
    quoteLotsPerMicroUsdc: null,
  };
  const qd = run.measured.quoteLotCollateralDelta;
  if (qd > 0n) run.measured.quoteLotsPerMicroUsdc = Number(qd) / Number(amountMicro);
  run.checks = {
    traderExists: after.exists,
    positionAuthorityIsAgent: after.positionAuthority === agent.address,
    authorityIsOwner: after.authority === owner.address,
    swapSettingAsIntended: after.exists ? (!after.disablePositionAuthoritySwap) === enableSwap : false,
    ...(needDeposit
      ? { walletUsdcLeftByAmount: -run.measured.walletUsdcDeltaMicro === amountMicro, quoteCollateralRose: qd > 0n }
      : { noDepositMade: run.measured.walletUsdcDeltaMicro === 0n }),
  };
  run.passed = Object.values(run.checks).every(Boolean);
  run.verdict = `${verdictText()} Live: ${run.passed ? 'PASSED' : 'CHECK FAILED'} (${chosenName === 'one' ? 'one transaction' : 'two transactions'}).`;
  finish();
}

function verdictText() {
  const w = run.sizeWorstCase;
  const one = w.one['start-1'];
  // Phoenix's exchange status is "gated" and the SDK has a separate onboarding path "without a referral code":
  // a plain RegisterTrader from a wallet that is not whitelisted is expected to fail.
  // RegisterTrader is instruction 2 of start-1 (after the two compute-budget instructions) when it is needed.
  const s1 = run.simulateStart1;
  let gatedHint = '';
  // A System transfer failing with "insufficient lamports" inside an account creation is a SOL shortfall in the
  // owner wallet (rent for the trader account), never a whitelist answer: say how much is missing.
  const short = (s1?.logs ?? []).map((l) => /insufficient lamports (\d+), need (\d+)/.exec(l)).find(Boolean);
  const capabilityDenied = s1?.failure?.errorName === 'TraderCapabilityDenied';
  if (s1 && !s1.ok && capabilityDenied) {
    // Found 2026-12-03: a new trader gets only CAN_PLACE_LIMIT | CAN_PLACE_MARKET; DepositCollateral (bit 1 << 4)
    // comes from Phoenix activation: a referral code (/v1/referral/activate-tx) or a Flight builder with onboarding quota.
    gatedHint = `Phoenix refused instruction ${s1.failedIndex ?? 'n/a'} with TraderCapabilityDenied: the trader account has no deposit capability until it is ACTIVATED (a referral code, or onboarding by a Flight builder). Registration itself went through. `;
  } else if (s1 && !s1.ok && short) {
    const missing = BigInt(short[2]) - BigInt(short[1]);
    gatedHint = `The owner wallet is short of SOL: an account creation in instruction ${s1.failedIndex ?? 'n/a'} needs ${short[2]} lamports (rent) and only ${short[1]} are left; top up at least ${(Number(missing) / 1e9).toFixed(4)} SOL plus fees, then run the dry run again. This is not a whitelist answer. `;
  } else if (s1?.meaningful && !s1.ok && run.plan?.needRegister && run.whitelist?.owner?.whitelisted === false) {
    const atRegister = s1.failedIndex === 2 && (s1.failure?.program ?? s1.failedProgram) === PHOENIX_PROGRAM;
    gatedHint = atRegister
      ? `Phoenix rejected RegisterTrader (${s1.failure?.errorName ?? 'error not decoded'}) and the owner wallet is NOT whitelisted: registration is gated. Use an already-whitelisted wallet or an access code for the gates; how real users onboard is an operator decision. `
      : `Start-1 failed in simulation (instruction ${s1.failedIndex ?? 'n/a'}, ${s1.failure?.errorName ?? (typeof s1.err === 'string' ? s1.err : 'see the record')}) and the owner wallet is not whitelisted: registration may be gated, but this failure is not at RegisterTrader. `;
  }
  return gatedHint + (one?.fits
    ? `Worst case fits in ONE transaction: ${one.bytes} of 1232 bytes (headroom ${one.headroom}).`
    : `Worst case does NOT fit in one transaction (${one?.bytes ?? 'n/a'} bytes): TWO signatures at start. ` +
      `start-1 ${w.two['start-1']?.bytes} bytes, start-2 ${w.two['start-2']?.bytes} bytes.`);
}

function summarize(s) {
  return s.exists ? s : { traderAddress: s.traderAddress, exists: false };
}

function stop(reason) {
  run.stopped = reason;
  run.verdict = `${verdictText()} Live run stopped: ${reason}`;
  finish();
  process.exitCode = 1;
}

function finish() {
  run.finishedAt = new Date().toISOString();
  run.save();
  const sim = run.simulateStart1;
  printSummary(run, [
    `plan: ${run.plan?.layout === 'one' ? 'one transaction' : 'two transactions'}; register ${run.plan?.needRegister ? 'yes' : 'no'}, deposit ${run.plan?.needDeposit ? 'yes' : 'no'}, enable swaps ${run.plan?.needToggle ? 'yes' : 'no'}`,
    `simulation of start-1: ${sim?.ok ? 'ok' : `failed (${sim?.failure?.errorName ?? (typeof sim?.err === 'string' ? sim.err : toJson(sim?.err))}${sim?.failedIndex != null ? ` at instruction ${sim.failedIndex}` : ''})`}${sim?.meaningful ? '' : ', not meaningful'}`,
    ...(run.ownerWallet?.lamports != null ? [`owner wallet: ${run.ownerWallet.lamports} lamports, ${formatUsdc(BigInt(run.ownerWallet.usdcMicro))} USDC`] : []),
    ...(run.checks ? [`checks: ${Object.entries(run.checks).map(([k, v]) => `${k} ${v ? 'ok' : 'FAILED'}`).join(', ')}`] : []),
  ]);
}

