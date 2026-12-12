// The owner's own agents, in the shape the prototype's agent screens read (its AGENTS0 rows), from the plane's agent
// views (the demo plane's for a demo owner, the public projection for a wallet). Labels are the web's
// (web/lib/agent/AgentsTable.tsx STATE and HELD); every number is the plane's. Read only: writes live in demo.ts.

import type { PnlCard, Strategy } from './share'
import { shareStrategy } from './share'
import { groupFixed } from './format'

/** The plane's agent view, the fields read here. Demo views also carry demoBook and demoOpen. */
export interface AgentView {
  agentId: string
  owner?: string
  agentKey?: string | null
  state: string
  heldReason?: string | null
  strategyId: string
  market: string
  side?: string | null
  preset?: string | null
  params?: Record<string, unknown>
  range?: { lowerPrice: string; upperPrice: string; gridCount: number } | null
  stops?: { lowerPrice: string; upperPrice: string } | null
  startedAt?: string | null
  stoppedAt?: string | null
  depositedMicro: string
  equityMicro?: string | null
  pnlMicro?: string | null
  valuationAt?: string | null
  finalEquity?: boolean
  asOf: string
  positions?: { symbol: string; side: string; size: string; entryPrice?: string | null; markPrice?: string | null; liquidationPrice?: string | null }[]
  demoBook?: { positions?: { symbol: string; side: string; size: string; entryPrice?: string | null; markPrice?: string | null; liquidationPrice?: string | null }[] } | null
  demoOpen?: boolean
  dca?: { side?: string; roundPhase?: string; firstEntryPrice?: string | null; rounds?: { roundNo: number; result: string; netMicro: string | null; openedAt: string; closedAt: string | null }[] } | null
  regime?: { mode?: string; grid?: { lowerPrice: string; upperPrice: string; gridCount: number; stopLowerPrice?: string; stopUpperPrice?: string } } | null
}
type Activity = { t: string; kind: string; text: string; signature?: string | null }

/** The plane's named Futures DCA shapes (web/lib/agent/dca.ts DCA_SHAPES): a draft with exactly these fields names the shape. */
export const DCA_SHAPES = [
  { id: 'steady', stepBps: 150, stepScalePct: 120, adds: 6, baseWeight: 30, addWeight: 20, takeProfitBps: 150, stopLossBps: 1500 },
  { id: 'balanced', stepBps: 100, stepScalePct: 100, adds: 8, baseWeight: 30, addWeight: 15, takeProfitBps: 120, stopLossBps: 1200 },
  { id: 'active', stepBps: 50, stepScalePct: 110, adds: 10, baseWeight: 30, addWeight: 12, takeProfitBps: 80, stopLossBps: 800 },
  { id: 'ladder-1-3', stepBps: 100, stepScalePct: 100, adds: 8, baseWeight: 20, addWeight: 15, takeProfitBps: 300, stopLossBps: 1200 },
  { id: 'ladder-1-25', stepBps: 100, stepScalePct: 100, adds: 8, baseWeight: 20, addWeight: 15, takeProfitBps: 250, stopLossBps: 1000 },
  { id: 'ladder-2-15', stepBps: 200, stepScalePct: 100, adds: 8, baseWeight: 20, addWeight: 15, takeProfitBps: 150, stopLossBps: 1000 },
  { id: 'ladder-3-15', stepBps: 300, stepScalePct: 100, adds: 8, baseWeight: 20, addWeight: 15, takeProfitBps: 150, stopLossBps: 1200 },
] as const

