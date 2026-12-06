"use client";
// Generated from the Claude Design export "GridConfigure.dc.html" (2026-12-05) by dc2jsx.
// Hand-edited after generation: the chart and the header stats read live Phoenix data through
// /api/market. Backtest figures, presets and agent rows are still placeholders.
/* eslint-disable */
import React from "react";
import { DCLogic, css } from "./runtime";
import WalletButton from "../wallet/WalletButton";
import AgentMarketMenu from "../market/AgentMarketMenu";
import { subscribeTickers, subscribeCandles, subscribeFunding, designTf, designBars, adx, fmtPrice, fmtUsdCompact, fmtPct, untilNextHour } from "../../lib/market/live";
import TickerScreen from "./Ticker";

export default class GridConfigureScreen extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { market: 'SOL', mode: 'ai', preset: 'mid', lower: '53.30', upper: '88.83', grids: '59', geo: false, lev: 1, amount: '100', chart: 'chart', tf: '1D', kind: 'grid', pos: 'running', guide: false, adv: false, trigOn: false, trigger: '', prompt: '', aiNote: '', details: false, rightW: 400, topH: 520, drag: null, agents: [], now: Date.now(), toast: '' };
    this.TOTAL = 880;
  }
  syncCandles() {
    (this.unC || []).forEach((u) => u());
    const k = this.state.market, tf = designTf(this.state.tf);
    const put = (key) => (bars) => this.setState((p) => ({ bars: Object.assign({}, p.bars, { [key]: bars }) }));
    this.unC = [subscribeCandles(k, tf, put(k + ':' + tf)), subscribeCandles(k, '1h', put(k + ':1h'))];
    this.candleKey = k + ':' + tf;
  }
  componentDidUpdate() {
    const k = this.state.market + ':' + (designTf(this.state.tf));
    if (k !== this.candleKey) this.syncCandles();
  }
  componentDidMount() {
    this.unTk = subscribeTickers((tickers) => this.setState({ tickers }));
    this.syncCandles();
    this.clock = setInterval(() => this.setState({ clock: Date.now() }), 1000);
    this.onMove = (e) => {
      const d = this.dragInfo;
      if (!d) return;
      if (d.kind === 'v') this.setState({ rightW: Math.max(320, Math.min(620, Math.round(d.w - (e.clientX - d.x)))) });
      else this.setState({ topH: Math.max(260, Math.min(this.TOTAL - 220, Math.round(d.h + (e.clientY - d.y)))) });
    };
    this.onUp = () => { if (this.dragInfo) { this.dragInfo = null; this.setState({ drag: null }); } };
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
    this.tick = setInterval(() => { if (this.state.agents.some((a) => !a.stopped)) this.setState({ now: Date.now() }); }, 1000);
  }
  componentWillUnmount() {
    (this.unC || []).forEach((u) => u());
    if (this.unTk) this.unTk();
    if (this.unF) this.unF();
    clearInterval(this.clock);
    clearInterval(this.tick);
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
  // PLACEHOLDER outcome sample (160 windows) until GET /v1/strategies/grid/backtest returns the run with the product's stop rule.
  sample(key) {
    this._s = this._s || {};
    if (this._s[key]) return this._s[key];
    const P = { short: { seed: 11, med: 0.5, sd: 2.2, tail: 5, stop: -6.5 }, mid: { seed: 23, med: 0.4, sd: 5, tail: 11, stop: -17 }, long: { seed: 37, med: 1.5, sd: 7, tail: 14, stop: -22 } }[key];
    let s = P.seed;
    const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const xs = [];
    for (let i = 0; i < 160; i++) {
      let v = P.med + (r() + r() + r() - 1.5) * P.sd * 1.2;
      if (r() < 0.13) v = -(r() * P.tail + P.tail * 0.4);
      xs.push(Math.max(P.stop, v));
    }
    xs.sort((a, b) => a - b);
    this._s[key] = xs;
    return xs;
  }
  renderVals() {
    const st = this.state;
    // PLACEHOLDER: market stats and Backtest APR are stand-ins until GET /v1/markets and /v1/strategies are wired.
    const MK = {
      SOL: { price: 71.06, index: 71.09, hi: 79.42, lo: 70.18, vol: '48.2M', funding: '+0.0013%' },
      BTC: { price: 51935, index: 51951, hi: 59880, lo: 51402, vol: '112.6M', funding: '+0.0013%' },
      ETH: { price: 1529, index: 1529.6, hi: 1680.4, lo: 1511.2, vol: '36.9M', funding: '+0.0012%' },
      HYPE: { price: 59.44, index: 59.47, hi: 66.9, lo: 58.71, vol: '21.4M', funding: '-0.0004%' }
    };
    const COIN = { BTC: '/assets/design/coin-btc.svg', ETH: '/assets/design/coin-eth.svg', SOL: '/assets/design/coin-sol.svg', HYPE: '/assets/design/coin-hype.svg' };
    // Range presets from the research grid check (window, half-width, grids). APR and runtime are PLACEHOLDER.
    const PRESETS = {
      short: { title: 'Short-term fluctuation', label: 'Short-term', sub: '14d · ±8%', r: 0.08, n: 24, days: 14, runtime: '7-20 days', apr: '+11.2%' },
      mid: { title: 'Mid-term balanced', label: 'Mid-term', sub: '45d · ±25%', r: 0.25, n: 59, days: 45, runtime: '1-2 months', apr: '+9.7%' },
      long: { title: 'Long-term conservative', label: 'Long-term', sub: '120d · ±37%', r: 0.37, n: 82, days: 120, runtime: '3-6 months', apr: '+7.5%' }
    };
    // PLACEHOLDER: the setup the AI recommends per market. In the app the model picks one of these ids; code builds every number.
    const REC = { SOL: 'mid', BTC: 'short', ETH: 'mid', HYPE: 'long' };
    const MAKER = 0.00005;
    const AVAIL = 250;
    const id = st.market;
    let d = MK[id];
    const CHART_TF = designTf(st.tf);
    // Live Phoenix values override the placeholder market table.
    const tk = (st.tickers || []).find((t) => t.symbol === id);
    const h1 = ((st.bars || {})[id + ':1h'] || []).slice(-24);
    const liveD = tk ? {
      price: tk.markPrice, index: tk.indexPrice, vol: fmtUsdCompact(tk.volume24hUsd), funding: fmtPct(tk.fundingHourlyPct, 4),
      hi: h1.length ? Math.max.apply(null, h1.map((b) => b.high)) : d.hi, lo: h1.length ? Math.min.apply(null, h1.map((b) => b.low)) : d.lo
    } : {};
    d = Object.assign({}, d, liveD);
    const liveChange = tk ? fmtPct(tk.change24hPct) : '-10.42%';
    const realBars = (st.bars || {})[id + ':' + CHART_TF];
    const xl = (() => {
      const b = realBars && realBars.length >= 90 ? realBars.slice(-90) : null;
      if (!b) return ['09/01', '10/01', '11/01', '12/01'];
      const intraday = CHART_TF !== '1d' && CHART_TF !== '1w';
      const p2 = (n) => String(n).padStart(2, '0');
      return [0, 30, 60, 89].map((i) => { const t = new Date(b[i].time * 1000); return intraday ? p2(t.getMonth() + 1) + '/' + p2(t.getDate()) + ' ' + p2(t.getHours()) + ':00' : p2(t.getMonth() + 1) + '/' + p2(t.getDate()); });
    })();
    const fmtP = (v) => v >= 1000 ? Math.round(v).toLocaleString('en-US') : v.toFixed(2);
    const raw = (v) => id === 'BTC' ? String(Math.round(v)) : v.toFixed(2);
    const tone = (s) => s.charAt(0) === '-' ? 'var(--loss)' : 'var(--profit)';
    const pctS = (v, dp) => (v > 0 ? '+' : '') + v.toFixed(dp === undefined ? 1 : dp) + '%';
    const m = { id, coin: COIN[id], price: fmtP(d.price), change: liveChange };
    const stats = [
      { label: 'Mark', value: fmtP(d.price), color: 'var(--ink-1)' },
      { label: 'Index', value: fmtP(d.index), color: 'var(--ink-1)' },
      { label: 'Funding / Countdown', value: d.funding + ' / ' + untilNextHour(st.clock || Date.now()), color: tone(d.funding) },
      { label: '24h high', value: fmtP(d.hi), color: 'var(--ink-1)' },
      { label: '24h low', value: fmtP(d.lo), color: 'var(--ink-1)' },
      { label: '24h volume (USDC)', value: d.vol, color: 'var(--ink-1)' }
    ];

    // Grid math (code, not the model): levels, step, profit per grid and the stop 2 steps outside.
    const gridOf = (lo, hi, n, geo) => {
      if (!(lo > 0 && hi > lo && n >= 2 && n <= 100)) return null;
      const ratio = Math.pow(hi / lo, 1 / n);
      const step = (hi - lo) / n;
      const levels = Array.from({ length: n + 1 }, (_, i) => geo ? lo * Math.pow(ratio, i) : lo + step * i);
      const pMin = geo ? ratio - 1 : step / hi, pMax = geo ? ratio - 1 : step / lo;
      return { lo, hi, n, geo, levels, slLo: geo ? lo / ratio / ratio : lo - 2 * step, slHi: geo ? hi * ratio * ratio : hi + 2 * step, pMin: pMin - 2 * MAKER, pMax: pMax - 2 * MAKER, pAvg: (pMin + pMax) / 2 - 2 * MAKER };
    };
    const presetGrid = (k, mk) => { const p = PRESETS[k], px = MK[mk || id].price; return gridOf(px * (1 - p.r), px * (1 + p.r), p.n, false); };
    const isAi = st.mode === 'ai';
    const pk = PRESETS[st.preset];
    const aiG = presetGrid(st.preset);
    const lo = parseFloat(st.lower), hi = parseFloat(st.upper), n = parseInt(st.grids, 10);
    const manG = gridOf(lo, hi, n, st.geo);
    const G = isAi ? aiG : manG;
    const lev = isAi ? 1 : st.lev;
    const profitTxt = (g) => !g ? '--' : (g.geo ? pctS(g.pMin * 100, 2) : (g.pMin * 100).toFixed(2) + '% - ' + (g.pMax * 100).toFixed(2) + '%');

    let rangeHint = '';
    if (st.lower === '' || st.upper === '' || !isFinite(lo) || !isFinite(hi)) rangeHint = 'Enter both prices';
    else if (lo <= 0 || hi <= lo) rangeHint = 'Lower must be below upper';
    else if (!(n >= 2 && n <= 100)) rangeHint = 'Grids: 2 to 100';
    const rangeWarn = !rangeHint && (d.price < lo || d.price > hi);

    // Chart with grid overlay
    const totalH = this.TOTAL;
    const topH = Math.min(st.topH, totalH - 220);
    const dragging = !!st.drag;
    const rootStyle = 'min-height: 100vh; display: flex; flex-direction: column; background: var(--void); color: var(--ink-1); font-family: var(--font-sans);' + (dragging ? ' user-select: none; cursor: ' + (st.drag === 'v' ? 'col-resize' : 'row-resize') + ';' : '');
    const termStyle = 'display: grid; grid-template-columns: minmax(0, 1fr) 6px ' + st.rightW + 'px; min-width: 0; border-bottom: 1px solid var(--line-1)';
    const chartStyle = 'display: flex; flex-direction: column; height: ' + topH + 'px; min-height: 0';
    const posStyle = 'display: flex; flex-direction: column; height: ' + (totalH - 6 - topH) + 'px; min-height: 0';
    const sideStyle = 'height: ' + totalH + 'px; overflow-y: auto; border-left: 1px solid var(--line-1); min-width: 0';
    const tab = (on) => 'sol-tab' + (on ? ' sol-tab--on' : '');
    const chartTabs = [['chart', 'Chart'], ['backtest', 'Backtest outcomes']].map(([k, label]) => ({ label, cls: tab(st.chart === k), pick: () => this.setState({ chart: k }) }));
    const tfs = ['15m', '1H', '4H', '1D', '1W'].map((t) => ({ label: t, pick: () => this.setState({ tf: t }), style: 'height: 24px; padding: 0 7px; border: none; border-radius: 4px; cursor: pointer; font: 600 11px/1 var(--font-sans); background: transparent; color: ' + (st.tf === t ? 'var(--ink-1)' : 'var(--ink-3)') }));

    const cs = designBars(realBars, 90) || this.series('grid' + id, 7, d.price);
    let top = -Infinity, bot = Infinity;
    cs.forEach((c) => { top = Math.max(top, c.h); bot = Math.min(bot, c.l); });
    if (G) { top = Math.max(top, G.slHi); bot = Math.min(bot, G.slLo); }
    const padR = (top - bot) * 0.05; top += padR; bot = Math.max(0, bot - padR);
    const R = top - bot;
    const at = (v) => ((top - v) / R * 100).toFixed(2) + '%';
    const frac = (v) => ((top - v) / R).toFixed(4);
    const last = cs[cs.length - 1];
    const yGrid = [0, 1, 2, 3, 4].map((i) => {
      const f = i / 4;
      return { line: 'position: absolute; left: 10px; right: 66px; height: 1px; background: rgb(255 255 255 / 0.05); top: calc(8px + (100% - 34px) * ' + f + ')', label: 'position: absolute; right: 8px; font-size: 10px; color: var(--ink-3); top: calc(2px + (100% - 34px) * ' + f + ')', text: fmtP(top - R * f) };
    });
    const tagAt = (v, text, bg, fg) => ({ text, style: 'position: absolute; right: 4px; padding: 3px 5px; border-radius: 3px; font: 600 10px/1 var(--font-sans); white-space: nowrap; color: ' + fg + '; background: ' + bg + '; top: calc(1px + (100% - 34px) * ' + frac(v) + ')' });
    let lines = [], tags = [], band = '', slLo = '', slHi = '';
    if (G) {
      const every = Math.max(1, Math.ceil(G.levels.length / 40));
      lines = G.levels.filter((_, i) => i % every === 0 || i === G.levels.length - 1).map((v) => 'position: absolute; left: 0; right: 0; height: 0; border-top: 1px dashed ' + (v < d.price ? 'rgb(47 212 140 / 0.28)' : 'rgb(229 72 77 / 0.28)') + '; top: ' + at(v));
      band = 'position: absolute; left: 0; right: 0; background: rgb(134 220 87 / 0.07); border-top: 1px solid rgb(134 220 87 / 0.55); border-bottom: 1px solid rgb(134 220 87 / 0.55); top: ' + at(G.hi) + '; height: ' + ((G.hi - G.lo) / R * 100).toFixed(2) + '%';
      slLo = 'position: absolute; left: 0; right: 0; height: 0; border-top: 1.5px dashed var(--loss); top: ' + at(G.slLo);
      slHi = 'position: absolute; left: 0; right: 0; height: 0; border-top: 1.5px dashed var(--loss); top: ' + at(G.slHi);
      tags = [tagAt(G.hi, fmtP(G.hi), 'var(--raised-3)', 'var(--ink-1)'), tagAt(G.lo, fmtP(G.lo), 'var(--raised-3)', 'var(--ink-1)'), tagAt(G.slHi, 'SL ' + fmtP(G.slHi), 'var(--loss)', '#FFFFFF'), tagAt(G.slLo, 'SL ' + fmtP(G.slLo), 'var(--loss)', '#FFFFFF')];
    }
    const ch = {
      o: fmtP(last.o), h: fmtP(last.h), l: fmtP(last.l), c: fmtP(last.c),
      y: yGrid, hasGrid: !!G, band, lines, slLo, slHi, tags,
      candles: cs.map((c) => {
        const col = c.c >= c.o ? 'var(--profit)' : 'var(--loss)';
        return {
          wick: 'position: absolute; left: 50%; width: 1px; margin-left: -0.5px; background: ' + col + '; top: ' + at(c.h) + '; height: ' + ((c.h - c.l) / R * 100).toFixed(2) + '%',
          body: 'position: absolute; left: 10%; right: 10%; border-radius: 1px; background: ' + col + '; top: ' + at(Math.max(c.o, c.c)) + '; height: max(1px, ' + (Math.abs(c.o - c.c) / R * 100).toFixed(2) + '%)'
        };
      }),
      lastLine: 'position: absolute; left: 10px; right: 66px; height: 0; border-top: 1px dashed var(--ink-2); top: calc(8px + (100% - 34px) * ' + frac(last.c) + ')',
      lastTag: 'position: absolute; right: 4px; padding: 3px 5px; border-radius: 3px; font: 600 10px/1 var(--font-sans); color: var(--ink-inverse); background: var(--ink-1); top: calc(1px + (100% - 34px) * ' + frac(last.c) + ')'
    };

    // Backtest outcome distribution for the chosen setup
    const distOf = (k) => {
      const xs = this.sample(k);
      return { win: Math.round(xs.filter((x) => x > 0).length / xs.length * 100), med: xs[Math.floor(xs.length / 2)], w10: xs[Math.floor(xs.length * 0.1)], worst: xs[0] };
    };
    const dist = distOf(st.preset);
    const xs = this.sample(st.preset);
    const binsN = 18, bMin = -24, bW = 2;
    const counts = Array.from({ length: binsN }, () => 0);
    xs.forEach((x) => { const i = Math.max(0, Math.min(binsN - 1, Math.floor((x - bMin) / bW))); counts[i] += 1; });
    const cMax = Math.max.apply(null, counts) || 1;
    const bt = {
      caption: '160 windows · ' + pk.days + 'd each · stop 2 steps out',
      stats: [
        { label: 'Win rate', value: dist.win + '%', color: 'var(--ink-1)' },
        { label: 'Median', value: pctS(dist.med), color: tone(pctS(dist.med)) },
        { label: 'Worst 10%', value: pctS(dist.w10), color: tone(pctS(dist.w10)) },
        { label: 'Worst', value: pctS(dist.worst), color: tone(pctS(dist.worst)) }
      ],
      bins: counts.map((c, i) => {
        const from = bMin + i * bW;
        return { tip: from + '% to ' + (from + bW) + '%: ' + c + ' windows', style: 'flex: 1; min-width: 0; border-radius: 2px 2px 0 0; height: ' + (c / cMax * 100).toFixed(1) + '%; background: ' + (from >= 0 ? 'rgb(47 212 140 / 0.75)' : 'rgb(229 72 77 / 0.7)') };
      })
    };
    const presetPills = Object.keys(PRESETS).map((k) => ({ label: PRESETS[k].label, cls: 'sol-pill' + (st.preset === k ? ' sol-pill--on' : ''), pick: () => this.setState({ preset: k }) }));

    // Settings
    const modeTabs = [['ai', 'Ask AI'], ['manual', 'Manual']].map(([k, label]) => ({ label, cls: tab(st.mode === k), pick: () => this.setState({ mode: k }) }));
    const chip = (on) => 'display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 9px 4px; border-radius: 8px; cursor: pointer; font: 600 12px/1 var(--font-sans); border: 1px solid ' + (on ? 'var(--ink-1)' : 'var(--line-2)') + '; background: ' + (on ? 'var(--ink-1)' : 'transparent') + '; color: ' + (on ? 'var(--ink-inverse)' : 'var(--ink-2)');
    const presetBtns = Object.keys(PRESETS).map((k) => ({ label: PRESETS[k].label, sub: PRESETS[k].sub, on: st.preset === k ? 'true' : 'false', style: chip(st.preset === k), pick: () => this.setState({ preset: k }) }));
    const ai = {
      apr: pk.apr, runtime: pk.runtime, runtimeLabel: 'Runtime', title: pk.title, lev: '1x', isPick: REC[id] === st.preset,
      levStyle: 'height: 18px; padding: 0 6px; font-size: 10px; background: rgb(134 220 87 / 0.14); color: #86dc57',
      dist: [['Win rate', dist.win + '%', 'var(--ink-1)'], ['Median', pctS(dist.med), tone(pctS(dist.med))], ['Worst 10%', pctS(dist.w10), tone(pctS(dist.w10))]].map(([label, value, color], i) => ({ label, value, color, cell: 'display: flex; flex-direction: column; gap: 7px' + (i === 2 ? '; align-items: flex-end' : (i === 1 ? '; align-items: center' : '')) })),
      rows: [
        { label: 'Price range', value: fmtP(aiG.lo) + ' - ' + fmtP(aiG.hi), color: 'var(--ink-1)' },
        { label: 'Grids', value: aiG.n + ' · arithmetic', color: 'var(--ink-1)' },
        { label: 'Profit per grid', value: profitTxt(aiG), color: 'var(--profit)' },
        { label: 'Stop-loss', value: fmtP(aiG.slLo) + ' / ' + fmtP(aiG.slHi), color: 'var(--loss)' },
        { label: 'Leverage', value: '1x', color: 'var(--ink-1)' }
      ]
    };
    const more = Object.keys(PRESETS).filter((k) => k !== st.preset).map((k) => ({ title: PRESETS[k].title, apr: PRESETS[k].apr, runtime: PRESETS[k].runtime, runtimeLabel: 'Runtime', pick: () => this.setState({ preset: k }) }));
    const quick = [['50', 50], ['100', 100], ['200', 200], ['Max', 250]].map(([label, v]) => ({ label, pick: () => this.setState({ amount: String(v) }), style: 'height: 32px; border: none; border-radius: 8px; cursor: pointer; font: 600 12px/1 var(--font-sans); background: ' + (parseFloat(st.amount) === v ? 'var(--ink-1)' : 'var(--raised-3)') + '; color: ' + (parseFloat(st.amount) === v ? 'var(--ink-inverse)' : 'var(--ink-1)') }));
    const ask = () => {
      const q = (st.prompt || '').trim();
      if (!q) return;
      const t = q.toLowerCase();
      const k = /week|day|short|quick|7|14/.test(t) ? 'short' : (/quarter|months|long|hold|3 month|6 month|120/.test(t) ? 'long' : 'mid');
      this.setState({ preset: k, prompt: '', aiNote: 'Picked ' + PRESETS[k].label + ' (' + PRESETS[k].sub + ') for: ' + q });
    };
    const fillManual = (k, mk) => { const g = presetGrid(k, mk); const r2 = (v) => (mk || id) === 'BTC' ? String(Math.round(v)) : v.toFixed(2); return { lower: r2(g.lo), upper: r2(g.hi), grids: String(g.n), geo: false }; };
    const geoBtns = [[false, 'Arithmetic'], [true, 'Geometric']].map(([v, label]) => ({ label, on: st.geo === v ? 'true' : 'false', pick: () => this.setState({ geo: v }), style: 'height: 22px; padding: 0 8px; border: none; border-radius: 5px; cursor: pointer; font: 600 11px/1 var(--font-sans); background: ' + (st.geo === v ? 'var(--ink-1)' : 'transparent') + '; color: ' + (st.geo === v ? 'var(--ink-inverse)' : 'var(--ink-3)') }));
    const levCap = id === 'HYPE' ? 3 : 5;
    const levBtns = [1, 2, 3, 5].filter((x) => x <= levCap).map((x) => ({ label: x + 'x', on: st.lev === x ? 'true' : 'false', pick: () => this.setState({ lev: x }), style: chip(st.lev === x).replace('flex-direction: column; ', '') }));
    const manual = { profit: profitTxt(manG), slLo: manG ? fmtP(manG.slLo) : '--', slHi: manG ? fmtP(manG.slHi) : '--' };

    const amt = parseFloat(st.amount);
    const amtOk = isFinite(amt) && amt >= 50 && amt <= AVAIL;
    let amtHint = '';
    if (st.amount !== '' && !isFinite(amt)) amtHint = 'Enter an amount in USDC';
    else if (isFinite(amt) && amt < 50) amtHint = 'Minimum 50 USDC';
    else if (amt > AVAIL) amtHint = 'Above your available balance';
    const pct = isFinite(amt) ? Math.max(0, Math.min(100, Math.round(amt / AVAIL * 100))) : 0;
    const fillStyle = 'position: absolute; left: 0; top: 10px; height: 2px; border-radius: 2px; background: var(--ink-1); width: ' + pct + '%';
    const knobStyle = 'position: absolute; top: 4px; width: 14px; height: 14px; margin-left: -7px; border-radius: 3px; transform: rotate(45deg); box-sizing: border-box; border: 2px solid var(--ink-1); background: var(--void); pointer-events: none; left: ' + pct + '%';
    const stops = [0, 25, 50, 75, 100].map((p) => ({ style: 'position: absolute; top: 7px; width: 8px; height: 8px; margin-left: -4px; transform: rotate(45deg); box-sizing: border-box; pointer-events: none; left: ' + p + '%; border: 1.5px solid ' + (p <= pct ? 'var(--ink-1)' : 'var(--ink-4)') + '; background: ' + (p <= pct ? 'var(--ink-1)' : 'var(--void)') }));
    const fq = (q) => q >= 1 ? q.toFixed(2) : q.toPrecision(3);
    const qtyOrder = amtOk && G ? fq(amt * lev / G.n / d.price) + ' ' + id : '--';
    let liq = '--';
    if (amtOk && G && lev > 1) {
      const eL = (Math.min(d.price, G.hi) + G.lo) / 2, eS = (Math.max(d.price, G.lo) + G.hi) / 2;
      liq = fmtP(eL * (1 - 0.98 / lev)) + ' / ' + fmtP(eS * (1 + 0.98 / lev));
    }
    const sums = [
      { label: 'Available', value: AVAIL.toFixed(2) + ' USDC', cls: '' },
      { label: 'Qty per order', value: qtyOrder, cls: 'sol-dotted' },
      { label: 'Order size', value: amtOk ? (amt * lev).toFixed(2) + ' USDC' : '--', cls: 'sol-dotted' },
      { label: 'Est. liq. price', value: liq, cls: 'sol-dotted' }
    ];

    // Simulated agent rows (front-end only). In the app they come from GET /v1/owners/:owner/agents.
    const pad2 = (x) => String(x).padStart(2, '0');
    const stamp = (ms) => { const t = new Date(ms); return t.getFullYear() + '-' + pad2(t.getMonth() + 1) + '-' + pad2(t.getDate()) + '\n' + pad2(t.getHours()) + ':' + pad2(t.getMinutes()) + ':' + pad2(t.getSeconds()); };
    const dur = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), mi = Math.floor(s % 3600 / 60); return (h ? h + 'h ' : '') + mi + 'm ' + (s % 60) + 's'; };
    const usd = (v) => (v >= 0 ? '+' : '') + v.toFixed(4) + ' USDC';
    const col = (v) => v >= 0 ? 'var(--profit)' : 'var(--loss)';
    const runningN = st.agents.filter((a) => !a.stopped).length;
    const rows = st.kind !== 'grid' ? [] : st.agents.filter((a) => (st.pos === 'running' ? !a.stopped : !!a.stopped)).map((a) => {
      const end = a.stopped || st.now;
      const sec = (end - a.created) / 1000;
      const fills = Math.floor(sec / 30);
      const gp = fills * (a.invest * a.lev / a.n) * a.pAvg;
      const fp = a.invest * a.lev * 0.003 * Math.sin(sec / 45);
      return {
        perp: a.market + '-PERP', lev: a.lev + 'x', src: a.src, time: stamp(a.created), invest: a.invest.toFixed(2) + ' USDC',
        range: a.lo + ' -\n' + a.hi, grids: String(a.n),
        gp: usd(gp), gpColor: col(gp), fp: usd(fp), fpColor: col(fp), tp: usd(gp + fp), tpColor: col(gp + fp),
        fills: String(fills), duration: dur(end - a.created),
        status: a.stopped ? 'Stopped' : 'Working', statusColor: a.stopped ? 'var(--ink-3)' : 'var(--profit)', running: !a.stopped,
        stop: () => this.setState({ agents: st.agents.map((x) => (x.uid === a.uid ? Object.assign({}, x, { stopped: Date.now() }) : x)) })
      };
    });
    const hasRunning = runningN > 0;
    const kinds = [['carry', 'Arbitrage'], ['grid', 'Grid (' + runningN + ')'], ['regime', 'Regime'], ['dca', 'Futures DCA']].map(([k, label]) => ({ label, cls: tab(st.kind === k), pick: () => this.setState({ kind: k }) }));
    const posTabs = [['running', 'Running'], ['history', 'History']].map(([k, label]) => ({ label, cls: 'sol-pill' + (st.pos === k ? ' sol-pill--on' : ''), pick: () => this.setState({ pos: k }) }));
    const discoverApr = { SOL: '+9.7%', BTC: '+8.1%', ETH: '+8.9%', HYPE: '+12.3%' };
    const discover = ['SOL', 'BTC', 'ETH', 'HYPE'].filter((k) => k !== id).slice(0, 3).map((k) => ({
      name: k + '-PERP Grid', coin: COIN[k], apr: discoverApr[k], win: distOf('mid').win + '%', runtime: '1-2 mo',
      pick: () => this.setState(Object.assign({ market: k, mode: 'manual', preset: 'mid', lev: 1, amount: '100' }, fillManual('mid', k)))
    }));

    const canCreate = amtOk && !!G && (isAi || !rangeHint) && !hasRunning;
    const create = () => {
      if (!canCreate) return;
      const now = Date.now();
      const agent = { uid: now, market: id, invest: amt, lev, n: G.n, lo: fmtP(G.lo), hi: fmtP(G.hi), pAvg: G.pAvg, src: isAi ? 'AI' : 'Manual', created: now, stopped: null };
      this.setState({ agents: [agent].concat(st.agents), pos: 'running', kind: 'grid', now, toast: id + '-PERP Grid is running with ' + amt.toFixed(2) + ' USDC, ' + G.n + ' grids.' });
      clearTimeout(this.toastT);
      this.toastT = setTimeout(() => this.setState({ toast: '' }), 3000);
    };

    const clampW = (w) => Math.max(320, Math.min(620, w));
    const clampH = (h) => Math.max(260, Math.min(totalH - 220, h));
    const inCls = (bad) => 'fl-input fl-input--with-suffix' + (bad ? ' fl-input--invalid' : '');
    return {
      xl, m, stats, rootStyle, termStyle, chartStyle, posStyle, sideStyle,
      chartTabs, tfs, ch, bt, presetPills,
      isChart: st.chart === 'chart', isBacktest: st.chart === 'backtest',
      kinds, posTabs, discover,
      rows, hasRows: rows.length > 0, noRows: rows.length === 0, hasRunning,
      marketOpts: ['SOL', 'BTC', 'ETH', 'HYPE'].map((k) => ({ id: k })),
      setMarket: (e) => { const k = e.target.value; const pre = st.mode === 'ai' ? REC[k] : st.preset; this.setState(Object.assign({ market: k, preset: pre, lev: k === 'HYPE' ? Math.min(st.lev, 3) : st.lev }, fillManual(pre, k))); },
      modeTabs, isAi, isManual: !isAi,
      askPh: 'e.g. ' + id + ' stays sideways for a month', prompt: st.prompt,
      setPrompt: (e) => this.setState({ prompt: e.target.value }),
      askKey: (e) => { if (e.key === 'Enter') ask(); }, ask,
      hasAiNote: !!st.aiNote, aiNote: st.aiNote,
      presetBtns, ai, more, quick,
      aiIntro: 'I read trend, volatility and funding on ' + id + '-PERP and pick the grid setup that held up best in backtests. Code sets every price. You only enter the amount.',
      showDetails: st.details, toggleDetails: () => this.setState({ details: !st.details }), detailsChevron: st.details ? 'transform: rotate(180deg)' : '',
      aiCreateStyle: 'height: 44px; background: var(--brand); color: var(--ink-inverse); font-weight: 600',
      editManual: () => this.setState(Object.assign({ mode: 'manual', lev: 1 }, fillManual(st.preset))),
      autoFill: () => this.setState(fillManual(st.preset)),
      lower: st.lower, upper: st.upper, grids: st.grids,
      loCls: inCls(!!rangeHint && rangeHint !== 'Grids: 2 to 100'), hiCls: inCls(!!rangeHint && rangeHint !== 'Grids: 2 to 100'), gridsCls: inCls(rangeHint === 'Grids: 2 to 100'),
      setLower: (e) => this.setState({ lower: e.target.value }),
      setUpper: (e) => this.setState({ upper: e.target.value }),
      setGrids: (e) => this.setState({ grids: e.target.value }),
      rangeBad: !!rangeHint, rangeHint, rangeWarn, rangeWarnText: 'Price ' + fmtP(d.price) + ' is outside the range. Orders sit on one side until price enters.',
      geoBtns, levBtns, manual,
      investLabel: isAi ? 'Investment' : '4. Investment',
      amount: st.amount, pct, fillStyle, knobStyle, stops, sums,
      amtCls: inCls(!!amtHint), amtBad: !!amtHint, amtHint,
      setAmount: (e) => this.setState({ amount: e.target.value }),
      setPct: (e) => this.setState({ amount: String(Math.round(AVAIL * Number(e.target.value) / 100)) }),
      showAdv: st.adv, toggleAdv: () => this.setState({ adv: !st.adv }), advChevron: st.adv ? 'transform: rotate(180deg)' : '',
      trigOn: st.trigOn, toggleTrig: () => this.setState({ trigOn: !st.trigOn, trigger: st.trigger || raw(d.price) }),
      trigger: st.trigger, setTrigger: (e) => this.setState({ trigger: e.target.value }),
      create, createOff: !canCreate, createLabel: hasRunning ? 'Agent running' : 'Create',
      showToast: !!st.toast, toastText: st.toast,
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
<style dangerouslySetInnerHTML={{ __html: "\nbody{margin:0;background:#15191d}\na:not(.fl-btn){color:#86dc57}a:not(.fl-btn):hover{color:#9ce676}\n.fl-btn{transition:background-color 140ms,box-shadow 160ms,transform 160ms,filter 140ms,color 140ms}\na.fl-btn--primary,a.fl-btn--primary:hover,a.fl-btn--primary:visited{color:var(--action-primary-fg)}\n.fl-btn--primary:hover:not(:disabled){background:#9ce676;box-shadow:0 0 0 3px rgb(134 220 87 / 0.18),0 8px 22px -8px rgb(134 220 87 / 0.65);transform:translateY(-1px)}\n.fl-btn--lg.fl-btn--block:not(.fl-btn--primary):not(.fl-btn--secondary):hover:not(:disabled){filter:brightness(1.1);box-shadow:0 8px 22px -10px rgb(0 0 0 / 0.7);transform:translateY(-1px)}\n.fl-btn:active:not(:disabled){transform:none;box-shadow:none;filter:none}\n.fl-btn--secondary:hover:not(:disabled){border-color:var(--ink-3)}\n.cd-split{background:transparent;border:none;padding:0;transition:background-color 130ms}\n.cd-split:hover,.cd-split:focus-visible{background:rgb(134 220 87 / 0.35);outline:none}\n.gc-link{border:none;background:none;padding:0;cursor:pointer;font:500 12px/1 var(--font-sans);color:#86dc57}\n.gc-link:hover{color:#9ce676}\n@media (max-width:960px){.cd-term{grid-template-columns:1fr !important}.cd-split{display:none}.cd-side{border-left:none !important;border-top:1px solid rgb(255 255 255 / 0.07)}}\n" }} />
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
<div style={{ position: "relative", zIndex: "30", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px 28px", padding: "10px 20px", borderBottom: "1px solid var(--line-1)", whiteSpace: "nowrap" }}>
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
<div style={{ position: "relative", display: "flex", flexDirection: "column", gap: "5px" }}>
{" "}
<span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
<span style={{ font: "700 15px/1 var(--font-sans)" }}>
{v.m.id}{"-PERP"}
</span>
<span className="sol-tag" style={{ height: "17px", padding: "0 5px", fontSize: "10px", color: "#FFFFFF", backgroundColor: "#3A3F43" }}>
{"Perp"}
</span>
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ color: "var(--ink-3)" }}>
<path d="M7 10l5 5 5-5" />
</svg>
</span>
{" "}
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"Futures Grid · Phoenix"}
</span>
{" "}
<AgentMarketMenu current={v.m.id} onPick={(k) => v.setMarket({ target: { value: k } })} />
{" "}
</div>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
{" "}
<span style={{ font: "700 17px/1 var(--font-sans)", color: "var(--loss)" }}>
{v.m.price}
</span>
{" "}
<span style={{ fontSize: "11px", color: "var(--loss)" }}>
{v.m.change}
</span>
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
<section aria-label="Chart" style={css(v.chartStyle)}>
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
<div style={{ display: "flex", flexDirection: "column", flex: "1", minHeight: "0" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "4px", padding: "8px 12px" }}>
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
<span style={{ display: "flex", alignItems: "center", gap: "14px", fontSize: "11px", color: "var(--ink-3)" }}>
{" "}
<span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
<span style={{ width: "14px", height: "8px", borderRadius: "2px", background: "rgb(134 220 87 / 0.16)", border: "1px solid rgb(134 220 87 / 0.5)" }} />
{"Grid range"}
</span>
{" "}
<span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
<span style={{ width: "14px", height: "0", borderTop: "1px dashed var(--loss)" }} />
{"Stop-loss"}
</span>
{" "}
</span>
{" "}
</div>
{" "}
<div style={{ padding: "0 12px 4px", fontSize: "11px", color: "var(--ink-3)" }}>
{"O "}
<span style={{ color: "var(--loss)" }}>
{v.ch.o}
</span>
{" H "}
<span style={{ color: "var(--loss)" }}>
{v.ch.h}
</span>
{" L "}
<span style={{ color: "var(--loss)" }}>
{v.ch.l}
</span>
{" C "}
<span style={{ color: "var(--loss)" }}>
{v.ch.c}
</span>
</div>
{" "}
<div style={{ position: "relative", flex: "1", minHeight: "0" }}>
{" "}
{(v.ch.y || []).map((y, __i0) => (<React.Fragment key={__i0}>
{" "}
<div style={css(y.line)} />
{" "}
<span style={css(y.label)}>
{y.text}
</span>
{" "}
</React.Fragment>))}
{" "}
<div style={{ position: "absolute", left: "10px", right: "66px", top: "8px", bottom: "26px" }}>
{" "}
{v.ch.hasGrid ? (<>
{" "}
<div style={css(v.ch.band)} />
{" "}
{(v.ch.lines || []).map((g, __i0) => (<React.Fragment key={__i0}>
<div style={css(g)} />
</React.Fragment>))}
{" "}
<div style={css(v.ch.slLo)} />
{" "}
<div style={css(v.ch.slHi)} />
{" "}
</>) : null}
{" "}
<div style={{ position: "absolute", inset: "0", display: "flex", gap: "1px" }}>
{" "}
{(v.ch.candles || []).map((c, __i0) => (<React.Fragment key={__i0}>
{" "}
<div style={{ position: "relative", flex: "1", minWidth: "0" }}>
<div style={css(c.wick)} />
<div style={css(c.body)} />
</div>
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
</div>
{" "}
{v.ch.hasGrid ? (<>
{" "}
{(v.ch.tags || []).map((t, __i0) => (<React.Fragment key={__i0}>
<span style={css(t.style)}>
{t.text}
</span>
</React.Fragment>))}
{" "}
</>) : null}
{" "}
<div style={css(v.ch.lastLine)} />
{" "}
<span style={css(v.ch.lastTag)}>
{v.m.price}
</span>
{" "}
<div style={{ position: "absolute", left: "10px", right: "66px", bottom: "6px", display: "flex", justifyContent: "space-between", fontSize: "10px", color: "var(--ink-3)" }}>
<span>
{v.xl[0]}
</span>
<span>
{v.xl[1]}
</span>
<span>
{v.xl[2]}
</span>
<span>
{v.xl[3]}
</span>
</div>
{" "}
</div>
{" "}
</div>
{" "}
</>) : null}
{" "}
{v.isBacktest ? (<>
{" "}
<div style={{ display: "flex", flexDirection: "column", flex: "1", minHeight: "0" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "4px", padding: "8px 12px" }}>
{" "}
{(v.presetPills || []).map((p, __i0) => (<React.Fragment key={__i0}>
{" "}
<button type="button" className={p.cls} onClick={p.pick} style={{ height: "26px", fontSize: "12px" }}>
{p.label}
</button>
{" "}
</React.Fragment>))}
{" "}
<span style={{ flex: "1" }} />
{" "}
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{v.bt.caption}
</span>
{" "}
</div>
{" "}
<div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "8px", padding: "6px 16px 10px" }}>
{" "}
{(v.bt.stats || []).map((s, __i0) => (<React.Fragment key={__i0}>
{" "}
<span style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{s.label}
</span>
<span style={{ font: "700 16px/1 var(--font-sans)", color: s.color }}>
{s.value}
</span>
</span>
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
<div style={{ position: "relative", flex: "1", minHeight: "0" }}>
{" "}
<div style={{ position: "absolute", left: "16px", right: "16px", top: "8px", bottom: "26px", display: "flex", alignItems: "flex-end", gap: "3px", borderBottom: "1px solid var(--line-2)" }}>
{" "}
{(v.bt.bins || []).map((b, __i0) => (<React.Fragment key={__i0}>
{" "}
<div title={b.tip} style={css(b.style)} />
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
<div style={{ position: "absolute", left: "16px", right: "16px", bottom: "6px", display: "flex", justifyContent: "space-between", fontSize: "10px", color: "var(--ink-3)" }}>
<span>
{"-24%"}
</span>
<span>
{"-12%"}
</span>
<span>
{"0%"}
</span>
<span>
{"+12%"}
</span>
</div>
{" "}
</div>
{" "}
</div>
{" "}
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
<table style={{ width: "100%", minWidth: "1120px", borderCollapse: "collapse", fontSize: "12px" }}>
<thead>
<tr style={{ color: "var(--ink-3)", textAlign: "left" }}>
<th style={{ padding: "10px 16px", fontWeight: "500" }}>
{"Portfolio"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Time"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Investment"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Price range"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Grids"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Grid profit"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Floating PnL"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Total PnL"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Matched trades"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Duration"}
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
<span style={{ fontWeight: "600" }}>
{r.perp}
</span>
<span className="sol-tag" style={{ height: "17px", padding: "0 5px", fontSize: "10px", color: "#FFFFFF", backgroundColor: "#3A3F43" }}>
{"Perp"}
</span>
<span className="sol-tag" style={{ height: "17px", padding: "0 5px", fontSize: "10px", color: "#FFFFFF", backgroundColor: "#3A3F43" }}>
{r.lev}
</span>
</span>
{" "}
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"Grid · Neutral · "}{r.src}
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
{r.range}
</td>
<td style={{ padding: "12px" }}>
{r.grids}
</td>
<td style={{ padding: "12px", color: r.gpColor }}>
{r.gp}
</td>
<td style={{ padding: "12px", color: r.fpColor }}>
{r.fp}
</td>
<td style={{ padding: "12px", fontWeight: "600", color: r.tpColor }}>
{r.tp}
</td>
<td style={{ padding: "12px" }}>
{r.fills}
</td>
<td style={{ padding: "12px" }}>
{r.duration}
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
<div style={{ flex: "1", minHeight: "0", overflow: "auto", display: "flex", flexDirection: "column", alignItems: "center", padding: "12px 16px 20px" }}>
{" "}
<span style={{ fontSize: "12px", color: "var(--ink-3)" }}>
{"No bots found"}
</span>
{" "}
<span style={{ font: "600 14px/1.3 var(--font-sans)", marginTop: "14px" }}>
{"You may be interested in"}
</span>
{" "}
<div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "12px", marginTop: "14px" }}>
{" "}
{(v.discover || []).map((d, __i0) => (<React.Fragment key={__i0}>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "260px", padding: "14px", border: "1px solid var(--line-2)", borderRadius: "10px", background: "var(--raised)" }}>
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
{"Grid · Neutral · 1x"}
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
{"Backtest APR"}
</span>
<span style={{ font: "600 15px/1 var(--font-sans)", color: "var(--profit)" }}>
{d.apr}
</span>
</span>
{" "}
<span style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"Win rate"}
</span>
<span style={{ font: "600 15px/1 var(--font-sans)" }}>
{d.win}
</span>
</span>
{" "}
<span style={{ display: "flex", flexDirection: "column", gap: "5px", alignItems: "flex-end" }}>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"Runtime"}
</span>
<span style={{ font: "600 15px/1 var(--font-sans)" }}>
{d.runtime}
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
<aside className="cd-side" aria-label="Grid settings" style={css(v.sideStyle)}>
{" "}
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", padding: "14px 18px 0" }}>
{" "}
<span style={{ display: "flex", alignItems: "center", gap: "8px", font: "700 16px/1 var(--font-sans)" }}>
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M4.9 6.6h14.2" />
<path d="M4.9 17.4h14.2" />
<path d="M6.1 13.6 10.1 9.6 13.8 13.3 17.7 9.6" />
</svg>
{"Futures Grid"}
</span>
{" "}
<button type="button" className="fl-btn fl-btn--secondary fl-btn--sm" style={{ borderRadius: "999px", backgroundColor: "#3A3F43" }} onClick={v.toggleGuide}>
{"Quick guide"}
</button>
{" "}
</div>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "22px", padding: "0 18px", marginTop: "10px", borderBottom: "1px solid var(--line-1)" }}>
{" "}
{(v.modeTabs || []).map((t, __i0) => (<React.Fragment key={__i0}>
{" "}
<button type="button" className={t.cls} onClick={t.pick} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
{t.label}
</button>
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "18px", padding: "16px 18px 22px" }}>
{" "}
{v.showGuide ? (<>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "6px", padding: "12px 14px", borderRadius: "10px", background: "var(--surface-sunken)", fontSize: "13px", lineHeight: "1.45", color: "var(--ink-2)" }}>
{" "}
<span>
{"1. Set a price range and the number of grids."}
</span>
{" "}
<span>
{"2. The agent places buy orders below price, sell orders above."}
</span>
{" "}
<span>
{"3. Each filled pair earns one grid step."}
</span>
{" "}
<span>
{"4. Price leaves the range by 2 steps: the agent closes everything."}
</span>
{" "}
</div>
{" "}
</>) : null}
{" "}
{v.isAi ? (<>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
{" "}
<div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
{" "}
<span style={{ flex: "0 0 auto", display: "flex", alignItems: "center", justifyContent: "center", width: "26px", height: "26px", borderRadius: "8px", background: "var(--raised-3)" }}>
<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M12 3.5l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z" />
<path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
</svg>
</span>
{" "}
<span style={{ fontSize: "13px", lineHeight: "1.5", color: "var(--ink-2)" }}>
{v.aiIntro}
</span>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "14px", padding: "16px", border: "1px solid var(--line-2)", borderRadius: "12px", background: "var(--raised)" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
{" "}
<span style={{ font: "700 15px/1.2 var(--font-sans)" }}>
{v.ai.title}
</span>
{" "}
<span className="sol-tag" style={css(v.ai.levStyle)}>
{v.ai.lev}
</span>
{" "}
<span style={{ flex: "1" }} />
{" "}
{v.ai.isPick ? (<>
<span className="sol-tag" style={{ height: "18px", padding: "0 6px", fontSize: "10px", background: "rgb(134 220 87 / 0.14)", color: "#86dc57" }}>
{"AI pick"}
</span>
</>) : null}
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
{" "}
<span style={{ font: "600 13px/1 var(--font-sans)" }}>
{"Backtest"}
</span>
{" "}
<div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "8px" }}>
{" "}
<span style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
<span className="sol-dotted" style={{ alignSelf: "flex-start", fontSize: "11px", color: "var(--ink-3)" }}>
{"Backtested APR"}
</span>
<span style={{ font: "700 26px/1 var(--font-sans)", color: "var(--profit)" }}>
{v.ai.apr}
</span>
</span>
{" "}
<span style={{ display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-end" }}>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{v.ai.runtimeLabel}
</span>
<span style={{ font: "600 15px/1 var(--font-sans)" }}>
{v.ai.runtime}
</span>
</span>
{" "}
</div>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
{" "}
<label htmlFor="aiamt" style={{ font: "600 13px/1 var(--font-sans)" }}>
{"Investment"}
</label>
{" "}
<div className="fl-input-wrap">
{" "}
<input id="aiamt" className={v.amtCls} inputMode="decimal" placeholder="> 50" value={v.amount} onChange={v.setAmount} style={{ height: "42px", borderColor: "transparent", background: "var(--raised-3)" }} />
{" "}
<span className="fl-input__affix fl-input__affix--suffix" style={{ color: "var(--ink-1)", fontWeight: "600" }}>
{"USDC"}
</span>
{" "}
</div>
{" "}
<div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "6px" }}>
{" "}
{(v.quick || []).map((q, __i0) => (<React.Fragment key={__i0}>
<button type="button" onClick={q.pick} style={css(q.style)}>
{q.label}
</button>
</React.Fragment>))}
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
</div>
{" "}
<span style={{ fontSize: "11px", lineHeight: "1.5", color: "var(--ink-3)" }}>
{"Backtested on past data with this amount and setup. History, not a forecast."}
</span>
{" "}
<button type="button" onClick={v.toggleDetails} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0", border: "none", background: "none", cursor: "pointer", color: "var(--ink-1)", font: "600 13px/1 var(--font-sans)" }}>
{"Details"}
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={css(v.detailsChevron)}>
<path d="M7 10l5 5 5-5" />
</svg>
</button>
{" "}
{v.showDetails ? (<>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
{" "}
<div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px", padding: "12px", borderRadius: "8px", background: "var(--raised-2)" }}>
{" "}
{(v.ai.dist || []).map((s, __i0) => (<React.Fragment key={__i0}>
{" "}
<span style={css(s.cell)}>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{s.label}
</span>
<span style={{ font: "600 14px/1 var(--font-sans)", color: s.color }}>
{s.value}
</span>
</span>
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
{" "}
{(v.ai.rows || []).map((r, __i0) => (<React.Fragment key={__i0}>
{" "}
<div style={{ display: "flex", justifyContent: "space-between", gap: "8px", fontSize: "12px" }}>
<span style={{ color: "var(--ink-3)" }}>
{r.label}
</span>
<span style={{ fontWeight: "600", color: r.color }}>
{r.value}
</span>
</div>
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
<button type="button" className="gc-link" onClick={v.editManual} style={{ alignSelf: "flex-start" }}>
{"Edit in Manual"}
</button>
{" "}
</div>
{" "}
</>) : null}
{" "}
<button type="button" className="fl-btn fl-btn--lg fl-btn--block" disabled={!!(v.createOff) && v.createOff !== 'false'} onClick={v.create} style={css(v.aiCreateStyle)}>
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
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
{" "}
<span style={{ fontSize: "13px", color: "var(--ink-2)" }}>
{"Want another setup? Pick one below."}
</span>
{" "}
<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
{" "}
{(v.more || []).map((x, __i0) => (<React.Fragment key={__i0}>
{" "}
<button type="button" onClick={x.pick} style={{ display: "flex", flexDirection: "column", gap: "10px", padding: "14px", border: "1px solid var(--line-2)", borderRadius: "12px", background: "var(--raised)", color: "var(--ink-1)", textAlign: "left", cursor: "pointer" }}>
{" "}
<span style={{ font: "700 13px/1.25 var(--font-sans)" }}>
{x.title}
</span>
{" "}
<span style={{ fontSize: "12px", color: "var(--ink-3)" }}>
{"Backtested APR "}
<span style={{ color: "var(--profit)", fontWeight: "600" }}>
{x.apr}
</span>
</span>
{" "}
<span style={{ fontSize: "12px", color: "var(--ink-3)" }}>
{x.runtimeLabel}{" "}
<span style={{ color: "var(--ink-1)", fontWeight: "600" }}>
{x.runtime}
</span>
</span>
{" "}
</button>
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
</div>
{" "}
</div>
{" "}
</>) : null}
{" "}
{v.isManual ? (<>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
{" "}
<span style={{ font: "600 14px/1 var(--font-sans)" }}>
{"1. Price range"}
</span>
{" "}
<button type="button" className="gc-link" onClick={v.autoFill} style={{ display: "flex", alignItems: "center", gap: "5px" }}>
<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M12 3.5l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z" />
<path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
</svg>
{"AI auto-fill"}
</button>
{" "}
</div>
{" "}
<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
{" "}
<div className="fl-input-wrap">
<input className={v.loCls} aria-label="Lower price" inputMode="decimal" placeholder="Lower" value={v.lower} onChange={v.setLower} style={{ borderColor: "transparent", background: "var(--raised-3)" }} />
<span className="fl-input__affix fl-input__affix--suffix" style={{ fontSize: "11px" }}>
{"Lower"}
</span>
</div>
{" "}
<div className="fl-input-wrap">
<input className={v.hiCls} aria-label="Upper price" inputMode="decimal" placeholder="Upper" value={v.upper} onChange={v.setUpper} style={{ borderColor: "transparent", background: "var(--raised-3)" }} />
<span className="fl-input__affix fl-input__affix--suffix" style={{ fontSize: "11px" }}>
{"Upper"}
</span>
</div>
{" "}
</div>
{" "}
{v.rangeBad ? (<>
<span className="fl-field__hint fl-field__hint--error">
{v.rangeHint}
</span>
</>) : null}
{" "}
{v.rangeWarn ? (<>
<span style={{ fontSize: "12px", color: "var(--warn, #f5b941)" }}>
{v.rangeWarnText}
</span>
</>) : null}
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
{" "}
<label htmlFor="grids" style={{ font: "600 14px/1 var(--font-sans)" }}>
{"2. Number of grids"}
</label>
{" "}
<div role="radiogroup" aria-label="Grid type" style={{ display: "flex", gap: "2px", padding: "2px", borderRadius: "7px", background: "var(--raised-3)" }}>
{" "}
{(v.geoBtns || []).map((g, __i0) => (<React.Fragment key={__i0}>
<button type="button" role="radio" aria-checked={g.on} onClick={g.pick} style={css(g.style)}>
{g.label}
</button>
</React.Fragment>))}
{" "}
</div>
{" "}
</div>
{" "}
<div className="fl-input-wrap">
<input id="grids" className={v.gridsCls} inputMode="numeric" value={v.grids} onChange={v.setGrids} style={{ borderColor: "transparent", background: "var(--raised-3)" }} />
<span className="fl-input__affix fl-input__affix--suffix" style={{ fontSize: "11px" }}>
{"2 - 100"}
</span>
</div>
{" "}
<div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
<span className="sol-dotted" style={{ color: "var(--ink-3)" }}>
{"Profit per grid (after fees)"}
</span>
<span style={{ fontWeight: "600", color: "var(--profit)" }}>
{v.manual.profit}
</span>
</div>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
{" "}
<span style={{ font: "600 14px/1 var(--font-sans)" }}>
{"3. Leverage"}
</span>
{" "}
<div role="radiogroup" aria-label="Leverage" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "6px" }}>
{" "}
{(v.levBtns || []).map((l, __i0) => (<React.Fragment key={__i0}>
<button type="button" role="radio" aria-checked={l.on} onClick={l.pick} style={css(l.style)}>
{l.label}
</button>
</React.Fragment>))}
{" "}
</div>
{" "}
</div>
{" "}
</div>
{" "}
</>) : null}
{" "}
{v.isManual ? (<>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
{" "}
<label htmlFor="amt" style={{ font: "600 14px/1 var(--font-sans)" }}>
{v.investLabel}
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
{(v.sums || []).map((s, __i0) => (<React.Fragment key={__i0}>
{" "}
<div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
<span className={s.cls} style={{ color: "var(--ink-3)" }}>
{s.label}
</span>
<span style={{ fontWeight: "600" }}>
{s.value}
</span>
</div>
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
</>) : null}
{" "}
{v.isManual ? (<>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "12px 14px", borderRadius: "10px", background: "var(--raised-2)" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
<span style={{ display: "flex", alignItems: "center", gap: "6px", font: "600 13px/1 var(--font-sans)" }}>
<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<rect x="5.5" y="10.5" width="13" height="9" rx="2" />
<path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
</svg>
{"Stop-loss"}
</span>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"Always on"}
</span>
</div>
{" "}
<div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
<span style={{ color: "var(--ink-3)" }}>
{"Below"}
</span>
<span style={{ fontWeight: "600", color: "var(--loss)" }}>
{v.manual.slLo}
</span>
</div>
{" "}
<div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
<span style={{ color: "var(--ink-3)" }}>
{"Above"}
</span>
<span style={{ fontWeight: "600", color: "var(--loss)" }}>
{v.manual.slHi}
</span>
</div>
{" "}
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"2 grid steps outside the range. Closes all positions."}
</span>
{" "}
</div>
{" "}
<button type="button" onClick={v.toggleAdv} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0", border: "none", background: "none", cursor: "pointer", color: "var(--ink-1)", font: "600 13px/1 var(--font-sans)" }}>
{"Advanced"}
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={css(v.advChevron)}>
<path d="M7 10l5 5 5-5" />
</svg>
</button>
{" "}
{v.showAdv ? (<>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
{" "}
<label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", cursor: "pointer" }}>
<input type="checkbox" checked={!!(v.trigOn) && v.trigOn !== 'false'} onChange={v.toggleTrig} style={{ width: "15px", height: "15px", accentColor: "#86dc57", margin: "0" }} />
<span className="sol-dotted">
{"Start at price"}
</span>
</label>
{" "}
{v.trigOn ? (<>
{" "}
<div className="fl-input-wrap">
<input className="fl-input fl-input--with-suffix" aria-label="Start price" inputMode="decimal" value={v.trigger} onChange={v.setTrigger} style={{ borderColor: "transparent", background: "var(--raised-3)" }} />
<span className="fl-input__affix fl-input__affix--suffix" style={{ color: "var(--ink-1)", fontWeight: "600" }}>
{"USDC"}
</span>
</div>
{" "}
</>) : null}
{" "}
<div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
<span className="sol-dotted" style={{ color: "var(--ink-3)" }}>
{"Order type"}
</span>
<span style={{ fontWeight: "600" }}>
{"Post-only limit · 0.5 bps"}
</span>
</div>
{" "}
</div>
{" "}
</>) : null}
{" "}
</div>
{" "}
</>) : null}
{" "}
{v.isManual ? (<>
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
{"Agent created"}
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
