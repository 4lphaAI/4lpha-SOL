// Trading habits of a wallet, read from its closed positions (docs/specs/strategy-builder.md section 16.1). Pure functions:
// no address, no clock, no network. A habit is stated only when the same trades at other times would rarely show it.
import { DAY, HOUR, QUARTER } from './calendar.ts';
import { lastAtOrBefore, type Series } from './bars.ts';

/** A closed position as Phoenix lists it. Amounts in USD, times in ms. */
export interface ClosedPosition {
  readonly symbol: string;
  readonly long: boolean;
  readonly open: number;
  readonly close: number;
  /** Entry price times the whole size that went in. */
  readonly notional: number;
  readonly fees: number;
  readonly funding: number;
  /** After fees and funding. */
  readonly net: number;
  readonly liquidated: boolean;
  /** Opened by turning the position before it around, without being flat in between. */
  readonly flipped: boolean;
  /** Closed by turning around. */
  readonly turned: boolean;
  /** False when the history does not hold all of the position. */
  readonly whole: boolean;
}

export interface WalletFigures {
  readonly trades: number;
  readonly markets: number;
  /** The markets with the most closed trades, up to three. */
  readonly most: readonly { readonly symbol: string; readonly trades: number }[];
  readonly from: number;
  readonly to: number;
  readonly netUsd: number;
  /** Fees added back; funding stays in, it is part of the result. */
  readonly beforeFeesUsd: number;
  readonly feesUsd: number;
  readonly fundingUsd: number;
  readonly wonPct: number;
  readonly bestUsd: number;
  readonly withoutBestUsd: number;
  readonly liquidated: number;
  readonly heldWonMs: number | null;
  readonly heldLostMs: number | null;
  /** Positions the history holds only in part: in the result, not in the times held. */
  readonly partial: number;
}

const middle = (list: readonly number[]): number | null => {
  if (!list.length) return null;
  const s = [...list].sort((a, b) => a - b), at = s.length >> 1;
  return s.length % 2 ? s[at]! : (s[at - 1]! + s[at]!) / 2;
};
const sum = (list: readonly ClosedPosition[], of: (p: ClosedPosition) => number): number => list.reduce((n, p) => n + of(p), 0);
const held = (p: ClosedPosition): number => p.close - p.open;

export function walletFigures(list: readonly ClosedPosition[]): WalletFigures | null {
  if (!list.length) return null;
  const netUsd = sum(list, (p) => p.net), feesUsd = sum(list, (p) => p.fees), bestUsd = Math.max(...list.map((p) => p.net)), whole = list.filter((p) => p.whole), per = new Map<string, number>();
  for (const p of list) per.set(p.symbol, (per.get(p.symbol) ?? 0) + 1);
  return {
    trades: list.length, markets: per.size, most: [...per].map(([symbol, trades]) => ({ symbol, trades })).sort((a, b) => b.trades - a.trades || a.symbol.localeCompare(b.symbol)).slice(0, 3), from: Math.min(...list.map((p) => p.open)), to: Math.max(...list.map((p) => p.close)),
    netUsd, beforeFeesUsd: netUsd + feesUsd, feesUsd, fundingUsd: sum(list, (p) => p.funding),
    wonPct: (100 * list.filter((p) => p.net > 0).length) / list.length, bestUsd, withoutBestUsd: netUsd - bestUsd, liquidated: list.filter((p) => p.liquidated).length,
    heldWonMs: middle(whole.filter((p) => p.net > 0).map(held)), heldLostMs: middle(whole.filter((p) => p.net < 0).map(held)), partial: list.length - whole.length,
  };
}

// ---- Habits ----

/** What the check needs of a position, and nothing that tells whose it is. */
export interface HabitTrade {
  readonly symbol: string;
  readonly long: boolean;
  readonly open: number;
  readonly close: number;
  readonly net: number;
  /** Fees as a share of the position's size. */
  readonly cost: number;
  readonly flipped: boolean;
  readonly turned: boolean;
}
export const habitTrades = (list: readonly ClosedPosition[]): HabitTrade[] => list.filter((p) => p.whole).map(({ symbol, long, open, close, net, fees, notional, flipped, turned }) => (
  { symbol, long, open, close, net, cost: notional > 0 ? fees / notional : 0, flipped, turned }));

