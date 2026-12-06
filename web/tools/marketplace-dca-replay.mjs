// Offline cross-strategy research. Node 24: node web/tools/marketplace-dca-replay.mjs <plane checkout>
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { hourlyRisk, riskMethod } from "./marketplace-risk-metrics.mjs";

const HOUR = 3_600_000, DAY = HOUR * 24, HOURS_PER_CAMPAIGN = 720;
const TEST_FROM = Date.UTC(2026, 0, 2), TEST_UNTIL = Date.UTC(2026, 10, 28);
const WEEK_ANCHOR = Date.UTC(2023, 0, 6);
const MARKETS = ["SOL", "BTC", "ETH", "HYPE"];
const MAX_LEVERAGE = { SOL: 25, BTC: 40, ETH: 25, HYPE: 10 };
const COST = { makerBps: 0.5, takerBps: 3.5, impactBps: 2, extraStopBps: 10, builderBps: 0 };
const PROFILES = [
  // The named AI presets allocate 20% of 150 USDC to the base, 80% equally to adds.
  { id:"steady", name:"Steady", native:1, step:1.5, tp:1.5, base:30, dca:20, n:6, sm:1.2, am:1, sl:15 },
  { id:"balanced", name:"Balanced", native:2, step:1, tp:1.2, base:30, dca:15, n:8, sm:1, am:1, sl:12 },
  { id:"active", name:"Active", native:2, step:0.5, tp:0.8, base:30, dca:12, n:10, sm:1.1, am:1, sl:8 },
  // The four manual ladder shapes reproduce existing Marketplace research settings at 2x.
  { id:"manual-1-3", name:"1% steps / 3% TP", step:1, tp:3, base:20, dca:15, n:8, sm:1, am:1, sl:12 },
  { id:"manual-1-25", name:"1% steps / 2.5% TP", step:1, tp:2.5, base:20, dca:15, n:8, sm:1, am:1, sl:10 },
  { id:"manual-2-15", name:"2% steps / 1.5% TP", step:2, tp:1.5, base:20, dca:15, n:8, sm:1, am:1, sl:10 },
  { id:"manual-3-15", name:"3% steps / 1.5% TP", step:3, tp:1.5, base:20, dca:15, n:8, sm:1, am:1, sl:12 },
];
const round = value => Number(value.toFixed(8));
const day = timestamp => new Date(timestamp).toISOString().slice(0, 10);
const mean = xs => xs.reduce((s,v)=>s+v,0) / xs.length;

export function candidateSetups(market) {
  if (!MARKETS.includes(market)) throw new Error("Unsupported DCA market");
  const setups = [];
  for (const profile of PROFILES) {
    const { id, name, native, ...ladder } = profile;
    for (const side of ["long","short"]) {
      for (const lev of market === "HYPE" ? [1,2,3] : [1,2,3,5]) {
        setups.push({ strategy:"futures-dca", market, preset:"r2-"+id+"-"+side, leverage:lev,
          label:name+" "+side, mode:lev === native ? "named" : "manual",
          params:{ ...ladder, side, lev, reinvest:true, trigOn:false } });
      }
    }
  }
  return setups;
}

function makeLadder(params) {
  const margin = [params.base], offsets = [0];
  for (let n = 0; n < params.n; n++) {
    offsets.push(offsets[n] + params.step / 100 * params.sm ** n);
    margin.push(params.dca * params.am ** n);
  }
  const capital = margin.reduce((a,b)=>a+b,0);
  return { margin: margin.map(m=>m/capital), offsets, capital };
}

/** A self-financing campaign on one USDC of normalized equity. Fees, slippage, PnL,
 * funding and maintenance all use the filled size. TP restarts at the next hourly open. */
