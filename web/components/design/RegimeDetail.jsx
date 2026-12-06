"use client";
// Generated from the Claude Design export "RegimeDetail.dc.html" (2026-12-05) by dc2jsx.
// Hand-edited after generation: the chart and the header stats read live Phoenix data through
// /api/market. Backtest figures match the market and buffer of the selected replay.
/* eslint-disable */
import { TokenMark } from "../market/MarketPicker";
import React from "react";
import { UsdcAllocation } from "../UsdcAllocation";
import { RelatedStrategyCards } from "../RelatedStrategyCards";
import { DCLogic, css } from "./runtime";
import { backtestFor, pct as reportPct, readSetup, researchPreset } from "../../lib/backtests";
import { replayFor, replayPeriod } from "../../lib/marketplaceReplay";
import WalletButton from "../wallet/WalletButton";
import { availableUsdcLabel } from "../../lib/wallet/useAvailableUsdc";
import { freshTicker, currentFunding } from "../../lib/market/live";
import AgentModeTabs, { linkedMarket } from "../market/AgentModeTabs";
import AgentMarketMenu from "../market/AgentMarketMenu";
import { subscribeTickers, subscribeCandles, subscribeFunding, adx, fmtUsdCompact, fmtPct } from "../../lib/market/live";
import PerpChart from "../market/PerpChart";
import { historicalMode, switchColors } from "../market/switchBands";
import TickerScreen from "./Ticker";

function switchReport(market, level, archive) {
  if (archive) {
    const report = backtestFor({strategy:'regime',market,preset:researchPreset,leverage:1});
    if (!report) return null;
    const r = report.row;
    return { period:r.period.from+' to '+r.period.to, apr:r.apr, netReturn:r.totalReturn,
      maxDrawdown:r.maxDrawdown,switches:r.switches,timeInMode:r.timeInMode,annualHistory:r.returnByYear,
      label:'Archived APR · 10% Carry buffer',note:'Archived 3 Dec 2026 run · Binance USDT-M 1h prices and Hyperliquid funding.' };
  }
  const preset = 'adx-4h-'+level+(market==='HYPE'?'-hype':'');
  const r = replayFor({strategy:'regime',market,preset,leverage:1});
  if (!r) return null;
  return { ...r, period:replayPeriod.from+' to '+replayPeriod.until+' (end exclusive)', label:'2026 replay APR · '+reportPct(r.params.bufferBps/10000)+' Carry buffer',
    note:r.source+' · '+replayPeriod.days+' days · 1x Grid · '+reportPct(r.params.bufferBps/10000)+' Carry buffer.' };
}

