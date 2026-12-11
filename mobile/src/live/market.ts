// Live market data for the compiled prototype: Phoenix tickers, order book, candles and funding,
// and CoinGecko spot, all read through the web app's public routes (./api). The prototype's
// logic calls the helpers below in place of its fixtures (patched in by scripts/compile-design.mjs).
// Polling, not streaming: React Native's fetch has no streaming body. Polling stops while the app
// is in the background and while nothing is subscribed.

import { AppState, type AppStateStatus } from 'react-native'

import { getData, getPublic } from './api'

export type Sym = 'SOL' | 'BTC' | 'ETH' | 'HYPE'
export const SYMS: readonly Sym[] = ['SOL', 'BTC', 'ETH', 'HYPE']
export type Status = 'loading' | 'live' | 'stale' | 'error'

export interface Bar {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}
interface Ticker {
  symbol: string
  markPrice: number
  change24hPct: number
  volume24hUsd: number
  openInterestUsd: number
  fundingHourlyPct: number
  timestampMs: number
}
interface MarketMeta {
  symbol: string
  name: string
  logo: string | null
  maxLeverage: number
  lotDecimals: number
  tickSize?: number | null
  price: number
  change24hPct: number
  volume24hUsd: number
  openInterestUsd: number
  fundingHourlyPct: number
}
interface Level {
  price: number
  size: number
}
interface Series {
  bars: Bar[]
  spot: Bar[] | null
  pool: string | null
  spotMissing: string | null
  at: number
}

/** The design's timeframe chips and the routes' timeframes. */
const TF: Record<string, string> = { '15m': '15m', '1H': '1h', '4H': '4h', '1D': '1d' }
const TF_SEC: Record<string, number> = { '15m': 900, '1h': 3600, '4h': 14400, '1d': 86400 }

const TICKERS_MS = 5_000
const BOOK_MS = 2_000
const SPOT_MS = 30_000
const FUNDING_MS = 60_000
const MARKETS_MS = 600_000
/** The Trade market list and the prices of markets without a ticker (the markets route caches 5 s). */
const MARKETS_POLL_MS = 10_000
/** Markets offered on Trade and Markets (the web offers 50; operator 2026-12-09: 20 on mobile first). */
const TRADE_COUNT = 20
const RETRY_MS = 5_000
const RUNNING_MS = 15_000
const CG_RETRY_MS = 10 * 60_000
/** Phoenix data older than this turns the screens to the design's stale state. */
const STALE_MS = 90_000
/** Failed ticker reads in a row before the design's "Can't reach the network" state. */
const ERROR_AFTER = 2
/** A CoinGecko pool with no trade for longer than this has no spot price on screen. */
const SPOT_MAX_AGE_MS = 60 * 60_000
/** Candles drawn on the price chart. */
export const CHART_BARS = 90

const st = {
  status: 'loading' as Status,
  version: 0,
  tickersAt: 0,
  tickersFails: 0,
  dataMs: 0,
  tickers: {} as Record<string, Ticker>,
  meta: {} as Record<string, MarketMeta>,
  tradeList: [] as string[],
  maxLev: {} as Partial<Record<Sym, number>>,
  spot: {} as Partial<Record<Sym, { price: number; timeMs: number; pool: string }>>,
  /** CoinGecko prices for the Trade markets beyond the four (GET /api/market/cg-prices). */
  cgPrices: {} as Record<string, { usd: number; timeMs: number }>,
  series: {} as Record<string, Series>,
  funding: {} as Partial<Record<Sym, { time: number; aprPct: number }[]>>,
  book: {} as Record<string, { bids: Level[]; asks: Level[] }>,
  /** Agents running or held per strategy and market, from the plane; null until read. */
  running: null as Record<string, number> | null,
}

// ------------------------------------------------------------------ formatting

const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n)
const signed = (n: number, dp: number) => (n >= 0 ? '+' : '-') + Math.abs(n).toFixed(dp)

