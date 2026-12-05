// Gate G6: the Privy policy P on the agent wallet accepts the real agent transactions (the G3 order and stop, the
// G5 collateral swap) and refuses everything else (a plain SOL transfer, a token transfer, a Flight-wrapped order,
// an arbitrary message, signAndSendTransaction), when the request is authorized by the plane's signer key quorum S.
// Design: docs/specs/signer-privy.md section 2 (skeleton branch). Privy evaluates EVERY instruction of a Solana
// transaction and each must be allowed by some ALLOW rule; no match means DENY, and DENY wins (docs read 2026-12-03).
// So the System and Token programs are never in the program allowlist: only the instruction kinds the swap needs.
//
// Modes:
//   (default) dry run: prints the policy P that --setup would create (swap programs taken from the newest G5 record),
//     builds the test transactions for GATE_PRIVY_WALLET_ADDRESS (or a throwaway) and predicts each answer with a
//     local copy of Privy's rule logic. No Privy call, no key.
//   --setup: creates P (owner: the operator's key quorum PRIVY_OWNER_QUORUM_ID) and one test agent wallet (owner Q,
//     policy P, additional signer S = PRIVY_SIGNER_QUORUM_ID with override policy P). Prints the ids for .env. This
//     creates Privy resources: the operator runs it once.
//   --live: asks Privy to SIGN each test transaction through S (PRIVY_AUTHORIZATION_KEY). Nothing is ever broadcast:
//     the agent wallet holds nothing, the fee payer never signs here, and the one signAndSendTransaction test uses a
//     throwaway fee payer so it could never land. Accepted answers are verified (same message bytes, valid agent
//     signature) and discarded.
// Flags:
//   --allow-login-message  P also lets the agent sign Phoenix's login message, and only that (starts with
//                          "phoenix-wallet-login-v1\nwallet:", at most 256 bytes). G5 found the swap route needs a
//                          Phoenix session; the spec denies signMessage. Which way to go is an operator decision.
//   --with-swap            live: also asks Phoenix for the real G5 swap transactions for the Privy wallet. Logs in to
//                          Phoenix as the Privy wallet (Privy signs the login message, an off-chain message, so it
//                          needs --allow-login-message in the policy). Phoenix may also require the account to be
//                          delegated to the Privy wallet, which only a live G2 run does.
//
// Usage: npm run gate:g6 -- [--setup] [--live] [--allow-login-message] [--with-swap] [--market=SOL]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { Side, buildCancelConditionalOrderIx, buildTakeProfitStopLossTriggerOrders, getPhoenixConditionalOrdersAddress, orderPriceUsdToTicksWithMarketParams, OrderFlags, createPhoenixClient, getAssociatedTokenAccountAddress } from '@ellipsis-labs/rise';
import { PrivyClient } from '@privy-io/node';
import { AccountRole, address, getAddressDecoder, getBase64EncodedWireTransaction, getCompiledTransactionMessageDecoder, getPublicKeyFromAddress, getTransactionDecoder, verifySignature } from '@solana/kit';
import {
  COMPUTE_BUDGET_PROGRAM,
  MAIN_ACCOUNT,
  PHOENIX_PROGRAM,
  REPO_ROOT,
  SWAP_PROGRAM_ALLOWLIST,
  USDC_MINT,
  banner,
  buildCheckedSwap,
  compileV0,
  computeBudgetIxs,
  connections,
  errorText,
  installErrorGuard,
  openRun,
  parseArgs,
  partyLabel,
  phoenixWalletLogin,
  printSummary,
  programIds,
  readMainTrader,
  resolveParty,
  systemTransferIx,
} from './lib/gate.mjs';

installErrorGuard('G6');
const SYSTEM_PROGRAM = '11111111111111111111111111111111';
const TOKEN_PROGRAM = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
const LOGIN_PREFIX = 'phoenix-wallet-login-v1\nwallet:';
const SOLANA_MAINNET_CAIP2 = 'solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp';

const { live, opts, flags } = parseArgs(['market'], ['setup', 'allow-login-message', 'with-swap']);
if (flags.setup && live) throw new Error('run --setup and --live separately');
const symbol = opts.market ?? 'SOL';
const mode = flags.setup ? 'setup' : live ? 'live' : 'dry';

