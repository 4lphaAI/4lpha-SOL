// Shared harness for the day-1 gates (CLAUDE.md "Day-1 gates", FINDINGS.md).
//
// Safety model, the same for every gate script:
// - Dry run by default: builds, measures and simulates (sigVerify off), never loads a private key file, never
//   signs, never sends. Addresses come from GATE_*_ADDRESS (public keys) or are random throwaway keys.
// - Live mode only with the --live flag, typed by the operator for that run. Only then are key files loaded,
//   and the Phoenix API host is pinned to the official one.
// - Every amount is capped at 20 USDC in code (MAX_GATE_USDC_MICRO); compute-unit prices are capped too.
// - Each transaction is sent once. Its signature and message hash are written to disk (and printed) before the
//   send; a timeout or an RPC error is reconciled from chain status and the blockhash's validity, never rebuilt
//   or resent.
// - Never prints key bytes or the RPC URL.
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CollateralSwapPlanError,
  auth,
  createPhoenixClient,
  decodeTrader,
  fetchCollateralSwapPlan,
  getAssociatedTokenAccountAddress,
  getPhoenixProgramAddress,
  getPhoenixTraderWalletAddress,
  getPhoenixTraderSubaccountAddress,
  parseTransactionError,
} from '@ellipsis-labs/rise';
import {
  AccountRole,
  LEGACY_TRANSACTION_SIZE_LIMIT,
  address,
  appendTransactionMessageInstructions,
  compileTransaction,
  createKeyPairSignerFromBytes,
  createSolanaRpc,
  createTransactionMessage,
  decompileTransactionMessage,
  decompileTransactionMessageFetchingLookupTables,
  getAddressDecoder,
  getBase58Decoder,
  getBase64EncodedWireTransaction,
  getCompiledTransactionMessageDecoder,
  getSignatureFromTransaction,
  getTransactionDecoder,
  getTransactionSize,
  pipe,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
  signBytes,
  signTransaction,
} from '@solana/kit';

export const MAX_GATE_USDC_MICRO = 20_000_000n; // CLAUDE.md: live gates at 20 USDC or less
export const MAX_CU_PRICE = 2_000_000; // micro-lamports per compute unit: at most about 0.0028 SOL per transaction
export const MAX_CU_LIMIT = 1_400_000;
export const TX_SIZE_LIMIT = LEGACY_TRANSACTION_SIZE_LIMIT; // 1232 bytes, legacy and v0 alike
export const USDC_MINT = address('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v');
export const COMPUTE_BUDGET_PROGRAM = address('ComputeBudget111111111111111111111111111111');
export const PHOENIX_PROGRAM = getPhoenixProgramAddress();
export const MAIN_ACCOUNT = Object.freeze({ traderPdaIndex: 0, traderSubaccountIndex: 0 }); // ruling 7
const SYSTEM_PROGRAM = '11111111111111111111111111111111';
const TOKEN_PROGRAM = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
const ATA_PROGRAM = 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL';
const PARROT_PROGRAM = 'PrtuqNtGg3ssmMP3mwj4cqzCm1yM69qdjexfgUQTqkL'; // Phoenix's swap staging program (SDK swapPlan.ts)
/** Top-level programs a Phoenix collateral swap may contain (the SDK's wrapper set plus Phoenix itself). */
export const SWAP_PROGRAM_ALLOWLIST = new Set([PHOENIX_PROGRAM, COMPUTE_BUDGET_PROGRAM, ATA_PROGRAM, TOKEN_PROGRAM, SYSTEM_PROGRAM, PARROT_PROGRAM]);
const PUBLIC_RPC = 'https://api.mainnet-beta.solana.com';
const PHOENIX_API = 'https://perp-api.phoenix.trade';
const DEFAULT_KEY_PATHS = {
  owner: '.gates/owner.local.json',
  agent: '.gates/agent.local.json',
  feePayer: '.gates/fee-payer.local.json',
};
const ENV_NAMES = { owner: 'OWNER', agent: 'AGENT', feePayer: 'FEE_PAYER' };

export const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- arguments ----------

/** Parses `--live`, `--key=value` options (`allowed`) and bare `--flag`s (`allowedFlags`); refuses anything else. */
export function parseArgs(allowed = [], allowedFlags = []) {
  const opts = {};
  const flags = {};
  let live = false;
  for (const arg of process.argv.slice(2)) {
    if (arg === '--live') { live = true; continue; }
    const bare = /^--([a-z-]+)$/.exec(arg);
    if (bare && allowedFlags.includes(bare[1])) { flags[bare[1]] = true; continue; }
    const m = /^--([a-z-]+)=(.+)$/.exec(arg);
    if (!m || !allowed.includes(m[1])) {
      const usage = ['--live', ...allowed.map((a) => `--${a}=...`), ...allowedFlags.map((f) => `--${f}`)].join(' ');
      throw new Error(`unknown argument "${arg}". Allowed: ${usage}`);
    }
    opts[m[1]] = m[2];
  }
  return { live, opts, flags };
}

