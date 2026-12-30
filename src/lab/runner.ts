// Keeps every simulation going (docs/specs/strategy-builder.md section 8.2). One runner at a time, held by a lock of the
// store. Every five seconds it looks at the prices of open positions; when a bar of a card closes it takes the decisions
// of that bar; and whatever it could not see is worked out afterwards from recorded minutes, by the rules of the backtest.
import {
  changeRules, DAY, HALT_SETTLES_MS, HOUR, marketsOf, QUARTER, recordedDesk, walk,
  type BarSignal, type Candle, type Closing, type Costs, type Desk, type MarketSymbol, type SkippedSignal, type Spec, type StepBar, type Walk,
} from '../../packages/strategy-engine/index.ts';
import { blockDef } from '../../packages/strategy-engine/blocks.ts';
import { cardKey, mayClose, type LiveRead } from './live.ts';
import type { Book } from './record.ts';
import { heldThen, LIMITS, showFrom, type Change, type Shown, type LabStore, type Lock, type Note, type Run, type RunDoc, type RunEvent, type RunTrade } from './store.ts';

const MINUTE = 60_000;
export const BEAT_MS = 5_000;
/** A price older than this fills nothing. */
export const FRESH_MS = MINUTE;
/** Without data for this long a run is on hold, and says so. */
export const HELD_MS = 3 * HOUR;
/** How long after a close its signal may still open a position. */
export const lateAfter = (timeframe: string): number => (timeframe === '15m' ? 5 : 10) * MINUTE;
/** Settled funding comes a little after the hour. A decision does not wait longer than this for it. */
const FUNDING_WAIT_MS = 3 * MINUTE;
/** Open positions are written down this often even when nothing happens. */
const SAVE_MS = MINUTE;
/** Minutes that do not come at all are given up after this long, when prices are back: a stop now is worth more. */
const GIVE_UP_MS = 10 * MINUTE;
const WAITING_SHOWN_MS = 10 * MINUTE;
const GAP_SHOWN_MS = 5 * MINUTE;
/** One reading of a book serves every order in that market for this long, moved with the price. */
const BOOK_MS = MINUTE, NO_BOOK_MS = 10_000;
const AT_ONCE = 8, CARDS_AT_ONCE = 6;

export interface RunnerOptions {
  readonly store: LabStore;
  /** Null for a card that could not be read. */
  readonly signals: (specs: readonly Run['spec'][], after: number, until: number) => Promise<readonly (LiveRead | null)[]>;
  readonly mark: (symbol: MarketSymbol) => { readonly price: number; readonly at: number } | null;
  readonly book: (symbol: MarketSymbol, want: 'exit' | 'entry') => Promise<Book>;
  readonly minutes: (symbol: MarketSymbol, from: number, to: number) => Promise<readonly Candle[]>;
  readonly costs: () => Costs;
  /** Markets that have stopped although others go on, and when their last candle ended. */
  readonly halted?: () => ReadonlyMap<MarketSymbol, number>;
  /** Changes when new candles have been recorded: until then there is no point in asking again. */
  readonly version: () => number;
  readonly now?: () => number;
  readonly log?: (event: string, detail?: string) => void;
}
export interface Runner {
  /** One look at every run. Never two at the same time. */
  beat(): Promise<void>;
  /** The state of a run as it is known now, a little ahead of the store. */
  latest(run: Run): Run;
  /** Whether this process is the one that runs them, and how many. */
  status(): { readonly active: boolean; readonly runs: number };
  /** Any run at all: without one nobody needs live prices. */
  busy(): boolean;
  /** The markets that the rules of the runs read, and those of rules from before an edit. */
  reads(): ReadonlySet<MarketSymbol>;
  close(): Promise<void>;
}

