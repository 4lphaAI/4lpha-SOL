// CEX-style futures grid test: wide fixed range, many levels, NO stop-loss, held for a fixed term,
// started every 7 days through history. Reports the distribution of outcomes including the inventory
// still held at the end (what CEX "profit per grid" figures leave out).
// Usage: node grid-cex-style.mjs   (uses data/bn_*_1h.json cached by grid-regime-backtest.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(HERE, 'data');
const OUT = path.join(HERE, 'results');
const HOUR = 3600_000, DAY = 24 * HOUR;
const MAKER = 0.5 / 1e4, EXIT = 5.5 / 1e4; // Phoenix maker on fills; taker + impact to close at term end
const COINS = { SOL: 'SOLUSDT', BTC: 'BTCUSDT', ETH: 'ETHUSDT', HYPE: 'HYPEUSDT' };
// Presets shaped like Binance's Futures Grid AI suggestions (operator's screenshot, BTC, 2026-12-03)
const PRESETS = [
  { name: 'short (14 d, ±8 %, 24 grids)',  days: 14,  lo: -0.08, hi: 0.08, levels: 24 },
  { name: 'mid (45 d, ±25 %, 59 grids)',   days: 45,  lo: -0.25, hi: 0.25, levels: 59 },
  { name: 'long (120 d, ±37 %, 82 grids)', days: 120, lo: -0.37, hi: 0.37, levels: 82 },
];
const LEVERAGES = [1, 3]; // total grid notional = leverage x capital

function runWindow(bars, i0, preset, lev) {
  const p0 = bars[i0].c, lo = p0 * (1 + preset.lo), hi = p0 * (1 + preset.hi);
  const step = (hi - lo) / preset.levels;
  const capital = 10_000, qty = lev * capital / preset.levels / p0;
  const levels = [];
  for (let i = 0; i <= preset.levels; i++) { const px = lo + i * step; levels.push({ px, side: px < p0 ? 'buy' : px > p0 ? 'sell' : null }); }
  let cash = capital, pos = 0, gridProfit = 0, fills = 0, minEq = capital, liquidated = false;
  const end = bars[i0].t + preset.days * DAY;
  let i = i0 + 1;
  for (; i < bars.length && bars[i].t <= end; i++) {
    const b = bars[i];
    const pathPts = b.c >= b.o ? [b.o, b.l, b.h, b.c] : [b.o, b.h, b.l, b.c];
    for (let s = 1; s < pathPts.length; s++) {
      const a = pathPts[s - 1], z = pathPts[s];
      const idx = levels.map((x, k) => k).filter((k) => { const L = levels[k]; return a < z ? L.side === 'sell' && L.px > a && L.px <= z : L.side === 'buy' && L.px < a && L.px >= z; });
      idx.sort((x, y) => (a < z ? levels[x].px - levels[y].px : levels[y].px - levels[x].px));
      for (const k of idx) {
        const L = levels[k]; if (!L.side) continue;
        const dq = L.side === 'buy' ? qty : -qty;
        cash -= dq * L.px + Math.abs(dq) * L.px * MAKER; pos += dq; fills++;
        const j = L.side === 'buy' ? k + 1 : k - 1;
        if (levels[j]) { if (levels[j].side == null) levels[j].side = L.side === 'buy' ? 'sell' : 'buy'; gridProfit += qty * step; }
        L.side = null;
      }
    }
    const eq = cash + pos * b.c; minEq = Math.min(minEq, eq);
    if (eq < 0.03 * Math.abs(pos) * b.c) { liquidated = true; break; }
  }
  const last = bars[Math.min(i, bars.length - 1)];
  if (last.t < end && !liquidated) return null; // window runs past the data
  const finalEq = cash + pos * last.c - Math.abs(pos) * last.c * EXIT;
  return { ret: finalEq / capital - 1, maxDD: 1 - minEq / capital, liquidated, fills, endInRange: last.c >= lo && last.c <= hi, move: last.c / p0 - 1 };
}

const pct = (x) => (x * 100).toFixed(1) + '%';
const q = (arr, p) => { const s = [...arr].sort((a, b) => a - b); return s[Math.floor(p * (s.length - 1))]; };
const lines = ['# CEX-style futures grid: rolling windows', '', `Generated ${new Date().toISOString()}. Neutral grid, range and level count fixed at start like Binance's AI presets, no stop-loss, closed at market at term end (5.5 bps). Maker 0.5 bps per fill. Started every 7 days. Return includes inventory held at the end. Binance USDT-M 1h prices. Backtest, not live results.`, '', '| Coin | Preset | Leverage | Windows | Positive | Median | Worst 10 % | Worst | Avg max DD | Ended in range | Liquidated |', '|---|---|---|---|---|---|---|---|---|---|---|'];
const out = [];
for (const [coin, sym] of Object.entries(COINS)) {
  const bars = JSON.parse(fs.readFileSync(path.join(DATA, `bn_${sym}_1h.json`), 'utf8'));
  for (const preset of PRESETS) for (const lev of LEVERAGES) {
    const res = [];
    for (let i0 = 0; i0 < bars.length; i0 += 24 * 7) { const r = runWindow(bars, i0, preset, lev); if (r) res.push(r); }
    if (!res.length) continue;
    const rets = res.map((r) => r.ret);
    const row = { coin, preset: preset.name, lev, windows: res.length, positive: res.filter((r) => r.ret > 0).length / res.length, median: q(rets, 0.5), p10: q(rets, 0.1), worst: Math.min(...rets), avgDD: res.reduce((a, r) => a + r.maxDD, 0) / res.length, inRange: res.filter((r) => r.endInRange).length / res.length, liq: res.filter((r) => r.liquidated).length };
    out.push(row);
    lines.push(`| ${coin} | ${preset.name} | ${lev}x | ${row.windows} | ${pct(row.positive)} | ${pct(row.median)} | ${pct(row.p10)} | ${pct(row.worst)} | ${pct(row.avgDD)} | ${pct(row.inRange)} | ${row.liq} |`);
    console.log(`${coin.padEnd(4)} ${preset.name.padEnd(30)} ${lev}x n=${row.windows} pos ${pct(row.positive)} median ${pct(row.median)} p10 ${pct(row.p10)} worst ${pct(row.worst)} avgDD ${pct(row.avgDD)} inRange ${pct(row.inRange)} liq ${row.liq}`);
  }
}
fs.writeFileSync(path.join(OUT, 'GRID-CEX-STYLE.md'), lines.join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'grid-cex-style.json'), JSON.stringify(out, null, 2));