export default class RegimeDetailScreen extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { market: 'SOL', level: 'standard', amount: '100', chart: 'chart', kind: 'regime', pos: 'running', guide: false, modesOpen: false, rules: false, rightW: 400, topH: 540, drag: null, agents: [], now: Date.now(), toast: '' };
    this.TOTAL = 880;
  }
  syncCandles() {
    this.unC?.();
    const market = this.state.market;
    const key = market + ':4h';
    this.unC = subscribeCandles(market, '4h', bars =>
      this.setState(prev => ({ bars: { ...prev.bars, [key]: bars } })));
  }
  componentDidUpdate(prevProps, prevState) {
    if (prevState.market !== this.state.market) {
      this.syncCandles();
      this.syncFunding();
    }
  }
  openSetup(setup) {
    if (setup?.strategy === 'regime' && setup.leverage === 1) {
      if (setup.preset === researchPreset) this.setState({market:setup.market,archive:true,chart:'chart'});
      else if (replayFor(setup)) this.setState({market:setup.market,level:setup.preset.replace(/^adx-4h-/,'').replace(/-hype$/,''),archive:false,chart:'chart'});
    }
  }
  componentDidMount() {
    const market = linkedMarket();
    if (market && market !== this.state.market) this.renderVals().setMarket({ target: { value: market } });
    const setup = readSetup(new URLSearchParams(window.location.search));
    if (setup) this.openSetup(setup);
    this.unTk = subscribeTickers((tickers) => this.setState({ tickers }));
    this.syncCandles();
    this.unF = null;
    this.syncFunding = () => { if (this.unF) this.unF(); const k = this.state.market; this.fundKey = k; this.unF = subscribeFunding(k, (f) => this.setState((p) => ({ fund: Object.assign({}, p.fund, { [k]: f }) }))); };
    this.syncFunding();
    this.clock = setInterval(() => this.setState({ clock: Date.now() }), 1000);
    this.onMove = (e) => {
      const d = this.dragInfo;
      if (!d) return;
      if (d.kind === 'v') this.setState({ rightW: Math.max(320, Math.min(620, Math.round(d.w - (e.clientX - d.x)))) });
      else this.setState({ topH: Math.max(320, Math.min(this.TOTAL - 220, Math.round(d.h + (e.clientY - d.y)))) });
    };
    this.onUp = () => { if (this.dragInfo) { this.dragInfo = null; this.setState({ drag: null }); } };
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
    this.tick = setInterval(() => { if (this.state.agents.some((a) => !a.stopped)) this.setState({ now: Date.now() }); }, 1000);
  }
  componentWillUnmount() {
    this.unC?.();
    if (this.unTk) this.unTk();
    if (this.unF) this.unF();
    clearInterval(this.clock);
    clearInterval(this.tick);
    clearTimeout(this.toastT);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
  }
  regimePath(bars, funding = [], carryThreshold = 5) {
    let regime = 'unknown', pending = null, count = 0;
    const points = [];
    const values = adx(bars);
    for (let i = 0; i < bars.length; i++) {
      const value = values[i];
      if (!Number.isFinite(value)) continue;
      const raw = value < 20 ? 'range' : value > 25 ? 'trend' : regime;
      if (raw === regime) { pending = null; count = 0; }
      else {
        count = raw === pending ? count + 1 : 1;
        pending = raw;
        if (count === 3) { regime = raw; pending = null; count = 0; }
      }
      const time = bars[i].time;
      const mode = historicalMode(regime, time + 14400, funding, carryThreshold);
      points.push({ time, value, mode, color: regime === 'range' ? switchColors.grid : regime === 'trend' ? switchColors.carry : switchColors.flat });
    }
    return { points, regime, pending, count };
  }
  renderVals() {
    const st = this.state;
    const AVAIL = this.props.availableUsdc ?? null;
    const availableText = availableUsdcLabel(AVAIL);
    const COIN = { BTC: '/assets/design/coin-btc.svg', ETH: '/assets/design/coin-eth.svg', SOL: '/assets/design/coin-sol.svg', HYPE: '/assets/design/coin-hype.svg' };
    const RULES = { rangeBelow: 20, trendAbove: 25, confirm: 3, gridLevels: 20, halfWidthAtr: 12, minHalf: 3, maxHalf: 25, stopSteps: 2, carryEnter7d: 5, carryExit7d: 0, minHoldDays: 7, panic24h: -30 };
    const id = st.market;
    const lvDefs = id === 'HYPE' ? [['conservative', 'Conservative', 0.35], ['standard', 'Standard', 0.25]] : [['conservative', 'Conservative', 0.30], ['standard', 'Standard', 0.20], ['efficient', 'Efficient', 0.12]];
    const lv = lvDefs.find((x) => x[0] === st.level) || lvDefs[1];
    const bt = switchReport(id,lv[0],st.archive);
    const btYears = Object.entries(bt?.annualHistory ?? {}).map(([y,v])=>[y,v*100]);
    const show = (value,signed=false) => Number.isFinite(value) ? reportPct(value,signed) : '--';
    const d = { coll: { SOL: 'SOL', BTC: 'cbBTC', ETH: 'wETH', HYPE: 'wHYPE' }[id], price: NaN, f7: NaN, atrPct: NaN, vol: '--' };

    const bars4h = (st.bars || {})[id + ':4h'];
    const tk = freshTicker(st.tickers, id);
    const fu = currentFunding(st.fund?.[id]);
    if (tk) Object.assign(d, { price: tk.markPrice, vol: fmtUsdCompact(tk.volume24hUsd) });
    if (fu && fu.apr7d !== null) Object.assign(d, { f7: fu.apr7d });
    if (bars4h && bars4h.length > 15 && tk) {
      const b = bars4h.slice(-15);
      let trs = 0; for (let i = 1; i < b.length; i++) trs += Math.max(b[i].high - b[i].low, Math.abs(b[i].high - b[i - 1].close), Math.abs(b[i].low - b[i - 1].close));
      Object.assign(d, { atrPct: trs / 14 / b[b.length - 1].close * 100 });
    }
    const fmtP = (v) => !Number.isFinite(v) ? '--' : v >= 1000 ? Math.round(v).toLocaleString('en-US') : v.toFixed(2);
    const pctS = (v) => !Number.isFinite(v) ? '--' : (v > 0 ? '+' : '') + v.toFixed(1) + '%';
    const GRIDC = '#86dc57', CARRYC = '#6EA0FF';
    const modeOf = (reg, fundOk) => reg === 'range' ? 'grid' : (reg === 'trend' ? (fundOk ? 'carry' : 'flat') : 'flat');
    const MODE_NAME = { grid: 'Grid', carry: 'Neutral Carry', flat: 'USDC (waiting)' };
    const modeTag = (mo) => 'height: 20px; padding: 0 8px; font-size: 11px; font-weight: 600; ' + (mo === 'grid' ? 'background: rgb(134 220 87 / 0.16); color: ' + GRIDC : (mo === 'carry' ? 'background: rgb(110 160 255 / 0.18); color: ' + CARRYC : 'background: var(--raised-3); color: var(--ink-2)'));

    const nowMs = st.clock ?? st.now;
    const closed = (bars4h || []).filter((bar) => (bar.time + 14400) * 1000 <= nowMs);
    const path = this.regimePath(closed, fu?.points, RULES.carryEnter7d);
    const nAdx = path.points.at(-1)?.value, nReg = path.regime;
    const fundOkNow = d.f7 > RULES.carryEnter7d;
    const nMode = tk && closed.at(-1)?.time >= nowMs / 1000 - 28800 && nReg !== 'unknown' && (nReg === 'range' || Number.isFinite(d.f7)) ? modeOf(nReg, fundOkNow) : null;
    const halfPct = Math.max(RULES.minHalf, Math.min(RULES.maxHalf, RULES.halfWidthAtr * d.atrPct));
    const gLo = d.price * (1 - halfPct / 100), gHi = d.price * (1 + halfPct / 100);
    const regName = !Number.isFinite(nAdx) ? '--' : nReg === 'range' ? 'Range' : (nReg === 'trend' ? 'Trend' : 'Undecided');
    const confirmTxt = !path.pending && nReg === 'unknown' ? 'Waiting for confirmation' : path.pending ? path.count + ' / 3 toward ' + (path.pending === 'range' ? 'Range' : 'Trend') : '3 / 3, confirmed';
    const now = {
      adx: (nAdx?.toFixed(1) ?? '--'), regime: regName,
      regColor: nReg === 'range' ? GRIDC : (nReg === 'trend' ? CARRYC : 'var(--ink-1)'),
      mode: MODE_NAME[nMode] ?? '--', modeStyle: modeTag(nMode),
      marker: 'position: absolute; top: 0; width: 0; height: 0; border-left: 6px solid transparent; border-right: 6px solid transparent; border-bottom: 8px solid var(--ink-1); margin-left: -6px; left: ' + Math.min(100, (nAdx ?? 0) / 50 * 100).toFixed(1) + '%',
      rows: [
        { label: 'ADX(14, 4h)', value: (nAdx?.toFixed(1) ?? '--'), color: 'var(--ink-1)' },
        { label: 'Confirmations', value: confirmTxt, color: path.pending ? 'var(--warn, #f5b941)' : 'var(--ink-1)' },
        { label: '7d funding', value: !Number.isFinite(d.f7) ? '--' : pctS(d.f7) + (fundOkNow ? '  (above 5%)' : '  (below 5%)'), color: fundOkNow ? 'var(--profit)' : 'var(--loss)' },
        { label: 'Next check', value: '4h close in ' + new Date(14400000 - nowMs % 14400000).toISOString().slice(11, 19), color: 'var(--ink-1)' }
      ]
    };
    const m = { id, coin: COIN[id], price: fmtP(d.price), change: tk ? fmtPct(tk.change24hPct) : '--' };
    const stats = [
      { label: 'Mark', value: fmtP(d.price), color: 'var(--ink-1)' },
      { label: 'ADX(14, 4h)', value: (nAdx?.toFixed(1) ?? '--'), color: 'var(--ink-1)' },
      { label: 'Regime', value: regName, color: now.regColor },
      { label: '7d funding APR', value: pctS(d.f7), color: d.f7 >= 0 ? 'var(--profit)' : 'var(--loss)' },
      { label: 'ATR(14, 4h)', value: Number.isFinite(d.atrPct) ? d.atrPct.toFixed(2) + '%' : '--', color: 'var(--ink-1)' },
      { label: '24h volume (USDC)', value: d.vol, color: 'var(--ink-1)' }
    ];

    // Layout
    const totalH = this.TOTAL;
    const topH = Math.min(st.topH, totalH - 220);
    const dragging = !!st.drag;
    const rootStyle = 'min-height: 100vh; display: flex; flex-direction: column; background: var(--void); color: var(--ink-1); font-family: var(--font-sans);' + (dragging ? ' user-select: none; cursor: ' + (st.drag === 'v' ? 'col-resize' : 'row-resize') + ';' : '');
    const termStyle = 'display: grid; grid-template-columns: minmax(0, 1fr) 6px ' + st.rightW + 'px; min-width: 0; border-bottom: 1px solid var(--line-1)';
    const chartStyle = 'display: flex; flex-direction: column; height: ' + topH + 'px; min-height: 0';
    const posStyle = 'display: flex; flex-direction: column; height: ' + (totalH - 6 - topH) + 'px; min-height: 0';
    const sideStyle = 'border-left: 1px solid var(--line-1); min-width: 0';
    const tab = (on) => 'sol-tab' + (on ? ' sol-tab--on' : '');
    const chartTabs = [['chart', 'Chart and regime'], ['backtest', 'Backtest']].map(([k, label]) => ({ label, cls: tab(st.chart === k), pick: () => this.setState({ chart: k }) }));

    // Backtest tab (research run, labelled as history)
    const yMax = Math.max(1,...btYears.map((y) => Math.abs(y[1])));
    const btv = {
      period: id + '-PERP · ' + (bt?.period ?? 'Backtest unavailable') + ' · ADX(14, 4h) 20 / 25 · 3-candle confirmation',source:bt?.note,
      stats: [
        { label: 'APR', value: show(bt?.apr,true), color: bt?.apr < 0 ? 'var(--loss)' : 'var(--profit)' },
        { label: 'Max drawdown', value: show(bt?.maxDrawdown), color: 'var(--ink-1)' },
        { label: 'Net PnL', value: show(bt?.netReturn,true), color: 'var(--ink-1)' },
        { label: 'Switches', value: bt?.switches ?? '--', color: 'var(--ink-1)' }
      ],
      wGrid: 'width: ' + (bt?.timeInMode?.grid ?? 0)*100 + '%; background: ' + GRIDC, wCarry: 'width: ' + (bt?.timeInMode?.carry ?? 0)*100 + '%; background: ' + CARRYC,
      tGrid: show(bt?.timeInMode?.grid), tCarry: show(bt?.timeInMode?.carry), tFlat: show(bt?.timeInMode?.flat),
      years: btYears.map(([year, v]) => {
        const h = Math.abs(v) / yMax * (v >= 0 ? 62 : 30);
        return {
          year, value: pctS(v),
          bar: 'position: absolute; left: 20%; right: 20%; border-radius: 3px; background: ' + (v >= 0 ? 'rgb(47 212 140 / 0.75)' : 'rgb(229 72 77 / 0.75)') + '; ' + (v >= 0 ? 'bottom: 33.4%; height: ' + h.toFixed(1) + '%' : 'top: 66.6%; height: ' + h.toFixed(1) + '%'),
          valStyle: 'position: absolute; left: 0; right: 0; text-align: center; font: 600 11px/1 var(--font-sans); color: ' + (v >= 0 ? 'var(--profit)' : 'var(--loss)') + '; ' + (v >= 0 ? 'bottom: calc(33.4% + ' + h.toFixed(1) + '% + 4px)' : 'top: calc(66.6% + ' + h.toFixed(1) + '% + 4px)')
        };
      })
    };

    // Settings
    const levels = lvDefs.map(([k, label, x]) => {
      const on = k === lv[0];
      return { label, pct: Math.round(x * 100) + '%', on: on ? 'true' : 'false', pick: () => this.setState({ level: k, archive:false }),
        style: 'display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 9px 4px; border-radius: 8px; cursor: pointer; font: 600 12px/1 var(--font-sans); border: 1px solid ' + (on ? 'var(--ink-1)' : 'var(--line-2)') + '; background: ' + (on ? 'var(--ink-1)' : 'transparent') + '; color: ' + (on ? 'var(--ink-inverse)' : 'var(--ink-2)') };
    });
    const covers = '+' + Math.round(lv[2] / (1 - lv[2]) * 100) + '%';
    const modesInfo = [
      { name: 'Grid', when: 'ADX below 20', dot: 'flex: 0 0 auto; width: 8px; height: 8px; margin-top: 4px; border-radius: 2px; background: ' + GRIDC,
        what: !Number.isFinite(gLo) ? 'Waiting for current price and ATR.' : RULES.gridLevels + ' grids, ' + fmtP(gLo) + ' to ' + fmtP(gHi) + ' (±' + halfPct.toFixed(1) + '%, 12 x ATR). Stop ' + RULES.stopSteps + ' steps outside. 1x.' },
      { name: 'Neutral Carry', when: 'ADX above 25', dot: 'flex: 0 0 auto; width: 8px; height: 8px; margin-top: 4px; border-radius: 2px; background: ' + CARRYC,
        what: 'Holds ' + d.coll + ' and shorts the same size. Enters only when 7d funding is above 5%. Stays at least 7 days.' },
      { name: 'USDC (waiting)', when: 'trend, no funding', dot: 'flex: 0 0 auto; width: 8px; height: 8px; margin-top: 4px; border-radius: 2px; border: 1px solid var(--ink-3)',
        what: 'Holds USDC and earns nothing until funding qualifies or the market turns to range.' }
    ];
    const rules = [
      'Reads ADX(14) on closed four-hour candles.',
      'Below 20 is range, above 25 is trend, in between keeps the current regime.',
      'Changes regime only after 3 candles in a row agree.',
      'Closes one mode and confirms the account is flat before starting the next.',
      'Leaves Neutral Carry at once if 24h funding falls below -30% a year.'
    ].map((text, i) => ({ n: (i + 1) + '.', text }));
    const hist = {
      label: bt?.label ?? 'Backtest unavailable', apr: show(bt?.apr,true), color:bt?.apr < 0 ? 'var(--loss)' : 'var(--profit)',
      years: btYears.map(([y, v]) => ({ text: y + ' ' + pctS(v), style: 'height: 20px; padding: 0 7px; font-size: 11px; background: ' + (v >= 0 ? 'rgb(47 212 140 / 0.12)' : 'rgb(229 72 77 / 0.14)') + '; color: ' + (v >= 0 ? 'var(--profit)' : 'var(--loss)') }))
    };

    const amt = parseFloat(st.amount);
    const ok = isFinite(amt) && amt >= 50 && (AVAIL === null || amt <= AVAIL);
    let amtHint = '';
    if (st.amount !== '' && !isFinite(amt)) amtHint = 'Enter an amount in USDC';
    else if (isFinite(amt) && amt < 50) amtHint = 'Minimum 50 USDC';
    else if (AVAIL !== null && amt > AVAIL) amtHint = 'Above your available balance';
    const pct = AVAIL > 0 && isFinite(amt) ? Math.max(0, Math.min(100, Math.round(amt / AVAIL * 100))) : 0;

    // Simulated agent rows (front-end only). In the app they come from GET /v1/owners/:owner/agents.
    const pad2 = (x) => String(x).padStart(2, '0');
    const stamp = (ms) => { const t = new Date(ms); return t.getFullYear() + '-' + pad2(t.getMonth() + 1) + '-' + pad2(t.getDate()) + '\n' + pad2(t.getHours()) + ':' + pad2(t.getMinutes()) + ':' + pad2(t.getSeconds()); };
    const dur = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), mi = Math.floor(s % 3600 / 60); return (h ? h + 'h ' : '') + mi + 'm ' + (s % 60) + 's'; };
    const usd = (v) => (v >= 0 ? '+' : '') + v.toFixed(4) + ' USDC';
    const col = (v) => v >= 0 ? 'var(--profit)' : 'var(--loss)';
    const runningN = st.agents.filter((a) => !a.stopped).length;
    const rows = st.kind !== 'regime' ? [] : st.agents.filter((a) => (st.pos === 'running' ? !a.stopped : !!a.stopped)).map((a) => {
      const end = a.stopped || st.now;
      const sec = (end - a.created) / 1000;
      const switches = Math.floor(sec / 90);
      const cycle = ['grid', 'carry'];
      const startIdx = a.mode === 'carry' ? 1 : 0;
      const mo = a.mode === 'flat' && switches === 0 ? 'flat' : cycle[(startIdx + switches) % 2];
      let gp = 0, fd = 0;
      for (let k = 0; k <= switches; k++) {
        const segMode = a.mode === 'flat' && k === 0 ? 'flat' : cycle[(startIdx + k) % 2];
        const segSec = Math.min(90, sec - k * 90);
        if (segMode === 'grid') gp += Math.floor(segSec / 30) * (a.invest / 20) * 0.0094;
        if (segMode === 'carry') fd += a.invest * (1 - a.buffer) * 0.109 / 8760 * (segSec / 3600) * 600;
      }
      return {
        perp: a.market + '-PERP', level: a.levelName, time: stamp(a.created), invest: a.invest.toFixed(2) + ' USDC',
        mode: MODE_NAME[mo], modeStyle: modeTag(mo),
        regime: (mo === 'grid' ? 'Range' : (mo === 'carry' ? 'Trend' : 'Trend')) + '\nADX ' + (mo === 'grid' ? '17.4' : '27.9'),
        switches: String(switches), gp: usd(gp), gpColor: col(gp), fd: usd(fd), fdColor: col(fd), tp: usd(gp + fd), tpColor: col(gp + fd),
        duration: dur(end - a.created),
        status: a.stopped ? 'Simulation stopped' : 'Simulated', statusColor: a.stopped ? 'var(--ink-3)' : 'var(--profit)', running: !a.stopped,
        stop: () => this.setState({ agents: st.agents.map((x) => (x.uid === a.uid ? Object.assign({}, x, { stopped: Date.now() }) : x)) })
      };
    });
    const hasRunning = runningN > 0;
    const posTabs = [['running', 'Running'], ['history', 'History']].map(([k, label]) => ({ label, cls: 'sol-pill' + (st.pos === k ? ' sol-pill--on' : ''), pick: () => this.setState({ pos: k }) }));

    const create = () => {
      if (!ok || !nMode || hasRunning) return;
      const t = Date.now();
      const agent = { uid: t, market: id, invest: amt, buffer: lv[2], levelName: lv[1] + ' buffer', mode: nMode, created: t, stopped: null };
      this.setState({ agents: [agent].concat(st.agents), pos: 'running', kind: 'regime', now: t, toast: id + '-PERP Smart Switch simulation started with ' + amt.toFixed(2) + ' USDC. Starting in ' + MODE_NAME[nMode] + '.' });
      clearTimeout(this.toastT);
      this.toastT = setTimeout(() => this.setState({ toast: '' }), 3500);
    };

    const clampW = (w) => Math.max(320, Math.min(620, w));
    const clampH = (h) => Math.max(320, Math.min(totalH - 220, h));
    return {
      m, stats, now, rootStyle, termStyle, chartStyle, posStyle, sideStyle,
      chartTabs, indicator: path.points, bt: btv, isChart: st.chart === 'chart', isBacktest: st.chart === 'backtest',
      availableText, sliderDisabled: !(AVAIL > 0), runningN, posTabs,
      rows, hasRows: rows.length > 0, noRows: rows.length === 0, hasRunning,
      marketOpts: ['SOL', 'BTC', 'ETH', 'HYPE'].map((k) => ({ id: k })),
      setMarket: (e) => this.setState({ market: e.target.value, archive:false }),
      levels, levelGrid: 'display: grid; gap: 6px; grid-template-columns: repeat(' + lvDefs.length + ', 1fr)', covers,
      modes: modesInfo, rules, hist,
      showRules: st.rules, toggleRules: () => this.setState({ rules: !st.rules }), rulesChevron: st.rules ? 'transform: rotate(180deg)' : '',
      amount: st.amount, pct,
      amtCls: 'fl-input fl-input--with-suffix' + (amtHint ? ' fl-input--invalid' : ''), amtBad: !!amtHint, amtHint,
      setAmount: (e) => this.setState({ amount: e.target.value }),
      setPct: (e) => AVAIL > 0 && this.setState({ amount: String(Math.floor(AVAIL * Number(e.target.value) * 10000) / 1e6) }),
      create, createOff: !ok || !nMode || hasRunning, createLabel: hasRunning ? 'Simulation running' : 'Start simulation',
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
<style dangerouslySetInnerHTML={{ __html: "\nbody{margin:0;background:#15191d}\na:not(.fl-btn){color:#86dc57}a:not(.fl-btn):hover{color:#9ce676}\n.fl-btn{transition:background-color 140ms,box-shadow 160ms,transform 160ms,filter 140ms,color 140ms}\na.fl-btn--primary,a.fl-btn--primary:hover,a.fl-btn--primary:visited{color:var(--action-primary-fg)}\n.fl-btn--primary:hover:not(:disabled){background:#9ce676;box-shadow:0 0 0 3px rgb(134 220 87 / 0.18),0 8px 22px -8px rgb(134 220 87 / 0.65);transform:translateY(-1px)}\n.fl-btn--lg.fl-btn--block:not(.fl-btn--primary):not(.fl-btn--secondary):hover:not(:disabled){filter:brightness(1.1);box-shadow:0 8px 22px -10px rgb(0 0 0 / 0.7);transform:translateY(-1px)}\n.fl-btn:active:not(:disabled){transform:none;box-shadow:none;filter:none}\n.fl-btn--secondary:hover:not(:disabled){border-color:var(--ink-3)}\n.cd-split{background:transparent;border:none;padding:0;transition:background-color 130ms}\n.cd-split:hover,.cd-split:focus-visible{background:rgb(134 220 87 / 0.35);outline:none}\n@media (max-width:960px){.cd-term{grid-template-columns:1fr !important}.cd-split{display:none}.cd-side{border-left:none !important;border-top:1px solid rgb(255 255 255 / 0.07)}}\n" }} />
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
<TokenMark symbol={v.m.id} logo={v.m.coin} size={28} />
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
{"Smart Switch · Phoenix"}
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
{v.isChart && <>
<div className="sol-chart-key sol-switch-key" aria-label="Historical signals on closed four-hour candles">
  <b>4H</b>
  <span title="Signals at candle close. Unshaded candles have insufficient data.">Historical signals</span>
  <span><i style={{ color: switchColors.grid }} />Grid (range)</span>
  <span><i style={{ color: switchColors.carry }} />Neutral Carry (trend)</span>
  <span><i style={{ color: switchColors.flat }} />USDC (waiting)</span>
</div>
<PerpChart key={v.m.id} symbol={v.m.id} timeframe="4h" indicator={v.indicator} fill />
</>}
{v.isBacktest ? (<>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "16px", flex: "1", minHeight: "0", overflow: "auto", padding: "14px 16px" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "11px", color: "var(--ink-3)" }}>
<span>
{v.bt.period}
</span>
<span style={{ flex: "1" }} />
<span>
{v.bt.source}
</span>
</div>
{" "}
<div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "8px" }}>
{" "}
{(v.bt.stats || []).map((s, __i0) => (<React.Fragment key={__i0}>
{" "}
<span style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{s.label}
</span>
<span style={{ font: "700 18px/1 var(--font-sans)", color: s.color }}>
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
<span style={{ fontSize: "12px", color: "var(--ink-3)" }}>
{"Time in each mode"}
</span>
{" "}
<div style={{ display: "flex", height: "10px", borderRadius: "999px", overflow: "hidden", background: "var(--raised-3)" }}>
{" "}
<div style={css(v.bt.wGrid)} />
<div style={css(v.bt.wCarry)} />
{" "}
</div>
{" "}
<div style={{ display: "flex", gap: "16px", fontSize: "12px" }}>
<span>
<span style={{ color: "#86dc57" }}>
{"Grid"}
</span>
{" "}{v.bt.tGrid}
</span>
<span>
<span style={{ color: "#6EA0FF" }}>
{"Neutral Carry"}
</span>
{" "}{v.bt.tCarry}
</span>
<span>
<span style={{ color: "var(--ink-3)" }}>
{"USDC"}
</span>
{" "}{v.bt.tFlat}
</span>
</div>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
{" "}
<span style={{ fontSize: "12px", color: "var(--ink-3)" }}>
{"Calendar-year returns on available history"}
</span>
{" "}
<div style={{ display: "flex", alignItems: "stretch", gap: "10px", height: "150px" }}>
{" "}
{(v.bt.years || []).map((y, __i0) => (<React.Fragment key={__i0}>
{" "}
<div style={{ display: "flex", flexDirection: "column", flex: "1", minWidth: "0", maxWidth: "120px" }}>
{" "}
<div style={{ position: "relative", flex: "1" }}>
{" "}
<div style={{ position: "absolute", left: "0", right: "0", top: "66.6%", height: "1px", background: "var(--line-2)" }} />
{" "}
<div style={css(y.bar)} />
{" "}
<span style={css(y.valStyle)}>
{y.value}
</span>
{" "}
</div>
{" "}
<span style={{ paddingTop: "6px", textAlign: "center", fontSize: "11px", color: "var(--ink-3)" }}>
{y.year}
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
<div style={{ display: "flex", gap: "8px", padding: "10px 12px", borderRadius: "8px", background: "var(--raised-2)", fontSize: "12px", lineHeight: "1.45", color: "var(--ink-2)" }}>
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "0 0 auto", marginTop: "1px" }}>
<circle cx="12" cy="12" r="8.6" />
<path d="M12 11.2v5.4" />
<circle cx="12" cy="8.2" r="1.1" fill="currentColor" stroke="none" />
</svg>
<span>
{"Over the same period this stayed below Neutral Carry alone. It gives up some yield for spending part of the time in Grid instead of waiting in USDC."}
</span>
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
<AgentModeTabs active="regime" market={v.m.id} running={v.runningN} />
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
{"Running now"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Regime"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Switches"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Grid profit"}
</th>
<th style={{ padding: "10px 12px", fontWeight: "500" }}>
{"Funding earned"}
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
<span className="sol-tag" style={{ height: "17px", padding: "0 5px", fontSize: "10px", color: "#FFFFFF", backgroundColor: "#3A3F43" }}>
{"1x"}
</span>
</span>
{" "}
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"Smart Switch · "}{r.level}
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
<span className="sol-tag" style={css(r.modeStyle)}>
{r.mode}
</span>
</td>
<td style={{ padding: "12px", whiteSpace: "pre-line", lineHeight: "1.5" }}>
{r.regime}
</td>
<td style={{ padding: "12px" }}>
{r.switches}
</td>
<td style={{ padding: "12px", color: r.gpColor }}>
{r.gp}
</td>
<td style={{ padding: "12px", color: r.fdColor }}>
{r.fd}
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
{"No agents found"}
</span>
{" "}
<RelatedStrategyCards strategy="regime" market={v.m.id} onSelect={setup => this.openSetup(setup)} />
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
<aside className="cd-side sol-switch-settings" aria-label="Smart Switch settings" style={css(v.sideStyle)}>
{" "}
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", padding: "14px 18px", borderBottom: "1px solid var(--line-1)" }}>
{" "}
<span style={{ display: "flex", alignItems: "center", gap: "8px", font: "700 16px/1 var(--font-sans)" }}>
<img src="/assets/design/icon-regime.png" alt="" style={{ width: "20px", height: "20px", display: "block" }} />
{"Smart Switch"}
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
{"1. Every 4 hours the agent reads ADX, a trend-strength gauge."}
</span>
{" "}
<span>
{"2. Range (below 20): it runs a Grid."}
</span>
{" "}
<span>
{"3. Trend (above 25): it runs Neutral Carry if funding pays, else waits in USDC."}
</span>
{" "}
<span>
{"4. It switches only after 3 candles agree, and closes one mode before the next."}
</span>
{" "}
</div>
{" "}
</>) : null}
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
{" "}
<span style={{ font: "600 14px/1 var(--font-sans)" }}>
{"Market now"}
</span>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "14px", padding: "14px 16px", borderRadius: "10px", background: "var(--raised-2)" }}>
{" "}
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
{" "}
<span style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"Regime"}
</span>
<span style={{ font: "700 20px/1 var(--font-sans)", color: v.now.regColor }}>
{v.now.regime}
</span>
</span>
{" "}
<span style={{ display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-end" }}>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"Agent would run"}
</span>
<span className="sol-tag" style={css(v.now.modeStyle)}>
{v.now.mode}
</span>
</span>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
{" "}
<div style={{ position: "relative", height: "8px", borderRadius: "999px", overflow: "hidden", display: "flex" }}>
{" "}
<div style={{ width: "40%", background: "rgb(134 220 87 / 0.35)" }} />
<div style={{ width: "10%", background: "var(--raised-3)" }} />
<div style={{ width: "50%", background: "rgb(110 160 255 / 0.4)" }} />
{" "}
</div>
{" "}
<div style={{ position: "relative", height: "12px" }}>
{" "}
{v.now.adx !== '--' && <span style={css(v.now.marker)} />}
{" "}
</div>
{" "}
<div style={{ position: "relative", height: "10px", fontSize: "10px", color: "var(--ink-3)" }}>
<span style={{ position: "absolute", left: "0" }}>
{"0"}
</span>
<span style={{ position: "absolute", left: "40%", transform: "translateX(-100%)" }}>
{"20"}
</span>
<span style={{ position: "absolute", left: "50%", transform: "translateX(2px)" }}>
{"25"}
</span>
<span style={{ position: "absolute", right: "0" }}>
{"50"}
</span>
</div>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "12px", borderTop: "1px solid var(--line-1)" }}>
{" "}
{(v.now.rows || []).map((r, __i0) => (<React.Fragment key={__i0}>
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
</div>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
{" "}
<label htmlFor="amt" style={{ font: "600 14px/1 var(--font-sans)" }}>
{"1. Investment"}
</label>
{" "}
<UsdcAllocation id="amt" inputClass={v.amtCls} placeholder="> 50" value={v.amount} onChange={v.setAmount} percent={v.pct} onPercentChange={v.setPct} disabled={v.sliderDisabled}/>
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
{v.availableText}
</span>
</div>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
{" "}
<span style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
<span style={{ font: "600 14px/1 var(--font-sans)" }}>
{"2. Safety buffer"}
</span>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{"used in Neutral Carry"}
</span>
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
</button>
{" "}
</React.Fragment>))}
{" "}
</div>
{" "}
<span style={{ fontSize: "12px", color: "var(--ink-3)" }}>
{"Covers a price rise of "}
<span style={{ color: "var(--ink-1)", fontWeight: "600" }}>
{v.covers}
</span>
{" before a rebalance."}
</span>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
{" "}
<button type="button" aria-expanded={this.state.modesOpen} aria-controls="switch-mode-descriptions"
  onClick={() => this.setState(prev => ({ modesOpen: !prev.modesOpen }))}
  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", padding: 0, border: 0, background: "none", cursor: "pointer", color: "var(--ink-1)", font: "600 14px/1.3 var(--font-sans)" }}>
  What each mode does
  <span style={{ fontSize: "11px", color: "var(--ink-3)" }}>{this.state.modesOpen ? "Hide" : "Expand"}</span>
