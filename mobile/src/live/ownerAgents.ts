// Phase B of docs/specs/mobile-owner-signing.md (revision 4): the owner's own wallet hires, controls, stops and
// withdraws an agent, through the same routes and the same checks as the web (web/lib/agent/GridAgent.tsx DeployPanel
// and GridAgentsPanel, web/lib/agent/client.ts). The plane builds every transaction and number; the ported checks
// (./owner/template.ts checkPrepared, ./owner/flow.ts runOwnerOperation, ./owner/client.ts signedResult) run unchanged;
// this file adds the phone's adapters: the live session and review round from ./owner.ts, the wallet through
// ./wallet.tsx (sign only), and the operation records kept on the phone (./agentRecords.ts, B.5). Every entry point
// refuses while OWNER_PHASE_B is off or the strategy is not listed in PHASE_B_STRATEGIES (./owner/switches.ts).

import { getBase58Decoder } from '@solana/kit'
import { createMMKV } from 'react-native-mmkv'

import {
  AGENT_ID,
  agentResultText,
  deployBlock,
  liveAmountBlock,
  OP_ID,
  OPEN_TEXT,
  reconcile,
  records,
  withdrawOpenFrom,
  type Records,
} from './agentRecords'
import { WEB_ORIGIN } from './demo'
import {
  ensureLiveSession,
  live,
  LiveError,
  liveRound,
  liveSessionOwner,
  microFromText,
  untilDeadline,
  verifyLiveOwner,
} from './owner'
import { phoenixLoginMessageOk, serverIntent, signedResult, WalletChangedTransaction } from './owner/client'
import { OperationOpen, resumeOperation, runOwnerOperation, type FlowStep, type SavedOperation } from './owner/flow'
import { OwnerCheckError } from './owner/message'
import { phaseBStrategy, phaseEnabled, SIGNING_OFF_TEXT } from './owner/switches'
import { atomsText, checkSwapPrepared, SWAP_ASSETS, swapPhaseOk, type SwapKind } from './owner/swap'
import { checkPrepared, fromBase64, type CheckedPrepared } from './owner/template'
import type {
  AgentView,
  ConfirmResult,
  FieldError,
  OperationView,
  OwnerAccount,
  OwnerOpKind,
  PreparedOperation,
  WalletBalances,
} from './owner/types'
import type { OwnerSigner } from './wallet'

export { AGENT_LOCK_TEXT, REVOKED_TEXT } from './agentRecords'

const ORIGIN = 'https://sol.4lpha.tech'
const CHANGED_TEXT = 'The wallet or request changed. Nothing was sent.'
const EXPIRED_TEXT = 'This review expired. Review it again. Nothing was sent.'

/** Phase B for this strategy, a wallet signer and the fixed origin, or a refusal. */
function phaseB(signer: OwnerSigner | null, strategyId: unknown): OwnerSigner {
  if (!phaseEnabled('A') || !phaseEnabled('B') || !phaseBStrategy(strategyId)) throw new Error(SIGNING_OFF_TEXT)
  if (!signer || signer.kind !== 'wallet') throw new Error('Connect your wallet again.')
  if (WEB_ORIGIN !== ORIGIN) throw new Error('This build does not sign for ' + WEB_ORIGIN + '.')
  return signer
}

const agentPlane = <T>(path: string, body?: unknown, timeoutMs?: number) =>
  live<T>('/api/agent/plane/' + path, body, timeoutMs)
const agentPath = (id: string) => {
  if (!AGENT_ID.test(id)) throw new Error('Unknown agent.')
  return 'agents/' + id
}

/** The web's errorText (GridAgent.tsx). */
export function agentErrorText(e: unknown): string {
  if (e instanceof OwnerCheckError) return 'Independent verification failed (' + e.message + '). Nothing was sent.'
  if (e instanceof WalletChangedTransaction || e instanceof OperationOpen) return e.message
  const text = e instanceof Error ? e.message : String(e)
  return text || 'Something went wrong. Nothing was sent.'
}

// ---------- operation records on the phone (spec B.5) ----------

const store = createMMKV({ id: 'owner-agent-ops' })
const recs = (owner: string): Records => records(store, owner)

