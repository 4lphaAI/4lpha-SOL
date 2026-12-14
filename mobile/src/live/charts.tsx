// Live versions of the market detail charts; the data comes from ./market. Basis and Funding keep
// the design's geometry and colours; Price is a candle chart with volume (operator request 2026-12-09).

import React, { useSyncExternalStore } from 'react'
import { Line, Polygon, Polyline, Rect, Text as SvgText } from 'react-native-svg'

import { E, SvgE, X } from '../proto/runtime/E'
import { groupFixed } from './format'
import { CHART_BARS, priceDecimals, basisSeries, chartSeries, fundingSeries, marketVersion, subscribeMarket } from './market'

const MUTED = '#A3ADB6'
const GRID = 'rgba(255,255,255,.07)'
const FONT = 'Inter_400Regular'

const useMarket = () => useSyncExternalStore(subscribeMarket, marketVersion)

const label = (sym: string, p: number) => {
  const dp = p >= 1000 ? 0 : priceDecimals(sym)
  return groupFixed(p, dp, dp)
}

const hhmm = (sec: number) => {
  const d = new Date(sec * 1000)
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
}

const UP = '#2FD48C'
const DOWN = '#E5484D'
const TEXT = '#F6F8F9'

const pad2 = (n: number) => String(n).padStart(2, '0')
const timeLabel = (sec: number, tf: string) => {
  const d = new Date(sec * 1000)
  const day = `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
  return tf === '1d' ? `${d.getFullYear()}-${day}` : `${day} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}
const compact = (n: number) => {
  const f = (x: number) => (x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2))
  return n >= 1e6 ? f(n / 1e6) + 'M' : n >= 1e3 ? f(n / 1e3) + 'K' : f(n)
}

// Geometry of the candle chart (viewBox 380 x 296): price pane, time axis, volume pane.
const PL = 2
const PR = 328
const PT = 12
const PB = 206
const TIME_Y = 222
const VOL_LABEL_Y = 238
const VT = 244
const VB = 292

