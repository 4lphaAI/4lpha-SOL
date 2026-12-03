// 4lpha Grid and Regime Switch backtest (perps, hourly).
// Usage: node grid-regime-backtest.mjs [--refresh]   (run carry-backtest.mjs first: it caches Hyperliquid funding)
// Prices: Binance USDT-M futures 1h klines (public). Funding: Hyperliquid hourly (cached by carry-backtest.mjs).
// Strategies:
//   grid       - neutral perp grid, always on; re-centres after a stop-out
//   regime     - Regime Switch: range -> grid, trend + positive funding -> carry, otherwise flat
//   carry      - funding carry alone (7-day rules), same engine, for comparison
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(HERE, 'data');
const OUT = path.join(HERE, 'results');
fs.mkdirSync(DATA, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });
const REFRESH = process.argv.includes('--refresh');
const HOUR = 3600_000, DAY = 24 * HOUR;
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// ---------- assumptions ----------
const CAPITAL = 10_000;
const FEES = { makerBps: 0.5, takerBps: 3.5, perpImpactBps: 2 }; // Phoenix
const COINS = {
  SOL:  { binance: 'SOLUSDT',  spotSlipBps: 3 },
  BTC:  { binance: 'BTCUSDT',  spotSlipBps: 12 },
  ETH:  { binance: 'ETHUSDT',  spotSlipBps: 3 },
  HYPE: { binance: 'HYPEUSDT', spotSlipBps: 18 },
};
const GRID = {
  levels: 20,            // levels across the range
  halfWidthAtr: 12,      // half range = 12 x ATR(14) on 4h bars (clamped 3-25 %); sweep showed 4 x stops out weekly
  notionalX: 1,          // total grid notional = 1 x capital, so a full one-sided fill is ~0.5x
  stopSteps: 2,          // stop out when price leaves the range by 2 grid steps
};
// optional overrides for parameter sweeps: --hw=8 --stop=3 --levels=30 --notional=1 --adxlow=15 --only=SOL,BTC --tag=x
const ARG = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--') && a.includes('=')).map((a) => a.slice(2).split('=')));
if (ARG.hw) GRID.halfWidthAtr = +ARG.hw;
if (ARG.stop) GRID.stopSteps = +ARG.stop;
if (ARG.levels) GRID.levels = +ARG.levels;
if (ARG.notional) GRID.notionalX = +ARG.notional;
const REGIME = {
  adxLow: 20, adxHigh: 25,   // ADX(14) on 4h: < 20 range, > 25 trend, hysteresis between
  confirmBars: 3,            // 4h bars a new regime must hold before switching
  carryEnterApr: 0.05, carryExitApr: 0.0, carryMinHoldDays: 7, carryPanicApr: -0.30,
};
const CARRY_DEPLOY = 0.9;
if (ARG.adxlow) REGIME.adxLow = +ARG.adxlow;
if (ARG.adxhigh) REGIME.adxHigh = +ARG.adxhigh;
const ONLY = ARG.only ? ARG.only.split(',') : null;
const STRATS = ARG.strats ? ARG.strats.split(',') : ['grid', 'regime', 'carry'];
const TAG = ARG.tag ? '-' + ARG.tag : '';