/** Every number here is proposed (section 16.1). */
export const HABIT_RULES = {
  /** Chance that the report of a wallet without any habit states one. */
  errorRate: 0.05,
  /** Other times the same trades are tried at. */
  shifts: 999,
  leastTrades: 20, leastDays: 7,
  /** Winners and losers each, for the times held. */
  leastEach: 8,
  /** Points between the wallet and chance below which a difference is not worth saying. */
  leastPoints: 15,
  leastRatio: 1.5,
  againWithin: HOUR,
  leastEachForAgain: 15,
} as const;

export type HabitId = 'move24' | 'move1' | 'held' | 'again';
interface Shared { /** False: too few trades to tell. */ readonly enough: boolean; /** Beyond chance, and large enough to matter. */ readonly stated: boolean; readonly p: number | null }
export type HabitCheck = Shared & (
  | { readonly id: 'move24' | 'move1'; readonly entries: number; /** Entries against the last move. */ readonly againstPct: number; readonly chancePct: number }
  | { readonly id: 'held'; readonly won: number; readonly lost: number; readonly wonMs: number; readonly lostMs: number }
  | { readonly id: 'again'; readonly won: number; readonly lost: number; readonly afterWonPct: number; readonly afterLostPct: number });
export interface Habits {
  readonly checks: readonly HabitCheck[];
  /** Entries in markets with recorded prices, out of all. */
  readonly priced: number;
  readonly entries: number;
}
export type HabitPrices = Partial<Record<string, Series>>;

const STALE = HOUR;
/** Log prices of one market at any instant, from its closed 15m bars. */
function priceOf(s: Series): { last(t: number): number; at(t: number): number } {
  const log = s.c.map(Math.log), end = (i: number) => s.t[i]! + QUARTER;
  const index = (t: number): number => { const i = lastAtOrBefore(s.t, t - QUARTER); return i >= 0 && t - end(i) <= STALE ? i : -1; };
  return {
    /** Known at `t`: the close of the last finished bar. */
    last(t) { const i = index(t); return i < 0 ? Number.NaN : log[i]!; },
    /** Between two closes, a straight line. */
    at(t) {
      const i = index(t);
      if (i < 0) return Number.NaN;
      const next = i + 1 < log.length && end(i + 1) - end(i) <= STALE ? i + 1 : i;
      return next === i ? log[i]! : log[i]! + ((log[next]! - log[i]!) * (t - end(i))) / (end(next) - end(i));
    },
  };
}
const days = (list: readonly { readonly open: number }[]): number => new Set(list.map((x) => Math.floor(x.open / DAY))).size;
/** The share of other times that show at least as much, both ways. */
const twoSided = (real: number, others: readonly number[]): number => {
  const above = others.filter((x) => x >= real - 1e-12).length, below = others.filter((x) => x <= real + 1e-12).length;
  return Math.min(1, (2 * (1 + Math.min(above, below))) / (1 + others.length));
};
type Markets = ReadonlyMap<string, ReturnType<typeof priceOf>>;

/**
 * With or against the last move. All entries are moved by the same time, round and round inside the wallet's own period:
 * markets, sides and the bursts in which people trade stay as they are, only the link with the price goes. So "mostly longs in
 * a rising month" is no habit, and twenty entries in one hour do not count as twenty proofs.
 */
function moves(id: 'move24' | 'move1', all: readonly HabitTrade[], markets: Markets): HabitCheck {
  const back = (id === 'move24' ? 24 : 1) * HOUR;
  const move = (x: HabitTrade, t: number): number => { const p = markets.get(x.symbol)!; return (p.last(t) - p.last(t - back)) * (x.long ? 1 : -1); };
  const list = all.filter((x) => Math.abs(move(x, x.open)) > 0);
  const nothing = { id, entries: list.length, againstPct: 0, chancePct: 0, enough: false, stated: false, p: null } as const;
  if (list.length < HABIT_RULES.leastTrades || days(list) < HABIT_RULES.leastDays) return nothing;
  const first = Math.min(...list.map((x) => x.open)), span = Math.max(...list.map((x) => x.open)) - first + QUARTER;
  const share = (shift: number): number => {
    let known = 0, against = 0;
    for (const x of list) {
      const m = move(x, shift === 0 ? x.open : first + ((x.open - first + shift) % span));
      if (!(Math.abs(m) > 0)) continue;
      known++; if (m < 0) against++;
    }
    return known >= 0.8 * list.length ? (100 * against) / known : Number.NaN;
  };
  const others = shifted(span, share);
  if (others.length < HABIT_RULES.shifts / 2) return nothing;
  const againstPct = share(0), chancePct = middle(others)!, p = twoSided(againstPct, others);
  return { id, entries: list.length, againstPct, chancePct, enough: true, stated: Math.abs(againstPct - chancePct) >= HABIT_RULES.leastPoints, p };
}
/** Evenly spread, so that the same wallet always gets the same answer. */
const shifted = (span: number, of: (shift: number) => number): number[] => Array.from({ length: HABIT_RULES.shifts }, (_, k) => of((span * (k + 1)) / (HABIT_RULES.shifts + 1))).filter((x) => !Number.isNaN(x));

