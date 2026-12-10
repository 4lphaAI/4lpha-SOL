// The parts of the web's clients the owner flows need, copied from web/lib/agent/client.ts (ServerIntent,
// serverIntent, LIGHTHOUSE_HELP, WalletChangedSample, ChangedMessage, WalletChangedTransaction, signedResult) and
// web/lib/manual/client.ts (walletChangeReasons). The wallet calls themselves live in ../wallet.tsx (MWA).
// Kept identical to the web (scripts/check-owner-port.mjs compares them).
import { getBase58Decoder, getCompiledTransactionMessageDecoder, getTransactionDecoder } from '@solana/kit'

import { sameBytes } from './message'
import { toBase64, type CheckedPrepared } from './template'
import type { OwnerOpKind, PreparedOperation } from './types'

const LIGHTHOUSE = 'L2TExMFKdjpN9kozasaurPirfHy9P8sbXoAN1qA3S95';
const COMPUTE_BUDGET = 'ComputeBudget111111111111111111111111111111';
/** Names what a wallet changed in a reviewed message. Display and diagnostics only: never an approval. */
export function walletChangeReasons(original: ArrayLike<number>, returned: ArrayLike<number>) {
  const decoder = getCompiledTransactionMessageDecoder();
  const reasons: string[] = [];
  try {
    const before = decoder.decode(Uint8Array.from(original));
    const after = decoder.decode(Uint8Array.from(returned));
    if (before.lifetimeToken !== after.lifetimeToken) reasons.push('blockhash');
    if (before.staticAccounts[0] !== after.staticAccounts[0]) reasons.push('fee payer');
    if (before.version !== 0 || after.version !== 0) return [...reasons, 'transaction version'];
    type Message = typeof before;
    const program = (m: Message, ix: Message['instructions'][number]) => m.staticAccounts[ix.programAddressIndex];
    const budget = (m: Message) => m.instructions.filter(ix => program(m, ix) === COMPUTE_BUDGET)
      .map(ix => Array.from(ix.data ?? []).join(',')).join(';');
    if (budget(before) !== budget(after)) reasons.push('compute budget');
    const programs = new Set(before.instructions.map(ix => program(before, ix)));
    for (const id of new Set(after.instructions.map(ix => program(after, ix)).filter(id => id && !programs.has(id))))
      reasons.push(id === LIGHTHOUSE ? 'Lighthouse' : 'program ' + id);
  } catch {
    reasons.push('message format');
  }
  return reasons;
}

/** What the server check needs: the operation kind and the effects the user reviewed. Amounts are micro-USDC strings. */
/** operationId lets the server hand a Solflare-changed message to the plane's submit (ruling 12). */
export type ServerIntent = { readonly operationId?: string } & (
  | { readonly kind: 'deploy'; readonly owner: string; readonly agentKey: string; readonly depositMicro: string; readonly swapsEnabled: boolean }
  | { readonly kind: 'withdraw'; readonly owner: string; readonly withdrawMicro: string }
  | { readonly kind: 'revoke'; readonly owner: string }
  | { readonly kind: 'swap_in' | 'swap_out'; readonly owner: string; readonly agentId: string });

export function serverIntent(p: PreparedOperation, checked: CheckedPrepared, owner: string, swapsEnabled = false): ServerIntent {
  const operationId = p.operationId;
  if (p.kind === 'deploy') return { operationId, kind: 'deploy', owner, agentKey: p.agentKey, depositMicro: checked.depositMicro.toString(), swapsEnabled };
  if (p.kind === 'withdraw') return { operationId, kind: 'withdraw', owner, withdrawMicro: checked.withdrawMicro.toString() };
  if (p.kind === 'swap_in' || p.kind === 'swap_out') return { operationId, kind: p.kind, owner, agentId: p.agentId };
  return { operationId, kind: 'revoke', owner };
}

export const LIGHTHOUSE_HELP =
  'If Solflare added Lighthouse, deposit USDC on the Manual tab first (Deposit handles Solflare\'s checks), then start the agent: with the USDC already in your Phoenix account the start transaction carries no transfer.';

/** Unsigned messages only (no signature leaves the browser): what Solflare changed, to pin its grammar later. */
export interface WalletChangedSample {
  readonly format: '4lpha-solflare-owner-op-messages-v1';
  readonly operationId: string | null;
  readonly kind: OwnerOpKind;
  readonly reasons: readonly string[];
  readonly capturedAt: string;
  readonly preparedMessageBase64: string;
  readonly walletMessageBase64: string | null;
}

