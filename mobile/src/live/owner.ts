// Phase A of docs/specs/mobile-owner-signing.md: the owner's own wallet signs in to the plane, opens a Phoenix
// account, deposits, withdraws, and places, closes and cancels manual orders, through the same routes and the same
// checks as the web (web/lib/manual/client.ts signChecked, walletLogin, requestSetup; web/components/manual/
// ManualTrading.tsx submitWalletOperation). The plane builds every transaction and number; this file checks what it
// is given, has the wallet sign without sending (./wallet.tsx), compares what comes back and hands it to the web's
// send route. Every entry point refuses while OWNER_PHASE_A is off (./owner/switches.ts).

import { getBase58Decoder, getTransactionDecoder, getTransactionEncoder } from '@solana/kit'
import { NativeModules } from 'react-native'
import { createMMKV } from 'react-native-mmkv'
import { randomUUID } from 'react-native-quick-crypto'

import { API_BASE } from './api'
import { WEB_ORIGIN, writeHeaders } from './demo'
import { equalBytes, signInText, walletChangeReasons } from './owner/client'
import { phaseEnabled, SIGNING_OFF_TEXT } from './owner/switches'
import { onWalletAddress, type OwnerSigner } from './wallet'

const HOST = 'sol.4lpha.tech'
const ORIGIN = 'https://' + HOST

export class LiveError extends Error {
  constructor(
    message: string,
    readonly code?: string,
    readonly status?: number,
  ) {
    super(message)
  }
}

function phaseA(signer: OwnerSigner | null): OwnerSigner {
  if (!phaseEnabled('A')) throw new Error(SIGNING_OFF_TEXT)
  if (!signer || signer.kind !== 'wallet') throw new Error('Connect your wallet again.')
  if (WEB_ORIGIN !== ORIGIN) throw new Error('This build does not sign for ' + WEB_ORIGIN + '.')
  return signer
}

type Envelope<T> = { data?: T | null; error?: { code?: string; message?: string } | string }

/** One request to the web app at the fixed origin, with the web's envelope; throws LiveError with the server's words. */
export async function live<T>(path: string, body?: unknown, timeoutMs = 30_000): Promise<T> {
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), Math.max(1, timeoutMs))
  let res: Response
  try {
    res = await fetch(API_BASE + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? { accept: 'application/json' } : writeHeaders(),
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ctl.signal,
    })
  } catch {
    throw new LiveError('The 4lpha server is not reachable.')
  } finally {
    clearTimeout(timer)
  }
  let j: Envelope<T> | null = null
  try {
    j = (await res.json()) as Envelope<T>
  } catch {
    j = null
  }
  const err = j && typeof j.error === 'object' ? j.error : null
  if (!res.ok || !j || err || j.data === undefined) throw new LiveError(err?.message || 'Trading server unavailable.', err?.code, res.status)
  return j.data as T
}
const plane = <T>(path: string, body?: unknown, timeoutMs?: number) => live<T>('/api/plane/' + path, body, timeoutMs)

