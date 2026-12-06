// Offline preset comparison. Usage: node web/tools/compare-futures-dca.mjs <plane checkout>
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { completeWindows, presets, simulateWindow, summary } from "./futures-dca-backtest.mjs";

const round = n => Number(n.toFixed(6));
const mean = xs => xs.reduce((sum,x) => sum + x, 0) / xs.length;
const date = n => new Date(n).toISOString().slice(0,10);
const periods = [
  {name:"train", from:"2023-01-01", until:"2025-01-01"},
  {name:"validation", from:"2025-01-01", until:"2026-01-01"},
  {name:"test", from:"2026-01-01", until:"2027-01-01"},
];

function measure(windows, funding, setup, path = "candle") {
  if (!windows.length) throw new Error("Empty study period");
  const results = windows.map(w => simulateWindow(w, funding, setup, path));
  const stopped = results.filter(r => r.stopped), rest = results.filter(r => !r.stopped);
  return { ...summary(results), meanReturn:round(mean(results.map(r=>r.ret))),
    stoppedMeanReturn:stopped.length ? round(mean(stopped.map(r=>r.ret))) : null,
    otherMeanReturn:rest.length ? round(mean(rest.map(r=>r.ret))) : null,
    period:{from:date(windows[0][0].t),to:date(windows.at(-1).at(-1).t)} };
}

async function run(plane) {
  const {loadGridHistory} = await import(pathToFileURL(join(plane,"src/strategies/grid/history.ts")).href);
  const folder = join(plane,"data/grid-history"), history = loadGridHistory(folder);
  const markets = [];
  for (const preset of presets) {
    const {bars,funding} = history.get(preset.market);
    const {windows,excluded,omittedStarts} = completeWindows(bars,funding);
    const sets = Object.fromEntries(periods.map(({name,from,until}) => [name,
      windows.filter(w => w[0].t >= Date.parse(from) && w.at(-1).t < Date.parse(until))]));
    const candidates = [];
    for (const spacing of [0.01,0.02,0.03]) {
      for (const takeProfit of [preset.takeProfit,0.015]) {
        const setup = {...preset,spacing,takeProfit};
        candidates.push({setup,train:measure(sets.train,funding,setup)});
      }
    }
    // Freeze one candidate from training only. Stable ties prefer the original.
    const selected = candidates.reduce((a,b) => b.train.median > a.train.median ||
      (b.train.median === a.train.median && b.train.p10 > a.train.p10) ? b : a);
    function evaluate(setup) {
      const train = measure(sets.train,funding,setup);
      const validation = measure(sets.validation,funding,setup);
      const test = measure(sets.test,funding,setup);
      return {setup,train,validation,test,full:measure(windows,funding,setup),
        testPaths:{lowFirst:measure(sets.test,funding,setup,"low-first").median,
          highFirst:measure(sets.test,funding,setup,"high-first").median}};
    }
    const baseline = evaluate(candidates[0].setup), winner = evaluate(selected.setup);
    const crossBoundary = windows.length - Object.values(sets).reduce((n,ws)=>n+ws.length,0);
    const inputSha256 = createHash("sha256").update(readFileSync(join(folder,preset.market+".json.gz"))).digest("hex");
    const heldOut = {
      excluded: omittedStarts.filter(t => t >= Date.UTC(2026,0,1) && t+720*3600000 <= Date.UTC(2027,0,1)).length,
      windowStarts: sets.test.map(w => date(w[0].t)),
      returns: sets.test.map(w => round(simulateWindow(w,funding,winner.setup).ret)),
    };
    markets.push({market:preset.market,inputSha256,excluded,crossBoundary,candidates,baseline,winner,heldOut});
  }
  const report = {selection:"Maximize training median 30-day net PnL per market. Ties use better 10th percentile, then enumeration order (baseline first). Six candidates per market. No retuning on 2025 or 2026.",periods,
    methodology:"30-day windows started weekly. Only complete candles and funding. Split windows must lie wholly inside one period. The full-period baseline had previously been viewed; this is a chronological comparison, not a forward test.",markets};
  writeFileSync(new URL("../fixtures/futures-dca-study.json",import.meta.url),JSON.stringify(report,null,2)+"\n");
  for(const {market,baseline,winner} of markets) {
    for(const [label,r] of [["original",baseline],["selected",winner]]) console.log(JSON.stringify({
      market,label,spacing:r.setup.spacing,tp:r.setup.takeProfit,train:r.train.median,validation:r.validation.median,
      test:r.test.median,testMean:r.test.meanReturn,testP10:r.test.p10,testWorst:r.test.worst,
      testWindows:r.test.windows,full:r.full.median,testPaths:r.testPaths,
      stops:r.full.stoppedShare,stoppedMean:r.full.stoppedMeanReturn,otherMean:r.full.otherMeanReturn}));
  }
}
if (!process.argv[2]) throw new Error("Pass the plane checkout with data/grid-history");
await run(resolve(process.argv[2]));
