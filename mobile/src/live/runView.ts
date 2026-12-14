// A running agent's read-only page in the app, the data part: what the web's public run page shows
// (web/components/PublicRunView.tsx, PublicRunTables.tsx, RunFundingTab.tsx, web/lib/agent/runFunding.ts,
// carrySpot.ts, dca.ts dcaLevels, design/GridChart.tsx fillMarks), ported as plain functions over the plane's public
// agent view and the owner's public Phoenix account (GET /api/account?owner=&part=snapshot|trades|funding).
// Display only: nothing here reaches a transaction. Type imports only, so Node can test it (scripts/check-run-view.mts).

export interface RunLike {
  strategyId: string
  market: string
  state: string
  startedAt?: string | null
  stoppedAt?: string | null
  side?: string | null
  range?: { lowerPrice: string; upperPrice: string; gridCount: number } | null
  dca?: {
    side?: string
    roundPhase?: string
    basisPrice?: string | null
    takeProfitPrice?: string | null
    stopLossPrice?: string | null
    adds?: { k: number; price: string; filled?: boolean }[]
    rounds?: { roundNo: number; openSignature?: string | null }[]
    firstOpenSignature?: string | null
    firstEntryPrice?: string | number | null
  } | null
  regime?: {
    mode?: string
    grid?: { lowerPrice: string; upperPrice: string; gridCount?: number } | null
    lastSwitch?: { to?: string; at?: string } | null
  } | null
  swap?: { phase?: string; remaining?: string; receiptMismatch?: boolean } | null
}
export interface SnapPosition {
  symbol: string
  side: string
  size: string
  entryPrice: string
  markPrice: string
  unrealizedPnlMicro: string
  liquidationPrice: string | null
  leverage: string | null
}
export interface SnapOrder {
  symbol: string
  side: string
  price: string
  size: string
  filled?: string
  reduceOnly?: boolean
}
export interface Snap {
  positions: SnapPosition[]
  orders?: SnapOrder[] | null
  collateral?: { symbol: string; size: number; mark: number }[]
}
export interface ActivityItem {
  t: string
  kind: string
  text: string
  signature?: string | null
}
export interface FillItem {
  symbol?: unknown
  time?: unknown
  signature?: unknown
  fields?: Record<string, unknown>
}
export interface FundingRow {
  symbol: string
  text: string
  time: string | number | null
  signature: string | null
  fields?: Record<string, string | number | boolean | null | undefined>
}
export interface FundingPage {
  items: FundingRow[]
  nextCursor: string | null
}

const num = (v: unknown) => (v == null || v === '' ? NaN : Number(v))
export const sameMarket = (s: unknown, market: string) =>
  String(s ?? '')
    .replace(/-PERP$/i, '')
    .toUpperCase() === market.toUpperCase()
const samePrice = (a: unknown, b: unknown) => Math.abs(num(a) - num(b)) <= Math.max(1e-9, Math.abs(num(b)) * 1e-6)
export const ended = (a: Pick<RunLike, 'state' | 'stoppedAt'>) => a.state === 'stopped' || !!a.stoppedAt

/** The perp position of the run's market in the owner's main account, or null. */
export function runPosition(snap: Snap | null | undefined, market: string): SnapPosition | null {
  return snap?.positions.find((p) => sameMarket(p.symbol, market)) ?? null
}

/** The owner's resting orders in the run's market, highest price first. */
export function runOrders(snap: Snap | null | undefined, market: string): SnapOrder[] | null {
  if (!snap || !Array.isArray(snap.orders)) return null
  return snap.orders.filter((o) => sameMarket(o.symbol, market)).sort((x, y) => num(y.price) - num(x.price))
}

function gridRange(a: RunLike) {
  const r = a.range ?? a.regime?.grid
  return r ? ([num(r.lowerPrice), num(r.upperPrice)] as const) : null
}

/** What an open order is for, from the agent's own plan (the web's orderLabel). */
export function orderLabel(a: RunLike, o: Pick<SnapOrder, 'price' | 'reduceOnly'>): string {
  const add = a.dca?.adds?.find((x) => !x.filled && samePrice(o.price, x.price))
  if (add) return 'DCA add ' + add.k
  if (a.dca && samePrice(o.price, a.dca.takeProfitPrice)) return 'Take profit'
  const range = gridRange(a)
  const p = num(o.price)
  if (range && p >= range[0] * 0.999 && p <= range[1] * 1.001) return 'Grid level'
  return o.reduceOnly ? 'Reduce only' : 'Limit'
}

