import { useEffect, useState } from 'react';
import { PositionsTable } from '../manual/AccountTables';
import { History } from '../manual/History';
import { createAgentClient } from '../../lib/agent/client';
import '../manual/manual.css';
import type { Snapshot } from '../../lib/account/phoenix';
import { AgentsTable } from '../../lib/agent/AgentsTable';
import { agentActions, useAccountAgentRows } from '../../lib/agent/GridAgent';
import type { ActivityItem, AgentView } from '../../lib/agent/types';
import { shortAddress, useWallet } from '../../lib/wallet/WalletProvider';

function strategyHref(agent: AgentView) {
  const path = agent.strategyId === 'grid' ? '/deploy/grid'
    : ['neutral-carry', 'regime-switch'].includes(agent.strategyId) ? '/strategies/' + agent.strategyId : null;
  return path ? path + '?market=' + encodeURIComponent(agent.market) : undefined;
}
const shortDate = (t: string) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const accountTabs = [
  ['positions', 'Positions'], ['trades', 'Trades'], ['funding', 'Funding'], ['orders', 'Orders'],
  ['running', 'Running agents'], ['history', 'Past agents'],
] as const;
export type AccountTab = (typeof accountTabs)[number][0];

function Holdings({ snapshot }: { snapshot: Snapshot | null }) {
  const positions = snapshot?.positions ?? [];
  const triggers = positions.flatMap(p => (['tp', 'sl'] as const).flatMap(k => p[k] ? [{
    symbol: p.symbol, kind: k === 'tp' ? 'take_profit' : 'stop_loss', triggerPrice: p[k], triggerId: k,
  }] : []));
  return <div className="account-holdings">
    <PositionsTable account={{ positions, triggers }} linkToManual empty={snapshot ? 'No open positions.' : 'Positions unavailable'}/>
    {snapshot?.collateral.map(c => <div className="account-spot" key={c.symbol}><span>{c.symbol} collateral</span><b>{c.size} {c.symbol}</b></div>)}
  </div>;
}
const client = createAgentClient();
function HistoryActivity({ id }: { id: string }) {
  const [cursor, setCursor] = useState<string>();
  const [page, setPage] = useState<{ items: ActivityItem[]; nextCursor: string | null }>();
  const [error, setError] = useState(false);
  useEffect(() => {
    const ctl = new AbortController();
    client.activity(id, cursor, ctl.signal).then(data => {
      if (!ctl.signal.aborted) { setPage(data); setError(false); }
    }).catch(() => { if (!ctl.signal.aborted) setError(true); });
    return () => ctl.abort();
  }, [id, cursor]);
  return <><Events items={error ? null : page?.items}/>
    {page?.nextCursor && <button className="fl-btn fl-btn--secondary fl-btn--sm" onClick={() => { setCursor(page.nextCursor!); setPage(undefined); }}>Older activity</button>}
    {cursor && <button className="fl-btn fl-btn--secondary fl-btn--sm" onClick={() => { setCursor(undefined); setPage(undefined); }}>Latest</button>}
  </>;
}
function Events({ items }: { items?: readonly ActivityItem[] | null }) {
  return items?.length ? items.map((e, i) => <div className="account-event" key={e.t + i}><span>{e.text}</span>
    <small><time title={new Date(e.t).toLocaleString()}>{shortDate(e.t)}</time> {e.signature && <a href={'https://solscan.io/tx/' + encodeURIComponent(e.signature)} target="_blank" rel="noreferrer">{shortAddress(e.signature)}</a>}</small></div>)
    : <small>{items === undefined ? 'Loading…' : items === null ? 'Activity unavailable' : 'No recent activity'}</small>;
}
function AgentDetail({ agent, activity }: { agent: AgentView; activity?: readonly ActivityItem[] | null }) {
  return <div className="account-detail"><div className="account-run-events">
    <header>{agent.state === 'stopped' ? 'Run history' : 'Recent activity'}</header>
    {agent.state === 'stopped' ? <HistoryActivity id={agent.agentId}/> : <Events items={activity}/>}</div></div>;
}
export function AccountAgents({ owner, snapshot, tab, setTab }: {
  owner: string | null; snapshot: Snapshot | null; tab: AccountTab; setTab(t: AccountTab): void;
}) {
  const wallet = useWallet();
  const panel = useAccountAgentRows();
  const running = panel.agents?.filter(a => a.state !== 'stopped'), history = panel.agents?.filter(a => a.state === 'stopped');
  const rows = tab === 'running' ? running : history;
  const current = panel.agents?.[0];
  const active = running?.[0];
  const empty = !owner ? <button className="fl-btn fl-btn--secondary fl-btn--sm" onClick={wallet.openModal}>Connect wallet</button>
    : panel.needLogin ? <button className="fl-btn fl-btn--secondary fl-btn--sm" disabled={panel.disabled} onClick={panel.login}>Sign in to view agents</button>
    : panel.issue ? 'Agents unavailable' : !rows ? 'Loading…' : tab === 'running' ? 'No running agents' : 'No agent history';
  return <>
    <section id="account-activity" className="ac-card" aria-label="Account activity"><div className="account-tabs">
      <div className="account-tab-list" role="group" aria-label="Account views">
        {accountTabs.map(([id, label]) => {
          const count = id === 'positions' ? snapshot?.positions.length : id === 'running' ? running?.length : id === 'history' ? history?.length : undefined;
          return <button type="button" key={id} className={'sol-tab' + (id === tab ? ' sol-tab--on' : '')} aria-pressed={id === tab} onClick={() => setTab(id)}>
            {label}{count !== undefined && <small>{count}</small>}</button>;
        })}
      </div>
      <a href="/" className="fl-btn fl-btn--secondary fl-btn--sm">Hire an agent</a></div>
      {!owner ? <div className="account-agent-empty">{empty}</div> : tab === 'positions' ? <>
        <Holdings snapshot={snapshot}/>
        {running?.length === 0 && <div className="account-agent-empty">No running agents</div>}
      </> : tab !== 'running' && tab !== 'history' ? <div className="account-holdings account-holdings-history">
        <History key={owner + tab} owner={owner} tab={tab === 'orders' ? 'history' : tab}/>
      </div> : rows?.length ? <div className="account-agent-table">
        <AgentsTable key={owner + tab} owner={owner} rows={rows} activity={panel.activity} disabled={panel.disabled} marketHref={strategyHref}
          actionsFor={a => agentActions(a, a.agentId === current?.agentId).filter(k => !(k === 'revoke' && a === active))}
          onAct={panel.act} onLogin={panel.needLogin ? panel.login : undefined}
          renderDetails={a => <AgentDetail agent={a} activity={panel.activity[a.agentId]}/>}/>
      </div> : <div className="account-agent-empty">{empty}</div>}
    </section>
    {active && <section className="account-permissions" aria-label="Permissions">
      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="M12 3.5 5 6.3v5.2c0 4.3 2.9 7.6 7 9 4.1-1.4 7-4.7 7-9V6.3zM9.2 12.2l2 2 3.8-4.1"/></svg>
      <span>Agent key <b>{shortAddress(active.agentKey)}</b>. Only your wallet can withdraw.</span>
      {agentActions(active, active === current).includes('revoke') && <button className="fl-btn fl-btn--danger fl-btn--sm" disabled={panel.disabled} onClick={() => panel.needLogin ? panel.login() : panel.act(active, 'revoke')}>{panel.needLogin ? 'Sign in' : 'Revoke access'}</button>}
    </section>}
  </>;
}
