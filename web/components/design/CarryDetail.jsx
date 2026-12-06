"use client";
// Generated from the Claude Design export "CarryDetail.dc.html" (2026-12-05) by dc2jsx.
// Hand-edited after generation: both chart legs, funding history, prices, spread and funding APRs
// read live Phoenix and CoinGecko data through /api/market. Backtest figures are research history
// (4LPHA-SOL-RESEARCH.md "10. Carry backtest", rules mode); agent rows are a front-end demo only.
/* eslint-disable */
import React from "react";
import { DCLogic, css } from "./runtime";
import WalletButton from "../wallet/WalletButton";
import AgentMarketMenu from "../market/AgentMarketMenu";
import LegChart from "../market/LegChart";
import FundingChart from "../market/FundingChart";
import { subscribeTickers, subscribeFunding, fmtPrice, fmtPct, untilNextHour } from "../../lib/market/live";
import TickerScreen from "./Ticker";

export default class CarryDetailScreen extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { market: 'SOL', level: 'standard', amount: '100', chart: 'chart', tf: '1D', kind: 'carry', pos: 'running', guide: false, spreadOn: true, spread: '-0.05', rightW: 400, topH: 520, drag: null, agents: [], now: Date.now(), toast: '' };
    this.TOTAL = 880;
  }
  componentDidMount() {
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
    this.subs = [subscribeTickers((tickers) => this.setState({ tickers }))].concat(['SOL', 'BTC', 'ETH', 'HYPE'].map((k) => subscribeFunding(k, (f) => this.setState((p) => ({ fund: Object.assign({}, p.fund, { [k]: f }) })))));
    this.setPerpLast = (v) => this.setState((p) => ({ perpLast: Object.assign({}, p.perpLast, { [p.market]: v }) }));
    this.setSpotLast = (v) => this.setState((p) => ({ spotLast: Object.assign({}, p.spotLast, { [p.market]: v }) }));
  }
  componentWillUnmount() {
    clearInterval(this.tick);
    (this.subs || []).forEach((u) => u());
    clearTimeout(this.toastT);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
  }
  series(key, seed, price) {
    this._c = this._c || {};
    if (this._c[key]) return this._c[key];
    let s = seed;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const raw = []; let p = 100;
    for (let i = 0; i < 90; i++) {
      const drift = i > 55 && i < 70 ? -0.01 : (i > 80 ? 0.004 : -0.0008);
      const o = p, c = o * (1 + drift + (rnd() - 0.5) * 0.03);
      raw.push({ o, c, h: Math.max(o, c) * (1 + rnd() * 0.012), l: Math.min(o, c) * (1 - rnd() * 0.012) });
      p = c;
    }
    const k = price / raw[raw.length - 1].c;
    this._c[key] = raw.map((r) => ({ o: r.o * k, h: r.h * k, l: r.l * k, c: r.c * k }));
    return this._c[key];
  }
  renderVals() {
    const st = this.state;
    // Prices, funding and spread below are fallbacks; live() overrides them with Phoenix data. hist/y26 are the
    // carry backtest (Hyperliquid funding, rules mode): whole-period average and 2026 so far, both history.
    const MK = {
      SOL: { coll: 'SOL', price: 71.06, spot: 71.09, spread: '-0.04%', f3: '+8.4%', f7: '+10.9%', f30: '+6.2%', next: '+0.0013%', hist: '11.3%', y26: '+1.3%' },
      BTC: { coll: 'cbBTC', price: 51935, spot: 51951, spread: '-0.03%', f3: '+7.1%', f7: '+9.6%', f30: '+5.8%', next: '+0.0013%', hist: '11.0%', y26: '+0.5%' },
      ETH: { coll: 'wETH', price: 1529, spot: 1529.6, spread: '-0.04%', f3: '+6.3%', f7: '+8.8%', f30: '+5.1%', next: '+0.0012%', hist: '11.2%', y26: '+2.9%' },
      HYPE: { coll: 'wHYPE', price: 59.44, spot: 59.47, spread: '-0.05%', f3: '+4.2%', f7: '+5.9%', f30: '+7.4%', next: '-0.0004%', hist: '8.4%', y26: '+4.0%' }
    };
    const COIN = { BTC: '/assets/design/coin-btc.svg', ETH: '/assets/design/coin-eth.svg', SOL: '/assets/design/coin-sol.svg', HYPE: '/assets/design/coin-hype.svg' };
    const id = st.market;
    // Live values override the placeholders: Phoenix mark and funding, CoinGecko spot (Phoenix index when there is no spot).
    const apr = (x) => (x === null || x === undefined ? '-' : fmtPct(x, 1));
    const live = (k) => {
      const tk = (st.tickers || []).find((t) => t.symbol === k);
      const fu = (st.fund || {})[k];
      const price = (st.perpLast || {})[k] || (tk ? tk.markPrice : NaN);
      const spot = (st.spotLast || {})[k] || (tk ? tk.indexPrice : NaN);
      const spr = Number.isFinite(price) && Number.isFinite(spot) && spot > 0 ? (price - spot) / spot * 100 : NaN;
      return Object.assign({}, MK[k], {
        price, spot, spread: Number.isFinite(spr) ? fmtPct(spr) : '-',
        f3: fu ? apr(fu.apr3d) : '-', f7: fu ? apr(fu.apr7d) : '-', f30: fu ? apr(fu.apr30d) : '-',
        next: tk ? fmtPct(tk.fundingHourlyPct, 4) : '-', change: tk ? fmtPct(tk.change24hPct) : '-'
      });
    };
    const d = live(id);
    const fmtP = (v) => fmtPrice(v);
    const tone = (s) => s === '-' ? 'var(--ink-3)' : (s.charAt(0) === '-' ? 'var(--loss)' : 'var(--profit)');
    const m = { id, coll: d.coll, coin: COIN[id], price: fmtP(d.price), spot: fmtP(d.spot), change: d.change, spread: d.spread, next: d.next, nextColor: tone(d.next) };
    const stats = [
      { label: 'Spread rate', value: d.spread, color: 'var(--ink-1)' },
      { label: 'Funding 3d (annualized)', value: d.f3, color: tone(d.f3) },
      { label: 'Funding 7d (annualized)', value: d.f7, color: tone(d.f7) },
      { label: 'Funding 30d (annualized)', value: d.f30, color: tone(d.f30) },
      { label: 'Next funding', value: d.next, color: tone(d.next) },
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

    const grid = (vals, fmt) => vals.map((v, i) => {
      const f = i / (vals.length - 1);
      return { line: 'position: absolute; left: 10px; right: 66px; height: 1px; background: rgb(255 255 255 / 0.05); top: calc(8px + (100% - 34px) * ' + f + ')', label: 'position: absolute; right: 8px; font-size: 10px; color: var(--ink-3); top: calc(2px + (100% - 34px) * ' + f + ')', text: fmt(v) };
    });
    const leg = (key, seed, price, name, border) => {
      const cs = this.series(key + id, seed, price);
      let top = -Infinity, bot = Infinity;
      cs.forEach((c) => { top = Math.max(top, c.h); bot = Math.min(bot, c.l); });
      const pad = (top - bot) * 0.06; top += pad; bot -= pad;
      const r = top - bot;
      const at = (v) => ((top - v) / r * 100).toFixed(2) + '%';
      const last = cs[cs.length - 1];
      const frac = ((top - last.c) / r).toFixed(3);
      return {
        name, price: fmtP(price),
        o: fmtP(last.o), h: fmtP(last.h), l: fmtP(last.l), c: fmtP(last.c),
        boxStyle: 'display: flex; flex-direction: column; min-width: 0; min-height: 0' + (border ? '; border-left: 1px solid var(--line-1)' : ''),
        candles: cs.map((c) => {
          const col = c.c >= c.o ? 'var(--profit)' : 'var(--loss)';
          return {
            wick: 'position: absolute; left: 50%; width: 1px; margin-left: -0.5px; background: ' + col + '; top: ' + at(c.h) + '; height: ' + ((c.h - c.l) / r * 100).toFixed(2) + '%',
            body: 'position: absolute; left: 10%; right: 10%; border-radius: 1px; background: ' + col + '; top: ' + at(Math.max(c.o, c.c)) + '; height: max(1px, ' + (Math.abs(c.o - c.c) / r * 100).toFixed(2) + '%)'
          };
        }),
        y: grid([0, 1, 2, 3, 4].map((i) => top - r * i / 4), fmtP),
        lastLine: 'position: absolute; left: 10px; right: 66px; height: 0; border-top: 1px dashed var(--profit); top: calc(8px + (100% - 34px) * ' + frac + ')',
        lastTag: 'position: absolute; right: 4px; padding: 3px 5px; border-radius: 3px; font: 600 10px/1 var(--font-sans); color: var(--ink-inverse); background: var(--profit); top: calc(1px + (100% - 34px) * ' + frac + ')'
      };
    };
    const legs = [leg('perp', 7, d.price, id + '-PERP', false), leg('spot', 7, d.spot, d.coll + ' spot', true)];

    let s2 = { SOL: 5, BTC: 9, ETH: 21, HYPE: 33 }[id];
    const rnd2 = () => { s2 = (s2 * 16807) % 2147483647; return s2 / 2147483647; };
    const fvals = Array.from({ length: 90 }, (_, i) => 9 + (rnd2() - 0.5) * 16 + (i > 62 && i < 68 ? -15 : 0));
    const fmax = 25, fmin = -15, fr = fmax - fmin, zero = fmax / fr * 100;
    const bars = fvals.map((v) => ({ style: 'position: absolute; left: 0; right: 0; border-radius: 1px; ' + (v >= 0 ? 'bottom: ' + (100 - zero).toFixed(2) + '%; height: ' + (v / fr * 100).toFixed(2) + '%; background: rgb(47 212 140 / 0.75)' : 'top: ' + zero.toFixed(2) + '%; height: ' + (-v / fr * 100).toFixed(2) + '%; background: rgb(229 72 77 / 0.75)') }));
    const yFunding = grid([25, 15, 5, -5, -15], (v) => (v > 0 ? '+' : '') + v + '%');

    const runningN = st.agents.filter((a) => !a.stopped).length;
    const kinds = [['carry', 'Arbitrage (' + runningN + ')'], ['grid', 'Grid'], ['regime', 'Regime']].map(([k, label]) => ({ label, cls: tab(st.kind === k), pick: () => this.setState({ kind: k }) }));
    const posTabs = [['running', 'Running'], ['history', 'History']].map(([k, label]) => ({ label, cls: 'sol-pill' + (st.pos === k ? ' sol-pill--on' : ''), pick: () => this.setState({ pos: k }) }));
    const discover = ['HYPE', 'BTC', 'SOL', 'ETH'].filter((k) => k !== id).slice(0, 2).map((k) => ({
      name: k + ' Neutral Carry', hist: MK[k].hist, y26: MK[k].y26, period: k === 'HYPE' ? '2024-26' : '2023-26', f7: live(k).f7, coin: COIN[k],
      pick: () => this.setState({ market: k, level: 'standard', amount: '100' })
    }));

    const aprs = [['Funding 3d', d.f3], ['Funding 7d', d.f7], ['Funding 30d', d.f30]].map(([label, value], i) => ({ label, value, color: tone(value), cell: 'display: flex; flex-direction: column; gap: 8px' + (i === 2 ? '; align-items: flex-end' : (i === 1 ? '; align-items: center' : '')) }));

    const lvDefs = id === 'HYPE' ? [['conservative', 'Conservative', 0.35], ['standard', 'Standard', 0.25]] : [['conservative', 'Conservative', 0.30], ['standard', 'Standard', 0.20], ['efficient', 'Efficient', 0.12]];
    const lv = lvDefs.find((x) => x[0] === st.level) || lvDefs[1];
    const b = lv[2];
    const levels = lvDefs.map(([k, label, x]) => {
      const on = k === lv[0];
      return { label, pct: Math.round(x * 100) + '%', covers: 'covers +' + Math.round(x / (1 - x) * 100) + '%', on: on ? 'true' : 'false', pick: () => this.setState({ level: k }),
        style: 'display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 9px 4px; border-radius: 8px; cursor: pointer; font: 600 12px/1 var(--font-sans); border: 1px solid ' + (on ? 'var(--ink-1)' : 'var(--line-2)') + '; background: ' + (on ? 'var(--ink-1)' : 'transparent') + '; color: ' + (on ? 'var(--ink-inverse)' : 'var(--ink-2)') };
    });
    const coverNote = 'The buffer lasts until a price rise of about +' + Math.round(b / (1 - b) * 100) + '% (buffer / (1 - buffer)). The level is locked while the agent runs.';
    const levelGrid = 'display: grid; gap: 6px; grid-template-columns: repeat(' + lvDefs.length + ', 1fr)';

    const amt = parseFloat(st.amount);
    const ok = isFinite(amt) && amt >= 50 && amt <= 250;
    let amtHint = '';
    if (st.amount !== '' && !isFinite(amt)) amtHint = 'Enter an amount in USDC';
    else if (isFinite(amt) && amt < 50) amtHint = 'Minimum 50 USDC';
    else if (amt > 250) amtHint = 'Above your available balance';
    const pct = isFinite(amt) ? Math.max(0, Math.min(100, Math.round(amt / 250 * 100))) : 0;
    const fillStyle = 'position: absolute; left: 0; top: 10px; height: 2px; border-radius: 2px; background: var(--ink-1); width: ' + pct + '%';
    const knobStyle = 'position: absolute; top: 4px; width: 14px; height: 14px; margin-left: -7px; border-radius: 3px; transform: rotate(45deg); box-sizing: border-box; border: 2px solid var(--ink-1); background: var(--void); pointer-events: none; left: ' + pct + '%';
    const stops = [0, 25, 50, 75, 100].map((p) => ({ style: 'position: absolute; top: 7px; width: 8px; height: 8px; margin-left: -4px; transform: rotate(45deg); box-sizing: border-box; pointer-events: none; left: ' + p + '%; border: 1.5px solid ' + (p <= pct ? 'var(--ink-1)' : 'var(--ink-4)') + '; background: ' + (p <= pct ? 'var(--ink-1)' : 'var(--void)') }));
    const qty = ok && d.price > 0 ? amt * (1 - b) / d.price : 0;
    const posSize = ok ? (qty >= 1 ? qty.toFixed(2) : qty.toPrecision(3)) + ' ' + id + ' each leg' : '--';

    const sp = parseFloat(st.spread), cur = parseFloat(d.spread);
    const spreadNote = isFinite(sp) && sp > cur ? 'Your entry spread is above the current spread. The agent waits until the spread reaches it.' : 'Your entry spread is at or below the current spread. The position opens right after you sign.';

    // Simulated agent rows (front-end only). In the app they come from GET /v1/owners/:owner/agents.
    const pad2 = (n) => String(n).padStart(2, '0');
    const stamp = (ms) => { const t = new Date(ms); return t.getFullYear() + '-' + pad2(t.getMonth() + 1) + '-' + pad2(t.getDate()) + '\n' + pad2(t.getHours()) + ':' + pad2(t.getMinutes()) + ':' + pad2(t.getSeconds()); };
    const dur = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), mi = Math.floor(s % 3600 / 60); return (h ? h + 'h ' : '') + mi + 'm ' + (s % 60) + 's'; };
    const fq = (q) => q >= 1 ? q.toFixed(2) : q.toPrecision(3);
    const rows = st.agents.filter((a) => (st.pos === 'running' ? !a.stopped : !!a.stopped)).map((a) => {
      const end = a.stopped || st.now;
      return {
        perp: a.market + '-PERP', coll: a.coll, time: stamp(a.created), invest: a.invest.toFixed(2) + ' USDC',
        size: '-' + fq(a.qty) + ' ' + a.market + '\n' + fq(a.qty) + ' ' + a.coll,
        fee: 'Demo, none', feeColor: 'var(--ink-3)', value: 'Demo',
        duration: dur(end - a.created), health: 'Demo', healthColor: 'var(--ink-3)', alert: 'Demo',
        status: a.stopped ? 'Demo, stopped' : 'Demo, not running', statusColor: 'var(--ink-3)', running: !a.stopped,
        stop: () => this.setState({ agents: st.agents.map((x) => (x.uid === a.uid ? Object.assign({}, x, { stopped: Date.now() }) : x)) })
      };
    });
    const hasRunning = runningN > 0;
    const create = () => {
      if (!ok || hasRunning) return;
      const now = Date.now();
      const agent = { uid: now, market: id, coll: d.coll, invest: amt, qty: amt * (1 - b) / d.price, notional: amt * (1 - b), created: now, stopped: null };
      this.setState({ agents: [agent].concat(st.agents), pos: 'running', kind: 'carry', now, toast: 'Nothing was signed or sent and no agent is running. The row below is sample data for ' + id + '-PERP, ' + amt.toFixed(2) + ' USDC.' });
      clearTimeout(this.toastT);
      this.toastT = setTimeout(() => this.setState({ toast: '' }), 3000);
    };

    const clampW = (w) => Math.max(320, Math.min(620, w));
    const clampH = (h) => Math.max(260, Math.min(totalH - 220, h));
    return {
      m, stats, rootStyle, termStyle, chartStyle, posStyle, sideStyle,
      chartTabs, tfs, legs, bars, yFunding,
      legTfs: [['15m', '15m'], ['1H', '1h'], ['4H', '4h'], ['1D', '1d'], ['1W', '1w']].map(([label, tf]) => ({ label, on: st.tf === label, pick: () => this.setState({ tf: label }) })),
      legTf: ({ '15m': '15m', '1H': '1h', '4H': '4h', '1D': '1d', '1W': '1w' })[st.tf] || '1d',
      setPerpLast: this.setPerpLast, setSpotLast: this.setSpotLast,
      isChart: st.chart === 'chart', isFunding: st.chart === 'funding',
      kinds, posTabs, discover,
      rows, hasRows: rows.length > 0, noRows: rows.length === 0, hasRunning,
      create, createOff: !ok || hasRunning, createLabel: hasRunning ? 'Agent running' : 'Create',
      showToast: !!st.toast, toastText: st.toast,
      marketOpts: ['SOL', 'BTC', 'ETH', 'HYPE'].map((k) => ({ id: k })),
      setMarket: (e) => this.setState({ market: e.target.value }),
      aprs, levels, levelGrid, coverNote,
      amount: st.amount, pct, fillStyle, knobStyle, stops, posSize,
      amtCls: 'fl-input fl-input--with-suffix' + (amtHint ? ' fl-input--invalid' : ''),
      amtBad: !!amtHint, amtHint,
      setAmount: (e) => this.setState({ amount: e.target.value }),
      setPct: (e) => this.setState({ amount: String(Math.round(250 * Number(e.target.value) / 100)) }),
      spreadOn: st.spreadOn, spread: st.spread, spreadNote,
      toggleSpread: () => this.setState({ spreadOn: !st.spreadOn }),
      setSpread: (e) => this.setState({ spread: e.target.value }),
      showGuide: st.guide, toggleGuide: () => this.setState({ guide: !st.guide }),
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
<div style={css(v.rootStyle)}>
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
<img src={v.m.coin} alt="" style={{ width: "28px", height: "28px", borderRadius: "999px", display: "block" }} />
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
<LegChart key={"perp" + v.m.id} symbol={v.m.id} kind="perp" timeframe={v.legTf} title={v.m.id + "-PERP"} timeframes={v.legTfs} onLast={v.setPerpLast} />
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
<div style={{ display: "flex", alignItems: "center", gap: "22px", padding: "0 16px", borderBottom: "1px solid var(--line-1)", overflowX: "auto" }}>
{" "}
{(v.kinds || []).map((k, __i0) => (<React.Fragment key={__i0}>
{" "}
<button type="button" className={k.cls} onClick={k.pick}>
{k.label}
</button>
{" "}
</React.Fragment>))}
{" "}
</div>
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
<input type="checkbox" style={{ accentColor: "#86dc57" }} />
{"Hide other markets"}
</label>
{" "}
</div>
{" "}
{v.hasRows ? (<>
{" "}
<div style={{ flex: "1", minHeight: "0", overflow: "auto" }}>
{" "}
<table style={{ width: "100%", minWidth: "1040px", borderCollapse: "collapse", fontSize: "12px" }}>
<thead>
<tr style={{ color: "var(--ink-3)", textAlign: "left" }}>
<th style={{ padding: "10px 16px", fontWeight: "500" }}>
{"Portfolio"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Time"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Total investment"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Position size"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Total funding fee"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Market value"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Duration"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Margin health"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Funding alert"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Status"}
</th>
<th style={{ padding: "10px 16px", fontWeight: "500", textAlign: "right" }}>
{"Action"}
</th>
</tr>
</thead>
<tbody>
{(v.rows || []).map((r, __i0) => (<React.Fragment key={__i0}>
<tr style={{ borderTop: "1px solid var(--line-1)" }}>
<td style={{ padding: "12px 16px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
{" "}
<span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
<span style={{ width: "10px", fontSize: "10px", fontWeight: "600", color: "var(--loss)" }}>
{"S"}
</span>
<span style={{ fontWeight: "600" }}>
{r.perp}
</span>
<span className="sol-tag" style={{ height: "17px", padding: "0 5px", fontSize: "10px", color: "#FFFFFF", backgroundColor: "#3A3F43" }}>
{"Perp"}
</span>
<span className="sol-tag" style={{ height: "17px", padding: "0 5px", fontSize: "10px", color: "#FFFFFF", backgroundColor: "#3A3F43" }}>
{"1x"}
</span>
</span>
{" "}
<span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
<span style={{ width: "10px", fontSize: "10px", fontWeight: "600", color: "var(--profit)" }}>
{"B"}
</span>
<span style={{ fontWeight: "600" }}>
{r.coll}
</span>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"collateral"}
</span>
</span>
{" "}
</div>
</td>
<td style={{ padding: "12px", whiteSpace: "pre-line", lineHeight: "1.5" }}>
{r.time}
</td>
<td style={{ padding: "12px", fontWeight: "600" }}>
{r.invest}
</td>
<td style={{ padding: "12px", whiteSpace: "pre-line", lineHeight: "1.5" }}>
{r.size}
</td>
<td style={{ padding: "12px", color: r.feeColor }}>
{r.fee}
</td>
<td style={{ padding: "12px" }}>
{r.value}
</td>
<td style={{ padding: "12px" }}>
{r.duration}
</td>
<td style={{ padding: "12px", color: r.healthColor }}>
{r.health}
</td>
<td style={{ padding: "12px" }}>
{r.alert}
</td>
<td style={{ padding: "12px", color: r.statusColor }}>
{r.status}
</td>
<td style={{ padding: "12px 16px" }}>
<div style={{ display: "flex", justifyContent: "flex-end", gap: "4px" }}>
{" "}
{r.running ? (<>
<button type="button" className="fl-iconbtn fl-iconbtn--sm" aria-label="Stop agent" title="Stop" onClick={r.stop}>
<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M12 3.6v6.2" />
<path d="M6.9 7.6a7.4 7.4 0 1 0 10.2 0" />
</svg>
</button>
</>) : null}
{" "}
<a href="/agent" className="fl-iconbtn fl-iconbtn--sm" aria-label="Agent details" title="Details" style={{ textDecoration: "none" }}>
<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<rect x="5" y="3.5" width="14" height="17" rx="2" />
<path d="M8.5 8h7M8.5 12h7M8.5 16h4" />
</svg>
</a>
{" "}
</div>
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
{v.noRows ? (<>
{" "}
<div style={{ flex: "1", minHeight: "0", overflow: "auto", display: "flex", flexDirection: "column", alignItems: "center", padding: "16px 16px 20px" }}>
{" "}
<span style={{ font: "600 14px/1.3 var(--font-sans)" }}>
{"You may be interested in"}
</span>
{" "}
<div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "12px", marginTop: "16px" }}>
{" "}
{(v.discover || []).map((d, __i0) => (<React.Fragment key={__i0}>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "300px", padding: "14px", border: "1px solid var(--line-2)", borderRadius: "10px", background: "var(--raised)" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
{" "}
<img src={d.coin} alt="" style={{ width: "22px", height: "22px", borderRadius: "999px", display: "block" }} />
{" "}
<span style={{ display: "flex", flexDirection: "column", gap: "4px", flex: "1", minWidth: "0" }}>
<span style={{ font: "600 14px/1.2 var(--font-sans)" }}>
{d.name}
</span>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"Arbitrage · 1x"}
</span>
</span>
{" "}
<button type="button" className="fl-btn fl-btn--primary fl-btn--sm" onClick={d.pick}>
{"Hire"}
</button>
{" "}
</div>
{" "}
<div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
{" "}
<span style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"Backtest " + d.period + " avg"}
</span>
<span style={{ font: "600 15px/1 var(--font-sans)", color: "var(--ink-1)" }}>
{d.hist}
</span>
<span style={{ fontSize: "10px", color: "var(--ink-3)" }}>
{"2026: " + d.y26 + ", history"}
</span>
</span>
{" "}
<span style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"7d funding, now"}
</span>
<span style={{ font: "600 15px/1 var(--font-sans)", color: "var(--profit)" }}>
{d.f7}
</span>
</span>
{" "}
<span style={{ display: "flex", flexDirection: "column", gap: "5px", alignItems: "flex-end" }}>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"Min hold"}
</span>
<span style={{ font: "600 15px/1 var(--font-sans)" }}>
{"5 days"}
</span>
</span>
{" "}
</div>
{" "}
</div>
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
</div>
{" "}
</>) : null}
{" "}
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
{"1. Deposit USDC. Your wallet stays the owner."}
</span>
{" "}
<span>
{"2. Agent buys "}{v.m.coll}{" and shorts the same size."}
</span>
{" "}
<span>
{"3. The short collects funding every hour."}
</span>
{" "}
<span>
{"4. Exits to USDC when funding turns negative."}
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
<span style={{ fontSize: "11px", lineHeight: "1.4", color: "var(--ink-3)" }}>
{"Funding 3d / 7d / 30d (annualized, now): Phoenix's rate now, not an expected return."}
</span>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
{" "}
<div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
<span style={{ color: "var(--ink-3)" }}>
{"Next funding"}
</span>
<span style={{ fontWeight: "600", color: v.m.nextColor }}>
{v.m.next}
</span>
</div>
{" "}
<div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
<span className="sol-dotted" style={{ color: "var(--ink-3)" }}>
{"Recommended min holding period"}
</span>
<span style={{ fontWeight: "600" }}>
{"5 days"}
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
{" "}
<label htmlFor="amt" style={{ font: "600 14px/1 var(--font-sans)" }}>
{"2. Investment"}
</label>
{" "}
<div className="fl-input-wrap">
{" "}
<input id="amt" className={v.amtCls} inputMode="decimal" placeholder="> 50" value={v.amount} onChange={v.setAmount} style={{ borderColor: "transparent", background: "var(--raised-3)" }} />
{" "}
<span className="fl-input__affix fl-input__affix--suffix" style={{ color: "var(--ink-1)", fontWeight: "600" }}>
{"USDC"}
</span>
{" "}
</div>
{" "}
<div style={{ position: "relative", height: "22px", margin: "2px 6px 0" }}>
{" "}
<div style={{ position: "absolute", left: "0", right: "0", top: "10px", height: "2px", borderRadius: "2px", background: "var(--line-2)" }} />
{" "}
<div style={css(v.fillStyle)} />
{" "}
{(v.stops || []).map((t, __i0) => (<React.Fragment key={__i0}>
<div style={css(t.style)} />
</React.Fragment>))}
{" "}
<div style={css(v.knobStyle)} />
{" "}
<input type="range" min="0" max="100" step="1" value={v.pct} onChange={v.setPct} aria-label="Share of available USDC" style={{ position: "absolute", inset: "0", width: "100%", height: "22px", margin: "0", opacity: "0", cursor: "pointer" }} />
{" "}
</div>
{" "}
{v.amtBad ? (<>
<span className="fl-field__hint fl-field__hint--error">
{v.amtHint}
</span>
</>) : null}
{" "}
<div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
<span style={{ color: "var(--ink-3)" }}>
{"Available"}
</span>
<span style={{ fontWeight: "600" }}>
{"250.00 USDC"}
</span>
</div>
{" "}
<div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
<span className="sol-dotted" style={{ color: "var(--ink-3)" }}>
{"Est. position size"}
</span>
<span style={{ fontWeight: "600" }}>
{v.posSize}
</span>
</div>
{" "}
<div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
<span className="sol-dotted" style={{ color: "var(--ink-3)" }}>
{"Fee level"}
</span>
<span style={{ fontWeight: "600" }}>
{"Phoenix 3.5 bps"}
</span>
</div>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
{" "}
<span style={{ font: "600 14px/1 var(--font-sans)" }}>
{"3. Safety buffer"}
</span>
{" "}
<div role="radiogroup" aria-label="Safety buffer" style={css(v.levelGrid)}>
{" "}
{(v.levels || []).map((l, __i0) => (<React.Fragment key={__i0}>
{" "}
<button type="button" role="radio" aria-checked={l.on} onClick={l.pick} style={css(l.style)}>
<span>
{l.label}
</span>
<span style={{ fontSize: "11px", opacity: "0.75" }}>
{l.pct}
</span>
<span style={{ fontSize: "10px", opacity: "0.75" }}>
{l.covers}
</span>
</button>
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
<span style={{ fontSize: "12px", lineHeight: "1.45", color: "var(--ink-3)" }}>
{v.coverNote}
</span>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
{" "}
<label style={{ display: "flex", alignItems: "center", gap: "8px", font: "600 14px/1 var(--font-sans)", cursor: "pointer" }}>
<input type="checkbox" checked={!!(v.spreadOn) && v.spreadOn !== 'false'} onChange={v.toggleSpread} style={{ width: "16px", height: "16px", accentColor: "#86dc57", margin: "0" }} />
<span className="sol-dotted">
{"Entry spread"}
</span>
</label>
{" "}
{v.spreadOn ? (<>
{" "}
<div className="fl-input-wrap">
{" "}
<input className="fl-input fl-input--with-suffix" aria-label="Entry spread" inputMode="decimal" value={v.spread} onChange={v.setSpread} style={{ borderColor: "transparent", background: "var(--raised-3)" }} />
{" "}
<span className="fl-input__affix fl-input__affix--suffix" style={{ color: "var(--ink-1)", fontWeight: "600" }}>
{"%"}
</span>
{" "}
</div>
{" "}
<span style={{ fontSize: "12px", color: "var(--ink-3)" }}>
{"Current entry spread "}
<span style={{ color: "var(--ink-1)", fontWeight: "600" }}>
{v.m.spread}
</span>
</span>
{" "}
<div style={{ display: "flex", gap: "8px", padding: "10px 12px", borderRadius: "8px", background: "var(--raised-2)", fontSize: "12px", lineHeight: "1.45", color: "var(--ink-2)" }}>
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "0 0 auto", marginTop: "1px" }}>
<circle cx="12" cy="12" r="8.6" />
<path d="M12 11.2v5.4" />
<circle cx="12" cy="8.2" r="1.1" fill="currentColor" stroke="none" />
</svg>
<span>
{v.spreadNote}
</span>
</div>
{" "}
</>) : null}
{" "}
</div>
{" "}
<button type="button" className="fl-btn fl-btn--lg fl-btn--block" disabled={!!(v.createOff) && v.createOff !== 'false'} onClick={v.create} style={{ height: "44px", background: "var(--brand)", color: "var(--ink-inverse)", fontWeight: "600" }}>
{v.createLabel}
</button>
{" "}
{v.hasRunning ? (<>
<span style={{ textAlign: "center", fontSize: "12px", color: "var(--ink-3)" }}>
{"One agent per wallet. Stop it to create another."}
</span>
</>) : null}
{" "}
</div>
{" "}
</aside>
{" "}
</div>
{" "}
{v.showToast ? (<>
{" "}
<div role="status" className="fl-toast fl-toast--success" style={{ position: "fixed", right: "24px", bottom: "56px", zIndex: "70", width: "320px" }}>
{" "}
<span className="fl-toast__icon">
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<circle cx="12" cy="12" r="8.6" />
<path d="M8.3 12.2l2.7 2.7 4.9-5.6" />
</svg>
</span>
{" "}
<div>
<div className="fl-toast__title">
{"Demo: no transaction was signed"}
</div>
<div className="fl-toast__detail">
{v.toastText}
</div>
</div>
{" "}
</div>
{" "}
</>) : null}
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