export type RunActivityRow =
  | { t: string; type: 'event'; label: string; text: string; signature: string | null; repeats: number }
  | {
      t: string
      type: 'fill'
      label: string
      side: string
      size: string
      price: string
      fee: number
      realized: number
      liquidity: string
      signature: string | null
    }

const KINDS: Record<string, string> = {
  deployed: 'Deployed',
  opened: 'Opened',
  rebalanced: 'Rebalance',
  funding_paid: 'Funding',
  exited: 'Exited',
  grid_fill: 'Grid fill',
  regime_switch: 'Mode switch',
  paused: 'Paused',
  resumed: 'Resumed',
  stopped: 'Stopped',
  withdrawn: 'Withdrawn',
  revoked: 'Revoked',
  held: 'Held',
  error: 'Error',
  swapped: 'Swap',
}
const kindLabel = (k: string) => KINDS[k] ?? (k ? k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, ' ') : 'Event')

function fillLabel(a: RunLike, f: FillItem): string {
  const sig = typeof f.signature === 'string' ? f.signature : null
  const round = sig ? a.dca?.rounds?.find((r) => r.openSignature === sig) : undefined
  if (round) return 'Round ' + round.roundNo + ' open'
  const add = a.dca?.adds?.find((x) => x.filled && samePrice(f.fields?.price, x.price))
  if (add) return 'DCA add ' + add.k
  if (a.dca && samePrice(f.fields?.price, a.dca.takeProfitPrice)) return 'Take profit'
  if (a.strategyId === 'grid' || a.regime?.mode === 'grid') return 'Grid fill'
  return num(f.fields?.realizedPnl) ? 'Close' : 'Fill'
}

/**
 * The run's activity, newest first (the web's runActivity): the plane's events plus the account's fills in this market
 * during the run. A fill whose transaction already has a plane event is shown once, as the event; repeated identical
 * events in a row collapse into one row with a count.
 */
export function runActivity(a: RunLike, events: readonly ActivityItem[], fills: readonly FillItem[]): RunActivityRow[] {
  const start = a.startedAt ? Date.parse(a.startedAt) : NaN
  const end = a.stoppedAt ? Date.parse(a.stoppedAt) : Infinity
  const signed = new Set(events.flatMap((e) => (e.signature ? [e.signature] : [])))
  const rows: RunActivityRow[] = events.map((e) => ({
    t: e.t,
    type: 'event',
    label: kindLabel(e.kind),
    text: e.text,
    signature: e.signature ?? null,
    repeats: 1,
  }))
  for (const f of fills) {
    const t = typeof f.time === 'string' ? f.time : ''
    const at = Date.parse(t)
    const sig = typeof f.signature === 'string' ? f.signature : null
    if (!sameMarket(f.symbol, a.market) || !(at >= start && at <= end) || (sig && signed.has(sig))) continue
    const side = String(f.fields?.side ?? '').toLowerCase()
    if (!/^(buy|sell)$/.test(side) || !(num(f.fields?.price) > 0) || !(num(f.fields?.size) > 0)) continue
    rows.push({
      t: new Date(at).toISOString(),
      type: 'fill',
      label: fillLabel(a, f),
      side,
      size: String(f.fields?.size),
      price: String(f.fields?.price),
      fee: num(f.fields?.fee),
      realized: num(f.fields?.realizedPnl),
      liquidity: String(f.fields?.liquidity ?? ''),
      signature: sig,
    })
  }
  rows.sort((x, y) => Date.parse(y.t) - Date.parse(x.t))
  const out: RunActivityRow[] = []
  for (const r of rows) {
    const last = out[out.length - 1]
    if (
      r.type === 'event' &&
      !r.signature &&
      last?.type === 'event' &&
      !last.signature &&
      last.label === r.label &&
      last.text === r.text
    ) {
      out[out.length - 1] = { ...last, repeats: last.repeats + 1 }
    } else out.push(r)
  }
  return out
}

/** Milliseconds since the epoch (Phoenix sends ISO strings; milliseconds and seconds are accepted too). */
export function fundingTime(value: FundingRow['time']): number {
  if (value == null || value === '') return NaN
  const n = typeof value === 'number' ? value : /^\d+(\.\d+)?$/.test(value) ? Number(value) : NaN
  if (Number.isFinite(n)) return n < 1e12 ? n * 1000 : n
  return Date.parse(String(value))
}