/** `$48.2M` style, as the design writes volume and open interest. */
export function compactUsd(n: number): string {
  if (!isNum(n)) return '--'
  const a = Math.abs(n)
  if (a >= 1e9) return '$' + (n / 1e9).toFixed(1) + 'B'
  if (a >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M'
  if (a >= 1e3) return '$' + (n / 1e3).toFixed(1) + 'K'
  return '$' + n.toFixed(0)
}

const hhmm = (sec: number) => {
  const d = new Date(sec * 1000)
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
}

/** Copies the view values with every NaN or Infinity replaced by `--`, so a missing number never prints. */
export function dashNaN<T>(vals: T): T {
  const walk = (x: unknown, depth: number): unknown => {
    if (typeof x === 'number') return Number.isFinite(x) ? x : '--'
    if (typeof x === 'string') return /NaN|Infinity/.test(x) ? '--' : x
    if (!x || typeof x !== 'object' || depth > 12) return x
    if (Array.isArray(x)) return x.map((y) => walk(y, depth + 1))
    if (Object.getPrototypeOf(x) !== Object.prototype || '$$typeof' in x) return x
    const o: Record<string, unknown> = {}
    for (const [k, y] of Object.entries(x)) o[k] = typeof y === 'function' ? y : walk(y, depth + 1)
    return o
  }
  const out = vals as unknown as Record<string, unknown>
  if (!out || typeof out !== 'object' || !('v' in out)) return vals
  return { ...out, v: walk(out.v, 0) } as T
}

// ------------------------------------------------------------------ the prototype's market table

type Row = Record<string, unknown> & { dp: number; sdp: number }
let MK: Record<string, Row> | null = null
let ICONS: Record<string, string> | null = null

const isAgentSym = (s: string): s is Sym => (SYMS as readonly string[]).includes(s)
/** The four agent markets first, then the Trade list. */
function allSymbols(): string[] {
  return [...SYMS, ...st.tradeList.filter((s) => !isAgentSym(s))]
}
/** Markets the Trade picker and the Markets list show: the live list, or the given fallback until it loads. */
/** Price decimals the app shows for a market (the prototype's table, Phoenix's tick for the others). */
export function priceDecimals(sym: string): number {
  const d = MK?.[sym]?.dp
  return typeof d === 'number' ? d : 2
}
export function tradeSymbols(fallback: string[]): string[] {
  return st.tradeList.length ? allSymbols() : fallback
}
const markOf = (s: string): number => st.tickers[s]?.markPrice ?? st.meta[s]?.price ?? NaN

/** Takes the prototype's MK table and blanks every live field, so no fixture value is ever shown. */
export function bindMarketTable(mk: Record<string, Row>, icons?: Record<string, string>) {
  MK = mk
  ICONS = icons ?? null
  for (const s of SYMS) {
    const m = mk[s]
    if (!m) continue
    Object.assign(m, { mark: NaN, spot: NaN, chg: NaN, fund: NaN, hi: NaN, lo: NaN, vol: '--', oi: '--', perf: ['--', '--', '--', '--', '--'] })
  }
}

function spotPrice(s: string): number {
  // the four agent markets: their Solana pool (the same series the charts draw); the others: CoinGecko's price
  const p = isAgentSym(s) ? st.spot[s] : undefined
  if (p) return Date.now() - p.timeMs <= SPOT_MAX_AGE_MS ? p.price : NaN
  const c = st.cgPrices[s]
  return c && Date.now() - c.timeMs <= SPOT_MAX_AGE_MS ? c.usd : NaN
}

function closeDaysAgo(bars: Bar[], days: number): number {
  if (!bars.length) return NaN
  const want = bars[bars.length - 1].time - days * 86400
  const b = bars.find((x) => x.time === want)
  return b ? b.close : NaN
}

/** Price decimals from Phoenix's tick (micro-USDC per base lot): step = tickSize x 10^lotDecimals / 1e6. */
function priceDp(meta: MarketMeta): number {
  const step = (meta.tickSize ?? 0) * Math.pow(10, meta.lotDecimals) / 1e6
  return step > 0 && step < 1 ? Math.min(8, Math.ceil(-Math.log10(step) - 1e-9)) : 0
}

function syncTable() {
  if (!MK) return
  for (const s of allSymbols()) {
    const meta = st.meta[s]
    if (!MK[s] && meta) {
      MK[s] = { name: meta.name, dp: priceDp(meta), sdp: Math.max(0, meta.lotDecimals), max: meta.maxLeverage, mark: NaN, spot: NaN, chg: NaN, fund: NaN, hi: NaN, lo: NaN, vol: '--', oi: '--', perf: ['--', '--', '--', '--', '--'] }
    }
    if (ICONS && !ICONS[s] && meta?.logo) ICONS[s] = meta.logo
    const m = MK[s]
    const t = st.tickers[s]
    if (!m) continue
    if (t) Object.assign(m, { mark: t.markPrice, chg: t.change24hPct, fund: t.fundingHourlyPct, vol: compactUsd(t.volume24hUsd), oi: compactUsd(t.openInterestUsd) })
    else if (meta) Object.assign(m, { mark: meta.price, chg: meta.change24hPct, fund: meta.fundingHourlyPct, vol: compactUsd(meta.volume24hUsd), oi: compactUsd(meta.openInterestUsd) })
    m.spot = spotPrice(s)
    if (isAgentSym(s) && isNum(st.maxLev[s])) m.max = st.maxLev[s]
    else if (meta && isNum(meta.maxLeverage)) m.max = meta.maxLeverage
    const h1 = st.series[`${s}:1h`]?.bars ?? []
    if (h1.length) {
      const from = h1[h1.length - 1].time - 23 * 3600
      const day = h1.filter((b) => b.time >= from)
      m.hi = Math.max(...day.map((b) => b.high))
      m.lo = Math.min(...day.map((b) => b.low))
    }
    const d1 = st.series[`${s}:1d`]?.bars ?? []
    const mark = markOf(s)
    const chg24 = t ? t.change24hPct : meta ? meta.change24hPct : NaN
    const perf = (days: number) => {
      const c = closeDaysAgo(d1, days)
      return isNum(c) && isNum(mark) ? signed((mark / c - 1) * 100, 1) + '%' : '--'
    }
    m.perf = [isNum(chg24) ? signed(chg24, 1) + '%' : '--', perf(7), perf(30), perf(90), perf(365)]
  }
}

/** The prototype's `mkt()`: live values, no motion. */
export function liveMkt(mk: Record<string, Row>, sym: string) {
  const m = mk[sym] as Record<string, number>
  return { mark: m.mark, spot: m.spot, bps: ((m.mark - m.spot) / m.spot) * 10000, chg: m.chg, fund: m.fund }
}

// ------------------------------------------------------------------ helpers the logic calls

/** Seconds until the next hourly funding settlement (Phoenix settles on the hour). */
export function secsToNextHour(): number {
  const now = Date.now()
  return Math.max(0, Math.ceil((3600_000 - (now % 3600_000)) / 1000) % 3600)
}

/** Six order book levels a side, in the design's row shape. */
export function liveBook(sym: string, px: (n: number) => string, sz: (n: number) => string) {
  const b = st.book[sym]
  const empty = () => Array.from({ length: 6 }, () => ({ p: '--', z: '--', w: '0' }))
  if (!b) return { asks: empty(), bids: empty() }
  const rows = (levels: Level[]) => {
    const mx = Math.max(0, ...levels.map((l) => l.size)) || 1
    return levels.map((l) => ({ p: px(l.price), z: sz(l.size), w: ((l.size / mx) * 100).toFixed(0) }))
  }
  const asks = [...b.asks].sort((x, y) => x.price - y.price).slice(0, 6)
  const bids = [...b.bids].sort((x, y) => y.price - x.price).slice(0, 6)
  return { asks: rows(asks).reverse(), bids: rows(bids) }
}

/** Bid share of the size on the six levels a side shown, in percent. */
export function liveBookRatio(sym: string): number {
  const b = st.book[sym]
  if (!b) return NaN
  const sum = (levels: Level[]) => levels.slice(0, 6).reduce((x, l) => x + l.size, 0)
  const bid = sum([...b.bids].sort((x, y) => y.price - x.price))
  const ask = sum([...b.asks].sort((x, y) => x.price - y.price))
  return bid + ask > 0 ? (bid / (bid + ask)) * 100 : NaN
}

/** The last six hourly funding rates, newest first, as "Rate per hour". */
export function liveFundingRows(sym: string) {
  const pts = st.funding[sym as Sym]
  if (!pts || !pts.length) return Array.from({ length: 6 }, () => ({ tm: '--', f: '--', c: '' }))
  return pts
    .slice(-6)
    .reverse()
    .map((p) => {
      const f = p.aprPct / 8760
      return { tm: hhmm(Math.round(p.time / 3600) * 3600), f: signed(f, 4) + '%', c: f >= 0 ? '' : 'negt' }
    })
}

/** Phoenix mark against CoinGecko spot per hour, joined by bar time; a missing spot bar is a gap. */
export function basisSeries(sym: string): { time: number; bps: number | null }[] {
  const s = st.series[`${sym}:1h`]
  if (!s || !s.bars.length || !s.spot) return []
  const sp = new Map(s.spot.map((b) => [b.time, b.close]))
  return s.bars.map((b) => {
    const c = sp.get(b.time)
    return { time: b.time, bps: c ? ((b.close - c) / c) * 10000 : null }
  })
}

export function liveBasisStats(sym: string) {
  const pts = basisSeries(sym)
  const none = { avg24: '--', avg7: '--', widest: '--' }
  if (!pts.length) return none
  const last = pts[pts.length - 1].time
  const within = (h: number) => pts.filter((p) => p.time > last - h * 3600 && p.bps !== null).map((p) => p.bps as number)
  const fmt = (x: number) => signed(x, 1) + ' bps'
  const mean = (xs: number[]) => (xs.length ? fmt(xs.reduce((a, b) => a + b, 0) / xs.length) : '--')
  const w7 = within(168)
  const widest = w7.length ? w7.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a)) : NaN
  return { avg24: mean(within(24)), avg7: mean(w7), widest: isNum(widest) ? fmt(widest) : '--' }
}

