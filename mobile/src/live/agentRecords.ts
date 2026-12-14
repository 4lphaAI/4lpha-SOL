// The pure parts of Phase B (docs/specs/mobile-owner-signing.md revision 4), kept free of React Native so Node can
// test them (scripts/check-agent-records.mts): the operation records kept on the phone (B.5), their reconciliation
// with the plane, the start pre-checks and the web's result texts. ./ownerAgents.ts gives them MMKV and the plane.
// Type imports only: nothing here runs another module.

import type { PendingStore, SavedOperation } from './owner/flow'
import type { OperationView, OwnerAccount, OwnerOpKind, WalletBalances } from './owner/types'

export const OP_ID = /^op_[0-9a-f-]{36}$/
export const AGENT_ID = /^ag_[0-9a-f-]{36}$/
const KINDS: readonly OwnerOpKind[] = ['deploy', 'withdraw', 'revoke', 'swap_in', 'swap_out']
export const TERMINAL = new Set(['confirmed', 'failed', 'expired'])

// The web's words (web/lib/agent/GridAgent.tsx, web/lib/agent/flow.ts, the Phase A unsent line).
export const AGENT_LOCK_TEXT = 'An agent already holds the trading permission for this account. Stop it first.'
export const OPEN_TEXT = 'An earlier action is still being checked on Solana. Wait for it before signing again.'
export const UNSENT_TEXT =
  'Nothing was sent. You can sign again once this signing request has expired on Solana, usually within 2 to 3 minutes.'
export const KEEP_FAILED_TEXT = 'Could not keep this operation on the phone. Nothing was sent.'
/** New text (spec B.6), operator to confirm. */
export const REVOKED_TEXT =
  'Revoked. The agent can no longer trade. Your USDC stays in your Phoenix account; withdraw it from Assets.'

/** The key-value store the records live in (MMKV on the phone). */
export interface KV {
  getString(key: string): string | undefined
  set(key: string, value: string): void
  remove(key: string): unknown
}

export type PreparedRecord = { operationId: string; kind: OwnerOpKind; agentId: string; phase: 'prepared' }

export interface Records {
  /** The signed record flow.ts keeps (the web's localPending); save throws on a failed write. */
  readonly pending: PendingStore
  loadPrepared(): PreparedRecord | null
  /** Kept right before the wallet opens; throws on a failed write, so the wallet is never asked. */
  savePrepared(r: PreparedRecord): void
  clearPrepared(operationId: string): void
  withdrawOpen(): string | null
  setWithdrawOpen(agentId: string | null): void
}

export function records(kv: KV, owner: string): Records {
  const pendingKey = '4lpha.agent.pending.' + owner
  const preparedKey = '4lpha.agent.prepared.' + owner
  const withdrawKey = '4lpha.agent.withdrawOpen.' + owner
  const writeChecked = (key: string, value: unknown) => {
    const s = JSON.stringify(value)
    try {
      kv.set(key, s)
    } catch {
      // checked below
    }
    if (kv.getString(key) !== s) throw new Error(KEEP_FAILED_TEXT)
  }
  const readJson = <T>(key: string): T | null => {
    try {
      const raw = kv.getString(key)
      return raw ? (JSON.parse(raw) as T) : null
    } catch {
      return null
    }
  }
  const loadPrepared = (): PreparedRecord | null => {
    const v = readJson<PreparedRecord>(preparedKey)
    return v && OP_ID.test(v.operationId) && KINDS.includes(v.kind) && v.phase === 'prepared' ? v : null
  }
  const clearPrepared = (operationId: string) => {
    if (loadPrepared()?.operationId === operationId) kv.remove(preparedKey)
  }
  return {
    pending: {
      load() {
        const v = readJson<SavedOperation>(pendingKey)
        if (!v || !OP_ID.test(v.operationId) || !KINDS.includes(v.kind) || typeof v.signature !== 'string') return null
        return v
      },
      save(op) {
        writeChecked(pendingKey, op)
      },
      clear(operationId) {
        const v = readJson<SavedOperation>(pendingKey)
        if (v && v.operationId === operationId) kv.remove(pendingKey)
        clearPrepared(operationId)
      },
    },
    loadPrepared,
    savePrepared(r) {
      writeChecked(preparedKey, r)
    },
    clearPrepared,
    withdrawOpen() {
      const v = readJson<{ agentId?: unknown }>(withdrawKey)
      return v && typeof v.agentId === 'string' && AGENT_ID.test(v.agentId) ? v.agentId : null
    },
    setWithdrawOpen(agentId) {
      try {
        if (agentId) kv.set(withdrawKey, JSON.stringify({ agentId }))
        else kv.remove(withdrawKey)
      } catch {
        // display only
      }
    },
  }
}

