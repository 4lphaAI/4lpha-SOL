// Sigma chat: the Chat tab and the mini chat send each message to the web app's copilot
// (POST /api/copilot/turn on API_BASE, read as server-sent events) and show the reply with the
// design's chat cards. Patched into the compiled prototype by scripts/patches/sigma.mjs.
//
// Ruling 11: the copilot only maps words to fields; the server parses every number from the user's
// own text and computes the order. This module formats the server's strings for the cards and never
// computes a price, a size or a fee. "Review order" only pre-fills the ticket; nothing is sent from chat.
// A guest needs no cookie or wallet: the server gives each session a few turns and caps each IP per day.

import { fetch } from 'expo/fetch'
import { createMMKV, type MMKV } from 'react-native-mmkv'

import { API_BASE } from './api'
import { SECRET_WARNING, scrubMessage } from './scrub'

/** The secret check the chat runs before sending (src/live/scrub.ts), and its warning. */
export const sigmaScrub = scrubMessage
export const SIGMA_SECRET_WARNING = SECRET_WARNING

/** The agent markets (setup cards), and the draft markets when the app does not pass the ticket's own list. */
export const DRAFT_MARKETS = ['SOL', 'BTC', 'ETH', 'HYPE']
const STRATEGIES = ['neutral-carry', 'grid', 'regime', 'futures-dca']

// The web chat's own words (web/lib/copilot/client.ts), so the app says the same thing.
const NOT_AVAILABLE = 'The copilot is not available right now.'
const LIMIT_REACHED = 'Message limit reached for this chat. Start a new chat or try again later.'

const TURN_TIMEOUT_MS = 120_000
const PAINT_MS = 60

type Order = {
  symbol: string
  side: 'long' | 'short'
  orderType: 'market' | 'limit'
  leverage: string
  entryPrice: string
  marginUsdc: string
  notionalUsdc: string
  sizeBase: string
  liquidationPrice: string
  stopPrice: string | null
  takeProfitPrice: string | null
  lossAtStopUsdc: string | null
  feeUsdc: string
  readings: string[]
}
type OrderBlock = { orderId: string; text: string; status: string; order: Order | null; errors: { code: string; message: string }[] }
type Candidate = { id: string; title: string; preset: string; leverage: number; side?: 'long' | 'short'; backtest: Record<string, string> }
type SetupBlock = { strategy: string; strategyName: string; market: string; pick: Candidate; alternatives: Candidate[]; read?: string }

type DraftView = {
  quote: string
  reads: { w: string; m: string }[]
  size: string
  entry: string
  liq: string
  notional: string
  fees: string
  loss: string
  lossCls: string
}

export type SigmaItem =
  | { kind: 'text'; text: string }
  | { kind: 'draft'; srv: DraftView; order: Order }
  | { kind: 'ask'; d: { sym: string; side: string | null; margin: number | null }; src: string; needSide: boolean; needSize: boolean }
  | { kind: 'setup'; srv: SetupBlock; sel: number }

/** `markets`: the markets the ticket knows (MainLogic MK); a draft on any other market stays text. */
export type SigmaContext = { surface: 'full' | 'panel'; market?: string; markets?: string[] }

let sessionId = newSessionId()
/** Reply kinds that had no design card this session (shown as text); for the handoff report. */
export const sigmaUnmapped = new Set<string>()

/**
 * Questions Sigma asked (ask_user) and is waiting on, oldest first. A typed reply that names one of
 * the options, or any reply when the question takes free text, answers it through /api/copilot/answer,
 * which spends a guest turn only when it closes the last open question. Any other message is a new
 * turn, and the server then closes the open questions as skipped.
 */
type Question = { questionId: string; allowOther: boolean; options: { id: string; label: string }[] }
let pending: Question[] = []

function answerFor(text: string): { questionId: string; optionIds: string[]; otherText?: string } | null {
  const q = pending[0]
  if (!q) return null
  const t = text.trim().toLowerCase()
  const opt = q.options.find((o) => o.label.trim().toLowerCase() === t || o.id.toLowerCase() === t)
  if (opt) return { questionId: q.questionId, optionIds: [opt.id] }
  if (q.allowOther) return { questionId: q.questionId, optionIds: [], otherText: text.trim().slice(0, 100) }
  return null
}

