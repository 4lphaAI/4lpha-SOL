// Demo Mode for the app: a real demo session on the web app, the same Demo Mode as sol.4lpha.tech
// (virtual USDC on live prices; web/lib/demo/*). The session id is the web's HttpOnly cookie
// __Host-4lpha-demo, kept by the phone's native cookie jar and sent back on every request to API_BASE
// (checked on Android with React Native's fetch and with expo/fetch, so the Sigma chat runs in it too).
// The web's write routes accept only same-origin JSON; a native app is not a CSRF vector, so it sends the
// web's own origin on those routes (operator decision, 2026-12-09, relayed by the mobile session).
// The demo account itself is read by src/live/account.ts with the demo owner.
// Demo money only: nothing here holds a key or signs a real transaction.

import { getTransactionDecoder, getTransactionEncoder } from '@solana/kit'
import { createHash } from 'react-native-quick-crypto'

import { API_BASE } from './api'
import type { OwnerSigner } from './wallet'

/** The web app's origin, sent as Origin on its same-origin write routes. */
export const WEB_ORIGIN = (/^(https?:\/\/[^/]+)/.exec(API_BASE)?.[1] ?? 'https://sol.4lpha.tech').toLowerCase()

// The web's own words (web/lib/demo/client.tsx and web/app/api/demo/session/route.ts).
const NOT_AVAILABLE = 'The demo is not available right now.'
export const DEMO_ENDED_TEXT = 'This demo session has ended.'

export type DemoSession = { owner: string }
type Envelope<T> = { data?: T; error?: { code?: string; message?: string } }

let owner: string | null = null

/** The demo owner while Demo Mode is on, or null. */
export function demoOwner(): string | null {
  return owner
}

async function readJson<T>(res: { json(): Promise<unknown> }): Promise<Envelope<T> | null> {
  try {
    return (await res.json()) as Envelope<T>
  } catch {
    return null
  }
}

/** Headers for the web's same-origin JSON write routes. */
export function writeHeaders(): Record<string, string> {
  return { 'content-type': 'application/json', accept: 'application/json', origin: WEB_ORIGIN }
}

/** Starts a demo session, or returns the one this phone already has (POST /api/demo/session). */
export async function demoStart(): Promise<DemoSession> {
  const res = await fetch(API_BASE + '/api/demo/session', { method: 'POST', headers: writeHeaders(), body: JSON.stringify({ action: 'start' }) })
  const j = await readJson<DemoSession>(res)
  if (!res.ok || !j?.data?.owner) throw new Error(j?.error?.message || NOT_AVAILABLE)
  return j.data
}

/** The demo session the phone's cookie points at, or null (GET /api/demo/session). */
export async function demoRead(): Promise<DemoSession | null> {
  const res = await fetch(API_BASE + '/api/demo/session', { headers: { accept: 'application/json' } })
  const j = await readJson<DemoSession>(res)
  return res.ok && j?.data?.owner ? j.data : null
}

/** Try demo: starts (or rejoins) the demo session. */
export async function demoBegin(): Promise<string> {
  const s = await demoStart()
  owner = s.owner
  return s.owner
}

/** At start: rejoins the demo session the cookie still points at, if any. */
export async function demoResume(): Promise<string | null> {
  const s = await demoRead().catch(() => null)
  if (s) owner = s.owner
  return s?.owner ?? null
}

/** The server ended the session: forget it here too. */
export function demoForget(): void {
  owner = null
}

// ---------- the demo signer ----------
// As web/lib/demo/wallet.ts: a "signature" is the SHA-512 digest of a fixed domain line and the message, shaped like
// a signature and never a valid one (no key exists for the demo owner, and the demo server answers every send itself).

const DOMAIN = new TextEncoder().encode('4lpha demo signature, not valid on Solana\n')

function demoDigest(message: Uint8Array): Uint8Array {
  const input = new Uint8Array(DOMAIN.length + message.length)
  input.set(DOMAIN, 0)
  input.set(message, DOMAIN.length)
  return Uint8Array.from(createHash('sha512').update(input).digest())
}