/** Orders walk the live book; one that the book cannot fill, or without a book, fills at the recorded cost. */
export function bookDesk(books: ReadonlyMap<MarketSymbol, Book>, recorded: Desk): Desk {
  return {
    cost: recorded.cost,
    fill(symbol, side, size, price, closed) {
      const levels = side > 0 ? books.get(symbol)?.asks : books.get(symbol)?.bids;
      let left = size, value = 0;
      for (const [at, amount] of levels ?? []) {
        const take = Math.min(left, amount);
        value += take * at; left -= take;
        if (left <= size * 1e-9) return { price: value / (size - left), slippage: side * size * (value / (size - left) - price) };
      }
      return recorded.fill(symbol, side, size, price, closed);
    },
  };
}
/** Minutes of [from, to) as one bar. */
export function together(minutes: readonly Candle[] | undefined, from: number, to: number): StepBar | null {
  let out: { o: number; h: number; l: number; c: number } | null = null;
  for (const [t, o, h, l, c] of minutes ?? []) {
    if (t < from || t >= to) continue;
    if (!out) out = { o, h, l, c };
    else { out.h = Math.max(out.h, h); out.l = Math.min(out.l, l); out.c = c; }
  }
  return out;
}

/** What is asked of the recorded prices for one set of rules. */
interface Reader {
  readonly version: number;
  readonly spec: Spec;
  readonly key: string;
  read: LiveRead | null;
  readVersion: number;
  /** The card could not be read: not before this. */
  askAfter: number;
}
const readerOf = (version: number, spec: Spec): Reader => ({ version, spec, key: cardKey(spec), read: null, readVersion: -1, askAfter: 0 });
/**
 * What older rules are still read for: when to close what was opened with them, and the funding of those markets. So the
 * prices of a market they do not hold, which may no longer come, hold nothing up, except where a block compares the list.
 */
export function closingOnly(spec: Spec, held: readonly MarketSymbol[]): Spec {
  const when = spec.exit.when ?? [];
  if (!held.length || when.some((x) => blockDef(x.block).across)) return spec;
  return { ...spec, universe: { kind: 'list', symbols: [...new Set(held)] }, entry: [] };
}
interface Held {
  run: Run;
  /** Ahead of the store only in the best price, the last look and the equity. */
  doc: RunDoc;
  visitedAt: number;
  /** The newest rules there are, and whether everybody may see it. */
  newest: number;
  open: boolean;
  savedAt: number;
  readonly markets: readonly MarketSymbol[];
  readonly now: Reader;
  /** The rules that open positions were opened with, where those are not the ones of now. */
  readonly older: readonly Reader[];
  /** Since when prices are back and the minutes of the break are not. */
  stuckSince: number | null;
  /** Within one look: the markets that had stopped when it began. */
  readonly still?: ReadonlySet<MarketSymbol>;
}
interface Decision { readonly signals: readonly BarSignal[]; readonly closing: readonly Closing[]; readonly rate: (symbol: MarketSymbol) => number | undefined }

/** The markets of the positions that these rules opened, and those whose funding is still owed. */
const heldBy = ({ state }: RunDoc, { version, spec }: { readonly version: number; readonly spec: Spec }): readonly MarketSymbol[] => {
  const all = marketsOf(spec);
  return [...state.account.positions.flatMap((p) => (p.rules === version ? [p.symbol] : [])), ...state.owed.flatMap((x) => (all.includes(x.symbol) ? [x.symbol] : []))];
};

