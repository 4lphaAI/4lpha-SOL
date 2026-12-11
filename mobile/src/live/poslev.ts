// The leverage a position was opened with on this phone, shown as exchanges show it (operator ruling
// 2026-12-11, after the dApp Store review: "Long 20x", with margin, ROI and margin ratio). Phoenix is
// cross margin and keeps no leverage per position: the order's leverage only sets its size. So the
// ticket's leverage is noted here when an order is sent, per owner and market, and matched to the
// account's positions as each snapshot arrives:
// - a new position on the noted side takes the noted leverage (only when the order opened it: an order that adds
//   to a position this phone has no record of leaves the account's leverage, since the rest came from elsewhere);
// - a position that grows again on the same side blends the two (size-weighted, as the margins add up);
// - a partial close keeps the leverage; a closed or flipped position forgets it;
// - a position that grew with no order from this phone (the web, an agent) forgets it, and the card shows
//   the account's leverage instead, as the web does.
// Display only: nothing here reaches an order.

import { createMMKV } from 'react-native-mmkv'

type Side = 'long' | 'short'
// base: the size already open on that side when the order was sent (a new record starts only from 0)
// opp: a position on the other side was open (the order reduces it, or flips it if larger)
type Intent = { side: Side; lev: number; at: number; limit: boolean; base: number; opp?: boolean }
type Rec = { side: Side; lev: number; size: number }
type Book = { recs: Record<string, Rec>; intents: Record<string, Intent[]> }
type PositionLike = { symbol: string; side: string; size: string }
type OrderLike = { symbol: string; side: string }

const store = createMMKV({ id: 'position-leverage' })
const STORE_KEY = 'v1'
// a market order lands within seconds; a limit order may rest for days
const MARKET_INTENT_MS = 5 * 60_000
const LIMIT_INTENT_MS = 7 * 86_400_000
// an order against an open position names a leverage only if it flipped it, which shows within the signing time
const OPP_INTENT_MS = 90_000
// a limit order appears in the snapshot a few seconds after it is sent
const LIMIT_GRACE_MS = 60_000

let book: Book = load()

function load(): Book {
  try {
    const raw = store.getString(STORE_KEY)
    const b = raw ? (JSON.parse(raw) as Book) : null
    if (b && typeof b === 'object' && b.recs && typeof b.recs === 'object' && b.intents && typeof b.intents === 'object') return b
  } catch {
    // a damaged record starts over
  }
  return { recs: {}, intents: {} }
}

function save() {
  try {
    store.set(STORE_KEY, JSON.stringify(book))
  } catch {
    // display only: a failed write costs the label, nothing else
  }
}

const keyOf = (owner: string, symbol: string) => owner + '|' + symbol
const fresh = (now: number) => (i: Intent) => now - i.at < (i.limit ? LIMIT_INTENT_MS : i.opp ? OPP_INTENT_MS : MARKET_INTENT_MS)
const isSide = (s: string): s is Side => s === 'long' || s === 'short'

/**
 * Notes the leverage of an order about to be sent (before the wallet or the demo signer signs it), with the size
 * already open on that side (0 when none) and whether a position on the other side is open.
 */
export function noteOrderLeverage(owner: string | null, symbol: string, side: Side, lev: number, limit: boolean, base: number, opp = false): void {
  if (!owner || !symbol || !isSide(side) || !Number.isFinite(lev) || lev < 1) return
  const key = keyOf(owner, symbol)
  const now = Date.now()
  const list = (book.intents[key] ?? []).filter(fresh(now))
  list.push({ side, lev, at: now, limit, base: Number.isFinite(base) && base > 0 ? base : 0, opp })
  book = { ...book, intents: { ...book.intents, [key]: list.slice(-8) } }
  save()
}

/** Drops the latest noted order for a market and side (the order failed or was declined). */
export function dropOrderLeverage(owner: string | null, symbol: string, side: Side): void {
  if (!owner) return
  const key = keyOf(owner, symbol)
  const list = book.intents[key]
  if (!list) return
  let i = list.length - 1
  while (i >= 0 && list[i].side !== side) i--
  if (i < 0) return
  book = { ...book, intents: { ...book.intents, [key]: list.filter((_, j) => j !== i) } }
  save()
}

