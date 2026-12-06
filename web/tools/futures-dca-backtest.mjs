// Offline research only. Pass the plane checkout that holds the compressed hourly history.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const HOUR = 3_600_000;
const INITIAL = 140; // Manual marketplace setup: 20 USDC base plus eight 15 USDC adds.
const N = 8;
const FEES = { maker: 0.00005, taker: 0.00035, impact: 0.0002, stopExtra: 0.001 };
export const presets = [
  { market: "SOL", preset: "long", side: "long", leverage: 2, takeProfit: 0.03, stopLoss: 0.12 },
  { market: "BTC", preset: "dips", side: "long", leverage: 2, takeProfit: 0.025, stopLoss: 0.10 },
  { market: "ETH", preset: "short", side: "short", leverage: 2, takeProfit: 0.03, stopLoss: 0.12 },
];

export function simulateWindow(bars, funding, setup, path = "candle") {
  const sign = setup.side === "short" ? -1 : 1;
  const maintenance = 0.5 / (setup.market === "BTC" ? 40 : 25);
  let balance = INITIAL, size = 0, cost = 0, anchor = 0, roundCapital = 0;
  let adds = 0, totalAdds = 0, takes = 0, stopped = false, liquidated = false, fees = 0, fundingPaid = 0;
  function fill(price, margin, fee) {
    const notional = margin * setup.leverage;
    size += notional / price;
    cost += notional;
    balance -= notional * fee;
    fees += notional * fee;
  }
  function close(trigger, why) {
    const impact = FEES.impact + (why === "stop" ? FEES.stopExtra : 0);
    const price = trigger * (1 - sign * impact);
    const fee = size * price * FEES.taker;
    balance += sign * (size * price - cost) - fee;
    fees += fee;
    size = cost = 0;
    if (why === "take") takes++;
    if (why === "stop") stopped = true;
  }
  function adverse(price, gap) {
    while (size) {
      const stop = cost / size * (1 - sign * setup.stopLoss);
      const next = anchor * (1 - sign * (adds + 1) * (setup.spacing ?? 0.01));
      const hitsStop = sign * (price - stop) <= 0;
      const hitsAdd = adds < N && sign * (price - next) <= 0;
      // A gap through an already active stop exits at the open. On a continuous leg,
      // visit whichever resting level comes first, then recalculate the average entry.
      if (hitsStop && (gap || !hitsAdd || sign * (stop - next) >= 0)) {
        const exit = gap ? price : stop;
        liquidated = balance + sign * (size * exit - cost) <= maintenance * size * exit;
        close(exit, "stop");
        return;
      }
      if (!hitsAdd) return;
      fill(next, roundCapital * 15 / INITIAL, FEES.maker);
      adds++;
      totalAdds++;
    }
  }
  function visit(price, gap = false) {
    if (!size) return;
    const target = cost / size * (1 + sign * setup.takeProfit);
    if (sign * (price - target) >= 0) close(target, "take");
    else adverse(price, gap);
  }
  for (const bar of bars) {
    if (stopped) break;
    if (size) {
      const rate = funding.get(bar.t / HOUR);
      if (!Number.isFinite(rate)) throw new Error("Missing hourly funding");
      const payment = sign * size * bar.o * rate;
      balance -= payment;
      fundingPaid += payment;
      visit(bar.o, true);
    } else {
      anchor = bar.o;
      adds = 0;
      roundCapital = balance;
      fill(anchor * (1 + sign * FEES.impact), roundCapital * 20 / INITIAL, FEES.taker);
    }
    const lowFirst = path === "low-first" || (path === "candle" && bar.c >= bar.o);
    visit(lowFirst ? bar.l : bar.h);
    visit(lowFirst ? bar.h : bar.l);
    visit(bar.c);
  }
  if (size) close(bars.at(-1).c, "expiry");
  return { ret: balance / INITIAL - 1, takes, stopped, liquidated, totalAdds, fees, fundingPaid };
}

