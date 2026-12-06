"use client";
// Generated from the Claude Design export "CarryDetail.dc.html" (2026-12-05) by dc2jsx.
// Hand-edited after generation: both chart legs, funding history, prices, spread and funding APRs
// read live Phoenix and CoinGecko data through /api/market. Arbitrage on the Grid standard (docs/agents-ui):
// the plane validates the setting, the owner signs the start and each swap, and the agents table is the plane's.
/* eslint-disable */
import { TokenMark } from "../market/MarketPicker";
import { feePercent } from "../../lib/manual/rates";
import React from "react";
import { RelatedStrategyCards } from "../RelatedStrategyCards";
import { DCLogic, css } from "./runtime";
import { readSetup } from "../../lib/backtests";
import { replayFor } from "../../lib/marketplaceReplay";
import WalletButton from "../wallet/WalletButton";
import { availableUsdcLabel } from "../../lib/wallet/useAvailableUsdc";
import { freshTicker, currentFunding, subscribeTradeMarkets } from "../../lib/market/live";
import AgentModeTabs, { linkedMarket } from "../market/AgentModeTabs";
import AgentMarketMenu from "../market/AgentMarketMenu";
import PerpChart from "../market/PerpChart";
import LegChart from "../market/LegChart";
import FundingChart from "../market/FundingChart";
import { subscribeTickers, subscribeFunding, fmtPrice, fmtPct, untilNextHour } from "../../lib/market/live";
import TickerScreen from "./Ticker";
import CarryTicket from "./CarryTicket";
import { GridAgentsPanel } from "../../lib/agent/GridAgent";
import { CarryPositions } from "../../lib/agent/CarryPositions";
import { microFromInput, pctText } from "../../lib/agent/draft";

/** The plane's minimum (src/strategies/neutral-carry/config.ts, ruled 2026-12-03); the plane stays the authority. */
export const CARRY_MIN_USDC = 10;
/** The safety levels offered per market (ruling 8; HYPE proposed): id, label, buffer share. */
export function carryLevels(market) {
  return market === 'HYPE' ? [['conservative', 'Conservative', 0.35], ['standard', 'Standard', 0.25]] : [['conservative', 'Conservative', 0.30], ['standard', 'Standard', 0.20], ['efficient', 'Efficient', 0.12]];
}
/** The plane's preset id for a level on a market. */
export function carryPreset(level, market) {
  return market === 'HYPE' ? level + '-hype' : level;
}

