// The chart on a running agent's page, as the web's public run chart draws it (web/components/PublicMarketChart.tsx):
// the market's Phoenix mark candles (1h), the levels of the agent's own plan (a Futures DCA round's average entry, adds,
// take profit and stop loss; a grid's bounds and resting orders; the open position's entry and liquidation; an
// Arbitrage spot leg's entry), the run's fills as marks, and for an Arbitrage leg the CoinGecko spot price dashed.
// Display only. The data comes from ./market (liveRunAgent's view.chart and the candles it polls while the page is open).

import React, { useSyncExternalStore } from 'react'
import { Line, Polygon, Polyline, Rect, Text as SvgText } from 'react-native-svg'

import { E, SvgE, X } from '../proto/runtime/E'
import { groupFixed } from './format'
import { CHART_BARS, chartSeries, marketVersion, priceDecimals, subscribeMarket, type RunChartData } from './market'

const MUTED = '#A3ADB6'
const GRID = 'rgba(255,255,255,.07)'
const FONT = 'Inter_400Regular'
const UP = '#2FD48C'
const DOWN = '#E5484D'
const TEXT = '#F6F8F9'

// Geometry (viewBox 380 x 236): price pane, time axis; level labels on the right.
const PL = 2
const PR = 300
const PT = 10
const PB = 208
const TIME_Y = 226