function newSessionId(): string {
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let s = 'm_'
  for (let i = 0; i < 24; i++) s += abc[Math.floor(Math.random() * abc.length)]
  return s
}

/** New chat: a new copilot session (with its own guest turns). The one before stays saved. */
export function sigmaNewChat(): void {
  sessionId = newSessionId()
  pending = []
}

// ---------- saved chats (on the phone, as the web keeps them in the browser) ----------
// Same shape, key and limits as web/lib/copilot/sessions.ts: { id, title, updatedAt, items }, newest
// first, at most 30 chats of 200 items. The id is the copilot session id, so a reopened chat goes on in
// the same server session; the server forgets a session after about a day, and the chat then simply
// continues there with the saved thread on screen, as on the web.

const SESSIONS_KEY = '4lpha-sol:sigma-sessions:v1'
const MAX_SESSIONS = 30
const MAX_ITEMS = 200
const TITLE_MAX = 48

type StoredSession = { id: string; title: string; updatedAt: number; items: unknown[] }

let storage: MMKV | null | undefined
function store(): MMKV | null {
  if (storage === undefined) {
    try {
      storage = createMMKV({ id: 'sigma-chat' })
    } catch {
      storage = null
    }
  }
  return storage
}

let sessions: StoredSession[] = loadSessions()

function loadSessions(): StoredSession[] {
  try {
    const raw = store()?.getString(SESSIONS_KEY)
    if (!raw) return []
    const v: unknown = JSON.parse(raw)
    if (!Array.isArray(v)) return []
    return v
      .filter(
        (x): x is StoredSession =>
          !!x &&
          typeof x === 'object' &&
          typeof (x as StoredSession).id === 'string' &&
          /^[A-Za-z0-9_-]{8,64}$/.test((x as StoredSession).id) &&
          typeof (x as StoredSession).title === 'string' &&
          typeof (x as StoredSession).updatedAt === 'number' &&
          Array.isArray((x as StoredSession).items),
      )
      .slice(0, MAX_SESSIONS)
      .map((s) => ({ ...s, title: scrubMessage(s.title).text, items: s.items.map(cleanItem) }))
  } catch {
    return []
  }
}

/** Typed text in a saved chat is checked again on load, as the web does with older chats. */
function cleanItem(x: unknown): unknown {
  if (x && typeof x === 'object' && (x as { kind?: unknown }).kind === 'me' && typeof (x as { text?: unknown }).text === 'string') {
    return { ...x, text: scrubMessage((x as { text: string }).text).text }
  }
  return x
}

function saveSessions(): void {
  try {
    store()?.set(SESSIONS_KEY, JSON.stringify(sessions))
  } catch {
    // Storage full or blocked: the chat keeps working, only history is lost.
  }
}

/** A title from the first user message: one line, trimmed, cut at a word boundary (web titleFrom). */
function titleFrom(text: string): string {
  const one = text.replace(/\s+/g, ' ').trim()
  if (one.length <= TITLE_MAX) return one || 'New chat'
  const cut = one.slice(0, TITLE_MAX)
  const sp = cut.lastIndexOf(' ')
  return `${(sp > 20 ? cut.slice(0, sp) : cut).trim()}...`
}

/** Saves the chat on screen under the current session (nothing for an empty chat). */
export function sigmaRecord(thread: unknown[]): void {
  if (!thread.length) return
  const prev = sessions.find((s) => s.id === sessionId)
  const first = thread.find((x) => !!x && typeof x === 'object' && (x as { kind?: unknown }).kind === 'me') as { text?: string } | undefined
  const title = prev?.title ?? (first && typeof first.text === 'string' ? titleFrom(first.text) : 'New chat')
  sessions = [{ id: sessionId, title, updatedAt: Date.now(), items: thread.slice(-MAX_ITEMS) }, ...sessions.filter((s) => s.id !== sessionId)]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, MAX_SESSIONS)
  saveSessions()
}

/** Saved chats for the list, newest first. */
export function sigmaSessions(): { id: string; title: string }[] {
  return sessions.map((s) => ({ id: s.id, title: s.title }))
}

