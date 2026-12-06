// Offline only: node web/tools/marketplace-grid-replay.mjs <plane checkout>
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { hourlyRisk, riskMethod } from "./marketplace-risk-metrics.mjs";
import { walkGrid } from "./marketplace-carry-switch-replay.mjs";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const TERM = 30 * DAY;
const periods = {
  train: ["2023-01-01", "2025-01-01"],
  validation: ["2025-01-01", "2026-01-01"],
  test: ["2026-01-02", "2026-11-28"],
};
const maxLeverage = { SOL: 25, BTC: 40, ETH: 25, HYPE: 10 };
const iso = timestamp => new Date(timestamp).toISOString().slice(0, 10);
const rounded = n => Number(n.toFixed(8));
const mean = numbers => numbers.reduce((sum, n) => sum + n, 0) / numbers.length;

// Simulator anchor i is the CLOSE of the bar stamped i. At calendar time T the
// last closed bar is stamped T-1h. Its close seeds the plan; only bars T..U-1h trade.
export function schedule(history, from, until) {
  const { bars, funding } = history;
  const index = new Map(bars.map((bar, i) => [bar.t, i]));
  const start = Date.parse(from), end = Date.parse(until);
  const missingPrice = [], missingFunding = [];
  let priceGaps = 0, fundingGaps = 0;
  for (let t = start; t < end; t += HOUR) {
    if (!index.has(t)) priceGaps++;
    if (!funding.has(t / HOUR)) fundingGaps++;
    missingPrice.push(priceGaps);
    missingFunding.push(fundingGaps);
  }
  const missing = (a, b, prefix) => {
    const left = (a-start)/HOUR, right = (b-start)/HOUR;
    return prefix[right-1] - (left ? prefix[left-1] : 0);
  };
  function starts(stride) {
    const valid = [];
    let scheduled = 0;
    for (let t = start; t + TERM <= end; t += stride * DAY) {
      scheduled++;
      const anchor = index.get(t - HOUR);
      if (anchor === undefined || missing(t,t+TERM,missingPrice) || missing(t,t+TERM,missingFunding)) continue;
      valid.push({ t, anchor });
    }
    return { valid, scheduled };
  }
  const weekly = starts(7), sequential = starts(30);
  return { weekly, sequential, coverage: { from, untilExclusive:until, scheduledHours:(end-start)/HOUR,
    missingPriceHours:priceGaps, missingFundingHours:fundingGaps, weeklyScheduled:weekly.scheduled, weeklyComplete:weekly.valid.length,
    campaignsScheduled:sequential.scheduled, campaignsComplete:sequential.valid.length } };
}

function describe(windows) {
  if (!windows.length) return null;
  const sorted = windows.map(r => r.ret).sort((a,b) => a-b);
  const q = p => rounded(sorted[Math.floor(p*(sorted.length-1))]);
  return { windows:windows.length, positiveShare:rounded(windows.filter(r=>r.ret>0).length/windows.length),
    meanReturn:rounded(mean(sorted)), median:q(0.5), p10:q(0.1), worst:q(0), best:q(1),
    stoppedShare:rounded(windows.filter(r=>r.stopped).length/windows.length),
    liquidations:windows.filter(r=>r.liquidated).length };
}

function setupConfig(preset, market, leverage, stopSteps) {
  const n = preset.levelsPerSide, half = preset.halfWidthBps/10_000;
  return { leverage, maxLeverage:maxLeverage[market], emptySlot:n,
    lineRatios:Array.from({length:2*n+1},(_,i)=>1+(i-n)*half/n),
    stopLowerRatio:1-half-stopSteps*half/n, stopUpperRatio:1+half+stopSteps*half/n };
}

function verifyEngineBoundaries(simulate) {
  // The only traded price change is in the last eligible hour. A move placed
  // in the next hour must not change any fill, fee, or terminal equity.
  const bars=Array.from({length:722},(_,i)=>({t:(i-1)*HOUR,o:100,h:100,l:100,c:100}));
  const funding=new Map(bars.map(b=>[b.t/HOUR,0]));
  const cfg=setupConfig({halfWidthBps:1000,levelsPerSide:1},"SOL",1,2);
  bars[720].h=120;
  const result=simulate(bars,funding,0,cfg);
  assert.equal(result.fills,2);
  const qty=10_000/2/100;
  const net=qty*(110-100) - qty*(110+100)*0.5/10_000;
  assert.ok(Math.abs(result.ret-net/10_000)<1e-12);
  bars[721].h=1000;
  bars[721].l=1;
  assert.deepEqual(simulate(bars,funding,0,cfg),result);
}