/** "12.5" USDC -> 12500000n micro-USDC, refusing more than six decimals and anything above the gate cap. */
export function parseUsdcMicro(text, { min = 1n } = {}) {
  const m = /^(\d+)(?:\.(\d{1,6}))?$/.exec(String(text).trim());
  if (!m) throw new Error(`not a USDC amount: "${text}"`);
  const micro = BigInt(m[1]) * 1_000_000n + BigInt((m[2] ?? '').padEnd(6, '0') || '0');
  if (micro < min) throw new Error(`amount below ${formatUsdc(min)} USDC`);
  if (micro > MAX_GATE_USDC_MICRO) throw new Error(`amount above the gate cap of ${formatUsdc(MAX_GATE_USDC_MICRO)} USDC`);
  return micro;
}

/** --cu-price: micro-lamports per compute unit, 0..MAX_CU_PRICE. */
export function parseCuPrice(text, fallback = 100_000) {
  const v = text === undefined ? fallback : Number(text);
  if (!Number.isInteger(v) || v < 0 || v > MAX_CU_PRICE) throw new Error(`--cu-price must be an integer 0..${MAX_CU_PRICE} micro-lamports per unit`);
  return v;
}

export const formatUsdc = (micro) => {
  const neg = micro < 0n;
  const abs = neg ? -micro : micro;
  return `${neg ? '-' : ''}${abs / 1_000_000n}.${(abs % 1_000_000n).toString().padStart(6, '0')}`;
};

// ---------- connections ----------

/**
 * `withAuth`: the Phoenix client keeps a bearer session in memory (see phoenixWalletLogin).
 * `live`: the Phoenix API host must be the official one (a swap transaction built elsewhere is never signed).
 */
export function connections({ withAuth = false, live = false } = {}) {
  const rpcUrl = process.env.GATE_RPC_URL || process.env.SOLANA_RPC_URL || PUBLIC_RPC;
  const apiUrl = process.env.PHOENIX_API_URL || PHOENIX_API;
  if (live && apiUrl.replace(/\/+$/, '') !== PHOENIX_API) throw new Error(`live mode uses only ${PHOENIX_API} (PHOENIX_API_URL is set to something else)`);
  const rpc = createSolanaRpc(rpcUrl);
  const phoenix = createPhoenixClient({
    apiUrl,
    rpcUrl,
    exchangeMetadata: { stream: false },
    ws: false,
    ...(withAuth ? { auth: true, authConfig: { storage: new auth.MemoryAuthSessionStorage() } } : {}),
  });
  return { rpc, phoenix, rpcLabel: rpcUrl === PUBLIC_RPC ? 'public mainnet RPC' : 'custom RPC (not printed)' };
}

/**
 * Phoenix API login with a wallet signature: GET /v1/auth/nonce, sign the nonce message OFF-CHAIN (no
 * transaction, moves nothing), POST /v1/auth/login/wallet. The session stays in the client's memory only.
 * The signature encoding is not documented in the SDK: base58 first, then base64 with a fresh nonce.
 * `signer` is a local key ({ address, keyPair }) or a remote one ({ address, signMessageBytes(bytes) => signature
 * bytes }), such as a Privy wallet.
 */
export async function phoenixWalletLogin(phoenix, signer) {
  const attempts = [];
  for (const encoding of ['base58', 'base64']) {
    try {
      const nonce = await phoenix.auth.getWalletNonce(signer.address);
      // Defense in depth: sign only a short printable text message, never anything shaped like transaction bytes.
      if (typeof nonce.message !== 'string' || nonce.message.length > 2000 || /[\u0000-\u0008\u000e-\u001f]/.test(nonce.message)) {
        throw new Error('unexpected login message shape; not signed');
      }
      const bytes = new TextEncoder().encode(nonce.message);
      const sig = signer.signMessageBytes ? await signer.signMessageBytes(bytes) : await signBytes(signer.keyPair.privateKey, bytes);
      const signature = encoding === 'base58' ? getBase58Decoder().decode(sig) : Buffer.from(sig).toString('base64');
      await phoenix.auth.loginWithWalletSignature(signer.address, signature, nonce.nonce_id);
      return { ok: true, wallet: signer.address, signatureEncoding: encoding, attempts };
    } catch (err) {
      attempts.push({ encoding, error: errorText(err) });
    }
  }
  return { ok: false, wallet: signer.address, attempts };
}

/** Phoenix's wallet whitelist (public GET /v1/invite/check/:wallet). Unknown whether it gates on-chain use. */
export async function whitelistStatus(phoenix, wallet) {
  try {
    const r = await phoenix.api.invite().checkWallet(wallet);
    return { whitelisted: r.whitelisted, whitelistedAt: r.whitelisted_at ?? null, inviteCodeUsed: r.invite_code_used ?? null };
  } catch (err) {
    return { error: errorText(err) };
  }
}

// ---------- parties (owner, agent, fee payer) ----------

