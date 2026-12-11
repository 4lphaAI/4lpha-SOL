// The owner's account, read from the web app: GET /api/account?owner=<address>&part=... and
// GET /api/wallet/usdc?owner=<address>. The same route and shapes serve a live owner (public Phoenix
// reads, plane agents) and a demo owner (the demo session, web/lib/demo/web-routes.ts), so one reader
// serves both: the demo owner while Demo Mode is on, the signed-in wallet otherwise.
// Reads only; every number shown comes from the server.

import { AppState } from 'react-native'

import type { AgentView } from './agents'
import { API_BASE } from './api'
import { demoOwner } from './demo'
import { syncPositionLeverage } from './poslev'

const SNAPSHOT_MS = 5_000
const SLOW_MS = 30_000

export type AccountPosition = {
  symbol: string
  side: 'long' | 'short'
  size: string
  entryPrice: string
  markPrice: string
  unrealizedPnlMicro: string
  liquidationPrice: string | null
  leverage: string | null
  tp: string | null
  sl: string | null
}
export type AccountOrder = { symbol: string; side: string; price: string; size: string; filled: string; reduceOnly: boolean }
export type AccountSnapshot = {
  registered: boolean
  equity: number
  withdrawalMarginMicro: string
  cash: number
  risk: string
  positions: AccountPosition[]
  collateral: { symbol: string; size: number; mark: number }[]
  orders: AccountOrder[]
}
type Flows = { deposited: number; withdrawn: number; oldest: number | null }
type Envelope<T> = { data?: T | null; error?: { code?: string; message?: string } }

type Activity = { t: string; kind: string; text: string; signature?: string | null }
type State = { owner: string | null; snapshot: AccountSnapshot | null; flows: Flows | null; walletUsdc: number | null; agents: AgentView[] | null; activity: Record<string, Activity[]> }
const EMPTY = { snapshot: null, flows: null, walletUsdc: null, agents: null, activity: {} }
let state: State = { owner: null, ...EMPTY }
const listeners = new Set<(event: 'data' | 'demo_ended') => void>()
let timers: ReturnType<typeof setTimeout>[] = []
let appState = AppState.currentState

AppState.addEventListener('change', (next) => {
  const was = appState
  appState = next
  if (next === 'active' && was !== 'active' && state.owner) restart()
})

let stamp = 0
function emit(event: 'data' | 'demo_ended') {
  if (event === 'data') stamp++
  listeners.forEach((fn) => fn(event))
}

/** Changes on every new read: callers cache what they derive from the account against it. */
export function accountStamp(): number {
  return stamp
}