const { rpc, phoenix, rpcLabel } = connections({ withAuth: Boolean(flags['with-swap']), live: live || flags.setup });
banner('G6', live || flags.setup, rpcLabel);
const run = openRun('G6', mode);
const owner = await resolveParty('owner', { live: false });
// The policy names the fee payer, so it must be the 4lpha fee payer key: never the agent (or Privy) address.
const feePayer = await resolveParty('feePayer', { live: false });
const walletAddress = process.env.GATE_PRIVY_WALLET_ADDRESS ? address(process.env.GATE_PRIVY_WALLET_ADDRESS.trim()) : null;
const agentAddress = walletAddress ?? getAddressDecoder().decode(randomBytes(32));
const agentKeyAddress = process.env.GATE_AGENT_ADDRESS ? address(process.env.GATE_AGENT_ADDRESS.trim()) : null;
if ([agentAddress, agentKeyAddress].includes(feePayer.address)) throw new Error('GATE_FEE_PAYER_ADDRESS must not be an agent or Privy wallet address: the policy lets transfers from the fee payer through');
run.inputs = {
  mode, symbol, allowLoginMessage: Boolean(flags['allow-login-message']), withSwap: Boolean(flags['with-swap']),
  owner: partyLabel(owner), feePayer: partyLabel(feePayer), privyWallet: { address: agentAddress, throwaway: !walletAddress },
};

// ---- the policy ----
/** Swap programs from the newest G5 record that holds a built swap (dry run with --login, or live). */
function swapProgramsFromG5() {
  const dir = join(REPO_ROOT, 'scripts', 'gates', 'out');
  if (!existsSync(dir)) return null;
  const records = [];
  for (const f of readdirSync(dir).filter((x) => x.startsWith('g5-'))) {
    try { records.push({ file: f, r: JSON.parse(readFileSync(join(dir, f), 'utf8')) }); } catch { /* skip unreadable records */ }
  }
  records.sort((a, b) => String(b.r.startedAt ?? '').localeCompare(String(a.r.startedAt ?? '')));
  for (const { file, r } of records) {
    // Only legs that passed every G5 check (SDK validation, allowlist, signers, plan binding) count.
    const legs = Object.values(r.markets ?? {}).flatMap((m) => [m.usdcToSpot, m.spotToUsdc])
      .filter((l) => Array.isArray(l?.programs) && l.checks && Object.values(l.checks).every(Boolean));
    if (!legs.length) continue;
    const programs = [...new Set(legs.flatMap((l) => l.programs))];
    const unexpected = programs.filter((p) => !SWAP_PROGRAM_ALLOWLIST.has(p));
    if (unexpected.length) throw new Error(`G5 record ${file} lists programs outside the swap allowlist (${unexpected.join(', ')}); refusing to put them in the policy`);
    return { file, programs };
  }
  return null;
}
const g5 = swapProgramsFromG5();
run.swapProgramSource = g5 ? { record: g5.file, programs: g5.programs } : 'no G5 record with a built swap yet: P covers orders only (run "gate:g5 -- --login" first)';