export default class CarryDetailScreen extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { market: 'SOL', level: 'standard', amount: String(CARRY_MIN_USDC), chart: 'chart', tf: '1D', kind: 'carry', pos: 'running', guide: false, rightW: 400, topH: 520, drag: null, now: Date.now(), hideOther: false, phoenixMicro: null, minMicro: null, carryMaxUsdc: null, covers: {}, agentsRunning: 0 };
    this.TOTAL = 880;
    this.onAgentsRunning = (n) => { if (this.state.agentsRunning !== n) this.setState({ agentsRunning: n }); };
    // The deploy panel reports the USDC already in the Phoenix account and the plane's minimum for this setting.
    this.onDeployStatus = (s) => {
      const minMicro = s.minimumMicro ?? this.state.minMicro;
      if (this.state.phoenixMicro !== s.phoenixMicro || this.state.minMicro !== minMicro) this.setState({ phoenixMicro: s.phoenixMicro, minMicro });
    };
  }
  openSetup(setup) {
    // A Marketplace card opens the form at its market and level, filled at the minimum amount.
    if (setup.strategy === 'neutral-carry' && replayFor(setup)) this.setState({
      market: setup.market, level: setup.preset.replace(/-hype$/, ''), chart: 'chart', amount: String(CARRY_MIN_USDC),
    });
  }
  componentDidMount() {
    const market = linkedMarket();
    if (market && market !== this.state.market) this.renderVals().setMarket({ target: { value: market } });
    const setup = readSetup(new URLSearchParams(window.location.search));
    if (setup) this.openSetup(setup);
    // The plane's Neutral Carry limits and each level's cover: maxAmountMicro is the server's agent ceiling (the
    // launcher's -MaxUsdc) when one is set. Retried until the plane answers (the launcher opens pages early).
    const loadLimits = (tries) => fetch('/api/agent/plane/strategies', { cache: 'no-store' }).then((r) => r.ok ? r.json() : Promise.reject(r.status)).then((body) => {
      const c = Array.isArray(body?.data) ? body.data.find((x) => x?.id === 'neutral-carry') : null;
      const max = Number(c?.maxAmountMicro) / 1e6;
      if (!(Number.isFinite(max) && max > 0)) throw Error('no carry limits');
      const covers = {};
      for (const p of Array.isArray(c.presets) ? c.presets : []) if (typeof p?.id === 'string' && typeof p.bufferCoversRise === 'string') covers[p.id] = '+' + pctText(p.bufferCoversRise);
      this.setState((prev) => ({ carryMaxUsdc: max, covers, amount: Number(prev.amount) > max ? String(max) : prev.amount }));
    }).catch(() => {
      if (tries > 0 && !this.gone) this.limitsRetry = setTimeout(() => loadLimits(tries - 1), 3000);
    });
    loadLimits(40);
    this.onMove = (e) => {
      const d = this.dragInfo;
      if (!d) return;
      if (d.kind === 'v') this.setState({ rightW: Math.max(320, Math.min(620, Math.round(d.w - (e.clientX - d.x)))) });
      else this.setState({ topH: Math.max(260, Math.min(this.TOTAL - 220, Math.round(d.h + (e.clientY - d.y)))) });
    };
    this.onUp = () => { if (this.dragInfo) { this.dragInfo = null; this.setState({ drag: null }); } };
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
    this.tick = setInterval(() => this.setState({ now: Date.now() }), 1000);
    this.subs = [subscribeTradeMarkets(markets => this.setState({ markets })), subscribeTickers((tickers) => this.setState({ tickers }))].concat(['SOL', 'BTC', 'ETH', 'HYPE'].map((k) => subscribeFunding(k, (f) => this.setState((p) => ({ fund: Object.assign({}, p.fund, { [k]: f }) })))));
  }
  componentWillUnmount() {
    this.gone = true;
    clearTimeout(this.limitsRetry);
    clearInterval(this.tick);
    (this.subs || []).forEach((u) => u());
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
  }
  renderVals() {
    const st = this.state;
    const AVAIL = this.props.availableUsdc ?? null;
    const availableText = availableUsdcLabel(AVAIL);
    const phoenixUsdc = st.phoenixMicro == null ? null : Number(st.phoenixMicro) / 1e6;
    const FUNDS = AVAIL === null && phoenixUsdc === null ? null : (AVAIL ?? 0) + (phoenixUsdc ?? 0);
    const COIN = { BTC: '/assets/design/coin-btc.svg', ETH: '/assets/design/coin-eth.svg', SOL: '/assets/design/coin-sol.svg', HYPE: '/assets/design/coin-hype.svg' };
    const id = st.market;
    const apr = (x) => (x === null || x === undefined ? '--' : fmtPct(x, 1));
    const live = (k) => {
      const tk = freshTicker(st.tickers, k);
      const fu = currentFunding(st.fund?.[k]);
      const price = tk?.markPrice ?? NaN;
      const observation = st.spotLast?.[k + ':' + st.tf];
      const spot = tk && observation && Date.now() - observation.receivedAt < 180000 ? observation.value : NaN;
      const spr = Number.isFinite(price) && Number.isFinite(spot) && spot > 0 ? (price - spot) / spot * 100 : NaN;
      return { coll: { SOL: 'SOL', BTC: 'cbBTC', ETH: 'wETH', HYPE: 'wHYPE' }[k],
        price, spot, spread: Number.isFinite(spr) ? fmtPct(spr) : '--',
        f3: fu ? apr(fu.apr3d) : '--', f7: fu ? apr(fu.apr7d) : '--', f30: fu ? apr(fu.apr30d) : '--',
        next: tk ? fmtPct(tk.fundingHourlyPct, 4) : '--', change: tk ? fmtPct(tk.change24hPct) : '--'
      };
    };
    const d = live(id);
    const fee = st.markets?.find(m => m.symbol === id)?.takerFeeBps;
    const fmtP = (v) => Number.isFinite(v) ? fmtPrice(v) : '--';
    const tone = (s) => s === '-' ? 'var(--ink-3)' : (s.charAt(0) === '-' ? 'var(--loss)' : 'var(--profit)');
    const m = { id, coll: d.coll, coin: COIN[id], price: fmtP(d.price), spot: fmtP(d.spot), change: d.change, spread: d.spread, next: d.next, nextColor: tone(d.next), apr: d.apr };
    const stats = [
      { label: 'Spread rate', value: d.spread, color: 'var(--ink-1)' },
      { label: '3d funding APR', value: d.f3, color: tone(d.f3) },
      { label: '7d funding APR', value: d.f7, color: tone(d.f7) },
      { label: '30d funding APR', value: d.f30, color: tone(d.f30) },
      { label: 'Current hourly funding', value: d.next, color: tone(d.next) },
      { label: 'Countdown', value: untilNextHour(st.now || Date.now()), color: 'var(--ink-1)' }
    ];

    const totalH = this.TOTAL;
    const topH = Math.min(st.topH, totalH - 220);
    const dragging = !!st.drag;
    const rootStyle = 'min-height: 100vh; display: flex; flex-direction: column; background: var(--void); color: var(--ink-1); font-family: var(--font-sans);' + (dragging ? ' user-select: none; cursor: ' + (st.drag === 'v' ? 'col-resize' : 'row-resize') + ';' : '');
    const termStyle = 'display: grid; grid-template-columns: minmax(0, 1fr) 6px ' + st.rightW + 'px; min-width: 0; border-bottom: 1px solid var(--line-1)';
    const chartStyle = 'display: flex; flex-direction: column; height: ' + topH + 'px; min-height: 0';
    const posStyle = 'display: flex; flex-direction: column; height: ' + (totalH - 6 - topH) + 'px; min-height: 0';
    const sideStyle = 'height: ' + totalH + 'px; overflow-y: auto; border-left: 1px solid var(--line-1); min-width: 0';

    const tab = (on) => 'sol-tab' + (on ? ' sol-tab--on' : '');
    const chartTabs = [['chart', 'Chart'], ['funding', 'Funding rate history']].map(([k, label]) => ({ label, cls: tab(st.chart === k), pick: () => this.setState({ chart: k }) }));
    const tfs = ['15m', '1H', '4H', '1D', '1W'].map((t) => ({ label: t, pick: () => this.setState({ tf: t }), style: 'height: 24px; padding: 0 7px; border: none; border-radius: 4px; cursor: pointer; font: 600 11px/1 var(--font-sans); background: transparent; color: ' + (st.tf === t ? 'var(--ink-1)' : 'var(--ink-3)') }));

    // Real agents come from the plane (GET /v1/owners/:owner/agents) through GridAgentsPanel; it reports the count.
    const runningN = st.agentsRunning || 0;
    const posTabs = [['running', 'Running'], ['history', 'History'], ['positions', 'Positions']].map(([k, label]) => ({ label, cls: 'sol-pill' + (st.pos === k ? ' sol-pill--on' : ''), pick: () => this.setState({ pos: k }) }));

    // Past funding, a year (history, never a return); the current hourly rate is labelled "now".
    const aprs = [['3d funding', d.f3], ['7d funding', d.f7], ['30d funding', d.f30]].map(([label, value], i) => ({ label, value, color: tone(value), cell: 'display: flex; flex-direction: column; gap: 8px' + (i === 2 ? '; align-items: flex-end' : (i === 1 ? '; align-items: center' : '')) }));

    // The safety level: each with the rise its buffer covers, as the plane computes it (ruling 8).
    const lvDefs = carryLevels(id);
    const lv = lvDefs.find((x) => x[0] === st.level) || lvDefs[1];
    const levels = lvDefs.map(([k, label, x]) => ({ id: k, label, buffer: Math.round(x * 100) + '%', cover: st.covers[carryPreset(k, id)] ?? '--' }));

    // The amount: the plane's minimum and the server's agent ceiling; wallet plus Phoenix account when both are known.
    const minUsdc = st.minMicro ? Math.max(CARRY_MIN_USDC, Number(st.minMicro) / 1e6) : CARRY_MIN_USDC;
    const maxUsdc = st.carryMaxUsdc;
    const amt = parseFloat(st.amount);
    const fundsKnown = AVAIL !== null && phoenixUsdc !== null;
    let amtHint = '';
    if (st.amount !== '' && !isFinite(amt)) amtHint = 'Enter an amount in USDC';
    else if (isFinite(amt) && amt < minUsdc) amtHint = 'Minimum ' + minUsdc + ' USDC';
    else if (maxUsdc !== null && isFinite(amt) && amt > maxUsdc + 1e-9) amtHint = 'Maximum ' + maxUsdc + ' USDC on this server';
    else if (fundsKnown && isFinite(amt) && amt > FUNDS + 1e-9) amtHint = 'Above your USDC (wallet and Phoenix account)';
    const amtOk = !amtHint && isFinite(amt) && amt >= minUsdc;
    const pctRef = maxUsdc !== null && FUNDS !== null ? Math.min(FUNDS, maxUsdc) : FUNDS;
    const pct = pctRef > 0 && isFinite(amt) ? Math.max(0, Math.min(100, Math.round(amt / pctRef * 100))) : 0;

    let deployHint = null;
    if (!(d.price > 0)) deployHint = 'Waiting for the market price.';
    else if (amtHint || !amtOk) deployHint = amtHint || 'Enter an amount in USDC';
    const amountMicro = deployHint ? null : microFromInput(st.amount);
    const deployDraft = amountMicro ? { strategyId: 'neutral-carry', market: id, preset: carryPreset(lv[0], id), params: {}, amountMicro } : null;
    if (!deployHint && !deployDraft) deployHint = 'Enter an amount in USDC';

    const clampW = (w) => Math.max(320, Math.min(620, w));
    const clampH = (h) => Math.max(260, Math.min(totalH - 220, h));
    const setMarketTo = (k) => this.setState((p) => ({ market: k, minMicro: null, level: carryLevels(k).some((x) => x[0] === p.level) ? p.level : 'standard' }));
    return {
      m, stats, rootStyle, termStyle, chartStyle, posStyle, sideStyle,
      chartTabs, tfs,
      legTfs: [['15m', '15m'], ['1H', '1h'], ['4H', '4h'], ['1D', '1d'], ['1W', '1w']].map(([label, tf]) => ({ label, on: st.tf === label, pick: () => this.setState({ tf: label }) })),
      legTf: ({ '15m': '15m', '1H': '1h', '4H': '4h', '1D': '1d', '1W': '1w' })[st.tf] || '1d',
      setSpotLast: (value) => this.setState(p => ({
        spotLast: { ...p.spotLast, [id + ':' + st.tf]: value == null ? null : { value, receivedAt: Date.now() } },
      })),
      isChart: st.chart === 'chart', isFunding: st.chart === 'funding',
      availableText, runningN, posTabs,
      posTab: st.pos === 'history' ? 'history' : st.pos === 'positions' ? 'positions' : 'running', onAgentsRunning: this.onAgentsRunning,
      hideOther: st.hideOther, toggleHideOther: () => this.setState({ hideOther: !st.hideOther }),
      // An agent's market in the table shows that market's chart and form here.
      pickAgentMarket: (k) => { if (k !== id) setMarketTo(k); this.setState({ chart: 'chart' }); },
      marketOpts: ['SOL', 'BTC', 'ETH', 'HYPE'].map((k) => ({ id: k })),
      setMarket: (e) => setMarketTo(e.target.value),
      takerFee: Number.isFinite(fee) ? feePercent(fee) : '--', aprs,
      showGuide: st.guide, toggleGuide: () => this.setState({ guide: !st.guide }),
      ticket: {
        available: FUNDS === null ? '--' : (Math.floor(FUNDS * 100) / 100).toFixed(2), depositHref: '/trade/' + id.toLowerCase() + '/manual',
        amount: st.amount, pct, sliderDisabled: !(pctRef > 0), amtHint,
        minText: 'Min ' + minUsdc.toFixed(2) + ' USDC', maxText: maxUsdc === null ? 'Max --' : 'Max ' + maxUsdc.toFixed(2) + ' USDC',
        levels, level: lv[0], spreadNow: d.spread, fundingNow: d.next === '--' ? null : d.next,
        rows: [['Funding now', d.next === '--' ? '--' : d.next + ' an hour']],
        draft: deployDraft, deployHint,
        setAmount: (v) => this.setState({ amount: v }),
        setPct: (v) => pctRef > 0 && this.setState({ amount: String(Math.floor(pctRef * Number(v) * 10000) / 1e6) }),
        setLevel: (k) => this.setState({ level: k }),
        onStatus: this.onDeployStatus,
      },
      startV: (e) => { this.dragInfo = { kind: 'v', x: e.clientX, w: st.rightW }; this.setState({ drag: 'v' }); e.preventDefault(); },
      startH: (e) => { this.dragInfo = { kind: 'h', y: e.clientY, h: topH }; this.setState({ drag: 'h' }); e.preventDefault(); },
      keyV: (e) => { if (e.key === 'ArrowLeft') this.setState({ rightW: clampW(st.rightW + 24) }); if (e.key === 'ArrowRight') this.setState({ rightW: clampW(st.rightW - 24) }); },
      keyH: (e) => { if (e.key === 'ArrowUp') this.setState({ topH: clampH(topH - 24) }); if (e.key === 'ArrowDown') this.setState({ topH: clampH(topH + 24) }); }
    };
  }

  render() {
    const v = (this.renderVals ? this.renderVals() : null) || {};
    return (
<>
<style dangerouslySetInnerHTML={{ __html: "\nbody{margin:0;background:#15191d}\na:not(.fl-btn){color:#86dc57}a:not(.fl-btn):hover{color:#9ce676}\n.fl-btn{transition:background-color 140ms,box-shadow 160ms,transform 160ms,filter 140ms,color 140ms}\na.fl-btn--primary,a.fl-btn--primary:hover,a.fl-btn--primary:visited{color:var(--action-primary-fg)}\n.fl-btn--primary:hover:not(:disabled){background:#9ce676;box-shadow:0 0 0 3px rgb(134 220 87 / 0.18),0 8px 22px -8px rgb(134 220 87 / 0.65);transform:translateY(-1px)}\n.fl-btn--lg.fl-btn--block:not(.fl-btn--primary):not(.fl-btn--secondary):hover:not(:disabled){filter:brightness(1.1);box-shadow:0 8px 22px -10px rgb(0 0 0 / 0.7);transform:translateY(-1px)}\n.fl-btn:active:not(:disabled){transform:none;box-shadow:none;filter:none}\n.fl-btn--secondary:hover:not(:disabled){border-color:var(--ink-3)}\n.cd-split{background:transparent;border:none;padding:0;transition:background-color 130ms}\n.cd-split:hover,.cd-split:focus-visible{background:rgb(134 220 87 / 0.35);outline:none}\n@media (max-width:960px){.cd-term{grid-template-columns:1fr !important}.cd-split{display:none}.cd-side{border-left:none !important;border-top:1px solid rgb(255 255 255 / 0.07)}.cd-charts{grid-template-columns:1fr !important}}\n" }} />
{" "}
{" "}
<div className="sol-agent-root" style={css(v.rootStyle)}>
{" "}
<header className="fl-header">
{" "}
<a href="/" aria-label="4lpha home" style={{ display: "flex", alignItems: "center", textDecoration: "none" }}>
<img src="/assets/design/logo-wordmark.png" alt="4lpha" style={{ height: "24px", width: "auto", display: "block" }} />
</a>
{" "}
<nav className="sol-hide-sm" style={{ display: "flex", alignItems: "center", gap: "2px" }}>
{" "}
<a href="/chat" className="fl-navlink" style={{ display: "flex", alignItems: "center", height: "28px", padding: "0 10px", borderRadius: "6px", font: "500 13px/1 var(--font-sans)", color: "var(--text-muted)", textDecoration: "none" }}>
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
<div style={{ display: "flex", alignItems: "center", gap: "8px", marginLeft: "auto" }}>
{" "}
<button type="button" className="fl-netbtn" aria-label="Network: Solana">
<img src="/assets/design/coin-sol.svg" alt="" width="16" height="16" />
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
<div style={{ position: "relative", zIndex: "30", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px 28px", padding: "8px 20px", borderBottom: "1px solid var(--line-1)", whiteSpace: "nowrap" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
{" "}
<a href="/" className="fl-iconbtn fl-iconbtn--bordered" aria-label="Back to marketplace" style={{ textDecoration: "none" }}>
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M14 7l-5 5 5 5" />
</svg>
</a>
{" "}
<TokenMark symbol={v.m.id} logo={v.m.coin} size={28} />
{" "}
<div style={{ position: "relative", display: "flex", flexDirection: "column", gap: "4px" }}>
{" "}
<span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
<span style={{ width: "14px", font: "600 10px/1 var(--font-sans)", color: "var(--loss)" }}>
{"S"}
</span>
<span style={{ font: "700 14px/1 var(--font-sans)" }}>
{v.m.id}{"-PERP"}
</span>
<span className="sol-tag" style={{ height: "17px", padding: "0 5px", fontSize: "10px", color: "#FFFFFF", backgroundColor: "#3A3F43" }}>
{"Perp"}
</span>
</span>
{" "}
<span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
<span style={{ width: "14px", font: "600 10px/1 var(--font-sans)", color: "var(--profit)" }}>
{"B"}
</span>
<span style={{ font: "700 14px/1 var(--font-sans)" }}>
{v.m.coll}
</span>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"spot, held as collateral"}
</span>
</span>
{" "}
<AgentMarketMenu current={v.m.id} onPick={(k) => v.setMarket({ target: { value: k } })} collateral={{ SOL: "SOL", BTC: "cbBTC", ETH: "wETH", HYPE: "wHYPE" }} />
{" "}
</div>
{" "}
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ color: "var(--ink-3)" }}>
<path d="M7 10l5 5 5-5" />
</svg>
{" "}
</div>
{" "}
{(v.stats || []).map((s, __i0) => (<React.Fragment key={__i0}>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
{" "}
<span className="sol-dotted" style={{ alignSelf: "flex-start", fontSize: "11px", color: "var(--ink-3)" }}>
{s.label}
</span>
{" "}
<span style={{ font: "600 13px/1 var(--font-sans)", color: s.color }}>
{s.value}
</span>
{" "}
</div>
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
<div className="cd-term" style={css(v.termStyle)}>
{" "}
<div style={{ display: "flex", flexDirection: "column", minWidth: "0" }}>
{" "}
<section aria-label="Charts" style={css(v.chartStyle)}>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "22px", padding: "0 16px", borderBottom: "1px solid var(--line-1)" }}>
{" "}
{(v.chartTabs || []).map((t, __i0) => (<React.Fragment key={__i0}>
{" "}
<button type="button" className={t.cls} onClick={t.pick}>
{t.label}
</button>
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
{v.isChart ? (<>
{" "}
<div className="cd-charts" style={{ flex: "1", minHeight: "0", display: "grid", gridTemplateColumns: "1fr 1fr" }}>
{" "}
<div style={{ display: "flex", flexDirection: "column", minHeight: 0, minWidth: 0 }}>
<div className="sol-chart-key">{v.legTfs.map(t => <button type="button" key={t.label} className={t.on ? 'sol-pill sol-pill--on' : 'sol-pill'} onClick={t.pick}>{t.label}</button>)}</div>
<PerpChart key={v.m.id + v.legTf} symbol={v.m.id} timeframe={v.legTf} fill />
</div>
<LegChart key={"spot" + v.m.id} symbol={v.m.id} kind="spot" timeframe={v.legTf} title={v.m.coll + " spot"} timeframes={v.legTfs} border onLast={v.setSpotLast} />
</div>
{" "}
</>) : null}
{" "}
{v.isFunding ? (<>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "18px", padding: "10px 16px", fontSize: "12px", color: "var(--ink-3)" }}>
<span>
{v.m.id}{"-PERP funding, annualised · Phoenix"}
</span>
<span style={{ flex: "1" }} />
<span>
{"Last 30 days"}
</span>
</div>
{" "}
<FundingChart key={v.m.id} symbol={v.m.id} />
</>) : null}
{" "}
</section>
{" "}
<button type="button" className="cd-split" role="separator" aria-orientation="horizontal" aria-label="Resize chart and agents panels" onPointerDown={v.startH} onKeyDown={v.keyH} style={{ height: "6px", width: "100%", cursor: "row-resize", borderTop: "1px solid var(--line-1)" }} />
{" "}
<section aria-label="Your agents" style={css(v.posStyle)}>
{" "}
<AgentModeTabs active="carry" market={v.m.id} running={v.runningN} />
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "4px", padding: "8px 14px" }}>
{" "}
{(v.posTabs || []).map((t, __i0) => (<React.Fragment key={__i0}>
{" "}
<button type="button" className={t.cls} onClick={t.pick} style={{ height: "28px", fontSize: "13px" }}>
{t.label}
</button>
{" "}
</React.Fragment>))}
{" "}
<span style={{ flex: "1" }} />
{" "}
<label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "var(--ink-3)" }}>
<input type="checkbox" checked={v.hideOther} onChange={v.toggleHideOther} style={{ accentColor: "#86dc57" }} />
{"Hide other markets"}
</label>
{" "}
</div>
{" "}
{v.posTab === "positions" ? <div style={{ flex: "1", minHeight: "0", overflow: "auto" }}><CarryPositions market={v.hideOther ? v.m.id : null} /></div> : <GridAgentsPanel strategyId="neutral-carry" tab={v.posTab} onRunning={v.onAgentsRunning} market={v.hideOther ? v.m.id : null} onPickMarket={v.pickAgentMarket} empty={(
<div style={{ flex: "1", minHeight: "0", overflow: "auto", display: "flex", flexDirection: "column", alignItems: "center", padding: "16px 16px 20px" }}>
<RelatedStrategyCards strategy="neutral-carry" market={v.m.id} onSelect={setup => this.openSetup(setup)} />
</div>
)} />}
</section>
{" "}
</div>
{" "}
<button type="button" className="cd-split" role="separator" aria-orientation="vertical" aria-label="Resize settings panel" onPointerDown={v.startV} onKeyDown={v.keyV} style={{ width: "6px", height: "100%", cursor: "col-resize", borderLeft: "1px solid var(--line-1)" }} />
{" "}
<aside className="cd-side" aria-label="Neutral Carry settings" style={css(v.sideStyle)}>
{" "}
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", padding: "14px 18px", borderBottom: "1px solid var(--line-1)" }}>
{" "}
<span style={{ display: "flex", alignItems: "center", gap: "8px", font: "700 16px/1 var(--font-sans)" }}>
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M12 8.4c-1.9 2.2-3.1 3.7-3.1 5.1a3.1 3.1 0 0 0 6.2 0c0-1.4-1.2-2.9-3.1-5.1z" />
<path d="M5.76 8.4A7.2 7.2 0 0 1 19.2 12" />
<path d="M7.84 7.2 5.76 8.4 5.76 6" />
<path d="M4.8 12a7.2 7.2 0 0 0 13.44 3.6" />
<path d="M16.16 16.8 18.24 15.6 18.24 18" />
</svg>
<span>
{"Arbitrage"}
<br />
</span>
</span>
{" "}
<button type="button" className="fl-btn fl-btn--secondary fl-btn--sm" style={{ borderRadius: "999px", backgroundColor: "#3A3F43" }} onClick={v.toggleGuide}>
{"Quick guide"}
</button>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "20px", padding: "16px 18px 22px" }}>
{" "}
{v.showGuide ? (<>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "6px", padding: "12px 14px", borderRadius: "10px", background: "var(--surface-sunken)", fontSize: "13px", lineHeight: "1.45", color: "var(--ink-2)" }}>
{" "}
<span>
{"1. Sign in to Phoenix (a message) and approve the start: deposit and trading permission. Your wallet stays the owner."}
</span>
{" "}
<span>
{"2. Sign the swap of USDC into "}{v.m.coll}{". The agent then shorts the same size."}
</span>
{" "}
<span>
{"3. The short collects funding every hour while the position stays neutral."}
</span>
{" "}
<span>
{"4. When funding turns negative, press Stop: sign the swap back, then withdraw."}
</span>
{" "}
</div>
{" "}
</>) : null}
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
{" "}
<span style={{ font: "600 14px/1 var(--font-sans)" }}>
{"1. Portfolio"}
</span>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}>
<span style={{ width: "12px", fontSize: "10px", fontWeight: "600", color: "var(--loss)" }}>
{"S"}
</span>
<span style={{ fontWeight: "600" }}>
{v.m.id}{"-PERP"}
</span>
<span className="sol-tag" style={{ height: "17px", padding: "0 5px", fontSize: "10px", color: "#FFFFFF", backgroundColor: "#3A3F43" }}>
{"Perp"}
</span>
<span className="sol-tag" style={{ height: "17px", padding: "0 5px", fontSize: "10px", color: "#FFFFFF", backgroundColor: "#3A3F43" }}>
{"1x"}
</span>
<span style={{ flex: "1" }} />
<span style={{ color: "var(--profit)" }}>
{v.m.price}
</span>
</div>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px" }}>
<span style={{ width: "12px", fontSize: "10px", fontWeight: "600", color: "var(--profit)" }}>
{"B"}
</span>
<span style={{ fontWeight: "600" }}>
{v.m.coll}
</span>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"spot"}
</span>
<span style={{ flex: "1" }} />
<span style={{ color: "var(--profit)" }}>
{v.m.spot}
</span>
</div>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "14px", padding: "14px 16px", borderRadius: "10px", background: "var(--raised-2)" }}>
{" "}
<div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
{" "}
{(v.aprs || []).map((a, __i0) => (<React.Fragment key={__i0}>
{" "}
<span style={css(a.cell)}>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{a.label}
</span>
<span style={{ font: "700 17px/1 var(--font-sans)", color: a.color }}>
{a.value}
</span>
</span>
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
{" "}
<div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
<span style={{ color: "var(--ink-3)" }}>
{"Funding on Phoenix, now (hourly)"}
</span>
<span style={{ fontWeight: "600", color: v.m.nextColor }}>
{v.m.next}
</span>
</div>
<span style={{ fontSize: "11px", color: "var(--ink-3)", lineHeight: "1.4" }}>{"Past funding on Phoenix, a year. History, not a return. The rate above is now."}</span>
{" "}
<div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
<span className="sol-dotted" style={{ color: "var(--ink-3)" }}>
{"Strategy minimum hold"}
</span>
<span style={{ fontWeight: "600" }}>
{"7 days"}
</span>
</div>
{" "}
</div>
{" "}
</div>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
<span style={{ font: "600 14px/1 var(--font-sans)" }}>{"2. Hire"}</span>
<CarryTicket t={v.ticket} />
</div>
</div>
{" "}
</aside>
{" "}
</div>
{" "}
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