/** Price tab: Phoenix mark candles with volume, CoinGecko spot as a dashed line. */
export function PriceChart({ sym, tf }: { sym: string; tf: string }) {
  useMarket()
  const d = chartSeries(sym, tf)
  const rows = [0, 1, 2, 3, 4]
  let body: React.ReactNode = rows.map((k) => {
    const y = PT + ((PB - PT) * k) / 4
    return <Line key={'g' + k} x1={String(PL)} x2={String(PR)} y1={y.toFixed(1)} y2={y.toFixed(1)} stroke={GRID} />
  })
  let caption = ''
  if (d && d.mark.length >= 2) {
    const n = d.mark.length
    const step = (PR - PL) / CHART_BARS
    const bw = Math.max(1, step * 0.64)
    const cx = (i: number) => PR - (n - i - 0.5) * step
    const spots = d.mark.map((b) => d.spot.get(b.time))
    const vals = [...d.mark.map((b) => b.high), ...d.mark.map((b) => b.low), ...spots.filter((s): s is number => !!s)]
    let hi = Math.max(...vals)
    let lo = Math.min(...vals)
    const span = hi - lo || hi * 0.002
    hi += span * 0.04
    lo -= span * 0.04
    const y = (p: number) => PT + ((hi - p) / (hi - lo)) * (PB - PT)
    const last = d.mark[n - 1].close
    const ly = y(last)
    // spot: one dashed line per run of candles with a CoinGecko observation; a gap stays a gap
    const runs: string[][] = []
    let run: string[] = []
    spots.forEach((s, i) => {
      if (s) run.push(`${cx(i).toFixed(1)},${y(s).toFixed(1)}`)
      else if (run.length) {
        runs.push(run)
        run = []
      }
    })
    if (run.length) runs.push(run)
    let iH = 0
    let iL = 0
    d.mark.forEach((b, i) => {
      if (b.high > d.mark[iH].high) iH = i
      if (b.low < d.mark[iL].low) iL = i
    })
    const marker = (i: number, p: number, key: string) => {
      const x = cx(i)
      const yy = y(p)
      const left = x > (PL + PR) / 2
      return (
        <React.Fragment key={key}>
          <Line x1={(left ? x - 2 : x + 2).toFixed(1)} x2={(left ? x - 14 : x + 14).toFixed(1)} y1={yy.toFixed(1)} y2={yy.toFixed(1)} stroke={TEXT} strokeWidth="0.8" />
          <SvgText x={(left ? x - 16 : x + 16).toFixed(1)} y={(yy + 3.5).toFixed(1)} fill={TEXT} fontFamily={FONT} fontSize="10.5" textAnchor={left ? 'end' : 'start'}>
            {label(sym, p)}
          </SvgText>
        </React.Fragment>
      )
    }
    const vmax = Math.max(...d.mark.map((b) => b.volume || 0))
    const vy = (v: number) => VB - (vmax > 0 ? (v / vmax) * (VB - VT) : 0)
    const cols = [Math.round(n / 3), Math.round((2 * n) / 3)].filter((i) => i > 0 && i < n)
    body = (
      <>
        {rows.map((k) => {
          const gy = PT + ((PB - PT) * k) / 4
          const near = Math.abs(gy - ly) < 11
          return (
            <React.Fragment key={'g' + k}>
              <Line x1={String(PL)} x2={String(PR)} y1={gy.toFixed(1)} y2={gy.toFixed(1)} stroke={GRID} />
              {near ? null : (
                <SvgText x="378" y={(gy + 4).toFixed(1)} fill={MUTED} fontFamily={FONT} fontSize="10.5" textAnchor="end">
                  {label(sym, hi - ((hi - lo) * k) / 4)}
                </SvgText>
              )}
            </React.Fragment>
          )
        })}
        {cols.map((i) => (
          <React.Fragment key={'c' + i}>
            <Line x1={cx(i).toFixed(1)} x2={cx(i).toFixed(1)} y1={String(PT)} y2={String(VB)} stroke={GRID} />
            <SvgText x={cx(i).toFixed(1)} y={String(TIME_Y)} fill={MUTED} fontFamily={FONT} fontSize="10.5" textAnchor="middle">
              {timeLabel(d.mark[i].time, d.tf)}
            </SvgText>
          </React.Fragment>
        ))}
        {d.mark.map((b, i) => {
          const c = b.close >= b.open ? UP : DOWN
          const x = cx(i)
          const top = y(Math.max(b.open, b.close))
          const h = Math.max(1, Math.abs(y(b.open) - y(b.close)))
          return (
            <React.Fragment key={b.time}>
              <Line x1={x.toFixed(2)} x2={x.toFixed(2)} y1={y(b.high).toFixed(1)} y2={y(b.low).toFixed(1)} stroke={c} strokeWidth="1" />
              <Rect x={(x - bw / 2).toFixed(2)} y={top.toFixed(1)} width={bw.toFixed(2)} height={h.toFixed(1)} fill={c} />
              {b.volume > 0 ? <Rect x={(x - bw / 2).toFixed(2)} y={vy(b.volume).toFixed(1)} width={bw.toFixed(2)} height={Math.max(0.5, VB - vy(b.volume)).toFixed(1)} fill={c} opacity="0.45" /> : null}
            </React.Fragment>
          )
        })}
        {runs.filter((r) => r.length > 1).map((r, k) => (
          <Polyline key={'s' + k} points={r.join(' ')} fill="none" stroke={MUTED} strokeWidth="1.2" strokeLinejoin="round" strokeDasharray="3 3" />
        ))}
        {marker(iH, d.mark[iH].high, 'hi')}
        {marker(iL, d.mark[iL].low, 'lo')}
        <Line x1={(cx(n - 1) + bw / 2 + 2).toFixed(1)} x2="333" y1={ly.toFixed(1)} y2={ly.toFixed(1)} stroke={TEXT} strokeDasharray="2 3" opacity=".6" />
        <Rect x="333" y={(ly - 8).toFixed(1)} width="46" height="16" rx="3" fill="#15191D" stroke="rgba(246,248,249,.6)" strokeWidth="1" />
        <SvgText x="376" y={(ly + 3.5).toFixed(1)} fill={TEXT} fontFamily={FONT} fontSize="10.5" textAnchor="end">
          {label(sym, last)}
        </SvgText>
        <SvgText x={String(PL + 2)} y={String(VOL_LABEL_Y)} fill={MUTED} fontFamily={FONT} fontSize="10">
          {`Vol(${sym}): ${compact(d.mark[n - 1].volume || 0)}`}
        </SvgText>
        {vmax > 0 ? (
          <SvgText x="378" y={String(VT + 6)} fill={MUTED} fontFamily={FONT} fontSize="10" textAnchor="end">
            {compact(vmax)}
          </SvgText>
        ) : null}
      </>
    )
    caption = d.pool && d.spotTime ? `${d.pool} · ${hhmm(d.spotTime)}` : (d.spotMissing ?? '')
  }
  return (
    <>
      <SvgE t="svg" s="display:block" a={{ 'aria-label': `${sym} Phoenix mark candles and CoinGecko spot, ${tf}`, width: '380', height: '296', viewBox: '0 0 380 296' }}>
        {body}
      </SvgE>
      {caption ? (
        <E t="div" c="t11 mut" s="padding:2px 4px 0">
          <X>{caption}</X>
        </E>
      ) : null}
    </>
  )
}

