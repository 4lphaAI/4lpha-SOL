// 4lpha Funding Carry backtest (Phoenix-style: spot collateral + equal short perp, one account).
// Usage: node carry-backtest.mjs [--refresh]
// Data (public, no keys): Hyperliquid hourly funding + daily candles (2023-05 onward),
// Phoenix hourly funding (/v1/funding/{symbol}/rates). Results -> ./results/*.json, ./results/SUMMARY.md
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

// ---------- assumptions (edit here) ----------
const CAPITAL = 10_000;
const DEPLOY = 0.9;            // share of equity held as spot (= short notional); rest is USDC buffer
const PERP_TAKER_BPS = 3.5;    // Phoenix taker
const BUILDER_BPS = 0;         // 4lpha Flight fee per side, if any
const REBAL_BAND = 0.10;       // rebalance when position drifts >10% from target
const COINS = {
  // slippage per side from Jupiter quotes at $10K (2026-12-03); discount = Phoenix margin discount
  SOL:  { slipBps: 3,  discount: 0.20 },
  BTC:  { slipBps: 12, discount: 0.20 },
  ETH:  { slipBps: 3,  discount: 0.25 },
  HYPE: { slipBps: 18, discount: 0.35 },
};
const RULES = {
  enterApr: 0.05,      // enter when trailing 7-day average funding > 5% a year
  exitApr: 0.0,        // exit when trailing 7-day average < 0 ...
  minHoldDays: 7,      // ... after at least 7 days in the trade
  panicApr: -0.30,     // exit at once if trailing 24h average < -30% a year
};

// ---------- data ----------
async function postHL(body) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch('https://api.hyperliquid.xyz/info', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
    });
    if (res.ok) return res.json();
    await sleep(1500 * (attempt + 1));
  }
  throw new Error('Hyperliquid request failed: ' + JSON.stringify(body));
}