let inFlight = false
const resuming = new Set<string>()

function confirmPath(kind: OwnerOpKind, agentId: string): string {
  if (kind === 'deploy') return 'deploy/confirm'
  return agentPath(agentId) + '/' + (kind === 'swap_in' || kind === 'swap_out' ? 'swap' : kind) + '/confirm'
}
async function confirmOp(op: SavedOperation): Promise<ConfirmResult> {
  if (!OP_ID.test(op.operationId)) throw new Error('Unknown operation.')
  return agentPlane<ConfirmResult>(confirmPath(op.kind, op.agentId), {
    operationId: op.operationId,
    signatures: [{ id: op.txId, signature: op.signature }],
  })
}
async function readOperation(operationId: string): Promise<OperationView> {
  if (!OP_ID.test(operationId)) throw new Error('Unknown operation.')
  const op = await agentPlane<OperationView>('operations/' + operationId, undefined, 12_000)
  if (op.operationId !== operationId) throw new Error('Operation status mismatch.')
  return op
}

/** Resumes a signed operation once per id: the signature hint again, then polling (never signs; flow.ts). */
function resumeSigned(owner: string, saved: SavedOperation): void {
  if (resuming.has(saved.operationId)) return
  resuming.add(saved.operationId)
  void resumeOperation({ store: recs(owner).pending, confirm: confirmOp, operation: readOperation }, saved)
    .catch(() => undefined)
    .finally(() => resuming.delete(saved.operationId))
}

/** The agent operation still open for this owner after reconciling (spec B.5): the text to show, or null. */
export async function openAgentOperation(owner: string): Promise<string | null> {
  if (inFlight) return OPEN_TEXT
  return reconcile(
    recs(owner),
    readOperation,
    (e) => e instanceof LiveError && (e.code === 'not_found' || e.status === 404),
    (saved) => resumeSigned(owner, saved),
  )
}

// ---------- the agents that still hold the permission (spec B.6) ----------

/** The newest agent, stopped, whose permission is still with it (Withdraw is open), as last seen on this phone. */
export function liveWithdrawOpen(owner: string | null): string | null {
  return owner ? recs(owner).withdrawOpen() : null
}

let lastTick = 0
/**
 * While the wallet's agents are shown and the live session is already this wallet's (never signs in for it): resumes
 * a signed operation, refreshes which stopped agent still needs its withdrawal, and (B2) names an agent of a Phase B
 * strategy that waits for an owner-signed swap, with a key that changes with each new offer (agent, kind, deadline).
 */
export function liveAgentsTick(
  owner: string | null,
  onChange: () => void,
  onSwap?: (agent: AgentView, kind: SwapKind, key: string) => void,
): void {
  if (!owner || !phaseEnabled('A') || !phaseEnabled('B') || liveSessionOwner() !== owner || inFlight) return
  const now = Date.now()
  if (now - lastTick < 15_000) return
  lastTick = now
  void (async () => {
    try {
      await openAgentOperation(owner)
      const [agents, account] = await Promise.all([
        agentPlane<AgentView[]>('owners/' + owner + '/agents'),
        agentPlane<OwnerAccount>('owners/' + owner + '/account'),
      ])
      if (account.owner !== owner || account.demo || !agents.every((a) => a.owner === owner)) return
      const open = withdrawOpenFrom(agents, account)
      if (open !== liveWithdrawOpen(owner)) {
        recs(owner).setWithdrawOpen(open)
        onChange()
      }
      for (const a of agents) {
        const kind = phaseBStrategy(a.strategyId) ? swapWanted(a) : null
        if (kind) onSwap?.(a, kind, a.agentId + ':' + kind + ':' + (a.swap?.swapInDeadline ?? ''))
      }
    } catch {
      // keep what the phone last saw
    }
  })()
}

// ---------- signing (spec B.4) ----------

type Ctx = { signer: OwnerSigner; owner: string; reviewId: number; current: () => boolean }