/** "2 min ago" for the stale banner, from Phoenix's data time. */
export function liveAgeText(): string {
  const t = st.dataMs || st.tickersAt
  if (!t) return '--'
  const sec = Math.max(1, Math.floor((Date.now() - t) / 1000))
  return sec < 60 ? sec + ' s ago' : Math.floor(sec / 60) + ' min ago'
}

/** The error card's second line: only true when prices were loaded before. */
export function liveErrorText(): string {
  return st.tickersAt ? 'Showing prices from ' + liveAgeText() + '.' : ''
}

export interface ChartData {
  mark: Bar[]
  spot: Map<number, number>
  pool: string | null
  spotMissing: string | null
  spotTime: number | null
  tf: string
}

/** The last CHART_BARS candles of the selected timeframe; the open candle closes at the live mark. */
export function chartSeries(sym: string, tfChip: string): ChartData | null {
  const tf = TF[tfChip] ?? '1h'
  const s = st.series[`${sym}:${tf}`]
  if (!s || !s.bars.length) return null
  const mark = s.bars.slice(-CHART_BARS).map((b) => ({ ...b }))
  const live = markOf(sym)
  const lastBar = mark[mark.length - 1]
  if (isNum(live) && lastBar.time + TF_SEC[tf] > Date.now() / 1000) {
    lastBar.close = live
    lastBar.high = Math.max(lastBar.high, live)
    lastBar.low = Math.min(lastBar.low, live)
  }
  const spot = new Map((s.spot ?? []).map((b) => [b.time, b.close]))
  // the time of the latest CoinGecko observation (1m), not the open of the last chart bar
  const obs = st.spot[sym as Sym]
  const spotTime = obs ? Math.floor(obs.timeMs / 1000) : s.spot && s.spot.length ? s.spot[s.spot.length - 1].time : null
  return { mark, spot, pool: s.pool, spotMissing: s.spotMissing, spotTime, tf }
}