const b64 = (bytes: Uint8Array) => {
  let s = ''
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]!)
  return btoa(s)
}
const unb64 = (s: string) => {
  const bin = atob(s)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

// ---------- review rounds (spec section 5) ----------
// Each review screen takes a round; closing it, editing the draft or opening another review moves the round on, and a
// wallet result for an older round is dropped.
let round = 0
export function newReview(): number {
  round += 1
  return round
}
export function endReview(): void {
  round += 1
}
/** The current review round (Phase B checks a wallet result against it, as Phase A does). */
export function liveRound(): number {
  return round
}

// ---------- the live session (spec section 4) ----------
let verifiedOwner: string | null = null

/** Forgets the verified session (wallet change, sign-out, Demo Mode on): the next live action signs in again. */
export function liveSessionReset(): void {
  verifiedOwner = null
  round += 1
}
export function liveSessionOwner(): string | null {
  return verifiedOwner
}

/** Sign-out: forgets the session and clears the app's cookie jar (Android Networking.clearCookies: every cookie). */
export function liveSignOut(): void {
  liveSessionReset()
  const net = (NativeModules as { Networking?: { clearCookies?: (cb: (cleared: boolean) => void) => void } }).Networking
  try {
    net?.clearCookies?.(() => {})
  } catch {
    // nothing to clear
  }
}

// a wallet change (or the address restored at start) forgets the verified session and the review round
onWalletAddress(() => liveSessionReset())

async function demoStatus(): Promise<'closed' | 'open' | 'unknown'> {
  try {
    const res = await fetch(API_BASE + '/api/demo/session', { headers: { accept: 'application/json' } })
    if (res.ok) return 'open'
    // Closed only as the route says it: 404 with code demo_ended (web/app/api/demo/session/route.ts).
    const j = (await res.json().catch(() => null)) as Envelope<unknown> | null
    return res.status === 404 && j && typeof j.error === 'object' && j.error?.code === 'demo_ended' ? 'closed' : 'unknown'
  } catch {
    return 'unknown'
  }
}

/**
 * Demo Mode must be closed before anything live: the web proxy answers from the demo cookie while it exists, and
 * refuses with demo_ended when that cookie's session has ended (web/lib/demo/plane.ts DEMO_ENDED). So, as section 4
 * says, the app always ends it first (DELETE clears the cookies, 2xx required), then requires the read to say closed.
 */
async function requireDemoClosed(): Promise<void> {
  const res = await fetch(API_BASE + '/api/demo/session', { method: 'DELETE', headers: writeHeaders() }).catch(() => null)
  if (!res || !res.ok) throw new Error('Leave Demo Mode first.')
  if ((await demoStatus()) !== 'closed') throw new Error('Leave Demo Mode first.')
}

/** The plane's session must belong to the connected wallet and not be a demo account; resolves with that account. */
export async function verifyLiveOwner(owner: string): Promise<{ owner: string; manualLocked: boolean }> {
  const a = await plane<{ owner?: unknown; demo?: unknown; manualLocked?: unknown }>('owners/' + encodeURIComponent(owner) + '/account')
  if (a.owner !== owner || a.demo) {
    verifiedOwner = null
    throw new Error('The wallet or request changed. Nothing was sent.')
  }
  verifiedOwner = owner
  return { owner, manualLocked: a.manualLocked === true }
}

/** Plane sign-in (the web's walletLogin): the message is checked before the wallet signs it. */
export async function liveSignIn(signerIn: OwnerSigner | null, current: () => boolean): Promise<void> {
  const signer = phaseA(signerIn)
  const owner = signer.address
  await requireDemoClosed()
  const { message } = await plane<{ message: string }>('auth/nonce', { wallet: owner })
  if (!current() || typeof message !== 'string' || !signInText(message, owner, HOST)) throw new Error('Wallet sign-in message did not match this site.')
  const live = () => {
    if (!current() || signer.address !== owner) throw new Error('Wallet or request changed.')
  }
  const signature = await signer.signMessage(new TextEncoder().encode(message), 'A', live)
  live()
  await plane<unknown>('auth/verify', { wallet: owner, message, signature: getBase58Decoder().decode(signature) })
  await verifyLiveOwner(owner)
}

/** Signed in and verified for this wallet, or signs in now. */
export async function ensureLiveSession(signer: OwnerSigner | null, current: () => boolean): Promise<void> {
  const s = phaseA(signer)
  if (verifiedOwner === s.address) {
    try {
      await verifyLiveOwner(s.address)
      return
    } catch {
      // expired or another owner: sign in again
    }
  }
  await liveSignIn(s, current)
}

// ---------- saved operation identity (spec section 6) ----------
type SavedKind = 'order' | 'deposit' | 'withdraw'
type Saved = { operationId: string; kind: SavedKind; phase: 'prepared' | 'signed' | 'submitted'; amountMicro?: string; blocked?: boolean }
const store = createMMKV({ id: 'owner-ops' })
const opKey = (owner: string) => '4lpha.manual.op.' + owner
const OP_ID = /^manual_[0-9a-f-]{36}$/

export function savedOperation(owner: string): Saved | null {
  try {
    const raw = store.getString(opKey(owner))
    if (!raw) return null
    const v = JSON.parse(raw) as Saved
    return OP_ID.test(v.operationId) && ['order', 'deposit', 'withdraw'].includes(v.kind) && ['prepared', 'signed', 'submitted'].includes(v.phase) ? v : null
  } catch {
    return null
  }
}
/** Writes and reads back; a failed write stops the operation before anything is sent (fail closed). */
function saveOperation(owner: string, v: Saved): void {
  const s = JSON.stringify(v)
  try {
    store.set(opKey(owner), s)
  } catch {
    // checked below
  }
  if (store.getString(opKey(owner)) !== s) throw new Error('Could not keep this operation on the phone. Nothing was sent.')
}
function clearOperation(owner: string, operationId: string): void {
  if (savedOperation(owner)?.operationId === operationId) store.remove(opKey(owner))
}

let inFlight = false

export type Operation = {
  operationId: string
  kind?: string
  status: string
  deposit?: { amountMicro: string; expiresAt: string }
  observed?: { depositNeedsReview?: boolean; orderNeedsReview?: boolean } | null
  transactions?: { signature: string | null; landed: boolean; error?: string }[]
}
const TERMINAL = new Set(['confirmed', 'failed', 'expired'])

/**
 * The operation still open for this owner (the plane's manual/pending, or the one saved here), after reconciling: a
 * saved operation that never reached the plane (not_found while nothing is in flight) is cleared; a signed or
 * submitted one is never cleared here.
 */
export async function openLiveOperation(owner: string): Promise<string | null> {
  let pending = await plane<string | null>('manual/pending')
  const saved = savedOperation(owner)
  // The plane settles an open operation when its status is read (the web polls the pending one the same way), so both
  // the plane's pending operation and the saved one are read here; only a status the plane reports as settled unlocks.
  let pendingSettled = false
  for (const id of new Set([pending, saved?.operationId].filter((x): x is string => !!x))) {
    if (inFlight) break
    try {
      const op = await plane<Operation>('operations/' + id)
      if (op.operationId !== id || !TERMINAL.has(op.status)) continue
      // any phase: cleared once the plane reports it settled (signed or submitted ones only then)
      if (saved && saved.operationId === id) clearOperation(owner, id)
      if (id === pending) pendingSettled = true
    } catch (e) {
      // never reached the plane: only an operation that was not signed may be forgotten
      if (saved && saved.operationId === id && saved.phase === 'prepared' && e instanceof LiveError && e.code === 'not_found') clearOperation(owner, id)
    }
  }
  if (pendingSettled) pending = await plane<string | null>('manual/pending')
  const left = savedOperation(owner)
  return pending ?? left?.operationId ?? null
}

/** The web's words (for orders, deposits and withdrawals alike) while a signing request that was never sent is still open. */
const UNSENT_TEXT = 'Nothing was sent. You can sign again once this signing request has expired on Solana, usually within 2 to 3 minutes.'

/** Polls until the plane settles the operation (at most every 2 s, 4 minutes); clears the saved identity then. */
export async function pollLiveOperation(owner: string, operationId: string): Promise<Operation | null> {
  const start = Date.now()
  let last: Operation | null = null
  for (;;) {
    try {
      const op = await plane<Operation>('operations/' + operationId, undefined, 12_000)
      if (op.operationId !== operationId) throw new Error('Operation status mismatch.')
      last = op
      if (TERMINAL.has(op.status)) {
        clearOperation(owner, operationId)
        return op
      }
    } catch {
      // a failed read is not a result: keep polling
    }
    if (Date.now() - start > 4 * 60_000) return last
    await new Promise((r) => setTimeout(r, 2000))
  }
}

/** The web's words for a settled operation. */
export function liveResultText(op: Operation | null): string {
  if (op?.observed?.depositNeedsReview) return 'Deposit needs review. Check your wallet and Phoenix balances.'
  if (op?.observed?.orderNeedsReview && op.kind === 'manual_withdraw') return 'Withdrawal needs reconciliation. Check your wallet and Phoenix balances.'
  if (!op || !TERMINAL.has(op.status)) return 'Still checking on Solana. The result appears here when the network settles it.'
  if (op.status === 'confirmed') return 'Confirmed on Solana.'
  if (op.status === 'expired') return 'Nothing landed before the transaction expired. Review the order again to retry.'
  return ['Transaction ' + op.status + '.', op.transactions?.[0]?.error || ''].filter(Boolean).join(' ')
}

// ---------- signing (the web's signChecked, with the phone's re-checks) ----------
type Prepared = { operationId: string; expiresAt: string; slot?: string; transactions: { id: string; base64: string }[]; walletAssertions?: boolean }
type Ctx = { signer: OwnerSigner; owner: string; reviewId: number; current: () => boolean }

function recheck(ctx: Ctx, deadline: number) {
  if (ctx.reviewId !== round || !ctx.current() || ctx.signer.address !== ctx.owner || verifiedOwner !== ctx.owner) throw new Error('The wallet or request changed. Nothing was sent.')
  if (!Number.isFinite(deadline) || Date.now() >= deadline) throw new Error('The signing request expired. Nothing was sent.')
}

export async function untilDeadline<T>(job: Promise<T>, deadline: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const expiry = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('The signing request expired before the wallet returned a signature.')), Math.max(0, deadline - Date.now()))
  })
  try {
    return await Promise.race([job, expiry])
  } finally {
    clearTimeout(timer)
  }
}

