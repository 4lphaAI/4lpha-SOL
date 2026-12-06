// Offline only: node web/tools/marketplace-carry-switch-replay.mjs <plane checkout> <raw data directory>
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { hourlyRisk, riskMethod } from "./marketplace-risk-metrics.mjs";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const CAPITAL = 1000;
const TEST_START = Date.UTC(2026, 0, 2);
const TEST_END = Date.UTC(2026, 10, 28);
const SPOT_BPS = { SOL: 3, BTC: 12, ETH: 3, HYPE: 18 };
const DISCOUNT = { SOL: 0.20, BTC: 0.20, ETH: 0.25, HYPE: 0.35 };
const iso = t => new Date(t).toISOString().slice(0, 10);
const round = n => +n.toFixed(8);

function readRaw(folder, name, hashes) {
  const bytes = readFileSync(join(folder, name));
  hashes[name] = createHash("sha256").update(bytes).digest("hex");
  return JSON.parse(bytes.toString("utf8"));
}

function hourlyRates(rows) {
  const rates = new Map();
  for (const {t, rate} of rows) {
    const hour = Math.floor(t / HOUR) * HOUR;
    if (!Number.isFinite(rate) || rates.has(hour)) throw new Error("Invalid or duplicate funding hour");
    rates.set(hour, rate);
  }
  return rates;
}

// Each record is available at the start of the trading hour. No current settlement or
// unfinished day enters a funding decision. Missing observations never become zeroes.
export function prepareFunding(timestamps, rates) {
  const signals = new Map();
  for (const t of timestamps) {
    let sum24 = 0, sum168 = 0, n = 0;
    for (let i = 1; i <= 168; i++) {
      const rate = rates.get(t - i * HOUR);
      if (rate === undefined) break;
      n++;
      sum168 += rate;
      if (i <= 24) sum24 += rate;
    }
    signals.set(t, { d7: n === 168 ? sum168 * 8760 / 168 : null, h24: n >= 24 ? sum24 * 8760 / 24 : null });
  }
  return signals;
}

async function planeRules(root) {
  const load = file => import(pathToFileURL(join(root,"src/strategies",file)).href);
  const [carry, config, candles, signals, classifier, grid] = await Promise.all([
    load("neutral-carry/config.ts"), load("regime/config.ts"), load("regime/candles.ts"),
    load("regime/indicators.ts"), load("regime/classifier.ts"), load("grid/simulate.ts"),
  ]);
  return { carry:carry.BACKTEST_RULES, buffers:carry.BUFFER_PRESETS, band:carry.BACKTEST_REBALANCE,
    regime:config.REGIME_RULES, aggregate:candles.aggregate4h, indicators:signals.indicators,
    classify:classifier.classify, targetMode:classifier.targetMode, gridFees:grid.DEFAULT_GRID_SIM_OPTIONS.fees };
}

export function prepareRegimes(bars, rules) {
  const buckets = rules.aggregate(bars);
  const complete = new Map(bars.map(b => [b.t, b]));
  const size = rules.regime.windowBuckets;
  const signals = new Map();
  let contiguous = 0, lastEnd = -Infinity;
  for (const [i,b] of buckets.entries()) {
    const start = b.k * 4 * HOUR;
    const end = start + 4 * HOUR;
    const full = [0,1,2,3].every(h => complete.has(start + h * HOUR));
    contiguous = full ? (lastEnd === start ? contiguous + 1 : 1) : 0;
    lastEnd = end;
    if (contiguous < size) continue;
    const closed = buckets.slice(i - size + 1, i + 1);
    const indicator = rules.indicators(closed);
    const regime = rules.classify(indicator).at(-1).regime;
    signals.set(end, {regime, atr: indicator.at(-1).atr, priorAtr: indicator.at(-2).atr});
  }
  return signals;
}

export function carryBars(rates, days) {
  const closes = new Map(days.map(d => [d.t,d.c]));
  // The archive's daily candle timestamp denotes the OPEN, not when its close was known.
  return [...rates.keys()].sort((a,b) => a-b).flatMap(t => {
    const date = Math.floor(t / DAY) * DAY;
    const p = closes.get(date - DAY);
    const close = t + HOUR === date + DAY ? closes.get(date) : p;
    return Number.isFinite(p) && p > 0 && Number.isFinite(close) && close > 0
      ? [{ t, o:p, h:Math.max(p,close), l:Math.min(p,close), c:close }] : [];
  });
}