// The plane exposes settled campaign results. Use the same grid crossing rules to
// mark its open inventory at each close, reconciling the ledger before publishing.
export function gridHourlyCloses(history, anchor, config, geometry, fees, expected) {
  const p0=history.bars[anchor].c, n=config.emptySlot;
  const half=p0*geometry.halfWidthBps/10000, step=half/n, low=p0-half;
  const grid={lower:low-geometry.stopSteps*step,upper:p0+half+geometry.stopSteps*step,
    qty:config.leverage/(2*n)/p0,
    levels:config.lineRatios.map((_,k)=>({price:low+k*step, side:Math.sign(n-k)}))};
  const maker=fees.makerBps/10000, exit=(fees.takerBps+fees.exitImpactBps)/10000;
  let cash=1, pos=0, fills=0, paid=0, funding=0, stopped=false, liquidated=false;
  const closes=[];
  function trade(qty,price,cost) {
    const fee=Math.abs(qty)*price*cost;
    cash-=qty*price+fee;
    paid+=fee; pos+=qty;
  }
  for(let i=1;i<=TERM/HOUR;i++) {
    const bar=history.bars[anchor+i];
    assert.equal(bar.t,history.bars[anchor].t+i*HOUR);
    if (!stopped && !liquidated) {
      const rate=history.funding.get(bar.t/HOUR);
      assert(Number.isFinite(rate));
      const payment=pos*bar.o*rate;
      cash-=payment; funding-=payment;
      walkGrid(grid,bar,(qty,price)=>{trade(qty,price,maker); fills++;},price=>{
        trade(-pos,price,exit+fees.stopSlippageBps/10000); stopped=true;
      });
      if (pos && cash+pos*bar.c < 0.5/config.maxLeverage * Math.abs(pos)*bar.c) {
        cash=Math.max(0,cash+pos*bar.c); pos=0; liquidated=true;
      }
      if (i===TERM/HOUR && pos) trade(-pos,bar.c,exit);
    }
    closes.push(cash+pos*bar.c);
  }
  assert.equal(fills,expected.fills);
  assert.equal(stopped,expected.stopped);
  assert.equal(liquidated,expected.liquidated);
  assert(Math.abs(closes.at(-1)-1-expected.ret)<1e-9,"Grid return reconciliation");
  assert(Math.abs(paid-expected.feeShare)<1e-9 && Math.abs(funding-expected.fundingShare)<1e-9,"Grid costs reconciliation");
  return closes;
}

function evaluate(history, dates, config, simulate, detail, riskInputs) {
  const at = (anchor, stress = false) => {
    const result = simulate(history.bars, history.funding, anchor, config, undefined, stress ? "extreme" : "stop");
    if (!result || !Number.isFinite(result.ret)) throw new Error("Invalid result in a complete Grid window");
    return result;
  };
  const weekly = dates.weekly.valid.map(w=>at(w.anchor));
  const stats = describe(weekly);
  if (!detail) return stats;
  if (!stats) return null;
  const stress = describe(dates.weekly.valid.map(w=>at(w.anchor,true)));
  const common = { ...stats, stress, sampleFrom:iso(dates.weekly.valid[0].t), sampleUntilExclusive:iso(dates.weekly.valid.at(-1).t+TERM),
    windowStarts:dates.weekly.valid.map(w=>iso(w.t)), returns:weekly.map(r=>rounded(r.ret)) };
  if (dates.sequential.valid.length !== dates.sequential.scheduled || !dates.sequential.scheduled) {
    return { ...common, apr:null, totalReturn:null, reason:"Incomplete candles or funding for the continuous campaign sequence." };
  }
  let capital=1, gross=1, stressCapital=1, peak=1, endpointDrawdown=0, paid=0, netFunding=0;
  const equity=[[dates.sequential.valid[0].t,1]], campaigns=[];
  const hourly=riskInputs ? [1] : null;
  for (const {t,anchor} of dates.sequential.valid) {
    const r=at(anchor), adverse=at(anchor,true);
    if (hourly) {
      const closes=gridHourlyCloses(history,anchor,config,riskInputs,riskInputs.fees,r);
      for (const close of closes) hourly.push(capital*close);
    }
    paid+=capital*r.feeShare;
    netFunding+=capital*r.fundingShare;
    gross*=1+r.ret+r.feeShare;
    capital*=1+r.ret;
    stressCapital*=1+adverse.ret;
    peak=Math.max(peak,capital);
    endpointDrawdown=Math.max(endpointDrawdown,1-capital/peak);
    equity.push([t+TERM,rounded(capital)]);
    campaigns.push({from:iso(t),untilExclusive:iso(t+TERM),ret:rounded(r.ret),stressRet:rounded(adverse.ret),
      stopped:r.stopped,liquidated:r.liquidated,fills:r.fills});
  }
  const days=campaigns.length*30;
  return { ...common, days, apr:rounded((capital-1)*365/days), totalReturn:rounded(capital-1),
    grossApr:rounded((gross-1)*365/days), grossReturn:rounded(gross-1), stressApr:rounded((stressCapital-1)*365/days),
    costShareOfInitial:rounded(paid), netFundingShareOfInitial:rounded(netFunding),
    campaignCloseDrawdown:rounded(endpointDrawdown), equity, campaigns,
    ...(hourly ? {risk:hourlyRisk(equity[0][0],equity.at(-1)[0],hourly)} : {}) };
}