/** Calls back on new data, and when a demo owner's session has ended ('demo_ended'). */
export function accountSubscribe(fn: (event: 'data' | 'demo_ended') => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function clearTimers() {
  timers.forEach(clearTimeout)
  timers = []
}

function restart() {
  clearTimers()
  void pollSnapshot()
  void pollSlow()
}

/** Follows an owner (or none). Cheap to call on every render: it acts only when the owner changes. */
export function accountFollow(owner: string | null): void {
  if (owner === state.owner) return
  clearTimers()
  state = { owner, ...EMPTY }
  if (owner) restart()
}

/** Reads again now (after an order, a close or a deploy); resolves once the snapshot and agents reads have finished. */
export function accountRefresh(): Promise<void> {
  if (!state.owner) return Promise.resolve()
  clearTimers()
  void pollSlow()
  return pollSnapshot()
}

async function getJson<T>(path: string): Promise<{ status: number; body: Envelope<T> | null }> {
  const res = await fetch(API_BASE + path, { headers: { accept: 'application/json' } })
  let body: Envelope<T> | null = null
  try {
    body = (await res.json()) as Envelope<T>
  } catch {
    body = null
  }
  return { status: res.status, body }
}

async function pollSnapshot() {
  const owner = state.owner
  if (!owner) return
  try {
    // The demo owner's agents come from the demo plane (full views, with each agent's own book); a wallet's from the
    // public projection, as the web's account page reads them.
    const agentsPath = owner === demoOwner() ? `/api/agent/plane/owners/${encodeURIComponent(owner)}/agents` : `/api/account?owner=${encodeURIComponent(owner)}&part=agents`
    const [r, ag] = await Promise.all([
      getJson<AccountSnapshot>(`/api/account?owner=${encodeURIComponent(owner)}&part=snapshot`),
      getJson<AgentView[]>(agentsPath).catch(() => null),
    ])
    if (state.owner !== owner) return
    if (ag && Array.isArray(ag.body?.data)) state = { ...state, agents: ag.body.data }
    if (r.status === 410 || r.body?.error?.code === 'demo_ended') {
      emit('demo_ended')
      return
    }
    if (r.body?.data) {
      state = { ...state, snapshot: r.body.data }
      // the leverage each position was opened with on this phone (display only, src/live/poslev.ts)
      try {
        syncPositionLeverage(owner, r.body.data.positions ?? [], r.body.data.orders ?? null)
      } catch {
        // display only
      }
      emit('data')
    }
  } catch {
    // keep the last snapshot; the next poll tries again
  }
  if (state.owner === owner && appState === 'active') timers.push(setTimeout(() => void pollSnapshot(), SNAPSHOT_MS))
}

async function pollSlow() {
  const owner = state.owner
  if (!owner) return
  try {
    const [f, w] = await Promise.all([
      getJson<Flows>(`/api/account?owner=${encodeURIComponent(owner)}&part=flows`),
      getJson<{ atoms: string }>(`/api/wallet/usdc?owner=${encodeURIComponent(owner)}`),
    ])
    if (state.owner !== owner) return
    // each listed agent's recent activity (the dashboard's Activity tab)
    const ids = (state.agents ?? []).filter((a) => a.state !== 'stopped' || a.demoOpen).slice(0, 10).map((a) => a.agentId)
    const acts = await Promise.all(ids.map((id) => getJson<{ items: Activity[] }>(`/api/agent/plane/agents/${encodeURIComponent(id)}/activity`).catch(() => null)))
    if (state.owner !== owner) return
    const activity: Record<string, Activity[]> = {}
    ids.forEach((id, i) => {
      const items = acts[i]?.body?.data?.items
      activity[id] = Array.isArray(items) ? items : (state.activity[id] ?? [])
    })
    const atoms = w.body?.data?.atoms
    state = { ...state, activity, flows: f.body?.data ?? state.flows, walletUsdc: atoms && /^\d+$/.test(atoms) ? Number(atoms) / 1e6 : state.walletUsdc }
    emit('data')
  } catch {
    // keep the last values
  }
  if (state.owner === owner && appState === 'active') timers.push(setTimeout(() => void pollSlow(), SLOW_MS))
}

/** The followed owner's snapshot, or null before the first read. */
export function accountSnapshot(): AccountSnapshot | null {
  return state.owner ? state.snapshot : null
}

/** Free margin (USDC), or NaN before the first read. */
export function accountAvail(): number {
  const m = state.snapshot?.withdrawalMarginMicro
  return state.owner && m && /^-?\d+$/.test(m) ? Number(m) / 1e6 : NaN
}

/**
 * The account in the numbers the Assets and Markets screens show, all from the server: equity, free
 * margin, the wallet's USDC, and the result since the first deposit (equity plus withdrawals minus
 * deposits). Null until the first snapshot.
 */
export function accountView(): { registered: boolean; total: number; wallet: number; avail: number; posVal: number; allTime: number; positions: number; orders: number } | null {
  const s = state.snapshot
  if (!state.owner || !s) return null
  const wallet = state.walletUsdc ?? 0
  const avail = accountAvail()
  const f = state.flows
  return {
    registered: s.registered,
    total: s.equity + wallet,
    wallet,
    avail,
    posVal: isFinite(avail) ? Math.max(0, s.equity - avail) : NaN,
    allTime: f ? s.equity + f.withdrawn - f.deposited : NaN,
    positions: s.positions.length,
    orders: s.orders.length,
  }
}

/** The followed owner's agents (newest first), or null before the first read. */
export function accountAgents(): AgentView[] | null {
  return state.owner ? state.agents : null
}

/** An agent's recent activity, newest first (empty until read). */
export function accountActivity(agentId: string): Activity[] {
  return state.activity[agentId] ?? []
}
