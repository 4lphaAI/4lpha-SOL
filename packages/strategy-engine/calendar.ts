// When Phoenix takes a price from outside markets (section 5.2, "Weekends"). Crypto: always. Stocks: Sunday 20:00 to
// Friday 20:00 New York time. Gold: Sunday 18:00 to Friday 17:00 with a break from 17:00 to 18:00. The rest of the time
// Phoenix moves the last outside price with its own book. Hours and holidays from June 2026 on are Phoenix's published
// calendars (read 2026-12-24); earlier holidays are the US exchange holidays in the same pattern.
import type { MarketKind } from './markets.ts';

export const MINUTE = 60_000;
export const QUARTER = 15 * MINUTE;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

const nthSunday = (year: number, month: number, n: number): number => {
  const first = Date.UTC(year, month, 1);
  return first + (((7 - new Date(first).getUTCDay()) % 7) + 7 * (n - 1)) * DAY;
};
const dst = new Map<number, readonly [number, number]>();
/** New York's offset from UTC in ms: -4 h from the second Sunday of March to the first Sunday of November, else -5 h. */
export function newYorkOffset(ms: number): number {
  const year = new Date(ms).getUTCFullYear();
  let span = dst.get(year);
  if (!span) {
    span = [nthSunday(year, 2, 2) + 7 * HOUR, nthSunday(year, 10, 1) + 6 * HOUR];
    dst.set(year, span);
  }
  return (ms >= span[0] && ms < span[1] ? -4 : -5) * HOUR;
}

/** Closed hours on single days, New York time: date, first hour, last hour (not included). */
type Closure = readonly [date: string, from: number, to: number];
const STOCK_CLOSURES: readonly Closure[] = [
  ['2025-12-24', 13, 24], ['2025-12-25', 0, 20], ['2025-12-31', 20, 24], ['2026-01-01', 0, 20],
  ['2026-01-18', 20, 24], ['2026-01-19', 0, 20], ['2026-02-15', 20, 24], ['2026-02-16', 0, 20],
  ['2026-04-02', 20, 24], ['2026-04-03', 0, 24], ['2026-05-24', 20, 24], ['2026-05-25', 0, 20],
  ['2026-06-18', 20, 24], ['2026-06-19', 0, 24], ['2026-07-02', 20, 24], ['2026-07-03', 0, 24],
  ['2026-09-06', 0, 24], ['2026-09-07', 0, 20], ['2026-11-25', 20, 24], ['2026-11-26', 0, 20],
  ['2026-11-27', 13, 24], ['2026-12-24', 13, 24], ['2026-12-25', 0, 24], ['2026-12-31', 20, 24], ['2027-01-01', 0, 24],
];
const GOLD_CLOSURES: readonly Closure[] = [
  ['2025-12-24', 13.75, 24], ['2025-12-25', 0, 18], ['2025-12-31', 17, 24], ['2026-01-01', 0, 18],
  ['2026-01-19', 14.5, 18], ['2026-02-16', 14.5, 18], ['2026-04-02', 17, 24], ['2026-04-03', 0, 24],
  ['2026-05-25', 14.5, 18], ['2026-06-19', 13, 24], ['2026-07-03', 13, 24], ['2026-09-07', 14.5, 18],
  ['2026-11-26', 14.5, 18], ['2026-11-27', 14.75, 24], ['2026-12-24', 13.75, 24], ['2026-12-25', 0, 24],
  ['2026-12-31', 17, 24], ['2027-01-01', 0, 24],
];
const byDay = (list: readonly Closure[]): ReadonlyMap<number, Closure> => new Map(list.map((c) => [Date.parse(c[0]) / DAY, c]));
const CLOSURES = { stock: byDay(STOCK_CLOSURES), gold: byDay(GOLD_CLOSURES) } as const;

/** Local wall clock of an instant: day number since 1970-01-01, weekday (0 = Sunday) and hour with its fraction. */
export function wallClock(ms: number, zone: 'utc' | 'new_york'): { day: number; weekday: number; hour: number } {
  const local = zone === 'utc' ? ms : ms + newYorkOffset(ms);
  const day = Math.floor(local / DAY);
  return { day, weekday: (((day + 4) % 7) + 7) % 7, hour: (local - day * DAY) / HOUR };
}

/** Is the outside market open during the quarter hour that starts at `ms`? */
export function isOpen(kind: MarketKind, ms: number): boolean {
  if (kind === 'crypto') return true;
  const { day, weekday, hour } = wallClock(ms, 'new_york');
  if (weekday === 6) return false;
  if (kind === 'stock' ? (weekday === 0 && hour < 20) || (weekday === 5 && hour >= 20)
    : (weekday === 0 && hour < 18) || (weekday === 5 && hour >= 17) || (hour >= 17 && hour < 18)) return false;
  const closed = CLOSURES[kind].get(day);
  return !closed || hour < closed[1] || hour >= closed[2];
}

export type MarketHours = 'open' | 'always';
export const TIMEFRAMES = { '15m': QUARTER, '1h': HOUR, '4h': 4 * HOUR, '1d': DAY } as const;
export type Timeframe = keyof typeof TIMEFRAMES;
export const isTimeframe = (s: unknown): s is Timeframe => typeof s === 'string' && Object.hasOwn(TIMEFRAMES, s);

/** 4h and daily bars of stocks and gold start at the hour the outside market opens (New York time). */
const ANCHOR = { stock: 20 * HOUR, gold: 18 * HOUR } as const;
const onUtcGrid = (kind: MarketKind, hours: MarketHours, tf: Timeframe): boolean =>
  kind === 'crypto' || hours === 'always' || TIMEFRAMES[tf] <= HOUR;

/** The bar an instant belongs to: a key that is equal for all quarter hours of one bar. */
export function barKey(kind: MarketKind, hours: MarketHours, tf: Timeframe, ms: number): number {
  const size = TIMEFRAMES[tf];
  if (onUtcGrid(kind, hours, tf) || kind === 'crypto') return Math.floor(ms / size);
  return Math.floor((ms + newYorkOffset(ms) - ANCHOR[kind]) / size);
}

/** First and last instant of the bar that holds the open quarter hour at `ms`; with `open`, without its closed edges. */
export function barSpan(kind: MarketKind, hours: MarketHours, tf: Timeframe, ms: number): { start: number; end: number } {
  const size = TIMEFRAMES[tf];
  let start: number;
  if (onUtcGrid(kind, hours, tf) || kind === 'crypto') start = Math.floor(ms / size) * size;
  else {
    const offset = newYorkOffset(ms);
    start = barKey(kind, hours, tf, ms) * size + ANCHOR[kind] - offset;
  }
  let end = start + size;
  if (kind !== 'crypto' && hours === 'open') {
    while (start < ms && !isOpen(kind, start)) start += QUARTER;
    while (end - QUARTER > ms && !isOpen(kind, end - QUARTER)) end -= QUARTER;
  }
  return { start, end };
}

/** Close times of every bar in a period. */
export function barCloses(kind: MarketKind, hours: MarketHours, tf: Timeframe, from: number, to: number): number[] {
  const out: number[] = [];
  let key = Number.NaN;
  for (let q = Math.ceil(from / QUARTER) * QUARTER; q < to; q += QUARTER) {
    if (hours === 'open' && !isOpen(kind, q)) continue;
    const k = barKey(kind, hours, tf, q);
    if (k === key) continue;
    key = k;
    out.push(barSpan(kind, hours, tf, q).end);
  }
  return out;
}