/**
 * The average Phoenix funding over the last `hours` hourly settlements, in % a year (history, not a forecast); NaN until
 * at least 90 % of those hours are read. The hire page's 3d, 7d and 30d figures.
 */
export function fundingAvgApr(sym: string, hours: number): number {
  const pts = st.funding[sym as Sym] ?? []
  if (pts.length < Math.ceil(hours * 0.9)) return NaN
  const last = pts.slice(-hours)
  return last.reduce((a, p) => a + p.aprPct, 0) / last.length
}

export function fundingSeries(sym: string): number[] {
  return (st.funding[sym as Sym] ?? []).slice(-24).map((p) => p.aprPct / 8760)
}

export function marketVersion() {
  return st.version
}

// ------------------------------------------------------------------ fetching

function bump() {
  st.version++
  syncTable()
}

async function fetchTickers() {
  try {
    const d = await getData<{ tickers: Ticker[] }>('/api/market/tickers')
    for (const t of d.tickers) st.tickers[t.symbol] = t
    st.tickersAt = Date.now()
    st.tickersFails = 0
    st.dataMs = Math.max(0, ...d.tickers.filter((t) => (SYMS as readonly string[]).includes(t.symbol)).map((t) => t.timestampMs || 0))
    bump()
  } catch {
    st.tickersFails++
  }
}

async function fetchMarkets() {
  const d = await getData<{ markets: MarketMeta[] }>('/api/market/markets')
  for (const x of d.markets) if (typeof x.symbol === 'string' && /^[A-Za-z0-9]{1,16}$/.test(x.symbol)) st.meta[x.symbol] = x
  const others = d.markets.map((x) => x.symbol).filter((s) => st.meta[s] && !isAgentSym(s))
  st.tradeList = [...SYMS, ...others].slice(0, TRADE_COUNT)
  for (const m of d.markets) if ((SYMS as readonly string[]).includes(m.symbol) && isNum(m.maxLeverage)) st.maxLev[m.symbol as Sym] = m.maxLeverage
  bump()
}

async function fetchCgPrices() {
  try {
    const d = await getData<{ prices: Record<string, { usd: number; updatedAt: string | null }> }>('/api/market/cg-prices')
    for (const [sym, p] of Object.entries(d.prices ?? {})) {
      const t = p.updatedAt ? Date.parse(p.updatedAt) : NaN
      if (isNum(p.usd) && p.usd > 0) st.cgPrices[sym] = { usd: p.usd, timeMs: Number.isFinite(t) ? t : Date.now() }
    }
    bump()
  } catch {
    // the route may not be deployed yet (404) or CoinGecko is down: try again in a while, spot shows --
    due['cg'] = Date.now() + CG_RETRY_MS
  }
}