/** Whether each trade would have won at another time, with its own side, length and fees. NaN prices leave it open. */
function resultsAt(all: readonly HabitTrade[], markets: Markets): { span: number; at(shift: number): (boolean | null)[] } {
  const first = Math.min(...all.map((x) => x.open)), last = Math.max(...all.map((x) => x.close)), span = last - first;
  return { span, at: (shift) => all.map((x) => {
    const p = markets.get(x.symbol)!, t = first + ((x.open - first + shift) % span), end = t + (x.close - x.open);
    const change = end <= last ? p.at(end) - p.at(t) : p.at(last) - p.at(t) + p.at(first + (end - last)) - p.at(first), result = change * (x.long ? 1 : -1) - x.cost;
    return Number.isNaN(result) ? null : result > 0;
  }) };
}
/**
 * How a measure of the winners against the losers stands next to the same trades at other times. In a falling month every long
 * loses more the longer it is held, and short trades lose more often to fees: that stays as it is at every other time, so it
 * does not count as a habit. The wallet itself is measured on the bars too, or a scalper would be compared with coarser prices.
 */
function besideChance(all: readonly HabitTrade[], markets: Markets, measure: (won: readonly (boolean | null)[]) => number): { real: number; others: number[] } | null {
  const results = resultsAt(all, markets), of = (shift: number): number => {
    const won = results.at(shift), known = won.filter((x) => x !== null).length, wins = won.filter((x) => x === true).length;
    return known < 0.8 * all.length || Math.min(wins, known - wins) < 3 ? Number.NaN : measure(won);
  };
  const real = of(0), others = shifted(results.span, of);
  return Number.isNaN(real) || others.length < HABIT_RULES.shifts / 2 ? null : { real, others };
}
/** The average of `values` over the losers less that over the winners. */
const lostLessWon = (values: ArrayLike<number>) => (won: readonly (boolean | null)[]): number => {
  let nLost = 0, nWon = 0, lost = 0, wins = 0;
  won.forEach((w, i) => { if (w === true) { nWon++; wins += values[i]!; } else if (w === false) { nLost++; lost += values[i]!; } });
  return lost / nLost - wins / nWon;
};

/**
 * How rarely the lengths of the winners and the losers would differ this much if winning had nothing to do with length: the
 * rank sum of the losers, two-sided, ties counted. Other times alone are no fair comparison for someone who leaves at a stop
 * or a target: moved elsewhere, a trade keeps the length that its own prices gave it.
 */
function apart(trades: readonly HabitTrade[]): number {
  const list = trades.filter((x) => x.net !== 0).map((x) => ({ ms: x.close - x.open, lost: x.net < 0 })).sort((a, b) => a.ms - b.ms), n = list.length, lost = list.filter((x) => x.lost).length;
  let ranks = 0, ties = 0;
  for (let i = 0; i < n;) {
    let j = i;
    while (j < n && list[j]!.ms === list[i]!.ms) j++;
    for (let k = i; k < j; k++) if (list[k]!.lost) ranks += (i + j + 1) / 2;
    ties += (j - i) ** 3 - (j - i);
    i = j;
  }
  const spread = Math.sqrt(((lost * (n - lost)) / 12) * (n + 1 - ties / (n * (n - 1))));
  if (!(spread > 0)) return 1;
  const z = Math.max(0, Math.abs(ranks - (lost * (n + 1)) / 2) - 0.5) / spread, t = 1 / (1 + 0.2316419 * z);
  // The tail of the normal curve (Abramowitz and Stegun 26.2.17).
  return Math.min(1, 2 * (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))));
}
/** Losers held longer than winners, or the other way: against the same trades at other times and against each other. */
function times(trades: readonly HabitTrade[], all: readonly HabitTrade[], markets: Markets): HabitCheck {
  const sides = (list: readonly HabitTrade[]) => {
    const won = list.filter((x) => x.net > 0), lost = list.filter((x) => x.net < 0), ms = (l: readonly HabitTrade[]) => middle(l.map((x) => x.close - x.open)) ?? 0;
    return { won: won.length, lost: lost.length, wonMs: ms(won), lostMs: ms(lost) };
  };
  // The reader sees the times of all trades; the check runs on those with recorded prices, and both have to say the same.
  const base = { id: 'held', ...sides(trades) } as const, seen = sides(all), nothing = { ...base, enough: false, stated: false, p: null };
  if (all.length < HABIT_RULES.leastTrades || days(all) < HABIT_RULES.leastDays || Math.min(seen.won, seen.lost) < HABIT_RULES.leastEach) return nothing;
  // Places in the order by length: one trade of a month does not outweigh the rest.
  const order = all.map((x, i) => [x.close - x.open, i] as const).sort((a, b) => a[0] - b[0]), rank = new Float64Array(all.length);
  for (let i = 0; i < order.length;) {
    let j = i;
    while (j < order.length && order[j]![0] === order[i]![0]) j++;
    for (let k = i; k < j; k++) rank[order[k]![1]] = (i + j - 1) / 2;
    i = j;
  }
  const found = besideChance(all, markets, lostLessWon(rank));
  if (!found) return nothing;
  const longer = found.real > middle(found.others)!, clear = ({ wonMs, lostMs }: ReturnType<typeof sides>) => (longer ? lostMs >= HABIT_RULES.leastRatio * wonMs : wonMs >= HABIT_RULES.leastRatio * lostMs);
  return { ...base, enough: true, stated: clear(base) && clear(seen), p: Math.max(twoSided(found.real, found.others), apart(all)) };
}