/**
 * Dry run: the public address from GATE_<NAME>_ADDRESS (validated), or a random throwaway address when
 * `required` (simulations against it are then not meaningful, and the result says so). Never reads a key file.
 * Live: loads the key file at GATE_<NAME>_KEYPAIR (default .gates/<name>.local.json, gitignored), a 64-byte
 * Solana keypair JSON array, and checks it against GATE_<NAME>_ADDRESS when that is set.
 *   `addressOnly`: only the address is needed (the key is never kept); a declared address without a key file is
 *   accepted (for example a Privy wallet as the delegate target in G2).
 *   `required: false`: no declared address and no key file returns null; a declared address without its key file
 *   is an error in live mode (never fall back silently).
 */
export async function resolveParty(name, { live, required = true, addressOnly = false }) {
  const env = ENV_NAMES[name];
  const raw = process.env[`GATE_${env}_ADDRESS`];
  const declared = raw ? address(raw.trim()) : null;
  if (!live) {
    if (declared) return { name, address: declared, signer: null, throwaway: false };
    if (!required) return null;
    return { name, address: getAddressDecoder().decode(randomBytes(32)), signer: null, throwaway: true };
  }
  const path = process.env[`GATE_${env}_KEYPAIR`] || DEFAULT_KEY_PATHS[name];
  const full = path.match(/^([a-zA-Z]:)?[\\/]/) ? path : join(REPO_ROOT, path);
  if (!existsSync(full)) {
    if (addressOnly && declared) return { name, address: declared, signer: null, throwaway: false };
    if (!required && !declared) return null;
    throw new Error(`this run needs the ${name} key file (GATE_${env}_KEYPAIR, default ${DEFAULT_KEY_PATHS[name]}); run "npm run gate:keys" first`);
  }
  let bytes;
  try {
    bytes = Uint8Array.from(JSON.parse(readFileSync(full, 'utf8')));
  } catch {
    throw new Error(`the ${name} key file is not a 64-byte Solana keypair JSON array`); // never echo its content
  }
  if (bytes.length !== 64) throw new Error(`the ${name} key file is not a 64-byte Solana keypair JSON array`);
  const signer = await createKeyPairSignerFromBytes(bytes);
  bytes.fill(0);
  if (declared && declared !== signer.address) throw new Error(`GATE_${env}_ADDRESS does not match the ${name} key file`);
  return { name, address: signer.address, signer: addressOnly ? null : signer, throwaway: false };
}

// ---------- Phoenix trader state ----------

/**
 * The owner's main trader account (portfolio 0, sub-account 0) and its decoded state, or exists: false.
 * `minContextSlot`: never answer from a node behind this slot (use the slot a send confirmed in).
 */
export async function readMainTrader(rpc, owner, { minContextSlot } = {}) {
  const traderAddress = await getPhoenixTraderSubaccountAddress({
    authority: owner,
    traderPdaIndex: MAIN_ACCOUNT.traderPdaIndex,
    subaccountIndex: MAIN_ACCOUNT.traderSubaccountIndex,
  });
  // Fail closed: an RPC error throws here; only an answer of "no account" means the trader does not exist.
  // A node behind minContextSlot answers -32016 at once: wait and ask again a few times.
  let value;
  for (let attempt = 0; ; attempt++) {
    try {
      ({ value } = await rpc
        .getAccountInfo(traderAddress, { encoding: 'base64', commitment: 'confirmed', ...(minContextSlot ? { minContextSlot } : {}) })
        .send());
      break;
    } catch (err) {
      const behind = /-32016|minimum context slot/i.test(`${err?.message ?? ''} ${err?.context?.__code ?? ''}`);
      if (!behind || attempt >= 8) throw err;
      await sleep(1500);
    }
  }
  if (!value) return { traderAddress, exists: false };
  const trader = decodeTrader(Buffer.from(value.data[0], 'base64'));
  return {
    traderAddress,
    exists: true,
    authority: trader.authority,
    positionAuthority: trader.positionAuthority,
    disablePositionAuthoritySwap: trader.disablePositionAuthoritySwap,
    disableCollateralSweep: trader.disableCollateralSweep,
    quoteLotCollateral: BigInt(trader.state.quoteLotCollateral),
    spotCollaterals: trader.spotCollaterals.map((s) => ({ assetIndex: s.assetIndex, balance: BigInt(s.balance) })),
    positions: summarizePositions(trader.positions),
    occupiedConditionalOrderIndices: [...(trader.occupiedConditionalOrderIndices ?? [])],
  };
}

function summarizePositions(positions) {
  const out = [];
  for (const e of positions?.entries ?? []) {
    if (e?.value?.baseLotPosition !== undefined && BigInt(e.value.baseLotPosition) !== 0n) {
      out.push({ assetId: String(e.key), baseLots: BigInt(e.value.baseLotPosition) });
    }
  }
  return out;
}

export async function solBalance(rpc, owner) {
  const { value } = await rpc.getBalance(owner, { commitment: 'confirmed' }).send();
  return BigInt(value);
}

/** Total USDC in the wallet's token accounts for the USDC mint, in micro-USDC. */
export async function walletUsdcMicro(rpc, owner) {
  const { value } = await rpc
    .getTokenAccountsByOwner(owner, { mint: USDC_MINT }, { encoding: 'jsonParsed', commitment: 'confirmed' })
    .send();
  return value.reduce((sum, acc) => sum + BigInt(acc.account.data.parsed.info.tokenAmount.amount), 0n);
}