/** Matches the noted leverage to an owner's positions; called with each new account snapshot. */
export function syncPositionLeverage(owner: string, positions: PositionLike[], orders: OrderLike[] | null): void {
  const now = Date.now()
  const recs = { ...book.recs }
  const intents = { ...book.intents }
  const prefix = owner + '|'
  const open = new Map(positions.map((p) => [p.symbol, p]))
  let changed = false

  for (const key of Object.keys(recs)) {
    if (key.startsWith(prefix) && !open.has(key.slice(prefix.length))) {
      delete recs[key]
      changed = true
    }
  }
  const keep = (key: string, kept: Intent[]) => {
    if (kept.length !== (intents[key] ?? []).length) changed = true
    if (kept.length) intents[key] = kept
    else delete intents[key]
  }
  for (const key of Object.keys(intents)) if (key.startsWith(prefix)) keep(key, intents[key].filter(fresh(now)))

  for (const p of positions) {
    if (!isSide(p.side)) continue
    const size = Number(p.size)
    if (!Number.isFinite(size) || size <= 0) continue
    const key = keyOf(owner, p.symbol)
    const tol = size * 1e-9
    const noted = (intents[key] ?? []).filter((i) => i.side === p.side)
    const latest = noted[noted.length - 1]
    const consume = () => {
      const rest = (intents[key] ?? []).filter((i) => i.limit || i.side !== p.side)
      if (rest.length) intents[key] = rest
      else delete intents[key]
    }
    let rec: Rec | undefined = recs[key]
    if (rec && rec.side !== p.side) {
      delete recs[key]
      rec = undefined
      changed = true
    }
    if (!rec) {
      if (latest) {
        // only an order that opened the position names its leverage
        if (!(latest.base > 0)) recs[key] = { side: p.side, lev: latest.lev, size }
        consume()
        changed = true
      }
      continue
    }
    if (size < rec.size - tol) {
      // smaller with an order of this phone on the way: closed and reopened between two snapshots. Only an order sent
      // with nothing open names the new leverage; otherwise the mix is unknown and the account leverage shows.
      if (latest) {
        if (latest.base > 0) delete recs[key]
        else recs[key] = { side: p.side, lev: latest.lev, size }
        consume()
      } else recs[key] = { ...rec, size }
      changed = true
    } else if (size > rec.size + tol) {
      if (latest) {
        // margins add: size / lev = old size / old lev + added size / its lev
        recs[key] = { side: p.side, lev: size / (rec.size / rec.lev + (size - rec.size) / latest.lev), size }
        consume()
      } else delete recs[key]
      changed = true
    }
  }

  // after the positions are matched (a limit order that filled since the last snapshot has just left the book): a
  // limit order stays noted while it rests, and for a minute after it was sent, until it shows up
  for (const key of Object.keys(intents)) {
    if (!key.startsWith(prefix) || !orders) continue
    const symbol = key.slice(prefix.length)
    keep(key, intents[key].filter((i) => {
      if (!i.limit || now - i.at < LIMIT_GRACE_MS) return true
      const buy = i.side === 'long'
      return orders.some((o) => o.symbol === symbol && (o.side === 'buy' || o.side === 'long') === buy)
    }))
  }

  if (changed) {
    book = { recs, intents }
    save()
  }
}

/** The leverage this phone remembers for an owner's open position, or null. */
export function positionLeverage(owner: string | null, symbol: string, side: string): number | null {
  if (!owner) return null
  const rec = book.recs[keyOf(owner, symbol)]
  return rec && rec.side === side && Number.isFinite(rec.lev) && rec.lev >= 1 ? rec.lev : null
}

/** "20x", or "12.5x" for a blended leverage. */
export function leverageText(lev: number): string {
  const r = Math.round(lev)
  return (Math.abs(lev - r) < 0.05 ? String(r) : lev.toFixed(1)) + 'x'
}
