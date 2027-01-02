"use client";
// Generated from the Claude Design export "Main.dc.html" (2026-12-05) by dc2jsx.
// The cards and Copilot share the same report lookup.
/* eslint-disable */
import { MarketplaceGrid } from "./MarketplaceGrid";
import MarketplaceMarketFilter from "../MarketplaceMarketFilter";
import { MarketplacePager } from "../MarketplacePager";
import React from "react";
import { DCLogic } from "./runtime";
import { marketplaceCardPages } from "../../lib/backtestCards";
import { readRunningCounts, runningDirectory } from "../../lib/marketplaceRunning";
import { marketplacePageSize } from "../../lib/marketplacePages";
import { PublicRunCard } from "../PublicRunCard";
import { SiteHeader } from "../SiteHeader";
import TickerScreen from "./Ticker";
import { Community, Intro } from "../strategy/Community";
import { PerformanceChart } from "../strategy/PerformanceChart";

export default class MainScreen extends DCLogic {
  constructor(props) {
    super(props);
    // `auto`: nobody picked a tab. 4lphaSim opens then where the list is open, else Backtest.
    this.state = { filter: 'community', auto: true, market: '', page: 1, counts: undefined, countError: false, community: null, sims: null };
  }
  componentDidMount() {
    this.syncLocation = () => {
      const p = new URLSearchParams(window.location.search);
      const family = p.get('family'), market = p.get('market');
      const picked = ['all','running','community','carry','grid','regime','dca'].includes(family);
      // A link with a market or a page and no tab is an old one to Backtest; so is this page behind a dialog.
      const auto = !picked && !p.get('market') && !p.get('page') && window.location.pathname === '/';
      this.setState({ filter: picked ? family : auto ? 'community' : 'all', auto,
        market: ['SOL','BTC','ETH','HYPE'].includes(market) ? market : '',
        page: Math.max(1, Number.parseInt(p.get('page') || '1',10) || 1) });
    };
    this.syncLocation();
    window.addEventListener('popstate',this.syncLocation);
    const controller = new AbortController();
    this.countRequest = controller;
    // Strategies of other people on virtual USDC: their tab shows only where the server has the list open.
    fetch('/api/lab', { cache: 'no-store', signal: controller.signal }).then(r => r.json()).then(j => { this.setState({ community: j.data?.community === true }); if (j.data?.community === true) this.readSims(); })
      .catch(() => { if (!controller.signal.aborted) this.setState({ community: false }); });
    // How many strategies run there, next to the name of the tab.
    this.readSims = async () => {
      try {
        const { data } = await (await fetch('/api/lab/community?page=1', { cache: 'no-store', signal: controller.signal })).json();
        if (Number.isInteger(data?.total)) this.setState({ sims: data.total });
      } catch { /* The number of before stays. */ } finally {
        if (!controller.signal.aborted) this.simTimer = setTimeout(this.readSims,60000);
      }
    };
    const refresh = async () => {
      try {
        const res = await fetch('/api/agent/plane/marketplace/running', {
          cache: 'no-store', credentials: 'omit', signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]),
        });
        if (!res.ok) throw Error('Counts unavailable');
        const rows = (await res.json()).data;
        const counts = readRunningCounts(rows);
        const runs = runningDirectory(rows);
        if (!controller.signal.aborted) this.setState({counts, runs, countError: false});
      } catch {
        if (!controller.signal.aborted) this.setState({counts: undefined, runs: undefined, countError: true});
      } finally {
        if (!controller.signal.aborted) this.countTimer = setTimeout(refresh,15000);
      }
    };
    refresh();
  }
  componentWillUnmount() {
    window.removeEventListener('popstate',this.syncLocation);
    this.countRequest.abort();
    clearTimeout(this.countTimer);
    clearTimeout(this.simTimer);
  }
  filterBy(filter,market) {
    const url = new URL(window.location.href);
    for (const x of ['page','sort','dir']) url.searchParams.delete(x);
    // 4lphaSim has no filter: one that was set would hide strategies unseen.
    if (filter === 'community') market = '';
    url.searchParams.set('family',filter);
    if (!market) url.searchParams.delete('market'); else url.searchParams.set('market',market);
    window.history.pushState(null,'',url);
    this.setState({filter,auto:false,market,page:1});
  }
  /** The tab that is shown. */
  tab() { return this.state.auto && this.state.community === false ? 'all' : this.state.filter; }
  renderVals() {
    const f = this.tab();
    const running = f === 'running';
    const community = f === 'community';
    const pages = running || community ? [[]] : marketplaceCardPages(f,this.state.market,this.state.counts);
    const runs = (this.state.runs ?? []).filter(r => !this.state.market || r.market === this.state.market);
    const pageCount = running ? Math.max(1,Math.ceil(runs.length / marketplacePageSize)) : pages.length;
    const page = Math.min(this.state.page,pageCount);
    const cards = running ? runs.slice((page - 1) * marketplacePageSize,page * marketplacePageSize) : pages[page-1];
    const defs = [...(this.state.community ? [['community', '4lphaSim']] : []), ['running', 'Running'], ['all', 'Backtest'], ['carry', 'Arbitrage'], ['grid', 'Grid'], ['regime', 'Smart Switch'], ['dca', 'Futures DCA']];
    const chips = defs.map(([id, label]) => ({
      id, label, count: id === 'community' ? this.state.sims : null,
      cls: 'sol-pill' + (f === id ? ' sol-pill--on' : ''), on: f === id ? 'true' : 'false',
      pick: () => this.filterBy(id,this.state.market)
    }));
    return { cards, chips, page, pages:pageCount, tab:f };
  }

  render() {
    const v = (this.renderVals ? this.renderVals() : null) || {};
    return (
<>
<style dangerouslySetInnerHTML={{ __html: "\nbody{margin:0;background:#15191d}\na:not(.fl-btn){color:#86dc57}a:not(.fl-btn):hover{color:#9ce676}\n.fl-btn{transition:background-color 140ms,box-shadow 160ms,transform 160ms,filter 140ms,color 140ms}\na.fl-btn--primary,a.fl-btn--primary:hover,a.fl-btn--primary:visited{color:var(--action-primary-fg)}\n.fl-btn--primary:hover:not(:disabled){background:#9ce676;box-shadow:0 0 0 3px rgb(134 220 87 / 0.18),0 8px 22px -8px rgb(134 220 87 / 0.65);transform:translateY(-1px)}\n.fl-btn--lg.fl-btn--block:not(.fl-btn--primary):not(.fl-btn--secondary):hover:not(:disabled){filter:brightness(1.1);box-shadow:0 8px 22px -10px rgb(0 0 0 / 0.7);transform:translateY(-1px)}\n.fl-btn:active:not(:disabled){transform:none;box-shadow:none;filter:none}\n.fl-btn--secondary:hover:not(:disabled){border-color:var(--ink-3)}\n" }} />
{" "}
{" "}
<div className="wallpaper-page" style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--void)", color: "var(--ink-1)", fontFamily: "var(--font-sans)" }}>
{" "}
<SiteHeader active="marketplace" />
{" "}
<main style={{ flex: "1" }}>
{" "}
<div className="marketplace-content">
{" "}
<section style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "16px" }}>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
{" "}
<h1 style={{ margin: "0", font: "600 28px/1.15 var(--font-sans)", letterSpacing: "-0.02em" }}>
{"Marketplace"}
</h1>
{" "}
<p style={{ margin: "0", fontSize: "14px", color: "var(--ink-2)" }}>
{"Agents that trade Phoenix perpetuals on Solana"}
</p>
{" "}
</div>
{" "}
</section>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "4px", flexWrap: "wrap", margin: "24px 0 20px" }}>
{" "}
{(v.chips || []).map((chip, __i0) => (<React.Fragment key={__i0}>
{" "}
<button type="button" className={chip.cls} aria-pressed={chip.on} onClick={chip.pick}>
{chip.id === 'running' && <span aria-hidden="true" className="fl-chip__dot run-dot live-dot" data-live={!!this.state.counts?.size} />}
{chip.label}
{chip.count !== null && <span className="sol-pill-count" title={chip.count + (chip.count === 1 ? ' strategy' : ' strategies') + ' running'}>{chip.count}</span>}
</button>
{" "}
</React.Fragment>))}
{" "}
{v.tab !== 'community' && <MarketplaceMarketFilter value={this.state.market} onChange={market => this.filterBy(v.tab,market)} />}
{" "}
</div>
{" "}
{v.tab === 'running' && <p style={{ margin: "0 0 16px", fontSize: "14px", color: "var(--ink-2)" }}>All active agents hired on 4lpha with real funds.</p>}
{v.tab === 'community' ? (this.state.community ? <><Intro /><PerformanceChart /><Community key={this.state.page} page={this.state.page} onTotal={sims => this.setState({ sims })} /></>
  : <p role="status">{this.state.community === null ? 'Loading...' : '4lphaSim is not open right now.'}</p>)
: v.tab !== 'running' ? <MarketplaceGrid cards={v.cards} /> : v.cards.length
  ? <div className="marketplace-grid">{v.cards.map(run => <PublicRunCard key={run.id} id={run.id} />)}</div>
  : <p role="status">{this.state.runs ? 'No running agents in this market selection.' : this.state.countError || this.state.counts ? 'Running agents are unavailable.' : 'Loading running agents...'}</p>}
{v.tab !== 'community' && <MarketplacePager page={v.page} count={v.pages} family={v.tab} market={this.state.market} />}
{" "}
</div>
{" "}
</main>
{" "}
<div className="sol-ticker">
<TickerScreen />
</div>
{" "}
</div>
{" "}
</>
    );
  }
}