function recheck(ctx: Ctx, deadline: number): void {
  if (
    ctx.reviewId !== liveRound() ||
    !ctx.current() ||
    ctx.signer.address !== ctx.owner ||
    liveSessionOwner() !== ctx.owner
  )
    throw new Error(CHANGED_TEXT)
  if (!Number.isFinite(deadline) || Date.now() >= deadline) throw new Error(EXPIRED_TEXT)
}

/** The wallet signs without sending; the prepared record is kept first (B.5); the web's signedResult compares. */
async function signAgentOp(ctx: Ctx, p: PreparedOperation, checked: CheckedPrepared) {
  const deadline = Date.parse(p.expiresAt)
  recheck(ctx, deadline)
  const tx = p.transactions[0]
  if (p.transactions.length !== 1 || !tx) throw new Error('Unexpected transaction list.')
  recs(ctx.owner).savePrepared({
    operationId: p.operationId,
    kind: p.kind,
    agentId: p.agentId,
    phase: 'prepared',
  })
  const wire = fromBase64(tx.base64)
  const signedBytes = await untilDeadline(
    ctx.signer.signTransaction(wire.slice(), 'B', () => recheck(ctx, deadline)),
    deadline,
  )
  recheck(ctx, deadline)
  if (!signedBytes?.length) throw new Error('The wallet returned no signed transaction.')
  return signedResult(p, checked, ctx.owner, Uint8Array.from(signedBytes))
}

type RunInput = {
  ctx: Ctx
  review: Parameters<typeof checkPrepared>[1]
  prepared: PreparedOperation
  swapsEnabled: boolean
  onStep?: (s: FlowStep) => void
}

/** One owner operation through the ported flow, with the phone's adapters. */
async function runAgentOp(i: RunInput): Promise<{ view: OperationView | null; sendError: string | null }> {
  const { ctx, prepared } = i
  if (inFlight) throw new Error(OPEN_TEXT)
  const open = await openAgentOperation(ctx.owner)
  if (open) throw new Error(open)
  // the session must still be this wallet's, and not a demo account, right before anything is signed
  await verifyLiveOwner(ctx.owner)
  if (inFlight) throw new Error(OPEN_TEXT)
  inFlight = true
  try {
    return await runOwnerOperation({
      review: i.review,
      prepared,
      store: recs(ctx.owner).pending,
      check: async (p, checked) => {
        recheck(ctx, Date.parse(p.expiresAt))
        const ok = await live<{ ok?: unknown }>(
          '/api/agent/check',
          { ...serverIntent(p, checked, ctx.owner, i.swapsEnabled), wire: p.transactions[0]!.base64 },
          Math.min(30_000, Math.max(1, Date.parse(p.expiresAt) - Date.now())),
        )
        if (ok?.ok !== true) throw new Error('Independent verification did not pass. Nothing was signed.')
      },
      sign: (p, checked) => signAgentOp(ctx, p, checked),
      send: async (p, checked, signedWire) => {
        await live<{ signature: string }>('/api/agent/send', {
          ...serverIntent(p, checked, ctx.owner, i.swapsEnabled),
          reviewedMessageBase64: p.expected.messageBase64,
          signedWire,
        })
      },
      confirm: confirmOp,
      operation: readOperation,
      onStep: i.onStep,
    })
  } finally {
    inFlight = false
  }
}

// ---------- start (spec B.3) ----------

type Validation = {
  ok?: boolean
  normalized?: Record<string, unknown>
  errors?: FieldError[]
  estimate?: { fundingRuleNow?: unknown }
}

/** A reviewed start: the plane's prepared transaction for the user's own draft, with what the sheet shows. */
export type HireReview = {
  reviewId: number
  owner: string
  strategyId: string
  amountMicro: string
  swapsEnabled: boolean
  prepared: PreparedOperation
  /** From the decoded transaction: the USDC the start moves from the wallet (micro). */
  depositMicro: string
  agentKey: string
  expiresAt: number
}

/** The strategy's swap preference for the start (the web's adapters): on for Arbitrage only. */
function swapsFor(strategyId: string): boolean {
  return strategyId === 'neutral-carry'
}

/**
 * Validates the user's own draft with the plane, runs the web's pre-checks and prepares the start: nothing is signed
 * here except, when needed, the plane sign-in message (Phase A's). `typedAmount` is the amount field's own text.
 */
