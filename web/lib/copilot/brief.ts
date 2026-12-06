// Market brief: one compact card for "analyze SOL", "long or short?", "how is BTC doing?".
// Code builds every figure (price, changes, trend, funding, chart points) from plane data; the model
// only writes the analysis around it. It describes what the data shows; it is not a forecast.
import { formatRatePct } from "../money";
import type { CopilotAction, Market, Strategy } from "../types";
import { buildAction } from "./cards";
import { readTrend, type Bar, type Trend } from "./trend";

export type BriefTone = "profit" | "loss" | "muted";
export type BriefRow = { label: string; value: string; tone?: BriefTone };

export type BriefBlockData = {
  symbol: string;
  asOf: string | null;
  /** True when prices and funding came from the live market, not fixtures. */
  live: boolean;
  price: string | null;
  change24h: { value: string; tone: BriefTone } | null;
  change7d: { value: string; tone: BriefTone } | null;
  /** Closing prices for the chart, oldest first (4h bars, about 7 days). */
  chart: { interval: string; points: number[]; from: string | null; to: string | null; high: string | null; low: string | null };
  trend: { state: Trend; label: string };
  carry: { state: "met" | "not_met" | "unknown"; label: string };
  rows: BriefRow[];
  actions: CopilotAction[];
  rule: string;
};

type CandleSeries = { symbol?: string; interval?: string; bars?: Bar[] };
type FundingSeries = { symbol?: string; interval?: string; points?: Array<{ t: string; rate: string }>; apr7d?: string };

const ENTRY_APR = 0.05;
const CHART_BARS = 42; // 7 days of 4h bars
const HOURS_PER_YEAR = 24 * 365;

const TREND_LABEL: Record<Trend, string> = { up: "Uptrend", down: "Downtrend", range: "Sideways", unclear: "No clear trend", unknown: "Not enough data" };

function signed(v: number | null, digits = 1): { value: string; tone: BriefTone } | null {
  if (v === null || !Number.isFinite(v)) return null;
  const pct = v * 100;
  return { value: `${pct >= 0 ? "+" : ""}${pct.toFixed(digits)} %`, tone: pct > 0 ? "profit" : pct < 0 ? "loss" : "muted" };
}