/** Basis tab: mark against CoinGecko spot per hour over the last 48 hours, 366 x 96. */
export function BasisChart({ sym }: { sym: string }) {
  useMarket()
  const pts = basisSeries(sym).slice(-48)
  const vals = pts.map((p) => p.bps).filter((b): b is number => b !== null)
  const up = Math.max(15, ...vals.filter((b) => b > 0))
  const dn = Math.max(0, ...vals.filter((b) => b < 0).map((b) => -b))
  // 2 px per basis point as drawn in the design, smaller when a bar would leave the frame.
  const k = Math.min(2, 50 / up, dn ? 42 / dn : 2)
  const zero = 52
  const thr = zero - 15 * k
  const lastIdx = pts.length - 1
  return (
    <SvgE t="svg" s="display:block" a={{ 'aria-label': 'Basis in basis points over time', width: '366', height: '96', viewBox: '0 0 366 96' }}>
      {pts.map((p, i) => {
        if (p.bps === null) return null
        const h = Math.max(1, Math.abs(p.bps) * k)
        const last = i === lastIdx
        return (
          <Rect
            key={p.time}
            x={(1 + (48 - pts.length + i) * 6.37).toFixed(1)}
            y={(p.bps >= 0 ? zero - h : zero).toFixed(1)}
            width="3.9"
            height={h.toFixed(1)}
            fill={last ? '#F6F8F9' : MUTED}
            opacity={last ? '1' : '0.45'}
          />
        )
      })}
      <Line x1="0" x2="312" y1={thr.toFixed(1)} y2={thr.toFixed(1)} stroke="#F0913A" strokeWidth="1" strokeDasharray="4 4" />
      <SvgText x="364" y={(thr + 4).toFixed(1)} fill="#F0913A" fontFamily={FONT} fontSize="10.5" textAnchor="end">
        +15
      </SvgText>
      <Line x1="0" x2="312" y1={String(zero)} y2={String(zero)} stroke="rgba(255,255,255,.2)" strokeWidth="1" />
      <SvgText x="364" y={String(zero + 4)} fill={MUTED} fontFamily={FONT} fontSize="10.5" textAnchor="end">
        0
      </SvgText>
    </SvgE>
  )
}