</button>
<div id="switch-mode-descriptions" hidden={!this.state.modesOpen} style={{ display: this.state.modesOpen ? "grid" : "none", gap: "10px" }}>
{(v.modes || []).map((x, __i0) => (<React.Fragment key={__i0}>
{" "}
<div style={{ display: "flex", gap: "10px", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--line-2)" }}>
{" "}
<span style={css(x.dot)} />
{" "}
<span style={{ display: "flex", flexDirection: "column", gap: "5px", minWidth: "0", flex: "1" }}>
{" "}
<span style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
<span style={{ font: "600 13px/1.2 var(--font-sans)" }}>
{x.name}
</span>
<span style={{ fontSize: "11px", color: "var(--ink-3)" }}>
{x.when}
</span>
</span>
{" "}
<span style={{ fontSize: "12px", lineHeight: "1.45", color: "var(--ink-2)" }}>
{x.what}
</span>
{" "}
</span>
{" "}
</div>
{" "}
</React.Fragment>))}
</div>
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
{" "}
<button type="button" onClick={v.toggleRules} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0", border: "none", background: "none", cursor: "pointer", color: "var(--ink-1)", font: "600 13px/1 var(--font-sans)" }}>
{"Switch rules"}
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={css(v.rulesChevron)}>
<path d="M7 10l5 5 5-5" />
</svg>
</button>
{" "}
{v.showRules ? (<>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "12px", lineHeight: "1.45", color: "var(--ink-2)" }}>
{" "}
{(v.rules || []).map((r, __i0) => (<React.Fragment key={__i0}>
<span style={{ display: "flex", gap: "8px" }}>
<span style={{ color: "var(--ink-3)" }}>
{r.n}
</span>
<span>
{r.text}
</span>
</span>
</React.Fragment>))}
{" "}
</div>
{" "}
</>) : null}
{" "}
</div>
{" "}
<div style={{ display: "flex", flexDirection: "column", gap: "10px", padding: "12px 14px", borderRadius: "10px", background: "var(--raised-2)" }}>
{" "}
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
<span className="sol-dotted" style={{ fontSize: "12px", color: "var(--ink-3)" }}>
{v.hist.label}
</span>
<span style={{ font: "700 16px/1 var(--font-sans)", color: v.hist.color }}>
{v.hist.apr}
</span>
</div>
{" "}
<div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
{" "}
{(v.hist.years || []).map((y, __i0) => (<React.Fragment key={__i0}>
<span className="sol-tag" style={css(y.style)}>
{y.text}
</span>
</React.Fragment>))}
{" "}
</div>
{" "}
</div>
{" "}
<button type="button" className="fl-btn fl-btn--lg fl-btn--block" disabled={!!(v.createOff) && v.createOff !== 'false'} onClick={v.create} style={{ height: "44px", background: "var(--brand)", color: "var(--ink-inverse)", fontWeight: "600" }}>
{v.createLabel}
</button>
{" "}
{v.hasRunning ? (<>
<span style={{ textAlign: "center", fontSize: "12px", color: "var(--ink-3)" }}>
{"Stop this simulation before starting another."}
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
{"Simulation started"}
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
