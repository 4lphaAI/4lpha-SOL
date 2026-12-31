// The chart on top of 4lphaSim (docs/specs/strategy-builder.md section 26): the return of the strategies that lead the
// list, over time. Every point is an account value that the runner wrote down while it looked, against the value at the moment
// others could see the account for the first time. Where nobody looked there is no line, and nothing is filled in.
import { DAY, HOUR, QUARTER, type ChartPoint, type ChartRange, type Performance, type PerformanceLine } from '../../packages/strategy-engine/index.ts';
import type { Standing } from './community.ts';
import type { EquityPoint, RunEvent } from './store.ts';

export const MOST_LINES = 10;
/** Points of one line that are sent. A longer line keeps the lowest and the highest of each stretch. */
export const MOST_POINTS = 300;
const MINUTE = 60_000, SPAN: Record<ChartRange, number> = { '1d': DAY, '7d': 7 * DAY, '30d': 30 * DAY, all: Number.POSITIVE_INFINITY };
export interface Written { readonly equity: readonly EquityPoint[]; readonly events: readonly RunEvent[] }
/** Prices of a market: when, and how much. In order. */
export type Prices = readonly (readonly [at: number, price: number])[];

/** Cut wherever a whole step passed without a point. `step`: how far apart points are written around that time. */
export function partsOf(points: readonly ChartPoint[], step: (at: number) => number): ChartPoint[][] {
  const out: ChartPoint[][] = [];
  for (const p of points) {
    const part = out.at(-1), last = part?.at(-1);
    if (part && last && p[0] - last[0] <= 2 * step(p[0]) + MINUTE) part.push(p); else out.push([p]);
  }
  return out;
}
/** The first, the last, and the lowest and the highest of each stretch: points that were there, in their order. */
export function thin(points: readonly ChartPoint[], size: number): readonly ChartPoint[] {
  const out: ChartPoint[] = [];
  for (let i = 0; i < points.length;) {
    const stretch = Math.floor(points[i]![0] / size);
    let low = points[i]!, high = low;
    for (; i < points.length && Math.floor(points[i]![0] / size) === stretch; i++) { const p = points[i]!; if (p[1] < low[1]) low = p; if (p[1] > high[1]) high = p; }
    out.push(...(low === high ? [low] : low[0] < high[0] ? [low, high] : [high, low]));
  }
  if (out[0] !== points[0]) out.unshift(points[0]!);
  if (out.at(-1) !== points.at(-1)) out.push(points.at(-1)!);
  return out;
}
function drawn(points: readonly ChartPoint[], step: (at: number) => number, from: number, now: number): ChartPoint[][] {
  const parts = partsOf(points, step).map((part) => part.filter((p) => p[0] >= from)).filter((part) => part.length), count = parts.reduce((n, part) => n + part.length, 0);
  return count <= MOST_POINTS ? parts : parts.map((part) => [...thin(part, (now - from) / (MOST_POINTS / 2 - 1))]);
}

const round = (x: number): number => Math.round(x * 1e4) / 1e4;
/** The return of one account from the moment it was public. Its last point is the return in the list. */
export function pointsOf({ entry, run, shown }: Standing, { equity, events }: Written, now: number): ChartPoint[] {
  const blind = events.flatMap((e) => (e.kind === 'gap' ? [[e.from, e.at] as const] : [])), since = entry.note?.since ?? Number.POSITIVE_INFINITY, out: ChartPoint[] = [[shown.at, 0]];
  // A value that was written while no price came is the one of before, not one of that time.
  for (const p of equity) if (p.at > out.at(-1)![0] && p.at < now && p.at <= Math.max(since, run.startedAt) && !blind.some(([from, to]) => p.at > from + MINUTE && p.at < to)) out.push([p.at, round((p.usd / shown.equity - 1) * 100)]);
  if (!entry.note && now > out.at(-1)![0]) out.push([now, entry.returnPct]);
  return out;
}
function benchmarkOf(prices: Prices, live: number | null, begins: number, from: number, now: number): Performance['benchmark'] {
  // What it cost when the first line begins.
  const before = prices.findLast((p) => p[0] <= begins), base = before && begins - before[0] <= HOUR ? before : null;
  if (!base) return null;
  const points: ChartPoint[] = [[begins, 0]];
  for (const [at, price] of prices) if (at > begins && at < now) points.push([at, round((price / base[1] - 1) * 100)]);
  if (live !== null) points.push([now, round((live / base[1] - 1) * 100)]);
  return { symbol: 'BTC', returnPct: points.at(-1)![1], parts: drawn(points, () => QUARTER, from, now) };
}
const median = (x: readonly number[]): number | null => { const s = [...x].sort((a, b) => a - b), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2; };

/** `standing`: the list in its own order, which has those without a trade last. */
export const chosen = (standing: readonly Standing[]): readonly Standing[] => standing.filter(({ entry: e }) => e.trades + e.open > 0).slice(0, MOST_LINES);
export function performanceOf(standing: readonly Standing[], written: ReadonlyMap<string, Written>, btc: { readonly prices: Prices; readonly live: number | null }, range: ChartRange, now: number): Performance {
  const returns = standing.flatMap(({ entry: e }) => (e.trades + e.open > 0 ? [e.returnPct] : [])), some = chosen(standing), begins = some.length ? Math.min(...some.map((x) => x.shown.at)) : now, from = Math.max(begins, now - SPAN[range]);
  const lines = some.map((x): PerformanceLine => {
    const step = (at: number) => (at - x.run.startedAt < DAY ? QUARTER : HOUR);
    return { entry: x.entry, parts: drawn(pointsOf(x, written.get(x.run.id) ?? { equity: [], events: [] }, now), step, from, now) };
  });
  return { at: now, begins, from, range, lines, benchmark: some.length ? benchmarkOf(btc.prices, btc.live, begins, from, now) : null, total: standing.length, traded: returns.length, positive: returns.filter((x) => x > 0).length, medianPct: median(returns) };
}
