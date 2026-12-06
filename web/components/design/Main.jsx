"use client";
// Generated from the Claude Design export "Main.dc.html" (2026-12-05) by dc2jsx.
// Backtest figures are copied from the internal research (see renderVals); they are history, not forecasts.
/* eslint-disable */
import React from "react";
import { DCLogic, css } from "./runtime";
import WalletButton from "../wallet/WalletButton";
import TickerScreen from "./Ticker";
import { askSigma } from "../copilot/AskSigmaButton";

export default class MainScreen extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { filter: 'all' };
  }
  renderVals() {
    const CAT = { carry: 'Arbitrage', grid: 'Grid', regime: 'Regime' };
    const COIN = { BTC: '/assets/design/coin-btc.svg', ETH: '/assets/design/coin-eth.svg', SOL: '/assets/design/coin-sol.svg', HYPE: '/assets/design/coin-hype.svg' };
    const pct = (v) => (v >= 0 ? '+' : '') + v.toFixed(1) + '%';
    // Figures are backtest history, never a forecast. Sources (internal research, read only):
    // Neutral Carry: 4LPHA-SOL-RESEARCH.md "10. Carry backtest" (carry-backtest.mjs, rules mode, Hyperliquid funding).
    // Regime Switch: "11. Grid and Regime Switch backtest" (GRID-REGIME-SUMMARY.md).
    // Grid: no figure until the backtest with the product's stop rule exists.
    const yearBars = (byYear) => {
      const vals = byYear.map((y) => y[1]);
      const hi = Math.max.apply(null, vals.map((x) => Math.abs(x)).concat([1]));
      return byYear.map(([year, val]) => ({
        year: "'" + year.slice(2), value: pct(val),
        style: { height: Math.max(2, Math.round(Math.abs(val) / hi * 34)) + 'px', borderRadius: '2px', background: val >= 0 ? 'var(--line-2)' : 'rgb(229 72 77 / 0.45)' }
      }));
    };
    const card = (o) => Object.assign({
      cat: CAT[o.kind], hasSide: false, side: '', sideColor: '', sideBg: '', levStyle: 'color: #FFFFFF; background-color: #3A3F43', coin: COIN[o.market],
      isCarry: o.kind === 'carry', isGrid: o.kind === 'grid', isRegime: o.kind === 'regime',
      aprColor: 'var(--ink-1)', bars: o.byYear ? yearBars(o.byYear) : [], hasChart: !!o.byYear, noChart: !o.byYear, noChartText: 'PENDING',
      // "Ask Copilot": opens Sigma with a question about this card (history, risks, the signal now).
      ask: () => askSigma(o.kind === 'carry'
        ? 'Give me an overview of ' + o.market + ' Neutral Carry: history by year, funding now and the main risks.'
        : o.kind === 'grid'
          ? 'Explain ' + o.market + ' Grid: how it works, its risks and its outcome distribution.'
          : 'How is ' + o.market + ' Regime Switch reading the market now, and how did it do against Neutral Carry?')
    }, o);
    const carry = (m, avg, byYear, dd, tim, buf, period) => card({ kind: 'carry', name: m + ' Neutral Carry', market: m, t2: 'Delta-neutral', t3: '1x',
      aprLabel: 'Backtest ' + period + ' avg, history', apr: pct(avg), sub: '2026 so far: ' + pct(byYear[byYear.length - 1][1]) + ' a year', byYear,
      stats: [{ label: 'Max drawdown', value: dd, color: 'var(--ink-1)' }, { label: 'Time in market', value: tim, color: 'var(--ink-1)' }, { label: 'Buffer (Standard)', value: buf, color: 'var(--ink-1)' }],
      href: '/hire/fund', detail: '/strategies/neutral-carry' });
    const all = [
      carry('SOL', 11.3, [['2023', 9.6], ['2024', 27.6], ['2025', 3.4], ['2026', 1.3]], '1.9%', '69%', '20%', '2023-26'),
      carry('BTC', 11.0, [['2023', 8.3], ['2024', 22.9], ['2025', 8.3], ['2026', 0.5]], '3.4%', '88%', '20%', '2023-26'),
      carry('ETH', 11.2, [['2023', 11.6], ['2024', 21.0], ['2025', 5.3], ['2026', 2.9]], '1.5%', '85%', '20%', '2023-26'),
      carry('HYPE', 8.4, [['2024', 4.4], ['2025', 8.2], ['2026', 4.0]], '9.2%', '98%', '25%', '2024-26'),
      card({ kind: 'grid', name: 'SOL Grid', market: 'SOL', t2: 'Neutral', t3: '1x',
        aprLabel: 'Outcome distribution', apr: 'Pending', aprColor: 'var(--ink-3)', sub: 'Backtest with this stop rule not run yet',
        stats: [{ label: 'Range', value: 'You set it', color: 'var(--ink-1)' }, { label: 'Levels', value: '20', color: 'var(--ink-1)' }, { label: 'Stop', value: '2 steps out', color: 'var(--ink-1)' }],
        href: '/deploy/grid', detail: '/deploy/grid' }),
      card({ kind: 'regime', name: 'SOL Regime Switch', market: 'SOL', t2: 'Auto switch', t3: '1x',
        aprLabel: 'Backtest 2023-26 avg, history', apr: pct(7.4), sub: 'Below Neutral Carry alone (12.3%) in the same test',
        byYear: [['2023', 9.3], ['2024', 17.4], ['2025', -2.6], ['2026', 3.2]],
        stats: [{ label: 'Max drawdown', value: '6.9%', color: 'var(--ink-1)' }, { label: 'Time in grid', value: '31%', color: 'var(--ink-1)' }, { label: 'Switch rule', value: 'ADX 4h', color: 'var(--ink-1)' }],
        // The hire modal is Neutral Carry's (swap, short, buffer); Regime Switch starts from its own page.
        href: '/strategies/regime-switch', detail: '/strategies/regime-switch' })
    ];
    const f = this.state.filter;
    const cards = all.filter((c) => f === 'all' || c.kind === f);
    const defs = [['all', 'All'], ['carry', 'Arbitrage'], ['grid', 'Grid'], ['regime', 'Regime']];
    const chips = defs.map(([id, label]) => ({
      label, count: id === 'all' ? all.length : all.filter((c) => c.kind === id).length,
      cls: 'sol-pill' + (f === id ? ' sol-pill--on' : ''), on: f === id ? 'true' : 'false',
      pick: () => this.setState({ filter: id })
    }));
    return { cards, chips };
  }

  render() {
    const v = (this.renderVals ? this.renderVals() : null) || {};
    return (
<>
<style dangerouslySetInnerHTML={{ __html: "\nbody{margin:0;background:#15191d}\na:not(.fl-btn){color:#86dc57}a:not(.fl-btn):hover{color:#9ce676}\n.fl-btn{transition:background-color 140ms,box-shadow 160ms,transform 160ms,filter 140ms,color 140ms}\na.fl-btn--primary,a.fl-btn--primary:hover,a.fl-btn--primary:visited{color:var(--action-primary-fg)}\n.fl-btn--primary:hover:not(:disabled){background:#9ce676;box-shadow:0 0 0 3px rgb(134 220 87 / 0.18),0 8px 22px -8px rgb(134 220 87 / 0.65);transform:translateY(-1px)}\n.fl-btn--lg.fl-btn--block:not(.fl-btn--primary):not(.fl-btn--secondary):hover:not(:disabled){filter:brightness(1.1);box-shadow:0 8px 22px -10px rgb(0 0 0 / 0.7);transform:translateY(-1px)}\n.fl-btn:active:not(:disabled){transform:none;box-shadow:none;filter:none}\n.fl-btn--secondary:hover:not(:disabled){border-color:var(--ink-3)}\n" }} />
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
<a href="/" className="fl-navlink fl-navlink--active" style={{ display: "flex", alignItems: "center", height: "28px", padding: "0 10px", borderRadius: "6px", font: "500 13px/1 var(--font-sans)", color: "var(--brand)", textDecoration: "none" }}>
{"Marketplace"}
</a>
{" "}
<a href="/trade/sol" className="fl-navlink" style={{ display: "flex", alignItems: "center", height: "28px", padding: "0 10px", borderRadius: "6px", font: "500 13px/1 var(--font-sans)", color: "var(--text-muted)", textDecoration: "none" }}>
{"Trade"}
</a>
{" "}
<a href="/agent" className="fl-navlink" style={{ display: "flex", alignItems: "center", height: "28px", padding: "0 10px", borderRadius: "6px", font: "500 13px/1 var(--font-sans)", color: "var(--text-muted)", textDecoration: "none" }}>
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
<div className="sol-hide-sm fl-input-wrap" style={{ flex: "1", maxWidth: "320px" }}>
{" "}
<svg className="fl-input__icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<circle cx="10.8" cy="10.8" r="6.3" />
<path d="M15.4 15.4 20.5 20.5" />
</svg>
{" "}
<label htmlFor="q" style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden", clip: "rect(0 0 0 0)" }}>
{"Search agents"}
</label>
{" "}
<input id="q" className="fl-input fl-input--with-prefix" placeholder="Search agents" style={{ height: "34px" }} />
{" "}
</div>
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
<main style={{ flex: "1" }}>
{" "}
<div style={{ maxWidth: "1200px", margin: "0 auto", padding: "32px 24px 56px" }}>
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
{"Agents that trade Phoenix perpetuals from your account. "}
</p>
{" "}
</div>
{" "}
<span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "var(--ink-3)" }}>
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<circle cx="12" cy="12" r="8.6" />
<path d="M12 11.2v5.4" />
<circle cx="12" cy="8.2" r="1.1" fill="currentColor" stroke="none" />
</svg>
{"One agent per wallet"}
</span>
{" "}
</section>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "4px", flexWrap: "wrap", margin: "24px 0 20px" }}>
{" "}
{(v.chips || []).map((chip, __i0) => (<React.Fragment key={__i0}>
{" "}
<button type="button" className={chip.cls} aria-pressed={chip.on} onClick={chip.pick}>
{chip.label}
</button>
{" "}
</React.Fragment>))}
{" "}
<div className="fl-select-wrap" style={{ marginLeft: "auto", width: "180px" }}>
{" "}
<select className="fl-select" aria-label="Market" style={{ height: "34px" }}>
<option>
{"All markets"}
</option>
<option>
{"SOL"}
</option>
<option>
{"BTC"}
</option>
<option>
{"ETH"}
</option>
<option>
{"HYPE"}
</option>
</select>
{" "}
<svg className="fl-select__chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M7 10l5 5 5-5" />
</svg>
{" "}
</div>
{" "}
</div>
{" "}
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "16px" }}>
{" "}
{(v.cards || []).map((item, __i0) => (<React.Fragment key={__i0}>
{" "}
<article className="sol-mcard" style={{ position: "relative", cursor: "pointer" }}>
{" "}
<a href={item.detail} aria-label={`Open ${item.name}`} style={{ position: "absolute", inset: "0", zIndex: "1", borderRadius: "10px" }} />
{" "}
<div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px" }}>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: "0" }}>
{" "}
<span style={{ display: "flex", color: "var(--ink-1)", position: "static" }}>
{" "}
{item.isCarry ? (<>
<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M12 8.4c-1.9 2.2-3.1 3.7-3.1 5.1a3.1 3.1 0 0 0 6.2 0c0-1.4-1.2-2.9-3.1-5.1z" />
<path d="M5.76 8.4A7.2 7.2 0 0 1 19.2 12" />
<path d="M7.84 7.2 5.76 8.4 5.76 6" />
<path d="M4.8 12a7.2 7.2 0 0 0 13.44 3.6" />
<path d="M16.16 16.8 18.24 15.6 18.24 18" />
</svg>
</>) : null}
{" "}
{item.isGrid ? (<>
<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M4.9 6.6h14.2" />
<path d="M4.9 17.4h14.2" />
<path d="M6.1 13.6 10.1 9.6 13.8 13.3 17.7 9.6" />
</svg>
</>) : null}
{" "}
{item.isRegime ? (<>
<img src="/assets/design/icon-regime.png" alt="" style={{ width: "22px", height: "22px", display: "block" }} />
</>) : null}
{" "}
</span>
{" "}
<span style={{ font: "600 16px/1.2 var(--font-sans)", letterSpacing: "-0.01em" }}>
{item.name}
</span>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
{" "}
<span className="sol-tag" style={{ color: "#FFFFFF", backgroundColor: "#3A3F43" }}>
{item.cat}
</span>
{" "}
{item.hasSide ? (<>
<span className="sol-tag" style={{ background: item.sideBg, color: item.sideColor }}>
{item.side}
</span>
</>) : null}
{" "}
<span className="sol-tag" style={css(item.levStyle)}>
{item.t3}
</span>
{" "}
</div>
{" "}
</div>
{" "}
<img src={item.coin} alt={item.market} style={{ width: "26px", height: "26px", borderRadius: "999px", display: "block", flex: "0 0 auto" }} />
{" "}
</div>
{" "}
<div style={{ height: "1px", background: "var(--line-1)" }} />
{" "}
<div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 140px", gap: "12px", alignItems: "end" }}>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
<span style={{ fontSize: "12px" }}>
<span className="sol-dotted" style={{ color: "var(--ink-3)" }}>
{item.aprLabel}
</span>
<font color="rgba(0, 0, 0, 0)">
{" "}
</font>
<font color="#4b545c">
<br />
</font>
</span>
{" "}
<span style={{ font: "700 28px/1 var(--font-sans)", letterSpacing: "-0.02em", color: item.aprColor }}>
{item.apr}
</span>
{" "}
<span style={{ fontSize: "11px", lineHeight: "1.3", color: "var(--ink-3)" }}>
{item.sub}
</span>
{" "}
</div>
{" "}
<div style={{ position: "relative", height: "60px" }}>
{" "}
{item.hasChart ? (<>
{" "}
<div aria-label="Backtest return by year" style={{ display: "flex", alignItems: "flex-end", gap: "6px", height: "60px" }}>
{(item.bars || []).map((b, __i2) => (<React.Fragment key={__i2}>
<div title={b.year + ": " + b.value} style={{ flex: "1", display: "flex", flexDirection: "column", alignItems: "stretch", justifyContent: "flex-end", gap: "3px", height: "100%" }}>
<div style={b.style} />
<span style={{ font: "500 9px/1 var(--font-sans)", color: "var(--ink-3)", textAlign: "center" }}>
{b.year}
</span>
</div>
</React.Fragment>))}
</div>
{" "}
</>) : null}
{" "}
{item.noChart ? (<>
{" "}
<div style={{ position: "absolute", inset: "0", display: "flex", alignItems: "center", justifyContent: "center", border: "1px dashed var(--line-2)", borderRadius: "6px", font: "500 10px/1 var(--font-sans)", letterSpacing: "0.06em", color: "var(--ink-4)" }}>
{item.noChartText}
</div>
{" "}
</>) : null}
{" "}
</div>
{" "}
</div>
{" "}
<div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "12px" }}>
{" "}
{(item.stats || []).map((s, __i1) => (<React.Fragment key={__i1}>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "5px", minWidth: "0" }}>
{" "}
<span className="sol-dotted" style={{ alignSelf: "flex-start", fontSize: "11px", color: "var(--ink-3)", whiteSpace: "nowrap" }}>
{s.label}
</span>
{" "}
<span style={{ font: "600 13px/1.2 var(--font-sans)", color: s.color, whiteSpace: "nowrap" }}>
{s.value}
</span>
{" "}
</div>
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", fontSize: "12px", color: "var(--ink-3)" }} />
{" "}
<div style={{ display: "flex", gap: "8px" }}>
{" "}
<button type="button" className="fl-btn fl-btn--secondary fl-btn--lg" onClick={item.ask} style={{ position: "relative", zIndex: "2", flex: "1", gap: "6px" }}>
<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c.4 3.2 1.4 5.6 3 7.2 1.6 1.6 4 2.6 7.2 3-3.2.4-5.6 1.4-7.2 3-1.6 1.6-2.6 4-3 7.2-.4-3.2-1.4-5.6-3-7.2-1.6-1.6-4-2.6-7.2-3 3.2-.4 5.6-1.4 7.2-3 1.6-1.6 2.6-4 3-7.2z" fill="currentColor" /></svg>
{"Ask Copilot"}
</button>
<a href={item.href} className="fl-btn fl-btn--primary fl-btn--lg" style={{ position: "relative", zIndex: "2", flex: "1", textDecoration: "none" }}>
{"Hire Now"}
</a>
{" "}
</div>
{" "}
</article>
{" "}
</React.Fragment>))}
{" "}
</div>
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