export function replayCampaign(bars, funding, setup, path = "candle", cost = COST, onHourClose) {
  const {params,market} = setup;
  const sign = params.side === "short" ? -1 : 1;
  const ladder = makeLadder(params);
  const smallestMargin = Math.min(...ladder.margin);
  const lastBar = bars.at(-1);
  const initialMargin = 1/MAX_LEVERAGE[market], maintenance = initialMargin/2;
  let cash = 1, qty = 0, basis = 0, roundEquity = 0, anchor = 0, adds = 0;
  let stop = null, takes = 0, totalAdds = 0, fees = 0, slippage = 0, fundingPaid = 0;
  let peak = 1, trough = 1, drawdown = 0, minOrderUsdc = Infinity;
  const equity = price => cash + sign * (qty * price - basis);
  function record(value) {
    peak = Math.max(peak,value);
    trough = Math.min(trough,value);
    drawdown = Math.max(drawdown,1-value/peak);
  }
  function halt(reason) {
    // Unmodelled liquidation settlements or rejected orders are never promoted.
    // Charge the full research capital for these cases as a conservative bound.
    stop = reason; cash = qty = basis = 0; record(0);
  }
  function fill(index, reference, marketOrder) {
    const price = marketOrder ? reference * (1 + sign * cost.impactBps/10000) : reference;
    const margin = roundEquity * ladder.margin[index];
    const notional = margin * params.lev, size = notional / price;
    const fee = notional * (marketOrder ? cost.takerBps : cost.makerBps) / 10000;
    fees += fee;
    slippage += size * Math.abs(price-reference);
    cash -= fee;
    qty += size;
    basis += notional;
    if (equity(reference) < qty * reference * initialMargin) { halt("margin"); return; }
    record(equity(reference));
    if (index) totalAdds++;
  }
  function close(reference, reason) {
    const bps = cost.impactBps + (reason === "stop" ? cost.extraStopBps : 0);
    const price = reference * (1 - sign * bps/10000);
    const fee = qty * price * cost.takerBps/10000;
    const pnl = sign*(qty*price-basis);
    fees += fee;
    slippage += qty*Math.abs(price-reference);
    cash += pnl-fee;
    qty = basis = 0;
    if (cash <= 0) { halt("liquidation"); return; }
    if (reason === "take") takes++;
    if (reason === "stop") stop = "stop";
    record(cash);
  }
  function visit(price, gap = false) {
    if (!qty) return;
    const tp = basis/qty * (1 + sign * params.tp/100);
    if (sign*(price-tp) >= 0) {
      record(equity(tp));
      close(tp,"take");
      return;
    }
    while (qty) {
      const trigger = basis/qty * (1 - sign*params.sl/100);
      const next = adds < params.n ? anchor*(1-sign*ladder.offsets[adds+1]) : null;
      // Solve equity(mark) = maintenance * filled notional(mark) for the entire account.
      const liqMark = (sign*basis-cash)/(qty*(sign-maintenance));
      const reachesLiq = liqMark > 0 && sign*(price-liqMark) <= 0;
      const reachesSL = sign*(price-trigger) <= 0;
      const reachesAdd = next !== null && sign*(price-next) <= 0;
      if (reachesLiq && (gap || ((!reachesSL || sign*(liqMark-trigger)>=0) &&
          (!reachesAdd || sign*(liqMark-next)>=0)))) {
        halt("liquidation"); return;
      }
      if (reachesSL && (gap || !reachesAdd || sign*(trigger-next)>=0)) {
        const exit = gap ? price : trigger;
        record(equity(exit)); close(exit,"stop"); return;
      }
      if (!reachesAdd) { record(equity(price)); return; }
      record(equity(next));
      fill(++adds,next,false);
    }
  }
  for (const bar of bars) {
    if (stop) {
      if (!onHourClose) break;
      onHourClose(bar.t + HOUR,cash);
      continue;
    }
    if (qty) {
      const rate = funding.get(bar.t/HOUR);
      if (!Number.isFinite(rate)) throw new Error("Missing funding in selected window");
      const payment = sign*qty*bar.o*rate;
      cash -= payment;
      fundingPaid += payment;
      visit(bar.o,true);
    } else {
      anchor = bar.o;
      roundEquity = cash;
      minOrderUsdc = Math.min(minOrderUsdc, roundEquity * ladder.capital * smallestMargin);
      adds = 0;
      fill(0,anchor,true);
    }
    const lowFirst = path === "low-first" || (path === "candle" && bar.c >= bar.o);
    visit(lowFirst ? bar.l : bar.h);
    visit(lowFirst ? bar.h : bar.l);
    visit(bar.c);
    if (bar === lastBar && qty) close(bar.c,"expiry");
    if (onHourClose) onHourClose(bar.t + HOUR,equity(bar.c));
  }
  return {ret:cash-1,peak,trough,drawdown,stop,takes,totalAdds,fees,slippage,fundingPaid,minOrderUsdc};
}