// ---------- instructions and transactions ----------

/** ComputeBudget SetComputeUnitLimit (discriminator 2, u32) and SetComputeUnitPrice (3, u64 micro-lamports). */
export function computeBudgetIxs({ unitLimit, microLamportsPerUnit }) {
  if (unitLimit > MAX_CU_LIMIT || microLamportsPerUnit > MAX_CU_PRICE) throw new Error('compute budget above the gate caps');
  const limit = Buffer.alloc(5);
  limit.writeUInt8(2, 0);
  limit.writeUInt32LE(unitLimit, 1);
  const price = Buffer.alloc(9);
  price.writeUInt8(3, 0);
  price.writeBigUInt64LE(BigInt(microLamportsPerUnit), 1);
  return [
    { programAddress: COMPUTE_BUDGET_PROGRAM, accounts: [], data: new Uint8Array(limit) },
    { programAddress: COMPUTE_BUDGET_PROGRAM, accounts: [], data: new Uint8Array(price) },
  ];
}

/** A compute limit from a simulation, with margin; null when the probe failed (then nothing is sent). */
export function unitLimitFrom(probe) {
  if (!probe.ok || probe.unitsConsumed === null) return null;
  return Math.min(MAX_CU_LIMIT, Math.ceil(Number(probe.unitsConsumed) * 1.2) + 20_000);
}

const PLACEHOLDER_BLOCKHASH = { blockhash: '11111111111111111111111111111111', lastValidBlockHeight: 0n };

/** Compiles a v0 transaction (no lookup tables). Without a blockhash a placeholder is used: size is the same. */
export function compileV0({ feePayer, instructions, blockhash = PLACEHOLDER_BLOCKHASH }) {
  const message = pipe(
    createTransactionMessage({ version: 0 }),
    (m) => setTransactionMessageFeePayer(feePayer, m),
    (m) => setTransactionMessageLifetimeUsingBlockhash(blockhash, m),
    (m) => appendTransactionMessageInstructions(instructions, m),
  );
  const tx = compileTransaction(message);
  return { tx, size: getTransactionSize(tx), lastValidBlockHeight: blockhash.lastValidBlockHeight };
}

/** Size verdict for a set of instructions, with headroom (a wallet may add its own instructions). */
export function measure(feePayer, instructions) {
  try {
    const { tx, size } = compileV0({ feePayer, instructions });
    return { bytes: size, limit: TX_SIZE_LIMIT, fits: size <= TX_SIZE_LIMIT, headroom: TX_SIZE_LIMIT - size, signers: signerAddresses(tx), tx };
  } catch (err) {
    return { bytes: null, limit: TX_SIZE_LIMIT, fits: false, headroom: null, signers: [], error: errorText(err) };
  }
}

export async function latestBlockhash(rpc) {
  const { value } = await rpc.getLatestBlockhash({ commitment: 'confirmed' }).send();
  return value;
}

export const messageHash = (tx) => createHash('sha256').update(tx.messageBytes).digest('hex');

const compiledOf = (tx) => getCompiledTransactionMessageDecoder().decode(tx.messageBytes);

/** The required signers of a compiled transaction, fee payer first. */
export function signerAddresses(tx) {
  const compiled = compiledOf(tx);
  return compiled.staticAccounts.slice(0, compiled.header.numSignerAccounts);
}

/** Program ids invoked at the top level, from the compiled bytes (program ids are always static keys). */
export function programIds(tx) {
  const compiled = compiledOf(tx);
  return [...new Set(compiled.instructions.map((ix) => compiled.staticAccounts[ix.programAddressIndex]))];
}

/** Lookup tables referenced by a compiled v0 transaction. */
export function lookupTables(tx) {
  return (compiledOf(tx).addressTableLookups ?? []).map((l) => l.lookupTableAddress);
}

/** The compute-unit limit and price set by the transaction's ComputeBudget instructions. */
export function computeBudgetOf(tx) {
  const compiled = compiledOf(tx);
  let unitLimit = null;
  let unitPrice = null;
  for (const ix of compiled.instructions) {
    if (compiled.staticAccounts[ix.programAddressIndex] !== COMPUTE_BUDGET_PROGRAM || !ix.data?.length) continue;
    const d = Buffer.from(ix.data);
    if (d[0] === 2 && d.length >= 5) unitLimit = d.readUInt32LE(1);
    if (d[0] === 3 && d.length >= 9) unitPrice = d.readBigUInt64LE(1);
  }
  return { unitLimit, unitPrice };
}

/**
 * The exact ordered instruction template as docs/API.md v0.2 `expected.instructions` defines it. Built from the
 * COMPILED message (decompiled again), because that is what a wallet and the web app's check see: roles are
 * merged per account across the transaction (the fee payer is a writable signer everywhere it appears).
 * Only for transactions without lookup tables.
 */