/** Reopens a saved chat: its thread, and its session for the next message. */
export function sigmaOpenSession(id: string): unknown[] | null {
  const s = sessions.find((x) => x.id === id)
  if (!s) return null
  sessionId = s.id
  pending = []
  return s.items
}

/** The newest saved chat, reopened at start so a reload or a restart brings it back. */
export function sigmaLastSession(): unknown[] | null {
  return sessions[0] ? sigmaOpenSession(sessions[0].id) : null
}

export function sigmaDeleteSession(id: string): void {
  sessions = sessions.filter((s) => s.id !== id)
  saveSessions()
  if (id === sessionId) sigmaNewChat()
}

/**
 * Sends one message and reports the reply as design cards while it streams. `onChange(items, end)`
 * gets the full reply so far; `end` is true once, at the end. Returns a function that stops the turn.
 */
export function sigmaTurn(text: string, ctx: SigmaContext, onChange: (items: SigmaItem[], end: boolean) => void): () => void {
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), TURN_TIMEOUT_MS)
  const items: SigmaItem[] = []
  let open = false // the last text bubble still takes deltas
  let paint: ReturnType<typeof setTimeout> | null = null
  let ended = false

  const flush = () => {
    if (paint) clearTimeout(paint)
    paint = null
    if (!ended) onChange(items.slice(), false)
  }
  const changed = () => {
    if (!paint) paint = setTimeout(flush, PAINT_MS)
  }
  const say = (t: string) => {
    const clean = plain(t)
    if (!clean.trim()) return
    items.push({ kind: 'text', text: clean.trim() })
    open = false
    changed()
  }
  const add = (m: SigmaItem) => {
    items.push(m)
    open = false
    changed()
  }
  const finish = () => {
    if (ended) return
    if (paint) clearTimeout(paint)
    clearTimeout(timer)
    ended = true
    onChange(items.slice(), true)
  }

  const handle = (event: string, p: Record<string, unknown>) => {
    switch (event) {
      case 'text_delta': {
        const t = String(p.text ?? '')
        const last = items[items.length - 1]
        if (open && last && last.kind === 'text') last.text = plain(last.text + t)
        else if (t.trim()) {
          items.push({ kind: 'text', text: plain(t.replace(/^\s+/, '')) })
          open = true
        }
        changed()
        break
      }
      case 'block':
        if (p.blockType === 'order') orderItems(p.data as OrderBlock, text, ctx.markets && ctx.markets.length ? ctx.markets : DRAFT_MARKETS).forEach(add)
        else if (p.blockType === 'setup') setupItems(p.data as SetupBlock, say, add)
        else blockText(String(p.blockType), p.data, say)
        break
      case 'question': {
        sigmaUnmapped.add('question')
        const q = p as { questionId?: string; question?: string; allowOther?: boolean; options?: { id?: string; label?: string }[] }
        const options = (q.options ?? []).filter((o): o is { id: string; label: string } => typeof o.id === 'string' && typeof o.label === 'string')
        if (typeof q.questionId === 'string') pending.push({ questionId: q.questionId, allowOther: q.allowOther === true, options })
        say([q.question ?? '', options.map((o) => o.label).join(' · ')].filter(Boolean).join(' '))
        break
      }
      case 'strategy_card': {
        sigmaUnmapped.add('strategy_card')
        say(((p.summary as string[] | undefined) ?? []).join(' '))
        break
      }
      case 'agent_card': {
        sigmaUnmapped.add('agent_card')
        const facts = ((p.facts as { label: string; value: string }[] | undefined) ?? []).map((f) => `${f.label} ${f.value}`)
        say([`${p.name ?? ''}: ${p.tagline ?? ''}`, facts.join(' · ')].filter(Boolean).join(' '))
        break
      }
      case 'signal_card': {
        sigmaUnmapped.add('signal_card')
        const rows = ((p.rows as { label: string; value: string }[] | undefined) ?? []).map((r) => `${r.label} ${r.value}`)
        say([p.headline, p.rule, rows.join(' · ')].filter(Boolean).join(' '))
        break
      }
      case 'history_card': {
        sigmaUnmapped.add('history_card')
        const stats = ((p.stats as { label: string; value: string }[] | undefined) ?? []).map((s) => `${s.label} ${s.value}`)
        say([p.title, p.subtitle, stats.join(' · ')].filter(Boolean).join('. '))
        break
      }
      case 'next_steps': {
        sigmaUnmapped.add('next_steps')
        const acts = ((p.actions as { label: string }[] | undefined) ?? []).map((a) => a.label)
        say([p.title, acts.join(' · ')].filter(Boolean).join(': '))
        break
      }
      case 'disclaimer':
        say(String(p.text ?? ''))
        break
      case 'error':
        say(String(p.message ?? NOT_AVAILABLE))
        break
      default:
        // quota, tool_start, tool_result, done: nothing on screen (the typing dots run until the end)
        break
    }
  }

  // Second guard: send() already cleaned the text and showed the warning; whatever calls this, a secret
  // never leaves the phone.
  const sc = scrubMessage(text)
  if (!sc.sendable) {
    say(SECRET_WARNING)
    finish()
    return () => {}
  }
  text = sc.text

  // An answer to the oldest open question, or a new turn (which closes them all on the server).
  const answer = answerFor(text)
  if (answer) pending.shift()
  else pending = []

  void (async () => {
    try {
      const common = {
        sessionId,
        surface: ctx.surface,
        // The chat's drafts fill the trade ticket, as on the web's trade screen.
        ...(ctx.market && /^[A-Z0-9]{1,16}$/.test(ctx.market) ? { page: { screen: 'trade', market: ctx.market } } : {}),
      }
      const body = answer ? { ...common, ...answer } : { ...common, text }
      const res = await fetch(API_BASE + (answer ? '/api/copilot/answer' : '/api/copilot/turn'), {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'text/event-stream' },
        body: JSON.stringify(body),
        signal: ctl.signal,
      })
      if (!res.ok || !res.body) {
        say(await errorText(res))
        return
      }
      const reader = res.body.getReader()
      const dec = utf8Decoder()
      let buf = ''
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        buf += dec(value)
        let idx: number
        while ((idx = buf.indexOf('\n\n')) >= 0) {
          const chunk = buf.slice(0, idx)
          buf = buf.slice(idx + 2)
          const ev = parseEvent(chunk)
          if (ev) handle(ev.event, ev.data)
        }
      }
    } catch {
      if (!ctl.signal.aborted || !ended) say(NOT_AVAILABLE)
    } finally {
      finish()
    }
  })()

  return () => {
    ended = true
    clearTimeout(timer)
    if (paint) clearTimeout(paint)
    ctl.abort()
  }
}

