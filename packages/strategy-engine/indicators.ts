// Indicators over closed bars. Each value at index i uses bars 0..i only. A value that does not exist yet is NaN, and
// every comparison with NaN is false.

export function ema(x: Float64Array, n: number): Float64Array {
  const out = new Float64Array(x.length);
  const k = 2 / (n + 1);
  let e = x[0] ?? 0;
  for (let i = 0; i < x.length; i++) out[i] = e = x[i]! * k + e * (1 - k);
  return out;
}

export function sma(x: Float64Array, n: number): Float64Array {
  const out = new Float64Array(x.length).fill(Number.NaN);
  let sum = 0;
  for (let i = 0; i < x.length; i++) {
    sum += x[i]!;
    if (i >= n) sum -= x[i - n]!;
    if (i >= n - 1) out[i] = sum / n;
  }
  return out;
}

/** Standard deviation of the last n values (population), as Bollinger bands use it. */
export function deviation(x: Float64Array, n: number): Float64Array {
  const out = new Float64Array(x.length).fill(Number.NaN);
  for (let i = n - 1; i < x.length; i++) {
    let mean = 0;
    for (let j = i - n + 1; j <= i; j++) mean += x[j]!;
    mean /= n;
    let v = 0;
    for (let j = i - n + 1; j <= i; j++) v += (x[j]! - mean) ** 2;
    out[i] = Math.sqrt(v / n);
  }
  return out;
}

const trueRange = (h: Float64Array, l: Float64Array, c: Float64Array, i: number): number => {
  const before = i ? c[i - 1]! : c[0]!;
  return i ? Math.max(h[i]! - l[i]!, Math.abs(h[i]! - before), Math.abs(l[i]! - before)) : h[0]! - l[0]!;
};
/** Wilder's running average: the plain average of the first n values, then (n - 1 old + 1 new) / n. */
function wilder(value: (i: number) => number, length: number, first: number, n: number): Float64Array {
  const out = new Float64Array(length).fill(Number.NaN);
  let a = 0;
  for (let i = first; i < length; i++) {
    const seen = i - first + 1;
    a = seen <= n ? a + value(i) / n : (a * (n - 1) + value(i)) / n;
    if (seen >= n) out[i] = a;
  }
  return out;
}
export const atr = (h: Float64Array, l: Float64Array, c: Float64Array, n: number): Float64Array =>
  wilder((i) => trueRange(h, l, c, i), c.length, 0, n);

export function rsi(c: Float64Array, n: number): Float64Array {
  const up = wilder((i) => Math.max(c[i]! - c[i - 1]!, 0), c.length, 1, n);
  const down = wilder((i) => Math.max(c[i - 1]! - c[i]!, 0), c.length, 1, n);
  return up.map((u, i) => (down[i] === 0 ? (u === 0 ? 50 : 100) : 100 - 100 / (1 + u / down[i]!)));
}

export function adx(h: Float64Array, l: Float64Array, c: Float64Array, n: number): Float64Array {
  const move = (i: number, side: 1 | -1): number => {
    const up = h[i]! - h[i - 1]!, down = l[i - 1]! - l[i]!;
    return side > 0 ? (up > down && up > 0 ? up : 0) : down > up && down > 0 ? down : 0;
  };
  const tr = wilder((i) => trueRange(h, l, c, i), c.length, 1, n);
  const plus = wilder((i) => move(i, 1), c.length, 1, n);
  const minus = wilder((i) => move(i, -1), c.length, 1, n);
  const dx = (i: number): number => {
    const sum = plus[i]! + minus[i]!;
    return tr[i]! > 0 && sum > 0 ? (100 * Math.abs(plus[i]! - minus[i]!)) / sum : 0;
  };
  return wilder(dx, c.length, n, n);
}

export function macd(c: Float64Array, fast: number, slow: number, signal: number): { line: Float64Array; signal: Float64Array } {
  const s = ema(c, slow);
  const line = ema(c, fast).map((f, i) => f - s[i]!);
  return { line, signal: ema(line, signal) };
}

/** Highest or lowest of the n values before i (i itself not included). */
export function previousExtreme(x: Float64Array, n: number, highest: boolean): Float64Array {
  const out = new Float64Array(x.length).fill(Number.NaN);
  const queue: number[] = [];
  let head = 0;
  for (let i = 0; i < x.length; i++) {
    while (head < queue.length && queue[head]! < i - n) head++;
    if (i >= n) out[i] = x[queue[head]!]!;
    while (queue.length > head && (highest ? x[queue.at(-1)!]! <= x[i]! : x[queue.at(-1)!]! >= x[i]!)) queue.pop();
    queue.push(i);
  }
  return out;
}

/** Lowest or median of the last n values, i included. NaN until n values exist. */
export function windowStat(x: Float64Array, n: number, stat: 'lowest' | 'median'): Float64Array {
  const out = new Float64Array(x.length).fill(Number.NaN);
  const sorted: number[] = [];
  const place = (v: number): number => {
    let lo = 0, hi = sorted.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (sorted[mid]! < v) lo = mid + 1; else hi = mid; }
    return lo;
  };
  let first = 0;
  while (first < x.length && Number.isNaN(x[first]!)) first++;
  for (let i = first; i < x.length; i++) {
    sorted.splice(place(x[i]!), 0, x[i]!);
    if (sorted.length > n) sorted.splice(place(x[i - n]!), 1);
    if (sorted.length === n) out[i] = stat === 'lowest' ? sorted[0]! : median(sorted);
  }
  return out;
}
/** Median of an already sorted list. */
export function median(sorted: readonly number[]): number {
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}