function fixedWindows(history, start, end, stepHours) {
  const index = new Map(history.bars.map((b,i)=>[b.t,i]));
  const windows = [];
  let omitted = 0;
  for (let t=start; t+HOURS_PER_CAMPAIGN*HOUR<=end; t+=stepHours*HOUR) {
    const i = index.get(t);
    const bars = i === undefined ? [] : history.bars.slice(i,i+HOURS_PER_CAMPAIGN);
    if (bars.length !== HOURS_PER_CAMPAIGN ||
        bars.some((b,j)=>b.t!==t+j*HOUR || !history.funding.has(b.t/HOUR))) omitted++;
    else windows.push(bars);
  }
  return {windows,omitted};
}
function weekly(history, start, end) {
  const first = Math.max(start,history.bars[0].t);
  const t = WEEK_ANCHOR + Math.ceil((first-WEEK_ANCHOR)/(7*DAY))*7*DAY;
  return fixedWindows(history,t,end,168);
}
function distribution(set, funding, setup, retainReturns = false) {
  if (!set.windows.length) return null;
  const runs = set.windows.map(bars=>replayCampaign(bars,funding,setup));
  const rets = runs.map(w=>w.ret), sorted=[...rets].sort((a,b)=>a-b);
  const count=rets.length, middle=Math.floor(count/2), avg=mean(rets);
  const summary = { from:day(set.windows[0][0].t), to:day(set.windows.at(-1).at(-1).t),
    windows:count, omitted:set.omitted, meanReturn:round(avg),
    median:round(count%2 ? sorted[middle] : (sorted[middle-1]+sorted[middle])/2),
    standardDeviation:round(Math.sqrt(mean(rets.map(r=>(r-avg)**2)))),
    p10:round(sorted[Math.floor(0.1*(count-1))]),worst:round(sorted[0]),best:round(sorted.at(-1)),
    positiveShare:round(rets.filter(r=>r>0).length/count),
    stoppedShare:round(runs.filter(w=>w.stop==="stop").length/count),
    riskEvents:runs.filter(w=>w.stop==="liquidation" || w.stop==="margin").length,
    minOrderUsdc:round(Math.min(...runs.map(w=>w.minOrderUsdc))) };
  return retainReturns ? {...summary,returns:rets.map(round),windowStarts:set.windows.map(b=>day(b[0].t))} : summary;
}
export function chainCampaigns(set, funding, setup, path = "candle", cost = COST, measureRisk = false) {
  if (!set.windows.length || set.omitted) throw new Error("Incomplete consecutive replay");
  const first = set.windows[0][0].t;
  let value=1, high=1, maxDrawdown=0, fees=0, fundingPaid=0, slippage=0, risks=0;
  let minOrderUsdc=Infinity;
  const equity=[{t:day(first),v:1}], campaignReturns=[];
  const hourly=measureRisk ? [1] : null;
  for (let i=0;i<set.windows.length;i++) {
    const bars=set.windows[i];
    if (bars[0].t !== first+i*HOURS_PER_CAMPAIGN*HOUR) throw new Error("Noncontiguous campaigns");
    if (!value) {
      if (!hourly) break;
      for (const _bar of bars) hourly.push(0);
      continue;
    }
    const r = replayCampaign(bars,funding,setup,path,cost,hourly ? (t,closeEquity) => {
      if (t!==first+hourly.length*HOUR) throw new Error("Noncontiguous DCA hourly equity");
      hourly.push(value*closeEquity);
    } : undefined);
    if (r.stop==="liquidation" || r.stop==="margin") risks++;
    maxDrawdown=Math.max(maxDrawdown,r.drawdown,1-value*r.trough/high);
    high=Math.max(high,value*r.peak);
    minOrderUsdc=Math.min(minOrderUsdc,value*r.minOrderUsdc);
    fees+=value*r.fees; fundingPaid+=value*r.fundingPaid; slippage+=value*r.slippage;
    value*=1+r.ret;
    campaignReturns.push(round(r.ret));
    equity.push({t:day(bars.at(-1).t+HOUR),v:round(value)});
  }
  const until=set.windows.at(-1).at(-1).t+HOUR, days=(until-first)/DAY;
  return {from:day(first),toExclusive:day(until),days,netReturn:round(value-1),apr:round((value-1)*365/days),
    maxDrawdown:round(maxDrawdown),equity,campaignReturns,riskEvents:risks,
    ...(hourly ? {risk:hourlyRisk(first,until,hourly)} : {}),
    minOrderUsdc:round(minOrderUsdc),costs:{fees:round(fees),fundingPaid:round(fundingPaid),slippage:round(slippage)}};
}

