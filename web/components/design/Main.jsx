"use client";
// Generated from the Claude Design export "Main.dc.html" (2026-12-05) by dc2jsx.
// Every number here is design placeholder data; no API is wired yet.
/* eslint-disable */
import React from "react";
import { DCLogic, css } from "./runtime";
import WalletButton from "../wallet/WalletButton";
import TickerScreen from "./Ticker";

export default class MainScreen extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { filter: 'all' };
  }
  renderVals() {
    const CAT = { carry: 'Arbitrage', grid: 'Grid', regime: 'Regime', dca: 'Futures DCA' };
    const COIN = { BTC: '/assets/design/coin-btc.svg', ETH: '/assets/design/coin-eth.svg', SOL: '/assets/design/coin-sol.svg', HYPE: '/assets/design/coin-hype.svg' };
    const POLY = {
      SOL: '0,142 7,142 14,142 21,142 28,140 36,137 43,136 50,136 57,136 64,136 71,137 78,137 85,141 92,136 100,131 107,125 114,117 121,109 128,106 135,103 142,98 149,84 156,76 164,70 171,67 178,65 185,65 192,60 199,58 206,58 213,56 220,53 228,54 235,55 242,56 249,54 256,52 263,49 270,46 277,38 284,31 292,28 299,27 306,25 313,25 320,26 327,27 334,28 341,29 348,29 356,29 363,27 370,27 377,27 384,26 391,24 398,20 405,19 412,17 420,15 427,13 434,12 441,13 448,14 455,14 462,14 469,15 476,14 484,13 491,13 498,13 505,13 512,13 519,13 526,13 533,13 540,13 548,14 555,14 562,15 569,15 576,14 583,15 590,13 597,12 604,12 612,10 619,9 626,8 633,8 640,9',
      BTC: '0,142 7,142 14,142 21,142 28,138 36,135 43,136 50,136 57,136 64,136 71,137 78,136 85,133 92,128 100,127 107,123 114,118 121,111 128,110 135,111 142,108 149,97 156,92 164,86 171,83 178,82 185,81 192,78 199,75 206,74 213,73 220,70 228,69 235,67 242,66 249,64 256,62 263,61 270,58 277,53 284,47 292,44 299,42 306,39 313,37 320,36 327,35 334,36 341,37 348,36 356,38 363,36 370,34 377,32 384,31 391,29 398,25 405,24 412,21 420,20 427,18 434,17 441,15 448,14 455,12 462,12 469,11 476,10 484,8 491,10 498,12 505,13 512,14 519,15 526,18 533,20 540,21 548,22 555,22 562,21 569,20 576,19 583,18 590,17 597,15 604,14 612,12 619,11 626,10 633,9 640,8',
      ETH: '0,142 7,142 14,142 21,140 28,135 36,133 43,133 50,133 57,133 64,132 71,131 78,130 85,130 92,124 100,121 107,115 114,109 121,105 128,102 135,101 142,98 149,90 156,85 164,80 171,79 178,78 185,76 192,72 199,68 206,66 213,65 220,63 228,64 235,63 242,64 249,63 256,62 263,60 270,58 277,52 284,45 292,42 299,40 306,38 313,37 320,36 327,36 334,36 341,37 348,37 356,37 363,36 370,34 377,33 384,33 391,32 398,27 405,26 412,24 420,23 427,22 434,20 441,26 448,25 455,24 462,23 469,21 476,20 484,19 491,18 498,19 505,18 512,19 519,19 526,19 533,20 540,19 548,18 555,18 562,18 569,19 576,17 583,16 590,15 597,14 604,12 612,10 619,10 626,9 633,8 640,9',
      HYPE: '0,141 7,142 14,128 21,116 28,108 36,103 43,93 50,87 57,84 64,81 71,78 78,74 85,71 92,70 100,68 107,64 114,64 121,64 128,62 135,61 142,56 149,53 156,47 164,44 171,40 178,39 185,37 192,36 199,30 206,27 213,24 220,23 228,21 235,19 242,17 249,17 256,15 263,11 270,8 277,75 284,74 292,72 299,71 306,70 313,68 320,67 327,66 334,65 341,64 348,62 356,61 363,60 370,60 377,59 384,58 391,57 398,61 405,63 412,69 420,68 427,67 434,66 441,66 448,66 455,64 462,64 469,64 476,63 484,61 491,61 498,60 505,59 512,57 519,56 526,55 533,54 540,53 548,52 555,50 562,48 569,48 576,47 583,46 590,44 597,44 604,43 612,41 619,39 626,38 633,37 640,36',
      GRID: '0,16 7,13 14,8 21,33 28,42 36,67 43,70 50,74 57,69 64,64 71,59 78,53 85,84 92,107 100,92 107,79 114,104 121,89 128,86 135,78 142,73 149,73 156,76 164,70 171,72 178,65 185,77 192,70 199,77 206,72 213,106 220,98 228,120 235,117 242,113 249,108 256,105 263,103 270,113 277,124 284,122 292,131 299,128 306,130 313,122 320,132 327,122 334,134 341,125 348,120 356,133 363,128 370,119 377,114 384,109 391,107 398,122 405,121 412,110 420,107 427,101 434,101 441,82 448,87 455,92 462,86 469,81 476,77 484,75 491,89 498,101 505,92 512,98 519,77 526,73 533,69 540,88 548,92 555,101 562,96 569,92 576,89 583,88 590,105 597,101 604,102 612,114 619,118 626,127 633,133 640,142',
      REGIME: '0,141 7,141 14,141 21,142 28,136 36,133 43,134 50,135 57,135 64,136 71,137 78,137 85,139 92,129 100,118 107,106 114,101 121,83 128,77 135,72 142,66 149,43 156,57 164,56 171,52 178,50 185,50 192,45 199,43 206,40 213,49 220,46 228,44 235,36 242,36 249,40 256,37 263,37 270,31 277,27 284,18 292,15 299,18 306,16 313,13 320,19 327,34 334,34 341,39 348,44 356,44 363,49 370,40 377,40 384,42 391,42 398,36 405,34 412,29 420,25 427,30 434,28 441,26 448,28 455,28 462,27 469,27 476,22 484,22 491,23 498,23 505,22 512,10 519,16 526,14 533,11 540,11 548,11 555,11 562,8 569,14 576,15 583,15 590,15 597,14 604,15 612,13 619,12 626,11 633,11 640,9'
    };
    const tone = (v) => v === null ? 'var(--ink-3)' : (v >= 0 ? 'var(--profit)' : 'var(--loss)');
    const pct = (v) => v === null ? 'n/a' : (v >= 0 ? '+' : '') + v.toFixed(1) + '%';
    const card = (o) => {
      // Only a positive APR is shown; zero, negative or missing shows n/a and no chart.
      const has = o.aprV !== null && o.aprV !== undefined && o.aprV > 0;
      const neg = false;
      return Object.assign({
        cat: CAT[o.kind], hasSide: false, side: '', sideColor: '', sideBg: '', levStyle: 'color: #FFFFFF; background-color: #3A3F43', coin: COIN[o.market],
        isCarry: o.kind === 'carry', isGrid: o.kind === 'grid', isRegime: o.kind === 'regime', isDca: o.kind === 'dca',
        apr: has ? pct(o.aprV) : 'n/a', aprColor: has ? 'var(--profit)' : 'var(--ink-3)',
        hasChart: has, noChart: !has,
        poly: o.poly || '', area: o.poly ? o.poly + ' 640,150 0,150' : '',
        line: neg ? '#e5484d' : '#86dc57', areaFill: neg ? 'rgb(229 72 77 / 0.10)' : 'rgb(134 220 87 / 0.10)'
      }, o);
    };
    // PLACEHOLDER: every Backtest APR below (and the sparklines built by genPoly) is a stand-in.
    // Replace aprV with the real figure from GET /v1/strategies/:id/backtest. Only positive APR is shown.
    const genPoly = (seed) => {
      let s = seed;
      const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      const pts = []; let v = 0;
      for (let i = 0; i <= 90; i++) { v += 0.35 + (rnd() - 0.45) * 2.2; pts.push(v); }
      const lo = Math.min.apply(null, pts), hi = Math.max.apply(null, pts);
      return pts.map((p, i) => Math.round(i * 640 / 90) + ',' + Math.round(142 - (p - lo) / (hi - lo) * 134)).join(' ');
    };
    const carry = (m, apr, dd, buf, period) => card({ kind: 'carry', name: m + ' Neutral Carry', market: m, t2: 'Delta-neutral', t3: '1x', aprV: apr, period, poly: POLY[m],
      stats: [{ label: 'Max drawdown', value: dd, color: 'var(--ink-1)' }, { label: 'Time in market', value: m === 'HYPE' ? '98%' : '72%', color: 'var(--ink-1)' }, { label: 'Buffer', value: buf, color: 'var(--ink-1)' }],
      href: '/hire/fund', detail: '/strategies/neutral-carry' });
    const dca = (name, m, side, sideColor, tp, sl, apr, seed) => card({ kind: 'dca', name, market: m, hasSide: true, side, sideColor, sideBg: side === 'Long' ? 'rgb(47 212 140 / 0.14)' : 'rgb(229 72 77 / 0.16)', levStyle: 'background: ' + (side === 'Long' ? 'rgb(47 212 140 / 0.14)' : 'rgb(229 72 77 / 0.16)') + '; color: ' + sideColor, t3: '2x', aprV: apr, period: '2023-26', poly: genPoly(seed),
      stats: [{ label: 'Take profit', value: tp, color: 'var(--ink-1)' }, { label: 'Stop loss', value: sl, color: 'var(--ink-1)' }, { label: 'Leverage', value: '2x', color: 'var(--ink-1)' }],
      href: '/hire/fund', detail: '/strategies/futures-dca' });
    const all = [
      carry('SOL', 12.4, '1.9%', '20%', '2023-26'),
      carry('BTC', 10.8, '3.4%', '20%', '2023-26'),
      carry('ETH', 11.6, '1.5%', '30%', '2023-26'),
      carry('HYPE', 14.2, '9.2%', '35%', '2024-26'),
      card({ kind: 'grid', name: 'SOL Grid', market: 'SOL', t2: 'Neutral', t3: '1x', aprV: 9.7, period: '2023-26', poly: genPoly(11),
        stats: [{ label: 'Max drawdown', value: '8.4%', color: 'var(--ink-1)' }, { label: 'Levels', value: '20', color: 'var(--ink-1)' }, { label: 'Stop', value: '2 steps out', color: 'var(--ink-1)' }],
        href: '/deploy/grid', detail: '/deploy/grid' }),
      card({ kind: 'regime', name: 'SOL Regime Switch', market: 'SOL', t2: 'Auto switch', t3: '1x', aprV: 7.4, period: '2023-26', poly: POLY.REGIME,
        stats: [{ label: 'Max drawdown', value: '6.9%', color: 'var(--ink-1)' }, { label: 'Time in grid', value: '31%', color: 'var(--ink-1)' }, { label: 'Switch rule', value: 'ADX 4h', color: 'var(--ink-1)' }],
        href: '/hire/fund', detail: '/strategies/regime-switch' }),
      dca('SOL Futures DCA', 'SOL', 'Long', 'var(--profit)', '+3%', '-12%', 15.6, 23),
      dca('BTC Futures DCA, dips', 'BTC', 'Long', 'var(--profit)', '+2.5%', '-10%', 13.1, 37),
      dca('ETH Futures DCA, short', 'ETH', 'Short', 'var(--loss)', '-3%', '+12%', 7.9, 53)
    ];
    const f = this.state.filter;
    const cards = all.filter((c) => f === 'all' || c.kind === f);
    const defs = [['all', 'All'], ['carry', 'Arbitrage'], ['grid', 'Grid'], ['regime', 'Regime'], ['dca', 'Futures DCA']];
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
{item.isDca ? (<>
<img src="/assets/design/icon-dca.png" alt="" style={{ width: "22px", height: "22px", display: "block" }} />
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
{"Backtest APR"}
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
</div>
{" "}
<div style={{ position: "relative", height: "60px" }}>
{" "}
{item.hasChart ? (<>
{" "}
<svg viewBox="0 0 640 150" preserveAspectRatio="none" aria-hidden="true" style={{ display: "block", width: "100%", height: "60px" }}>
<polygon points={item.area} fill={item.areaFill} />
<polyline points={item.poly} fill="none" stroke={item.line} strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
</svg>
{" "}
</>) : null}
{" "}
{item.noChart ? (<>
{" "}
<div style={{ position: "absolute", inset: "0", display: "flex", alignItems: "center", justifyContent: "center", border: "1px dashed var(--line-2)", borderRadius: "6px", font: "500 10px/1 var(--font-sans)", letterSpacing: "0.06em", color: "var(--ink-4)" }}>
{"NO DATA"}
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
