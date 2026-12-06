"use client";
// Phoenix mark-price candles with volume, plus CoinGecko spot (close) as a line when available.
// Read-only: polls the web app's own /api/market routes.
import { useEffect, useRef, useState } from "react";
import {
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  HistogramSeries,
  LineSeries,
  LineStyle,
  createChart,
  type IChartApi,
  type ISeriesApi,
  type UTCTimestamp,
} from "lightweight-charts";
import type { ApiEnvelope, Bar, CandlesResponse, Timeframe } from "../../lib/market/types";
import { mergeBar, subscribeLiveCandle } from "../../lib/market/live";

// Lightweight Charts parses colours itself on a canvas: it cannot read CSS variables or
// lab() colours, so resolve each token to plain sRGB through a 1px canvas first.
function resolveColor(el: HTMLElement, color: string): string {
  const m = /^var\(\s*(--[\w-]+)\s*\)$/.exec(color.trim());
  const value = m ? getComputedStyle(el).getPropertyValue(m[1] ?? "").trim() : color;
  if (!value) return color;
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return value;
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  if (r === undefined || g === undefined || b === undefined || a === undefined) return value;
  return a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`;
}

// History and the CoinGecko spot line refresh slowly; the open candle streams live.
const POLL_MS: Record<Timeframe, number> = { "1m": 30000, "5m": 30000, "15m": 60000, "1h": 60000, "4h": 120000, "1d": 120000, "1w": 120000 };

function fmt(v: number): string {
  if (!Number.isFinite(v)) return "-";
  if (v >= 1000) return v.toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (v >= 1) return v.toFixed(2);
  return v.toPrecision(4);
}

interface Legend {
  readonly bar: Bar;
  readonly spot: number | null;
}

export interface PerpChartProps {
  readonly symbol: string;
  readonly timeframe: Timeframe;
  readonly height?: number;
  /** Grow to fill the parent's height instead of using a fixed height. */
  readonly fill?: boolean;
}

export default function PerpChart({ symbol, timeframe, height = 480, fill = false }: PerpChartProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const volRef = useRef<ISeriesApi<"Histogram"> | null>(null);
  const spotRef = useRef<ISeriesApi<"Line"> | null>(null);
  const barsRef = useRef<readonly Bar[]>([]);
  const hoverRef = useRef(false);
  const spotMapRef = useRef<Map<number, number>>(new Map());
  const colorsRef = useRef({ up: "#2fd48c", down: "#e5484d" });
  const [legend, setLegend] = useState<Legend | null>(null);
  const key = symbol + ":" + timeframe;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const status = loadedKey === key ? "ready" : failedKey === key ? "error" : "loading";
  const [spotInfo, setSpotInfo] = useState<{ pool: string } | { missing: string } | null>(null);

  // Create the chart once.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const c = (t: string) => resolveColor(el, t);
    const up = c("var(--profit)");
    const down = c("var(--loss)");
    colorsRef.current = { up, down };
    const chart = createChart(el, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: c("var(--ink-3)"),
        fontFamily: getComputedStyle(el).fontFamily,
        fontSize: 11,
        attributionLogo: false,
      },
      grid: {
        vertLines: { color: "rgba(255, 255, 255, 0.04)" },
        horzLines: { color: "rgba(255, 255, 255, 0.05)" },
      },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: "rgba(255, 255, 255, 0.08)", scaleMargins: { top: 0.06, bottom: 0.24 } },
      timeScale: { borderColor: "rgba(255, 255, 255, 0.08)", timeVisible: true, secondsVisible: false, rightOffset: 4 },
    });
    const candles = chart.addSeries(CandlestickSeries, {
      upColor: up,
      downColor: down,
      wickUpColor: up,
      wickDownColor: down,
      borderVisible: false,
      priceLineStyle: LineStyle.Dashed,
    });
    const vol = chart.addSeries(HistogramSeries, { priceScaleId: "vol", priceFormat: { type: "volume" }, lastValueVisible: false, priceLineVisible: false });
    chart.priceScale("vol").applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
    const spot = chart.addSeries(LineSeries, {
      color: c("var(--cat-info, #6aa9ff)"),
      lineWidth: 1,
      lineStyle: LineStyle.Solid,
      priceLineVisible: false,
      lastValueVisible: true,
      crosshairMarkerVisible: false,
      title: "spot",
    });
    chart.subscribeCrosshairMove((param) => {
      hoverRef.current = !!param.time;
      const bars = barsRef.current;
      const last = bars[bars.length - 1];
      if (!param.time) {
        if (last) setLegend({ bar: last, spot: spotMapRef.current.get(last.time) ?? null });
        return;
      }
      const t = param.time as number;
      const bar = bars.find((b) => b.time === t);
      if (bar) setLegend({ bar, spot: spotMapRef.current.get(t) ?? null });
    });
    chartRef.current = chart;
    candleRef.current = candles;
    volRef.current = vol;
    spotRef.current = spot;
    return () => {
      chart.remove();
      chartRef.current = null;
    };
  }, []);

  // Load and poll data whenever the market or timeframe changes.
  useEffect(() => {
    let alive = true;
    let first = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const k = symbol + ":" + timeframe;
    const load = async () => {
      try {
        const res = await fetch("/api/market/candles/" + symbol + "?tf=" + timeframe, { cache: "no-store" });
        const body = (await res.json()) as ApiEnvelope<CandlesResponse>;
        if (!alive) return;
        if (!res.ok || !body.data) throw new Error(body.error?.message ?? "Market data is unavailable.");
        const { bars, spot, spotMissing } = body.data;
        const { up, down } = colorsRef.current;
        barsRef.current = bars;
        candleRef.current?.setData(bars.map((b) => ({ time: b.time as UTCTimestamp, open: b.open, high: b.high, low: b.low, close: b.close })));
        volRef.current?.setData(
          bars.map((b) => ({
            time: b.time as UTCTimestamp,
            value: b.volume,
            color: (b.close >= b.open ? up : down).replace(/^rgb\((.*)\)$/, "rgba($1, 0.35)"),
          })),
        );
        const first0 = bars[0]?.time ?? 0;
        const spotBars = spot ? spot.bars.filter((b) => b.time >= first0) : [];
        spotMapRef.current = new Map(spotBars.map((b) => [b.time, b.close]));
        spotRef.current?.setData(spotBars.map((b) => ({ time: b.time as UTCTimestamp, value: b.close })));
        setSpotInfo(spot ? { pool: spot.poolName } : spotMissing ? { missing: spotMissing } : null);
        const last = bars[bars.length - 1];
        if (last) setLegend({ bar: last, spot: spotMapRef.current.get(last.time) ?? null });
        if (first) {
          chartRef.current?.timeScale().fitContent();
          first = false;
        }
        setLoadedKey(k);
      } catch {
        if (alive && first) setFailedKey(k);
      }
      if (alive) timer = setTimeout(load, POLL_MS[timeframe]);
    };
    void load();
    const unLive = subscribeLiveCandle(symbol, timeframe, (bar) => {
      if (!alive || !barsRef.current.length) return;
      const merged = mergeBar(barsRef.current, bar);
      if (merged === barsRef.current) return;
      barsRef.current = merged;
      const { up, down } = colorsRef.current;
      candleRef.current?.update({ time: bar.time as UTCTimestamp, open: bar.open, high: bar.high, low: bar.low, close: bar.close });
      volRef.current?.update({ time: bar.time as UTCTimestamp, value: bar.volume, color: (bar.close >= bar.open ? up : down).replace(/^rgb((.*))$/, "rgba($1, 0.35)") });
      if (!hoverRef.current) setLegend({ bar, spot: spotMapRef.current.get(bar.time) ?? null });
    });
    return () => {
      alive = false;
      unLive();
      if (timer) clearTimeout(timer);
    };
  }, [symbol, timeframe]);

  const bar = legend?.bar;
  const tone = bar && bar.close >= bar.open ? "var(--profit)" : "var(--loss)";
  return (
    <div style={{ display: "flex", flexDirection: "column", minWidth: 0, ...(fill ? { flex: 1, minHeight: 0 } : {}) }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "14px", padding: "10px 14px 0", font: "400 11px/1 var(--font-mono)", color: "var(--ink-3)" }}>
        <span style={{ color: "var(--ink-1)" }}>{symbol + "-PERP · " + timeframe}</span>
        <span>{"O "}<span style={{ color: tone }}>{bar ? fmt(bar.open) : "-"}</span></span>
        <span>{"H "}<span style={{ color: tone }}>{bar ? fmt(bar.high) : "-"}</span></span>
        <span>{"L "}<span style={{ color: tone }}>{bar ? fmt(bar.low) : "-"}</span></span>
        <span>{"C "}<span style={{ color: tone }}>{bar ? fmt(bar.close) : "-"}</span></span>
        {legend?.spot != null ? (
          <span>{"SPOT "}<span style={{ color: "var(--cat-info, #6aa9ff)" }}>{fmt(legend.spot)}</span></span>
        ) : null}
      </div>
      <div style={{ position: "relative", margin: "6px 0 0", ...(fill ? { flex: 1, minHeight: "200px" } : { height: height + "px" }) }}>
        <div ref={boxRef} style={{ position: "absolute", inset: 0 }} />
        {status !== "ready" ? (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", font: "400 12px/1 var(--font-sans)", color: "var(--ink-3)", pointerEvents: "none" }}>
            {status === "loading" ? "Loading Phoenix candles…" : "Phoenix market data is unavailable right now."}
          </div>
        ) : null}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", padding: "6px 14px 8px", font: "400 10px/1.3 var(--font-mono)", color: "var(--ink-3)" }}>
        <span>{"Candles: Phoenix mark price"}</span>
        <span>
          {spotInfo && "pool" in spotInfo ? (
            <>
              {"Spot line: "}
              <a href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer" style={{ color: "var(--ink-2)" }}>
                {"CoinGecko"}
              </a>
              {" · " + spotInfo.pool}
            </>
          ) : spotInfo && "missing" in spotInfo ? (
            spotInfo.missing
          ) : null}
        </span>
      </div>
    </div>
  );
}
