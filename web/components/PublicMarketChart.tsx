'use client';
import { useEffect, useState } from 'react';
import { MarketTokenMark } from './market/MarketPicker';
import { MarketPerpChart } from './market/PerpChart';
import type { ComponentProps } from 'react';
import { TIMEFRAMES, type Ticker, type Timeframe } from '../lib/market/types';
import { fmtPrice, fmtUsdCompact, subscribeTickers } from '../lib/market/live';

type Pair = readonly [string, string | number | null | undefined];

export function Facts({rows}: {rows: readonly Pair[]}) {
  return <dl className="run-view-facts">{rows.filter(([,value]) => value != null).map(([label,value]) =>
    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

export function MarketBar({market, subtitle, back}: {market: string; subtitle: string; back: { href: string; label: string }}) {
  const [ticks, setTicks] = useState<readonly Ticker[]>([]);
  useEffect(() => subscribeTickers(setTicks), []);
  const t = ticks.find(row => row.symbol === market);
  return <div className="run-view-market">
    <a className="fl-iconbtn fl-iconbtn--bordered" href={back.href} aria-label={back.label}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 5-7 7 7 7"/></svg>
    </a>
    <MarketTokenMark symbol={market} size={30} />
    <div><h1>{market}-PERP</h1><small>{subtitle} · Phoenix</small></div>
    <Facts rows={[[ 'Mark', t ? fmtPrice(t.markPrice) : '--' ],['Index', t ? fmtPrice(t.indexPrice) : '--'],
      ['24h change', t ? t.change24hPct.toFixed(2) + '%' : '--'],['Funding / hour', t ? t.fundingHourlyPct.toFixed(4) + '%' : '--'],
      ['24h volume', t ? fmtUsdCompact(t.volume24hUsd) : '--']]} />
  </div>;
}

export function PublicMarketChart(props: Omit<ComponentProps<typeof MarketPerpChart>, 'timeframe' | 'fill'>) {
  const [tf,setTf] = useState<Timeframe>('5m');
  return <section className="run-view-chart" aria-label="Market chart">
          <header><h2>Chart</h2><small>Mark price · Phoenix</small></header>
          <div className="run-view-frames" role="group" aria-label="Chart timeframe">{TIMEFRAMES.map(v =>
            <button key={v} type="button" aria-pressed={tf === v} onClick={() => setTf(v)}>{v}</button>)}</div>
          <MarketPerpChart {...props} timeframe={tf} fill />
        </section>;
}