/** The demo owner as an OwnerSigner (src/live/wallet.tsx), or null outside Demo Mode. */
export function demoSigner(): OwnerSigner | null {
  const o = owner
  if (!o) return null
  return {
    kind: 'demo',
    address: o,
    signMessage: async (message) => demoDigest(message),
    signTransaction: async (wire) => {
      const tx = getTransactionDecoder().decode(wire)
      if (!Object.keys(tx.signatures).includes(o)) throw new Error('This transaction does not ask the demo wallet to sign.')
      const signatures = { ...tx.signatures, [o]: demoDigest(Uint8Array.from(tx.messageBytes)) } as typeof tx.signatures
      return Uint8Array.from(getTransactionEncoder().encode({ ...tx, signatures }))
    },
  }
}

// ---------- demo orders (the web's manual flow, answered by the demo plane) ----------
// validate -> prepare -> the independent check -> sign with the demo signer -> submit -> read the operation
// (web/components/manual/ManualTrading.tsx and web/lib/manual/client.ts). The demo session is already signed in
// and its Phoenix account is open and funded, so no sign-in or funding step runs here.

type Envelope2<T> = { data?: T | null; error?: { code?: string; message?: string } | string }

class PlaneError extends Error {
  constructor(message: string, readonly code: string) {
    super(message)
  }
}

async function call<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(API_BASE + path, body === undefined ? { headers: { accept: 'application/json' } } : { method: 'POST', headers: writeHeaders(), body: JSON.stringify(body) })
  let j: Envelope2<T> | null = null
  try {
    j = (await res.json()) as Envelope2<T>
  } catch {
    j = null
  }
  const err = j && typeof j.error === 'object' ? j.error : null
  if (!res.ok || !j || err || j.data === undefined || j.data === null) throw new PlaneError(err?.message || NOT_AVAILABLE, err?.code || String(res.status))
  return j.data
}

const plane = <T>(path: string, body?: unknown) => call<T>('/api/plane/' + path, body)

function uuid4(): string {
  const c = (globalThis as { crypto?: { randomUUID?: () => string; getRandomValues?: (a: Uint8Array) => Uint8Array } }).crypto
  if (c?.randomUUID) return c.randomUUID()
  const b = new Uint8Array(16)
  if (c?.getRandomValues) c.getRandomValues(b)
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256)
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