export async function liveHireReview(
  signerIn: OwnerSigner | null,
  reviewId: number,
  current: () => boolean,
  draft: Record<string, unknown>,
  typedAmount: string,
): Promise<HireReview> {
  const strategyId = String(draft.strategyId)
  const signer = phaseB(signerIn, strategyId)
  const owner = signer.address
  const still = () => {
    if (!current() || reviewId !== liveRound() || signer.address !== owner) throw new Error(CHANGED_TEXT)
  }
  await ensureLiveSession(signer, current)
  still()
  const open = await openAgentOperation(owner)
  if (open) throw new Error(open)
  const [account, balances] = await Promise.all([
    agentPlane<OwnerAccount>('owners/' + owner + '/account'),
    agentPlane<WalletBalances>('wallets/' + owner + '/balances').catch(() => null),
  ])
  still()
  if (account.owner !== owner || account.demo || (balances && balances.owner !== owner)) throw new Error(CHANGED_TEXT)
  const block = deployBlock(account, balances)
  if (block) throw new Error(block)
  // B2: Arbitrage and Smart Switch first need the owner's Phoenix session (a message, it moves nothing)
  if (needsPhoenix(strategyId)) await ensurePhoenixSession(signer, still)
  const micro = microFromText(typedAmount)
  if (!micro) throw new Error('Enter the amount in USDC.')
  const capBlock = liveAmountBlock(micro)
  if (capBlock) throw new Error(capBlock)
  const v = await agentPlane<Validation>('drafts/validate', draft)
  still()
  const n = v.normalized
  if (!v.ok || !n) {
    const e = v.errors?.find((x) => x.message)
    throw new Error(
      e
        ? e.message +
            (e.nearestValid && e.field === 'amountMicro'
              ? ' Nearest valid: ' + (Number(e.nearestValid) / 1e6).toFixed(2) + ' USDC.'
              : '')
        : 'The plane did not accept this setting.',
    )
  }
  if (n.strategyId !== strategyId || n.market !== draft.market || n.amountMicro !== micro)
    throw new Error('The plane changed this setting. Review it again.')
  // the web's carryBlock: the plane refuses an Arbitrage start while the funding entry rule does not hold
  if (strategyId === 'neutral-carry' && v.estimate?.fundingRuleNow !== 'enter')
    throw new Error('Funding is below the entry rule. Hiring opens when it rises.')
  const prepared = await agentPlane<PreparedOperation>('deploy/prepare', n)
  still()
  if (
    prepared.kind !== 'deploy' ||
    !AGENT_ID.test(prepared.agentId) ||
    !OP_ID.test(prepared.operationId) ||
    prepared.transactions.length !== 1
  )
    throw new Error('Unexpected start transaction.')
  const swapsEnabled = swapsFor(strategyId)
  // the browser's check, once now for the review's numbers (the flow runs it again before the wallet)
  const checked = checkPrepared(prepared, { kind: 'deploy', owner, amountMicro: micro, swapsEnabled })
  const expiresAt = Date.parse(prepared.expiresAt)
  if (!Number.isFinite(expiresAt)) throw new Error('Unexpected start transaction.')
  return {
    reviewId,
    owner,
    strategyId,
    amountMicro: micro,
    swapsEnabled,
    prepared,
    depositMicro: checked.depositMicro.toString(),
    agentKey: prepared.agentKey,
    expiresAt,
  }
}

/** Signs and sends a reviewed start. Resolves with the web's result text and whether the agent was hired. */
export async function liveHire(
  signerIn: OwnerSigner | null,
  r: HireReview,
  current: () => boolean,
  onStep?: (s: FlowStep) => void,
): Promise<{ ok: boolean; text: string; agentId: string }> {
  const signer = phaseB(signerIn, r.strategyId)
  if (signer.address !== r.owner) throw new Error(CHANGED_TEXT)
  if (Date.now() >= r.expiresAt) throw new Error(EXPIRED_TEXT)
  const ctx: Ctx = { signer, owner: r.owner, reviewId: r.reviewId, current }
  const res = await runAgentOp({
    ctx,
    review: { kind: 'deploy', owner: r.owner, amountMicro: r.amountMicro, swapsEnabled: r.swapsEnabled },
    prepared: r.prepared,
    swapsEnabled: r.swapsEnabled,
    onStep,
  })
  const ok = res.view?.status === 'confirmed'
  return {
    ok,
    text: (res.sendError && !ok ? res.sendError + ' ' : '') + agentResultText('deploy', res.view),
    agentId: r.prepared.agentId,
  }
}