async function signChecked(ctx: Ctx, p: Prepared, intent: Record<string, unknown>, walletAssertions: boolean, onBlockedDeposit?: () => void): Promise<{ wire: string; signature: string }> {
  const tx = p.transactions?.[0]
  if (p.transactions?.length !== 1 || !tx || tx.id !== 'manual-1') throw new Error('Unexpected order transaction.')
  const deadline = Date.parse(p.expiresAt)
  recheck(ctx, deadline)
  const verified = await live<boolean>('/api/manual/check', { owner: ctx.owner, ...intent, wire: tx.base64 }, Math.min(30_000, Math.max(1, deadline - Date.now())))
  if (verified !== true) throw new Error('Independent verification did not pass. Nothing was signed.')
  recheck(ctx, deadline)
  const bytes = unb64(tx.base64)
  const original = getTransactionDecoder().decode(bytes)
  // the re-check also runs inside the wallet session, right before the wallet is asked
  const signedBytes = await untilDeadline(ctx.signer.signTransaction(bytes.slice(), 'A', () => recheck(ctx, deadline)), deadline)
  recheck(ctx, deadline)
  if (!signedBytes?.length) throw new Error('The wallet returned no signed transaction.')
  let decoded
  try {
    decoded = getTransactionDecoder().decode(signedBytes)
  } catch {
    throw new Error('The wallet returned no signed transaction.')
  }
  if (!equalBytes(original.messageBytes, decoded.messageBytes)) {
    if (__DEV__) console.log(`[owner] wallet changed the message: ${walletChangeReasons(original.messageBytes, decoded.messageBytes).join(', ') || 'bytes only'}; ${decoded.messageBytes.length}/${original.messageBytes.length} bytes; wallet assertions ${walletAssertions ? 'allowed' : 'not allowed'}`)
    // A wallet change continues only after a second independent check of its unsigned copy (deposits and orders,
    // and withdrawals whose fee was shown), as on the web.
    try {
      if (!walletAssertions || Object.keys(decoded.signatures).length !== 1 || !decoded.signatures[ctx.owner as keyof typeof decoded.signatures] ||
        !equalBytes(getTransactionEncoder().encode(decoded), signedBytes)) throw new Error()
      const unsigned = getTransactionEncoder().encode({ ...decoded, signatures: { [ctx.owner]: null } as typeof decoded.signatures })
      const ok = await live<boolean>('/api/manual/check', { ...intent, owner: ctx.owner, reviewedWire: tx.base64, wire: b64(Uint8Array.from(unsigned)) },
        Math.min(20_000, Math.max(1, deadline - Date.now())))
      if (ok !== true) throw new Error()
    } catch {
      if (intent.kind === 'withdraw') throw new Error('The wallet changed the withdrawal outside the reviewed checks. Nothing was sent.')
      const reasons = walletChangeReasons(original.messageBytes, decoded.messageBytes)
      if (intent.kind === 'deposit') {
        onBlockedDeposit?.()
        throw new Error('Deposit blocked. Wallet changed ' + (reasons.join(', ') || 'the reviewed message') + '. Nothing was sent.')
      }
      throw new Error('Solflare changed this order' + (reasons.length ? ' (' + reasons.join(', ') + ')' : '') + ', so it was refused. Nothing was sent.')
    }
    recheck(ctx, deadline)
  }
  const keys = Object.keys(decoded.signatures)
  const sig = decoded.signatures[ctx.owner as keyof typeof decoded.signatures]
  if (keys.length !== 1 || keys[0] !== ctx.owner || !sig) throw new Error('Wallet signature unavailable.')
  return { wire: b64(signedBytes), signature: getBase58Decoder().decode(sig) }
}