async function cached(name, loader) {
  const file = path.join(DATA, name);
  if (!REFRESH && fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const value = await loader();
  fs.writeFileSync(file, JSON.stringify(value));
  return value;
}

// [{t, rate}] rate = fraction per hour (positive: longs pay shorts)
const hlFunding = (coin) => cached(`hl_${coin}_funding.json`, async () => {
  const rows = [];
  let start = Date.UTC(2023, 0, 1);
  for (;;) {
    const page = await postHL({ type: 'fundingHistory', coin, startTime: start });
    if (!page.length) break;
    for (const r of page) rows.push({ t: r.time, rate: Number(r.fundingRate) });
    const last = page[page.length - 1].time;
    if (page.length < 500 || last >= Date.now() - HOUR) break;
    start = last + 1;
    await sleep(250);
  }
  return rows;
});

// [{t (day start ms), c}]
const hlDaily = (coin) => cached(`hl_${coin}_daily.json`, async () => {
  const k = await postHL({ type: 'candleSnapshot', req: { coin, interval: '1d', startTime: Date.UTC(2023, 0, 1), endTime: Date.now() } });
  return k.map((c) => ({ t: c.t, c: Number(c.c) }));
});

// Phoenix: fundingRatePercentage is percent per hour
const phxFunding = (coin) => cached(`phx_${coin}_funding.json`, async () => {
  const rows = new Map();
  const end = Date.now();
  for (let s = Date.UTC(2025, 10, 1); s < end; s += 7 * DAY) {
    const e = Math.min(end, s + 7 * DAY);
    const url = `https://perp-api.phoenix.trade/v1/funding/${coin}/rates?startTime=${s}&endTime=${e}&limit=10000`;
    const res = await fetch(url);
    if (res.ok) {
      const j = await res.json();
      for (const r of j.rates || []) rows.set(r.timestamp, Number(r.fundingRatePercentage) / 100);
    }
    await sleep(200);
  }
  return [...rows.entries()].sort((a, b) => a[0] - b[0]).map(([ts, rate]) => ({ t: ts * 1000, rate }));
});

// ---------- simulation ----------
function simulate(funding, daily, coin, mode) {
  const { slipBps, discount } = COINS[coin];
  const costRate = (PERP_TAKER_BPS + BUILDER_BPS + slipBps) / 1e4; // per side, on notional traded (both legs)
  const priceAt = (() => {
    const map = new Map(daily.map((d) => [Math.floor(d.t / DAY), d.c]));
    return (t) => { let d = Math.floor(t / DAY); for (let i = 0; i < 5; i++, d--) if (map.has(d)) return map.get(d); return null; };
  })();
  let cash = CAPITAL, qty = 0, lastP = null, inTrade = false, enteredAt = 0;
  let fundingEarned = 0, feesPaid = 0, trades = 0, hoursIn = 0, autoConvRisk = 0, lastRebalDay = -1;
  const equityDaily = [];
  const window = [];
  const trade = (deltaQty, p) => { // buy/sell spot AND change short by the same amount
    const notional = Math.abs(deltaQty) * p;
    const fee = notional * costRate * 2; // spot leg + perp leg
    cash -= fee; feesPaid += fee; qty += deltaQty; trades++;
    cash -= deltaQty * p; // spot bought with cash (sold -> cash in); short PnL is settled separately
  };
  for (const f of funding) {
    const p = priceAt(f.t);
    if (!p) continue;
    // mark-to-market: spot value changes are in qty*p; the short's PnL is settled into cash
    if (lastP !== null && qty > 0) cash += -qty * (p - lastP);
    lastP = p;
    // funding on the short (positive rate: short receives)
    if (qty > 0) { const fpay = qty * p * f.rate; cash += fpay; fundingEarned += fpay; hoursIn++; }
    window.push(f.rate); if (window.length > 168) window.shift();
    const avg = (n) => { const w = window.slice(-n); return w.reduce((a, b) => a + b, 0) / w.length * 24 * 365; };
    const equity = cash + qty * p;
    // decisions
    if (mode === 'always') {
      if (!inTrade) { inTrade = true; trade(DEPLOY * equity / p, p); }
    } else {
      if (!inTrade && window.length >= 168 && avg(168) > RULES.enterApr) { inTrade = true; enteredAt = f.t; trade(DEPLOY * equity / p, p); }
      else if (inTrade && window.length >= 168) {
        if (avg(24) < RULES.panicApr || (avg(168) < RULES.exitApr && f.t - enteredAt >= RULES.minHoldDays * DAY)) { trade(-qty, p); inTrade = false; }
      }
    }
    // daily rebalance back to DEPLOY share (keeps buffer, avoids Phoenix auto-conversion)
    const day = Math.floor(f.t / DAY);
    if (inTrade && day !== lastRebalDay) {
      lastRebalDay = day;
      const target = DEPLOY * (cash + qty * p) / p;
      if (Math.abs(qty - target) / target > REBAL_BAND) trade(target - qty, p);
      const debt = Math.max(0, -cash), discSpot = (1 - discount) * qty * p;
      if (discSpot > 0 && debt > 0.5 * discSpot) autoConvRisk++;
      equityDaily.push({ t: day * DAY, equity: +(cash + qty * p).toFixed(2), inTrade });
    } else if (day !== lastRebalDay) {
      lastRebalDay = day;
      equityDaily.push({ t: day * DAY, equity: +(cash + qty * p).toFixed(2), inTrade });
    }
  }
  return { equityDaily, fundingEarned, feesPaid, trades, hoursIn, totalHours: funding.length, autoConvRisk };
}

function stats(sim, funding) {
  const eq = sim.equityDaily;
  const first = eq[0], last = eq[eq.length - 1];
  const years = (last.t - first.t) / (365 * DAY);
  const total = last.equity / CAPITAL - 1;
  const cagr = Math.pow(last.equity / CAPITAL, 1 / years) - 1;
  let peak = -Infinity, maxDD = 0, ddStart = null, worst = null;
  for (const e of eq) {
    if (e.equity > peak) { peak = e.equity; ddStart = e.t; }
    const dd = 1 - e.equity / peak;
    if (dd > maxDD) { maxDD = dd; worst = { from: ddStart, to: e.t }; }
  }
  const monthly = {};
  for (const e of eq) { const m = new Date(e.t).toISOString().slice(0, 7); (monthly[m] ||= []).push(e.equity); }
  const months = Object.entries(monthly).map(([m, v], i, arr) => {
    const prevEnd = i ? arr[i - 1][1].at(-1) : CAPITAL; return { month: m, ret: v.at(-1) / prevEnd - 1 };
  });
  const yearly = {};
  for (const m of months) yearly[m.month.slice(0, 4)] = (yearly[m.month.slice(0, 4)] ?? 1) * (1 + m.ret);
  const fundingByYear = {};
  for (const f of funding) { const y = new Date(f.t).getUTCFullYear(); (fundingByYear[y] ||= []).push(f.rate); }
  const iso = (t) => new Date(t).toISOString().slice(0, 10);
  return {
    period: { from: iso(first.t), to: iso(last.t), years: +years.toFixed(2) },
    totalReturn: +total.toFixed(4), apr: +cagr.toFixed(4), maxDrawdown: +maxDD.toFixed(4),
    maxDrawdownWindow: worst ? { from: iso(worst.from), to: iso(worst.to) } : null,
    timeInMarket: +(sim.hoursIn / sim.totalHours).toFixed(3),
    fundingEarned: +sim.fundingEarned.toFixed(2), feesPaid: +sim.feesPaid.toFixed(2), trades: sim.trades,
    negativeMonths: months.filter((m) => m.ret < 0).length, months: months.length,
    worstMonth: months.reduce((a, b) => (b.ret < a.ret ? b : a), months[0]),
    returnByYear: Object.fromEntries(Object.entries(yearly).map(([y, v]) => [y, +(v - 1).toFixed(4)])),
    avgFundingAprByYear: Object.fromEntries(Object.entries(fundingByYear).map(([y, r]) => [y, +(r.reduce((a, b) => a + b, 0) / r.length * 24 * 365).toFixed(4)])),
    autoConversionRiskDays: sim.autoConvRisk,
  };
}

// ---------- run ----------
const pct = (x) => (x * 100).toFixed(1) + '%';
const summary = [];
for (const coin of Object.keys(COINS)) {
  const [hlF, daily] = [await hlFunding(coin), await hlDaily(coin)];
  let phx = [];
  try { phx = await phxFunding(coin); } catch (e) { console.warn('phoenix', coin, e.message); }
  for (const [source, funding] of [['hyperliquid', hlF], ['phoenix', phx]]) {
    if (funding.length < 24 * 30) { console.log(`${coin} ${source}: not enough data (${funding.length} h)`); continue; }
    for (const mode of ['always', 'rules']) {
      const sim = simulate(funding, daily, coin, mode);
      const s = stats(sim, funding);
      const out = { strategy: 'funding-carry', coin, source, mode, assumptions: { CAPITAL, DEPLOY, PERP_TAKER_BPS, BUILDER_BPS, ...COINS[coin], RULES: mode === 'rules' ? RULES : null }, stats: s, equityDaily: sim.equityDaily };
      fs.writeFileSync(path.join(OUT, `carry-${coin}-${source}-${mode}.json`), JSON.stringify(out));
      summary.push({ coin, source, mode, ...s });
      console.log(`${coin.padEnd(4)} ${source.padEnd(11)} ${mode.padEnd(6)} ${s.period.from}..${s.period.to} APR ${pct(s.apr)} total ${pct(s.totalReturn)} maxDD ${pct(s.maxDrawdown)} inMkt ${pct(s.timeInMarket)} fees $${s.feesPaid} trades ${s.trades} worstMonth ${s.worstMonth.month} ${pct(s.worstMonth.ret)}`);
    }
  }
}
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2));
const rows = summary.map((s) => `| ${s.coin} | ${s.source} | ${s.mode} | ${s.period.from} to ${s.period.to} | ${pct(s.apr)} | ${pct(s.maxDrawdown)} | ${pct(s.timeInMarket)} | ${s.worstMonth.month} (${pct(s.worstMonth.ret)}) | ${s.negativeMonths}/${s.months} | ${Object.entries(s.returnByYear).map(([y, v]) => `${y}: ${pct(v)}`).join(', ')} |`);
fs.writeFileSync(path.join(OUT, 'SUMMARY.md'), [
  '# Funding Carry backtest', '',
  `Generated ${new Date().toISOString()}. Capital $${CAPITAL}, ${DEPLOY * 100}% deployed (spot = short), perp taker ${PERP_TAKER_BPS} bps, builder ${BUILDER_BPS} bps, Jupiter slippage per coin, daily rebalance band ${REBAL_BAND * 100}%. Rules mode: enter when 7-day avg funding > ${RULES.enterApr * 100}%/yr, exit when 7-day avg < ${RULES.exitApr * 100}% after ${RULES.minHoldDays} days, or when 24h avg < ${RULES.panicApr * 100}% at once.`,
  'Sources: Hyperliquid public API (hourly funding, daily candles) as a long-history proxy; Phoenix public API (hourly funding) for the venue itself. Prices are daily closes. Backtest, not live results.', '',
  '| Coin | Funding source | Mode | Period | APR | Max DD | Time in market | Worst month | Negative months | By year |',
  '|---|---|---|---|---|---|---|---|---|---|', ...rows, '',
].join('\n'));
console.log('written', OUT);