function fromBase64(s: string): Uint8Array {
  const bin = atob(s)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

function toBase64(b: Uint8Array): string {
  let bin = ''
  for (let i = 0; i < b.length; i++) bin += String.fromCharCode(b[i])
  return btoa(bin)
}

/** The web's draft, keys in the web's order (web/components/manual/ManualTrading.tsx blank()). */
type Draft = {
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

type Quote = { ticket: unknown; trigger: unknown; expires: number; proof: string; walletAssertions?: boolean }
type Prepared = { operationId: string; slot: number; transactions: { id: string; base64: string }[] }
type Operation = { status: string; transactions?: { error?: string | null }[] }

async function runManual(draft: Draft, preparePath: string): Promise<void> {
  const signer = demoSigner()
  if (!signer) throw new Error(DEMO_ENDED_TEXT)
  let quote: Quote
  try {
    quote = await plane<Quote>('manual/orders/validate', draft)
  } catch (e) {
    if (!(e instanceof PlaneError) || e.code !== 'venue_unavailable') throw e
    await new Promise((r) => setTimeout(r, 1200))
    quote = await plane<Quote>('manual/orders/validate', draft)
  }
  const requestId = uuid4()
  const operationId = 'manual_' + requestId
  const prep = await plane<Prepared>(preparePath, { draft, ticket: quote.ticket, trigger: quote.trigger, expires: quote.expires, proof: quote.proof, feeShown: quote.walletAssertions === true, requestId })
  const tx = prep.transactions?.[0]
  if (prep.operationId !== operationId || prep.transactions.length !== 1 || !tx || tx.id !== 'manual-1') throw new Error('Unexpected order transaction.')
  await call<boolean>('/api/manual/check', { owner: signer.address, ticket: quote.ticket, trigger: quote.trigger, slot: prep.slot, wire: tx.base64 })
  const signed = await signer.signTransaction(fromBase64(tx.base64))
  await plane<unknown>('manual/submit', { operationId, wire: toBase64(signed) })
  const op = await plane<Operation>('operations/' + operationId)
  if (op.status === 'expired') throw new Error('Nothing landed before the transaction expired. Review the order again to retry.')
  if (op.status !== 'confirmed') throw new Error(['Transaction ' + op.status + '.', op.transactions?.[0]?.error || ''].filter(Boolean).join(' '))
}

/**
 * A demo order from the ticket's fields (the user's own numbers): margin in USDC, an integer leverage, prices for
 * a limit, a take profit and a stop loss, slippage in percent (300 bps, the most the web allows, when it is off).
 */
export async function demoOrder(o: { symbol: string; side: 'long' | 'short'; type: 'market' | 'limit'; margin: string; leverage: number; limitPrice: string | null; takeProfit: string | null; stopLoss: string | null; slippagePct: number | null }): Promise<void> {
  const bps = o.slippagePct == null || !isFinite(o.slippagePct) ? 300 : Math.min(300, Math.max(10, Math.round(o.slippagePct * 100)))
  await runManual(
    {
      symbol: o.symbol,
      action: 'order',
      side: o.side === 'long' ? 'buy' : 'sell',
      type: o.type,
      margin: o.margin,
      leverage: Math.max(1, Math.round(o.leverage)),
      limitPrice: o.type === 'limit' ? o.limitPrice : null,
      stopLoss: o.stopLoss,
      takeProfit: o.takeProfit,
      slippageBps: bps,
      id: null,
      postOnly: false,
    },
    'manual/orders/prepare',
  )
}

/** Closes a demo position in full at market (the web's close draft). */
export async function demoClose(symbol: string): Promise<void> {
  await runManual(
    { symbol, action: 'close', side: 'buy', type: 'market', margin: '', leverage: 1, limitPrice: null, stopLoss: null, takeProfit: null, slippageBps: 100, id: null, postOnly: false },
    `manual/positions/${encodeURIComponent(symbol)}/close/prepare`,
  )
}

type PlaneOrder = { orderId: string; symbol: string; side: string; price: string; size: string }

/**
 * Cancels a resting demo order, given as the account snapshot lists it (the snapshot carries no order id): the id
 * comes from the plane's owner account read, matched on market, side, price and remaining size.
 */
export async function demoCancel(o: { symbol: string; side: string; price: string; size: string }): Promise<void> {
  const who = demoOwner()
  if (!who) throw new Error(DEMO_ENDED_TEXT)
  const acct = await plane<{ orders?: PlaneOrder[] }>('owners/' + who + '/account')
  const hit = (acct.orders ?? []).find((x) => x.symbol === o.symbol && x.side === o.side && x.price === o.price && x.size === o.size)
  if (!hit) throw new Error('This open order no longer exists.')
  await runManual(
    { symbol: o.symbol, action: 'cancel', side: 'buy', type: 'market', margin: '', leverage: 1, limitPrice: null, stopLoss: null, takeProfit: null, slippageBps: 100, id: hit.orderId, postOnly: false },
    `manual/orders/${encodeURIComponent(hit.orderId)}/cancel/prepare`,
  )
}

// ---------- demo agents (the web's agent client: web/lib/agent/client.ts) ----------

const agentPlane = <T>(path: string, body?: unknown) => call<T>('/api/agent/plane/' + path, body)

type Prep = {
  operationId: string
  kind: string
  agentId: string
  agentKey: string
  transactions: { id: string; base64: string }[]
  expected: { depositMicro?: string; withdrawMicro?: string; swapsEnabled?: boolean }
}
type OpView = { status: string; transactions?: { error?: string }[] }
const OP_ID = /^op_[0-9a-f-]{36}$/
const AGENT_ID = /^ag_[0-9a-f-]{36}$/

/**
 * An owner operation on the demo session, as the web runs it: the prepared transaction, the web's check before
 * signing (/api/agent/check), the demo signer, the web's send (/api/agent/send, with the reviewed message), the
 * confirm, then the operation's status.
 */
async function ownerOp(prep: Prep): Promise<void> {
  const signer = demoSigner()
  if (!signer) throw new Error(DEMO_ENDED_TEXT)
  const tx = prep.transactions?.[0]
  if (!OP_ID.test(prep.operationId) || prep.transactions.length !== 1 || !tx) throw new Error('Unexpected order transaction.')
  const owner = signer.address
  const intent =
    prep.kind === 'deploy'
      ? { operationId: prep.operationId, kind: 'deploy', owner, agentKey: prep.agentKey, depositMicro: prep.expected.depositMicro ?? '0', swapsEnabled: prep.expected.swapsEnabled === true }
      : prep.kind === 'withdraw'
        ? { operationId: prep.operationId, kind: 'withdraw', owner, withdrawMicro: prep.expected.withdrawMicro ?? '0' }
        : prep.kind === 'swap_in' || prep.kind === 'swap_out'
          ? { operationId: prep.operationId, kind: prep.kind, owner, agentId: prep.agentId }
          : { operationId: prep.operationId, kind: 'revoke', owner }
  const wire = fromBase64(tx.base64)
  await call<unknown>('/api/agent/check', { ...intent, wire: tx.base64 })
  const reviewed = toBase64(Uint8Array.from(getTransactionDecoder().decode(wire).messageBytes))
  const signed = await signer.signTransaction(wire)
  const sent = await call<{ signature: string }>('/api/agent/send', { ...intent, reviewedMessageBase64: reviewed, signedWire: toBase64(signed) })
  const path = prep.kind === 'deploy' ? 'deploy/confirm' : 'agents/' + prep.agentId + '/' + (prep.kind === 'swap_in' || prep.kind === 'swap_out' ? 'swap' : prep.kind) + '/confirm'
  await agentPlane<unknown>(path, { operationId: prep.operationId, signatures: [{ id: tx.id, signature: sent.signature }] })
  const op = await agentPlane<OpView>('operations/' + prep.operationId)
  if (op.status === 'expired') throw new Error('Nothing landed before the transaction expired. Review the order again to retry.')
  if (op.status !== 'confirmed') throw new Error(['Transaction ' + op.status + '.', op.transactions?.[0]?.error || ''].filter(Boolean).join(' '))
}

type Validation = { ok?: boolean; normalized?: Record<string, unknown>; errors?: { message?: string }[]; estimate?: Record<string, unknown> }

/** What the plane says about a draft before it starts (the web's hire page reads the same answer). */
export type DraftEstimate = {
  /** Arbitrage: whether the funding entry rule holds now. */
  rule: 'enter' | 'stay_out' | null
  /** The plane's 7-day average funding, % a year. */
  apr7d: number | null
  /** Smart Switch: the classifier's reading now. */
  regime: 'range' | 'trend' | 'unknown' | null
  adx: number | null
  mode: 'grid' | 'carry' | 'flat' | null
  reason: string | null
}

const fracPct = (x: unknown): number | null => {
  const n = typeof x === 'string' && x !== '' ? Number(x) : NaN
  return Number.isFinite(n) ? n * 100 : null
}

/** The plane's estimate for an Arbitrage or Smart Switch draft (drafts/validate; nothing is started). */
export async function demoEstimate(draft: Record<string, unknown>): Promise<DraftEstimate | null> {
  const v = await agentPlane<Validation>('drafts/validate', draft)
  const e = v.estimate
  if (!e || typeof e !== 'object') return null
  const now = (e.now && typeof e.now === 'object' ? e.now : null) as Record<string, unknown> | null
  const pick = <T extends string>(x: unknown, ok: readonly T[]): T | null => (typeof x === 'string' && (ok as readonly string[]).includes(x) ? (x as T) : null)
  return {
    rule: pick(e.fundingRuleNow, ['enter', 'stay_out'] as const),
    apr7d: fracPct(now ? now.fundingApr7d : e.fundingApr7d),
    regime: now ? pick(now.regime, ['range', 'trend', 'unknown'] as const) : null,
    adx: now && typeof now.adx === 'number' && Number.isFinite(now.adx) ? now.adx : null,
    mode: now ? pick(now.mode, ['grid', 'carry', 'flat'] as const) : null,
    reason: now && typeof now.reason === 'string' ? now.reason : null,
  }
}

/** Starts a demo agent from a draft the web would send (drafts/validate input); resolves with its agent id. */
export async function demoDeploy(draft: Record<string, unknown>): Promise<string> {
  const v = await agentPlane<Validation>('drafts/validate', draft)
  if (!v.ok || !v.normalized) throw new Error(v.errors?.find((e) => e.message)?.message || 'The draft changed. Review it again.')
  const prep = await agentPlane<Prep>('deploy/prepare', v.normalized)
  if (prep.kind !== 'deploy' || !AGENT_ID.test(prep.agentId)) throw new Error('Unexpected order transaction.')
  await ownerOp(prep)
  return prep.agentId
}

/** Pause, resume or stop a demo agent (no signature: the plane's owner controls). */
export async function demoControl(agentId: string, action: 'pause' | 'resume' | 'stop'): Promise<{ state: string }> {
  if (!AGENT_ID.test(agentId)) throw new Error('Unknown agent.')
  return agentPlane<{ state: string }>('agents/' + agentId + '/' + action, {})
}

/**
 * Withdraws a stopped demo agent's account to the wallet; the same transaction returns the trading permission.
 * When the demo plane refuses because the agent's account still holds something (an Arbitrage agent can leave a
 * spot remainder too small to swap back), it revokes instead: in Demo Mode a revoke moves what the agent's account
 * holds to the main demo account, as the web offers. Returns which of the two ran.
 */
export async function demoWithdraw(agentId: string, stuck = false): Promise<'withdrawn' | 'revoked'> {
  if (!AGENT_ID.test(agentId)) throw new Error('Unknown agent.')
  const revoke = async (): Promise<'revoked'> => {
    const rev = await agentPlane<Prep>('agents/' + agentId + '/revoke/prepare', {})
    if (rev.kind !== 'revoke' || rev.agentId !== agentId) throw new Error('Unexpected order transaction.')
    await ownerOp(rev)
    return 'revoked'
  }
  // held as spot_residual after the swap back: the agent never reaches 'stopped', so the withdrawal would be refused
  if (stuck) return revoke()
  let prep: Prep
  try {
    prep = await agentPlane<Prep>('agents/' + agentId + '/withdraw/prepare', {})
  } catch (e) {
    if (!(e instanceof PlaneError) || e.code !== 'main_account_not_empty') throw e
    return revoke()
  }
  if (prep.kind !== 'withdraw' || prep.agentId !== agentId) throw new Error('Unexpected order transaction.')
  await ownerOp(prep)
  return 'withdrawn'
}

const swapping = new Set<string>()
/**
 * The swap an Arbitrage (or Smart Switch in its Arbitrage leg) agent waits for, signed by the demo signer: in Demo
 * Mode the wallet step is the app's own (nothing is real), as the web's demo wallet connects and signs by itself.
 */
export async function demoSwap(agentId: string): Promise<void> {
  if (!AGENT_ID.test(agentId) || swapping.has(agentId)) return
  swapping.add(agentId)
  try {
    const prep = await agentPlane<Prep>('agents/' + agentId + '/swap/prepare', {})
    if ((prep.kind !== 'swap_in' && prep.kind !== 'swap_out') || prep.agentId !== agentId) throw new Error('Unexpected order transaction.')
    await ownerOp(prep)
  } finally {
    swapping.delete(agentId)
  }
}

/** Leaves Demo Mode: ends the demo session on the server (DELETE /api/demo/session). */
export async function demoExit(): Promise<void> {
  owner = null
  try {
    await fetch(API_BASE + '/api/demo/session', { method: 'DELETE', headers: writeHeaders() })
  } catch {
    // the cookie expires on its own; leave either way
  }
}