const label = (sym: string, p: number) => {
  const dp = p >= 1000 ? 0 : priceDecimals(sym)
  return groupFixed(p, dp, dp)
}
const pad2 = (n: number) => String(n).padStart(2, '0')
const timeLabel = (sec: number) => {
  const d = new Date(sec * 1000)
  return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

export function RunChart({ run }: { run: RunChartData | null | undefined }) {
  useSyncExternalStore(subscribeMarket, marketVersion)
  if (!run) return null
  const sym = run.sym
  const d = chartSeries(sym, '1H')
  if (!d || d.mark.length < 2) {
    return (
      <E t="div" c="t12 mut" s="padding:24px 4px;text-align:center">
        <X>Loading the chart...</X>
      </E>
    )
  }
  const n = d.mark.length
  const step = (PR - PL) / CHART_BARS
  const bw = Math.max(1, step * 0.64)
  const cx = (i: number) => PR - (n - i - 0.5) * step
  const last = d.mark[n - 1].close
  const spots = run.spot ? d.mark.map((b) => d.spot.get(b.time)) : []
  const vals = [...d.mark.map((b) => b.high), ...d.mark.map((b) => b.low), ...spots.filter((s): s is number => !!s)]
  // levels near the price (within 25 %) widen the range; farther ones are pinned to the edge with their price
  for (const l of run.levels) if (Math.abs(l.price / last - 1) <= 0.25) vals.push(l.price)
  let hi = Math.max(...vals)
  let lo = Math.min(...vals)
  const span = hi - lo || hi * 0.002
  hi += span * 0.05
  lo -= span * 0.05
  const y = (p: number) => PT + ((hi - p) / (hi - lo)) * (PB - PT)
  const clampY = (p: number) => Math.min(PB, Math.max(PT, y(p)))

  // spot: one dashed line per run of candles with a CoinGecko observation; a gap stays a gap
  const spotRuns: string[][] = []
  let cur: string[] = []
  spots.forEach((s, i) => {
    if (s) cur.push(`${cx(i).toFixed(1)},${y(s).toFixed(1)}`)
    else if (cur.length) {
      spotRuns.push(cur)
      cur = []
    }
  })
  if (cur.length) spotRuns.push(cur)

  // fills: at the candle they fell in, buys below the price, sells above it
  const first = d.mark[0].time
  const barSec = n > 1 ? d.mark[1].time - d.mark[0].time : 3600
  const marks = run.marks
    .map((m) => ({ ...m, i: Math.floor((m.time - first) / barSec) }))
    .filter((m) => m.i >= 0 && m.i < n && m.price >= lo && m.price <= hi)

  // level labels: orders (Buy, Sell) draw a line only; the others get a label, moved apart when they would overlap
  const labelled = run.levels
    .filter((l) => l.title !== 'Buy' && l.title !== 'Sell')
    .map((l) => ({ l, y: clampY(l.price), off: l.price > hi || l.price < lo }))
    .sort((a, b) => a.y - b.y)
  for (let k = 1; k < labelled.length; k++)
    if (labelled[k].y - labelled[k - 1].y < 13) labelled[k].y = labelled[k - 1].y + 13

  const cols = [Math.round(n / 3), Math.round((2 * n) / 3)].filter((i) => i > 0 && i < n)
  const ly = y(last)
  return (
    <>
      <SvgE
        t="svg"
        s="display:block"
        a={{
          'aria-label': `${sym} Phoenix mark candles with this agent's levels and fills, 1h`,
          width: '380',
          height: '236',
          viewBox: '0 0 380 236',
        }}
      >
        {[0, 1, 2, 3, 4].map((k) => {
          const gy = PT + ((PB - PT) * k) / 4
          return (
            <Line key={'g' + k} x1={String(PL)} x2={String(PR)} y1={gy.toFixed(1)} y2={gy.toFixed(1)} stroke={GRID} />
          )
        })}
        {cols.map((i) => (
          <React.Fragment key={'c' + i}>
            <Line x1={cx(i).toFixed(1)} x2={cx(i).toFixed(1)} y1={String(PT)} y2={String(PB)} stroke={GRID} />
            <SvgText
              x={cx(i).toFixed(1)}
              y={String(TIME_Y)}
              fill={MUTED}
              fontFamily={FONT}
              fontSize="10.5"
              textAnchor="middle"
            >
              {timeLabel(d.mark[i].time)}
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
              <Line
                x1={x.toFixed(2)}
                x2={x.toFixed(2)}
                y1={y(b.high).toFixed(1)}
                y2={y(b.low).toFixed(1)}
                stroke={c}
                strokeWidth="1"
                opacity="0.8"
              />
              <Rect
                x={(x - bw / 2).toFixed(2)}
                y={top.toFixed(1)}
                width={bw.toFixed(2)}
                height={h.toFixed(1)}
                fill={c}
                opacity="0.8"
              />
            </React.Fragment>
          )
        })}
        {spotRuns
          .filter((r) => r.length > 1)
          .map((r, k) => (
            <Polyline
              key={'s' + k}
              points={r.join(' ')}
              fill="none"
              stroke={MUTED}
              strokeWidth="1.2"
              strokeLinejoin="round"
              strokeDasharray="3 3"
            />
          ))}
        {run.levels.map((l, k) => {
          const yy = clampY(l.price)
          return (
            <Line
              key={'l' + k}
              x1={String(PL)}
              x2={String(PR)}
              y1={yy.toFixed(1)}
              y2={yy.toFixed(1)}
              stroke={l.color}
              strokeWidth="1"
              strokeDasharray={l.dashed || l.price > hi || l.price < lo ? '4 3' : undefined}
              opacity="0.9"
            />
          )
        })}
        {marks.map((m, k) => {
          const x = cx(m.i)
          const yy = y(m.price)
          const pts =
            m.side === 'buy'
              ? `${x - 4},${yy + 10} ${x + 4},${yy + 10} ${x},${yy + 4}`
              : `${x - 4},${yy - 10} ${x + 4},${yy - 10} ${x},${yy - 4}`
          return <Polygon key={'m' + k} points={pts} fill={m.side === 'buy' ? UP : DOWN} />
        })}
        {labelled.map(({ l, y: yy, off }, k) => (
          <React.Fragment key={'t' + k}>
            <Rect x="302" y={(yy - 6.5).toFixed(1)} width="76" height="13" rx="2" fill="#15191D" />
            <SvgText x="304" y={(yy + 3.5).toFixed(1)} fill={l.color} fontFamily={FONT} fontSize="9.5">
              {l.title + ' ' + label(sym, l.price) + (off ? (l.price > hi ? ' \u2191' : ' \u2193') : '')}
            </SvgText>
          </React.Fragment>
        ))}
        <Line
          x1={(cx(n - 1) + bw / 2 + 1).toFixed(1)}
          x2={String(PR)}
          y1={ly.toFixed(1)}
          y2={ly.toFixed(1)}
          stroke={TEXT}
          strokeDasharray="2 3"
          opacity=".6"
        />
      </SvgE>
      <E t="div" c="t11 mut" s="padding:2px 4px 0">
        <X>{run.note + ' Last ' + label(sym, last) + '.'}</X>
      </E>
    </>
  )
}