/** prepare, sign and submit one manual operation, with its identity saved before prepare (ManualTrading's flow). */
async function submitOperation<P extends Prepared>(
  ctx: Ctx,
  kind: SavedKind,
  prepare: (requestId: string) => Promise<P>,
  approve: (p: P) => Promise<{ wire: string }>,
  amountMicro?: string,
): Promise<Operation | null> {
  if (inFlight) throw new Error('An earlier action is still being checked on Solana. Wait for it before signing again.')
  const open = await openLiveOperation(ctx.owner)
  if (open) {
    // a request this phone prepared but never signed only waits for its expiry; anything else may still land
    const saved = savedOperation(ctx.owner)
    throw new Error(saved && saved.operationId === open && saved.phase === 'prepared' ? UNSENT_TEXT : 'An earlier action is still being checked on Solana. Wait for it before signing again.')
  }
  // the session must still be this wallet's, and not a demo account, right before anything is prepared
  await verifyLiveOwner(ctx.owner)
  if (inFlight) throw new Error('An earlier action is still being checked on Solana. Wait for it before signing again.')
  const requestId = randomUUID()
  const operationId = 'manual_' + requestId
  saveOperation(ctx.owner, { operationId, kind, phase: 'prepared', amountMicro })
  inFlight = true
  try {
    let p: P
    try {
      p = await prepare(requestId)
    } catch (e) {
      if (e instanceof LiveError && e.code === 'validation_failed') clearOperation(ctx.owner, operationId)
      throw e
    }
    if (p.operationId !== operationId) throw new Error('Order request changed.')
    const signed = await approve(p)
    saveOperation(ctx.owner, { operationId, kind, phase: 'signed', amountMicro })
    saveOperation(ctx.owner, { operationId, kind, phase: 'submitted', amountMicro })
    try {
      await plane<unknown>('manual/submit', { operationId, wire: signed.wire }, 30_000)
    } catch {
      // the signed bytes may have reached the network: the operation stays saved and locked until the plane
      // settles it (openLiveOperation reconciles it); it is never signed or sent again from here
      throw new Error('The signed transaction was handed over but no answer came back. Nothing is signed again; the result appears once Solana settles it.')
    }
  } finally {
    inFlight = false
  }
  return pollLiveOperation(ctx.owner, operationId)
}