async function replay(plane) {
  const modules=join(plane,"src/strategies/grid");
  const [{loadGridHistory},{simulateWindow,DEFAULT_GRID_SIM_OPTIONS},rules]=await Promise.all(
    ["history.ts","simulate.ts","config.ts"].map(name=>import(pathToFileURL(join(modules,name)).href)));
  verifyEngineBoundaries(simulateWindow);
  const folder=join(plane,"data/grid-history"), histories=loadGridHistory(folder);
  assert.deepEqual(rules.GRID_LEVERAGE_OPTIONS,[1],"Review the allowlist before changing the tested domain");
  const named=rules.GRID_PRESETS.map(p=>({...p,origin:"named"}));
  const candidates=[];
  // Geometry universe fixed before scoring. Preserve the identity of the
  // training pick even when the Marketplace ranks the entire retrospective scan.
  for (const halfWidthBps of [800,1200,1500,2000,2500,3000,3500,4000]) {
    for (const gridCount of [8,16,24,32,40]) {
      if (named.some(p=>p.halfWidthBps===halfWidthBps&&2*p.levelsPerSide===gridCount)) continue;
      const half=halfWidthBps/10000;
      if (gridCount<rules.MIN_GRID_COUNT || gridCount>rules.MAX_GRID_COUNT ||
          2*half/gridCount/(1+half)*10000<rules.MIN_STEP_BPS ||
          1-half<Number(rules.MIN_LOWER_OF_MARK_BPS)/10000 || 1+half>Number(rules.MAX_UPPER_OF_MARK_BPS)/10000) continue;
      candidates.push({id:"range-"+halfWidthBps+"-"+gridCount,label:"±"+halfWidthBps/100+"% · "+gridCount+" grids",
        halfWidthBps,levelsPerSide:gridCount/2,origin:"post-hoc-free-range"});
    }
  }
  const rows=[],trainingScan={},coverage={},inputSha256={};
  for (const market of Object.keys(maxLeverage)) {
    const history=histories.get(market);
    if (!history) throw new Error("Missing raw history for "+market);
    inputSha256[market]=createHash("sha256").update(readFileSync(join(folder,market+".json.gz"))).digest("hex");
    const calendars=Object.fromEntries(Object.entries(periods).map(([name,[from,until]])=>[name,schedule(history,from,until)]));
    coverage[market]=Object.fromEntries(Object.entries(calendars).map(([k,v])=>[k,v.coverage]));
    const score=candidates.map(p=>{
      const cfg=setupConfig(p,market,1,rules.STOP_STEPS);
      const train=evaluate(history,calendars.train,cfg,simulateWindow,false);
      return {preset:p.id,meanReturn:train?.meanReturn??null,p10:train?.p10??null};
    });
    const qualified=score.filter(s=>s.meanReturn!==null&&s.meanReturn>0)
      .sort((a,b)=>b.meanReturn-a.meanReturn||b.p10-a.p10||a.preset.localeCompare(b.preset));
    trainingScan[market]=score;
    const winner=qualified[0]?.preset;
    for (const p of [...named,...candidates]) {
      const cfg=setupConfig(p,market,1,rules.STOP_STEPS);
      const results=Object.fromEntries(Object.entries(calendars).map(([name,dates])=>{
        const result=evaluate(history,dates,cfg,simulateWindow,true,name==="test" ?
          {...p,stopSteps:rules.STOP_STEPS,fees:DEFAULT_GRID_SIM_OPTIONS.fees} : undefined);
        if (!result || name==="test") return [name,result];
        const {campaigns:_campaigns,equity:_equity,windowStarts:_starts,returns:_returns,...metrics}=result;
        return [name,metrics];
      }));
      const origin=p.id===winner?"train-selected-free-range":p.origin;
      rows.push({market,preset:p.id,label:p.label,origin,frozen:origin!=="post-hoc-free-range",leverage:1,halfWidthBps:p.halfWidthBps,levelsPerSide:p.levelsPerSide,
        gridCount:2*p.levelsPerSide,stopSteps:rules.STOP_STEPS,...results});
    }
  }
  const engineSha256=Object.fromEntries(["history.ts","simulate.ts","config.ts"].map(name=>[
    name,createHash("sha256").update(readFileSync(join(modules,name))).digest("hex"),
  ]));
  return {strategy:"grid",source:"Binance USDT-M 1h candles and Hyperliquid hourly funding proxy",periods,
    provenance:{priceEndpoint:"https://fapi.binance.com/fapi/v1/klines",fundingEndpoint:"https://api.hyperliquid.xyz/info",
      fundingRequest:"fundingHistory",inputPath:"data/grid-history/{market}.json.gz",enginePath:"src/strategies/grid",
      timeZone:"UTC",engineSha256},
    assumptions:{riskMethod,fees:DEFAULT_GRID_SIM_OPTIONS.fees,builderBps:0,leverageOptions:rules.GRID_LEVERAGE_OPTIONS,gridCountMin:rules.MIN_GRID_COUNT,
      gridCountMax:rules.MAX_GRID_COUNT,minStepAtHighestLineBps:rules.MIN_STEP_BPS,
      selection:"Three named presets per market were fixed. One free range per market could qualify on highest positive training mean, then training 10th percentile and preset ID. These are flagged frozen. The complete 2026 retrospective scan also includes all other valid tested free ranges and permits post-backtest selection. Rankings across that whole scan are in-sample selections.",
      sizing:"Arithmetic evenly spaced lines, fixed relative to the last closed hourly price before each campaign. All orders together total 1x capital. Fractional lots, exact level fills, instant refills, no queue.",
      endpoints:"Each 30-day campaign closes all inventory at market and rolls net equity into the next. A range stop ends trading until the next scheduled campaign. Eleven test campaigns have no gaps or overlap. APR is total net PnL times 365/330. Gross PnL removes transaction costs while keeping funding.",
      distribution:"Overlapping 30-day windows starting every 7 days, wholly within each period. Mean is arithmetic; percentiles use floor(p*(n-1)).",
      missing:"Unobserved funding and missing candles exclude a whole window. Continuous APR is null if any scheduled campaign lacks a full observation. HYPE had no training data before 2025.",
      stress:"Stop two steps beyond the range, exits at trigger or worse opening gap. Stress exits at the end of the crossing hourly leg. The plane model omits its additional equity backstop and exchange-specific fill latency. The separate campaignCloseDrawdown field samples 30-day endpoints.",
      limits:"Backtest at 1x only. Current amount, lot size, margin, capacity and market availability must pass the plane validator before any deployment."},
    coverage,inputSha256,trainingScan,rows};
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  if (!process.argv[2]) throw new Error("Pass the plane checkout containing data/grid-history");
  const report=await replay(resolve(process.argv[2]));
  writeFileSync(new URL("../fixtures/marketplace-grid-replay.json",import.meta.url),JSON.stringify(report)+"\n");
  const pass=report.rows.filter(r=>r.test?.apr>0.03).sort((a,b)=>b.test.apr-a.test.apr);
  console.log(report.rows.length+" measured geometries; "+pass.length+" above 3% realized annualized net return");
  for (const r of pass.slice(0,12)) console.log(r.market,r.preset,r.origin,"2026",r.test.apr,"2025",r.validation?.apr,"test mean/median/stressAPR",r.test.meanReturn,r.test.median,r.test.stressApr);
}