export function instructionTemplate(tx, labels = []) {
  const message = decompileTransactionMessage(compiledOf(tx));
  return message.instructions.map((ix, i) => ({
    programId: ix.programAddress,
    accounts: (ix.accounts ?? []).map((a) => ({
      address: a.address,
      signer: a.role === AccountRole.READONLY_SIGNER || a.role === AccountRole.WRITABLE_SIGNER,
      writable: a.role === AccountRole.WRITABLE || a.role === AccountRole.WRITABLE_SIGNER,
    })),
    dataBase64: Buffer.from(ix.data ?? new Uint8Array()).toString('base64'),
    ...(labels[i] ?? {}),
  }));
}

export function decodeWireTransaction(base64) {
  return getTransactionDecoder().decode(Buffer.from(base64, 'base64'));
}

// ---------- Phoenix collateral swaps (G5) ----------

/**
 * Asks Phoenix for a collateral swap transaction and runs the SDK's own plan validation on it
 * (fetchCollateralSwapPlan: amount, signer, trader, mint, the swap instruction's quote bytes, the compiled
 * transaction against the plan, only wrapper programs around the swap, token closes only to the signer, system
 * transfers only between the fee payer and the signer). An unsponsored plan ends that validation with
 * `missing_attestation` once the other checks inside validateCollateralSwapPlan have passed, so that reason counts
 * as passed. It does NOT run the SDK's custody-ATA check (fetchCollateralSwapPlan runs that afterwards), and the
 * SDK accepts lookup-table accounts without comparing them to the plan, so this gate binds them itself:
 *   - every account of the Phoenix instruction, lookup tables resolved, equals the validated plan's keys in
 *     order, and its data equals the plan's bytes;
 *   - for a spot asset, the mint and the custody ATA (trader wallet PDA + mint) are in that instruction;
 *   - exact amount in, slippage within the request, and (with `fairExpectedOutAtoms` from the market's mark price)
 *     a minimum out within slippage + 1.5 % of fair value;
 *   - capped compute budget, allowlisted programs, signers, `lastValidBlockHeight` present, blockhash still valid.
 * Returns the raw response, the decoded transaction and every check.
 */
export async function buildCheckedSwap({ rpc, phoenix, request, owner, agent, feePayer, traderAddress, fairExpectedOutAtoms = null }) {
  let payload = null;
  const capture = {
    fetch: async (method, endpoint, options, body) => {
      const res = await phoenix.api.fetch(method, endpoint, options, body);
      try { payload = await res.clone().json(); } catch { payload = null; }
      return res;
    },
  };
  let sdk;
  try {
    await fetchCollateralSwapPlan({ ...request, traderAccount: traderAddress }, capture);
    sdk = { passed: true, note: 'sponsored plan validated' };
  } catch (err) {
    sdk = err instanceof CollateralSwapPlanError && err.reason === 'missing_attestation'
      ? { passed: true, note: 'all SDK checks passed before missing_attestation (unsponsored plan)' }
      : { passed: false, reason: err instanceof CollateralSwapPlanError ? err.reason : null, error: errorText(err) };
  }
  if (!payload?.transaction) return { ok: false, sdk, error: sdk.error ?? 'no transaction in the Phoenix response' };

  const tx = decodeWireTransaction(payload.transaction);
  const signers = signerAddresses(tx);
  const programs = programIds(tx);
  const { unitLimit, unitPrice } = computeBudgetOf(tx);
  const resolved = await decompileTransactionMessageFetchingLookupTables(compiledOf(tx), rpc);
  const phoenixIxs = resolved.instructions.filter((ix) => ix.programAddress === PHOENIX_PROGRAM);
  const requested = Number(request.amountAtoms);
  const expectedOut = Number(payload.expectedAmountOutAtoms ?? 0);
  const minOut = Number(payload.minAmountOutAtoms ?? 0);
  const minOutFloor = Math.floor((expectedOut * (10_000 - request.slippageBps)) / 10_000) - 1;
  const fairFloor = fairExpectedOutAtoms === null ? null : Math.floor((Number(fairExpectedOutAtoms) * (10_000 - request.slippageBps - 150)) / 10_000);

  // The Phoenix instruction as signed (lookup tables resolved) against the plan the SDK validated.
  const planIx = (payload.instructions ?? []).filter((i) => i.programId === PHOENIX_PROGRAM);
  const signedIx = phoenixIxs[0];
  const matchesPlan = planIx.length === 1 && signedIx !== undefined &&
    planIx[0].keys.length === signedIx.accounts.length &&
    planIx[0].keys.every((k, i) => k.pubkey === signedIx.accounts[i].address) &&
    Buffer.from(planIx[0].data).equals(Buffer.from(signedIx.data ?? []));
  const signedAccounts = new Set((signedIx?.accounts ?? []).map((a) => a.address));
  const traderWallet = await getPhoenixTraderWalletAddress(traderAddress);
  const mints = [request.assetIn, request.assetOut].filter((a) => typeof a === 'object').map((a) => a.spot);
  let custodyBound = true;
  for (const mint of mints) {
    const custody = await getAssociatedTokenAccountAddress(traderWallet, address(mint));
    if (!signedAccounts.has(mint) || !signedAccounts.has(custody) || !signedAccounts.has(traderWallet)) custodyBound = false;
  }
  let blockhashValid = false;
  try {
    blockhashValid = (await rpc.isBlockhashValid(compiledOf(tx).lifetimeToken, { commitment: 'confirmed' }).send()).value === true;
  } catch { blockhashValid = false; }

  const checks = {
    sdkValidation: sdk.passed,
    exactAmountIn: payload.swapNativeAmountInAtoms === requested && payload.amountInAtoms <= requested,
    slippageWithinRequest: expectedOut > 0 && minOut > 0 && minOut >= minOutFloor,
    ...(fairFloor === null ? {} : { minOutNearMarkPrice: minOut >= fairFloor }),
    phoenixInstructionMatchesPlan: matchesPlan,
    mintAndCustodyBound: custodyBound,
    hasLastValidBlockHeight: Number.isSafeInteger(payload.lastValidBlockHeight) && payload.lastValidBlockHeight > 0,
    blockhashValid,
    computeBudgetCapped: unitLimit !== null && unitLimit <= MAX_CU_LIMIT && (unitPrice === null || unitPrice <= BigInt(MAX_CU_PRICE)),
    programsAllowlisted: programs.every((p) => SWAP_PROGRAM_ALLOWLIST.has(p)),
    onePhoenixInstruction: phoenixIxs.length === 1,
    phoenixTouchesOwnersTrader: phoenixIxs.length === 1 && phoenixIxs[0].accounts.some((a) => a.address === traderAddress && (a.role === AccountRole.WRITABLE)),
    feePayerFirst: signers[0] === feePayer,
    agentIsSigner: signers.includes(agent),
    ownerIsNotSigner: !signers.includes(owner),
    onlyAgentAndFeePayerSign: signers.every((s) => s === agent || s === feePayer),
  };
  return {
    ok: Object.values(checks).every(Boolean),
    sdk,
    checks,
    tx,
    payload,
    report: {
      venue: payload.venue ?? null,
      amountInAtoms: payload.amountInAtoms,
      swapNativeAmountInAtoms: payload.swapNativeAmountInAtoms,
      expectedAmountOutAtoms: payload.expectedAmountOutAtoms,
      minAmountOutAtoms: payload.minAmountOutAtoms,
      fairExpectedOutAtoms,
      priceImpactBps: payload.priceImpactBps ?? null,
      computeBudget: { unitLimit, unitPrice },
      sponsored: Boolean(payload.sponsorshipAttestation),
      programs, // from the compiled bytes only: the evidence for the G6 allowlist
      lookupTables: lookupTables(tx),
      signers,
      sdk,
      checks,
    },
  };
}