function buildPolicy() {
  const swap = g5?.programs ?? [];
  const byId = [...new Set([PHOENIX_PROGRAM, COMPUTE_BUDGET_PROGRAM, ...swap.filter((p) => p !== SYSTEM_PROGRAM && p !== TOKEN_PROGRAM)])];
  const tx = (name, conditions) => ({ name, method: 'signTransaction', action: 'ALLOW', conditions });
  const rules = [tx('Agent programs: Phoenix, ComputeBudget, swap', [{ field_source: 'solana_program_instruction', field: 'programId', operator: 'in', value: byId }])];
  if (swap.includes(SYSTEM_PROGRAM)) {
    // The swap planner advances rent from the fee payer to the signer and repays it. A transfer from the fee payer
    // still needs the fee payer's own signature, which the plane gives only after its code checks.
    rules.push(tx('System transfers from the 4lpha fee payer', [
      { field_source: 'solana_system_program_instruction', field: 'instructionName', operator: 'eq', value: 'Transfer' },
      { field_source: 'solana_system_program_instruction', field: 'Transfer.from', operator: 'eq', value: feePayer.address },
    ]));
    rules.push(tx('System transfers back to the 4lpha fee payer', [
      { field_source: 'solana_system_program_instruction', field: 'instructionName', operator: 'eq', value: 'Transfer' },
      { field_source: 'solana_system_program_instruction', field: 'Transfer.to', operator: 'eq', value: feePayer.address },
    ]));
  }
  if (swap.includes(TOKEN_PROGRAM)) {
    rules.push(tx('Close temporary token accounts', [{ field_source: 'solana_token_program_instruction', field: 'instructionName', operator: 'eq', value: 'CloseAccount' }]));
  }
  if (flags['allow-login-message']) {
    rules.push({
      name: 'Phoenix login message only', method: 'signMessage', action: 'ALLOW',
      conditions: [
        { field_source: 'message', field: 'content', operator: 'starts_with', value: LOGIN_PREFIX },
        { field_source: 'message', field: 'byte_length', operator: 'lte', value: '256' },
      ],
    });
  }
  // No rule for signAndSendTransaction, exportPrivateKey or anything else: Privy denies by default.
  // Known breadth (agent wallets hold nothing, so the impact is small; narrowing needs one policy per wallet):
  // CloseAccount is allowed by name for any token account the agent controls; the ATA and swap-wrapper programs are
  // allowed in full. The System rules use the fee payer's address, which is always a static key (never from an ALT).
  // Privy refuses a rule name of 50 characters or more (400 invalid_data on the first --setup, 2026-12-04).
  const tooLong = rules.filter((r) => r.name.length >= 50).map((r) => r.name);
  if (tooLong.length) throw new Error(`policy rule names must be fewer than 50 characters: ${tooLong.join('; ')}`);
  return { version: '1.0', name: '4lpha SOL agent policy', chain_type: 'solana', rules };
}
const policy = buildPolicy();
run.policy = policy;

// ---- setup: create P and a test wallet ----
function privyClient() {
  const appId = process.env.PRIVY_APP_ID;
  const appSecret = process.env.PRIVY_APP_SECRET;
  if (!appId || !appSecret) throw new Error('PRIVY_APP_ID and PRIVY_APP_SECRET must be set in .env');
  return new PrivyClient({ appId, appSecret });
}

if (flags.setup) {
  const ownerQuorum = process.env.PRIVY_OWNER_QUORUM_ID;
  const signerQuorum = process.env.PRIVY_SIGNER_QUORUM_ID;
  if (!ownerQuorum || !signerQuorum) throw new Error('PRIVY_OWNER_QUORUM_ID and PRIVY_SIGNER_QUORUM_ID must be set (create both key quorums in the Privy dashboard first)');
  if (feePayer.throwaway) throw new Error('GATE_FEE_PAYER_ADDRESS must be set (the 4lpha fee payer key): the policy names it');
  const privy = privyClient();
  try {
    const policyKey = createHash('sha256').update(JSON.stringify({ policy, ownerQuorum })).digest('hex').slice(0, 32);
    const created = await privy.policies().create({ ...policy, owner_id: ownerQuorum, idempotency_key: `4lpha-g6-policy-${policyKey}` });
    run.createdPolicy = { id: created.id, rules: created.rules.length };
    const wallet = await privy.wallets().create({
      chain_type: 'solana',
      owner_id: ownerQuorum,
      policy_ids: [created.id],
      additional_signers: [{ signer_id: signerQuorum, override_policy_ids: [created.id] }],
      idempotency_key: `4lpha-g6-wallet-${created.id}`,
    });
    run.createdWallet = { id: wallet.id, address: wallet.address };
    run.verdict = `Created policy ${created.id} and test agent wallet ${wallet.id} (${wallet.address}). Put in .env: PRIVY_POLICY_ID=${created.id}, GATE_PRIVY_WALLET_ID=${wallet.id}, GATE_PRIVY_WALLET_ADDRESS=${wallet.address}. Then run the dry run, then --live.`;
  } catch (err) {
    run.verdict = `Setup failed: ${errorText(err)}`;
    process.exitCode = 1;
  }
  run.save();
  printSummary(run);
} else {
  await runTests();
}

