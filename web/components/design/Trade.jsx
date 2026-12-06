"use client";
// Generated from the Claude Design export "Trade.dc.html" (2026-12-05) by dc2jsx.
// Hand-edited after generation: chart, header stats, order book and mark price read live
// Phoenix data (and CoinGecko spot) through /api/market. Account, orders and copilot are still placeholders.
/* eslint-disable */
import React from "react";
import { DCLogic, css } from "./runtime";
import WalletButton from "../wallet/WalletButton";
import TickerScreen from "./Ticker";
import PerpChart from "../market/PerpChart";
import MarketPicker from "../market/MarketPicker";
import { subscribeTicker, subscribeTradeMarkets, subscribeOrderBook, fmtPrice, fmtUsdCompact, fmtPct, untilNextHour } from "../../lib/market/live";

export default class TradeScreen extends DCLogic {
  constructor(props) {
    super(props);
    this.mk = props.market || 'SOL';
    this.state = { tf: '1h', tab: 'copilot', mode: 'fast', analysis: this.mk === 'SOL' ? 'done' : 'idle', orderType: 'market', side: 'long', lev: 1, size: '100', price: '70.80', tp: '', sl: '', btab: 'positions' };
  }
  componentDidMount() {
    this.unTickers = subscribeTicker(this.mk, (ticker) => this.setState({ ticker }));
    this.unMarkets = subscribeTradeMarkets((markets) => this.setState({ markets }));
    this.unBook = subscribeOrderBook(this.mk, (book) => this.setState({ book }));
    this.clock = setInterval(() => this.setState({ now: Date.now() }), 1000);
  }
  componentWillUnmount() { clearTimeout(this.t); clearInterval(this.clock); if (this.unTickers) this.unTickers(); if (this.unMarkets) this.unMarkets(); if (this.unBook) this.unBook(); }
  candles() {
    if (this._c) return this._c;
    let s = 7;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const N = 96;
    let p = 79.3;
    const raw = [];
    for (let i = 0; i < N; i++) {
      const drift = i > 30 && i < 45 ? -0.012 : (i > 70 ? 0.0015 : -0.0012);
      const o = p;
      const c = o * (1 + drift + (rnd() - 0.5) * 0.016);
      const h = Math.max(o, c) * (1 + rnd() * 0.006);
      const l = Math.min(o, c) * (1 - rnd() * 0.006);
      raw.push({ o, h, l, c, v: 0.3 + rnd() + (i > 30 && i < 45 ? 1.2 : 0) });
      p = c;
    }
    const k = 71.06 / raw[N - 1].c;
    this._c = raw.map((r) => ({ o: r.o * k, h: r.h * k, l: r.l * k, c: r.c * k, v: r.v }));
    return this._c;
  }
  renderVals() {
    const st = this.state;
    const MK = this.mk;
    const markets = st.markets || [];
    const meta = markets.find((x) => x.symbol === MK);
    const MAXLEV = meta && meta.maxLeverage > 0 ? meta.maxLeverage : ({ SOL: 25, BTC: 40, ETH: 25, HYPE: 10 }[MK] || 10);
    const LOT = meta ? Math.max(0, meta.lotDecimals) : (MK === 'BTC' ? 4 : 2);
    const agentRunning = !!this.props.agentRunning;
    const cs = this.candles();
    let hi = -Infinity, lo = Infinity, vmax = 0;
    cs.forEach((c) => { hi = Math.max(hi, c.h); lo = Math.min(lo, c.l); vmax = Math.max(vmax, c.v); });
    const pad = (hi - lo) * 0.06; hi += pad; lo -= pad;
    const r = hi - lo;
    const pct = (v) => ((hi - v) / r * 100).toFixed(2) + '%';
    const candles = cs.map((c) => {
      const up = c.c >= c.o;
      const col = up ? 'var(--profit)' : 'var(--loss)';
      return {
        wick: 'position: absolute; left: 50%; width: 1px; margin-left: -0.5px; background: ' + col + '; top: ' + pct(c.h) + '; height: ' + ((c.h - c.l) / r * 100).toFixed(2) + '%',
        body: 'position: absolute; left: 12%; right: 12%; border-radius: 1px; background: ' + col + '; top: ' + pct(Math.max(c.o, c.c)) + '; height: max(1px, ' + (Math.abs(c.o - c.c) / r * 100).toFixed(2) + '%)',
        vol: 'flex: 1; min-width: 0; border-radius: 1px 1px 0 0; background: ' + (up ? 'rgb(47 212 140 / 0.35)' : 'rgb(229 72 77 / 0.35)') + '; height: ' + Math.round(c.v / vmax * 100) + '%'
      };
    });
    const grid = [];
    for (let i = 0; i <= 5; i++) {
      const v = hi - r * i / 5;
      const top = 8 + 360 * i / 5;
      grid.push({ line: 'position: absolute; left: 10px; right: 66px; height: 1px; background: rgb(255 255 255 / 0.05); top: ' + top + 'px', label: 'position: absolute; right: 10px; font: 400 10px/1 var(--font-mono); color: var(--ink-3); top: ' + (top - 5) + 'px', text: v.toFixed(2) });
    }
    const last = cs[cs.length - 1];
    const lastTop = 8 + (hi - last.c) / r * 360;
    const up = last.c >= last.o;
    const tfs = ['1m', '5m', '15m', '1h', '4h', '1D'].map((t) => ({ label: t, pick: () => this.setState({ tf: t }), style: 'height: 26px; padding: 0 8px; border: none; border-radius: 4px; cursor: pointer; font: 500 12px/1 var(--font-mono); background: ' + (st.tf === t ? 'var(--raised-3)' : 'transparent') + '; color: ' + (st.tf === t ? 'var(--ink-1)' : 'var(--ink-3)') }));
    let s2 = 3;
    const rnd2 = () => { s2 = (s2 * 16807) % 2147483647; return s2 / 2147483647; };
    const mk = (n, start, step) => { const rows = []; let tot = 0; for (let i = 0; i < n; i++) { const sz = 2 + rnd2() * 40; tot += sz; rows.push({ price: (start + step * i).toFixed(2), size: sz.toFixed(1), tot }); } return rows; };
    const cum = (rows) => { let tot = 0; return rows.map((r) => { tot += r.size; return { price: fmtPrice(r.price), size: r.size.toFixed(SZ), tot }; }); };
    const SZ = Math.min(4, LOT);
    const bk = st.book;
    const askRaw = bk && bk.asks.length ? cum(bk.asks.slice(0, 20)).reverse() : mk(11, 71.07, 0.01).reverse().map((r) => ({ ...r, price: '-', size: '-' }));
    const bidRaw = bk && bk.bids.length ? cum(bk.bids.slice(0, 20)) : mk(11, 71.05, -0.01).map((r) => ({ ...r, price: '-', size: '-' }));
    const bestAsk = bk && bk.asks[0] ? bk.asks[0].price : NaN, bestBid = bk && bk.bids[0] ? bk.bids[0].price : NaN;
    const spread = bestAsk - bestBid, midP = (bestAsk + bestBid) / 2;
    const maxTot = Math.max(askRaw[0].tot, bidRaw[bidRaw.length - 1].tot);
    const book = (rows, col) => rows.map((x) => ({ price: x.price, size: x.size, total: x.tot.toFixed(SZ), bar: 'position: absolute; top: 1px; bottom: 1px; right: 0; background: ' + col + '; width: ' + Math.round(x.tot / maxTot * 100) + '%' }));
    const lev = st.lev;
    const sizeN = parseFloat(st.size) || 0;
    const tk = st.ticker;
    const mark = tk ? tk.markPrice : NaN;
    const px = st.orderType === 'limit' ? (parseFloat(st.price) || mark) : mark;
    const notional = sizeN * lev;
    const liq = st.side === 'long' ? px * (1 - 0.5 / lev) : px * (1 + 0.5 / lev);
    const feeBps = st.orderType === 'limit' ? 0.5 : 3.5;
    const sideName = st.side === 'long' ? 'Long' : 'Short';
    const seg = (on) => 'fl-seg__opt' + (on ? ' fl-seg__opt--active' : '');
    const btabs = [['positions', 'Positions'], ['orders', 'Open Orders'], ['trades', 'Account Trade History'], ['funding', 'Funding History'], ['history', 'Order History'], ['strategy', 'Strategy History']].map(([id, label]) => ({ label, cls: 'sol-tab' + (st.btab === id ? ' sol-tab--on' : ''), pick: () => this.setState({ btab: id }) }));
    const empty = { positions: 'No open positions in your Phoenix account.', orders: 'No open orders.', trades: 'No trades yet.', funding: 'No funding payments yet.', history: 'No orders yet.', strategy: 'No agent has run in this account yet.' };
    return {
      agentRunning, agentResting: !agentRunning,
      stats: [
        { label: 'Mark price', value: tk ? fmtPrice(tk.markPrice) : '-', color: 'var(--ink-1)' },
        { label: 'Index price', value: tk ? fmtPrice(tk.indexPrice) : '-', color: 'var(--ink-1)' },
        { label: '24h change', value: tk ? fmtPct(tk.change24hPct) : '-', color: tk && tk.change24hPct < 0 ? 'var(--loss)' : 'var(--profit)' },
        { label: '24h volume', value: tk ? fmtUsdCompact(tk.volume24hUsd) : '-', color: 'var(--ink-1)' },
        { label: 'Open interest', value: tk ? fmtUsdCompact(tk.openInterestUsd) : '-', color: 'var(--ink-1)' },
        { label: 'Market cap', value: meta && meta.marketCapUsd ? fmtUsdCompact(meta.marketCapUsd) : '-', color: 'var(--ink-1)' },
        { label: '1h funding / next in', value: (tk ? fmtPct(tk.fundingHourlyPct, 4) : '-') + ' / ' + untilNextHour(st.now || Date.now()), color: tk && tk.fundingHourlyPct < 0 ? 'var(--loss)' : 'var(--profit)' }
      ],
      tfs, tfLabel: st.tf, candles, grid,
      chartTf: st.tf === '1D' ? '1d' : st.tf,
      bookMid: Number.isFinite(midP) ? fmtPrice(tk ? tk.markPrice : midP) : '-',
      bookSpread: Number.isFinite(spread) ? 'SPREAD ' + spread.toFixed(2) + ' · ' + (spread / midP * 100).toFixed(3) + '%' : 'SPREAD -',
      ohlc: { o: last.o.toFixed(2), h: last.h.toFixed(2), l: last.l.toFixed(2), c: last.c.toFixed(2) },
      lastColor: up ? 'var(--profit)' : 'var(--loss)',
      lastLine: 'position: absolute; left: 10px; right: 66px; height: 0; border-top: 1px dashed ' + (up ? 'var(--profit)' : 'var(--loss)') + '; top: ' + lastTop.toFixed(1) + 'px',
      lastTag: 'position: absolute; right: 4px; padding: 3px 5px; border-radius: 3px; font: 500 10px/1 var(--font-mono); color: var(--ink-inverse); background: ' + (up ? 'var(--profit)' : 'var(--loss)') + '; top: ' + (lastTop - 8).toFixed(1) + 'px',
      asks: book(askRaw, 'rgb(229 72 77 / 0.10)'), bids: book(bidRaw, 'rgb(47 212 140 / 0.10)'),
      equity: agentRunning ? '100.11' : '120.00', available: agentRunning ? '0.00' : '120.00',
      onCopilot: st.tab === 'copilot', onManual: st.tab === 'manual',
      tabCopilotCls: 'sol-tab' + (st.tab === 'copilot' ? ' sol-tab--on' : ''), tabManualCls: 'sol-tab' + (st.tab === 'manual' ? ' sol-tab--on' : ''),
      toCopilot: () => this.setState({ tab: 'copilot' }), toManual: () => this.setState({ tab: 'manual' }),
      isFast: st.mode === 'fast', isChat: st.mode === 'chat',
      fastOn: st.mode === 'fast' ? 'true' : 'false', chatOn: st.mode === 'chat' ? 'true' : 'false',
      fastCls: seg(st.mode === 'fast'), chatCls: seg(st.mode === 'chat'),
      toFast: () => this.setState({ mode: 'fast' }), toChat: () => this.setState({ mode: 'chat' }),
      aIdle: st.analysis === 'idle', aBusy: st.analysis === 'busy', aDone: st.analysis === 'done',
      analyzeLabel: st.analysis === 'busy' ? 'Reading ' + MK : 'Analyze ' + MK,
      mk: MK, mkPerp: MK + '-PERP', markets, maxLevLabel: 'Phoenix · up to ' + MAXLEV + 'x', sizeHead: 'SIZE ' + MK,
      mkOpts: ['SOL', 'BTC', 'ETH', 'HYPE'].map((k) => ({ id: k })),
      pickMarket: (e) => { window.location.assign('/trade/' + e.target.value.toLowerCase()); },
      analyze: () => { this.setState({ analysis: 'busy' }); this.t = setTimeout(() => this.setState({ analysis: MK === 'SOL' ? 'done' : 'idle' }), 1800); },
      dismiss: () => this.setState({ analysis: 'idle' }),
      useSetup: () => this.setState({ tab: 'manual', orderType: 'limit', side: 'long', price: '70.80', tp: '73.40', sl: '69.60' }),
      isLimit: st.orderType === 'limit',
      mktOn: st.orderType === 'market' ? 'true' : 'false', lmtOn: st.orderType === 'limit' ? 'true' : 'false',
      mktCls: seg(st.orderType === 'market'), lmtCls: seg(st.orderType === 'limit'),
      toMarket: () => this.setState({ orderType: 'market' }), toLimit: () => this.setState({ orderType: 'limit' }),
      longCls: 'sol-side' + (st.side === 'long' ? ' sol-side--long' : ''), shortCls: 'sol-side' + (st.side === 'short' ? ' sol-side--short' : ''),
      toLong: () => this.setState({ side: 'long' }), toShort: () => this.setState({ side: 'short' }),
      price: st.price, size: st.size, tp: st.tp, sl: st.sl,
      setPrice: (e) => this.setState({ price: e.target.value }), setSize: (e) => this.setState({ size: e.target.value }),
      setTp: (e) => this.setState({ tp: e.target.value }), setSl: (e) => this.setState({ sl: e.target.value }),
      levs: [1, 2, 5, 10].filter((n) => n <= MAXLEV).map((n) => ({ label: n + 'x', on: n === lev ? 'true' : 'false', cls: seg(n === lev), pick: () => this.setState({ lev: n }) })),
      summary: [
        { label: 'Position size', value: (px > 0 ? (notional / px) : 0).toFixed(Math.min(6, LOT + 1)) + ' ' + MK },
        { label: 'Notional', value: notional.toFixed(2) + ' USDC' },
        { label: 'Est. liquidation', value: liq.toFixed(2) },
        { label: 'Phoenix fee', value: (notional * feeBps / 10000).toFixed(4) + ' USDC (' + feeBps + ' bps)' }
      ],
      placeCls: 'fl-btn fl-btn--lg fl-btn--block ' + (st.side === 'long' ? 'fl-btn--primary' : 'fl-btn--danger'),
      placeLabel: agentRunning ? 'Stop your agent to trade by hand' : sideName + ' ' + MK + (st.orderType === 'limit' ? ' at ' + st.price : ''),
      btabs, emptyText: empty[st.btab]
    };
  }