// ---------- simulation ----------

/**
 * Simulates without checking signatures and with a fresh blockhash. Moves nothing. The fee payer still needs
 * lamports for the simulation to run.
 */
export async function simulate(rpc, tx) {
  try {
    const { value } = await rpc
      .simulateTransaction(getBase64EncodedWireTransaction(tx), {
        encoding: 'base64',
        sigVerify: false,
        replaceRecentBlockhash: true,
        commitment: 'confirmed',
      })
      .send();
    return { ok: value.err === null, err: value.err, unitsConsumed: value.unitsConsumed ?? null, logs: (value.logs ?? []).slice(-30) };
  } catch (err) {
    return { ok: false, err: errorText(err), unitsConsumed: null, logs: [] };
  }
}

/**
 * Like simulate(), plus where it failed and, optionally, the post-simulation state of some accounts.
 * `failedIndex` is the top-level instruction index of an InstructionError (null for transaction-level errors such
 * as AccountNotFound or InsufficientFundsForFee); `failedProgram` is that instruction's program.
 * `failure` is the SDK's decoding (parseTransactionError over the full logs): the INNERMOST failing program (a
 * CPI is followed down), the error name and message; null when the logs cannot be matched (then nothing may be
 * concluded from the error). Only for transactions without lookup tables.
 */