// ---------- controls, stop, withdraw (spec B.6) ----------

/** The owner's agent as the plane reads it now (live session). */
export async function liveAgentRead(owner: string, agentId: string): Promise<AgentView> {
  const a = await agentPlane<AgentView>(agentPath(agentId))
  if (a.agentId !== agentId || a.owner !== owner) throw new Error(CHANGED_TEXT)
  return a
}

/** The live session for a Phase B strategy (signs in when needed, Phase A's message); nothing else. */
export async function liveEnsure(
  signerIn: OwnerSigner | null,
  current: () => boolean,
  strategyId: string,
): Promise<void> {
  const signer = phaseB(signerIn, strategyId)
  await ensureLiveSession(signer, current)
  if (!current()) throw new Error(CHANGED_TEXT)
}

/** Pause, resume or stop (the plane's owner controls; no signature, the live session first). */
export async function liveControl(
  signerIn: OwnerSigner | null,
  current: () => boolean,
  agentId: string,
  strategyId: string,
  action: 'pause' | 'resume' | 'stop',
): Promise<{ state: string }> {
  const signer = phaseB(signerIn, strategyId)
  await ensureLiveSession(signer, current)
  if (!current()) throw new Error(CHANGED_TEXT)
  const a = await liveAgentRead(signer.address, agentId)
  if (a.strategyId !== strategyId) throw new Error(CHANGED_TEXT)
  const r = await agentPlane<{ agentId: string; state: string }>(agentPath(agentId) + '/' + action, {})
  return { state: r.state }
}

/** Remembers that this stopped agent still needs its withdrawal (shown until the plane says otherwise). */
export function liveMarkStopped(owner: string, agentId: string): void {
  recs(owner).setWithdrawOpen(agentId)
}

/** The agent does not wait for this swap yet (its worker has not reached that phase): the screen tries again. */
export class SwapNotReady extends Error {}

/** The plane refused the withdrawal because the account still holds something: Revoke is offered instead. */
export class RevokeOffer extends Error {}

/**
 * Withdraws (or, after a RevokeOffer, revokes) the owner's newest agent once it reads stopped and still holds the
 * permission. The prepared operation must be that kind for that agent; checkPrepared checks the rest.
 */