/** Funding tab: the last 24 hourly rates, 366 x 70. */
export function FundingChart({ sym }: { sym: string }) {
  useMarket()
  const vals = fundingSeries(sym)
  const mx = Math.max(0, ...vals.map((v) => Math.abs(v)))
  const k = mx ? 33.5 / mx : 0
  const zero = 35
  const lastIdx = vals.length - 1
  return (
    <SvgE t="svg" s="display:block" a={{ 'aria-label': 'Funding rate history', width: '366', height: '70', viewBox: '0 0 366 70' }}>
      {vals.map((v, i) => {
        const h = Math.max(1, Math.abs(v) * k)
        return (
          <Rect
            key={i}
            x={(1 + (24 - vals.length + i) * 14.42).toFixed(1)}
            y={(v >= 0 ? zero - h : zero).toFixed(1)}
            width="11.4"
            height={h.toFixed(1)}
            fill={MUTED}
            opacity={i === lastIdx ? '1' : '0.5'}
          />
        )
      })}
      <Line x1="0" x2="366" y1={String(zero)} y2={String(zero)} stroke="rgba(255,255,255,.2)" />
    </SvgE>
  )
}

interface CardData {
  grid?: boolean
  run?: boolean
  pnlText?: string
  area?: string
  line?: string
  fill?: string
  stroke?: string
  r0?: { rets?: number[] }
}

/**
 * Marketplace card chart, 120 x 56. Grid draws the spread of its 30-day backtest windows (a
 * histogram: never a single backtest return, CLAUDE.md "Honest numbers"); the other strategies keep
 * the design's equity line.
 */
export function CardSpark({ c }: { c: CardData }) {
  // a public running agent's card: its PnL in USDC beside the percentage, as the web's run card
  if (c.run) {
    return (
      <SvgE t="svg" s="display:block;flex:none" a={{ 'aria-hidden': 'true', width: '120', height: '56', viewBox: '0 0 120 56' }}>
        <SvgText x="120" y="50" fill={MUTED} fontFamily={FONT} fontSize="13" textAnchor="end">
          {c.pnlText ?? ''}
        </SvgText>
      </SvgE>
    )
  }
  const rets = c.grid ? (c.r0?.rets ?? []) : []
  if (c.grid && rets.length) {
    const BINS = 10
    const lo = Math.min(...rets, 0)
    const hi = Math.max(...rets, 0)
    const w = (hi - lo) / BINS || 1
    const counts = new Array<number>(BINS).fill(0)
    for (const r of rets) counts[Math.min(BINS - 1, Math.floor((r - lo) / w))]++
    const mx = Math.max(...counts)
    const bw = 120 / BINS
    return (
      <SvgE t="svg" s="display:block;flex:none" a={{ 'aria-hidden': 'true', width: '120', height: '56', viewBox: '0 0 120 56' }}>
        {counts.map((n, i) => {
          const h = n ? Math.max(2, (n / mx) * 52) : 0
          const mid = lo + (i + 0.5) * w
          return h ? <Rect key={i} x={(i * bw + 1).toFixed(1)} y={(56 - h).toFixed(1)} width={(bw - 2).toFixed(1)} height={h.toFixed(1)} rx="1.5" fill={mid >= 0 ? '#86DC57' : '#E5484D'} opacity="0.8" /> : null
        })}
        <Line x1="0" x2="120" y1="55.5" y2="55.5" stroke="rgba(255,255,255,.2)" />
      </SvgE>
    )
  }
  return (
    <SvgE t="svg" s="display:block;flex:none" a={{ 'aria-hidden': 'true', width: '120', height: '56', viewBox: '0 0 120 56' }}>
      <Polygon points={c.area ?? ''} fill={c.fill} />
      <Polyline points={c.line ?? ''} fill="none" stroke={c.stroke} strokeWidth="1.5" strokeLinejoin="round" />
    </SvgE>
  )
}

// the chart on a running agent's page (scripts/patches/runs.mjs puts it there)
export { RunChart } from './runChart'