function makeGrid(centre, atr, equity, cfg) {
  const half = Math.min(centre*cfg.maxHalfWidthShare, Math.max(centre*cfg.minHalfWidthShare, cfg.halfWidthAtr*atr));
  const step = 2*half/cfg.levels, mid = cfg.levels/2;
  return {
    lower:centre-half-cfg.stopSteps*step, upper:centre+half+cfg.stopSteps*step,
    qty:cfg.notionalEquityMultiple*equity/(centre*cfg.levels),
    levels:Array.from({length:cfg.levels+1},(_,i)=>({price:centre+(i-mid)*step, side:Math.sign(mid-i)})),
  };
}

// Neutral arithmetic grid with one empty slot. Orders re-arm one line away after
// a fill. A crossed stop cancels the ladder before the remainder of the candle.
export function walkGrid(grid, bar, fill, stop) {
  if (bar.o <= grid.lower || bar.o >= grid.upper) { stop(bar.o); return; }
  const up = bar.c >= bar.o;
  const path = [bar.o, up ? bar.l : bar.h, up ? bar.h : bar.l, bar.c];
  for (let i=1; i<path.length; i++) {
    const a=path[i-1], b=path[i];
    if (a===b) continue;
    const side = b<a ? 1 : -1;
    let k = side === 1 ? grid.levels.length-1 : 0;
    for (; k>=0 && k<grid.levels.length; k-=side) {
      const level=grid.levels[k];
      if (level.side !== side || level.price < Math.min(a,b) || level.price > Math.max(a,b)) continue;
      fill(side*grid.qty,level.price);
      level.side = 0;
      const other = grid.levels[k+side];
      if (other) other.side = -side;
    }
    if (b <= grid.lower || b >= grid.upper) { stop(b <= grid.lower ? grid.lower : grid.upper); return; }
  }
}

function observedSegments(bars, rates, from, end) {
  const segments=[];
  for (const b of bars) {
    if (b.t<from || b.t>=end || !rates.has(b.t)) continue;
    if (!segments.length || segments.at(-1).at(-1).t + HOUR !== b.t) segments.push([]);
    segments.at(-1).push(b);
  }
  return segments;
}