export async function simulateDetailed(rpc, tx, { accounts = [] } = {}) {
  const compiled = compiledOf(tx);
  try {
    const { value } = await rpc
      .simulateTransaction(getBase64EncodedWireTransaction(tx), {
        encoding: 'base64',
        sigVerify: false,
        replaceRecentBlockhash: true,
        commitment: 'confirmed',
        ...(accounts.length ? { accounts: { addresses: accounts, encoding: 'base64' } } : {}),
      })
      .send();
    let failedIndex = null;
    let errorDetail = null;
    if (value.err && typeof value.err === 'object' && 'InstructionError' in value.err) {
      failedIndex = Number(value.err.InstructionError[0]);
      errorDetail = value.err.InstructionError[1];
    }
    const failedProgram = failedIndex === null ? null : compiled.staticAccounts[compiled.instructions[failedIndex]?.programAddressIndex] ?? null;
    let failure = null;
    if (failedIndex !== null) {
      // kit returns u64 values as bigint; the SDK's parser expects plain numbers.
      const detail = errorDetail && typeof errorDetail === 'object' && 'Custom' in errorDetail ? { Custom: Number(errorDetail.Custom) } : errorDetail;
      try {
        const parsed = parseTransactionError({
          instructions: decompileTransactionMessage(compiled).instructions,
          error: { InstructionError: [failedIndex, detail] },
          logs: value.logs ?? null,
        });
        if (parsed?.failure) {
          failure = {
            program: parsed.failure.instruction.programAddress,
            errorName: parsed.failure.errorName ?? (typeof detail === 'string' ? detail : null),
            errorCode: parsed.failure.errorCode,
            message: parsed.failure.message,
          };
        }
      } catch { failure = null; }
    }
    return {
      ok: value.err === null,
      err: value.err,
      failedIndex,
      failedProgram,
      errorDetail,
      failure,
      unitsConsumed: value.unitsConsumed ?? null,
      logs: (value.logs ?? []).slice(-20),
      allLogs: value.logs ?? [], // for analysis only; records keep the last 20 lines
      accounts: (value.accounts ?? []).map((a) => (a ? Buffer.from(a.data[0], 'base64') : null)),
      accountLamports: (value.accounts ?? []).map((a) => (a ? BigInt(a.lamports) : null)),
    };
  } catch (err) {
    return { ok: false, err: errorText(err), failedIndex: null, failedProgram: null, errorDetail: null, failure: null, unitsConsumed: null, logs: [], allLogs: [], accounts: [], accountLamports: [] };
  }
}

/** System Program transfer (discriminator 2, u64 lamports). */
export function systemTransferIx(from, to, lamports) {
  const data = Buffer.alloc(12);
  data.writeUInt32LE(2, 0);
  data.writeBigUInt64LE(BigInt(lamports), 4);
  return {
    programAddress: address(SYSTEM_PROGRAM),
    accounts: [{ address: from, role: AccountRole.WRITABLE_SIGNER }, { address: to, role: AccountRole.WRITABLE }],
    data: new Uint8Array(data),
  };
}

/** Associated Token Account CreateIdempotent (data [1]). */
export function createAtaIdempotentIx({ payer, ata, owner, mint }) {
  return {
    programAddress: address(ATA_PROGRAM),
    accounts: [
      { address: payer, role: AccountRole.WRITABLE_SIGNER },
      { address: ata, role: AccountRole.WRITABLE },
      { address: owner, role: AccountRole.READONLY },
      { address: mint, role: AccountRole.READONLY },
      { address: address(SYSTEM_PROGRAM), role: AccountRole.READONLY },
      { address: address(TOKEN_PROGRAM), role: AccountRole.READONLY },
    ],
    data: new Uint8Array([1]),
  };
}

/** A copy of `ix` with every account equal to `from` replaced by `to` (roles kept). */
export function replaceAccount(ix, from, to) {
  return { ...ix, accounts: ix.accounts.map((a) => (a.address === from ? { ...a, address: to } : a)) };
}

export const instructionHasAccount = (ix, addr) => ix.accounts.some((a) => a.address === addr);

// ---------- live send ----------

/**
 * Signs `tx` with the given signers, writes the signature and message hash to the run record and prints them,
 * sends ONCE, then waits for the chain. A send error, an RPC error or a timeout is reconciled from signature
 * status and from the validity of the transaction's own blockhash; the transaction is never rebuilt or resent.
 * The returned entry carries the slot it confirmed in (use it as minContextSlot for the next read).
 */
export async function signAndSendOnce(rpc, run, { label, tx, lastValidBlockHeight, signers }) {
  const keyPairs = [...new Map(signers.filter(Boolean).map((s) => [s.address, s.keyPair])).values()];
  const signed = await signTransaction(keyPairs, tx);
  const signature = getSignatureFromTransaction(signed);
  const entry = { label, signature, messageHash: messageHash(signed), lastValidBlockHeight, status: 'sending' };
  run.sends.push(entry);
  run.save(); // on disk before the send
  console.error(`[${label}] sending ${signature}  https://solscan.io/tx/${signature}`);
  try {
    await rpc
      .sendTransaction(getBase64EncodedWireTransaction(signed), { encoding: 'base64', preflightCommitment: 'confirmed' })
      .send();
  } catch (err) {
    entry.sendError = errorText(err); // the RPC may or may not have forwarded it: decide from chain status below
  }
  const blockhash = compiledOf(signed).lifetimeToken;
  const outcome = await waitForSignature(rpc, signature, lastValidBlockHeight, blockhash);
  Object.assign(entry, outcome);
  run.save();
  console.error(`[${label}] ${entry.status}`);
  return entry;
}

const isConfirmed = (s) => s && (s.confirmationStatus === 'confirmed' || s.confirmationStatus === 'finalized');