/** The ask card's picks: the user's sentence plus the picked words, so the server reads it again. */
export function sigmaAskText(m: { src: string; needSide: boolean; needSize: boolean }, d: { side: string | null; margin: number | null }): string {
  const words: string[] = []
  if (m.needSide && d.side) words.push(d.side)
  words.push(m.src)
  if (m.needSize && d.margin) words.push('$' + d.margin)
  return words.join(' ')
}

/** Ticket fields from the server's draft (prices as the server computed them). */
export function sigmaTicket(o: Order, MK: Record<string, { max: number }>): Record<string, unknown> | null {
  if (!MK[o.symbol]) return null
  const lev = Number(o.leverage)
  return {
    sym: o.symbol,
    side: o.side,
    lev: Math.min(lev, MK[o.symbol].max),
    levDraft: lev,
    marginStr: o.marginUsdc,
    otype: o.orderType === 'limit' ? 'limit' : 'market',
    ...(o.orderType === 'limit' ? { limitStr: o.entryPrice } : {}),
    tpsl: !!(o.stopPrice || o.takeProfitPrice),
    ...(o.stopPrice ? { slStr: o.stopPrice, slUnit: 'price' } : {}),
    ...(o.takeProfitPrice ? { tpStr: o.takeProfitPrice, tpUnit: 'price' } : {}),
  }
}

