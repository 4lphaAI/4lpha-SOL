"use client";
// An account over time (solid) and, where it is given, something to hold it against (dashed).
import { useEffect, useRef } from "react";
import { ColorType, LineSeries, LineStyle, TickMarkType, createChart, type IChartApi, type ISeriesApi, type Time, type UTCTimestamp } from "lightweight-charts";
import { CHART_BASE, resolveColor } from "@/components/market/chartUtil";
import { dollars } from "./format";

/** The data stays in UTC; only its labels are in the reader's time, so that a clock change never puts it out of order. */
const words = (options: Intl.DateTimeFormatOptions) => { const f = new Intl.DateTimeFormat("en-GB", options); return (t: Time) => f.format(Number(t) * 1000); };
const LOCAL = { clock: words({ hour: "2-digit", minute: "2-digit" }), day: words({ day: "numeric", month: "short" }), month: words({ month: "short" }), year: words({ year: "numeric" }), full: words({ day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) };
const tick = (t: Time, type: TickMarkType) => (type === TickMarkType.Year ? LOCAL.year : type === TickMarkType.Month ? LOCAL.month : type === TickMarkType.DayOfMonth ? LOCAL.day : LOCAL.clock)(t);

type Props = { readonly line: readonly (readonly [time: number, usd: number, other: number | null])[]; readonly label: string; /** Times of the reader instead of UTC. */ readonly local?: boolean };
export default function EquityChart({ line, label, local = false }: Props) {
  const box = useRef<HTMLDivElement>(null), drawn = useRef<{ chart: IChartApi; equity: ISeriesApi<"Line">; hold: ISeriesApi<"Line"> } | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const chart = createChart(el, {
      ...CHART_BASE,
      layout: { background: { type: ColorType.Solid, color: "transparent" }, textColor: resolveColor(el, "var(--ink-3)"), fontFamily: getComputedStyle(el).fontFamily, fontSize: 10, attributionLogo: false },
      timeScale: { ...CHART_BASE.timeScale, rightOffset: 0, fixLeftEdge: true, fixRightEdge: true, ...(local ? { tickMarkFormatter: tick } : {}) }, handleScroll: false, handleScale: false,
      localization: { ...CHART_BASE.localization, ...(local ? { timeFormatter: LOCAL.full } : {}) },
    });
    const common = { priceLineVisible: false, lastValueVisible: false, crosshairMarkerRadius: 3 };
    const hold = chart.addSeries(LineSeries, { ...common, color: resolveColor(el, "var(--ink-4)"), lineWidth: 1, lineStyle: LineStyle.Dashed });
    const equity = chart.addSeries(LineSeries, { ...common, color: resolveColor(el, "var(--brand)"), lineWidth: 2 });
    drawn.current = { chart, equity, hold };
    chart.timeScale().subscribeSizeChange(() => chart.timeScale().fitContent());
    return () => { drawn.current = null; chart.remove(); };
  }, [local]);
  // New figures move the line; the chart stays.
  useEffect(() => {
    const d = drawn.current;
    if (!d) return;
    // An account that has moved by little shows its cents.
    const values = line.map((p) => p[1]), cents = Math.max(...values) - Math.min(...values) < 20;
    const priceFormat = { type: "custom" as const, formatter: (v: number) => (cents ? dollars(v) : dollars(v).replace(/\.\d+$/, "")), minMove: 0.01 };
    d.equity.applyOptions({ priceFormat }); d.hold.applyOptions({ priceFormat });
    // The chart takes each time once, in order.
    const at = (t: number) => Math.floor(t / 1000) as UTCTimestamp, points = line.filter(([t], i) => i === 0 || at(t) > at(line[i - 1]![0]));
    d.equity.setData(points.map(([t, usd]) => ({ time: at(t), value: usd })));
    d.hold.setData(points.flatMap(([t, , h]) => (h === null ? [] : [{ time: at(t), value: h }])));
    d.chart.timeScale().fitContent();
  }, [line, local]);
  return <div ref={box} style={{ height: 180 }} role="img" aria-label={label} />;
}
