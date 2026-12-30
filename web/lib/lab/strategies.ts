// What the pages of 4lphaSim work out from the saved strategies (docs/specs/strategy-builder.md sections 18 and 19): which ones
// a list shows, in which order, and what the running ones are worth together.
import { bySort, START_EQUITY, type SavedStrategy, type SimSort, type SimSummary } from "@4lpha/strategy-engine";

/** Everybody can see it now: it is not kept private, has rules of its own, and runs. */
export const isListed = (s: SavedStrategy): boolean => s.place === "public" && s.run?.status === "running";

export type Show = "all" | "running" | "ended" | "public";
/** The column a list is sorted by. Null: its own order. */
export type Sorting = { readonly by: SimSort; readonly up: boolean } | null;
/** One press more on a column: the high end first, then the low end, then back to the list's own order. */
export const nextSort = (now: Sorting, by: SimSort): Sorting => (now?.by !== by ? { by, up: false } : now.up ? null : { by, up: true });
export const matches = (s: SavedStrategy, show: Show): boolean => show === "all" || (show === "public" ? isListed(s) : s.run?.status === show);
/** By what was changed last, or by a column; a strategy without a simulation comes last then. */
export function ordered(list: readonly SavedStrategy[], sort: Sorting): SavedStrategy[] {
  const newest = [...list].sort((a, b) => b.updatedAt - a.updatedAt), of = ({ run }: SavedStrategy) => (run ? { ...run, since: run.startedAt } : null);
  if (!sort) return newest;
  const by = bySort(sort.by, sort.up); return newest.sort((a, b) => by(of(a), of(b)));
}

export type Balance = { running: number; equity: number; pnl: number; pct: number };
/** What the running strategies are worth together, each from 1,000 virtual USDC. */
export function balanceOf(list: readonly SavedStrategy[]): Balance {
  const runs = list.map((s) => s.run).filter((r): r is SimSummary => r?.status === "running"), start = runs.length * START_EQUITY, equity = runs.reduce((sum, r) => sum + r.equity, 0);
  return { running: runs.length, equity, pnl: equity - start, pct: start ? ((equity - start) / start) * 100 : 0 };
}
export type Point = readonly [at: number, usd: number];
/** Several accounts as one line. Before an account began it counts with what it began with, so a new one makes no jump. */
export function together(lines: readonly (readonly Point[])[]): Point[] {
  const some = lines.filter((l) => l.length > 0), times = [...new Set(some.flatMap((l) => l.map(([t]) => t)))].sort((a, b) => a - b), at = some.map(() => 0);
  return times.map((t) => [t, some.reduce((sum, l, i) => {
    while (at[i]! + 1 < l.length && l[at[i]! + 1]![0] <= t) at[i]!++;
    return sum + l[at[i]!]![1];
  }, 0)]);
}

const HOUR = 3_600_000;
export const RANGES = [["1D", 24 * HOUR], ["1W", 7 * 24 * HOUR], ["All", Number.POSITIVE_INFINITY]] as const;
export type Range = (typeof RANGES)[number][0];
/** The ranges that show less than everything, and everything; none when there is nothing to choose. */
export function rangesOf(line: readonly Point[]): Range[] {
  const span = line.length ? line.at(-1)![0] - line[0]![0] : 0, shorter = RANGES.filter(([, ms]) => ms < span).map(([name]) => name);
  return shorter.length ? [...shorter, "All"] : [];
}
export function within(line: readonly Point[], range: Range): readonly Point[] {
  const ms = RANGES.find(([name]) => name === range)![1], end = line.at(-1)?.[0] ?? 0, cut = line.filter(([t]) => t >= end - ms);
  return cut.length > 1 ? cut : line;
}