/** Back in the same market soon after a loss, more often than after a win. Someone who trades in bursts is back soon after both. */
function again(trades: readonly HabitTrade[], markets: Markets, isPriced: (x: HabitTrade) => boolean, until: number): HabitCheck {
  const opened = new Map<string, number[]>();
  for (const x of trades) if (!x.flipped) opened.set(x.symbol, [...(opened.get(x.symbol) ?? []), x.open]);
  const list = trades.filter((x) => !x.turned && x.net !== 0 && x.close + HABIT_RULES.againWithin <= until)
    .map((x) => ({ x, back: (opened.get(x.symbol) ?? []).some((t) => t >= x.close && t < x.close + HABIT_RULES.againWithin && t !== x.open) }));
  const sides = (l: typeof list) => {
    const share = (side: typeof list) => (side.length ? (100 * side.filter((y) => y.back).length) / side.length : 0), won = l.filter((y) => y.x.net > 0), lost = l.filter((y) => y.x.net < 0);
    return { won: won.length, lost: lost.length, afterWonPct: share(won), afterLostPct: share(lost) };
  };
  const all = list.filter((y) => isPriced(y.x)), base = { id: 'again', ...sides(list) } as const, seen = sides(all), nothing = { ...base, enough: false, stated: false, p: null };
  if (Math.min(seen.won, seen.lost) < HABIT_RULES.leastEachForAgain || days(all.map((y) => y.x)) < HABIT_RULES.leastDays) return nothing;
  const found = besideChance(all.map((y) => y.x), markets, lostLessWon(all.map((y) => (y.back ? 1 : 0))));
  if (!found) return nothing;
  const clear = (s: ReturnType<typeof sides>) => s.afterLostPct - s.afterWonPct >= HABIT_RULES.leastPoints;
  return { ...base, enough: true, stated: clear(base) && clear(seen), p: (1 + found.others.filter((x) => x >= found.real - 1e-12).length) / (1 + found.others.length) };
}

/** `until`: when the positions were read. */
export function habitsOf(trades: readonly HabitTrade[], prices: HabitPrices, until: number): Habits {
  const markets = new Map(Object.entries(prices).flatMap(([symbol, s]) => (s?.t.length ? [[symbol, priceOf(s)] as const] : [])));
  const isPriced = (x: HabitTrade) => markets.has(x.symbol) && !Number.isNaN(markets.get(x.symbol)!.last(x.open)), priced = trades.filter(isPriced);
  const checks = [moves('move24', priced, markets), moves('move1', priced, markets), times(trades, priced, markets), again(trades, markets, isPriced, until)];
  // Several looks at one wallet: the smallest p has to pass the strictest limit (Holm), or one in five wallets would show something.
  const run = checks.filter((c) => c.enough).sort((a, b) => a.p! - b.p!);
  const passed = new Set<HabitId>();
  for (const [i, c] of run.entries()) { if (c.p! > HABIT_RULES.errorRate / (run.length - i) + 1e-12) break; passed.add(c.id); }
  return { checks: checks.map((c) => ({ ...c, stated: c.stated && passed.has(c.id) })), priced: priced.length, entries: trades.length };
}