// ---------- orders, closes, cancels ----------
export type Draft = {
  symbol: string
  action: 'order' | 'close' | 'cancel'
  side: 'buy' | 'sell'
  type: 'market' | 'limit'
  margin: string
  leverage: number
  limitPrice: string | null
  stopLoss: string | null
  takeProfit: string | null
  slippageBps: number
  id: string | null
  postOnly: boolean
}
export type Quote = {
  enabled: boolean
  expires: number
  proof: string
  ticket: unknown
  trigger: unknown
  walletAssertions?: boolean
  fillPrice: string | null
  notionalMicro: string | null
  feeMicro: string
  marginMicro: string
  liquidationPrice: string | null
}

/** The plane's quote for a draft (the review shows these numbers, ruling 11). */
export async function liveQuote(draft: Draft): Promise<Quote> {
  return plane<Quote>('manual/orders/validate', draft)
}

export function preparePath(d: Draft): string {
  if (d.action === 'order') return 'manual/orders/prepare'
  if (d.action === 'close') return 'manual/positions/' + encodeURIComponent(d.symbol) + '/close/prepare'
  return 'manual/orders/' + encodeURIComponent(String(d.id)) + '/cancel/prepare'
}

/** Signs and submits a reviewed order, close or cancel. `account` is the plane's owner account read for this review. */
export async function liveOrder(
  signerIn: OwnerSigner | null,
  reviewId: number,
  current: () => boolean,
  draft: Draft,
  quote: Quote,
  account: { manualLocked?: boolean },
  walletCheckShown = false,
): Promise<Operation | null> {
  const signer = phaseA(signerIn)
  const ctx: Ctx = { signer, owner: signer.address, reviewId, current }
  if (!quote.enabled || account.manualLocked) throw new Error('Trading is locked while an agent is active.')
  // Revision 3.2 (as the web's OrderReview): the wallet-check fee row was on screen for this review only when the
  // screen says so; only then may the plane allow a wallet's checks, and only then is a changed order second-checked.
  const feeShown = walletCheckShown && quote.walletAssertions === true
  return submitOperation(
    ctx,
    'order',
    (requestId) =>
      plane<Prepared>(preparePath(draft), {
        draft,
        ticket: quote.ticket,
        trigger: quote.trigger,
        expires: quote.expires,
        proof: quote.proof,
        feeShown,
        requestId,
      }),
    (p) => signChecked(ctx, p, { ticket: quote.ticket, trigger: quote.trigger, slot: p.slot }, feeShown && p.walletAssertions === true),
  )
}