const STATE: Record<string, [string, string]> = {
  preparing: ['Starting', 'Waiting for the start to confirm'],
  running: ['Running', 'The agent is trading'],
  paused: ['Paused', 'Grid orders cancelled; the position and its stop stay'],
  held: ['Held', 'The agent holds and places nothing new'],
  stopping: ['Stopping', 'Cancelling orders and closing to USDC'],
  stopped: ['Stopped', 'This run has ended'],
  error: ['Error', 'The agent stopped on an error'],
}
const HELD: Record<string, string> = {
  swap_in_pending: 'waiting for your swap',
  swap_out_pending: 'waiting for your swap back',
  exit_needs_owner: 'funding negative: press Stop',
  hedge_lost: 'hedge lost: press Stop',
  foreign_spot: 'extra spot: sell on phoenix.trade',
  spot_residual: 'spot left after swap back',
  swap_receipt_mismatch: 'swap receipt differs',
  phoenix_session_lost: 'sign in to Phoenix again',
  round_net_loss: 'a round closed at a loss after a late add: review',
  allocation_changed: 'a deposit or withdrawal while it ran: review',
  foreign_positions: 'a position the agent did not open',
  foreign_orders: 'an order the agent did not place',
  open_unresolved: 'an open is not confirmed yet: check the account',
  exit_unresolved: 'a close is not confirmed yet',
}
const RESULT: Record<string, string> = { take_profit: 'Take profit', stop_loss: 'Stop loss', open: 'Open' }
/** The prototype's strategy keys (its STRATS); the plane calls Smart Switch "regime". */
const STRAT: Record<string, string> = { grid: 'grid', 'futures-dca': 'futures-dca', 'neutral-carry': 'neutral-carry', regime: 'regime', 'regime-switch': 'regime' }

const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
const pctOf = (bps: unknown) => (isNum(bps) ? bps / 100 + '%' : undefined)
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)

/** USDC with two decimals from micro units (the web's usdcText). */
function usdcText(micro: string | null | undefined): string {
  if (typeof micro !== 'string' || !/^-?\d+$/.test(micro)) return '--'
  const n = BigInt(micro)
  const a = n < 0n ? -n : n
  const cents = (a + 5_000n) / 10_000n
  return (n < 0n && cents > 0n ? '-' : '') + (cents / 100n).toString() + '.' + String(cents % 100n).padStart(2, '0')
}
/** Run time as the web writes it (span). */
function span(ms: number): string {
  if (!(ms >= 0)) return '--'
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  const h = Math.floor(m / 60)
  const d = Math.floor(h / 24)
  if (d > 0) return d + 'd ' + (h % 24) + 'h'
  if (h > 0) return h + 'h ' + (m % 60) + 'm'
  if (m > 0) return m + 'm'
  return s + 's'
}
function ago(iso: string | null | undefined): string {
  const t = iso ? Date.parse(iso) : NaN
  if (!Number.isFinite(t)) return '--'
  const m = Math.max(0, Math.floor((Date.now() - t) / 60_000))
  if (m < 60) return m + 'm ago'
  if (m < 1440) return Math.floor(m / 60) + 'h ago'
  return Math.floor(m / 1440) + 'd ago'
}
const two = (n: number) => String(n).padStart(2, '0')
/** "06/12 20:15" in local time (the web's shortTime). */
function shortTime(iso: string | null | undefined): string {
  if (!iso) return '--'
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '--' : two(d.getDate()) + '/' + two(d.getMonth() + 1) + ' ' + two(d.getHours()) + ':' + two(d.getMinutes())
}
const shortKey = (k: string | null | undefined) => (k && k.length > 10 ? k.slice(0, 4) + '…' + k.slice(-4) : k || '--')
function runTime(a: AgentView, now = Date.now()): string | null {
  const ended = a.state === 'stopped' ? Date.parse(a.stoppedAt ?? '') : now
  const started = a.startedAt ? Date.parse(a.startedAt) : NaN
  return ended >= started ? span(ended - started) : null
}

/** Equity minus investment, signed, with its share (the web's pnlOf); null when equity is not reported. */
export function agentPnl(a: AgentView): { text: string; pct: string; tone: 'up' | 'down' | 'flat' } | null {
  if (a.pnlMicro !== undefined) {
    if (a.pnlMicro === null || !/^-?\d+$/.test(a.pnlMicro)) return null
    const diff = Number(a.pnlMicro)
    const base = Number(a.depositedMicro)
    const sign = diff > 0 ? '+' : ''
    return { text: sign + (diff / 1e6).toFixed(2) + ' USDC', pct: base > 0 ? sign + ((diff / base) * 100).toFixed(2) + '%' : '--', tone: diff < 0 ? 'down' : diff > 0 ? 'up' : 'flat' }
  }
  if (a.equityMicro == null || !/^-?\d+$/.test(a.equityMicro) || !/^\d+$/.test(a.depositedMicro)) return null
  const diff = BigInt(a.equityMicro) - BigInt(a.depositedMicro)
  const base = Number(a.depositedMicro)
  const cents = (diff < 0n ? -diff + 5_000n : diff + 5_000n) / 10_000n
  if (cents === 0n) return { text: '0.00 USDC', pct: '0.00%', tone: 'flat' }
  const pct = base > 0 ? ((Number(diff) / base) * 100).toFixed(2) + '%' : '--'
  return { text: (diff > 0n ? '+' : '') + usdcText(diff.toString()) + ' USDC', pct: (diff > 0n ? '+' : '') + pct, tone: diff > 0n ? 'up' : 'down' }
}