export function createRunner(options: RunnerOptions): Runner {
  const { store, signals, mark, book, minutes, costs, version, now = Date.now, log = () => undefined } = options;
  const held = new Map<string, Held>();
  let halts: ReadonlyMap<MarketSymbol, number> = new Map();
  /** Nothing can be sold there: it has stopped, and no live price comes either. */
  const isHalted = (symbol: MarketSymbol) => halts.has(symbol) && now() - (mark(symbol)?.at ?? 0) > FRESH_MS;
  const stillIn = (h: Held, symbol: MarketSymbol) => (h.still ? h.still.has(symbol) : isHalted(symbol));
  let lock: Lock | null = null, beating: Promise<void> | null = null, asking = false, again = false, closed = false;
  /** Minutes asked for lately, shared by the runs that hold the same market. */
  const recentMinutes = new Map<MarketSymbol, { readonly from: number; readonly at: number; got: readonly Candle[] | null | 'failed' }>();
  /** `price`: the mark when the book was asked for. */
  const books = new Map<MarketSymbol, { readonly at: number; readonly price: number; readonly got: Promise<Book | null> }>();
  /** A run that failed is left alone for a minute. */
  const failed = new Map<string, number>();

  /** Null while they are on their way: nobody else waits for them. */
  const minutesOf = (symbol: MarketSymbol, from: number, to: number): readonly Candle[] | null => {
    const known = recentMinutes.get(symbol);
    if (known && known.from <= from && (known.got === null || now() - known.at < MINUTE / 2)) return known.got === 'failed' ? null : known.got;
    const mine: { from: number; at: number; got: readonly Candle[] | null | 'failed' } = { from, at: now(), got: null };
    recentMinutes.set(symbol, mine);
    // Its age counts from when it came: a slow answer is a new one.
    minutes(symbol, from, to).then((got) => { mine.got = got; mine.at = now(); void beat(); }, (err: unknown) => {
      mine.got = 'failed'; mine.at = now();
      log('minutes_failed', `${symbol}: ${err instanceof Error ? err.message : 'unknown'}`);
    });
    return null;
  };
  const bookOf = async (symbol: MarketSymbol, want: 'exit' | 'entry', price: number): Promise<Book | null> => {
    let b = books.get(symbol);
    if (!b || now() - b.at >= BOOK_MS) {
      const mine = { at: now(), price, got: book(symbol, want).catch(() => null) };
      books.set(symbol, b = mine);
      void mine.got.then((x) => { if (!x && books.get(symbol) === mine) books.set(symbol, { ...mine, at: mine.at - BOOK_MS + NO_BOOK_MS }); });
    }
    const got = await b.got, moved = price / b.price;
    const move = (side: Book['bids']): Book['bids'] => (moved === 1 ? side : side.map(([at, size]) => [at * moved, size] as const));
    return got && { bids: move(got.bids), asks: move(got.asks) };
  };
  const lastQuarter = () => Math.floor(now() / QUARTER) * QUARTER;
  /** The rules that count for a run at the moment: its own, and those of older positions. */
  const readersOf = (h: Held): readonly Reader[] => [h.now, ...h.older.filter((r) => h.doc.state.account.positions.some((p) => p.rules === r.version))];
  /** Those, and the rules of positions that closed while an hour of their funding was still owed. */
  const askedFor = (h: Held): readonly Reader[] => [...readersOf(h), ...h.older.filter((r) => !readersOf(h).includes(r) && h.doc.state.owed.some((x) => !h.markets.includes(x.symbol) && marketsOf(r.spec).includes(x.symbol)))];
  /** Older rules open nothing, so they are asked at a close only when one of their signals may close something. */
  const speaks = (h: Held, r: Reader, at: number) => (r === h.now || Boolean(r.spec.exit.when?.length)) && mayClose(r.spec, at);
  const needsRead = (h: Held, r: Reader, at: number) => speaks(h, r, at) || (at % HOUR === 0 && h.doc.state.account.positions.length > 0);
  const undecided = (h: Held): number[] => { const out: number[] = []; for (let q = h.doc.bar + QUARTER; q <= lastQuarter(); q += QUARTER) out.push(q); return out; };

  /** The settled rate of an hour, from whichever card of the run reads that market. */
  const rateIn = (h: Held, symbol: MarketSymbol, hour: number): number | undefined => { for (const { read } of askedFor(h)) { const x = read?.rates[symbol]?.find((y) => y[0] === hour); if (x) return x[1]; } return undefined; };
  const fundingKnown = (h: Held, at: number) => at % HOUR !== 0 || h.doc.state.account.positions.every((p) => stillIn(h, p.symbol) || rateIn(h, p.symbol, at) !== undefined);
  /** Older rules whose positions are all in markets that had stopped by then have nothing to say. */
  const awake = (h: Held, r: Reader, at: number) => r === h.now || h.doc.state.account.positions.some((p) => p.rules === r.version && !(stillIn(h, p.symbol) && at > halts.get(p.symbol)!));
  /**
   * What is to be decided at a close, or null while something the cards read has not arrived. `past`: a close of long ago that
   * only a market that has stopped keeps from being decided is nobody's; the positions elsewhere cannot wait for it. Neither
   * do they for the signals of older rules: their time limits count all the same.
   */
  const decisionAt = (h: Held, at: number, past = false): Decision | null => {
    const readers = readersOf(h).filter((r) => needsRead(h, r, at) && awake(h, r, at) && !((past || r !== h.now) && r.read && r.read.after <= h.doc.bar && r.read.until >= at && r.read.loose < at && r.read.without >= at)), patient = now() - at < FUNDING_WAIT_MS;
    const known = ({ read: r }: Reader) => r !== null && r.after <= h.doc.bar && r.until >= at && (patient ? r.reach : r.loose) >= at;
    // Older rules without a word at this close are read for the funding alone.
    if (readers.some((r) => !known(r) && (patient || r === h.now || speaks(h, r, at)))) return null;
    // What is still missing after that is owed, and paid when it comes.
    if (readers.length && patient && !fundingKnown(h, at)) return null;
    const signals = (r: Reader) => (readers.includes(r) ? r.read?.signals.filter((s) => s.end === at) ?? [] : []);
    return { signals: signals(h.now), closing: readersOf(h).slice(1).flatMap((r) => signals(r).map((signal) => ({ version: r.version, signal }))), rate: (symbol) => rateIn(h, symbol, at) };
  };

  /** Asks for the signals of the bars that closed, a few cards at a time. Runs of the same card share the answer. */
  const ask = () => {
    if (asking || closed) return;
    const until = lastQuarter(), v = version(), cards = new Map<string, { after: number; readers: Reader[]; of: string }>();
    for (const h of held.values()) for (const r of askedFor(h)) try {
      // Rules whose last position has closed are read only for the hours that it still owes.
      const waiting = undecided(h).some((q) => needsRead(h, r, q)), owes = !waiting && !readersOf(h).includes(r);
      if (!(waiting || owes) || r.askAfter > now()) continue;
      // Nothing was recorded since the last answer, or that one covers it.
      if (r.readVersion === v || (r.read && r.read.after <= h.doc.bar && r.read.reach >= until && fundingKnown(h, until))) continue;
      if (owes) r.askAfter = now() + GIVE_UP_MS;
      const card = cards.get(r.key), after = Math.min(h.doc.bar, ...h.doc.state.owed.map((x) => x.hour - 1));
      if (card) { card.after = Math.min(card.after, after); card.readers.push(r); } else cards.set(r.key, { after, readers: [r], of: h.run.id });
    } catch (err) {
      // A run that cannot be read is no reason to leave the others without signals.
      r.askAfter = now() + MINUTE;
      log('run_failed', `${h.run.id}: ${err instanceof Error ? err.message : 'unknown'}`);
    }
    if (!cards.size) return;
    asking = true;
    const list = [...cards.values()];
    void (async () => {
      const some = async (few: typeof list): Promise<void> => {
        try {
          const got = await signals(few.map((c) => c.readers[0]!.spec), Math.min(...few.map((c) => c.after)), until);
          few.forEach((c, k) => {
            const answer = got[k] ?? null;
            if (!answer) log('card_failed', c.of);
            for (const r of c.readers) { r.read = answer ?? r.read; r.readVersion = v; }
          });
          void beat();
        } catch (err) {
          // One card may have taken the others with it: each on its own then, and the one that fails alone a little later.
          if (few.length > 1) { for (const c of few) if (!closed) await some([c]); return; }
          log('signals_failed', `${few[0]!.of}: ${err instanceof Error ? err.message : 'unknown'}`);
          for (const r of few[0]!.readers) r.askAfter = now() + MINUTE;
        }
      };
      for (let i = 0; i < list.length && !closed; i += CARDS_AT_ONCE) await some(list.slice(i, i + CARDS_AT_ONCE));
    })().finally(() => { asking = false; });
  };

  async function advance(h: Held): Promise<void> {
    const { run, markets } = h, { spec } = run, t = now(), doc = structuredClone(h.doc), { state } = doc;
    const recorded = recordedDesk(costs()), trades: Change['trades'][number][] = [], skips = new Map<number, SkippedSignal>(), events: RunEvent[] = [];
    let note: Note | null = null;
    const positions = () => state.account.positions;
    const fresh = (symbols: readonly MarketSymbol[]) => symbols.every((s) => t - (mark(s)?.at ?? 0) <= FRESH_MS);
    const marks = new Map<MarketSymbol, number>();
    /** One price for each market in the whole of this look. */
    const priceOf = (symbol: MarketSymbol) => { let x = marks.get(symbol); if (x === undefined) marks.set(symbol, x = stuck(symbol) ? lastOf(symbol) : mark(symbol)?.price ?? Number.NaN); return x; };
    /** Open in a market that has stopped. The rest of the account goes on without it. One answer for the whole look. */
    const still = new Set(positions().map((p) => p.symbol).filter(isHalted)), stuck = (symbol: MarketSymbol) => still.has(symbol) && positions().some((p) => p.symbol === symbol), looked = (): Held => ({ ...h, doc, still });
    /** Since when there is no price, by the last one that this run saw. */
    const since = new Map([...still].map((s) => [s, doc.halted[s] ?? Math.max(halts.get(s)!, doc.seen)]));
    const lastOf = (symbol: MarketSymbol) => { const x = state.markets[symbol]?.mark ?? Number.NaN; return Number.isFinite(x) ? x : positions().find((p) => p.symbol === symbol)!.entry; };
    const watched = () => positions().map((p) => p.symbol).filter((s) => !stuck(s));
    /** A market that has stopped settles no funding. */
    const paying = (rate: Decision['rate']): Decision['rate'] => (symbol) => rate(symbol) ?? (stuck(symbol) ? 0 : undefined);
    /** Does `work` on the state. A first go on a copy tells which markets it trades, so their books can be read. */
    const act = async (want: 'exit' | 'entry' | 'history', work: (w: Walk) => void) => {
      let desk = recorded;
      if (want !== 'history') {
        const asked = new Set<MarketSymbol>();
        work(walk(spec, structuredClone(state), markets, { cost: recorded.cost, fill: (symbol, ...rest) => { asked.add(symbol); return recorded.fill(symbol, ...rest); } }, undefined, doc.older));
        const got = new Map<MarketSymbol, Book>();
        // Without a price now there is nothing to move a book to: the last known one and the recorded cost count.
        await Promise.all([...asked].filter((s) => !Number.isNaN(priceOf(s)) && !stuck(s)).map(async (s) => { const b = await bookOf(s, want, priceOf(s)); if (b) got.set(s, b); }));
        desk = bookDesk(got, recorded);
      }
      work(walk(spec, state, markets, desk, (id, row) => { skips.set(id, row); }, doc.older));
      for (const trade of state.account.trades.splice(0)) {
        if (trade.pnl > 0) doc.won++;
        doc.costUsd += trade.fees + trade.slippage; doc.fundingUsd += trade.funding;
        // It began before others could see the account, so it is not among the trades they see.
        if (doc.shown && heldThen(doc.shown, trade)) {
          const { shown: x } = doc, seen: Shown = { ...x, trades: x.trades + 1, won: x.won + (trade.pnl > 0 ? 1 : 0), costUsd: x.costUsd + trade.fees + trade.slippage, fundingUsd: x.fundingUsd + trade.funding, liquidations: x.liquidations + (trade.reason === 'liquidation' ? 1 : 0) };
          doc.shown = seen;
        }
        trades.push({ n: doc.trades++, trade: want === 'history' ? { ...trade, history: true } as RunTrade : trade });
      }
    };
    const decided = (at: number) => {
      doc.bar = at;
      if (h.now.read?.signals.some((s) => s.end === at) || (h.now.read?.closed ?? 0) === at) doc.checked = at;
    };
    const waiting = (kind: 'waiting_prices' | 'catching_up', since: number, shownAfter = 0) => {
      if (t - since >= HELD_MS) note = { kind: 'held', since };
      else if (t - since >= shownAfter) note = { kind, since };
    };

    /** The time in which nobody looked, from recorded minutes. False when they are not all there yet. */
    const replay = async (): Promise<boolean> => {
      const begin = Math.ceil(doc.seen / MINUTE) * MINUTE;
      let end = Math.floor(t / MINUTE) * MINUTE;
      if (begin >= end) return true;
      const symbols = [...new Set(positions().map((p) => p.symbol))], bars = new Map<MarketSymbol, readonly Candle[]>();
      for (const s of symbols) { const got = minutesOf(s, begin, end); if (got) bars.set(s, got); }
      // Of one that has stopped, what there was before that is all there is.
      const known = Math.min(...symbols.map((s) => (stuck(s) && bars.has(s) ? end : (bars.get(s)?.at(-1)?.[0] ?? 0) + MINUTE)));
      for (const s of still) { const last = bars.get(s)?.at(-1)?.[0]; if (last !== undefined) since.set(s, Math.max(since.get(s)!, last + MINUTE)); }
      // The last minute or two may still be on their way. A long break is worked out as far as the minutes go.
      if (known < end - 2 * MINUTE) {
        if (fresh(watched())) h.stuckSince ??= t;
        if (h.stuckSince !== null && t - h.stuckSince >= GIVE_UP_MS && !symbols.some((s) => recentMinutes.get(s)?.got === null)) log('minutes_given_up', run.id);
        else if (known > begin) end = known; else return false;
      } else { end = Math.min(end, known); h.stuckSince = null; }
      // The latest close can still be decided at live prices.
      const closes = undecided(looked()).filter((q) => q < end && t - q > lateAfter(spec.timeframe)), decisions = new Map<number, Decision>();
      for (const q of closes) { const d = decisionAt(looked(), q, true); if (!d) return false; decisions.set(q, { ...d, rate: paying(d.rate) }); }
      const before = trades.length;
      await act('history', (w) => {
        for (const q of closes) if (q < begin) w.step({ at: q, end: q, ...decisions.get(q)!, bar: () => null, late: true, halted: (s) => stuck(s) && q > halts.get(s)! });
        for (let at = begin; at < end;) {
          const next = Math.min(end, Math.floor(at / QUARTER) * QUARTER + QUARTER), d = decisions.get(at), from = at;
          w.step({ at, end: next, signals: d?.signals ?? [], closing: d?.closing ?? [], bar: (s) => together(bars.get(s), from, next), rate: d?.rate ?? (() => undefined), late: true, inside: !d, halted: () => true });
          at = next;
        }
      });
      for (const q of closes) decided(q);
      if (t - doc.seen >= GAP_SHOWN_MS || trades.length > before) events.push({ at: t, kind: 'gap', from: doc.seen });
      doc.seen = end;
      h.stuckSince = null;
      return t - end <= 3 * MINUTE;
    };

    // Phoenix has no row at all for some hours: nobody waits for them for ever.
    for (const x of state.owed) x.since ??= t;
    state.owed = state.owed.filter((x) => x.since! > t - 2 * DAY);
    if (state.owed.length && askedFor(h).some((r) => r.read)) await act('history', (w) => w.settle((symbol, hour) => rateIn(h, symbol, hour)));
    const stopping = t - h.visitedAt > LIMITS.unvisitedMs;
    // A run that is to end does not wait for ever for what it could not see.
    const caughtUp = !positions().length || t - doc.seen <= FRESH_MS || await replay() || (stopping && t - doc.seen >= HELD_MS);
    if (caughtUp && !state.ended) for (const s of new Set(positions().map((p) => p.symbol))) if (stuck(s) && t - since.get(s)! >= HALT_SETTLES_MS) await act('exit', (w) => w.abandon(s, t, since.get(s)!));
    if (!caughtUp) waiting('catching_up', doc.seen);
    else if (!state.ended && !stopping) {
      for (const q of undecided(looked())) {
        const d = decisionAt(looked(), q), late = t - q > lateAfter(spec.timeframe);
        if (!d) { waiting('waiting_prices', q, WAITING_SHOWN_MS); break; }
        const open = watched(), wanted = late ? [] : d.signals.filter((s) => s.entry).map((s) => s.symbol);
        if (!fresh([...open, ...wanted])) { waiting('waiting_prices', open.length ? doc.seen : q, open.length ? 0 : WAITING_SHOWN_MS); break; }
        await act(open.length ? 'exit' : 'entry', (w) => w.decide({ at: q, now: t, ...d, rate: paying(d.rate), late, mark: priceOf, halted: stuck }));
        decided(q);
        if (state.ended) break;
      }
    }
    if (caughtUp && !state.ended) {
      const symbols = positions().map((p) => p.symbol), live = watched(), sees = fresh(live);
      if (stopping && (sees || t - doc.seen >= HELD_MS)) await act('exit', (w) => w.stop(t, (s) => (Number.isNaN(priceOf(s)) ? state.markets[s]?.mark ?? Number.NaN : priceOf(s))));
      else if (!symbols.length) doc.seen = t;
      else if (sees) {
        await act('exit', (w) => w.tick(t, priceOf, stuck));
        doc.seen = live.length ? Math.max(doc.seen, Math.min(...live.map((s) => mark(s)!.at))) : t;
      } else waiting('waiting_prices', doc.seen);
    }

    doc.equity = walk(spec, state, markets, recorded, undefined, doc.older).equity();
    // A point for the chart every hour, and every quarter hour on the first day.
    const size = t - run.startedAt < DAY ? QUARTER : HOUR, slot = Math.floor(t / size) * size, equity: Change['equity'][number][] = [];
    doc.slot.low = Math.min(doc.slot.low, doc.equity);
    if (slot > doc.slot.at || state.ended) equity.push({ at: t, usd: doc.equity, low: doc.slot.low });
    if (slot > doc.slot.at) doc.slot = { at: slot, low: doc.equity };
    if (state.ended) events.push({ at: state.ended.at, kind: 'ended', reason: state.ended.reason });
    // Everybody may look from now on.
    const appears = h.open && !doc.shown && !state.ended;
    if (appears) showFrom(doc, t);
    // Other rules begin when every close so far was decided by the ones before. When those cannot be, because the prices of a
    // market no longer come, the new ones may be the way out: the closes in between are nobody's.
    const waits = undecided({ ...h, doc }), given = waits.length > 0 && t - waits[0]! >= HELD_MS;
    const moves = h.newest !== run.version && caughtUp && !state.ended && !stopping && (!waits.length || given);
    if (moves) {
      const next = await store.rules(run.strategy, h.newest);
      if (!next) { held.delete(run.id); return; }
      changeRules(state, run, next, doc.equity);
      doc.older = [...doc.older, { version: run.version, spec }];
      if (given) { doc.bar = lastQuarter(); note = null; }
      doc.editedAt = t;
      events.push({ at: t, kind: 'edited', version: h.newest });
    }
    if (doc.older.length) doc.older = doc.older.filter((x) => positions().some((p) => p.rules === x.version) || state.owed.some((o) => marketsOf(x.spec).includes(o.symbol)));
    doc.halted = Object.fromEntries(positions().flatMap((p) => (stuck(p.symbol) ? [[p.symbol, since.get(p.symbol)!]] : [])));
    const was = run.note, is = note as Note | null;
    if ((was?.kind === 'held') !== (is?.kind === 'held')) events.unshift({ at: t, kind: is?.kind === 'held' ? 'held' : 'resumed' });

    const stops = (d: RunDoc) => d.state.account.positions.map((p) => p.stop).join();
    const changed = appears || moves || trades.length || skips.size || events.length || equity.length || doc.bar !== h.doc.bar || state.owed.length !== h.doc.state.owed.length || stops(doc) !== stops(h.doc) || JSON.stringify(doc.halted) !== JSON.stringify(h.doc.halted) || JSON.stringify(was) !== JSON.stringify(is);
    if (!changed && !(positions().length && t - h.savedAt >= SAVE_MS)) { h.doc = doc; return; }
    const kept = await store.commit({
      id: run.id, rev: run.rev, ...(moves ? { version: h.newest } : {}), doc, note: is, trades, equity, ended: state.ended,
      skips: [...skips].map(([n, row]) => ({ n, row })), events: events.map((event) => ({ n: doc.events++, event })),
    });
    // Deleted, ended or written by somebody else in the meantime: the next look reads it again.
    if (!kept || state.ended) { held.delete(run.id); return; }
    if (moves) { held.delete(run.id); again = true; return; }
    h.run = { ...run, rev: run.rev + 1, doc, note: is }; h.doc = doc; h.savedAt = t;
  }

  async function look(): Promise<void> {
    if (!lock) {
      lock = await store.lock();
      if (!lock) return;
      held.clear();
      log('runner_started');
    }
    await lock.check();
    halts = options.halted?.() ?? halts;
    const rows = await store.running(), ids = new Set(rows.map((r) => r.id));
    for (const id of [...held.keys(), ...failed.keys()]) if (!ids.has(id)) { held.delete(id); failed.delete(id); }
    const unknown = rows.filter((r) => held.get(r.id)?.run.rev !== r.rev).map((r) => r.id);
    for (const run of await store.load(unknown)) held.set(run.id, { run, doc: run.doc, visitedAt: run.visitedAt, newest: run.newest, open: run.public, savedAt: now(), markets: marketsOf(run.spec), now: readerOf(run.version, run.spec), older: run.doc.older.map((x) => readerOf(x.version, closingOnly(x.spec, heldBy(run.doc, x)))), stuckSince: null });
    for (const r of rows) { const h = held.get(r.id); if (h) { h.visitedAt = r.visitedAt; h.newest = r.newest; h.open = r.public; } }
    ask();
    const todo = [...held.values()].filter((h) => (failed.get(h.run.id) ?? 0) <= now());
    let broken: unknown = null;
    await Promise.all(Array.from({ length: AT_ONCE }, async () => {
      for (let h = todo.shift(); h && !broken; h = todo.shift()) {
        try { await advance(h); } catch (err) {
          // Whether it was written is not known: read it again before anything else happens to it.
          held.delete(h.run.id); failed.set(h.run.id, now() + MINUTE);
          log('run_failed', `${h.run.id}: ${err instanceof Error ? err.message : 'unknown'}`);
          try { await lock!.check(); } catch (lost) { broken = lost; }
        }
      }
    }));
    if (broken) throw broken;
  }
  function beat(): Promise<void> {
    if (closed) return Promise.resolve();
    if (beating) { again = true; return beating; }
    beating = (async () => {
      do {
        again = false;
        try { await look(); } catch (err) {
          log('runner_failed', err instanceof Error ? err.message : 'unknown');
          // Without the lock somebody else may be at work.
          await lock?.release().catch(() => undefined);
          lock = null; held.clear();
        }
      } while (again && !closed);
    })().finally(() => { beating = null; });
    return beating;
  }

  return {
    beat,
    latest(run) { const h = held.get(run.id); return h && run.status === 'running' && h.run.rev >= run.rev ? { ...run, doc: h.doc, note: h.run.note } : run; },
    status: () => ({ active: lock !== null, runs: held.size }),
    busy: () => held.size > 0,
    reads: () => new Set([...held.values()].flatMap((h) => [...h.markets, ...h.run.doc.older.flatMap((x) => marketsOf(x.spec))])),
    async close() {
      closed = true;
      await beating;
      // The last look is written down, so that the next runner has a shorter time to work out.
      if (lock) await Promise.all([...held.values()].filter((h) => h.doc !== h.run.doc).map((h) => store.commit({ id: h.run.id, rev: h.run.rev, doc: h.doc, note: h.run.note, trades: [], equity: [], skips: [], events: [], ended: null }).catch(() => false)));
      await lock?.release(); lock = null; held.clear();
    },
  };
}