/** The setup card's fields from the server's pick (the design's layout, the server's figures). */
export function sigmaSetupView(m: { srv: SetupBlock; sel?: number }): Record<string, unknown> {
  const srv = m.srv
  const all = [srv.pick, ...srv.alternatives]
  const ix = Math.min(m.sel || 0, all.length - 1)
  const R = all[ix]
  const dc = srv.strategy === 'futures-dca'
  const long = R.side !== 'short'
  const mean = R.backtest['Mean 30-day PnL']
  return {
    label: `${srv.strategyName} · ${srv.market}`,
    has: true,
    none: false,
    emptyText: '',
    title: R.title,
    lev: (dc ? (long ? 'Long ' : 'Short ') : '') + R.leverage + 'x',
    levCls: dc ? (long ? 'up' : 'dn') : 'sk',
    isPick: ix === 0,
    apr: R.backtest['Backtest APR'] ?? '--',
    aprCls: tone(R.backtest['Backtest APR']),
    rl: mean != null ? 'Mean 30-day PnL' : 'Max drawdown',
    rv: mean ?? R.backtest['Max drawdown'] ?? '--',
    useCls: dc ? (long ? 'subL' : 'subS') : 'btn-p',
    alts: all
      .map((x, j) => ({ x, j }))
      .filter((q) => q.j !== ix)
      .slice(0, 2)
      .map((q) => ({ j: q.j, title: q.x.title + ' · ' + q.x.leverage + 'x', apr: q.x.backtest['Backtest APR'] ?? '--', aprCls: tone(q.x.backtest['Backtest APR']) })),
    hasAlts: all.length > 1,
  }
}

/** The candidate a setup card shows now. */
export function sigmaSetupPick(m: { srv: SetupBlock; sel?: number }): Candidate {
  const all = [m.srv.pick, ...m.srv.alternatives]
  return all[Math.min(m.sel || 0, all.length - 1)]
}

// ---------- reply to cards ----------

function orderItems(data: OrderBlock | null | undefined, src: string, known: string[]): SigmaItem[] {
  if (!data) return []
  const o = data.order
  if (data.status === 'draft' && o && known.includes(o.symbol)) {
    return [{ kind: 'draft', order: o, srv: draftView(data.text || src, o) }]
  }
  if (data.status === 'invalid') {
    const codes = (data.errors ?? []).map((e) => e.code)
    const needSide = codes.includes('missing_side')
    const needSize = codes.includes('missing_size')
    const only = codes.length > 0 && codes.every((c) => c === 'missing_side' || c === 'missing_size')
    const sym = symbolIn(src, known)
    if (only && sym) return [{ kind: 'ask', d: { sym, side: needSide ? null : 'given', margin: needSize ? null : 1 }, src, needSide, needSize }]
  }
  // Anything else: the server's own sentence follows as text.
  if (o && !known.includes(o.symbol)) sigmaUnmapped.add(`order on ${o.symbol}`)
  return []
}

function draftView(text: string, o: Order): DraftView {
  const loss = o.lossAtStopUsdc ? o.lossAtStopUsdc.replace(/^-/, '') : null
  return {
    quote: `"${text}"`,
    reads: (o.readings ?? []).map(splitReading),
    size: `${group(o.sizeBase)} ${o.symbol}`,
    entry: '$' + group(o.entryPrice),
    liq: '$' + group(o.liquidationPrice),
    notional: '$' + group(o.notionalUsdc),
    fees: '$' + group(o.feeUsdc),
    loss: loss ? '-$' + group(loss) : 'No stop',
    lossCls: loss ? 'negt' : 'mut',
  }
}

function setupItems(data: SetupBlock | null | undefined, say: (t: string) => void, add: (m: SigmaItem) => void) {
  if (!data) return
  if (data.read) say(data.read)
  if (data.pick && STRATEGIES.includes(data.strategy) && DRAFT_MARKETS.includes(data.market)) add({ kind: 'setup', srv: { ...data, alternatives: data.alternatives ?? [] }, sel: 0 })
}

/**
 * Blocks the design has no card for, as text from their own strings: the market brief (Phoenix price,
 * trend and carry labels), the scan's rule, the verdict's change condition and next step. The buffer
 * check and question panels add nothing here; Sigma's text answer covers them.
 */