const priceText = (x: number) => (x >= 1000 ? groupFixed(x, 0, 2) : groupFixed(x, 2, 4))
const bare = (s: string) => s.replace(/-PERP$/i, '').toUpperCase()

/** The web's agent share card (AgentsTable: agentCardPrices, pnlOf, run time, "As of"); null when the web shows none. */
export function agentCard(a: AgentView, demo: boolean, marketMark?: number): PnlCard | null {
  const strategy: Strategy | null = shareStrategy(a.strategyId)
  const pnl = agentPnl(a)
  if (!strategy || !pnl || !pnl.pct.endsWith('%')) return null
  const live = a.state !== 'stopped' && a.state !== 'preparing'
  const dca = a.strategyId === 'futures-dca' ? (a.dca ?? null) : null
  const carry = a.strategyId === 'neutral-carry' || a.regime?.mode === 'carry'
  const side = (dca?.side ?? (carry ? 'short' : a.side)) || null
  const book = a.demoBook?.positions ?? []
  const matches = (p: { symbol: string; size: string; side: string }) => bare(p.symbol) === bare(a.market) && Math.abs(Number(p.size)) > 0 && (!side || p.side.toLowerCase() === side)
  const attributable = a.heldReason !== 'foreign_positions' && dca?.roundPhase !== 'idle' && a.regime?.mode !== 'flat'
  const own = attributable ? (a.positions ?? []).find(matches) : undefined
  const current = live && attributable ? book.find(matches) : undefined
  const positive = (v: unknown) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : null)
  const entry = a.strategyId === 'futures-dca' ? positive(dca?.firstEntryPrice) : (positive(own?.entryPrice) ?? positive(current?.entryPrice))
  const mark = positive(own?.markPrice) ?? (live ? (positive(current?.markPrice) ?? positive(marketMark)) : null)
  const positionSide = (side ?? own?.side ?? current?.side)?.toLowerCase()
  const dated = !!a.valuationAt && !a.finalEquity && (a.state === 'stopped' || Date.parse(a.asOf) - Date.parse(a.valuationAt) > 60000)
  return {
    kind: 'agent',
    strategy,
    symbol: a.market,
    percent: pnl.pct,
    tone: pnl.tone,
    side: positionSide === 'long' ? 'Long' : positionSide === 'short' ? 'Short' : undefined,
    entry: entry === null ? '--' : '$' + priceText(entry),
    mark: mark === null ? '--' : '$' + priceText(mark),
    runTime: runTime(a),
    valuation: dated && a.valuationAt ? shortTime(a.valuationAt) : undefined,
    demo,
  }
}

/**
 * Agents worth listing: every one not stopped, a stopped one whose account still holds the funds (demo), and the
 * one open on screen (`keep`), so a dashboard does not lose its agent the moment the withdrawal lands.
 */
export function listedAgents(list: AgentView[], keep: string | null = null): AgentView[] {
  return list.filter((a) => a.state !== 'stopped' || a.demoOpen === true || a.agentId === keep)
}

/**
 * An agent as a prototype row (AGENTS0 shape) plus the web's state label: `stateText`/`stateNote` replace the
 * prototype's Running/Paused, `ro` marks a wallet's agent (read only here: its controls are the web's, signed in
 * Solflare), `src` keeps the plane's view for the share card and the demo writes.
 */