/** Whether a page reached rows older than the run's start, so older pages hold nothing for this run. */
export function pastRunStart(page: FundingPage, startedAt?: string | null): boolean {
  const start = startedAt ? Date.parse(startedAt) : NaN
  return Number.isFinite(start) && page.items.some((r) => fundingTime(r.time) < start)
}

export interface RunFunding {
  rows: FundingRow[]
  total: number
  received: number
  paid: number
  complete: boolean
}

/** The payments of this run's market inside its window, newest first, and their sum (the web's runFunding). */
export function runFunding(
  pages: readonly FundingPage[],
  run: Pick<RunLike, 'market' | 'startedAt' | 'stoppedAt'>,
  complete: boolean,
): RunFunding {
  const start = run.startedAt ? Date.parse(run.startedAt) : -Infinity
  const end = run.stoppedAt ? Date.parse(run.stoppedAt) : Infinity
  const seen = new Set<string>()
  const rows: FundingRow[] = []
  for (const page of pages) {
    for (const r of page.items) {
      const t = fundingTime(r.time)
      if (!sameMarket(String(r.symbol ?? ''), run.market) || !Number.isFinite(t) || t < start || t > end) continue
      const key = t + ':' + r.symbol + ':' + String(r.fields?.payment ?? r.text)
      if (seen.has(key)) continue
      seen.add(key)
      rows.push(r)
    }
  }
  rows.sort((a, b) => fundingTime(b.time) - fundingTime(a.time))
  let received = 0
  let paid = 0
  for (const r of rows) {
    const p = Number(r.fields?.payment)
    if (!Number.isFinite(p)) continue
    if (p > 0) received += p
    else paid += p
  }
  return { rows, total: received + paid, received, paid, complete }
}

// "Swapped 7.23 USDC for 0.00500123 wETH of spot collateral." A swap back reads "... back to USDC".
const SWAP_IN = /^Swapped ([0-9]+(?:\.[0-9]+)?) USDC for ([0-9]+(?:\.[0-9]+)?) (\S+) of spot collateral/

/** The price per token of the newest swap in among these items, or null (the web's swapInPrice). */
export function swapInPrice(items: readonly ActivityItem[]): number | null {
  const hits = items
    .filter((i) => i.kind === 'swapped' && SWAP_IN.test(i.text))
    .sort((x, y) => Date.parse(y.t) - Date.parse(x.t))
  const m = hits[0] ? SWAP_IN.exec(hits[0].text) : null
  if (!m) return null
  const usdc = Number(m[1])
  const base = Number(m[2])
  return usdc > 0 && base > 0 ? usdc / base : null
}

/** True when the agent runs the Arbitrage legs now (Smart Switch only in its Arbitrage mode). */
export const carryActive = (a: RunLike) =>
  !ended(a) && (a.strategyId === 'neutral-carry' || (a.strategyId === 'regime' && a.regime?.mode === 'carry'))

/** Since when the current carry leg runs: Smart Switch's last switch into carry, else the run's start. */
export const carrySince = (a: RunLike): string | null =>
  a.regime?.lastSwitch?.to === 'carry' && a.regime.lastSwitch.at ? a.regime.lastSwitch.at : (a.startedAt ?? null)

const SPOT_SYMBOL: Record<string, string> = { SOL: 'SOL', BTC: 'cbBTC', ETH: 'wETH', HYPE: 'wHYPE' }

/** The spot leg an active Arbitrage holds: the verified swap record's size and, when read, the price its swap paid. */
export function spotLeg(
  a: RunLike,
  entry: number | null,
): { symbol: string; size: number; entry: number | null } | null {
  if (!carryActive(a) || !SPOT_SYMBOL[a.market] || a.swap?.receiptMismatch) return null
  const size = Number(a.swap?.remaining)
  if (!(Number.isFinite(size) && size > 0)) return null
  return { symbol: SPOT_SYMBOL[a.market]!, size, entry: entry !== null && entry > 0 ? entry : null }
}

export interface ChartLevel {
  price: number
  title: string
  color: string
  dashed?: boolean
}

/**
 * The price levels the web's run chart draws: a Futures DCA round's average entry, its adds, take profit and stop loss;
 * a grid's bounds and its resting orders; the open position's entry and liquidation; an Arbitrage spot leg's entry.
 */