function priceText(n: number | null): string | null {
  if (n === null || !Number.isFinite(n)) return null;
  const digits = n >= 1000 ? 0 : n >= 10 ? 2 : 4;
  return n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function usdCompact(raw: string | undefined): string {
  const n = Number(raw);
  if (!raw || !Number.isFinite(n)) return "unknown";
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(0)}K`;
  return `$${n.toFixed(0)}`;
}

/** Average funding over the last 7 days as a yearly fraction, from hourly or daily points. */
export function funding7dApr(f: FundingSeries | null, symbol: string): { apr: number | null; hours: number } {
  if (!f || (f.symbol && f.symbol !== symbol)) return { apr: null, hours: 0 };
  const pts = Array.isArray(f.points) ? f.points.filter((p) => Number.isFinite(Number(p.rate))) : [];
  const hourly = f.interval === "1h";
  const window = hourly ? 7 * 24 : 7;
  const last = pts.slice(-window);
  const hours = hourly ? last.length : last.length * 24;
  // At least six days of data, otherwise the average is not shown.
  if (hours < 6 * 24) return { apr: null, hours };
  const avg = last.reduce((s, p) => s + Number(p.rate), 0) / last.length;
  return { apr: avg * HOURS_PER_YEAR, hours };
}

export function buildBrief(input: {
  symbol: string;
  markets: unknown;
  candles: unknown;
  funding: unknown;
  carry?: Strategy;
  live: boolean;
}): BriefBlockData {
  const { symbol } = input;
  const list = Array.isArray(input.markets) ? (input.markets as Market[]) : [];
  const m = list.find((x) => x.symbol === symbol);
  const c = input.candles as CandleSeries | null;
  const bars = c && (!c.symbol || c.symbol === symbol) && Array.isArray(c.bars) ? c.bars : [];
  const closes = bars.map((b) => Number(b.c)).filter(Number.isFinite);
  const reading = readTrend(bars);

  const mark = m ? Number(m.markPrice) : NaN;
  const lastClose = closes.at(-1) ?? null;
  const price = Number.isFinite(mark) ? mark : lastClose;
  const ago = (n: number) => (closes.length > n ? closes[closes.length - 1 - n]! : null);
  const d1 = ago(6);
  const d7 = ago(42);
  const change24h = price !== null && d1 ? signed(price / d1 - 1) : null;
  const change7d = price !== null && d7 ? signed(price / d7 - 1) : null;

  const chartBars = bars.slice(-CHART_BARS);
  const points = chartBars.map((b) => Number(b.c)).filter(Number.isFinite);
  const highs = chartBars.map((b) => Number(b.h)).filter(Number.isFinite);
  const lows = chartBars.map((b) => Number(b.l)).filter(Number.isFinite);

  const f7 = funding7dApr(input.funding as FundingSeries | null, symbol);
  const nowApr = m ? Number(m.fundingApr) : NaN;
  const carryMarket = input.carry?.markets.includes(symbol) ?? false;
  const carryState: BriefBlockData["carry"]["state"] = !carryMarket || f7.apr === null ? "unknown" : f7.apr >= ENTRY_APR ? "met" : "not_met";
  const carryLabel = !carryMarket ? "No Neutral Carry market" : carryState === "met" ? "Carry entry on" : carryState === "not_met" ? "Carry entry off" : "Carry: not enough data";

  const tone = (v: number): BriefTone | undefined => (v > 0 ? "profit" : v < 0 ? "loss" : undefined);
  const rows: BriefRow[] = [
    { label: "Trend (4h)", value: TREND_LABEL[reading.trend] },
    { label: "ADX (14, 4h)", value: reading.adx === null || !Number.isFinite(reading.adx) ? "unknown" : reading.adx.toFixed(1) },
    { label: "EMA 20 vs EMA 50", value: reading.ema20 === null || reading.ema50 === null ? "unknown" : reading.ema20 > reading.ema50 ? "Above" : "Below" },
    { label: "Funding now, a year", value: Number.isFinite(nowApr) ? formatRatePct(String(nowApr)) : "unknown", tone: Number.isFinite(nowApr) ? tone(nowApr) : undefined },
    { label: "Funding 7-day avg, a year", value: f7.apr === null ? "unknown" : formatRatePct(String(f7.apr)), tone: f7.apr === null ? undefined : tone(f7.apr) },
    { label: "Volume 24h", value: usdCompact(m?.dayVolumeUsd) },
    { label: "Open interest", value: usdCompact(m?.openInterestUsd) },
  ];

  const actions: CopilotAction[] = [];
  if (input.carry && carryMarket) {
    actions.push(carryState === "met" ? buildAction("set_up", input.carry.id, symbol) : { ...buildAction("history", input.carry.id, symbol), primary: true });
    actions.push(carryState === "met" ? buildAction("history", input.carry.id, symbol) : { ...buildAction("how_it_works", input.carry.id, symbol), primary: false });
  }

  return {
    symbol,
    asOf: m?.asOf ?? chartBars.at(-1)?.t ?? null,
    live: input.live,
    price: priceText(price),
    change24h,
    change7d,
    chart: {
      interval: c?.interval ?? "4h",
      points,
      from: chartBars[0]?.t ?? null,
      to: chartBars.at(-1)?.t ?? null,
      high: highs.length ? priceText(Math.max(...highs)) : null,
      low: lows.length ? priceText(Math.min(...lows)) : null,
    },
    trend: { state: reading.trend, label: TREND_LABEL[reading.trend] },
    carry: { state: carryState, label: carryLabel },
    rows,
    actions,
    rule: "Trend: ADX(14, 4h) above 25 with EMA 20 above EMA 50 is up, below is down; under 20 is sideways. Carry entry: 7-day average funding at or above 5 % a year.",
  };
}

/** What the model sees: the same figures, labelled, so it can write the analysis without inventing any. */
export function briefForModel(b: BriefBlockData): Record<string, unknown> {
  return {
    symbol: b.symbol,
    asOf: b.asOf,
    dataSource: b.live ? "live Phoenix market data" : "sample",
    price: b.price,
    change24h: b.change24h?.value ?? "unknown",
    change7d: b.change7d?.value ?? "unknown",
    range7d: { high: b.chart.high, low: b.chart.low },
    trend: b.trend.label,
    carryEntryRule: b.carry.label,
    figures: Object.fromEntries(b.rows.map((r) => [r.label, r.value])),
    note:
      "The user sees a card with the price chart, the trend and carry pills and all these figures. Do not repeat them in a table. Write the analysis below it: the bold reading line, then a comparison table with columns for Long, Short and Delta-neutral carry and rows for trend alignment, funding paid or received at the rate now, and main risk, then why, risks and next step. Never predict a price or give a target or entry. Rates are the rate now or a past average, never an expected return.",
  };
}