export function replay(series, setup, rules, from, end, measureRisk = false) {
  const segments=observedSegments(series.bars,series.rates,from,end);
  if (!segments.length) return null;
  const isSwitch=setup.strategy==="regime", share=1-setup.bufferBps/10000;
  // Keep the historical Carry engine's conservative two-leg cost convention.
  const spotCost=SPOT_BPS[setup.market]/10000;
  const oneCarryLeg=(3.5+SPOT_BPS[setup.market])/10000;
  const fee=rules.gridFees, perpCost=(fee.takerBps+fee.exitImpactBps)/10000;
  let cash=CAPITAL, perp=0, spot=0, fees=0, funding=0, peak=CAPITAL, dd=0;
  let switches=0, stops=0, fills=0, trades=0, observed=0, conversionRiskHours=0;
  const modeHours={flat:0,grid:0,carry:0};
  const values = [];
  const hourly = measureRisk ? [] : null;
  const equity = p => cash+(perp+spot)*p;
  function record(t,p) {
    const e=equity(p);
    if (hourly) {
      const i=(t-from)/HOUR;
      if (i!==hourly.length && i!==hourly.length-1) throw new Error("Missing or out-of-order hourly equity");
      hourly[i]=e; // Boundary close fees settle at the same timestamp as the final mark.
    }
    peak=Math.max(peak,e);
    dd=Math.max(dd,1-e/peak);
    if (!(e>0)) throw new Error("Equity exhausted during replay");
    if (!values.length || t%DAY===0 || t===end) values.push([t,e]);
  }
  function trade(leg,qty,p,cost) {
    if (Math.abs(qty)<1e-13) return;
    const f=Math.abs(qty)*p*cost;
    cash-=qty*p+f;
    fees+=f;
    if (leg==="spot") spot+=qty;
    else perp+=qty;
    trades++;
  }
  function hedge(dq,p) {
    trade("spot",dq,p,isSwitch?spotCost:oneCarryLeg);
    trade("perp",-dq,p,isSwitch?perpCost:oneCarryLeg);
  }
  for (const segment of segments) {
    let mode="flat", grid=null, entered=0, lastCheck=-Infinity, lastStop=-Infinity;
    function flatten(p,stopped=false) {
      if (mode==="carry") hedge(-spot,p);
      if (mode==="grid") trade("perp",-perp,p,perpCost+(stopped?fee.stopSlippageBps/10000:0));
      grid=null;
      mode="flat";
    }
    if (!values.length) record(segment[0].t,segment[0].o);
    for (const bar of segment) {
      observed++;
      const t=bar.t, p=bar.o;
      // Funding belongs to the position carried into this hour, before trades.
      const earned=-perp*p*series.rates.get(t);
      cash+=earned; funding+=earned;
      if (mode==="grid" && (p<=grid.lower || p>=grid.upper)) {
        flatten(p,true); stops++; switches++; lastStop=t;
        modeHours.flat++;
        record(t+HOUR,bar.c);
        continue;
      }
      const priorMode=mode;
      const signal=series.funding.get(t), held=t-entered>=rules.carry.minHoldHours*HOUR;
      const panic=signal.h24!==null && signal.h24<rules.carry.panicBelowApr24h;
      const enter=signal.d7!==null && signal.d7>rules.carry.enterApr7d;
      const exit=panic || (held && signal.d7!==null && signal.d7<rules.carry.exitBelowApr7d);
      let target=mode;
      let atr=null;
      if (isSwitch) {
        // The plane allows 120 s for 4h publication. With 1h OHLC the next
        // available executable open is one hour after that 4h boundary.
        const boundary=Math.floor((t-HOUR)/(4*HOUR))*4*HOUR;
        const point=series.regimes.get(boundary), onBoundary=t-boundary===HOUR;
        if (mode==="carry" && exit) target="flat";
        else if (point && point.regime!=="unknown") {
          target=rules.targetMode({mode,regime:point.regime,isBarEnd:onBoundary,held,
            carryOk:enter&&!panic,carryExit:exit});
          atr=onBoundary?point.priorAtr:point.atr;
          if (mode==="carry" && target==="grid") target="flat";
        }
      } else {
        if (mode==="carry" && exit) target="flat";
        if (mode==="flat" && enter) target="carry";
      }
      if (mode!==target) {
        flatten(p);
        if (target==="carry") {mode="carry"; entered=t; lastCheck=t; hedge(share*equity(p)/p,p);}
        if (target==="grid" && atr!==null && t>lastStop) {mode="grid"; grid=makeGrid(p,atr,equity(p),rules.regime.grid);}
        if (priorMode!==mode) switches++;
      }
      if (mode==="carry" && t-lastCheck>=rules.band.bandCheckHours*HOUR) {
        const targetQty=share*equity(p)/p;
        if (Math.abs(targetQty-spot)>targetQty*rules.band.bandBps/10000) hedge(targetQty-spot,p);
        lastCheck=t;
      }
      modeHours[mode]++;
      if (mode==="carry") {
        const debt=Math.max(0,-cash-perp*bar.h);
        if (debt>0.5*(1-DISCOUNT[setup.market])*spot*bar.h) conversionRiskHours++;
      }
      if (mode==="grid") {
        walkGrid(grid,bar,(dq,px)=>{trade("perp",dq,px,fee.makerBps/10000);fills++;},px=>{
          flatten(px,true);stops++;switches++;lastStop=t+HOUR;
        });
      }
      record(t+HOUR,bar.c);
    }
    // Each independently observed segment is marked and flattened with fees.
    // Gapped venue segments are supplemental evidence only; do not rank them.
    const last=segment.at(-1);
    flatten(last.c);
    const endT=last.t+HOUR;
    if (values.at(-1)?.[0]===endT) values.pop();
    record(endT,last.c);
    if (values.at(-1)?.[0]!==endT) values.push([endT,equity(last.c)]);
  }
  const net=cash/CAPITAL-1, days=(end-from)/DAY, hours=days*24;
  const coverage=observed/hours, observedAnnualized=net*365/(observed/24);
  const selected=values.filter((v,i)=>i===0 || i===values.length-1 || i%Math.ceil(values.length/72)===0);
  return {from:iso(from),to:iso(end),days,observedHours:observed,expectedHours:hours,coverage:round(coverage),
    segments:segments.length,firstObservation:iso(segments[0][0].t),lastObservation:iso(segments.at(-1).at(-1).t),
    netReturn:round(net),apr:observed===hours?round(net*365/days):null,
    observedApr:round(observedAnnualized),maxDrawdown:round(dd),feesUsdc:round(fees),fundingUsdc:round(funding),
    switches,stops,gridFills:fills,trades,conversionRiskHours,timeInMode:Object.fromEntries(Object.entries(modeHours).map(([k,v])=>[k,round(v/observed)])),
    equity:selected.map(([t,e])=>[t,round(e)]), ...(hourly ? {risk:hourlyRisk(from,end,hourly)} : {})};
}

function compact(result) {
  if (!result) return null;
  const {equity:_equity,...rest}=result;
  return rest;
}