async function fetchSpot(s: Sym) {
  const d = await getData<{ poolName: string; bars: Bar[] }>(`/api/market/spot/${s}?tf=1m`)
  const last = d.bars[d.bars.length - 1]
  if (last && isNum(last.close)) st.spot[s] = { price: last.close, timeMs: last.time * 1000, pool: d.poolName }
  bump()
}

async function fetchBook(s: string) {
  const d = await getData<{ bids: Level[]; asks: Level[] }>(`/api/market/orderbook/${s}?depth=6`)
  st.book[s] = { bids: d.bids, asks: d.asks }
  bump()
}

async function fetchCandles(s: string, tf: string) {
  const d = await getData<{ bars: Bar[]; spot: { poolName: string; bars: Bar[] } | null; spotMissing?: string }>(`/api/market/candles/${s}?tf=${tf}`)
  st.series[`${s}:${tf}`] = { bars: d.bars, spot: d.spot?.bars ?? null, pool: d.spot?.poolName ?? null, spotMissing: d.spotMissing ?? null, at: Date.now() }
  bump()
}

async function fetchRunning() {
  const d = await getPublic<{ strategyId: string; market: string; count: number }[]>('/api/agent/plane/marketplace/running')
  const out: Record<string, number> = {}
  const ids: string[] = []
  for (const r of d as { strategyId: string; market: string; count: number; agentIds?: string[] }[]) {
    if (isNum(r.count)) out[r.strategyId + ':' + r.market] = r.count
    for (const id of r.agentIds ?? []) if (typeof id === 'string' && /^ag_[A-Za-z0-9-]{8,64}$/.test(id)) ids.push(id)
  }
  st.running = out
  runIds = ids
  bump()
}

/** Agents running on the plane for one strategy and market (the marketplace card's Running). */
export function liveRunning(strategyId: string, market: string): number {
  return st.running ? (st.running[strategyId + ':' + market] ?? 0) : NaN
}

// ------------------------------------------------------------------ public running agents (read only)

/** The plane's public agent view (GET /v1/agents/:id through the web proxy), the fields used here. */
export interface RunView {
  agentId: string
  state: string
  heldReason?: string | null
  strategyId: string
  market: string
  side?: string | null
  preset?: string | null
  agentKey?: string | null
  params: Record<string, unknown>
  range?: { lowerPrice: string; upperPrice: string; gridCount: number } | null
  stops?: { lowerPrice: string; upperPrice: string } | null
  startedAt?: string | null
  stoppedAt?: string | null
  depositedMicro: string
  equityMicro?: string | null
  pnlMicro?: string | null
  valuationAt?: string | null
  asOf: string
  dca?: { side?: string; rounds?: { roundNo: number; result: string; netMicro: string | null; openedAt: string; closedAt: string | null }[] } | null
  regime?: { mode?: string; grid?: { lowerPrice: string; upperPrice: string; gridCount: number; stopLowerPrice?: string; stopUpperPrice?: string } } | null
}
interface ActivityItem {
  t: string
  kind: string
  text: string
  signature?: string | null
}

const runs: Record<string, RunView> = {}
const runActivity: Record<string, ActivityItem[]> = {}
let runIds: string[] = []

async function fetchRun(id: string) {
  runs[id] = await getPublic<RunView>('/api/agent/plane/agents/' + encodeURIComponent(id))
  bump()
}

async function fetchRunActivity(id: string) {
  const d = await getPublic<{ items: ActivityItem[] }>('/api/agent/plane/agents/' + encodeURIComponent(id) + '/activity')
  runActivity[id] = d.items
  bump()
}

/** Running or held public agents, in the plane's order (the web's Running tab). */
export function liveRuns(): RunView[] {
  return runIds.map((id) => runs[id]).filter((a): a is RunView => !!a && (a.state === 'running' || a.state === 'held'))
}

const num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
const pctOf = (bps: unknown) => (num(bps) ? bps / 100 + '%' : undefined)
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

