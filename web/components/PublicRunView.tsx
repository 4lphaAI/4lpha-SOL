'use client';
import { useEffect, useMemo, useState } from 'react';
import { MarketplaceHeader } from './MarketplaceHeader';
import { PriceTicker } from './PriceTicker';
import { MarketBar, PublicMarketChart, Facts } from './PublicMarketChart';
import { fillMarks } from './design/GridChart';
import { HistoryActivity, Holdings } from './account/AccountAgents';
import { usePart } from './account/usePart';
import { usePublicRun } from './usePublicRun';
import { AgentsTable, pnlOf, span } from '../lib/agent/AgentsTable';
import { createAgentClient } from '../lib/agent/client';
import { strategyName } from '../lib/agent/strategyName';
import { dcaLevels } from '../lib/agent/dca';
import { copyRun } from '../lib/agent/copyRun';
import { usdcText } from '../lib/agent/draft';
import type { ActivityItem, AgentView } from '../lib/agent/types';
import type { Snapshot, publicHistory } from '../lib/account/phoenix';
import './account/account.css';
import './public-run-view.css';

const client = createAgentClient((url, init) => fetch(url, { ...init, method: 'GET', credentials: 'omit' }));
const percent = (bps: unknown) => typeof bps === 'number' ? bps / 100 + '%' : undefined;
const sameMarket = (s: string, market: string) => s.replace(/-PERP$/i, '').toUpperCase() === market;
type Pair = readonly [string, string | number | null | undefined];

function RunSettings({a}: {a: AgentView}) {
  const p = a.params, dca = a.strategyId === 'futures-dca';
  const side = a.side ?? a.dca?.side;
  const grid = a.range ?? a.regime?.grid;
  const pnl = pnlOf(a);
  const settings: Pair[] = [
    ['Side', side], ['Leverage', typeof p.leverage === 'number' ? p.leverage + 'x' : undefined],
    ['Investment', usdcText(a.depositedMicro) + ' USDC'],
  ];
  if (dca) settings.push(['Price step', percent(p.stepBps)], ['Take profit', percent(p.takeProfitBps)],
    ['Add orders', typeof p.adds === 'number' ? p.adds : undefined], ['Stop loss', percent(p.stopLossBps)],
    ['Step scale', typeof p.stepScalePct === 'number' ? p.stepScalePct / 100 + 'x' : undefined],
    ['Base / add weight', typeof p.baseWeight === 'number' && typeof p.addWeight === 'number' ? p.baseWeight + ' / ' + p.addWeight : undefined]);
  if (grid) settings.push(['Range', grid.lowerPrice + ' to ' + grid.upperPrice], ['Grid levels', grid.gridCount]);
  const stopLow = a.stops?.lowerPrice ?? a.regime?.grid?.stopLowerPrice, stopHigh = a.stops?.upperPrice ?? a.regime?.grid?.stopUpperPrice;
  if (stopLow && stopHigh) settings.push(['Stops', stopLow + ' / ' + stopHigh]);
  settings.push(['USDC buffer', percent(p.bufferBps)], ['Safety level', typeof p.bufferBps === 'number' ? a.preset : null],
    ['Current mode', a.regime?.mode]);
  return <aside className="run-view-side">
    <section><h2>{strategyName(a.strategyId)}</h2><small>Run PnL</small>
      <div className="run-view-profit" data-tone={pnl?.tone}>{pnl?.text ?? 'Unavailable'} <small>{pnl?.pct}</small></div>
      <Facts rows={[[ 'Status', a.state ], ['Run time', a.startedAt ? span(Date.parse(a.stoppedAt ?? a.asOf) - Date.parse(a.startedAt)) : null],
        ['Equity', a.equityMicro == null ? null : usdcText(a.equityMicro) + ' USDC']]} />
    </section>
    <section><h2>Agent settings</h2><Facts rows={settings} />
      {copyRun(a) ? <a className="fl-btn fl-btn--primary run-view-copy" href={'/marketplace/runs/' + encodeURIComponent(a.agentId) + '/copy'}>Copy strategy</a>
        : <button className="fl-btn fl-btn--secondary run-view-copy" disabled title="Complete settings are unavailable for this run">Copy strategy</button>}
    </section>
    <a className="fl-btn fl-btn--secondary fl-btn--sm" href={'/agent?ghost=' + encodeURIComponent(a.owner)}>View public account</a>
  </aside>;
}