/** What the wallet changed in a signed message, kept for a refusal (unsigned messages only). */
export interface ChangedMessage {
  readonly reasons: readonly string[];
  readonly sample: Omit<WalletChangedSample, 'format' | 'kind' | 'reasons' | 'capturedAt'>;
}

export class WalletChangedTransaction extends Error {
  readonly sample: WalletChangedSample | null;
  constructor(readonly reasons: readonly string[], kind: OwnerOpKind, sample: Omit<WalletChangedSample, 'format' | 'kind' | 'reasons' | 'capturedAt'> | null = null) {
    super(
      'Solflare changed this transaction' + (reasons.length ? ' (' + reasons.join(', ') + ')' : '') + ', so it was refused. Nothing was sent.' +
        (kind === 'deploy' ? ' ' + LIGHTHOUSE_HELP : ''),
    );
    this.sample = sample && { format: '4lpha-solflare-owner-op-messages-v1', kind, reasons, capturedAt: new Date().toISOString(), ...sample };
    // Kept for the operator (browser devtools: sessionStorage '4lpha.agent.walletChanged'); never blocks the refusal.
    try { if (this.sample) globalThis.sessionStorage?.setItem('4lpha.agent.walletChanged', JSON.stringify(this.sample)); } catch { /* storage unavailable */ }
  }
}

/** The byte-for-byte comparison after the wallet: exported for tests. */
export function signedResult(p: PreparedOperation, checked: CheckedPrepared, owner: string, signedBytes: Uint8Array):
  { signedWire: string; signature: string; changed?: ChangedMessage } {
  let decoded;
  try {
    decoded = getTransactionDecoder().decode(signedBytes);
  } catch {
    throw new WalletChangedTransaction(['transaction format'], p.kind);
  }
  const keys = Object.keys(decoded.signatures);
  const sig = decoded.signatures[owner as keyof typeof decoded.signatures];
  if (keys.length !== 1 || keys[0] !== owner || !sig) throw new Error('The wallet signature is missing.');
  const result = { signedWire: toBase64(signedBytes), signature: getBase58Decoder().decode(sig) };
  if (sameBytes(decoded.messageBytes, checked.messageBytes)) return result;
  // Ruling 12: a changed message is not sent from here. The web server checks it independently (Solflare's
  // Lighthouse assertions only) and the plane binds it before its one relay; a refusal clears it with this evidence.
  const changed: ChangedMessage = {
    reasons: walletChangeReasons(checked.messageBytes, decoded.messageBytes),
    sample: { operationId: p.operationId, preparedMessageBase64: toBase64(Uint8Array.from(checked.messageBytes)),
      walletMessageBase64: toBase64(Uint8Array.from(decoded.messageBytes)) },
  };
  return { ...result, changed };
}

export function signInText(message: string, owner: string, host: string) {
  const lines = message.split('\n');
  return (
    lines.length === 11 &&
    lines[0] === host + ' wants you to sign in with your Solana account:' &&
    lines[1] === owner &&
    lines[2] === '' &&
    lines[3] === 'Sign in to 4lpha SOL. This message authorizes no transactions.' &&
    lines[4] === '' &&
    lines[5] === 'URI: https://' + host &&
    lines[6] === 'Version: 1' &&
    lines[7] === 'Chain ID: mainnet' &&
    /^Nonce: [0-9a-f]{32}$/.test(lines[8]!) &&
    /^Issued At: [0-9TZ:.-]+$/.test(lines[9]!) &&
    /^Expiration Time: [0-9TZ:.-]+$/.test(lines[10]!) &&
    Date.parse(lines[10]!.slice(17)) > Date.now()
  );
}
export function equalBytes(a: ArrayLike<number>, b: ArrayLike<number>) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

/** Phoenix's login message: exactly four lines for this wallet, with a nonce and an expiry at most an hour ahead. */
export function phoenixLoginMessageOk(message: string, owner: string, nowMs: number): boolean {
  const lines = typeof message === 'string' ? message.split('\n') : [];
  if (lines.length !== 4) return false;
  const [head, wallet, nonce, expires] = lines as [string, string, string, string];
  if (head !== 'phoenix-wallet-login-v1' || wallet !== 'wallet:' + owner) return false;
  if (!/^nonce:[A-Za-z0-9_-]{8,128}$/.test(nonce)) return false;
  const m = /^expires_at:(.+)$/.exec(expires);
  const at = m ? Date.parse(m[1]!) : NaN;
  return Number.isFinite(at) && at > nowMs && at - nowMs <= 60 * 60_000;
}