function dayTime(iso: string | null | undefined): string {
  const t = iso ? new Date(iso) : null
  if (!t || !Number.isFinite(t.getTime())) return '--'
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(t.getDate())}/${p(t.getMonth() + 1)} ${p(t.getHours())}:${p(t.getMinutes())}`
}

const shortKey = (k: string | null | undefined) => (k && k.length > 10 ? k.slice(0, 4) + '…' + k.slice(-4) : k || '--')

/** PnL as the web's pnlOf: from pnlMicro when the plane reports it, else equity minus investment. */
function runPnl(a: RunView): { pct: string; text: string; cls: string } {
  const base = Number(a.depositedMicro)
  let diff: number | null = null
  if (a.pnlMicro !== undefined) diff = a.pnlMicro !== null && /^-?\d+$/.test(a.pnlMicro) ? Number(a.pnlMicro) : null
  else if (a.equityMicro && /^-?\d+$/.test(a.equityMicro)) diff = Number(a.equityMicro) - base
  if (diff === null) return { pct: 'N/A', text: '', cls: '' }
  const sign = diff > 0 ? '+' : diff < 0 ? '-' : ''
  return {
    pct: base > 0 ? sign + Math.abs((diff / base) * 100).toFixed(2) + '%' : '--',
    text: sign + Math.abs(diff / 1e6).toFixed(2) + ' USDC',
    cls: diff > 0 ? 'pos' : diff < 0 ? 'negt' : '',
  }
}

/** The run card's tags and figures (the web's PublicRunCard). */
export function liveRunCard(a: RunView) {
  const p = a.params
  let short = ''
  let side = ''
  let sideCls = 'mutd'
  if (a.strategyId === 'futures-dca') {
    if (num(p.stepBps) && num(p.takeProfitBps)) short = p.stepBps / 100 + '%/' + p.takeProfitBps / 100 + '%'
    const s = a.side ?? a.dca?.side
    if (s) {
      side = s === 'short' ? 'Short' : 'Long'
      sideCls = s === 'short' ? 'dn' : 'up'
    }
  } else if (a.range) {
    short = a.range.lowerPrice + ' - ' + a.range.upperPrice
    side = a.range.gridCount + ' grids'
  } else if (num(p.bufferBps)) {
    short = p.bufferBps / 100 + '% buffer'
  }
  const pnl = runPnl(a)
  return {
    short,
    side,
    sideCls,
    lev: num(p.leverage) ? p.leverage + 'x' : '',
    pnl,
    invest: usdcText(a.depositedMicro) + ' USDC',
    runtime: a.startedAt ? span(Date.parse(a.stoppedAt ?? a.asOf) - Date.parse(a.startedAt)) : '--',
    state: cap(a.state),
  }
}

/** The deploy page's Manual fields for Copy, from the run's own settings. */
export function liveRunDeploy(a: RunView): Record<string, unknown> {
  const p = a.params
  const s = (x: unknown) => (num(x) ? String(x) : undefined)
  const out: Record<string, unknown> = {}
  if (num(p.leverage)) out.mLev = p.leverage
  if (a.strategyId === 'futures-dca') {
    Object.assign(out, { mStep: s(num(p.stepBps) ? p.stepBps / 100 : undefined), mTp: s(num(p.takeProfitBps) ? p.takeProfitBps / 100 : undefined), mAdds: s(p.adds), mSl: s(num(p.stopLossBps) ? p.stopLossBps / 100 : undefined), mScale: s(p.stepScalePct), mBaseW: s(p.baseWeight), mAddW: s(p.addWeight), dside: a.side ?? a.dca?.side ?? 'long' })
  } else if (a.strategyId === 'grid' && a.range) {
    Object.assign(out, { mLo: a.range.lowerPrice, mHi: a.range.upperPrice, mGrids: String(a.range.gridCount) })
    if (a.stops) Object.assign(out, { mStopOn: true, mStopLo: a.stops.lowerPrice, mStopHi: a.stops.upperPrice })
  } else if (num(p.bufferBps)) {
    out.mLevel = p.bufferBps >= 3000 ? 'conservative' : p.bufferBps <= 1200 ? 'efficient' : 'standard'
  }
  for (const k of Object.keys(out)) if (out[k] === undefined) delete out[k]
  return out
}

const RESULT: Record<string, string> = { take_profit: 'Take profit', stop_loss: 'Stop loss', open: 'Open' }

/**
 * A public run in the shape the prototype's agent dashboard reads (its AGENTS0 rows), plus `view`:
 * the read-only overrides (no controls, the plane's state, no claims about data not read here).
 */
export function liveRunAgent(id: string) {
  const a = runs[id]
  const acts = runActivity[id] ?? []
  if (!a) {
    return { pub: true, id, strat: 'grid', market: 'SOL', side: null, lev: 1, preset: '--', invest: NaN, eq: NaN, started: '--', runtime: '--', liq: '--', status: 'running', key: '--', line: '', asOf: '--', settings: [], rounds: [], orders: [], activity: [], src: null, view: { own: false, ro: true, liqNote: '', status: '--', statusNote: '', hasRounds: false, noRounds: false, hasOrders: false, noOrders: false } }
  }
  const c = liveRunCard(a)
  const p = a.params
  const grid = a.range ?? a.regime?.grid ?? null
  const rows: [string, string | undefined][] = [
    ['Side', (a.side ?? a.dca?.side) ? cap(String(a.side ?? a.dca?.side)) : undefined],
    ['Leverage', num(p.leverage) ? p.leverage + 'x' : undefined],
    ['Investment', c.invest],
  ]
  if (a.strategyId === 'futures-dca') {
    rows.push(['Price step', pctOf(p.stepBps)], ['Take profit', pctOf(p.takeProfitBps)], ['Add orders', num(p.adds) ? String(p.adds) : undefined], ['Stop loss', pctOf(p.stopLossBps)], ['Step scale', num(p.stepScalePct) ? p.stepScalePct / 100 + 'x' : undefined], ['Base / add weight', num(p.baseWeight) && num(p.addWeight) ? p.baseWeight + ' / ' + p.addWeight : undefined])
  }
  if (grid) rows.push(['Range', grid.lowerPrice + ' to ' + grid.upperPrice], ['Grid levels', String(grid.gridCount)])
  const stopLo = a.stops?.lowerPrice ?? a.regime?.grid?.stopLowerPrice
  const stopHi = a.stops?.upperPrice ?? a.regime?.grid?.stopUpperPrice
  if (stopLo && stopHi) rows.push(['Stops', stopLo + ' / ' + stopHi])
  rows.push(['USDC buffer', pctOf(p.bufferBps)], ['Safety level', num(p.bufferBps) && a.preset ? cap(a.preset.replace(/-hype$/i, '')) : undefined], ['Current mode', a.regime?.mode ? cap(a.regime.mode) : undefined])
  const rounds = (a.dca?.rounds ?? []).map((r) => ['#' + r.roundNo, RESULT[r.result] ?? cap(r.result.replace(/_/g, ' ')), r.netMicro ? (Number(r.netMicro) < 0 ? '-$' : '+$') + Math.abs(Number(r.netMicro) / 1e6).toFixed(2) : '--', dayTime(r.openedAt), dayTime(r.closedAt)])
  return {
    pub: true,
    id,
    strat: a.strategyId,
    market: a.market,
    side: a.side ?? a.dca?.side ?? null,
    lev: num(p.leverage) ? p.leverage : 1,
    preset: c.short || '--',
    invest: Number(a.depositedMicro) / 1e6,
    eq: a.equityMicro && /^-?\d+$/.test(a.equityMicro) ? Number(a.equityMicro) / 1e6 : NaN,
    started: dayTime(a.startedAt),
    runtime: c.runtime,
    liq: '--',
    status: a.state === 'running' ? 'running' : 'paused',
    key: shortKey(a.agentKey),
    line: acts[0]?.text ?? '',
    asOf: ago(a.valuationAt ?? a.asOf),
    settings: rows.filter((r): r is [string, string] => typeof r[1] === 'string' && r[1] !== ''),
    rounds,
    orders: [],
    activity: acts.map((e) => [e.text, ago(e.t), shortKey(e.signature)]),
    src: a,
    view: {
      own: false,
      ro: true,
      liqNote: '',
      status: c.state,
      statusNote: a.state === 'running' ? 'The agent is trading' : (a.heldReason ?? ''),
      // only what was read: no "nothing yet" or "no open orders" claim the plane did not make
      hasRounds: rounds.length > 0,
      noRounds: false,
      hasOrders: false,
      noOrders: false,
    },
  }
}

async function fetchFunding(s: Sym) {
  const d = await getData<{ points: { time: number; aprPct: number }[] }>(`/api/market/funding/${s}`)
  st.funding[s] = d.points
  bump()
}

// ------------------------------------------------------------------ schedule

const due: Record<string, number> = {}
const inflight = new Set<string>()

function every(key: string, ms: number, run: () => Promise<void>) {
  const now = Date.now()
  if (inflight.has(key) || (due[key] ?? 0) > now) return
  inflight.add(key)
  due[key] = now + ms
  run()
    .catch(() => {
      // a failed read is tried again soon, not at the end of its normal interval
      due[key] = Math.min(due[key], Date.now() + RETRY_MS)
    })
    .finally(() => {
      inflight.delete(key)
      tickStatus()
      if (running && st.version !== lastNotified) notify()
    })
}

let want: { detail: string | null; tf: string; book: string | null; agents: boolean; pubRun: string | null; clock: boolean; fund: string | null } = { detail: null, tf: '1h', book: null, agents: false, pubRun: null, clock: false, fund: null }
const asSym = (x: unknown): string | null => (typeof x === 'string' && (isAgentSym(x) || st.tradeList.includes(x)) ? x : null)

/** Which screen is on: the logic calls this after each update so only visible data is polled. */
export function wantMarket(s: { tab?: string; stack?: string[]; dsym?: string; tf?: string; sym?: string; pubRun?: string | null; strat?: string; dmkt?: string }) {
  const top = s.stack && s.stack.length ? s.stack[s.stack.length - 1] : null
  const next = {
    detail: top === 'detail' ? asSym(s.dsym) : null,
    tf: TF[s.tf ?? '1H'] ?? '1h',
    book: s.tab === 'trade' && !top ? asSym(s.sym) : null,
    agents: s.tab === 'agents' && !top,
    pubRun: top === 'dashboard' && s.pubRun ? s.pubRun : null,
    // Smart Switch's hire page counts down to the next 4h candle close
    clock: top === 'deploy' && s.strat === 'regime',
    // the hire page shows the market's funding averages (Arbitrage, Smart Switch)
    fund: top === 'deploy' ? asSym(s.dmkt) : null,
  }
  if (next.detail === want.detail && next.tf === want.tf && next.book === want.book && next.agents === want.agents && next.pubRun === want.pubRun && next.clock === want.clock && next.fund === want.fund) return
  want = next
  tick()
}

function tickStatus() {
  const prev = st.status
  if (!st.tickersAt) st.status = st.tickersFails ? 'error' : 'loading'
  else if (st.tickersFails >= ERROR_AFTER) st.status = 'error'
  else st.status = Date.now() - (st.dataMs || st.tickersAt) > STALE_MS ? 'stale' : 'live'
  if (st.status !== prev) st.version++
}

let lastNotified = -1
function tick() {
  if (!running) return
  every('tickers', TICKERS_MS, fetchTickers)
  every('markets', MARKETS_POLL_MS, fetchMarkets)
  for (const s of SYMS) every('spot:' + s, SPOT_MS, () => fetchSpot(s))
  if (st.tradeList.length) every('cg', SPOT_MS, fetchCgPrices)
  if (want.book) {
    const s = want.book
    every('book:' + s, BOOK_MS, () => fetchBook(s))
  }
  if (want.agents) {
    every('running', RUNNING_MS, fetchRunning)
    for (const id of runIds) every('run:' + id, RUNNING_MS, () => fetchRun(id))
  }
  if (want.pubRun) {
    const id = want.pubRun
    every('run:' + id, RUNNING_MS, () => fetchRun(id))
    every('act:' + id, RUNNING_MS, () => fetchRunActivity(id))
  }
  if (want.detail) {
    const s = want.detail
    every(`c:${s}:${want.tf}`, want.tf === '15m' ? 15_000 : 60_000, () => fetchCandles(s, want.tf))
    every(`c:${s}:1h`, 60_000, () => fetchCandles(s, '1h'))
    every(`c:${s}:1d`, MARKETS_MS, () => fetchCandles(s, '1d'))
    if (isAgentSym(s)) every('f:' + s, FUNDING_MS, () => fetchFunding(s))
  }
  if (want.fund && isAgentSym(want.fund)) {
    const s = want.fund
    every('f:' + s, FUNDING_MS, () => fetchFunding(s))
  }
  tickStatus()
  // The countdowns on Trade, the detail page and Smart Switch's hire page move every second; other
  // screens move on new data.
  if (st.version !== lastNotified || want.book || want.detail || want.clock) notify()
}

// ------------------------------------------------------------------ subscription

type Listener = (s: { status: Status; version: number }) => void
const listeners = new Set<Listener>()
let timer: ReturnType<typeof setInterval> | null = null
let running = false
let appSub: { remove(): void } | null = null

function notify() {
  lastNotified = st.version
  syncTable()
  const snap = { status: st.status, version: st.version }
  listeners.forEach((l) => l(snap))
}

function start() {
  if (running) return
  running = true
  timer = setInterval(tick, 1000)
  tick()
}

function stop() {
  running = false
  if (timer) clearInterval(timer)
  timer = null
}

function onAppState(next: AppStateStatus) {
  if (next === 'active' && listeners.size) start()
  else stop()
}

export function subscribeMarket(fn: Listener): () => void {
  listeners.add(fn)
  if (!appSub) appSub = AppState.addEventListener('change', onAppState)
  if (AppState.currentState !== 'background') start()
  return () => {
    listeners.delete(fn)
    if (!listeners.size) {
      stop()
      appSub?.remove()
      appSub = null
    }
  }
}

/** The design's Retry: refetch everything now. */
export function marketRetry() {
  for (const k of Object.keys(due)) delete due[k]
  st.tickersFails = 0
  tickStatus()
  st.version++
  tick()
}

export function marketStatus(): Status {
  return st.status
}