// ---------- deposit, withdrawal, account setup ----------
export type FundingStatus = {
  walletAssertions?: boolean
  owner: string
  activated: boolean
  walletUsdcMicro: string
  solCost?: { insufficient: boolean; suggestedTopUpSol: string } | null
  manualLocked: boolean
  canSponsor: boolean
  enabled: boolean
}
export type WithdrawalStatus = {
  owner: string
  registered: boolean
  enabled: boolean
  manualLocked: boolean
  availableMicro: string
  feeMicro: string
  walletAssertions: boolean
  reason: string | null
}

export async function liveFundingStatus(owner: string): Promise<FundingStatus> {
  const s = await plane<FundingStatus>('manual/funding/status?solCost=1')
  if (s.owner !== owner || !/^\d{1,20}$/.test(s.walletUsdcMicro)) throw new Error('Deposit balance unavailable.')
  return s
}
export async function liveWithdrawalStatus(owner: string): Promise<WithdrawalStatus> {
  const s = await plane<WithdrawalStatus>('manual/funding/withdraw/status')
  if (s.owner !== owner || !/^\d{1,20}$/.test(s.availableMicro) || !/^\d{1,20}$/.test(s.feeMicro)) throw new Error('Withdrawal balance unavailable.')
  return s
}

/** USDC typed by the user to micro-USDC ("12.5" to "12500000"); null for anything else (the web's microAmount). */
export function microFromText(text: string): string | null {
  const t = text.trim()
  if (!/^\d{1,12}(\.\d{1,6})?$/.test(t)) return null
  const [w, f = ''] = t.split('.')
  const v = BigInt(w!) * 1_000_000n + BigInt((f + '000000').slice(0, 6))
  return v > 0n ? v.toString() : null
}

/** FundingPanel's conditions for a deposit of `micro` (an account not yet activated can only be opened first). */
export function canDeposit(s: FundingStatus | null, micro: string | null): boolean {
  if (!s || s.manualLocked || !s.enabled || !s.activated) return false
  return micro !== null && BigInt(micro) > 0n && BigInt(micro) <= BigInt(s.walletUsdcMicro) && s.solCost?.insufficient !== true
}
/** FundingPanel's condition for opening the account (setup): not activated, sponsorable, enabled, not locked. */
export function canSetup(s: FundingStatus | null): boolean {
  return !!s && !s.manualLocked && s.enabled && !s.activated && s.canSponsor
}
/** WithdrawPanel's canWithdraw. */
export function canWithdraw(s: WithdrawalStatus | null, micro: string | null): boolean {
  return s !== null && s.registered && s.enabled && !s.manualLocked && !s.reason && micro !== null && BigInt(micro) > 0n && BigInt(micro) <= BigInt(s.availableMicro)
}