const day = t => new Date(t).toISOString().slice(0, 10);
const round = x => Number(x.toFixed(6));
export function summary(windows) {
  const sorted = windows.map(w => w.ret).sort((a,b) => a-b);
  const percentile = p => round(sorted[Math.floor((sorted.length - 1) * p)]);
  const share = fn => round(windows.filter(fn).length / windows.length);
  return { windows: windows.length, median: percentile(0.5), p10: percentile(0.1), worst: percentile(0),
    best: percentile(1), positiveShare: share(w => w.ret > 0), stoppedShare: share(w => w.stopped),
    liquidations: windows.filter(w => w.liquidated).length, meanTakeProfits: round(windows.reduce((s,w) => s+w.takes,0)/windows.length) };
}

export function completeWindows(bars, funding) {
  const windows = [];
  const omittedStarts = [];
  for (let i = 0; i + 720 <= bars.length; i += 168) {
    const window = bars.slice(i, i + 720);
    if (window.some((bar,j) => bar.t !== window[0].t + j * HOUR || !funding.has(bar.t / HOUR))) {
      omittedStarts.push(window[0].t);
    } else {
      windows.push(window);
    }
  }
  return { windows, excluded: omittedStarts.length, omittedStarts };
}

async function run(plane) {
  const { loadGridHistory } = await import(pathToFileURL(join(plane, "src/strategies/grid/history.ts")).href);
  const folder = join(plane, "data/grid-history"), history = loadGridHistory(folder);
  const rows = [];
  for (const setup of presets) {
    const { bars, funding } = history.get(setup.market);
    const paths = { candle: [], "low-first": [], "high-first": [] }, starts = [];
    const {windows, excluded} = completeWindows(bars, funding);
    for (const window of windows) {
      starts.push(window[0].t);
      for (const path of Object.keys(paths)) paths[path].push(simulateWindow(window, funding, setup, path));
    }
    if (!starts.length) throw new Error("No complete windows for " + setup.market);
    const result = summary(paths.candle);
    const inputSha256 = createHash("sha256").update(readFileSync(join(folder, setup.market + ".json.gz"))).digest("hex");
    rows.push({ ...setup, ...result, excluded, inputSha256,
      period: { from: day(starts[0]), to: day(starts.at(-1) + 719*HOUR) },
      windowStarts: starts.map(day), returns: paths.candle.map(w => round(w.ret)),
      pathSensitivity: { lowFirst: summary(paths["low-first"]), highFirst: summary(paths["high-first"]) } });
  }
  const output = { source: "Binance USDT-M 1h prices and Hyperliquid hourly funding proxy",
    assumptions: { capitalUsdc: INITIAL, baseMarginUsdc: 20, addMarginUsdc: 15, adds: N, spacing: "1% of the initial reference price per level",
      stepMultiplier: 1, amountMultiplier: 1, entry: "First open; no extra dip signal", tpAndSl: "From the filled position's weighted average entry",
      afterTake: "Re-enter at the next hourly open, sizing all orders to current equity", afterStop: "Stay flat until the window ends",
      fees: FEES, builderBps: 0, horizonDays: 30, startEveryDays: 7, overlap: true,
      missing: "Exclude windows missing any hourly candle or funding rate",
      fills: "Adds at resting prices, no queue. Market fills for base, take, stop and term end. Linear USDC accounting with USDT prices.",
      path: "Open-low-high-close on rising bars, open-high-low-close on falling bars. Alternative paths reported separately.",
      marks: "Binance traded OHLC proxy for Phoenix mark triggers. Gap stops execute at the open with exit costs." }, rows };
  writeFileSync(new URL("../fixtures/futures-dca-backtests.json", import.meta.url), JSON.stringify(output,null,2)+"\n");
  for (const {market,windows,excluded,median,positiveShare,p10,worst,stoppedShare,liquidations,pathSensitivity} of rows)
    console.log(JSON.stringify({market,windows,excluded,median,positiveShare,p10,worst,stoppedShare,liquidations,
      lowFirstMedian:pathSensitivity.lowFirst.median,highFirstMedian:pathSensitivity.highFirst.median}));
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  if (!process.argv[2]) throw new Error("Pass the plane checkout with data/grid-history");
  await run(resolve(process.argv[2]));
}