export function runLevels(
  a: RunLike,
  pos: SnapPosition | null,
  orders: readonly SnapOrder[] | null,
  spotEntry: number | null,
): ChartLevel[] {
  if (ended(a)) return []
  const out: ChartLevel[] = []
  const d = a.dca
  if (d && d.roundPhase !== 'idle') {
    const addColor = (d.side ?? a.side) === 'short' ? '#a3545b' : '#358763'
    if (num(d.basisPrice) > 0) out.push({ price: num(d.basisPrice), title: 'Avg', color: '#d9dde1' })
    ;(d.adds ?? []).forEach((x, i) => {
      if (num(x.price) > 0)
        out.push({ price: num(x.price), title: 'DCA ' + (i + 1), color: x.filled ? '#7a8288' : addColor })
    })
    if (num(d.takeProfitPrice) > 0) out.push({ price: num(d.takeProfitPrice), title: 'TP', color: '#2FD48C' })
    if (num(d.stopLossPrice) > 0) out.push({ price: num(d.stopLossPrice), title: 'SL', color: '#E5484D' })
  } else {
    const r = a.range ?? a.regime?.grid
    if (r)
      [r.lowerPrice, r.upperPrice].forEach(
        (p, i) =>
          num(p) > 0 && out.push({ price: num(p), title: i ? 'Upper' : 'Lower', color: '#8394a1', dashed: true }),
      )
    if (a.strategyId === 'grid' || a.regime?.mode === 'grid') {
      for (const o of orders ?? []) {
        const p = num(o.price)
        const buy = o.side === 'buy' || o.side === 'bid'
        if (p > 0 && num(o.size) > 0 && (buy || o.side === 'sell' || o.side === 'ask'))
          out.push({ price: p, title: buy ? 'Buy' : 'Sell', color: buy ? '#2FD48C' : '#E5484D', dashed: true })
      }
    }
  }
  if (pos && !d) {
    if (num(pos.entryPrice) > 0)
      out.push({
        price: num(pos.entryPrice),
        title: pos.side === 'short' ? 'Short' : 'Long',
        color: '#d9dde1',
      })
  }
  if (pos && num(pos.liquidationPrice) > 0)
    out.push({ price: num(pos.liquidationPrice), title: 'Liq', color: '#F2A93B', dashed: true })
  if (spotEntry !== null && spotEntry > 0) out.push({ price: spotEntry, title: 'Spot', color: '#86DC57', dashed: true })
  return out
}

export interface FillMark {
  time: number
  side: 'buy' | 'sell'
  price: number
}

/** The account's fills in this market during the run, as chart marks (seconds; the web's fillMarks, run window). */
export function runFillMarks(a: RunLike, fills: readonly FillItem[]): FillMark[] {
  const start = a.startedAt ? Date.parse(a.startedAt) / 1000 : -Infinity
  const end = a.stoppedAt ? Date.parse(a.stoppedAt) / 1000 : Infinity
  return fills.flatMap((f) => {
    if (!sameMarket(f.symbol, a.market)) return []
    const side = String(f.fields?.side ?? '').toLowerCase()
    const s = /^(buy|long|bid)/.test(side) ? 'buy' : /^(sell|short|ask)/.test(side) ? 'sell' : null
    const price = num(f.fields?.price)
    const t = typeof f.time === 'string' ? Date.parse(f.time) / 1000 : num(f.time)
    return s && price > 0 && Number.isFinite(t) && t >= start && t <= end
      ? [{ time: t, side: s, price } as FillMark]
      : []
  })
}

/** Round one's opening transaction and the side its fill took (the web's dcaFirstOpen, firstEntry.ts). */
export function dcaFirstOpen(a: RunLike): { signature: string; side: 'buy' | 'sell' } | null {
  const d = a.dca
  const signature = d?.rounds?.find((r) => r.roundNo === 1)?.openSignature ?? d?.firstOpenSignature ?? null
  const side = d?.side ?? a.side
  if (!d || !signature || (side !== 'long' && side !== 'short')) return null
  return { signature, side: side === 'short' ? 'sell' : 'buy' }
}

/**
 * A Futures DCA run's entry price for its share card (the web's readFirstEntry): the taker fill that opened the
 * position from flat in round one's opening transaction, or null when these fills do not hold it.
 */
export function dcaFirstEntry(a: RunLike, fills: readonly FillItem[]): number | null {
  const open = dcaFirstOpen(a)
  if (!open) return null
  for (const f of fills) {
    if (f.signature !== open.signature || !sameMarket(f.symbol, a.market)) continue
    if (
      String(f.fields?.side ?? '').toLowerCase() !== open.side ||
      f.fields?.liquidity !== 'taker' ||
      f.fields?.openedFromFlat !== true
    )
      continue
    const p = num(f.fields?.price)
    return p > 0 ? p : null
  }
  return null
}