/** Opens the Phoenix account (the web's requestSetup): nothing is signed when it is ready or already opening. */
export async function liveSetup(signerIn: OwnerSigner | null, current: () => boolean): Promise<'ready' | 'opening'> {
  const signer = phaseA(signerIn)
  const owner = signer.address
  type Challenge = { status: 'ready' | 'opening' } | { status: 'signature_required'; nonce: string; expiresAt: string; message: string }
  const c = await plane<Challenge>('manual/funding/challenge', {})
  if (!current()) throw new Error('Wallet or request changed.')
  if (c.status === 'ready' || c.status === 'opening') return c.status
  if (c.status !== 'signature_required') throw new Error('Invalid setup request.')
  const { nonce, expiresAt, message } = c
  const expires = Date.parse(expiresAt)
  const expected = [
    'Setup Phoenix Account',
    'I authorize 4lpha to open my Phoenix account only. 4lpha pays the setup fee.',
    'Wallet: ' + owner,
    'Site: ' + ORIGIN,
    'Network: Solana mainnet',
    'Nonce: ' + nonce,
    'Expires: ' + expiresAt,
  ].join('\n')
  if (message !== expected || !/^[0-9a-f]{32}$/.test(nonce) || !Number.isFinite(expires) || new Date(expires).toISOString() !== expiresAt || expires <= Date.now() || expires > Date.now() + 6 * 60_000)
    throw new Error('Setup request did not match this wallet and site.')
  const live = () => {
    if (!current() || signer.address !== owner || Date.now() >= expires) throw new Error('Wallet or request changed.')
  }
  const signature = await untilDeadline(signer.signMessage(new TextEncoder().encode(message), 'A', live), expires)
  if (!current() || Date.now() >= expires) throw new Error('Wallet or request changed.')
  const r = await plane<{ status: 'ready' | 'opening' }>('manual/funding/open', { nonce, expiresAt, signature: getBase58Decoder().decode(signature) })
  return r.status
}

/** A deposit of the amount the user typed, from their wallet to their Phoenix account. */
export async function liveDeposit(
  signerIn: OwnerSigner | null,
  reviewId: number,
  current: () => boolean,
  amount: string,
  status: FundingStatus,
  feeShown: boolean,
): Promise<Operation | null> {
  const signer = phaseA(signerIn)
  const ctx: Ctx = { signer, owner: signer.address, reviewId, current }
  const micro = microFromText(amount)
  if (status.owner !== ctx.owner || !canDeposit(status, micro) || !micro) throw new Error('Deposit review changed.')
  type DepositPrepared = Prepared & { kind: string; owner: string; amountMicro: string }
  return submitOperation<DepositPrepared>(
    ctx,
    'deposit',
    (requestId) => plane<DepositPrepared>('manual/funding/prepare', { amount: amount.trim(), requestId }, 30_000),
    (p) => {
      if (p.kind !== 'manual_deposit' || p.owner !== ctx.owner || p.amountMicro !== micro) throw new Error('Deposit review changed.')
      return signChecked(ctx, p, { kind: 'deposit', amountMicro: micro }, p.walletAssertions === true && feeShown, () => {
        const saved = savedOperation(ctx.owner)
        if (saved?.operationId === p.operationId) saveOperation(ctx.owner, { ...saved, blocked: true })
      })
    },
    micro,
  )
}

/** A withdrawal of the amount the user typed, from their Phoenix account to their wallet. */
export async function liveWithdraw(
  signerIn: OwnerSigner | null,
  reviewId: number,
  current: () => boolean,
  amount: string,
  status: WithdrawalStatus,
): Promise<Operation | null> {
  const signer = phaseA(signerIn)
  const ctx: Ctx = { signer, owner: signer.address, reviewId, current }
  const micro = microFromText(amount)
  if (status.owner !== ctx.owner || !canWithdraw(status, micro) || !micro) throw new Error('Withdrawal request changed.')
  type WithdrawPrepared = Prepared & { kind: string; owner: string; amountMicro: string; feeMicro: string }
  return submitOperation<WithdrawPrepared>(
    ctx,
    'withdraw',
    (requestId) =>
      // the Phoenix fee is shown in the sheet; no wallet-check fee line is, so feeShown stays false
      plane<WithdrawPrepared>('manual/funding/withdraw/prepare', { amount: amount.trim(), feeMicro: status.feeMicro, feeShown: false, requestId }, 30_000),
    (p) => {
      if (p.kind !== 'manual_withdraw' || p.owner !== ctx.owner || p.amountMicro !== micro || p.feeMicro !== status.feeMicro) throw new Error('Withdrawal review changed.')
      return signChecked(ctx, p, { kind: 'withdraw', amountMicro: micro, feeMicro: status.feeMicro }, false)
    },
    micro,
  )
}
