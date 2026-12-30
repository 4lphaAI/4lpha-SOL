// Recorded candles in, bars of any timeframe out. The store holds closed 15m bars, and 1h bars only for the time before
// the first 15m bar exists (stocks before spring 2026). Everything here is a pure function of the bars it is given.
import { barKey, barSpan, HOUR, isOpen, QUARTER, TIMEFRAMES, type MarketHours, type Timeframe } from './calendar.ts';
import type { MarketKind } from './markets.ts';

/** Closed candles in ascending order; `t` is the open time in ms. */
export interface Series {
  readonly t: Float64Array;
  readonly o: Float64Array;
  readonly h: Float64Array;
  readonly l: Float64Array;
  readonly c: Float64Array;
}
export type Candle = readonly [t: number, o: number, h: number, l: number, c: number];
export function series(candles: readonly Candle[]): Series {
  const column = (i: 0 | 1 | 2 | 3 | 4) => Float64Array.from(candles, (x) => x[i]);
  return { t: column(0), o: column(1), h: column(2), l: column(3), c: column(4) };
}

/** Bars of one timeframe. `end` is the close time, when a signal of the bar becomes known. */
export interface Bars extends Series {
  readonly end: Float64Array;
  readonly length: number;
}

export interface Prices {
  readonly fine?: Series;
  readonly coarse?: Series;
}

/** The first full hour covered by 15m bars; 1h bars are used before it. */
export function fineFrom(p: Prices): number {
  const first = p.fine?.t[0];
  return first === undefined ? Number.POSITIVE_INFINITY : Math.ceil(first / HOUR) * HOUR;
}
/** The instant up to which these prices are known. */
export function knownUntil(p: Prices): number {
  const fine = p.fine?.t.at(-1);
  if (fine !== undefined) return fine + QUARTER;
  const coarse = p.coarse?.t.at(-1);
  return coarse === undefined ? Number.NEGATIVE_INFINITY : coarse + HOUR;
}

export function buildBars(kind: MarketKind, hours: MarketHours, tf: Timeframe, prices: Prices): Bars {
  const t: number[] = [], end: number[] = [], o: number[] = [], h: number[] = [], l: number[] = [], c: number[] = [];
  const split = fineFrom(prices);
  const known = knownUntil(prices);
  let key = Number.NaN;
  let complete = false;
  const drop = () => { for (const column of [t, end, o, h, l, c]) column.pop(); };
  const add = (s: Series, i: number, step: number) => {
    const at = s.t[i]!;
    if (hours === 'open' && !isOpen(kind, at)) return;
    const k = barKey(kind, hours, tf, at);
    const n = t.length - 1;
    if (k === key) {
      if (!complete) return;
      h[n] = Math.max(h[n]!, s.h[i]!);
      l[n] = Math.min(l[n]!, s.l[i]!);
      c[n] = s.c[i]!;
      end[n] = Math.max(end[n]!, at + step);
      return;
    }
    key = k;
    const span = barSpan(kind, hours, tf, at);
    // The first bar of the data may lack its beginning: it would not be the bar others see.
    complete = t.length > 0 || at <= span.start;
    if (!complete) return;
    t.push(span.start); end.push(Math.max(span.end, at + step));
    o.push(s.o[i]!); h.push(s.h[i]!); l.push(s.l[i]!); c.push(s.c[i]!);
  };
  if (tf !== '15m' && prices.coarse) {
    for (let i = 0; i < prices.coarse.t.length && prices.coarse.t[i]! < split; i++) add(prices.coarse, i, HOUR);
  }
  if (prices.fine) {
    for (let i = 0; i < prices.fine.t.length; i++) if (tf === '15m' || prices.fine.t[i]! >= split) add(prices.fine, i, QUARTER);
  }
  // The last bar counts only once all of it has passed.
  if (end.length && end.at(-1)! > known) drop();
  const f = Float64Array.from.bind(Float64Array);
  return { t: f(t), end: f(end), o: f(o), h: f(h), l: f(l), c: f(c), length: t.length };
}

/** Index of the last value at or below `x` in an ascending array, or -1. */
export function lastAtOrBefore(a: Float64Array, x: number): number {
  let lo = 0, hi = a.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid]! <= x) lo = mid + 1; else hi = mid;
  }
  return lo - 1;
}
export const barHours = (tf: Timeframe): number => TIMEFRAMES[tf] / HOUR;
