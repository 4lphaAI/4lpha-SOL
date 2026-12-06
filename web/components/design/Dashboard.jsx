"use client";
// Generated from the Claude Design export "Dashboard.dc.html" (2026-12-05) by dc2jsx.
// Every number here is design placeholder data; no API is wired yet.
/* eslint-disable */
import React from "react";
import { DCLogic, css } from "./runtime";
import WalletButton from "../wallet/WalletButton";
import TickerScreen from "./Ticker";

export default class DashboardScreen extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { tab: 'running', range: '30d', open: { carry: true }, paused: {} };
  }
  renderVals() {
    const st = this.state;
    // PLACEHOLDER account data. In the app: GET /v1/owners/:owner/agents, /v1/agents/:id/positions, /v1/agents/:id/activity.
    const COIN = { BTC: '/assets/design/coin-btc.svg', ETH: '/assets/design/coin-eth.svg', SOL: '/assets/design/coin-sol.svg', HYPE: '/assets/design/coin-hype.svg' };
    const sgn = (v, dp) => (v >= 0 ? '+' : '') + v.toFixed(dp === undefined ? 2 : dp);
    const col = (v) => v >= 0 ? 'var(--profit)' : 'var(--loss)';
    const usd = (v) => v.toFixed(2) + ' USDC';

    const RUN = [{
      id: 'carry', name: 'SOL Neutral Carry', sub: 'Arbitrage · Standard buffer 20%', coin: COIN.SOL, invested: 200, equity: 203.92, runtime: '14d 6h', detail: '/strategies/neutral-carry',
      legs: [
        { name: 'SOL-PERP', side: 'Short', sideColor: 'var(--loss)', size: '2.25 SOL', entry: '71.40', mark: '71.06', upnl: 0.77 },
        { name: 'SOL', side: 'Spot collateral', sideColor: 'var(--profit)', size: '2.25 SOL', entry: '71.40', mark: '71.06', upnl: -0.77 },
        { name: 'USDC', side: 'Buffer', sideColor: 'var(--ink-3)', size: '40.12 USDC', entry: '--', mark: '--', upnl: 0 }
      ],
      note: 'The two SOL legs cancel out. Funding is what moves equity.',
      activity: [
        { title: 'Received funding', detail: '+0.31 USDC in the last 24 hours', time: 'Dec 5', sig: '' },
        { title: 'Rebalanced', detail: 'Swapped 0.18 SOL to USDC, trimmed the short by 0.18 SOL', time: 'Dec 3', sig: '3hTa…pR2c' },
        { title: 'Opened position', detail: 'Bought 2.25 SOL collateral, shorted 2.25 SOL-PERP', time: 'Nov 21', sig: '5Qm4…x9Lt' }
      ]
    }];
    const HIST = [
      { name: 'BTC Grid', sub: 'Grid · Neutral · 1x', coin: COIN.BTC, ended: 'Nov 20', reason: 'Stopped by you', invested: 100, final: 104.21, ran: '9d 4h', sig: '2Kd8…Wq7e' },
      { name: 'ETH Futures DCA', sub: 'Futures DCA · Long 2x', coin: COIN.ETH, ended: 'Nov 11', reason: 'Stop-loss hit', invested: 100, final: 96.35, ran: '4d 2h', sig: '9bLw…T3fa' }
    ];

    // Portfolio totals, all derived from the agents above
    const equity = RUN.reduce((a, r) => a + r.equity, 0);
    const deposited = RUN.reduce((a, r) => a + r.invested, 0) + HIST.reduce((a, h) => a + h.invested, 0);
    const withdrawn = HIST.reduce((a, h) => a + h.final, 0);
    const pnl = equity + withdrawn - deposited;
    const p = {
      equity: equity.toFixed(2), pnl: sgn(pnl) + ' USDC', pnlPct: sgn(pnl / deposited * 100) + '%', pnlColor: col(pnl),
      stats: [
        { label: "Today's PnL", value: '+0.07 USDC', color: 'var(--profit)' },
        { label: 'Funding earned', value: '+4.31 USDC', color: 'var(--profit)' },
        { label: 'Deposited', value: usd(deposited), color: 'var(--ink-1)' },
        { label: 'Withdrawn', value: usd(withdrawn), color: 'var(--ink-1)' }
      ]
    };

    // Cumulative PnL by day, Nov 5 to Dec 5 (DCA loss, then Grid, then Carry)
    if (!this._pnl) {
      let s = 7;
      const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      const pts = [];
      for (let i = 0; i <= 30; i++) {
        let v;
        if (i <= 2) v = 0;
        else if (i <= 6) v = [0, 0, 0, -1.2, 0.4, -2.1, -3.65][i];
        else if (i <= 15) v = -3.65 + 4.21 * ((i - 6) / 9) + (i < 15 ? (r() - 0.5) * 0.6 : 0);
        else v = 0.56 + 3.92 * Math.pow((i - 15) / 15, 1.1) + (i < 30 ? (r() - 0.5) * 0.25 : 0);
        pts.push(v);
      }
      pts[30] = pnl;
      this._pnl = pts;
    }
    const all = this._pnl;
    const days = st.range === '7d' ? 7 : 30;
    const ser = all.slice(all.length - 1 - days);
    const lo = Math.min(0, Math.min.apply(null, ser)), hi = Math.max(0, Math.max.apply(null, ser));
    const pad = (hi - lo) * 0.12 || 1, top = hi + pad, bot = lo - pad, R = top - bot;
    const yp = (v) => ((top - v) / R * 100);
    const xs = ser.map((_, i) => i * 1000 / (ser.length - 1));
    const line = ser.map((v, i) => xs[i].toFixed(1) + ',' + yp(v).toFixed(2)).join(' ');
    const delta = ser[ser.length - 1] - ser[0];
    const up = delta >= 0;
    const DATES = ['Nov 5', 'Nov 6', 'Nov 7', 'Nov 8', 'Nov 9', 'Nov 10', 'Nov 11', 'Nov 12', 'Nov 13', 'Nov 14', 'Nov 15', 'Nov 16', 'Nov 17', 'Nov 18', 'Nov 19', 'Nov 20', 'Nov 21', 'Nov 22', 'Nov 23', 'Nov 24', 'Nov 25', 'Nov 26', 'Nov 27', 'Nov 28', 'Nov 29', 'Nov 30', 'Dec 1', 'Dec 2', 'Dec 3', 'Dec 4', 'Dec 5'];
    const dl = DATES.slice(DATES.length - 1 - days);
    const chart = {
      delta: sgn(delta) + ' USDC', color: col(delta), caption: st.range === '7d' ? 'last 7 days' : (st.range === '30d' ? 'last 30 days' : 'since your first deposit'),
      line, area: '0,' + yp(0).toFixed(2) + ' ' + line + ' 1000,' + yp(0).toFixed(2),
      stroke: up ? '#2FD48C' : '#E5484D', fill: up ? 'rgb(47 212 140 / 0.10)' : 'rgb(229 72 77 / 0.10)',
      zero: 'position: absolute; left: 0; right: 56px; height: 0; border-top: 1px dashed var(--line-2); top: calc(6px + (100% - 28px) * ' + (yp(0) / 100).toFixed(4) + ')',
      y: [0, 1, 2, 3].map((i) => { const f = i / 3; return { line: 'position: absolute; left: 0; right: 56px; height: 1px; background: rgb(255 255 255 / 0.04); top: calc(6px + (100% - 28px) * ' + f + ')', label: 'position: absolute; right: 0; font-size: 10px; color: var(--ink-3); top: calc(0px + (100% - 28px) * ' + f + ')', text: sgn(top - R * f) }; }),
      x: [0, 1, 2, 3].map((i) => ({ t: dl[Math.round(i * (dl.length - 1) / 3)] }))
    };
    const ranges = [['7d', '7D'], ['30d', '30D'], ['all', 'All']].map(([k, label]) => ({ label, cls: 'sol-pill' + (st.range === k ? ' sol-pill--on' : ''), pick: () => this.setState({ range: k }) }));

    const tab = (on) => 'sol-tab' + (on ? ' sol-tab--on' : '');
    const tabs = [['running', 'Running (' + RUN.length + ')'], ['history', 'History (' + HIST.length + ')']].map(([k, label]) => ({ label, cls: tab(st.tab === k), pick: () => this.setState({ tab: k }) }));

    const running = RUN.map((a) => {
      const paused = !!st.paused[a.id], open = !!st.open[a.id];
      const pl = a.equity - a.invested;
      return {
        name: a.name, sub: a.sub, coin: a.coin, invested: usd(a.invested), equity: usd(a.equity), runtime: a.runtime, detail: a.detail, note: a.note,
        pnl: sgn(pl) + ' USDC', pnlPct: sgn(pl / a.invested * 100) + '%', pnlColor: col(pl),
        status: paused ? 'Paused' : 'Running', statusCls: 'fl-status fl-status--pill ' + (paused ? 'fl-status--paused' : 'fl-status--live'),
        paused, open, chevron: open ? 'transform: rotate(180deg)' : '',
        pauseLabel: paused ? 'Resume' : 'Pause',
        pause: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ paused: Object.assign({}, st.paused, { [a.id]: !paused }) }); },
        toggle: () => this.setState({ open: Object.assign({}, st.open, { [a.id]: !open }) }),
        legs: a.legs.map((l) => ({ name: l.name, side: l.side, sideColor: l.sideColor, size: l.size, entry: l.entry, mark: l.mark, upnl: l.upnl === 0 ? '0.00' : sgn(l.upnl), color: l.upnl === 0 ? 'var(--ink-3)' : col(l.upnl) })),
        activity: a.activity.map((e) => Object.assign({}, e, { hasSig: !!e.sig }))
      };
    });
    const history = HIST.map((h) => {
      const pl = h.final - h.invested;
      return { name: h.name, sub: h.sub, coin: h.coin, ended: h.ended, reason: h.reason, invested: usd(h.invested), final: usd(h.final), ran: h.ran, sig: h.sig, pnl: sgn(pl) + ' USDC', pnlPct: sgn(pl / h.invested * 100) + '%', pnlColor: col(pl) };
    });

    return { p, chart, ranges, tabs, running, history, isRunning: st.tab === 'running', isHistory: st.tab === 'history' };
  }

  render() {
    const v = (this.renderVals ? this.renderVals() : null) || {};
    return (
<>
<style dangerouslySetInnerHTML={{ __html: "\nbody{margin:0;background:#15191d}\na:not(.fl-btn){color:#86dc57}a:not(.fl-btn):hover{color:#9ce676}\n.fl-btn{transition:background-color 140ms,box-shadow 160ms,transform 160ms,filter 140ms,color 140ms}\na.fl-btn--primary,a.fl-btn--primary:hover,a.fl-btn--primary:visited{color:var(--action-primary-fg)}\n.fl-btn--primary:hover:not(:disabled){background:#9ce676;box-shadow:0 0 0 3px rgb(134 220 87 / 0.18),0 8px 22px -8px rgb(134 220 87 / 0.65);transform:translateY(-1px)}\n.fl-btn--lg.fl-btn--block:not(.fl-btn--primary):not(.fl-btn--secondary):hover:not(:disabled){filter:brightness(1.1);box-shadow:0 8px 22px -10px rgb(0 0 0 / 0.7);transform:translateY(-1px)}\n.fl-btn:active:not(:disabled){transform:none;box-shadow:none;filter:none}\n.fl-btn--secondary:hover:not(:disabled){border-color:var(--ink-3)}\n.ac-card{border:1px solid var(--line-1);border-radius:12px;background:var(--raised)}\n.ac-row{cursor:pointer;transition:background-color 120ms}\n.ac-row:hover{background:rgb(255 255 255 / 0.025)}\n.ac-th{padding:10px 12px;font-weight:500;text-align:left;white-space:nowrap}\n.ac-td{padding:14px 12px;white-space:nowrap}\n@media (max-width:960px){.ac-top{grid-template-columns:1fr !important}.ac-split{grid-template-columns:1fr !important}}\n" }} />
{" "}
{" "}
<div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--void)", color: "var(--ink-1)", fontFamily: "var(--font-sans)" }}>
{" "}
<header className="fl-header">
{" "}
<a href="/" aria-label="4lpha home" style={{ display: "flex", alignItems: "center", textDecoration: "none" }}>
<img src="/assets/design/logo-wordmark.png" alt="4lpha" style={{ height: "24px", width: "auto", display: "block" }} />
</a>
{" "}
<nav className="sol-hide-sm" style={{ display: "flex", alignItems: "center", gap: "2px" }}>
{" "}
<a href="/copilot" className="fl-navlink" style={{ display: "flex", alignItems: "center", height: "28px", padding: "0 10px", borderRadius: "6px", font: "500 13px/1 var(--font-sans)", color: "var(--text-muted)", textDecoration: "none" }}>
{"Chat"}
</a>
{" "}
<a href="/" className="fl-navlink" style={{ display: "flex", alignItems: "center", height: "28px", padding: "0 10px", borderRadius: "6px", font: "500 13px/1 var(--font-sans)", color: "var(--text-muted)", textDecoration: "none" }}>
{"Marketplace"}
</a>
{" "}
<a href="/trade/sol" className="fl-navlink" style={{ display: "flex", alignItems: "center", height: "28px", padding: "0 10px", borderRadius: "6px", font: "500 13px/1 var(--font-sans)", color: "var(--text-muted)", textDecoration: "none" }}>
{"Trade"}
</a>
{" "}
<a href="/agent" className="fl-navlink fl-navlink--active" style={{ display: "flex", alignItems: "center", height: "28px", padding: "0 10px", borderRadius: "6px", font: "500 13px/1 var(--font-sans)", color: "var(--brand)", textDecoration: "none" }}>
{"Account"}
</a>
{" "}
<a href="https://docs.phoenix.trade" className="fl-navlink" style={{ display: "flex", alignItems: "center", gap: "6px", height: "28px", padding: "0 10px", borderRadius: "6px", font: "500 13px/1 var(--font-sans)", color: "var(--text-muted)", textDecoration: "none" }}>
{"Docs"}
<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M13.6 4.6h5.8v5.8M19.4 4.6 11 13" />
<path d="M18 13.6v4.4a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V7.5A1.5 1.5 0 0 1 6 6h4.4" />
</svg>
</a>
{" "}
</nav>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "8px", marginLeft: "auto" }}>
{" "}
<button type="button" className="fl-netbtn" aria-label="Network: Solana">
<span style={{ width: "8px", height: "8px", borderRadius: "999px", background: "var(--live)" }} />
<span>
{"SOLANA"}
</span>
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M7 10l5 5 5-5" />
</svg>
</button>
{" "}
<WalletButton />
{" "}
</div>
{" "}
</header>
{" "}
<main style={{ width: "100%", maxWidth: "1240px", margin: "0 auto", padding: "28px 24px 72px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "20px" }}>
{" "}
<div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
{" "}
<h1 style={{ margin: "0", font: "700 26px/1.1 var(--font-sans)", letterSpacing: "-0.02em" }}>
{"Account"}
</h1>
{" "}
<span className="sol-tag" style={{ height: "22px", padding: "0 8px", fontSize: "11px", color: "#FFFFFF", backgroundColor: "#3A3F43" }}>
{"Main Phoenix account"}
</span>
{" "}
</div>
{" "}
<a href="https://phoenix.trade" style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "13px", textDecoration: "none" }}>
{"Open on phoenix.trade"}
<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M13.6 4.6h5.8v5.8M19.4 4.6 11 13" />
<path d="M18 13.6v4.4a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V7.5A1.5 1.5 0 0 1 6 6h4.4" />
</svg>
</a>
{" "}
</div>
{" "}
<section className="ac-card ac-top" aria-label="Portfolio" style={{ display: "grid", gridTemplateColumns: "360px minmax(0, 1fr)" }}>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "22px", padding: "22px 24px", borderRight: "1px solid var(--line-1)" }}>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
{" "}
<span className="sol-dotted" style={{ alignSelf: "flex-start", fontSize: "12px", color: "var(--ink-3)" }}>
{"Total equity"}
</span>
{" "}
<span style={{ font: "700 34px/1 var(--font-sans)", letterSpacing: "-0.02em" }}>
{v.p.equity}{" "}
<span style={{ fontSize: "15px", fontWeight: "600", color: "var(--ink-3)" }}>
{"USDC"}
</span>
</span>
{" "}
<span style={{ fontSize: "13px", color: "var(--ink-3)" }}>
{"All-time PnL "}
<span style={{ fontWeight: "600", color: v.p.pnlColor }}>
{v.p.pnl}{" ("}{v.p.pnlPct}{")"}
</span>
</span>
{" "}
</div>
{" "}
<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 12px", paddingTop: "18px", borderTop: "1px solid var(--line-1)" }}>
{" "}
{(v.p.stats || []).map((s, __i0) => (<React.Fragment key={__i0}>
{" "}
<span style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{s.label}
</span>
<span style={{ font: "600 15px/1 var(--font-sans)", color: s.color }}>
{s.value}
</span>
</span>
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", minWidth: "0", padding: "18px 20px 14px" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
{" "}
<span style={{ font: "600 14px/1 var(--font-sans)", marginRight: "auto" }}>
{"PnL"}
</span>
{" "}
{(v.ranges || []).map((r, __i0) => (<React.Fragment key={__i0}>
<button type="button" className={r.cls} onClick={r.pick} style={{ height: "26px", fontSize: "12px" }}>
{r.label}
</button>
</React.Fragment>))}
{" "}
</div>
{" "}
<div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginTop: "10px" }}>
<span style={{ font: "700 18px/1 var(--font-sans)", color: v.chart.color }}>
{v.chart.delta}
</span>
<span style={{ fontSize: "12px", color: "var(--ink-3)" }}>
{v.chart.caption}
</span>
</div>
{" "}
<div style={{ position: "relative", flex: "1", minHeight: "190px", marginTop: "10px" }}>
{" "}
{(v.chart.y || []).map((y, __i0) => (<React.Fragment key={__i0}>
{" "}
<div style={css(y.line)} />
{" "}
<span style={css(y.label)}>
{y.text}
</span>
{" "}
</React.Fragment>))}
{" "}
<div style={css(v.chart.zero)} />
{" "}
<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", left: "0", right: "56px", top: "6px", bottom: "22px", width: "calc(100% - 56px)", height: "calc(100% - 28px)", overflow: "visible" }}>
<polygon points={v.chart.area} fill={v.chart.fill} />
<polyline points={v.chart.line} fill="none" stroke={v.chart.stroke} strokeWidth="2" vectorEffect="non-scaling-stroke" />
</svg>
{" "}
<div style={{ position: "absolute", left: "0", right: "56px", bottom: "0", display: "flex", justifyContent: "space-between", fontSize: "10px", color: "var(--ink-3)" }}>
{(v.chart.x || []).map((x, __i0) => (<React.Fragment key={__i0}>
<span>
{x.t}
</span>
</React.Fragment>))}
</div>
{" "}
</div>
{" "}
</div>
{" "}
</section>
{" "}
<section className="ac-card" aria-label="Agents">
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "22px", padding: "0 20px", borderBottom: "1px solid var(--line-1)" }}>
{" "}
<span style={{ font: "600 15px/1 var(--font-sans)", padding: "16px 0", marginRight: "6px" }}>
{"Agents"}
</span>
{" "}
{(v.tabs || []).map((t, __i0) => (<React.Fragment key={__i0}>
<button type="button" className={t.cls} onClick={t.pick}>
{t.label}
</button>
</React.Fragment>))}
{" "}
<span style={{ flex: "1" }} />
{" "}
<a href="/" className="fl-btn fl-btn--secondary fl-btn--sm" style={{ textDecoration: "none" }}>
{"Hire an agent"}
</a>
{" "}
</div>
{" "}
{v.isRunning ? (<>
{" "}
<div style={{ overflowX: "auto" }}>
{" "}
<table style={{ width: "100%", minWidth: "960px", borderCollapse: "collapse", fontSize: "13px" }}>
<thead>
<tr style={{ fontSize: "12px", color: "var(--ink-3)" }}>
<th className="ac-th" style={{ paddingLeft: "20px" }}>
{"Agent"}
</th>
<th className="ac-th">
{"Status"}
</th>
<th className="ac-th">
{"Invested"}
</th>
<th className="ac-th">
{"Equity"}
</th>
<th className="ac-th">
{"PnL"}
</th>
<th className="ac-th">
{"Runtime"}
</th>
<th className="ac-th" style={{ textAlign: "right", paddingRight: "20px" }}>
{"Actions"}
</th>
</tr>
</thead>
<tbody>
{(v.running || []).map((a, __i0) => (<React.Fragment key={__i0}>
<tr className="ac-row" onClick={a.toggle} style={{ borderTop: "1px solid var(--line-1)" }}>
<td className="ac-td" style={{ paddingLeft: "20px" }}>
<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
{" "}
<img src={a.coin} alt="" style={{ width: "26px", height: "26px", borderRadius: "999px", display: "block" }} />
{" "}
<span style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
<span style={{ fontWeight: "600" }}>
{a.name}
</span>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{a.sub}
</span>
</span>
{" "}
</div>
</td>
<td className="ac-td">
<span className={a.statusCls}>
<span className="fl-status__dot" />
{a.status}
</span>
</td>
<td className="ac-td">
{a.invested}
</td>
<td className="ac-td" style={{ fontWeight: "600" }}>
{a.equity}
</td>
<td className="ac-td">
<span style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
<span style={{ fontWeight: "600", color: a.pnlColor }}>
{a.pnl}
</span>
<span style={{ fontSize: "11px", color: a.pnlColor }}>
{a.pnlPct}
</span>
</span>
</td>
<td className="ac-td">
{a.runtime}
</td>
<td className="ac-td" style={{ paddingRight: "20px" }}>
<div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: "6px" }}>
{" "}
<button type="button" className="fl-btn fl-btn--secondary fl-btn--sm" onClick={a.pause}>
{a.pauseLabel}
</button>
{" "}
<a href="/agent/stop" className="fl-btn fl-btn--secondary fl-btn--sm" style={{ textDecoration: "none" }}>
{"Stop and withdraw"}
</a>
{" "}
<span className="fl-iconbtn fl-iconbtn--sm" aria-hidden="true">
<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={css(a.chevron)}>
<path d="M7 10l5 5 5-5" />
</svg>
</span>
{" "}
</div>
</td>
</tr>
{a.open ? (<>
<tr>
<td colSpan="7" style={{ padding: "0 20px 18px", borderTop: "1px solid var(--line-1)", background: "rgb(255 255 255 / 0.015)" }}>
{" "}
{a.paused ? (<>
<div style={{ marginTop: "14px", padding: "9px 12px", borderRadius: "8px", background: "var(--paused-tint)", fontSize: "12px", color: "var(--ink-2)" }}>
{"Paused. Positions and their on-chain stops stay open. The agent stops trading until you resume."}
</div>
</>) : null}
{" "}
<div className="ac-split" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.1fr) minmax(0, 1fr)", gap: "28px", paddingTop: "16px" }}>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "10px", minWidth: "0" }}>
{" "}
<span style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "var(--ink-3)" }}>
<span>
{"Positions"}
</span>
<span>
{"Margin health "}
<span style={{ fontWeight: "600", color: "var(--profit)" }}>
{"OK"}
</span>
</span>
</span>
{" "}
<table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
<thead>
<tr style={{ color: "var(--ink-3)" }}>
<th style={{ padding: "6px 0", textAlign: "left", fontWeight: "500" }}>
{"Leg"}
</th>
<th style={{ padding: "6px 8px", textAlign: "left", fontWeight: "500" }}>
{"Size"}
</th>
<th style={{ padding: "6px 8px", textAlign: "left", fontWeight: "500" }}>
{"Entry"}
</th>
<th style={{ padding: "6px 8px", textAlign: "left", fontWeight: "500" }}>
{"Mark"}
</th>
<th style={{ padding: "6px 0", textAlign: "right", fontWeight: "500" }}>
{"uPnL"}
</th>
</tr>
</thead>
<tbody>
{(a.legs || []).map((l, __i1) => (<React.Fragment key={__i1}>
<tr style={{ borderTop: "1px solid var(--line-1)" }}>
<td style={{ padding: "8px 0" }}>
<span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
<span style={{ fontWeight: "600" }}>
{l.name}
</span>
<span style={{ fontSize: "11px", color: l.sideColor }}>
{l.side}
</span>
</span>
</td>
<td style={{ padding: "8px" }}>
{l.size}
</td>
<td style={{ padding: "8px" }}>
{l.entry}
</td>
<td style={{ padding: "8px" }}>
{l.mark}
</td>
<td style={{ padding: "8px 0", textAlign: "right", color: l.color }}>
{l.upnl}
</td>
</tr>
</React.Fragment>))}
</tbody>
</table>
{" "}
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{a.note}
</span>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "10px", minWidth: "0" }}>
{" "}
<span style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "var(--ink-3)" }}>
<span>
{"Recent activity"}
</span>
<a href={a.detail} style={{ textDecoration: "none" }}>
{"Open strategy"}
</a>
</span>
{" "}
{(a.activity || []).map((e, __i1) => (<React.Fragment key={__i1}>
{" "}
<div style={{ display: "flex", alignItems: "flex-start", gap: "10px", padding: "8px 0", borderTop: "1px solid var(--line-1)", fontSize: "12px" }}>
{" "}
<span style={{ flex: "1", minWidth: "0", display: "flex", flexDirection: "column", gap: "4px" }}>
<span style={{ fontWeight: "600" }}>
{e.title}
</span>
<span style={{ color: "var(--ink-3)" }}>
{e.detail}
</span>
</span>
{" "}
<span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px", color: "var(--ink-3)" }}>
<span>
{e.time}
</span>
{e.hasSig ? (<>
<a href="https://solscan.io" style={{ textDecoration: "none" }}>
{e.sig}
</a>
</>) : null}
</span>
{" "}
</div>
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
</div>
{" "}
</td>
</tr>
</>) : null}
</React.Fragment>))}
</tbody>
</table>
{" "}
</div>
{" "}
</>) : null}
{" "}
{v.isHistory ? (<>
{" "}
<div style={{ overflowX: "auto" }}>
{" "}
<table style={{ width: "100%", minWidth: "960px", borderCollapse: "collapse", fontSize: "13px" }}>
<thead>
<tr style={{ fontSize: "12px", color: "var(--ink-3)" }}>
<th className="ac-th" style={{ paddingLeft: "20px" }}>
{"Agent"}
</th>
<th className="ac-th">
{"Ended"}
</th>
<th className="ac-th">
{"Invested"}
</th>
<th className="ac-th">
{"Withdrawn"}
</th>
<th className="ac-th">
{"PnL"}
</th>
<th className="ac-th">
{"Ran"}
</th>
<th className="ac-th" style={{ textAlign: "right", paddingRight: "20px" }}>
{"Withdrawal"}
</th>
</tr>
</thead>
<tbody>
{(v.history || []).map((h, __i0) => (<React.Fragment key={__i0}>
<tr style={{ borderTop: "1px solid var(--line-1)" }}>
<td className="ac-td" style={{ paddingLeft: "20px" }}>
<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
{" "}
<img src={h.coin} alt="" style={{ width: "26px", height: "26px", borderRadius: "999px", display: "block" }} />
{" "}
<span style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
<span style={{ fontWeight: "600" }}>
{h.name}
</span>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{h.sub}
</span>
</span>
{" "}
</div>
</td>
<td className="ac-td">
<span style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
<span>
{h.ended}
</span>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{h.reason}
</span>
</span>
</td>
<td className="ac-td">
{h.invested}
</td>
<td className="ac-td" style={{ fontWeight: "600" }}>
{h.final}
</td>
<td className="ac-td">
<span style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
<span style={{ fontWeight: "600", color: h.pnlColor }}>
{h.pnl}
</span>
<span style={{ fontSize: "11px", color: h.pnlColor }}>
{h.pnlPct}
</span>
</span>
</td>
<td className="ac-td">
{h.ran}
</td>
<td className="ac-td" style={{ paddingRight: "20px", textAlign: "right" }}>
<a href="https://solscan.io" style={{ display: "inline-flex", alignItems: "center", gap: "4px", textDecoration: "none" }}>
{h.sig}
<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M13.6 4.6h5.8v5.8M19.4 4.6 11 13" />
<path d="M18 13.6v4.4a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V7.5A1.5 1.5 0 0 1 6 6h4.4" />
</svg>
</a>
</td>
</tr>
</React.Fragment>))}
</tbody>
</table>
{" "}
</div>
{" "}
</>) : null}
{" "}
</section>
{" "}
<section className="ac-card" aria-label="Permissions" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "14px", padding: "14px 20px" }}>
{" "}
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ color: "var(--ink-2)" }}>
<path d="M12 3.5 5 6.3v5.2c0 4.3 2.9 7.6 7 9 4.1-1.4 7-4.7 7-9V6.3z" />
<path d="M9.2 12.2l2 2 3.8-4.1" />
</svg>
{" "}
<span style={{ flex: "1", minWidth: "260px", fontSize: "13px", lineHeight: "1.5", color: "var(--ink-2)" }}>
{"Agent key "}
<span style={{ fontWeight: "600", color: "var(--ink-1)" }}>
{"4dfE…9pQ2"}
</span>
{" can trade and swap in your Phoenix account. Only your wallet can withdraw. If 4lpha goes away, open phoenix.trade with this wallet."}
</span>
{" "}
<button type="button" className="fl-btn fl-btn--danger fl-btn--sm">
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<circle cx="12" cy="12" r="8.6" />
<path d="M6.4 17.6 17.6 6.4" />
</svg>
{"Revoke access"}
</button>
{" "}
</section>
{" "}
</main>
{" "}
<a href="/copilot" className="fl-btn fl-btn--secondary fl-btn--lg" style={{ position: "fixed", right: "24px", bottom: "56px", zIndex: "50", gap: "8px", borderRadius: "999px", boxShadow: "var(--shadow-pop)", textDecoration: "none" }}>
{" "}
<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" style={{ color: "var(--brand)" }}>
<path d="M12 3c.4 3.2 1.4 5.6 3 7.2 1.6 1.6 4 2.6 7.2 3-3.2.4-5.6 1.4-7.2 3-1.6 1.6-2.6 4-3 7.2-.4-3.2-1.4-5.6-3-7.2-1.6-1.6-4-2.6-7.2-3 3.2-.4 5.6-1.4 7.2-3 1.6-1.6 2.6-4 3-7.2z" fill="currentColor" />
</svg>
{" Ask Copilot"}
</a>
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