function RunWorkspace({a}: {a: AgentView}) {

  const [tab,setTab] = useState('Overview');
  const [activity,setActivity] = useState<readonly ActivityItem[] | null>(null);
  const ended = a.state === 'stopped' || !!a.stoppedAt;
  const snapshot = usePart<Snapshot>(ended ? null : a.owner, 'snapshot', 15000);
  const trades = usePart<Awaited<ReturnType<typeof publicHistory>>>(a.owner, 'trades', 20000);
  const account = snapshot?.data;
  const selected = useMemo(() => account ? { ...account,
    positions: account.positions.filter(p => sameMarket(p.symbol,a.market)),
    collateral: account.collateral.filter(c => c.symbol.replace(/^cbBTC$/i,'BTC').replace(/^w(ETH|HYPE)$/i,'$1').toUpperCase() === a.market),
  } : null, [account,a.market]);
  const orders = account?.orders?.filter(o => sameMarket(o.symbol,a.market));
  const marks = useMemo(() => fillMarks(trades?.data?.items ?? [],a.market).filter(m =>
    a.startedAt && m.time >= Date.parse(a.startedAt)/1000 && (!a.stoppedAt || m.time <= Date.parse(a.stoppedAt)/1000)),
    [trades,a.market,a.startedAt,a.stoppedAt]);
  const levels = useMemo(() => {
    const d = a.dca;
    if (!ended && d && d.roundPhase !== 'idle') return dcaLevels({ entry: d.basisPrice, entryTitle:'Avg', adds:d.adds,
      takeProfit:d.takeProfitPrice, stopLoss:d.stopLossPrice },d.side);
    const range = a.range ?? a.regime?.grid;
    return !ended && range ? [range.lowerPrice,range.upperPrice].map((p,i) => ({ price:Number(p),title:i ? 'Upper' : 'Lower',color:'#8394a1' })) : [];
  },[a,ended]);
  useEffect(() => {
    const ctl = new AbortController();
    client.activity(a.agentId,undefined,ctl.signal).then(page => { if (!ctl.signal.aborted) setActivity(page.items); })
      .catch(() => { if (!ctl.signal.aborted) setActivity(null); });
    return () => ctl.abort();
  },[a.agentId,a.asOf]);
  return <>
    <MarketBar market={a.market} subtitle={strategyName(a.strategyId)} back={{href:"/?family=running",label:"Back to running agents"}} />
    <main className="run-view-layout">
      <div className="run-view-main">
        <PublicMarketChart symbol={a.market} positions={selected?.positions} levels={levels} marks={marks} />
        <section className="run-view-tables" aria-label="Public agent and positions">
          <div className="run-view-tabs" role="group" aria-label="Agent views">{['Overview',...(!ended ? ['Positions','Open orders'] : []),'Activity'].map(v =>
            <button key={v} type="button" className={'sol-tab' + (tab === v ? ' sol-tab--on' : '')}
              aria-pressed={tab === v} onClick={() => setTab(v)}>{v}</button>)}</div>
          {(tab === 'Overview' || (ended && tab !== 'Activity')) && <>
            <h3>Agent</h3><AgentsTable owner={null} rows={[a]} activity={{[a.agentId]:activity}} actionsFor={() => []} disabled
              book={account ? { positions:account.positions,orders:account.orders ?? [],equityMicro:account.orders ? String(Math.round(account.equity*1e6)) : null } : null}
              renderDetails={() => <HistoryActivity id={a.agentId} readOnly />} /></>}
          {!ended && (tab === 'Overview' || tab === 'Positions') && <><h3>{a.market} positions</h3>
            <Holdings snapshot={selected} linkToManual={false} empty={snapshot?.failed ? 'Positions unavailable' : 'Loading positions...'} /></>}
          {!ended && tab === 'Open orders' && <><h3>{a.market} open limit orders</h3>{orders?.length ?
            <div className="acct-wrap"><table className="acct-table"><thead><tr><th>Side</th><th>Price</th><th>Remaining size</th></tr></thead>
              <tbody>{orders.map((o,i) => <tr key={i}><td>{o.side}</td><td>{o.price}</td><td>{o.size} {a.market}</td></tr>)}</tbody>
            </table></div> : <p>{orders ? 'No open limit orders' : snapshot ? 'Orders unavailable' : 'Loading orders...'}</p>}</>}
          {tab === 'Activity' && <div className="run-view-events"><HistoryActivity id={a.agentId} readOnly /></div>}
        </section>
      </div>
      <RunSettings a={a} />
    </main>
  </>;
}

export function PublicRunView({ id }: { id:string }) {
  const agent = usePublicRun(id);
  return <div className="run-view"><MarketplaceHeader owner={agent?.owner ?? null} />
    {agent ? <RunWorkspace key={id} a={agent} /> : <main className="run-view-message"><a href="/?family=running">Running agents</a>
      <p role="status">{agent === undefined ? 'Loading agent...' : 'Agent data is unavailable.'}</p></main>}
    <PriceTicker /></div>;
}