/**
 * Reconciles the records with the plane (spec B.5). A settled status clears both records; a read the plane answers
 * with not_found clears a prepared-only record (it never reached the plane), never a signed one; a signed record still
 * open is resumed (`resume`, which never signs). Resolves with the text to show while one is open, or null.
 */
export async function reconcile(
  r: Records,
  readOperation: (operationId: string) => Promise<OperationView>,
  isNotFound: (e: unknown) => boolean,
  resume: (saved: SavedOperation) => void,
): Promise<string | null> {
  const signed = r.pending.load()
  if (signed) {
    let settled = false
    try {
      settled = TERMINAL.has((await readOperation(signed.operationId)).status)
    } catch {
      // a failed read is not a result, and not_found never clears a signed record
    }
    if (!settled) {
      resume(signed)
      return OPEN_TEXT
    }
    r.pending.clear(signed.operationId)
  }
  const prepared = r.loadPrepared()
  if (prepared) {
    try {
      if (TERMINAL.has((await readOperation(prepared.operationId)).status)) r.clearPrepared(prepared.operationId)
    } catch (e) {
      if (isNotFound(e)) r.clearPrepared(prepared.operationId)
    }
    if (r.loadPrepared()) return UNSENT_TEXT
  }
  return null
}

/** Pre-checks before a start: the web's deployBlock words (the phone's for an account not set up), or null. */
export function deployBlock(account: OwnerAccount, balances: WalletBalances | null): string | null {
  if (!account.registered) return 'Your wallet has no Phoenix account yet. Set it up and deposit USDC in Assets first.'
  if (account.lockedByAgentId) return AGENT_LOCK_TEXT
  if (account.manualLocked) return 'The last agent still holds the trading permission. Open it in Assets and tap Stop and withdraw.'
  if (account.positions.length || account.orders.length || account.triggers.length) {
    return 'Your main Phoenix account has open positions, orders or triggers. Close them first: the agent needs an empty main account.'
  }
  if (balances && BigInt(balances.solLamports) < BigInt(balances.minSolLamportsToStart)) {
    return (
      'Your wallet needs at least ' +
      (Number(balances.minSolLamportsToStart) / 1e9).toFixed(3) +
      ' SOL for the network fee and account rent.'
    )
  }
  return null
}

/** The web's resultText (GridAgent.tsx); a confirmed revoke says where the USDC is. */
export function agentResultText(kind: string, view: OperationView | null): string {
  if (!view) return 'Still checking Solana. This page keeps the action open: do not sign again.'
  if (view.status === 'confirmed') {
    if (kind === 'deploy') return 'Agent hired.'
    if (kind === 'swap_in') return 'Swap landed. The agent is opening the short of the same size.'
    if (kind === 'swap_out') return 'Swap back landed. The agent is closing the short; then you can withdraw.'
    if (kind === 'withdraw') return 'Withdrawn to your wallet. The trading permission is back with your wallet.'
    return REVOKED_TEXT
  }
  if (view.status === 'expired') return 'The transaction expired without landing. Nothing changed. You can start again.'
  return 'The transaction failed on Solana. Check the activity, then try again.'
}

/** Which stopped agent still needs its withdrawal: the newest, stopped, while the account is delegated and no agent is active. */
export function withdrawOpenFrom(
  agents: readonly { agentId: string; state: string }[],
  account: Pick<OwnerAccount, 'manualLocked' | 'lockedByAgentId'>,
): string | null {
  const newest = agents[0]
  return newest && newest.state === 'stopped' && account.manualLocked && !account.lockedByAgentId
    ? newest.agentId
    : null
}

/** The app's live agent cap (operator ruling 2026-12-06, the screen's AGENT_MIN and AGENT_MAX): 10 to 20 USDC. */
export const LIVE_MIN_MICRO = 10_000_000n
export const LIVE_MAX_MICRO = 20_000_000n

/** The cap enforced in code before anything is prepared (the screen also disables Hire Now outside it). */
export function liveAmountBlock(micro: string): string | null {
  const v = BigInt(micro)
  if (v < LIVE_MIN_MICRO) return 'Agents need at least 10 USDC.'
  if (v > LIVE_MAX_MICRO) return 'Agents take at most 20 USDC.'
  return null
}