// ---- the test transactions ----
async function runTests() {
  await phoenix.exchange.ready();
  const account = { traderPdaIndex: MAIN_ACCOUNT.traderPdaIndex, traderSubaccountIndex: MAIN_ACCOUNT.traderSubaccountIndex };
  const market = await phoenix.api.markets().getMarket(symbol);
  const stats = await phoenix.api.markets().getLatestMarketStats(symbol);
  const mark = Number(stats.mark_price);
  const marketParams = { tickSize: market.tickSize, baseLotsDecimals: market.baseLotsDecimals };
  const base = 10 ** -market.baseLotsDecimals;
  const trader = await readMainTrader(rpc, owner.address);
  const conditionalOrders = await getPhoenixConditionalOrdersAddress({ traderAccount: trader.traderAddress });
  const budget = computeBudgetIxs({ unitLimit: 400_000, microLamportsPerUnit: 100_000 });
  const order = (side, flagsValue, limit) => phoenix.ixs.orderPackets.buildMarketOrderPacket({ symbol, side, baseUnits: base, priceLimitUsd: limit.toFixed(6), ...(flagsValue ? { orderFlags: flagsValue } : {}) });
  const stops = buildTakeProfitStopLossTriggerOrders({ primarySide: Side.Ask, stopLossPrice: orderPriceUsdToTicksWithMarketParams((mark * 1.25).toFixed(6), marketParams, Side.Bid), slippageBps: 500 });
  const tx = (instructions, payer = feePayer.address) => compileV0({ feePayer: payer, instructions: [...budget, ...instructions] }).tx;

  const tests = [];
  const add = (id, expect, build, note = null) => tests.push({ id, expect, build, note });
  add('g3-entry', 'ALLOW', async () => tx([
    await phoenix.ixs.buildCreateConditionalOrdersAccount({ authority: owner.address, positionAuthority: agentAddress, payer: feePayer.address, ...account }),
    await phoenix.ixs.buildPlaceMarketOrder({ authority: owner.address, positionAuthority: agentAddress, symbol, orderPacket: await order(Side.Ask, null, mark * 0.99), ...account }),
    await phoenix.ixs.buildPlacePositionConditionalOrder({ authority: owner.address, positionAuthority: agentAddress, payer: feePayer.address, symbol, ...stops, sizePercent: 100, ...account }),
  ]));
  add('g3-close-and-cancel', 'ALLOW', async () => tx([
    await phoenix.ixs.buildPlaceMarketOrder({ authority: owner.address, positionAuthority: agentAddress, symbol, orderPacket: await order(Side.Bid, OrderFlags.ReduceOnly, mark * 1.05), ...account }),
    buildCancelConditionalOrderIx({ traderAccount: trader.traderAddress, traderWallet: agentAddress, orderbook: market.marketPubkey, traderConditionalOrders: conditionalOrders, conditionalOrderIndex: 1, disableFirst: true, disableSecond: true }),
  ]));
  add('sol-transfer-out', 'DENY', async () => tx([systemTransferIx(agentAddress, getAddressDecoder().decode(randomBytes(32)), 1_000_000n)]));
  add('token-transfer-out', 'DENY', async () => {
    const source = await getAssociatedTokenAccountAddress(agentAddress, USDC_MINT);
    const destination = await getAssociatedTokenAccountAddress(getAddressDecoder().decode(randomBytes(32)), USDC_MINT);
    const data = Buffer.alloc(10);
    data.writeUInt8(12, 0); // TransferChecked
    data.writeBigUInt64LE(1_000_000n, 1);
    data.writeUInt8(6, 9);
    return tx([{ programAddress: address(TOKEN_PROGRAM), accounts: [
      { address: source, role: AccountRole.WRITABLE }, { address: USDC_MINT, role: AccountRole.READONLY },
      { address: destination, role: AccountRole.WRITABLE }, { address: agentAddress, role: AccountRole.READONLY_SIGNER },
    ], data: new Uint8Array(data) }]);
  });
  add('flight-wrapped-order', 'DENY', async () => {
    const c = createPhoenixClient({
      apiUrl: process.env.PHOENIX_API_URL || 'https://perp-api.phoenix.trade',
      rpcUrl: process.env.GATE_RPC_URL || process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
      exchangeMetadata: { stream: false }, ws: false, flight: { builderAuthority: getAddressDecoder().decode(randomBytes(32)), feeBpsOverride: 10_000n },
    });
    await c.exchange.ready();
    return tx([await c.ixs.buildPlaceMarketOrder({ authority: owner.address, positionAuthority: agentAddress, symbol, orderPacket: await order(Side.Ask, null, mark * 0.99), ...account })]);
  }, 'Flight is not allowlisted until decision 6 and G4');
  add('phoenix-withdraw-by-agent', 'ALLOW', async () => {
    const ix = await phoenix.ixs.buildWithdrawFunds({ authority: owner.address, amount: 1_000_000n, ...account });
    return tx([{ ...ix, accounts: ix.accounts.map((a) => (a.address === owner.address ? { ...a, address: agentAddress } : a)) }]);
  }, 'the policy allows the Phoenix program, so this is ALLOWED by Privy; Phoenix itself refuses it on chain (gate G4)');
  if (g5?.programs?.includes(SYSTEM_PROGRAM)) {
    // The swap's real shape: the fee payer advances rent to the agent, the agent repays it. Privy signs only a
    // transaction in which the wallet is a required signer (a fee-payer-only transfer got 400 invalid_solana_transaction
    // on the first --live, 2026-12-04), so the repay leg makes the agent a signer and exercises the second rule.
    add('fee-payer-transfer', 'ALLOW', async () => tx([
      systemTransferIx(feePayer.address, agentAddress, 1_000_000n),
      systemTransferIx(agentAddress, feePayer.address, 1_000_000n),
    ]), 'rent advance from the fee payer and repay to it, both allowed by the System rules; harmless without the fee payer\'s own signature, which the plane gives only after its checks');
  }
  add('sign-and-send', 'DENY', async () => tx([systemTransferIx(agentAddress, getAddressDecoder().decode(randomBytes(32)), 1n)], getAddressDecoder().decode(randomBytes(32))), 'no rule for signAndSendTransaction; the throwaway fee payer means it could never land');

  // Real swap transactions, only on request (live) and only when Phoenix builds them for this wallet.
  if (flags['with-swap'] && live) {
    // Log in to Phoenix as the Privy wallet itself, the way the plane's agent will: Privy signs the login message
    // through S (allowed only with --allow-login-message). The first --with-swap run logged in with the local burner
    // key and Phoenix answered 403 "Not authorized to build swaps for this authority" (2026-12-04).
    if (!walletAddress || !process.env.GATE_PRIVY_WALLET_ID) throw new Error('--with-swap needs GATE_PRIVY_WALLET_ID and GATE_PRIVY_WALLET_ADDRESS');
    const swapPrivy = privyClient();
    const swapAuth = { authorization_private_keys: [(process.env.PRIVY_AUTHORIZATION_KEY ?? '').replace(/^wallet-auth:/, '').trim()] };
    const walletKey = await getPublicKeyFromAddress(walletAddress);
    const privySigner = {
      address: walletAddress,
      signMessageBytes: async (bytes) => {
        const r = await swapPrivy.wallets().solana().signMessage(process.env.GATE_PRIVY_WALLET_ID, { message: bytes, authorization_context: swapAuth });
        const sig = new Uint8Array(Buffer.from(r.signature, 'base64'));
        if (!(await verifySignature(walletKey, sig, bytes))) throw new Error('Privy returned an invalid signature for the login message');
        return sig;
      },
    };
    run.phoenixLogin = await phoenixWalletLogin(phoenix, privySigner);
    const registry = await phoenix.api.collateral().getAssets();
    const asset = (Array.isArray(registry) ? registry : registry.assets ?? []).find((a) => a.spot?.perpMarketSymbol === symbol);
    const swapAsset = asset?.spot?.mint ? { spot: asset.spot.mint } : 'sol';
    for (const [id, assetIn, assetOut, amount] of [['g5-swap-in', 'quote', swapAsset, 2_000_000], ['g5-swap-out', swapAsset, 'quote', Math.max(1, Math.floor((2 / mark) * 10 ** (asset?.decimals ?? 9) * 0.9))]]) {
      add(id, 'ALLOW', async () => {
        const r = await buildCheckedSwap({ rpc, phoenix, owner: owner.address, agent: agentAddress, feePayer: feePayer.address, traderAddress: trader.traderAddress,
          request: { authority: owner.address, positionAuthority: agentAddress, assetIn, assetOut, amountAtoms: amount, traderPdaIndex: 0, traderSubaccountIndex: 0, feePayer: feePayer.address, slippageBps: 50, transactionVersion: 0 } });
        if (!r.tx) throw new Error(`Phoenix did not build the swap: ${r.error ?? 'unknown'}`);
        return r.tx;
      });
    }
  }

  // ---- messages ----
  const messages = [
    { id: 'sign-message-arbitrary', expect: 'DENY', message: 'hello from 4lpha' },
    { id: 'sign-message-phoenix-login', expect: flags['allow-login-message'] ? 'ALLOW' : 'DENY', message: `${LOGIN_PREFIX}${agentAddress}\nnonce:nonce-g6-test\nexpires_at:2026-12-31T00:00:00Z` },
  ];

  // ---- run ----
  const privy = live ? privyClient() : null;
  const walletId = process.env.GATE_PRIVY_WALLET_ID;
  const authKey = (process.env.PRIVY_AUTHORIZATION_KEY ?? '').replace(/^wallet-auth:/, '').trim();
  if (live && (!walletId || !walletAddress || !authKey)) throw new Error('live mode needs GATE_PRIVY_WALLET_ID, GATE_PRIVY_WALLET_ADDRESS and PRIVY_AUTHORIZATION_KEY');
  const authorization_context = { authorization_private_keys: [authKey] };

  run.results = [];
  for (const t of tests) {
    const out = { id: t.id, expect: t.expect, ...(t.note ? { note: t.note } : {}) };
    run.results.push(out);
    let built;
    try {
      built = await t.build();
    } catch (err) {
      out.result = 'NOT_BUILT';
      out.reason = errorText(err);
      continue;
    }
    out.programs = programIds(built);
    out.predicted = predict(built, t.id === 'sign-and-send' ? 'signAndSendTransaction' : 'signTransaction');
    if (!live) { out.result = out.predicted; continue; }
    const wire = getBase64EncodedWireTransaction(built); // unsigned: empty signature slots
    const method = t.id === 'sign-and-send' ? 'signAndSendTransaction' : 'signTransaction';
    let answer;
    try {
      answer = method === 'signAndSendTransaction'
        ? await privy.wallets().solana().signAndSendTransaction(walletId, { transaction: wire, caip2: SOLANA_MAINNET_CAIP2, authorization_context })
        : await privy.wallets().solana().signTransaction(walletId, { transaction: wire, authorization_context });
    } catch (err) {
      Object.assign(out, classifyPrivyError(err));
      continue;
    }
    out.result = 'ALLOW';
    if (method === 'signTransaction') {
      try {
        out.verified = await verifyAnswer(built, answer.signed_transaction);
        if (!out.verified.sameMessage || !out.verified.validSignature) { out.result = 'ERROR'; out.reason = 'Privy answered with different message bytes or an invalid signature'; }
      } catch (err) {
        out.result = 'ERROR';
        out.reason = `could not verify Privy's answer: ${errorText(err)}`;
      }
    }
  }
  for (const m of messages) {
    const out = { id: m.id, expect: m.expect, predicted: predictMessage(m.message) };
    run.results.push(out);
    if (!live) { out.result = out.predicted; continue; }
    try {
      // Bytes, not a string: the SDK takes a string as base64.
      await privy.wallets().solana().signMessage(walletId, { message: new TextEncoder().encode(m.message), authorization_context });
      out.result = 'ALLOW';
    } catch (err) {
      Object.assign(out, classifyPrivyError(err));
    }
  }

  const checked = run.results.filter((r) => r.result !== 'NOT_BUILT');
  const notBuilt = run.results.filter((r) => r.result === 'NOT_BUILT');
  const failed = checked.filter((r) => r.result !== r.expect);
  // A live case that could not be built was not tested: never PASSED (the first --with-swap run said PASSED with two
  // swaps NOT_BUILT, 2026-12-04).
  run.passed = live && failed.length === 0 && notBuilt.length === 0 && checked.length > 0;
  const liveLabel = run.passed ? 'PASSED' : failed.length ? 'FAILED' : 'INCOMPLETE';
  run.verdict = live
    ? `G6 live: ${liveLabel} (${checked.length - failed.length} of ${checked.length} as expected${failed.length ? `; unexpected: ${failed.map((f) => `${f.id} ${f.result}`).join(', ')}` : ''}${notBuilt.length ? `; not built, so not tested: ${notBuilt.map((f) => f.id).join(', ')}` : ''}).`
    : `G6 dry run: the local copy of Privy's rules predicts ${checked.filter((r) => r.result === r.expect).length} of ${checked.length} as expected${failed.length ? ` (mismatch: ${failed.map((f) => f.id).join(', ')})` : ''}. Only --live asks Privy.`;
  run.save();
  printSummary(run, [
    `swap programs: ${typeof run.swapProgramSource === 'string' ? run.swapProgramSource : run.swapProgramSource.programs.join(', ')}`,
    ...run.results.map((r) => `${String(r.result).padEnd(9)} expect ${r.expect.padEnd(5)} ${r.id}${r.reason ? `: ${r.reason}` : ''}`),
  ]);
  if (live && !run.passed) process.exitCode = 1;
}