async function run(plane) {
  const { loadGridHistory } = await import(pathToFileURL(join(plane,"src/strategies/grid/history.ts")).href);
  const dir=join(plane,"data/grid-history"), data=loadGridHistory(dir);
  const rows=[], hashes={};
  for (const market of MARKETS) {
    hashes[market]=createHash("sha256").update(readFileSync(join(dir,market+".json.gz"))).digest("hex");
    const history=data.get(market);
    if (!history) throw new Error("No validated history for "+market);
    const train=weekly(history,Date.UTC(2023,0,1),Date.UTC(2025,0,1));
    const validation=weekly(history,Date.UTC(2025,0,1),Date.UTC(2026,0,1));
    const heldOut=weekly(history,TEST_FROM,TEST_UNTIL);
    const chain=fixedWindows(history,TEST_FROM,TEST_UNTIL,HOURS_PER_CAMPAIGN);
    if (chain.windows.length!==11||chain.omitted) throw new Error("Missing bars or funding in "+market+" test");
    const measured=candidateSetups(market).map(setup=>({...setup,
      training:distribution(train,history.funding,setup),validation:distribution(validation,history.funding,setup)}));
    for (const row of measured) {
      const peers=measured.filter(s=>s.params.side===row.params.side && s.leverage===row.leverage && s.training && s.training.riskEvents===0);
      const best=peers.sort((a,b)=>b.training.median-a.training.median || b.training.p10-a.training.p10)[0];
      const selectedOnTraining=best===row;
      const validationPassed=Boolean(row.training && row.training.median>0 && row.training.riskEvents===0 && row.training.minOrderUsdc>=5 &&
        row.validation && row.validation.median>0 && row.validation.meanReturn>0 && row.validation.riskEvents===0 && row.validation.minOrderUsdc>=5);
      const test=chainCampaigns(chain,history.funding,row,"candle",COST,true), dist=distribution(heldOut,history.funding,row,true);
      const stress=chainCampaigns(chain,history.funding,row,"candle",{...COST,impactBps:4,extraStopBps:20});
      const low=chainCampaigns(chain,history.funding,row,"low-first");
      const high=chainCampaigns(chain,history.funding,row,"high-first");
      const checkedScopes=[row.training,row.validation,test,dist,stress,low,high].filter(Boolean);
      const minimumOrderUsdc=Math.min(...checkedScopes.map(s=>s.minOrderUsdc));
      const hasRiskEvent=checkedScopes.some(s=>s.riskEvents>0);
      const completeTest=test.days===330 && test.campaignReturns.length===11 && !chain.omitted && dist.windows===43 && !dist.omitted;
      const dataEligible=completeTest && !hasRiskEvent && minimumOrderUsdc>=5;
      const riskFlags={completeTest,hasRiskEvent,minimumOrderUsdc,belowMinOrder:minimumOrderUsdc<5,
        trainingAvailable:row.training!==null,validationAvailable:row.validation!==null};
      const eligible=selectedOnTraining && validationPassed && dataEligible;
      rows.push({...row,selectedOnTraining,validationPassed,eligible,rankEligible:dataEligible,dataEligible,riskFlags,test,distribution:dist,
        robustness:{lowFirstApr:low.apr,highFirstApr:high.apr,doubleSlippageApr:stress.apr},
        reasons:[...(!row.training?["no_train_history"]:[]),...(!selectedOnTraining?["not_training_winner"]:[]),
          ...(!validationPassed?["validation_gate"]:[]),...(riskFlags.belowMinOrder?["below_minimum_order"]:[]),
          ...(!completeTest?["incomplete_test"]:[]),...(hasRiskEvent?["margin_or_liquidation"]:[])]});
    }
  }
  const output={version:1,strategy:"futures-dca",source:"Binance USDT-M 1h trade candles and Hyperliquid hourly funding proxy",
    assumptions:{riskMethod,nativePresets:"Steady 1x; Balanced and Active 2x. Other leverages are exact manual overrides.",
      scope:"Seven ladder shapes, both sides, SOL/BTC/ETH at 1x/2x/3x/5x, HYPE at 1x/2x/3x. No hosted DCA plane endpoint; simulation only.",
      selection:"Highest training median per market, direction and leverage, with 10th percentile as a tiebreak and fixed candidate order after that. Positive training median and positive 2025 mean and median, zero margin/liquidation events. No test data used to choose the training winner. All tested candidates retained.",
      retrospective:"dataEligible and rankEligible use complete 330-day test coverage and 43 complete weekly windows, no simulated liquidation/initial-margin failure and every planned order margin at least 5 USDC across available periods and test path/exit-cost shocks. HYPE's absent 2023-24 history is flagged and excludes it from preselection only. Sorting these rows by their realized test APR selects on the test itself.",
      timing:"2023-24 training and 2025 validation on fully contained 30-day windows starting Fridays 00:00 UTC. 2026 was previously studied. HYPE lacks training history.",
      replay:"11 consecutive 30-day campaigns. Seed next campaign with all remaining equity. TP re-enters next hourly open, SL stays flat until next campaign, remaining positions closed at term end. APR = net return * 365 / actual elapsed days. The raw campaign report also retains intrabar drawdown for stress analysis.",
      distribution:"Overlapping Friday-started 30-day test windows; arithmetic mean, conventional median, lower-index 10th percentile and population standard deviation. Ignore an entire window when any price or funding record is missing. Continuous replay requires all 7,920 hours.",
      fills:"Resting adds at ladder prices with no queue. Market base/TP/exit. Gapped stops use the open. Primary OHLC path visits low first on rising candles and high first otherwise. Binance trades proxy Phoenix mark triggers.",
      risk:"Maintenance = 50% of first-tier initial margin on filled notional. A modelled liquidation or margin failure charges the full normalized capital. An order margin below 5 USDC at the seed amount or after reinvesting disqualifies the affected setup. No venue lot rounding, latency or queue. USDT prices proxy USDC.",
      feeFractionsOfCapital:"Test fees, slippage and signed fundingPaid are fractions of initial campaign-chain capital.",costBps:COST,hashes},
    rows};
  writeFileSync(new URL("../fixtures/marketplace-dca-replay.json",import.meta.url),JSON.stringify(output)+"\n");
  console.log(JSON.stringify({runs:rows.length,checked:rows.filter(r=>r.selectedOnTraining).length,validated:rows.filter(r=>r.eligible).length,
    top:rows.filter(r=>r.eligible).sort((a,b)=>b.test.apr-a.test.apr).slice(0,12).map(r=>[r.market,r.preset,r.leverage,r.test.apr,r.distribution.meanReturn,r.distribution.median,r.test.maxDrawdown])}));
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href===import.meta.url) {
  if (!process.argv[2]) throw new Error("Pass the plane checkout containing data/grid-history");
  await run(resolve(process.argv[2]));
}