  render() {
    const v = (this.renderVals ? this.renderVals() : null) || {};
    return (
<>
<style dangerouslySetInnerHTML={{ __html: "\nbody{margin:0;background:#15191d}\na:not(.fl-btn){color:#86dc57}a:not(.fl-btn):hover{color:#9ce676}\n.fl-btn{transition:background-color 140ms,box-shadow 160ms,transform 160ms,filter 140ms,color 140ms}\na.fl-btn--primary,a.fl-btn--primary:hover,a.fl-btn--primary:visited{color:var(--action-primary-fg)}\n.fl-btn--primary:hover:not(:disabled){background:#9ce676;box-shadow:0 0 0 3px rgb(134 220 87 / 0.18),0 8px 22px -8px rgb(134 220 87 / 0.65);transform:translateY(-1px)}\n.fl-btn--lg.fl-btn--block:not(.fl-btn--primary):not(.fl-btn--secondary):hover:not(:disabled){filter:brightness(1.1);box-shadow:0 8px 22px -10px rgb(0 0 0 / 0.7);transform:translateY(-1px)}\n.fl-btn:active:not(:disabled){transform:none;box-shadow:none;filter:none}\n.fl-btn--secondary:hover:not(:disabled){border-color:var(--ink-3)}\n" }} />
{" "}
{" "}
<div className="sol-trade-root" style={{ display: "flex", flexDirection: "column", background: "var(--void)", color: "var(--ink-1)", fontFamily: "var(--font-sans)" }}>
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
<a href="/trade/sol" className="fl-navlink fl-navlink--active" style={{ display: "flex", alignItems: "center", height: "28px", padding: "0 10px", borderRadius: "6px", font: "500 13px/1 var(--font-sans)", color: "var(--brand)", textDecoration: "none" }}>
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
<div style={{ position: "relative", zIndex: "30", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px 28px", padding: "10px 20px", borderBottom: "1px solid var(--line-1)", whiteSpace: "nowrap" }}>
{" "}
<MarketPicker current={v.mk} markets={v.markets} />
{" "}
{(v.stats || []).map((s, __i0) => (<React.Fragment key={__i0}>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
{" "}
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{s.label}
</span>
{" "}
<span style={{ font: "500 13px/1 var(--font-mono)", color: s.color }}>
{s.value}
</span>
{" "}
</div>
{" "}
</React.Fragment>))}
{" "}
<span style={{ flex: "1" }} />
{" "}
{v.agentRunning ? (<>
{" "}
<a href="/agent" className="fl-status fl-status--live fl-status--pill" style={{ height: "30px", padding: "0 12px", textDecoration: "none" }}>
<span className="fl-status__dot" />
{"Agent running: SOL Neutral Carry"}
</a>
{" "}
</>) : null}
{" "}
{v.agentResting ? (<>
{" "}
<span style={{ display: "inline-flex", alignItems: "center", gap: "10px", fontSize: "13px", color: "var(--ink-2)" }}>
<span className="fl-status fl-status--paused">
<span className="fl-status__dot" />
</span>
{"No agent running"}
<a href="/" className="fl-btn fl-btn--secondary fl-btn--sm" style={{ textDecoration: "none" }}>
{"Hire one"}
</a>
</span>
{" "}
</>) : null}
{" "}
</div>
{" "}
<div className="sol-term sol-trade-term">
{" "}
<section className="sol-trade-chart" aria-label="Price chart" style={{ display: "flex", flexDirection: "column", minWidth: "0" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "4px", padding: "8px 14px", borderBottom: "1px solid var(--line-1)" }}>
{" "}
{(v.tfs || []).map((t, __i0) => (<React.Fragment key={__i0}>
{" "}
<button type="button" onClick={t.pick} style={css(t.style)}>
{t.label}
</button>
{" "}
</React.Fragment>))}
{" "}
<span style={{ flex: "1" }} />
{" "}
<span style={{ font: "400 11px/1 var(--font-mono)", color: "var(--ink-3)" }}>
{"MARK PRICE · PHOENIX"}
</span>
{" "}
</div>
{" "}
<PerpChart symbol={v.mk} timeframe={v.chartTf} fill />
</section>
{" "}
<section className="sol-term__book" aria-label="Order book" style={{ display: "flex", flexDirection: "column", minWidth: "0" }}>
{" "}
<div style={{ display: "flex", gap: "16px", padding: "0 14px", borderBottom: "1px solid var(--line-1)" }}>
<span className="sol-tab sol-tab--on">
{"Order book"}
</span>
<span className="sol-tab">
{"Trades"}
</span>
</div>
{" "}
<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", padding: "8px 14px", font: "400 10px/1 var(--font-mono)", color: "var(--ink-3)" }}>
<span>
{"PRICE"}
</span>
<span style={{ textAlign: "right" }}>
{v.sizeHead}
</span>
<span style={{ textAlign: "right" }}>
{"TOTAL"}
</span>
</div>
{" "}
<div className="sol-book-side sol-book-side--asks">
{(v.asks || []).map((r, __i0) => (<React.Fragment key={__i0}>
{" "}
<div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", padding: "4px 14px", font: "400 12px/1.2 var(--font-mono)" }}>
{" "}
<span style={css(r.bar)} />
{" "}
<span style={{ position: "relative", color: "var(--loss)" }}>
{r.price}
</span>
<span style={{ position: "relative", textAlign: "right" }}>
{r.size}
</span>
<span style={{ position: "relative", textAlign: "right", color: "var(--ink-2)" }}>
{r.total}
</span>
{" "}
</div>
{" "}
</React.Fragment>))}
</div>
{" "}
<div style={{ display: "flex", justifyContent: "space-between", padding: "8px 14px", margin: "4px 0", borderTop: "1px solid var(--line-1)", borderBottom: "1px solid var(--line-1)", font: "400 11px/1 var(--font-mono)", color: "var(--ink-3)" }}>
<span style={{ color: "var(--ink-1)", fontSize: "13px" }}>
{v.bookMid}
</span>
<span>
{v.bookSpread}
</span>
</div>
{" "}
<div className="sol-book-side sol-book-side--bids">
{(v.bids || []).map((r, __i0) => (<React.Fragment key={__i0}>
{" "}
<div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", padding: "4px 14px", font: "400 12px/1.2 var(--font-mono)" }}>
{" "}
<span style={css(r.bar)} />
{" "}
<span style={{ position: "relative", color: "var(--profit)" }}>
{r.price}
</span>
<span style={{ position: "relative", textAlign: "right" }}>
{r.size}
</span>
<span style={{ position: "relative", textAlign: "right", color: "var(--ink-2)" }}>
{r.total}
</span>
{" "}
</div>
{" "}
</React.Fragment>))}
</div>
{" "}
</section>
{" "}
<aside className="sol-term__side" aria-label="Copilot and order entry" style={{ display: "flex", flexDirection: "column", minWidth: "0" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", padding: "12px 16px", borderBottom: "1px solid var(--line-1)" }}>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
{" "}
<span style={{ font: "500 13px/1 var(--font-sans)" }}>
{"Your Phoenix account"}
</span>
{" "}
<span style={{ font: "400 11px/1 var(--font-mono)", color: "var(--ink-3)" }}>
{"EQUITY "}{v.equity}{" · AVAILABLE "}{v.available}
</span>
{" "}
</div>
{" "}
<button type="button" className="fl-btn fl-btn--secondary fl-btn--sm">
{"Deposit"}
</button>
{" "}
</div>
{" "}
<div style={{ display: "flex", gap: "20px", padding: "0 16px", borderBottom: "1px solid var(--line-1)" }}>
{" "}
<button type="button" className={v.tabCopilotCls} onClick={v.toCopilot}>
{"AI Copilot"}
</button>
{" "}
<button type="button" className={v.tabManualCls} onClick={v.toManual}>
{"Manual"}
</button>
{" "}
</div>
{" "}
{v.onCopilot ? (<>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "14px", padding: "16px", flex: "1" }}>
{" "}
<div className="fl-seg" role="radiogroup" aria-label="Copilot mode" style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
{" "}
<button type="button" role="radio" aria-checked={v.fastOn} className={v.fastCls} onClick={v.toFast} style={{ justifyContent: "center" }}>
{"Fast mode"}
</button>
{" "}
<button type="button" role="radio" aria-checked={v.chatOn} className={v.chatCls} onClick={v.toChat} style={{ justifyContent: "center" }}>
{"Chat mode"}
</button>
{" "}
</div>
{" "}
{v.isFast ? (<>
{" "}
{v.aIdle ? (<>
{" "}
<div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", padding: "36px 12px", textAlign: "center" }}>
{" "}
<span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "40px", height: "40px", border: "1px solid var(--brand-line)", borderRadius: "10px", background: "var(--brand-tint)", color: "var(--brand)" }}>
<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
<path d="M12 3c.4 3.2 1.4 5.6 3 7.2 1.6 1.6 4 2.6 7.2 3-3.2.4-5.6 1.4-7.2 3-1.6 1.6-2.6 4-3 7.2-.4-3.2-1.4-5.6-3-7.2-1.6-1.6-4-2.6-7.2-3 3.2-.4 5.6-1.4 7.2-3 1.6-1.6 2.6-4 3-7.2z" fill="currentColor" />
</svg>
</span>
{" "}
<span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
{"Copilot reads " + v.mk + " for you"}
</span>
{" "}
<span style={{ maxWidth: "32ch", fontSize: "13px", lineHeight: "1.5", color: "var(--ink-2)" }}>
{"Trend, funding and the order book in one view, with levels you can copy into an order. It never places one."}
</span>
{" "}
</div>
{" "}
</>) : null}
{" "}
{v.aBusy ? (<>
{" "}
<div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", padding: "36px 12px", textAlign: "center" }}>
{" "}
<span className="fl-status fl-status--warning">
<span className="fl-status__dot" />
{"Reading " + v.mk}
</span>
{" "}
<span style={{ fontSize: "13px", color: "var(--ink-2)" }}>
{"Checking candles, funding and depth."}
</span>
{" "}
</div>
{" "}
</>) : null}
{" "}
{v.aDone ? (<>
{" "}
<div style={{ display: "flex", flexDirection: "column", border: "1px solid var(--line-2)", borderRadius: "10px", background: "var(--surface-sunken)" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "12px 14px", borderBottom: "1px solid var(--line-1)" }}>
{" "}
<span className="sol-tag" style={{ color: "var(--profit)", background: "var(--live-tint)" }}>
{"LONG"}
</span>
{" "}
<span style={{ font: "600 13px/1 var(--font-mono)" }}>
{"SOL"}
</span>
{" "}
<span style={{ marginLeft: "auto", fontSize: "12px", color: "var(--ink-3)" }}>
{"Low confidence"}
</span>
{" "}
</div>
{" "}
<div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "8px", padding: "12px 14px" }}>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"Entry"}
</span>
<span style={{ font: "600 15px/1 var(--font-mono)" }}>
{"70.80"}
</span>
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"Take profit"}
</span>
<span style={{ font: "600 15px/1 var(--font-mono)", color: "var(--profit)" }}>
{"73.40"}
</span>
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"Stop loss"}
</span>
<span style={{ font: "600 15px/1 var(--font-mono)", color: "var(--loss)" }}>
{"69.60"}
</span>
</div>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexWrap: "wrap", gap: "12px", padding: "0 14px 12px", font: "400 11px/1.3 var(--font-mono)", color: "var(--ink-3)" }}>
<span>
{"R:R 2.2"}
</span>
<span>
{"INTRADAY"}
</span>
<span>
{"LEVELS: CODE, ATR(14, 1H)"}
</span>
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "6px", padding: "12px 14px", borderTop: "1px solid var(--line-1)" }}>
{" "}
<span className="fl-eyebrow">
{"Thesis"}
</span>
{" "}
<span style={{ fontSize: "13px", lineHeight: "1.5" }}>
{"Price is holding the 70.5 area after a 10% drop and funding is close to flat. A bounce toward 73 is possible; a close below 69.6 cancels the idea."}
</span>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "6px", padding: "12px 14px", borderTop: "1px solid var(--line-1)" }}>
{" "}
<span className="fl-eyebrow">
{"Risks"}
</span>
{" "}
<ul style={{ margin: "0", paddingLeft: "18px", display: "flex", flexDirection: "column", gap: "4px", fontSize: "13px", lineHeight: "1.45", color: "var(--ink-2)" }}>
<li>
{"The 4h trend is still down."}
</li>
<li>
{"Asks are heavier than bids near 71.2."}
</li>
<li>
{"A fast drop can skip past the stop price."}
</li>
</ul>
{" "}
</div>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "12px 14px", borderTop: "1px solid var(--line-1)" }}>
{" "}
<button type="button" className="fl-btn fl-btn--primary fl-btn--sm" onClick={v.useSetup}>
{"Use in Manual"}
</button>
{" "}
<button type="button" className="fl-btn fl-btn--ghost fl-btn--sm" onClick={v.dismiss}>
{"Dismiss"}
</button>
{" "}
<span style={{ marginLeft: "auto", fontSize: "11px", color: "var(--ink-3)" }}>
{"Not financial advice"}
</span>
{" "}
</div>
{" "}
</div>
{" "}
</>) : null}
{" "}
<div style={{ flex: "1" }} />
{" "}
<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" }}>
{" "}
<div className="fl-field">
<label className="fl-field__label" htmlFor="cm" style={{ fontSize: "11px" }}>
{"Margin"}
</label>
<div className="fl-input-wrap">
<input id="cm" className="fl-input fl-input--mono" defaultValue="100" style={{ height: "34px", padding: "0 10px" }} />
</div>
</div>
{" "}
<div className="fl-field">
<label className="fl-field__label" htmlFor="cs" style={{ fontSize: "11px" }}>
{"Style"}
</label>
<div className="fl-select-wrap">
<select id="cs" className="fl-select" style={{ height: "34px", paddingLeft: "10px" }}>
<option>
{"Day"}
</option>
<option>
{"Scalp"}
</option>
<option>
{"Swing"}
</option>
</select>
<svg className="fl-select__chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M7 10l5 5 5-5" />
</svg>
</div>
</div>
{" "}
<div className="fl-field">
<label className="fl-field__label" htmlFor="cr" style={{ fontSize: "11px" }}>
{"Risk"}
</label>
<div className="fl-select-wrap">
<select id="cr" className="fl-select" style={{ height: "34px", paddingLeft: "10px" }}>
<option>
{"Careful"}
</option>
<option>
{"Balanced"}
</option>
<option>
{"Bold"}
</option>
</select>
<svg className="fl-select__chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M7 10l5 5 5-5" />
</svg>
</div>
</div>
{" "}
</div>
{" "}
<button type="button" className="fl-btn fl-btn--secondary fl-btn--lg fl-btn--block" onClick={v.analyze}>
{v.analyzeLabel}
</button>
{" "}
<span style={{ textAlign: "center", fontSize: "11px", color: "var(--ink-3)" }}>
{"Generates an analysis only. No order will be placed."}
</span>
{" "}
</>) : null}
{" "}
{v.isChat ? (<>
{" "}
<div style={{ flex: "1", minHeight: "360px", border: "1px dashed var(--line-2)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center" }}>
{" "}
<a href="/copilot" style={{ font: "400 11px/1 var(--font-mono)", color: "var(--ink-3)" }}>
{"OPENS THE CHAT TAB"}
</a>
{" "}
</div>
{" "}
</>) : null}
{" "}
</div>
{" "}
</>) : null}
{" "}
{v.onManual ? (<>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "14px", padding: "16px", flex: "1" }}>
{" "}
{v.agentRunning ? (<>
{" "}
<div style={{ display: "flex", alignItems: "flex-start", gap: "10px", padding: "12px", borderRadius: "6px", background: "var(--warn-tint)" }}>
{" "}
<span style={{ color: "var(--warn)", marginTop: "1px" }}>
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M12 4.2 21 19.3H3z" />
<path d="M12 9.6v4.2" />
<circle cx="12" cy="16.7" r="1.1" fill="currentColor" stroke="none" />
</svg>
</span>
{" "}
<span style={{ fontSize: "13px", lineHeight: "1.45" }}>
{"Your agent trades in this account. Stop it before you trade by hand, or it pauses and leaves your positions alone. "}
<a href="/agent">
{"Go to Account"}
</a>
</span>
{" "}
</div>
{" "}
</>) : null}
{" "}
<div className="fl-seg" role="radiogroup" aria-label="Order type" style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
{" "}
<button type="button" role="radio" aria-checked={v.mktOn} className={v.mktCls} onClick={v.toMarket} style={{ justifyContent: "center" }}>
{"Market"}
</button>
{" "}
<button type="button" role="radio" aria-checked={v.lmtOn} className={v.lmtCls} onClick={v.toLimit} style={{ justifyContent: "center" }}>
{"Limit"}
</button>
{" "}
</div>
{" "}
<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
{" "}
<button type="button" className={v.longCls} onClick={v.toLong}>
{"Long"}
</button>
{" "}
<button type="button" className={v.shortCls} onClick={v.toShort}>
{"Short"}
</button>
{" "}
</div>
{" "}
{v.isLimit ? (<>
{" "}
<div className="fl-field">
<label className="fl-field__label" htmlFor="lp">
{"Limit price"}
</label>
<div className="fl-input-wrap">
<input id="lp" className="fl-input fl-input--mono fl-input--with-suffix" value={v.price} onChange={v.setPrice} />
<span className="fl-input__affix fl-input__affix--suffix">
{"USDC"}
</span>
</div>
</div>
{" "}
</>) : null}
{" "}
<div className="fl-field">
<label className="fl-field__label" htmlFor="sz">
{"Margin"}
</label>
<div className="fl-input-wrap">
<input id="sz" className="fl-input fl-input--mono fl-input--with-suffix" value={v.size} onChange={v.setSize} />
<span className="fl-input__affix fl-input__affix--suffix">
{"USDC"}
</span>
</div>
</div>
{" "}
<div className="fl-field">
{" "}
<span className="fl-field__label">
{"Leverage"}
</span>
{" "}
<div className="fl-seg" role="radiogroup" aria-label="Leverage" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)" }}>
{" "}
{(v.levs || []).map((l, __i0) => (<React.Fragment key={__i0}>
{" "}
<button type="button" role="radio" aria-checked={l.on} className={l.cls} onClick={l.pick} style={{ justifyContent: "center", fontFamily: "var(--font-mono)" }}>
{l.label}
</button>
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
</div>
{" "}
<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
{" "}
<div className="fl-field">
<label className="fl-field__label" htmlFor="tp">
{"Take profit"}
</label>
<input id="tp" className="fl-input fl-input--mono" value={v.tp} placeholder="Optional" onChange={v.setTp} style={{ height: "34px" }} />
</div>
{" "}
<div className="fl-field">
<label className="fl-field__label" htmlFor="sl">
{"Stop loss"}
</label>
<input id="sl" className="fl-input fl-input--mono" value={v.sl} placeholder="Optional" onChange={v.setSl} style={{ height: "34px" }} />
</div>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", border: "1px solid var(--line-1)", borderRadius: "6px" }}>
{" "}
{(v.summary || []).map((r, __i0) => (<React.Fragment key={__i0}>
{" "}
<div style={{ display: "flex", justifyContent: "space-between", gap: "8px", padding: "8px 12px", borderTop: "1px solid var(--line-1)", fontSize: "12px" }}>
<span style={{ color: "var(--ink-3)" }}>
{r.label}
</span>
<span className="fl-num">
{r.value}
</span>
</div>
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
<div style={{ flex: "1" }} />
{" "}
<button type="button" className={v.placeCls} disabled={!!(v.agentRunning) && v.agentRunning !== 'false'}>
{v.placeLabel}
</button>
{" "}
<span style={{ textAlign: "center", fontSize: "11px", color: "var(--ink-3)" }}>
{"Your wallet signs each order. Stops sit on-chain on Phoenix."}
</span>
{" "}
</div>
{" "}
</>) : null}
{" "}
</aside>
{" "}
</div>
{" "}
<section className="sol-trade-activity" aria-label="Account activity" style={{ borderTop: "1px solid var(--line-1)" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "22px", padding: "0 20px", borderBottom: "1px solid var(--line-1)", overflowX: "auto" }}>
{" "}
{(v.btabs || []).map((b, __i0) => (<React.Fragment key={__i0}>
{" "}
<button type="button" className={b.cls} onClick={b.pick}>
{b.label}
</button>
{" "}
</React.Fragment>))}
{" "}
<span style={{ flex: "1" }} />
<button type="button" className="sol-walletchip" aria-label="Phoenix account: main account" title="Your Phoenix account (main account). Placeholder until a wallet is connected." style={{ display: "flex", alignItems: "center", gap: "8px", height: "30px", padding: "0 8px 0 10px", border: "none", borderRadius: "8px", background: "transparent", color: "var(--ink-1)", font: "600 13px/1 var(--font-sans)", cursor: "pointer", whiteSpace: "nowrap" }}>
<span style={{ width: "6px", height: "6px", borderRadius: "999px", background: "var(--ink-3)" }} />
<img src="/assets/design/phoenix.png" alt="" style={{ width: "14px", height: "14px", display: "block" }} />
{"Main account"}
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ color: "var(--ink-3)" }}><path d="M7 10l5 5 5-5" /></svg>
</button>
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "10px", flex: "1", minHeight: "0", fontSize: "13px", color: "var(--ink-3)" }}>
{" "}
<span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "38px", height: "38px", border: "1px solid var(--line-2)", borderRadius: "8px", background: "var(--raised)" }}>
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<rect x="3.5" y="5" width="17" height="14" rx="2" />
<path d="m3.5 15 4.5-4.5 4 4 3-3 5.5 5.5" />
<circle cx="15.5" cy="9" r="1.3" />
</svg>
</span>
{" "}{v.emptyText}{" "}
</div>
{" "}
</section>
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