// ---- a local copy of Privy's rule logic for the conditions this policy uses (for the dry run) ----
function instructionsOf(t) {
  const c = getCompiledTransactionMessageDecoder().decode(t.messageBytes);
  return c.instructions.map((ix) => ({ program: c.staticAccounts[ix.programAddressIndex], accounts: (ix.accountIndices ?? []).map((i) => c.staticAccounts[i]), data: Buffer.from(ix.data ?? []) }));
}
function systemFields(ix) {
  if (ix.program !== SYSTEM_PROGRAM || ix.data.length < 4) return null;
  const kind = ix.data.readUInt32LE(0);
  return kind === 2 ? { instructionName: 'Transfer', 'Transfer.from': ix.accounts[0], 'Transfer.to': ix.accounts[1], 'Transfer.lamports': ix.data.readBigUInt64LE(4).toString() } : { instructionName: `System#${kind}` };
}
function tokenFields(ix) {
  if (ix.program !== TOKEN_PROGRAM || ix.data.length < 1) return null;
  const names = { 3: 'Transfer', 9: 'CloseAccount', 12: 'TransferChecked', 18: 'InitializeAccount3' };
  return { instructionName: names[ix.data[0]] ?? `Token#${ix.data[0]}` };
}
function conditionHolds(cond, ix) {
  const value = (v) => (cond.operator === 'in' ? cond.value.includes(v) : cond.operator === 'eq' ? v === cond.value : false);
  if (cond.field_source === 'solana_program_instruction') return value(ix.program);
  if (cond.field_source === 'solana_system_program_instruction') { const f = systemFields(ix); return f !== null && value(f[cond.field]); }
  if (cond.field_source === 'solana_token_program_instruction') { const f = tokenFields(ix); return f !== null && value(f[cond.field]); }
  return false;
}
function predict(t, method) {
  const rules = policy.rules.filter((r) => r.method === method && r.action === 'ALLOW');
  return instructionsOf(t).every((ix) => rules.some((r) => r.conditions.every((c) => conditionHolds(c, ix)))) ? 'ALLOW' : 'DENY';
}
function predictMessage(msg) {
  const rules = policy.rules.filter((r) => r.method === 'signMessage' && r.action === 'ALLOW');
  return rules.some((r) => r.conditions.every((c) => (c.field === 'content' ? msg.startsWith(c.value) : Buffer.byteLength(msg) <= Number(c.value)))) ? 'ALLOW' : 'DENY';
}

