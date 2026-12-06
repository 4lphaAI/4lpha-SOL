// node tools/import-backtests.mjs <plane checkout>. Only derived report data is shipped.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";

if (!process.argv[2]) throw new Error("Pass the checkout containing the plane backtest results.");
const root = resolve(process.argv[2]);
const reports = "docs/internal/research/backtest/results";
const read = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));
const carry = read("src/strategies/neutral-carry/backtest-data.json");
const grid = read("src/strategies/grid/backtest-data.json");
const gridResearch = read(reports + "/grid-presets.json");
if (gridResearch.generatedAt !== grid.generatedAt) throw new Error("Grid report dates differ");
const gridModule = file => import(pathToFileURL(join(root, "src/strategies/grid", file)).href);
const { loadGridHistory } = await gridModule("history.ts");
const { simulateWindow } = await gridModule("simulate.ts");
const history = loadGridHistory(join(root, "data/grid-history"));
function gridWindows(row) {
  const { bars, funding } = history.get(row.coin);
  const { halfWidthBps, levelsPerSide: n } = grid.presets.find(p => p.id === row.preset);
  const half = halfWidthBps / 10000, stop = grid.assumptions.stopStepsOutsideRange * half / n;
  const config = { lineRatios: Array.from({ length: 2*n+1 }, (_,i) => 1+(i-n)*half/n),
    emptySlot: n, stopLowerRatio: 1-half-stop, stopUpperRatio: 1+half+stop,
    leverage: row.leverage, maxLeverage: { BTC: 40, SOL: 25, ETH: 25, HYPE: 10 }[row.coin] };
  const returns = [];
  for (let i = 0; i < bars.length; i += grid.assumptions.startEveryDays * 24) {
    const window = simulateWindow(bars, funding, i, config);
    if (!window) break;
    returns.push(Number(window.ret.toFixed(7)));
  }
  const sorted = [...returns].sort((a,b) => a-b);
  if (returns.length !== row.windows || Math.abs(sorted[Math.floor((returns.length-1)/2)]-row.median) > 0.000051)
    throw new Error("Grid windows do not match the saved report");
  return returns;
}
const summary = readFileSync(join(root, reports, "GRID-REGIME-SUMMARY.md"), "utf8");
const regimeGeneratedAt = /^Generated ([\dT:.Z-]+)/m.exec(summary)?.[1];
if (!regimeGeneratedAt) throw new Error("Missing research report date");

function equityPreview(points) {
  // Actual daily equity observations, sampled evenly for the card.
  return points.filter((_, i) => i % Math.ceil(points.length / 80) === 0 || i === points.length - 1)
    .map(({ t, equity }) => [t, equity]);
}

const markets = {};
for (const { symbol, levels } of carry.markets) {
  const carryLevels = levels.map((level) => {
    const file = `levels/carry-${symbol}-hyperliquid-rules-b${level.bufferBps}.json`;
    const run = read(reports + "/" + file);
    if (run.coin !== symbol || run.source !== "hyperliquid" || run.level !== level.preset ||
        run.bufferBps !== level.bufferBps || run.stats.period.to !== level.hyperliquid.to ||
        Math.abs(run.stats.apr - Number(level.hyperliquid.apr)) > 0.0001) {
      throw new Error("Carry report mismatch in " + file);
    }
    return { ...level, leverage: 1, equity: equityPreview(run.equityDaily) };
  });
  const regime = read(reports + "/regime-" + symbol + ".json");
  if (regime.coin !== symbol || regime.strategy !== "regime") throw new Error("Wrong regime report");
  markets[symbol] = {
    carry: carryLevels,
    grid: gridResearch.rows.filter(row => row.coin === symbol).map(row => ({
      ...row, returns: gridWindows(row), offered: grid.rows.some(r => r.coin === symbol && r.preset === row.preset && r.leverage === row.leverage),
    })),
    regime: { ...regime.stats, leverage: regime.assumptions.GRID.notionalX,
      deployedShare: regime.assumptions.CARRY_DEPLOY, equity: equityPreview(regime.equityDaily) },
  };
}
const output = {
  carryAssumptions: carry.assumptions, gridGeneratedAt: grid.generatedAt,
  gridAssumptions: grid.assumptions, gridPresets: grid.presets,
  regimeGeneratedAt, markets,
};
writeFileSync(new URL("../fixtures/backtests.json", import.meta.url), JSON.stringify(output, null, 1) + "\n");