export async function liveWithdraw(
  signerIn: OwnerSigner | null,
  reviewId: number,
  current: () => boolean,
  agentId: string,
  strategyId: string,
  mode: 'withdraw' | 'revoke',
  onStep?: (s: FlowStep) => void,
  onAmount?: (withdrawMicro: bigint) => void,
): Promise<{ ok: boolean; text: string }> {
  const signer = phaseB(signerIn, strategyId)
  const owner = signer.address
  await ensureLiveSession(signer, current)
  if (!current() || reviewId !== liveRound()) throw new Error(CHANGED_TEXT)
  const [agents, account] = await Promise.all([
    agentPlane<AgentView[]>('owners/' + owner + '/agents'),
    agentPlane<OwnerAccount>('owners/' + owner + '/account'),
  ])
  if (account.owner !== owner || account.demo || !agents.every((a) => a.owner === owner)) throw new Error(CHANGED_TEXT)
  const agent = agents[0]
  if (!agent || agent.agentId !== agentId) throw new Error('Only your newest agent can be withdrawn here.')
  if (agent.strategyId !== strategyId) throw new Error(CHANGED_TEXT)
  // B2: an Arbitrage agent held with a spot remainder its swap back could not take never reads stopped; a revoke
  // (the permission back to the owner, nothing moves) ends it, as the web offers
  const stuck = mode === 'revoke' && agent.state === 'stopping' && agent.heldReason === 'spot_residual'
  if (agent.state !== 'stopped' && !stuck) throw new Error('The agent is still stopping. Wait until it reads Stopped.')
  if (!account.manualLocked || (account.lockedByAgentId && !(stuck && account.lockedByAgentId === agentId))) {
    recs(owner).setWithdrawOpen(null)
    throw new Error('This agent no longer holds the trading permission. Nothing to sign.')
  }
  let prepared: PreparedOperation
  try {
    prepared = await agentPlane<PreparedOperation>(agentPath(agentId) + '/' + mode + '/prepare', {})
  } catch (e) {
    if (mode === 'withdraw' && e instanceof LiveError && e.code === 'main_account_not_empty')
      throw new RevokeOffer(e.message)
    throw e
  }
  if (prepared.kind !== mode || prepared.agentId !== agentId || !OP_ID.test(prepared.operationId))
    throw new Error('Unexpected withdrawal transaction.')
  if (!current() || reviewId !== liveRound()) throw new Error(CHANGED_TEXT)
  // the plane's amount, which the check before signing requires the transaction to match (template.ts)
  if (mode === 'withdraw' && onAmount && /^[0-9]{1,20}$/.test(prepared.expected.withdrawMicro ?? '')) onAmount(BigInt(prepared.expected.withdrawMicro!))
  const ctx: Ctx = { signer, owner, reviewId, current }
  const res = await runAgentOp({
    ctx,
    review: { kind: mode, owner, agentKey: agent.agentKey },
    prepared,
    swapsEnabled: false,
    onStep,
  })
  const ok = res.view?.status === 'confirmed'
  if (ok) recs(owner).setWithdrawOpen(null)
  return { ok, text: (res.sendError && !ok ? res.sendError + ' ' : '') + agentResultText(mode, res.view) }
}

// ---------- B2: the Phoenix session and the owner-signed swaps (spec B.9) ----------

/** Arbitrage and Smart Switch need the owner's Phoenix session (Phoenix builds the swaps for it). */
const needsPhoenix = (strategyId: string) => strategyId === 'neutral-carry' || strategyId === 'regime'

/**
 * The owner's Phoenix sign-in (the web's phoenixSignIn): Phoenix's four-line login message is checked before the wallet
 * sees it, signed as a message (it moves nothing), and handed to the plane. Nothing is signed when the session is active.
 */
async function ensurePhoenixSession(signer: OwnerSigner, still: () => void, sign = true): Promise<void> {
  let status: string
  try {
    status = (await agentPlane<{ status: string }>('phoenix-session')).status
  } catch (e) {
    if (e instanceof LiveError && (e.status === 501 || e.status === 503))
      throw new Error('Phoenix sign-in is unavailable on this server right now. Try again later.')
    throw e
  }
  still()
  if (status === 'active') return
  // an automatic offer never opens the wallet: the owner signs in after a tap (spec revision 5, B5.2)
  if (!sign) throw new Error('Your Phoenix sign-in has ended.')
  const { message } = await agentPlane<{ message: string; expiresAt: string }>('phoenix-session/nonce', {})
  still()
  if (!phoenixLoginMessageOk(message, signer.address, Date.now()))
    throw new Error('The Phoenix sign-in message did not match this wallet. Nothing was signed.')
  const signature = await signer.signMessage(new TextEncoder().encode(message), 'B', still)
  still()
  await agentPlane<unknown>('phoenix-session/verify', { signature: getBase58Decoder().decode(signature) })
}

/** A reviewed swap: the plane's prepared transaction, checked, with the amounts the sheet shows. */
export type SwapReview = {
  reviewId: number
  owner: string
  agent: AgentView
  kind: SwapKind
  prepared: PreparedOperation
  /** What the owner gives and receives at least, in whole tokens (display only, from the checked transaction). */
  give: string
  getAtLeast: string
  expiresAt: number
}

/** The refusals that can pass on a later try while the agent gets ready (the web's retriable). */
export function swapRetriable(e: unknown): boolean {
  return (
    e instanceof LiveError &&
    (e.status === 409 ||
      e.status === 429 ||
      (e.status ?? 0) >= 500 ||
      ['worker_not_ready', 'venue_unavailable', 'operation_pending', 'swap_cooldown', 'market_not_ready'].includes(
        e.code ?? '',
      ))
  )
}