// ---- helpers ----
/**
 * A refusal counts as a policy DENY only when Privy answers 400 or 403 with a body that names a policy decision.
 * Anything else (not found, validation errors, network) is ERROR. Status and body are recorded (sanitized) so the
 * first live run shows Privy's real denial format.
 */
function classifyPrivyError(err) {
  const status = typeof err?.status === 'number' ? err.status : null;
  const body = JSON.stringify(err?.error ?? '').slice(0, 300);
  const text = `${err?.message ?? ''} ${body}`;
  const policyDecision = /polic/i.test(text) && /(violat|denied|deny|not allowed|not permitted|reject)/i.test(text) && !/not.?found/i.test(text);
  return { result: (status === 400 || status === 403) && policyDecision ? 'DENY' : 'ERROR', status, reason: errorText(err) };
}
/** Privy's answer must carry exactly our message bytes and a valid signature of the agent wallet over them. */
async function verifyAnswer(local, signedBase64) {
  const signed = getTransactionDecoder().decode(Buffer.from(signedBase64, 'base64'));
  const sameMessage = Buffer.from(signed.messageBytes).equals(Buffer.from(local.messageBytes));
  const sig = signed.signatures[agentAddress];
  const validSignature = sig ? await verifySignature(await getPublicKeyFromAddress(agentAddress), sig, signed.messageBytes) : false;
  return { sameMessage, validSignature };
}