async function waitForSignature(rpc, signature, lastValidBlockHeight, blockhash) {
  const deadline = Date.now() + 180_000;
  let rpcErrors = 0;
  for (;;) {
    try {
      const { value } = await rpc.getSignatureStatuses([signature], { searchTransactionHistory: false }).send();
      if (isConfirmed(value[0])) return { status: value[0].err ? 'failed_on_chain' : 'confirmed', slot: BigInt(value[0].slot) };
      const height = BigInt(await rpc.getBlockHeight({ commitment: 'confirmed' }).send());
      if (height > BigInt(lastValidBlockHeight ?? 0)) {
        // Expiry is decided by the blockhash on this RPC, not by a height someone else reported.
        const { value: stillValid } = await rpc.isBlockhashValid(blockhash, { commitment: 'confirmed' }).send();
        if (!stillValid) {
          const { value: final } = await rpc.getSignatureStatuses([signature], { searchTransactionHistory: true }).send();
          if (isConfirmed(final[0])) return { status: final[0].err ? 'failed_on_chain' : 'confirmed', slot: BigInt(final[0].slot) };
          if (final[0]) return { status: 'unknown_check_solscan', note: 'seen but not confirmed when the blockhash expired' };
          return { status: 'expired_not_landed' };
        }
      }
      rpcErrors = 0;
    } catch (err) {
      if (++rpcErrors >= 10) return { status: 'unknown_check_solscan', error: errorText(err) };
    }
    if (Date.now() > deadline) return { status: 'unknown_check_solscan', note: 'no confirmation within 3 minutes' };
    await sleep(2000);
  }
}

// ---------- run record ----------

/** A JSON record under scripts/gates/out/ (gitignored): inputs, results, every send. Public data only. */
export function openRun(gate, mode) {
  const dir = join(REPO_ROOT, 'scripts', 'gates', 'out');
  mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const file = join(dir, `${gate.toLowerCase()}-${mode}-${stamp}.json`);
  const run = {
    gate,
    mode,
    startedAt: new Date().toISOString(),
    runtime: { node: process.version, sdk: '@ellipsis-labs/rise 0.12.1' },
    sends: [],
    file,
    save() {
      const { file: _f, save: _s, ...data } = run;
      writeFileSync(file, toJson(data));
    },
  };
  run.save();
  console.error(`${gate} record: ${file}`);
  return run;
}

/**
 * The few lines a person reads at the end of a run (the full JSON stays in the record file). Warns loudly when a
 * party is a random throwaway address, because then nothing in the run is about the operator's wallets.
 */
export function printSummary(run, extraLines = []) {
  const lines = [`${run.gate} ${run.mode}  (full record: ${run.file})`];
  for (const [role, p] of Object.entries(run.inputs ?? {})) {
    if (!p || typeof p !== 'object' || !('address' in p)) continue;
    const warn = p.throwaway ? `  RANDOM ADDRESS: GATE_${role.replace(/([a-z])([A-Z])/g, '$1_$2').toUpperCase()}_ADDRESS is not set in .env` : '';
    lines.push(`  ${role.padEnd(8)} ${p.address}${warn}`);
  }
  if (run.whitelist) {
    const w = (x) => (x?.error ? 'unknown' : x?.whitelisted ? 'yes' : 'no');
    lines.push(`  Phoenix whitelist: owner ${w(run.whitelist.owner)}, agent ${w(run.whitelist.agent)}`);
  }
  for (const l of extraLines) lines.push(`  ${l}`);
  for (const v of String(run.verdict ?? '').split('\n')) if (v) lines.push(`  ${v}`);
  for (const s of run.sends) lines.push(`  sent ${s.label}: ${s.status}  https://solscan.io/tx/${s.signature}`);
  if (Object.values(run.inputs ?? {}).some((p) => p?.throwaway)) {
    lines.push('  NOTE: random addresses were used, so simulations say nothing about your wallets. Run "npm run gate:keys" and put its lines in .env.');
  }
  console.log(lines.join('\n'));
}

/** One line per send, for messages after a failure: what landed and where to look. */
export function sendsSummary(run) {
  if (run.sends.length === 0) return 'nothing was sent';
  return run.sends.map((s) => `${s.label}: ${s.status} (https://solscan.io/tx/${s.signature})`).join('; ');
}

export const toJson = (value) =>
  JSON.stringify(value, (_k, v) => (typeof v === 'bigint' ? v.toString() : v instanceof Uint8Array ? Buffer.from(v).toString('base64') : v), 2);

export function errorText(err) {
  const text = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
  return text
    .replace(/\b(?:https?|wss?):\/\/\S+/gi, '<url>') // never echo an RPC URL with its key
    .replace(/api[-_]?key=\S+/gi, 'api-key=<redacted>')
    .slice(0, 400);
}

export function partyLabel(p) {
  return p ? { address: p.address, throwaway: p.throwaway } : null;
}

/** Any uncaught error (top-level await included) is printed sanitized, without stack or URLs. */
export function installErrorGuard(gate) {
  const handler = (err) => {
    console.error(`${gate} error: ${errorText(err)}`);
    process.exitCode = 1;
  };
  process.on('uncaughtException', handler);
  process.on('unhandledRejection', handler);
}

export function banner(gate, live, rpcLabel) {
  console.error(`${gate}: ${live ? 'LIVE (signs and sends on mainnet)' : 'dry run (builds and simulates; nothing is signed or sent)'}; ${rpcLabel}`);
}