/**
 * Prepares the swap the agent waits for (swap in after an Arbitrage start, swap back during Stop, Smart Switch's
 * Arbitrage leg). The agent is read fresh and must be in that swap's phase; the prepared kind must be the one asked.
 */
export async function liveSwapReview(
  signerIn: OwnerSigner | null,
  reviewId: number,
  current: () => boolean,
  agentId: string,
  strategyId: string,
  kind: SwapKind,
  signIn = true,
): Promise<SwapReview> {
  const signer = phaseB(signerIn, strategyId)
  const owner = signer.address
  const still = () => {
    if (!current() || reviewId !== liveRound() || signer.address !== owner) throw new Error(CHANGED_TEXT)
  }
  await ensureLiveSession(signer, current)
  still()
  // Phoenix builds the swap with the owner's Phoenix session, which the plane ends in an hourly sweep (Fable 2026-12-14)
  if (needsPhoenix(strategyId)) await ensurePhoenixSession(signer, still, signIn)
  still()
  const open = await openAgentOperation(owner)
  if (open) throw new Error(open)
  const agent = await liveAgentRead(owner, agentId)
  if (agent.strategyId !== strategyId) throw new Error(CHANGED_TEXT)
  if (!swapPhaseOk(agent, kind))
    throw new SwapNotReady(
      kind === 'swap_in'
        ? 'The agent is not waiting for the swap yet.'
        : 'The agent is not waiting for the swap back yet.',
    )
  const prepared = await agentPlane<PreparedOperation>(agentPath(agentId) + '/swap/prepare', {})
  still()
  if (prepared.kind !== kind || prepared.agentId !== agentId || !OP_ID.test(prepared.operationId))
    throw new Error('The agent moved on. Check its status, then try again. Nothing was signed.')
  const checked = checkSwapPrepared(prepared, { kind, owner, agent })
  const asset = SWAP_ASSETS[checked.swap.market]
  const usdc = 6
  const give =
    atomsText(checked.swap.amountInAtoms, kind === 'swap_in' ? usdc : asset.decimals) +
    ' ' +
    (kind === 'swap_in' ? 'USDC' : asset.symbol)
  const getAtLeast =
    atomsText(checked.swap.minOutAtoms, kind === 'swap_in' ? asset.decimals : usdc) +
    ' ' +
    (kind === 'swap_in' ? asset.symbol : 'USDC')
  const expiresAt = Date.parse(prepared.expiresAt)
  if (!Number.isFinite(expiresAt)) throw new Error('Unexpected swap transaction.')
  return { reviewId, owner, agent, kind, prepared, give, getAtLeast, expiresAt }
}

/** Signs and sends a reviewed swap (the owner's tap on Sign the swap). */
export async function liveSwap(
  signerIn: OwnerSigner | null,
  r: SwapReview,
  current: () => boolean,
): Promise<{ ok: boolean; text: string }> {
  const signer = phaseB(signerIn, r.agent.strategyId)
  if (signer.address !== r.owner) throw new Error(CHANGED_TEXT)
  if (Date.now() >= r.expiresAt) throw new Error(EXPIRED_TEXT)
  const ctx: Ctx = { signer, owner: r.owner, reviewId: r.reviewId, current }
  const res = await runAgentOp({
    ctx,
    review: { kind: r.kind, owner: r.owner, agent: r.agent },
    prepared: r.prepared,
    swapsEnabled: false,
  })
  const ok = res.view?.status === 'confirmed'
  return { ok, text: (res.sendError && !ok ? res.sendError + ' ' : '') + agentResultText(r.kind, res.view) }
}

/** The swap a live agent waits for now, or null (Smart Switch offers and the stop sheet read it). */
export function swapWanted(a: Pick<AgentView, 'strategyId' | 'state' | 'swap'> | null | undefined): SwapKind | null {
  if (!a || !a.swap) return null
  if (swapPhaseOk(a as AgentView, 'swap_in')) return 'swap_in'
  if (swapPhaseOk(a as AgentView, 'swap_out')) return 'swap_out'
  return null
}
