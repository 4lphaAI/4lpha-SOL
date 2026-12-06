// Run after the three marketplace replay tools. This step joins measured outputs only.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";

const file = name => new URL("../fixtures/" + name + ".json", import.meta.url);
const read = name => JSON.parse(readFileSync(file(name), "utf8"));
const carrySwitch = read("marketplace-carry-switch-replay");
const grid = read("marketplace-grid-replay");
const dca = read("marketplace-dca-replay");
const start = Date.parse("2026-01-02"), end = Date.parse("2026-11-28"), days = (end-start)/86400000;
const percent = x => (x > 0 ? "+" : "") + (100*x).toFixed(2) + "%";
const blank = { windows:null, timeInMarket:null, timeInMode:null, switches:null, yearlyFunding:[], annualHistory:{},
  phoenixNote:null, robustness:null, rankable:true, simulationOnly:false };
function priorWindow(r) {
  return r && Number.isFinite(r.meanReturn) ? "2025 mean 30d " + percent(r.meanReturn) + " (" + r.windows + " windows)" : "2025 history unavailable";
}
function dist(r, stressWorst = null) {
  assert.equal(r.windows, r.returns.length);
  assert.equal(r.windows, 43, "Expected all weekly starts wholly inside the common 330 days");
  return {count:r.windows,mean:r.meanReturn,median:r.median,winRate:r.positiveShare,p10:r.p10,worst:r.worst,best:r.best,
    stoppedShare:r.stoppedShare,stressWorst,returns:r.returns};
}
function yearly(hist) {
  return Object.fromEntries(Object.entries(hist).filter(([,v]) => v && v.observedHours > 0).map(([y,v]) => [y,v.netReturn]));
}
function standardizedRisk(risk, netReturn) {
  assert.equal(risk.hourlyCloses,days*24);
  assert.equal(risk.dailyReturnCount,days);
  assert(Math.abs(risk.netReturn-netReturn)<1e-7);
  assert(Number.isFinite(risk.maxDrawdown) && risk.maxDrawdown>=0 && risk.maxDrawdown<=1);
  assert(risk.sharpeRatio===null || Number.isFinite(risk.sharpeRatio));
  return {maxDrawdown:risk.maxDrawdown, drawdownBasis:"hourly closes", sharpeRatio:risk.sharpeRatio};
}
const rows = carrySwitch.rows.map(r => {
  const t = r.test, ph = r.phoenixTest, isCarry = r.strategy === "neutral-carry";
  const level = r.preset.replace(/^adx-4h-/,"").split("-")[0];
  const years = Object.keys(r.hyperliquidHistory).sort();
  const yearlyFunding = years.map(year => {
    const hl = r.hyperliquidHistory[year], px = r.phoenixHistory?.[year];
    return {year,proxy:hl?.observedHours ? hl.netReturn : null,proxyCoverage:hl?.coverage ?? 0,
      phoenix:px?.observedHours ? px.netReturn : null,phoenixCoverage:px?.coverage ?? 0};
  });
  assert.equal(t.observedHours,7920);
  assert.equal(t.coverage,1);
  const coverage = ph?.observedHours ? "Phoenix funding comparison: " + percent(ph.netReturn) + " net over observed segments, " +
    ph.observedHours + "/" + ph.expectedHours + " hourly observations (" + (100*ph.coverage).toFixed(1) + "%)." : null;
  return {...blank, strategy:r.strategy,market:r.market,preset:r.preset,leverage:r.leverage,
    label:level[0].toUpperCase()+level.slice(1)+" · "+r.bufferBps/100+"% buffer",
    params:{bufferBps:r.bufferBps}, source:isCarry ? "Hyperliquid funding and prior daily closes" : "Binance 1h prices / Hyperliquid funding",
    note:(isCarry ? carrySwitch.methodology.carry : carrySwitch.methodology.switch) + " " + carrySwitch.methodology.limitations,
    apr:t.apr,netReturn:t.netReturn,...standardizedRisk(t.risk,t.netReturn),equity:t.equity,
    timeInMarket:1-t.timeInMode.flat,timeInMode:t.timeInMode,switches:t.switches,annualHistory:yearly(r.hyperliquidHistory),
    yearlyFunding,phoenixNote:coverage,selection:"Fixed strategy rules and offered buffer",
    prior2025:r.validation && Number.isFinite(r.validation.apr) ?
      "2025 APR " + percent(r.validation.apr) + " ("+r.validation.from+" to "+r.validation.to+", end exclusive)" :
      "2025 has incomplete funding coverage"};
});
for (const r of grid.rows) {
  const t = r.test;
  assert.equal(t.campaigns.length,11);
  rows.push({...blank,strategy:"grid",market:r.market,preset:r.preset,leverage:r.leverage,label:r.label,
    source:"Binance 1h prices / Hyperliquid funding",note:grid.assumptions.sizing+" "+grid.assumptions.stress,
    params:{halfWidthBps:r.halfWidthBps,gridCount:r.gridCount},rankable:t.liquidations===0 && t.campaigns.every(w => !w.liquidated),
    apr:t.apr,netReturn:t.totalReturn,...standardizedRisk(t.risk,t.totalReturn),campaignCloseDrawdown:t.campaignCloseDrawdown,
    windows:dist(t,t.stress.worst),equity:t.equity,selection:r.origin,
    prior2025:priorWindow(r.validation),robustness:"Fast-move stress APR " + percent(t.stressApr)});
}
for (const r of dca.rows) {
  const t = r.test;
  assert.equal(typeof r.dataEligible,"boolean");
  assert.equal(t.days,days);
  assert.equal(t.campaignReturns.length,11);
  rows.push({...blank,strategy:"futures-dca",market:r.market,preset:r.preset,leverage:r.leverage,
    label:r.label,params:r.params,source:"Binance 1h prices / Hyperliquid funding",note:dca.assumptions.replay+" "+dca.assumptions.risk,
    rankable:r.dataEligible,simulationOnly:true,apr:t.apr,netReturn:t.netReturn,...standardizedRisk(t.risk,t.netReturn),
    windows:dist(r.distribution),equity:t.equity.map(p => [Date.parse(p.t),p.v]),selection:r.mode === "named" ? "Named preset" : "Manual ladder",
    prior2025:priorWindow(r.validation),robustness:"Double-slippage APR " + percent(r.robustness.doubleSlippageApr)});
}

const ids = new Set();
for (const r of rows) {
  const id = [r.strategy,r.market,r.preset,r.leverage].join("/");
  assert(!ids.has(id) && /^[a-z0-9-]{1,32}$/.test(r.preset),id);
  ids.add(id);
  assert(Number.isFinite(r.apr) && Number.isFinite(r.maxDrawdown),id);
  assert(Math.abs(r.netReturn*365/days - r.apr) < 0.000001,id+" annualization");
  const [first,last] = [r.equity[0],r.equity.at(-1)];
  assert.equal(first[0],start,id+" start");
  assert.equal(last[0],end,id+" end");
  assert(Math.abs(last[1]/first[1]-1-r.netReturn)<0.000001,id+" equity");
}
const output = '{"rows":[\n' + rows.map(r => JSON.stringify(r)).join(",\n") + '\n]}\n';
writeFileSync(file("marketplace-ranked"), output);
console.log(JSON.stringify({measured:rows.length,rankable:rows.filter(r=>r.rankable).length,aboveFloor:rows.filter(r=>r.rankable && r.apr>0.03).length}));
