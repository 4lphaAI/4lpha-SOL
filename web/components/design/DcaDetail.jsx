"use client";
// Generated from the Claude Design export "DcaDetail.dc.html" (2026-12-05) by dc2jsx.
// Hand-edited after generation: the chart and the header stats read live Phoenix data through
// /api/market. Backtest figures, presets and agent rows are still placeholders.
/* eslint-disable */
import React from "react";
import { DCLogic, css } from "./runtime";
import WalletButton from "../wallet/WalletButton";
import AgentMarketMenu from "../market/AgentMarketMenu";
import { subscribeTickers, subscribeCandles, subscribeFunding, designTf, designBars, adx, fmtPrice, fmtUsdCompact, fmtPct, untilNextHour } from "../../lib/market/live";
import TickerScreen from "./Ticker";

export default class DcaDetailScreen extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { market: 'SOL', side: 'long', mode: 'ai', preset: 'balanced', step: '1.0', tp: '1.2', base: '20', dca: '15', n: '8', sl: '12', sm: '1.0', am: '1.0', lev: 2, reinvest: true, amount: '100', chart: 'chart', tf: '1H', kind: 'dca', pos: 'running', guide: false, adv: false, trigOn: false, trigger: '', prompt: '', aiNote: '', details: false, rightW: 400, topH: 520, drag: null, agents: [], now: Date.now(), toast: '' };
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
      const drift = i > 55 && i < 70 ? -0.006 : (i > 80 ? 0.002 : -0.0005);
      const o = p, c = o * (1 + drift + (rnd() - 0.5) * 0.016);
      raw.push({ o, c, h: Math.max(o, c) * (1 + rnd() * 0.006), l: Math.min(o, c) * (1 - rnd() * 0.006) });
      p = c;
    }
    const k = price / raw[raw.length - 1].c;
    this._c[key] = raw.map((r) => ({ o: r.o * k, h: r.h * k, l: r.l * k, c: r.c * k }));
    return this._c[key];
  }
  // PLACEHOLDER outcome sample (120 windows of 30 days) until a Futures DCA backtest exists in the plane.
  sample(key) {
    this._s = this._s || {};
    if (this._s[key]) return this._s[key];
    const P = { steady: { seed: 5, med: 1.1, sd: 1.6, tail: 9, stop: -15 }, balanced: { seed: 17, med: 1.6, sd: 2.4, tail: 10, stop: -13 }, active: { seed: 29, med: 1.9, sd: 3, tail: 8, stop: -9 } }[key];
    let s = P.seed;
    const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const xs = [];
    for (let i = 0; i < 120; i++) {
      let v = P.med + (r() + r() + r() - 1.5) * P.sd * 1.2;
      if (r() < 0.1) v = -(r() * P.tail + P.tail * 0.4);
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
    // Setups the AI can pick from. Prices and sizes are computed by code from these. APR and round time are PLACEHOLDER.
    const PRESETS = {
      steady: { title: 'Steady wide steps', label: 'Steady', sub: '1.5% · 6 orders', step: 1.5, tp: 1.5, n: 6, sm: 1.2, am: 1.0, lev: 1, sl: 15, apr: '+8.4%', cycle: '2-4 days' },
      balanced: { title: 'Balanced steps', label: 'Balanced', sub: '1% · 8 orders', step: 1.0, tp: 1.2, n: 8, sm: 1.0, am: 1.0, lev: 2, sl: 12, apr: '+13.1%', cycle: '1-2 days' },
      active: { title: 'Active tight steps', label: 'Active', sub: '0.5% · 10 orders', step: 0.5, tp: 0.8, n: 10, sm: 1.1, am: 1.0, lev: 2, sl: 8, apr: '+15.6%', cycle: '6-18 hours' }
    };
    // PLACEHOLDER: the setup the AI recommends per market. In the app the model picks one of these ids; code builds every number.
    const REC = { SOL: 'balanced', BTC: 'steady', ETH: 'balanced', HYPE: 'active' };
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
    const isLong = st.side === 'long';
    const fmtP = (v) => v >= 1000 ? Math.round(v).toLocaleString('en-US') : v.toFixed(2);
    const tone = (s) => s.charAt(0) === '-' ? 'var(--loss)' : 'var(--profit)';
    const pctS = (v, dp) => (v > 0 ? '+' : '') + v.toFixed(dp === undefined ? 1 : dp) + '%';
    const sideCol = isLong ? 'var(--profit)' : 'var(--loss)';
    const m = { id, coin: COIN[id], price: fmtP(d.price), change: liveChange };
    const stats = [
      { label: 'Mark', value: fmtP(d.price), color: 'var(--ink-1)' },
      { label: 'Index', value: fmtP(d.index), color: 'var(--ink-1)' },
      { label: 'Funding / Countdown', value: d.funding + ' / ' + untilNextHour(st.clock || Date.now()), color: tone(d.funding) },
      { label: '24h high', value: fmtP(d.hi), color: 'var(--ink-1)' },
      { label: '24h low', value: fmtP(d.lo), color: 'var(--ink-1)' },
      { label: '24h volume (USDC)', value: d.vol, color: 'var(--ink-1)' }
    ];

    // DCA plan (code, not the model): order prices, sizes, average entry, take profit, stop and liquidation.
    const planOf = (o) => {
      const { step, tp, base, dca, n, sm, am, lev, sl } = o;
      if (!(step > 0 && step <= 20 && tp > 0 && tp <= 50 && base >= 5 && dca >= 5 && n >= 1 && n <= 20 && Number.isInteger(n) && sm >= 1 && sm <= 3 && am >= 1 && am <= 3 && sl > 0 && sl <= 60)) return null;
      const dir = isLong ? -1 : 1;
      const levels = [{ p: d.price, m: base }];
      let off = 0, s = step / 100, mm = dca;
      for (let i = 1; i <= n; i++) { off += s; levels.push({ p: d.price * (1 + dir * off), m: mm }); s *= sm; mm *= am; }
      if (levels.some((l) => !(l.p > 0))) return null;
      const margin = levels.reduce((a, l) => a + l.m, 0);
      const Q = levels.reduce((a, l) => a + l.m * lev / l.p, 0);
      const avg = margin * lev / Q;
      const last = levels[n].p;
      const sl$ = avg * (1 + dir * sl / 100);
      return {
        levels, margin, Q, avg, last, n, lev,
        tpFirst: d.price * (1 - dir * tp / 100), tpFull: avg * (1 - dir * tp / 100), sl: sl$,
        slBeforeLast: isLong ? sl$ >= last : sl$ <= last,
        liq: (lev > 1 || !isLong) ? margin * (isLong ? lev - 0.98 : lev + 0.98) / Q : null,
        cover: off * 100
      };
    };
    const isAi = st.mode === 'ai';
    const pk = PRESETS[st.preset];
    const amt = parseFloat(st.amount);
    const amtOk = isFinite(amt) && amt >= 50 && amt <= AVAIL;
    const aiSplit = (total, p) => { const base = total * 0.2; return { base, dca: total * 0.8 / p.n }; };
    const aiSz = aiSplit(amtOk ? amt : 100, pk);
    const aiPlan = planOf({ step: pk.step, tp: pk.tp, base: aiSz.base, dca: aiSz.dca, n: pk.n, sm: pk.sm, am: pk.am, lev: pk.lev, sl: pk.sl });
    const num = (k) => parseFloat(st[k]);
    const manIn = { step: num('step'), tp: num('tp'), base: num('base'), dca: num('dca'), n: Number(st.n), sm: num('sm'), am: num('am'), lev: st.lev, sl: num('sl') };
    const manPlan = planOf(manIn);
    const P = isAi ? aiPlan : manPlan;

    // Manual validation
    const bad = {
      step: !(manIn.step > 0 && manIn.step <= 20), tp: !(manIn.tp > 0 && manIn.tp <= 50), base: !(manIn.base >= 5), dca: !(manIn.dca >= 5),
      n: !(Number.isInteger(manIn.n) && manIn.n >= 1 && manIn.n <= 20), sl: !(manIn.sl > 0 && manIn.sl <= 60), sm: !(manIn.sm >= 1 && manIn.sm <= 3), am: !(manIn.am >= 1 && manIn.am <= 3)
    };
    const HINTS = { step: 'Step: 0.1% to 20%', tp: 'Take profit: up to 50%', base: 'Base order: at least 5 USDC', dca: 'DCA order: at least 5 USDC', n: 'Max DCA orders: 1 to 20', sl: 'Stop-loss: up to 60%', sm: 'Step multiplier: 1 to 3', am: 'Amount multiplier: 1 to 3' };
    let manHint = Object.keys(bad).filter((k) => bad[k]).map((k) => HINTS[k])[0] || '';
    if (!manHint && manPlan && manPlan.margin > AVAIL) manHint = 'Needs ' + manPlan.margin.toFixed(2) + ' USDC, above your available balance';
    const fld = (k) => ({ v: st[k], cls: 'dc-field' + (bad[k] ? ' dc-field--bad' : ''), set: (e) => this.setState({ [k]: e.target.value }) });
    const f = { step: fld('step'), tp: fld('tp'), base: fld('base'), dca: fld('dca'), n: fld('n'), sl: fld('sl'), sm: fld('sm'), am: fld('am') };

    // Layout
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

    // Chart with the DCA plan drawn on it
    const cs = designBars(realBars, 90) || this.series('dca' + id, 13, d.price);
    let top = -Infinity, bot = Infinity;
    cs.forEach((c) => { top = Math.max(top, c.h); bot = Math.min(bot, c.l); });
    if (P) { [P.sl, P.tpFirst, P.last].forEach((v) => { top = Math.max(top, v); bot = Math.min(bot, v); }); }
    const padR = (top - bot) * 0.05; top += padR; bot = Math.max(0, bot - padR);
    const R = top - bot;
    const at = (v) => ((top - v) / R * 100).toFixed(2) + '%';
    const frac = (v) => ((top - v) / R).toFixed(4);
    const last = cs[cs.length - 1];
    const zoneRgb = isLong ? '47 212 140' : '229 72 77';
    const yGrid = [0, 1, 2, 3, 4].map((i) => {
      const fr = i / 4;
      return { line: 'position: absolute; left: 10px; right: 66px; height: 1px; background: rgb(255 255 255 / 0.05); top: calc(8px + (100% - 34px) * ' + fr + ')', label: 'position: absolute; right: 8px; font-size: 10px; color: var(--ink-3); top: calc(2px + (100% - 34px) * ' + fr + ')', text: fmtP(top - R * fr) };
    });
    const tagAt = (v, text, bg, fg) => ({ text, style: 'position: absolute; right: 4px; padding: 3px 5px; border-radius: 3px; font: 600 10px/1 var(--font-sans); white-space: nowrap; color: ' + fg + '; background: ' + bg + '; top: calc(1px + (100% - 34px) * ' + frac(v) + ')' });
    const hl = (v, css) => 'position: absolute; left: 0; right: 0; height: 0; border-top: ' + css + '; top: ' + at(v);
    const ch = {
      o: fmtP(last.o), h: fmtP(last.h), l: fmtP(last.l), c: fmtP(last.c), y: yGrid, hasPlan: !!P,
      legendZone: 'width: 14px; height: 8px; border-radius: 2px; background: rgb(' + zoneRgb + ' / 0.18); border: 1px solid rgb(' + zoneRgb + ' / 0.6)',
      lastText: P ? 'DCA #' + P.n : '', zone: '', lines: [], tpLine: '', slLine: '', lastBox: '', tags: [],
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
    if (P) {
      const zTop = isLong ? d.price : P.last, zBot = isLong ? P.last : d.price;
      ch.zone = 'position: absolute; left: 62%; right: 0; background: repeating-linear-gradient(0deg, rgb(' + zoneRgb + ' / 0.16) 0 1px, transparent 1px 4px); top: ' + at(zTop) + '; height: ' + ((zTop - zBot) / R * 100).toFixed(2) + '%';
      ch.lines = P.levels.slice(1).map((l) => 'position: absolute; left: 62%; right: 0; height: 0; border-top: 1px dashed rgb(' + zoneRgb + ' / 0.7); top: ' + at(l.p));
      ch.tpLine = hl(P.tpFirst, '1.5px dashed var(--profit)');
      ch.slLine = hl(P.sl, '1.5px dashed var(--loss)');
      ch.lastBox = 'position: absolute; left: calc(62% - 64px); padding: 4px 6px; border-radius: 4px; font: 600 10px/1 var(--font-sans); white-space: nowrap; color: #FFFFFF; background: rgb(' + zoneRgb + ' / 0.85); top: calc(' + at(P.last) + ' - 9px)';
      ch.tags = [tagAt(P.tpFirst, 'TP ' + fmtP(P.tpFirst), 'var(--profit)', 'var(--ink-inverse)'), tagAt(P.last, fmtP(P.last), 'rgb(' + zoneRgb + ' / 0.85)', '#FFFFFF'), tagAt(P.sl, 'SL ' + fmtP(P.sl), 'var(--loss)', '#FFFFFF')];
    }

    // Backtest outcome distribution
    const distOf = (k) => { const xs = this.sample(k); return { win: Math.round(xs.filter((x) => x > 0).length / xs.length * 100), med: xs[Math.floor(xs.length / 2)], w10: xs[Math.floor(xs.length * 0.1)], worst: xs[0] }; };
    const dist = distOf(st.preset);
    const xs = this.sample(st.preset);
    const binsN = 12, bMin = -16, bW = 2;
    const counts = Array.from({ length: binsN }, () => 0);
    xs.forEach((x) => { const i = Math.max(0, Math.min(binsN - 1, Math.floor((x - bMin) / bW))); counts[i] += 1; });
    const cMax = Math.max.apply(null, counts) || 1;
    const bt = {
      caption: '120 windows · 30d each · ' + (isLong ? 'Long' : 'Short') + ' · stop on',
      stats: [
        { label: 'Win rate', value: dist.win + '%', color: 'var(--ink-1)' },
        { label: 'Median', value: pctS(dist.med), color: tone(pctS(dist.med)) },
        { label: 'Worst 10%', value: pctS(dist.w10), color: tone(pctS(dist.w10)) },
        { label: 'Worst', value: pctS(dist.worst), color: tone(pctS(dist.worst)) }
      ],
      bins: counts.map((c, i) => { const from = bMin + i * bW; return { tip: from + '% to ' + (from + bW) + '%: ' + c + ' windows', style: 'flex: 1; min-width: 0; border-radius: 2px 2px 0 0; height: ' + (c / cMax * 100).toFixed(1) + '%; background: ' + (from >= 0 ? 'rgb(47 212 140 / 0.75)' : 'rgb(229 72 77 / 0.7)') }; })
    };
    const presetPills = Object.keys(PRESETS).map((k) => ({ label: PRESETS[k].label, cls: 'sol-pill' + (st.preset === k ? ' sol-pill--on' : ''), pick: () => this.setState({ preset: k }) }));

    // Settings panel
    const modeTabs = [['ai', 'Ask AI'], ['manual', 'Manual']].map(([k, label]) => ({ label, cls: tab(st.mode === k), pick: () => this.setState({ mode: k }) }));
    const sideBtns = [['long', 'Long'], ['short', 'Short']].map(([k, label]) => {
      const on = st.side === k;
      return { label, on: on ? 'true' : 'false', pick: () => this.setState({ side: k }), style: 'height: 30px; border: none; border-radius: 6px; cursor: pointer; font: 600 13px/1 var(--font-sans); background: ' + (on ? (k === 'long' ? 'var(--profit)' : 'var(--loss)') : 'transparent') + '; color: ' + (on ? (k === 'long' ? 'var(--ink-inverse)' : '#FFFFFF') : 'var(--ink-3)') };
    });
    const chip = (on) => 'display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 9px 4px; border-radius: 8px; cursor: pointer; font: 600 12px/1 var(--font-sans); border: 1px solid ' + (on ? 'var(--ink-1)' : 'var(--line-2)') + '; background: ' + (on ? 'var(--ink-1)' : 'transparent') + '; color: ' + (on ? 'var(--ink-inverse)' : 'var(--ink-2)');
    const presetBtns = Object.keys(PRESETS).map((k) => ({ label: PRESETS[k].label, sub: PRESETS[k].sub, on: st.preset === k ? 'true' : 'false', style: chip(st.preset === k), pick: () => this.setState({ preset: k }) }));
    const ai = {
      apr: pk.apr, cycle: pk.cycle, runtime: pk.cycle, runtimeLabel: 'Avg round', title: (isLong ? 'Long' : 'Short') + ' · ' + pk.title, lev: (isLong ? 'Long ' : 'Short ') + pk.lev + 'x', isPick: REC[id] === st.preset,
      levStyle: 'height: 18px; padding: 0 6px; font-size: 10px; background: ' + (isLong ? 'rgb(47 212 140 / 0.14)' : 'rgb(229 72 77 / 0.16)') + '; color: ' + sideCol,
      dist: [['Win rate', dist.win + '%', 'var(--ink-1)'], ['Median', pctS(dist.med), tone(pctS(dist.med))], ['Worst 10%', pctS(dist.w10), tone(pctS(dist.w10))]].map(([label, value, color], i) => ({ label, value, color, cell: 'display: flex; flex-direction: column; gap: 7px' + (i === 2 ? '; align-items: flex-end' : (i === 1 ? '; align-items: center' : '')) })),
      rows: [
        { label: isLong ? 'Price drop steps' : 'Price rise steps', value: pk.step + '%' + (pk.sm > 1 ? ' · x' + pk.sm : ''), color: 'var(--ink-1)' },
        { label: 'Take profit per round', value: pk.tp + '%', color: 'var(--profit)' },
        { label: 'Orders', value: '1 base + ' + pk.n + ' DCA', color: 'var(--ink-1)' },
        { label: 'Last DCA order', value: aiPlan ? fmtP(aiPlan.last) + ' (' + (isLong ? '-' : '+') + aiPlan.cover.toFixed(1) + '%)' : '--', color: sideCol },
        { label: 'Stop-loss', value: (isLong ? '-' : '+') + pk.sl + '% from avg entry', color: 'var(--loss)' },
        { label: 'Leverage', value: pk.lev + 'x', color: 'var(--ink-1)' },
        { label: 'Order sizes', value: aiSz.base.toFixed(2) + ' + ' + pk.n + ' x ' + aiSz.dca.toFixed(2) + ' USDC', color: 'var(--ink-1)' },
        { label: 'Est. liq. price', value: aiPlan && aiPlan.liq ? fmtP(aiPlan.liq) : '--', color: 'var(--ink-1)' }
      ]
    };
    const more = Object.keys(PRESETS).filter((k) => k !== st.preset).map((k) => ({ title: PRESETS[k].title, apr: PRESETS[k].apr, runtime: PRESETS[k].cycle, runtimeLabel: 'Avg round', pick: () => this.setState({ preset: k }) }));
    const quick = [['50', 50], ['100', 100], ['200', 200], ['Max', 250]].map(([label, v]) => ({ label, pick: () => this.setState({ amount: String(v) }), style: 'height: 32px; border: none; border-radius: 8px; cursor: pointer; font: 600 12px/1 var(--font-sans); background: ' + (parseFloat(st.amount) === v ? 'var(--ink-1)' : 'var(--raised-3)') + '; color: ' + (parseFloat(st.amount) === v ? 'var(--ink-inverse)' : 'var(--ink-1)') }));
    const ask = () => {
      const q = (st.prompt || '').trim();
      if (!q) return;
      const t = q.toLowerCase();
      const side = /short|bear|down|drop|fall|dump/.test(t) ? 'short' : (/long|bull|up|dip|bounce|rebound/.test(t) ? 'long' : st.side);
      const k = /safe|slow|steady|careful|conservative/.test(t) ? 'steady' : (/fast|active|quick|aggressive|scalp/.test(t) ? 'active' : 'balanced');
      this.setState({ side, preset: k, prompt: '', aiNote: 'Picked ' + (side === 'long' ? 'Long' : 'Short') + ', ' + PRESETS[k].label + ' for: ' + q });
    };
    const levCap = id === 'HYPE' ? 3 : 5;
    const levBtns = [1, 2, 3, 5].filter((x) => x <= levCap).map((x) => ({ label: x + 'x', on: st.lev === x ? 'true' : 'false', pick: () => this.setState({ lev: x }), style: 'height: 22px; padding: 0 8px; border: none; border-radius: 5px; cursor: pointer; font: 600 11px/1 var(--font-sans); background: ' + (st.lev === x ? 'var(--ink-1)' : 'transparent') + '; color: ' + (st.lev === x ? 'var(--ink-inverse)' : 'var(--ink-3)') }));
    const fromPreset = (k, total) => { const p = PRESETS[k], sz = aiSplit(total, p); return { step: String(p.step), tp: String(p.tp), n: String(p.n), sm: p.sm.toFixed(1), am: p.am.toFixed(1), lev: Math.min(p.lev, levCap), sl: String(p.sl), base: sz.base.toFixed(2), dca: sz.dca.toFixed(2) }; };

    let amtHint = '';
    if (st.amount !== '' && !isFinite(amt)) amtHint = 'Enter an amount in USDC';
    else if (isFinite(amt) && amt < 50) amtHint = 'Minimum 50 USDC';
    else if (amt > AVAIL) amtHint = 'Above your available balance';
    const pct = isFinite(amt) ? Math.max(0, Math.min(100, Math.round(amt / AVAIL * 100))) : 0;
    const fillStyle = 'position: absolute; left: 0; top: 10px; height: 2px; border-radius: 2px; background: var(--ink-1); width: ' + pct + '%';
    const knobStyle = 'position: absolute; top: 4px; width: 14px; height: 14px; margin-left: -7px; border-radius: 3px; transform: rotate(45deg); box-sizing: border-box; border: 2px solid var(--ink-1); background: var(--void); pointer-events: none; left: ' + pct + '%';
    const stops = [0, 25, 50, 75, 100].map((p) => ({ style: 'position: absolute; top: 7px; width: 8px; height: 8px; margin-left: -4px; transform: rotate(45deg); box-sizing: border-box; pointer-events: none; left: ' + p + '%; border: 1.5px solid ' + (p <= pct ? 'var(--ink-1)' : 'var(--ink-4)') + '; background: ' + (p <= pct ? 'var(--ink-1)' : 'var(--void)') }));

    const sums = [
      { label: 'Invested margin', value: P ? P.margin.toFixed(2) + ' USDC' : '--', cls: 'sol-dotted', color: 'var(--ink-1)' },
      { label: 'Available', value: AVAIL.toFixed(2) + ' USDC', cls: '', color: 'var(--ink-1)' },
      { label: 'Avg entry if all fill', value: P ? fmtP(P.avg) : '--', cls: 'sol-dotted', color: 'var(--ink-1)' },
      { label: 'Stop-loss price', value: P ? fmtP(P.sl) : '--', cls: 'sol-dotted', color: 'var(--loss)' },
      { label: 'Est. liq. price', value: P && P.liq ? fmtP(P.liq) : '--', cls: 'sol-dotted', color: 'var(--ink-1)' }
    ];
    const slWarn = !isAi && !!manPlan && manPlan.slBeforeLast;

    // Simulated agent rows (front-end only). In the app they come from GET /v1/owners/:owner/agents.
    const pad2 = (x) => String(x).padStart(2, '0');
    const stamp = (ms) => { const t = new Date(ms); return t.getFullYear() + '-' + pad2(t.getMonth() + 1) + '-' + pad2(t.getDate()) + '\n' + pad2(t.getHours()) + ':' + pad2(t.getMinutes()) + ':' + pad2(t.getSeconds()); };
    const dur = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), mi = Math.floor(s % 3600 / 60); return (h ? h + 'h ' : '') + mi + 'm ' + (s % 60) + 's'; };
    const usd = (v) => (v >= 0 ? '+' : '') + v.toFixed(4) + ' USDC';
    const col = (v) => v >= 0 ? 'var(--profit)' : 'var(--loss)';
    const runningN = st.agents.filter((a) => !a.stopped).length;
    const rows = st.kind !== 'dca' ? [] : st.agents.filter((a) => (st.pos === 'running' ? !a.stopped : !!a.stopped)).map((a) => {
      const end = a.stopped || st.now;
      const sec = (end - a.created) / 1000;
      const rounds = Math.floor(sec / 48);
      const filled = Math.min(a.n, Math.floor((sec % 48) / 9));
      const rp = rounds * a.base * a.lev * a.tp / 100;
      const fp = -(filled * 0.0015 + 0.0005) * a.margin * a.lev * (0.6 + 0.4 * Math.sin(sec / 7));
      const avgNow = a.price * (1 + (a.long ? -1 : 1) * filled * a.step / 200);
      return {
        perp: a.market + '-PERP', side: (a.long ? 'Long ' : 'Short ') + a.lev + 'x', src: a.src,
        sideStyle: 'height: 17px; padding: 0 5px; font-size: 10px; background: ' + (a.long ? 'rgb(47 212 140 / 0.14)' : 'rgb(229 72 77 / 0.16)') + '; color: ' + (a.long ? 'var(--profit)' : 'var(--loss)'),
        time: stamp(a.created), invest: a.margin.toFixed(2) + ' USDC', avg: fmtP(avgNow), filled: filled + ' / ' + a.n, rounds: String(rounds),
        rp: usd(rp), rpColor: col(rp), fp: usd(fp), fpColor: col(fp), tp: usd(rp + fp), tpColor: col(rp + fp),
        duration: dur(end - a.created),
        status: a.stopped ? 'Stopped' : 'Working', statusColor: a.stopped ? 'var(--ink-3)' : 'var(--profit)', running: !a.stopped,
        stop: () => this.setState({ agents: st.agents.map((x) => (x.uid === a.uid ? Object.assign({}, x, { stopped: Date.now() }) : x)) })
      };
    });
    const hasRunning = runningN > 0;
    const kinds = [['carry', 'Arbitrage'], ['grid', 'Grid'], ['regime', 'Regime'], ['dca', 'Futures DCA (' + runningN + ')']].map(([k, label]) => ({ label, cls: tab(st.kind === k), pick: () => this.setState({ kind: k }) }));
    const posTabs = [['running', 'Running'], ['history', 'History']].map(([k, label]) => ({ label, cls: 'sol-pill' + (st.pos === k ? ' sol-pill--on' : ''), pick: () => this.setState({ pos: k }) }));
    const DISC = [['SOL', 'long', 'balanced', '+15.6%'], ['BTC', 'long', 'steady', '+13.1%'], ['ETH', 'short', 'balanced', '+7.9%'], ['HYPE', 'long', 'active', '+11.4%']];
    const discover = DISC.filter((x) => x[0] !== id).slice(0, 3).map(([k, side, pre, apr]) => ({
      name: k + '-PERP Futures DCA', coin: COIN[k], apr, win: distOf(pre).win + '%', cycle: PRESETS[pre].cycle,
      side: (side === 'long' ? 'Long ' : 'Short ') + PRESETS[pre].lev + 'x', sideColor: side === 'long' ? 'var(--profit)' : 'var(--loss)',
      pick: () => this.setState(Object.assign({ market: k, side, preset: pre, mode: 'manual', amount: '100' }, fromPreset(pre, 100)))
    }));

    const canCreate = !!P && !hasRunning && (isAi ? amtOk : (!manHint && P.margin <= AVAIL));
    const create = () => {
      if (!canCreate) return;
      const now = Date.now();
      const src = isAi ? Object.assign({ base: aiSz.base }, pk) : Object.assign({}, manIn);
      const agent = { uid: now, market: id, long: isLong, price: d.price, margin: P.margin, n: P.n, lev: P.lev, base: src.base, tp: src.tp, step: src.step, src: isAi ? 'AI' : 'Manual', created: now, stopped: null };
      this.setState({ agents: [agent].concat(st.agents), pos: 'running', kind: 'dca', now, toast: id + '-PERP Futures DCA (' + (isLong ? 'Long' : 'Short') + ') is running with ' + P.margin.toFixed(2) + ' USDC.' });
      clearTimeout(this.toastT);
      this.toastT = setTimeout(() => this.setState({ toast: '' }), 3000);
    };

    const clampW = (w) => Math.max(320, Math.min(620, w));
    const clampH = (h) => Math.max(260, Math.min(totalH - 220, h));
    return {
      xl, m, stats, rootStyle, termStyle, chartStyle, posStyle, sideStyle,
      chartTabs, tfs, ch, bt, presetPills,
      isChart: st.chart === 'chart', isBacktest: st.chart === 'backtest',
      kinds, posTabs, discover,
      rows, hasRows: rows.length > 0, noRows: rows.length === 0, hasRunning,
      marketOpts: ['SOL', 'BTC', 'ETH', 'HYPE'].map((k) => ({ id: k })),
      setMarket: (e) => { const k = e.target.value; this.setState({ market: k, preset: st.mode === 'ai' ? REC[k] : st.preset, lev: k === 'HYPE' ? Math.min(st.lev, 3) : st.lev }); },
      modeTabs, isAi, isManual: !isAi, sideBtns,
      askPh: 'e.g. buy ' + id + ' dips slowly', prompt: st.prompt,
      setPrompt: (e) => this.setState({ prompt: e.target.value }),
      askKey: (e) => { if (e.key === 'Enter') ask(); }, ask,
      hasAiNote: !!st.aiNote, aiNote: st.aiNote,
      presetBtns, ai, more, quick,
      aiIntro: 'I read trend, volatility and funding on ' + id + '-PERP and pick the DCA setup that held up best in backtests for the side you chose. Code sets every price and size. You only enter the amount.',
      showDetails: st.details, toggleDetails: () => this.setState({ details: !st.details }), detailsChevron: st.details ? 'transform: rotate(180deg)' : '',
      aiCreateStyle: 'height: 44px; font-weight: 600; background: ' + sideCol + '; color: ' + (isLong ? 'var(--ink-inverse)' : '#FFFFFF'),
      editManual: () => this.setState(Object.assign({ mode: 'manual' }, fromPreset(st.preset, amtOk ? amt : 100))),
      f, stepLabel: isLong ? 'Price drop steps' : 'Price rise steps', levBtns,
      manBad: !isAi && !!manHint, manHint, slWarn,
      slWarnText: 'The stop-loss sits before the last DCA order, so the last orders may never fill.',
      amount: st.amount, pct, fillStyle, knobStyle, stops, sums,
      amtCls: 'fl-input fl-input--with-suffix' + (amtHint ? ' fl-input--invalid' : ''), amtBad: !!amtHint, amtHint,
      setAmount: (e) => this.setState({ amount: e.target.value }),
      setPct: (e) => this.setState({ amount: String(Math.round(AVAIL * Number(e.target.value) / 100)) }),
      reinvest: st.reinvest, toggleReinvest: () => this.setState({ reinvest: !st.reinvest }),
      showAdv: st.adv, toggleAdv: () => this.setState({ adv: !st.adv }), advChevron: st.adv ? 'transform: rotate(180deg)' : '',
      trigOn: st.trigOn, toggleTrig: () => this.setState({ trigOn: !st.trigOn, trigger: st.trigger || (id === 'BTC' ? String(Math.round(d.price)) : d.price.toFixed(2)) }),
      trigger: st.trigger, setTrigger: (e) => this.setState({ trigger: e.target.value }),
      create, createOff: !canCreate, createLabel: hasRunning ? 'Agent running' : 'Create (' + (isLong ? 'Long' : 'Short') + ')',
      createStyle: 'height: 44px; font-weight: 600; background: ' + sideCol + '; color: ' + (isLong ? 'var(--ink-inverse)' : '#FFFFFF'),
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
<style dangerouslySetInnerHTML={{ __html: "\nbody{margin:0;background:#15191d}\na:not(.fl-btn){color:#86dc57}a:not(.fl-btn):hover{color:#9ce676}\n.fl-btn{transition:background-color 140ms,box-shadow 160ms,transform 160ms,filter 140ms,color 140ms}\na.fl-btn--primary,a.fl-btn--primary:hover,a.fl-btn--primary:visited{color:var(--action-primary-fg)}\n.fl-btn--primary:hover:not(:disabled){background:#9ce676;box-shadow:0 0 0 3px rgb(134 220 87 / 0.18),0 8px 22px -8px rgb(134 220 87 / 0.65);transform:translateY(-1px)}\n.fl-btn--lg.fl-btn--block:not(.fl-btn--primary):not(.fl-btn--secondary):hover:not(:disabled){filter:brightness(1.1);box-shadow:0 8px 22px -10px rgb(0 0 0 / 0.7);transform:translateY(-1px)}\n.fl-btn:active:not(:disabled){transform:none;box-shadow:none;filter:none}\n.fl-btn--secondary:hover:not(:disabled){border-color:var(--ink-3)}\n.cd-split{background:transparent;border:none;padding:0;transition:background-color 130ms}\n.cd-split:hover,.cd-split:focus-visible{background:rgb(134 220 87 / 0.35);outline:none}\n.gc-link{border:none;background:none;padding:0;cursor:pointer;font:500 12px/1 var(--font-sans);color:#86dc57}\n.gc-link:hover{color:#9ce676}\n.dc-field{display:flex;align-items:center;gap:8px;height:40px;padding:0 12px;border-radius:8px;background:var(--raised-3);border:1px solid transparent}\n.dc-field:focus-within{border-color:var(--ink-3)}\n.dc-field--bad{border-color:var(--loss)}\n.dc-field input{flex:1;min-width:0;height:100%;border:none;outline:none;background:transparent;color:var(--ink-1);font:600 13px/1 var(--font-sans);text-align:right}\n@media (max-width:960px){.cd-term{grid-template-columns:1fr !important}.cd-split{display:none}.cd-side{border-left:none !important;border-top:1px solid rgb(255 255 255 / 0.07)}}\n" }} />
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
{"Futures DCA · Phoenix"}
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
<span style={css(v.ch.legendZone)} />
{"DCA orders"}
</span>
{" "}
<span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
<span style={{ width: "14px", height: "0", borderTop: "1.5px dashed var(--profit)" }} />
{"Take profit"}
</span>
{" "}
<span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
<span style={{ width: "14px", height: "0", borderTop: "1.5px dashed var(--loss)" }} />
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
{v.ch.hasPlan ? (<>
{" "}
<div style={css(v.ch.zone)} />
{" "}
{(v.ch.lines || []).map((g, __i0) => (<React.Fragment key={__i0}>
<div style={css(g)} />
</React.Fragment>))}
{" "}
<div style={css(v.ch.tpLine)} />
{" "}
<div style={css(v.ch.slLine)} />
{" "}
<span style={css(v.ch.lastBox)}>
{v.ch.lastText}
</span>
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
{v.ch.hasPlan ? (<>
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
{"-16%"}
</span>
<span>
{"-8%"}
</span>
<span>
{"0%"}
</span>
<span>
{"+8%"}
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
{"Avg entry"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"DCA filled"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Rounds"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Realized PnL"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Floating PnL"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Total PnL"}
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
<span className="sol-tag" style={css(r.sideStyle)}>
{r.side}
</span>
</span>
{" "}
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"Futures DCA · "}{r.src}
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
<td style={{ padding: "12px" }}>
{r.avg}
</td>
<td style={{ padding: "12px" }}>
{r.filled}
</td>
<td style={{ padding: "12px" }}>
{r.rounds}
</td>
<td style={{ padding: "12px", color: r.rpColor }}>
{r.rp}
</td>
<td style={{ padding: "12px", color: r.fpColor }}>
{r.fp}
</td>
<td style={{ padding: "12px", fontWeight: "600", color: r.tpColor }}>
{r.tp}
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
{"Perp · "}
<span style={{ color: d.sideColor }}>
{d.side}
</span>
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
{"Avg round"}
</span>
<span style={{ font: "600 15px/1 var(--font-sans)" }}>
{d.cycle}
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
<aside className="cd-side" aria-label="Futures DCA settings" style={css(v.sideStyle)}>
{" "}
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", padding: "14px 18px 0" }}>
{" "}
<span style={{ display: "flex", alignItems: "center", gap: "8px", font: "700 16px/1 var(--font-sans)" }}>
<img src="/assets/design/icon-dca.png" alt="" style={{ width: "20px", height: "20px", display: "block" }} />
{"Futures DCA"}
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
<button type="button" className={t.cls} onClick={t.pick}>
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
{"1. The agent opens a base order at market."}
</span>
{" "}
<span>
{"2. Each step against you adds one DCA order, lowering the average entry."}
</span>
{" "}
<span>
{"3. Price returns by the take profit: the round closes and a new one starts."}
</span>
{" "}
<span>
{"4. Price hits the stop-loss: the agent closes everything."}
</span>
{" "}
</div>
{" "}
</>) : null}
{" "}
<div role="radiogroup" aria-label="Direction" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0", padding: "2px", borderRadius: "8px", background: "var(--raised-3)" }}>
{" "}
{(v.sideBtns || []).map((s, __i0) => (<React.Fragment key={__i0}>
<button type="button" role="radio" aria-checked={s.on} onClick={s.pick} style={css(s.style)}>
{s.label}
</button>
</React.Fragment>))}
{" "}
</div>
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
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
{" "}
<span style={{ font: "600 14px/1 var(--font-sans)" }}>
{"Price settings"}
</span>
{" "}
<label className={v.f.step.cls}>
<span style={{ fontSize: "13px", color: "var(--ink-3)", whiteSpace: "nowrap" }}>
{v.stepLabel}
</span>
<input inputMode="decimal" value={v.f.step.v} onChange={v.f.step.set} aria-label={v.stepLabel} />
<span style={{ font: "600 13px/1 var(--font-sans)" }}>
{"%"}
</span>
</label>
{" "}
<label className={v.f.tp.cls}>
<span style={{ fontSize: "13px", color: "var(--ink-3)", whiteSpace: "nowrap" }}>
{"Take profit per round"}
</span>
<input inputMode="decimal" value={v.f.tp.v} onChange={v.f.tp.set} aria-label="Take profit per round" />
<span style={{ font: "600 13px/1 var(--font-sans)" }}>
{"%"}
</span>
</label>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
{" "}
<span style={{ font: "600 14px/1 var(--font-sans)" }}>
{"Investment"}
</span>
{" "}
<div role="radiogroup" aria-label="Leverage" style={{ display: "flex", gap: "2px", padding: "2px", borderRadius: "7px", background: "var(--raised-3)" }}>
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
<label className={v.f.base.cls}>
<span style={{ fontSize: "13px", color: "var(--ink-3)", whiteSpace: "nowrap" }}>
{"Base order margin"}
</span>
<input inputMode="decimal" value={v.f.base.v} onChange={v.f.base.set} aria-label="Base order margin" />
<span style={{ font: "600 13px/1 var(--font-sans)" }}>
{"USDC"}
</span>
</label>
{" "}
<label className={v.f.dca.cls}>
<span style={{ fontSize: "13px", color: "var(--ink-3)", whiteSpace: "nowrap" }}>
{"DCA order margin"}
</span>
<input inputMode="decimal" value={v.f.dca.v} onChange={v.f.dca.set} aria-label="DCA order margin" />
<span style={{ font: "600 13px/1 var(--font-sans)" }}>
{"USDC"}
</span>
</label>
{" "}
<label className={v.f.n.cls}>
<span style={{ fontSize: "13px", color: "var(--ink-3)", whiteSpace: "nowrap" }}>
{"Max DCA orders"}
</span>
<input inputMode="numeric" value={v.f.n.v} onChange={v.f.n.set} aria-label="Max DCA orders" />
</label>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
<span style={{ display: "flex", alignItems: "center", gap: "6px", font: "600 14px/1 var(--font-sans)" }}>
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
<label className={v.f.sl.cls}>
<span style={{ fontSize: "13px", color: "var(--ink-3)", whiteSpace: "nowrap" }}>
{"From avg entry"}
</span>
<input inputMode="decimal" value={v.f.sl.v} onChange={v.f.sl.set} aria-label="Stop-loss from average entry" />
<span style={{ font: "600 13px/1 var(--font-sans)" }}>
{"%"}
</span>
</label>
{" "}
</div>
{" "}
{v.manBad ? (<>
<span className="fl-field__hint fl-field__hint--error">
{v.manHint}
</span>
</>) : null}
{" "}
{v.slWarn ? (<>
<span style={{ fontSize: "12px", lineHeight: "1.45", color: "var(--warn, #f5b941)" }}>
{v.slWarnText}
</span>
</>) : null}
{" "}
</div>
{" "}
</>) : null}
{" "}
{v.isManual ? (<>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
{" "}
{(v.sums || []).map((s, __i0) => (<React.Fragment key={__i0}>
{" "}
<div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
<span className={s.cls} style={{ color: "var(--ink-3)" }}>
{s.label}
</span>
<span style={{ fontWeight: "600", color: s.color }}>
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
<label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", font: "600 13px/1 var(--font-sans)", cursor: "pointer" }}>
<span className="sol-dotted">
{"Reinvest profits"}
</span>
<input type="checkbox" checked={!!(v.reinvest) && v.reinvest !== 'false'} onChange={v.toggleReinvest} style={{ width: "16px", height: "16px", accentColor: "#86dc57", margin: "0" }} />
</label>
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
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
{" "}
<label className={v.f.sm.cls}>
<span className="sol-dotted" style={{ fontSize: "13px", color: "var(--ink-3)", whiteSpace: "nowrap" }}>
{"Step multiplier"}
</span>
<input inputMode="decimal" value={v.f.sm.v} onChange={v.f.sm.set} aria-label="Step multiplier" />
<span style={{ font: "600 13px/1 var(--font-sans)" }}>
{"x"}
</span>
</label>
{" "}
<label className={v.f.am.cls}>
<span className="sol-dotted" style={{ fontSize: "13px", color: "var(--ink-3)", whiteSpace: "nowrap" }}>
{"Amount multiplier"}
</span>
<input inputMode="decimal" value={v.f.am.v} onChange={v.f.am.set} aria-label="Amount multiplier" />
<span style={{ font: "600 13px/1 var(--font-sans)" }}>
{"x"}
</span>
</label>
{" "}
<label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", cursor: "pointer", marginTop: "4px" }}>
<input type="checkbox" checked={!!(v.trigOn) && v.trigOn !== 'false'} onChange={v.toggleTrig} style={{ width: "15px", height: "15px", accentColor: "#86dc57", margin: "0" }} />
<span className="sol-dotted">
{"Start at price"}
</span>
</label>
{" "}
{v.trigOn ? (<>
{" "}
<label className="dc-field">
<span style={{ fontSize: "13px", color: "var(--ink-3)", whiteSpace: "nowrap" }}>
{"Trigger"}
</span>
<input inputMode="decimal" value={v.trigger} onChange={v.setTrigger} aria-label="Start price" />
<span style={{ font: "600 13px/1 var(--font-sans)" }}>
{"USDC"}
</span>
</label>
{" "}
</>) : null}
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
<button type="button" className="fl-btn fl-btn--lg fl-btn--block" disabled={!!(v.createOff) && v.createOff !== 'false'} onClick={v.create} style={css(v.createStyle)}>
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
