// The geometry of the chart on top of 4lphaSim: where a point stands, what the axes say, and which line is under the pointer.
// Lines go straight from one recorded point to the next, and never across a hole between two parts.
import type { ChartPoint, Performance } from "@4lpha/strategy-engine";

const HOUR = 3_600_000, DAY = 24 * HOUR;
/** A line ready to draw. */
export interface Drawn { readonly id: string; readonly parts: readonly (readonly ChartPoint[])[] }
export const drawnOf = (p: Performance): readonly Drawn[] => p.lines.map(({ entry, parts }) => ({ id: entry.id, parts }));
export const domainOf = (p: Performance): readonly [number, number] => [p.from, Math.max(p.at, p.from + 1)];

/** Round numbers around the values, with zero always among them. */
export function scaleOf(values: readonly number[], most = 5): { readonly low: number; readonly high: number; readonly ticks: readonly number[] } {
  let low = 0, high = 0;
  for (const v of values) { if (v < low) low = v; if (v > high) high = v; }
  const span = Math.max(high - low, 0.5), raw = span / (most - 1), unit = 10 ** Math.floor(Math.log10(raw)), step = ([1, 2, 2.5, 5, 10].find((m) => m * unit >= raw * 0.999) ?? 10) * unit;
  const first = Math.floor(low / step + 1e-9), last = Math.max(Math.ceil(high / step - 1e-9), first + 1);
  return { low: first * step, high: last * step, ticks: Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toFixed(6))) };
}
export interface Tick { readonly at: number; readonly text: string }
const words = (o: Intl.DateTimeFormatOptions) => { const f = new Intl.DateTimeFormat("en-GB", o); return (t: number) => f.format(t); };
const CLOCK = words({ hour: "2-digit", minute: "2-digit" });
const date = words({ day: "numeric", month: "short" });
export const moment = words({ day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const STEPS = [1, 2, 3, 6, 12, 24, 48, 120, 168, 240, 336, 720, 1_440, 2_160].map((h) => h * HOUR);
/** `most`: how many labels have room. Dates and hours are those of the reader. */
export function ticksOf([from, to]: readonly [number, number], most: number): readonly Tick[] {
  const step = STEPS.find((s) => (to - from) / s <= most) ?? Math.ceil((to - from) / most / DAY) * DAY, out: Tick[] = [];
  const d = new Date(from);
  d.setHours(0, 0, 0, 0);
  // Counted in hours and days of the calendar, so that midnight stays midnight when the clock changes.
  while (d.getTime() <= to) {
    if (d.getTime() >= from) out.push({ at: d.getTime(), text: d.getHours() ? CLOCK(d.getTime()) : date(d.getTime()) });
    if (step >= DAY) d.setDate(d.getDate() + step / DAY); else d.setHours(d.getHours() + step / HOUR);
  }
  return out;
}

export const pathOf = (parts: Drawn["parts"], x: (v: number) => number, y: (v: number) => number): string =>
  // A point that stands alone is a dot: a line of no length with round ends.
  parts.map((part) => `M${part.map(([at, v]) => `${x(at).toFixed(1)} ${y(v).toFixed(1)}`).join("L")}${part.length === 1 ? "h0" : ""}`).join("");

/** The last recorded point by then. Nothing before the line begins, in a hole, or after it ends. */
export function pointAt(parts: Drawn["parts"], at: number): ChartPoint | null {
  const part = parts.find((x) => x[0]![0] <= at && x.at(-1)![0] >= at);
  return part?.findLast((p) => p[0] <= at) ?? null;
}
/** Where the drawn line is at that place, for finding the one under the pointer. Never shown as a figure. */
export function heightAt(parts: Drawn["parts"], at: number): number | null {
  const part = parts.find((x) => x[0]![0] <= at && x.at(-1)![0] >= at), i = part?.findIndex((p) => p[0] >= at) ?? -1;
  if (!part || i < 0) return null;
  const b = part[i]!, a = part[i - 1] ?? b;
  return b[0] === a[0] ? b[1] : a[1] + ((b[1] - a[1]) * (at - a[0])) / (b[0] - a[0]);
}
/** The recorded moment closest to the pointer. */
export function snap(lines: readonly Drawn[], at: number): number | null {
  let best: number | null = null;
  for (const { parts } of lines) for (const part of parts) for (const [t] of part) if (best === null || Math.abs(t - at) < Math.abs(best - at)) best = t;
  return best;
}
/** A strategy keeps its colour as long as it is on the chart, whatever its place; a new one takes the first that is free. */
export function colours(before: Readonly<Record<string, number>>, ids: readonly string[]): Readonly<Record<string, number>> {
  if (ids.length === Object.keys(before).length && ids.every((id) => id in before)) return before;
  const out: Record<string, number> = {};
  for (const id of ids) if (id in before) out[id] = before[id]!;
  const used = new Set(Object.values(out));
  for (const id of ids) if (!(id in out)) { let n = 0; while (used.has(n)) n++; used.add(n); out[id] = n; }
  return out;
}