// ---------- data ----------
async function cached(name, loader) {
  const file = path.join(DATA, name);
  if (!REFRESH && fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const v = await loader(); fs.writeFileSync(file, JSON.stringify(v)); return v;
}
const binance1h = (sym) => cached(`bn_${sym}_1h.json`, async () => {
  const rows = []; let start = Date.UTC(2023, 4, 12);
  for (;;) {
    const res = await fetch(`https://fapi.binance.com/fapi/v1/klines?symbol=${sym}&interval=1h&startTime=${start}&limit=1500`);
    if (!res.ok) { await sleep(2000); continue; }
    const k = await res.json();
    if (!k.length) break;
    for (const c of k) rows.push({ t: c[0], o: +c[1], h: +c[2], l: +c[3], c: +c[4] });
    if (k.length < 1500) break;
    start = k[k.length - 1][0] + HOUR; await sleep(150);
  }
  return rows;
});
function fundingMap(coin) {
  const file = path.join(DATA, `hl_${coin}_funding.json`);
  if (!fs.existsSync(file)) throw new Error('run carry-backtest.mjs first (needs ' + file + ')');
  const m = new Map();
  for (const r of JSON.parse(fs.readFileSync(file, 'utf8'))) m.set(Math.floor(r.t / HOUR), r.rate);
  return m;
}

// ---------- indicators on 4h bars ----------
function to4h(bars) {
  const out = [];
  for (const b of bars) {
    const k = Math.floor(b.t / (4 * HOUR));
    const last = out[out.length - 1];
    if (last && last.k === k) { last.h = Math.max(last.h, b.h); last.l = Math.min(last.l, b.l); last.c = b.c; last.end = b.t; }
    else out.push({ k, t: b.t, end: b.t, o: b.o, h: b.h, l: b.l, c: b.c });
  }
  // Wilder ATR and ADX(14)
  const n = 14; let atr = null, pdm = 0, ndm = 0, adx = null; const dxs = [];
  for (let i = 1; i < out.length; i++) {
    const b = out[i], p = out[i - 1];
    const tr = Math.max(b.h - b.l, Math.abs(b.h - p.c), Math.abs(b.l - p.c));
    const up = b.h - p.h, dn = p.l - b.l;
    const pd = up > dn && up > 0 ? up : 0, nd = dn > up && dn > 0 ? dn : 0;
    if (i <= n) { atr = (atr ?? 0) + tr / n; pdm += pd / n; ndm += nd / n; }
    else { atr = (atr * (n - 1) + tr) / n; pdm = (pdm * (n - 1) + pd) / n; ndm = (ndm * (n - 1) + nd) / n; }
    b.atr = atr;
    if (i >= n) {
      const pdi = 100 * pdm / atr, ndi = 100 * ndm / atr;
      const dx = pdi + ndi ? 100 * Math.abs(pdi - ndi) / (pdi + ndi) : 0;
      dxs.push(dx);
      if (dxs.length === n) adx = dxs.reduce((a, c) => a + c, 0) / n;
      else if (dxs.length > n) adx = (adx * (n - 1) + dx) / n;
      b.adx = adx;
    }
  }
  return out;
}

// ---------- engine ----------
function run(bars, fmap, coin, strategy) {
  const { spotSlipBps } = COINS[coin];
  const perpTaker = (FEES.takerBps + FEES.perpImpactBps) / 1e4, perpMaker = FEES.makerBps / 1e4;
  const spotCost = spotSlipBps / 1e4;
  const bars4 = to4h(bars);
  const by4 = new Map(bars4.map((b) => [b.k, b]));
  let cash = CAPITAL;        // USDC (perp PnL settled here via trades at fill prices)
  let perpQty = 0;           // signed perp position (grid: +/-, carry: negative)
  let spotQty = 0;           // carry spot collateral
  let fees = 0, fundingPaid = 0, gridFills = 0, stops = 0, switches = 0, liquidated = false;
  let mode = 'flat', grid = null, carryEnteredAt = 0;
  let regime = 'unknown', pending = null, pendingCount = 0;
  const fwin = []; const equityDaily = []; const modeHours = { flat: 0, grid: 0, carry: 0 };
  const equity = (p) => cash + perpQty * p + spotQty * p;
  const perpTrade = (dq, price, rate) => { cash -= dq * price; const f = Math.abs(dq) * price * rate; cash -= f; fees += f; perpQty += dq; };
  const spotTrade = (dq, price) => { cash -= dq * price; const f = Math.abs(dq) * price * spotCost; cash -= f; fees += f; spotQty += dq; };

  const closeAll = (p) => {
    if (perpQty) perpTrade(-perpQty, p, perpTaker);
    if (spotQty) spotTrade(-spotQty, p);
    grid = null;
  };
  const startGrid = (p, b4) => {
    const atr = b4?.atr ?? p * 0.02;
    const half = Math.min(Math.max(GRID.halfWidthAtr * atr, p * 0.03), p * 0.25);
    const lo = p - half, hi = p + half, step = (hi - lo) / GRID.levels;
    const qty = GRID.notionalX * equity(p) / GRID.levels / p;
    // levels below price hold buy orders, above hold sell orders; each level fills once until re-armed
    const levels = [];
    for (let i = 0; i <= GRID.levels; i++) { const px = lo + i * step; levels.push({ px, side: px < p ? 'buy' : px > p ? 'sell' : null }); }
    grid = { lo, hi, step, qty, levels };
  };
  const gridPath = (prices) => { // walk o -> extreme -> extreme -> c, filling crossed levels in order
    for (let s = 1; s < prices.length; s++) {
      const a = prices[s - 1], b = prices[s];
      const lv = grid.levels.map((x, i) => ({ ...x, i })).filter((x) => x.side && (a < b ? x.px > a && x.px <= b && x.side === 'sell' : x.px < a && x.px >= b && x.side === 'buy'));
      lv.sort((x, y) => (a < b ? x.px - y.px : y.px - x.px));
      for (const x of lv) {
        const L = grid.levels[x.i];
        if (L.side !== x.side) continue;
        perpTrade(x.side === 'buy' ? grid.qty : -grid.qty, L.px, perpMaker); gridFills++;
        L.side = null;
        // re-arm the opposite order one level away
        const j = x.side === 'buy' ? x.i + 1 : x.i - 1;
        if (grid.levels[j]) grid.levels[j].side = x.side === 'buy' ? 'sell' : 'buy';
      }
    }
  };

  let lastDay = -1;
  for (let idx = 0; idx < bars.length; idx++) {
    const b = bars[idx];
    const hourKey = Math.floor(b.t / HOUR);
    const rate = fmap.get(hourKey) ?? 0;
    fwin.push(rate); if (fwin.length > 168) fwin.shift();
    const avg = (n) => { const w = fwin.slice(-n); return w.reduce((a, c) => a + c, 0) / w.length * 24 * 365; };
    // funding on perp position at the open price (positive rate: longs pay)
    if (perpQty) { const pay = perpQty * b.o * rate; cash -= pay; fundingPaid += pay; }

    // grid fills inside this hour
    if (mode === 'grid' && grid) {
      const path = b.c >= b.o ? [b.o, b.l, b.h, b.c] : [b.o, b.h, b.l, b.c];
      gridPath(path);
      if (b.h > grid.hi + GRID.stopSteps * grid.step || b.l < grid.lo - GRID.stopSteps * grid.step) {
        closeAll(b.c); stops++;
        if (strategy === 'grid') startGrid(b.c, by4.get(Math.floor(b.t / (4 * HOUR)) - 1));
        else mode = 'flat';
      }
    }

    // regime update on each completed 4h bar
    const k = Math.floor(b.t / (4 * HOUR));
    const isBarEnd = (b.t + HOUR) % (4 * HOUR) === 0;
    if (isBarEnd) {
      const b4 = by4.get(k);
      if (b4?.adx != null) {
        const raw = b4.adx < REGIME.adxLow ? 'range' : b4.adx > REGIME.adxHigh ? 'trend' : regime;
        if (raw !== regime) { if (pending === raw) pendingCount++; else { pending = raw; pendingCount = 1; } if (pendingCount >= REGIME.confirmBars) { regime = raw; pending = null; pendingCount = 0; } }
        else { pending = null; pendingCount = 0; }
      }
    }

    // decide target mode
    let target = mode;
    const carryOk = fwin.length >= 168 && avg(168) > REGIME.carryEnterApr;
    const carryExit = fwin.length >= 168 && (avg(24) < REGIME.carryPanicApr || (avg(168) < REGIME.carryExitApr && b.t - carryEnteredAt >= REGIME.carryMinHoldDays * DAY));
    if (strategy === 'grid') target = 'grid';
    else if (strategy === 'carry') target = mode === 'carry' ? (carryExit ? 'flat' : 'carry') : (carryOk ? 'carry' : 'flat');
    else if (isBarEnd || mode === 'flat') {
      if (mode === 'carry') target = carryExit ? 'flat' : (regime === 'range' && b.t - carryEnteredAt >= REGIME.carryMinHoldDays * DAY ? 'grid' : 'carry');
      else if (regime === 'range') target = 'grid';
      else if (regime === 'trend' && carryOk) target = 'carry';
      else target = mode === 'grid' && regime === 'range' ? 'grid' : 'flat';
    }
    if (target !== mode || (target === 'grid' && !grid)) {
      if (target !== mode) { closeAll(b.c); if (mode !== 'flat' || target !== 'flat') switches++; }
      if (target === 'grid') startGrid(b.c, by4.get(k - 1));
      if (target === 'carry') { const q = CARRY_DEPLOY * equity(b.c) / b.c; spotTrade(q, b.c); perpTrade(-q, b.c, perpTaker); carryEnteredAt = b.t; }
      mode = target;
    }
    // carry: daily rebalance to 90 % deployed
    const day = Math.floor(b.t / DAY);
    if (mode === 'carry' && day !== lastDay) {
      const tq = CARRY_DEPLOY * equity(b.c) / b.c;
      if (Math.abs(spotQty - tq) / tq > 0.1) { const d = tq - spotQty; spotTrade(d, b.c); perpTrade(-d, b.c, perpTaker); }
    }
    // liquidation guard (perp margin = account equity; maintenance ~3 % of notional)
    const eq = equity(b.c);
    if (eq < 0.03 * Math.abs(perpQty) * b.c) { liquidated = true; closeAll(b.c); mode = 'flat'; }
    modeHours[mode]++;
    if (day !== lastDay) { lastDay = day; equityDaily.push({ t: day * DAY, equity: +eq.toFixed(2), mode }); }
  }
  return { equityDaily, fees, fundingPaid, gridFills, stops, switches, liquidated, modeHours };
}

function stats(r, bars) {
  const eq = r.equityDaily, first = eq[0], last = eq.at(-1);
  const years = (last.t - first.t) / (365 * DAY);
  let peak = -Infinity, maxDD = 0, ddFrom = null, worst = null;
  for (const e of eq) { if (e.equity > peak) { peak = e.equity; ddFrom = e.t; } const dd = 1 - e.equity / peak; if (dd > maxDD) { maxDD = dd; worst = { from: ddFrom, to: e.t }; } }
  const rets = eq.slice(1).map((e, i) => e.equity / eq[i].equity - 1);
  const mean = rets.reduce((a, c) => a + c, 0) / rets.length;
  const sd = Math.sqrt(rets.reduce((a, c) => a + (c - mean) ** 2, 0) / rets.length);
  const byYear = {};
  for (const e of eq) { const y = new Date(e.t).getUTCFullYear(); (byYear[y] ||= [e.equity, e.equity])[1] = e.equity; }
  let prev = CAPITAL; const yearRet = {};
  for (const [y, [, end]] of Object.entries(byYear)) { yearRet[y] = +(end / prev - 1).toFixed(4); prev = end; }
  const hold = bars.at(-1).c / bars[0].c - 1;
  const iso = (t) => new Date(t).toISOString().slice(0, 10);
  const tot = Object.values(r.modeHours).reduce((a, c) => a + c, 0);
  return {
    period: { from: iso(first.t), to: iso(last.t), years: +years.toFixed(2) },
    totalReturn: +(last.equity / CAPITAL - 1).toFixed(4),
    apr: +(Math.pow(last.equity / CAPITAL, 1 / years) - 1).toFixed(4),
    maxDrawdown: +maxDD.toFixed(4), maxDrawdownWindow: worst && { from: iso(worst.from), to: iso(worst.to) },
    sharpe: +(sd ? mean / sd * Math.sqrt(365) : 0).toFixed(2),
    returnByYear: yearRet, buyAndHold: +hold.toFixed(4),
    fees: +r.fees.toFixed(2), fundingPaid: +r.fundingPaid.toFixed(2), gridFills: r.gridFills, stops: r.stops, switches: r.switches, liquidated: r.liquidated,
    timeInMode: Object.fromEntries(Object.entries(r.modeHours).map(([m, h]) => [m, +(h / tot).toFixed(3)])),
  };
}

// ---------- run ----------
const pct = (x) => (x * 100).toFixed(1) + '%';
const summary = [];
for (const [coin, cfg] of Object.entries(COINS)) {
  if (ONLY && !ONLY.includes(coin)) continue;
  const bars = await binance1h(cfg.binance);
  const fmap = fundingMap(coin);
  for (const strategy of STRATS) {
    const r = run(bars, fmap, coin, strategy);
    const s = stats(r, bars);
    if (TAG) { console.log(`${TAG} ${coin} ${strategy} APR ${pct(s.apr)} DD ${pct(s.maxDrawdown)} stops ${s.stops} grid ${pct(s.timeInMode.grid ?? 0)} years ${JSON.stringify(s.returnByYear)}`); continue; }
    fs.writeFileSync(path.join(OUT, `${strategy}-${coin}.json`), JSON.stringify({ strategy, coin, assumptions: { CAPITAL, FEES, GRID, REGIME, CARRY_DEPLOY, spotSlipBps: cfg.spotSlipBps, prices: 'Binance USDT-M 1h', funding: 'Hyperliquid hourly' }, stats: s, equityDaily: r.equityDaily }));
    summary.push({ coin, strategy, ...s });
    console.log(`${coin.padEnd(4)} ${strategy.padEnd(6)} ${s.period.from}..${s.period.to} APR ${pct(s.apr)} DD ${pct(s.maxDrawdown)} Sharpe ${s.sharpe} hold ${pct(s.buyAndHold)} fills ${s.gridFills} stops ${s.stops} switches ${s.switches} liq ${s.liquidated} modes ${JSON.stringify(s.timeInMode)} years ${JSON.stringify(s.returnByYear)}`);
  }
}
if (TAG) process.exit(0);
fs.writeFileSync(path.join(OUT, 'grid-regime-summary.json'), JSON.stringify(summary, null, 2));
fs.writeFileSync(path.join(OUT, 'GRID-REGIME-SUMMARY.md'), [
  '# Grid and Regime Switch backtest', '',
  `Generated ${new Date().toISOString()}. Capital $${CAPITAL}. Prices: Binance USDT-M futures 1h (OHLC path o-l-h-c or o-h-l-c). Funding: Hyperliquid hourly. Fees: Phoenix maker ${FEES.makerBps} bps on grid fills, taker ${FEES.takerBps} + ${FEES.perpImpactBps} bps impact on market exits, Jupiter slippage on carry spot. Grid: ${GRID.levels} levels, half-width ${GRID.halfWidthAtr} x ATR(14, 4h) clamped 3-25 %, notional ${GRID.notionalX}x capital, stop ${GRID.stopSteps} step outside. Regime: ADX(14, 4h) < ${REGIME.adxLow} range, > ${REGIME.adxHigh} trend, ${REGIME.confirmBars}-bar confirmation; trend runs carry only when 7-day funding > ${REGIME.carryEnterApr * 100} %/yr. Backtest, not live results.`, '',
  '| Coin | Strategy | Period | APR | Max DD | Sharpe | By year | Buy & hold | Stops | Switches | Time in grid / carry / flat |',
  '|---|---|---|---|---|---|---|---|---|---|---|',
  ...summary.map((s) => `| ${s.coin} | ${s.strategy} | ${s.period.from} to ${s.period.to} | ${pct(s.apr)} | ${pct(s.maxDrawdown)} | ${s.sharpe} | ${Object.entries(s.returnByYear).map(([y, v]) => `${y}: ${pct(v)}`).join(', ')} | ${pct(s.buyAndHold)} | ${s.stops} | ${s.switches} | ${pct(s.timeInMode.grid ?? 0)} / ${pct(s.timeInMode.carry ?? 0)} / ${pct(s.timeInMode.flat ?? 0)} |`), '',
].join('\n'));
console.log('written', OUT);