async function run(plane, data) {
  const rules=await planeRules(plane), hashes={}, rows=[];
  for (const market of Object.keys(SPOT_BPS)) {
    const bins=readRaw(data,"bn_"+market+"USDT_1h.json",hashes);
    const days=readRaw(data,"hl_"+market+"_daily.json",hashes);
    const rates=hourlyRates(readRaw(data,"hl_"+market+"_funding.json",hashes));
    const native=hourlyRates(readRaw(data,"phx_"+market+"_funding.json",hashes));
    const funding=prepareFunding(rates.keys(),rates), nativeFunding=prepareFunding(native.keys(),native);
    const carry={bars:carryBars(rates,days),rates,funding};
    const phoenix={bars:carryBars(native,days),rates:native,funding:nativeFunding};
    const switching={bars:bins,rates,funding,regimes:prepareRegimes(bins,rules)};
    for (const strategy of ["neutral-carry","regime"]) {
      const series=strategy==="regime"?switching:carry;
      for (const level of rules.buffers.filter(b=>b.markets.includes(market))) {
        const setup={strategy,market,preset:strategy==="regime"?"adx-4h-"+level.id:level.id,
          leverage:1,bufferBps:level.bufferBps};
        const period=(s,a,b)=>replay(s,setup,rules,a,b);
        const trainStart=Math.max(Date.UTC(2023,0,1),series.bars[0].t);
        const years = s => Object.fromEntries([2023,2024,2025,2026].map(y=>{
          const a=Math.max(s.bars[0].t,Date.UTC(y,0,1)), b=Math.min(TEST_END,Date.UTC(y+1,0,1),s.bars.at(-1).t+HOUR);
          return [y,b>a?compact(period(s,a,b)):null];
        }).filter(([,r])=>r!==null));
        const test=replay(series,setup,rules,TEST_START,TEST_END,true);
        if(test?.coverage!==1) throw new Error("Incomplete common test for "+setup.market);
        rows.push({...setup,train:trainStart<Date.UTC(2025,0,1)?compact(period(series,trainStart,Date.UTC(2025,0,1))):null,
          validation:compact(period(series,Math.max(Date.UTC(2025,0,1),series.bars[0].t),Date.UTC(2026,0,1))),
          test,hyperliquidHistory:years(series),
          ...(strategy==="neutral-carry"?{phoenixHistory:years(phoenix),phoenixTest:compact(period(phoenix,TEST_START,TEST_END))}:{})});
      }
    }
  }
  const result={schemaVersion:1,sourceHashes:hashes,methodology:{riskMethod,
    capitalUsdc:CAPITAL,leverage:1,from:iso(TEST_START),toExclusive:iso(TEST_END),days:(TEST_END-TEST_START)/DAY,
    apr:"Simple realized net return times 365 / elapsed days. Capital starts flat and both legs are closed with fees at the end.",
    source:"Neutral Carry: Hyperliquid hourly funding and prior completed Hyperliquid daily close. Phoenix funding is replayed separately with the same price proxy. Smart Switch: Binance USDT-M 1h prices plus Hyperliquid hourly funding.",
    carry:"Equal-sized fully hedged spot and short. Enter above 5% annualized on 168 prior consecutive hours, exit below 0% after seven days, urgent exit below -30% over 24 hours. Rebalance daily at 10% size drift. Standalone research engine charges 2*(0.035% + per-coin swap cost) on each two-leg turnover; no builder fee.",
    grid:"Single 1x arithmetic grid with 20 levels, half-width 12*ATR clamped to 3-25%, stop 2 levels beyond each edge. Grid maker 0.005%, perp taker plus impact 0.055%, stop exit additional 0.10%; carry spot costs 0.03%/0.12%/0.03%/0.18% (SOL/BTC/ETH/HYPE). Stops execute at the trigger or the worse opening gap.",
    switch:"Plane's fixed 240 completed four-hour buckets, Wilder ADX(14), 20/25 thresholds, three confirmations and targetMode. Enter on hourly opens with the fully settled four-hour signal; publication buffer approximated by a one-hour execution lag. No current-bar OHLC or current funding settlement used for an entry decision.",
    gaps:"Only observed consecutive segments trade, each independently from flat with a paid close at the end. Missing hours are excluded, and a partial period has null APR. observedApr uses observed hours only; do not use that annualization for ranking. Annual summaries reset capital at January boundaries. Source availability limits HYPE's early history.",
    limitations:"Hourly OHLC path and immediate grid refills are assumptions; same hourly or daily price proxy for both hedge legs, no spot-perp basis, queue, collateral auto-conversion, lot rounding, gas or liquidation-engine simulation. Drawdown is measured on hourly closes and paid boundary exits.",
  },rows};
  writeFileSync(new URL("../fixtures/marketplace-carry-switch-replay.json",import.meta.url),JSON.stringify(result,null,1)+"\n");
  console.table(rows.map(r=>({strategy:r.strategy,market:r.market,preset:r.preset,apr:(100*r.test.apr).toFixed(3),net:(100*r.test.netReturn).toFixed(3)})));
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href===import.meta.url) {
  if (!process.argv[2]) throw new Error("Pass a plane checkout with the pinned regime and carry modules");
  await run(resolve(process.argv[2]),resolve(process.argv[3]??"docs/internal/research/backtest/data"));
}