export function agentRow(a: AgentView, acts: Activity[], demo: boolean) {
  const p = a.params ?? {}
  const pnl = agentPnl(a)
  const grid = a.range ?? a.regime?.grid ?? null
  const sideOf = a.side ?? a.dca?.side ?? null
  const rows: [string, string | undefined][] = [
    ['Side', sideOf ? cap(String(sideOf)) : undefined],
    ['Leverage', isNum(p.leverage) ? p.leverage + 'x' : undefined],
    ['Investment', usdcText(a.depositedMicro) + ' USDC'],
  ]
  if (a.strategyId === 'futures-dca') {
    rows.push(['Price step', pctOf(p.stepBps)], ['Take profit', pctOf(p.takeProfitBps)], ['Add orders', isNum(p.adds) ? String(p.adds) : undefined], ['Stop loss', pctOf(p.stopLossBps)], ['Step scale', isNum(p.stepScalePct) ? p.stepScalePct / 100 + 'x' : undefined], ['Base / add weight', isNum(p.baseWeight) && isNum(p.addWeight) ? p.baseWeight + ' / ' + p.addWeight : undefined])
  }
  if (grid) rows.push(['Range', grid.lowerPrice + ' to ' + grid.upperPrice], ['Grid levels', String(grid.gridCount)])
  const stopLo = a.stops?.lowerPrice ?? a.regime?.grid?.stopLowerPrice
  const stopHi = a.stops?.upperPrice ?? a.regime?.grid?.stopUpperPrice
  if (stopLo && stopHi) rows.push(['Stops', stopLo + ' / ' + stopHi])
  // the level's name, as the web's ReviewModal shows it ('standard-hype' is "Standard")
  rows.push(['USDC buffer', pctOf(p.bufferBps)], ['Safety level', isNum(p.bufferBps) && a.preset ? cap(a.preset.replace(/-hype$/, '')) : undefined], ['Current mode', a.regime?.mode ? cap(a.regime.mode) : undefined])
  let preset = '--'
  if (a.strategyId === 'futures-dca' && isNum(p.stepBps) && isNum(p.takeProfitBps)) preset = p.stepBps / 100 + '%/' + p.takeProfitBps / 100 + '%'
  else if (grid) preset = grid.lowerPrice + ' - ' + grid.upperPrice
  else if (isNum(p.bufferBps)) preset = p.bufferBps / 100 + '% buffer'
  const [label, note] = STATE[a.state] ?? [cap(a.state), '']
  const held = a.heldReason ? (HELD[a.heldReason] ?? a.heldReason.replace(/_/g, ' ')) : null
  const rounds = (a.dca?.rounds ?? []).map((r) => ['#' + r.roundNo, RESULT[r.result] ?? cap(r.result.replace(/_/g, ' ')), r.netMicro ? (Number(r.netMicro) < 0 ? '-$' : '+$') + Math.abs(Number(r.netMicro) / 1e6).toFixed(2) : '--', shortTime(r.openedAt), shortTime(r.closedAt)])
  const card = agentCard(a, demo)
  return {
    id: a.agentId,
    strat: STRAT[a.strategyId] ?? 'grid',
    market: bare(a.market),
    side: sideOf,
    lev: isNum(p.leverage) ? p.leverage : 1,
    preset,
    invest: Number(a.depositedMicro) / 1e6,
    eq: a.equityMicro && /^-?\d+$/.test(a.equityMicro) ? Number(a.equityMicro) / 1e6 : Number(a.depositedMicro) / 1e6,
    eqKnown: !!(a.equityMicro && /^-?\d+$/.test(a.equityMicro)),
    started: shortTime(a.startedAt),
    runtime: runTime(a) ?? '--',
    liq: '--',
    status: a.state === 'paused' ? 'paused' : 'running',
    stateText: label,
    stateNote: held ? note + ' (' + held + ')' : note,
    state: a.state,
    key: shortKey(a.agentKey),
    line: acts[0]?.text ?? '',
    asOf: ago(a.valuationAt ?? a.asOf),
    settings: rows.filter((r): r is [string, string] => typeof r[1] === 'string' && r[1] !== ''),
    rounds,
    orders: [] as string[][],
    activity: acts.map((e) => [e.text, ago(e.t), e.signature ? shortKey(e.signature) : '']),
    pnlKnown: !!pnl,
    ro: !demo,
    src: a,
    card,
  }
}