function blockText(type: string, data: unknown, say: (t: string) => void) {
  sigmaUnmapped.add(`block ${type}`)
  if (!data || typeof data !== 'object') return
  const d = data as Record<string, unknown>
  const str = (x: unknown) => (typeof x === 'string' && x.trim() !== '' ? x.trim() : null)
  const label = (x: unknown) => (x && typeof x === 'object' ? str((x as { label?: unknown }).label) : null)
  let parts: (string | null)[] = []
  if (type === 'brief') parts = [[str(d.symbol), str(d.price)].filter(Boolean).join(' '), label(d.trend), label(d.carry)]
  else if (type === 'scan') parts = [str(d.rule)]
  else if (type === 'verdict') parts = [str(d.changeCondition), str(d.nextStep)]
  const text = parts.filter((x): x is string => !!x).join(' · ')
  if (text) say(text)
}

// ---------- helpers ----------

/**
 * "$100 read as margin in USDC (...)" becomes the card's word and meaning, and so does
 * "Market order: figures use ..."; any other reading stays whole, with no word.
 */
function splitReading(r: string): { w: string; m: string } {
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
  const i = r.indexOf(' read as ')
  if (i > 0) return { w: r.slice(0, i), m: cap(r.slice(i + 9)) }
  const j = r.indexOf(': ')
  if (j > 0 && j <= 24) return { w: r.slice(0, j), m: cap(r.slice(j + 2)) }
  return { w: '', m: r }
}

function symbolIn(text: string, known: string[]): string | null {
  const t = text.toUpperCase()
  return known.find((s) => /^[A-Z0-9]{1,16}$/.test(s) && new RegExp(`\\b${s}\\b`).test(t)) ?? null
}

/** Thousands separators on a decimal string, keeping the server's digits. */
function group(v: string | null | undefined): string {
  if (v == null || v === '') return '--'
  const [int, dec] = String(v).split('.')
  const neg = int.startsWith('-')
  const digits = (neg ? int.slice(1) : int).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return (neg ? '-' : '') + digits + (dec != null ? '.' + dec : '')
}

function tone(v: string | undefined): string {
  if (!v) return ''
  const n = parseFloat(v.replace(/[^0-9.+-]/g, ''))
  return !isFinite(n) ? '' : n >= 0 ? 'pos' : 'negt'
}

/** The model writes Markdown for the web; the bubbles show plain text. */
function plain(t: string): string {
  return t.replace(/\*\*|__|`/g, '').replace(/^#{1,6}\s+/gm, '')
}

function parseEvent(chunk: string): { event: string; data: Record<string, unknown> } | null {
  let event = 'message'
  let data = ''
  for (const line of chunk.split('\n')) {
    if (line.startsWith('event: ')) event = line.slice(7).trim()
    else if (line.startsWith('data: ')) data += line.slice(6)
  }
  try {
    return { event, data: data ? (JSON.parse(data) as Record<string, unknown>) : {} }
  } catch {
    return null
  }
}

async function errorText(res: { status: number; json(): Promise<unknown> }): Promise<string> {
  try {
    const j = (await res.json()) as { error?: { message?: string } | string }
    if (j.error === 'rate_limit_exceeded') return LIMIT_REACHED
    if (typeof j.error === 'object' && j.error?.message) return j.error.message
  } catch {
    // keep the default sentence
  }
  return res.status === 429 ? LIMIT_REACHED : NOT_AVAILABLE
}

/** UTF-8 for streamed chunks (a character may span two chunks). Uses TextDecoder when the runtime has it. */
function utf8Decoder(): (bytes: Uint8Array) => string {
  if (typeof TextDecoder !== 'undefined') {
    const d = new TextDecoder()
    return (b) => d.decode(b, { stream: true })
  }
  let rest: number[] = []
  return (chunk) => {
    const b = rest.length ? Uint8Array.from([...rest, ...chunk]) : chunk
    rest = []
    let out = ''
    let i = 0
    while (i < b.length) {
      const c = b[i]
      const n = c < 0x80 ? 1 : c >= 0xf0 ? 4 : c >= 0xe0 ? 3 : c >= 0xc0 ? 2 : 1
      if (i + n > b.length) {
        rest = Array.from(b.slice(i))
        break
      }
      let cp = n === 1 ? c : c & (0xff >> (n + 1))
      for (let k = 1; k < n; k++) cp = (cp << 6) | (b[i + k] & 0x3f)
      out += String.fromCodePoint(cp)
      i += n
    }
    return out
  }
}
