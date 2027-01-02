// Made-up strategies for looking at the pages without waiting for a trade (app/sim/sample, development only). The figures
// agree with each other: an account is worth its start, its closed trades and its open positions.
import { cardSentence, describeCard, ruleChanges, START_EQUITY, TEMPLATES, type ExitReason, type MarketSymbol, type Place, type PublicEntryView, type SavedStrategies, type SavedStrategy, type SavedVersion, type SimPosition, type SimTrade, type SimView, type Spec } from "@4lpha/strategy-engine";

const H = 3_600_000, sid = (n: number) => `s_00000000-0000-4000-8000-00000000000${n}`, rid = (n: number) => `r_00000000-0000-4000-8000-0000000000${n}`;
const PRICE: Partial<Record<MarketSymbol, number>> = { BTC: 48_300, ETH: 1_549, SOL: 59.45, HYPE: 68.1 };
/** Hours count back from now. `usd`: what it came to, `value`: the size of the position. */
type Deal = readonly [symbol: MarketSymbol, side: "long" | "short", opened: number, closed: number, usd: number, value: number, reason: ExitReason];
/** `move`: how far the price went in its favour, in percent, as are the stop and the target. */
type Hold = readonly [symbol: MarketSymbol, side: "long" | "short", opened: number, move: number, margin: number, lever: number, stop: number, target: number | null, older?: true];
type Make = { n: number; strategy: number; version: number; spec: Spec; hours: number; deals?: readonly Deal[]; holds?: readonly Hold[]; more?: Partial<SimView> };

function runOf(now: number, { n, strategy, version, spec, hours, deals = [], holds = [], more = {} }: Make): SimView {
  const positions = holds.map(([symbol, side, opened, move, margin, lever, stop, target, older = false]): SimPosition => {
    const up = side === "long" ? 1 : -1, mark = PRICE[symbol]!, entry = mark / (1 + (up * move) / 100), size = (margin * lever) / entry, at = (pct: number) => entry * (1 + (up * pct) / 100);
    return { symbol, side, openedAt: now - opened * H, entry, mark, margin, valueUsd: size * mark, gain: up * size * (mark - entry), gainPct: move, stop: at(-stop), stopKind: "stop", target: target === null ? null : at(target), older };
  });
  const rows = deals.map(([symbol, side, opened, closed, usd, value, reason]): SimTrade => {
    const up = side === "long" ? 1 : -1, exit = PRICE[symbol]! * (1 - closed / 9_000), pnlPct = (usd / value) * 100;
    return { symbol, side, openedAt: now - opened * H, closedAt: now - closed * H, entry: exit / (1 + (up * pnlPct) / 100), exit, pnl: usd, pnlPct, reason, history: false };
  }).sort((a, b) => b.closedAt - a.closedAt);
  // While a position is open the account goes up and down on its way to what the position came to.
  const parts = [...rows.map((x) => ({ from: x.openedAt, to: x.closedAt, usd: x.pnl })), ...positions.map((x) => ({ from: x.openedAt, to: now, usd: x.gain }))];
  const worth = (t: number) => parts.reduce((sum, { from, to, usd }, i) => { const f = Math.min(1, Math.max(0, (t - from) / (to - from))); return sum + usd * f + Math.sin(Math.PI * f) * Math.sin(f * 19 + i) * Math.max(3, Math.abs(usd) * 0.35); }, START_EQUITY);
  const start = now - hours * H, steps = Math.max(2, Math.min(500, Math.round(hours * 2))), line = Array.from({ length: steps + 1 }, (_, i): readonly [number, number] => { const t = i === steps ? now : start + ((now - start) * i) / steps; return [t, worth(t)]; });
  const open = positions.reduce((sum, x) => sum + x.gain, 0), equity = START_EQUITY + open + rows.reduce((sum, x) => sum + x.pnl, 0);
  let top = START_EQUITY, drop = 0;
  for (const [, usd] of line) { top = Math.max(top, usd); drop = Math.max(drop, (1 - usd / top) * 100); }
  return {
    id: rid(n), strategy: sid(strategy), version, name: spec.name, timeframe: spec.timeframe, symbols: spec.universe.kind === "list" ? spec.universe.symbols : [], status: "running", startedAt: start, endedAt: null, endedBy: null,
    equity, returnPct: (equity / START_EQUITY - 1) * 100, maxDrawdownPct: drop, trades: rows.length, open: positions.length, openPct: (open / START_EQUITY) * 100, liquidations: rows.filter((x) => x.reason === "liquidation").length, note: null, checkedAt: hours > 4 ? now - H : null, fired: false, nextAt: now + 0.6 * H, changing: false, editedAt: null, winPct: rows.length ? (rows.filter((x) => x.pnl > 0).length / rows.length) * 100 : null,
    rules: describeCard(spec), startEquity: START_EQUITY, costUsd: rows.length * 0.62 + positions.length * 0.24, fundingUsd: -0.11 * (rows.length + positions.length), fundingMissedHours: 0,
    positions, line, rows, skipped: { total: 0, rows: [] }, events: [], ...more,
  };
}

const card = (id: string, name: string, more: Partial<Spec> = {}): Spec => ({ ...TEMPLATES.find((t) => t.id === id)!.spec, name, ...more });
/** The first one is what the strategy began with. */
const versions = (now: number, list: readonly { spec: Spec; hours: number }[]): SavedVersion[] => list.map(({ spec, hours }, i) => ({ version: i + 1, name: spec.name, createdAt: now - hours * H, text: cardSentence(spec), changes: i ? ruleChanges(list[i - 1]!.spec, spec) : null })).reverse();

export type Sample = { readonly data: SavedStrategies; readonly runs: readonly SimView[]; /** The first one, as others see it. */ readonly entry: PublicEntryView; /** What each one is there to show. */ readonly shows: readonly { readonly id: string; readonly label: string }[] };
export function sampleOf(now: number): Sample {
  const coins = { universe: { kind: "list" as const, symbols: ["BTC", "ETH", "SOL", "HYPE"] as MarketSymbol[] } };
  const trend = card("trend-rider", "Trend Rider"), tight = { ...trend, timeframe: "1h" as const, exit: { unit: "margin" as const, stop: { pct: 6 }, maxHoldHours: 48 } }, squeeze = card("squeeze-break", "Squeeze Break"), dip = card("rsi-rebound", "Dip Buyer", coins), turtle = card("turtle-daily", "Turtle Daily"), burst = card("volume-burst", "Volume Burst");
  const runs = [
    runOf(now, { n: 11, strategy: 1, version: 3, spec: tight, hours: 96, deals: [["ETH", "short", 88, 67, 11.4, 420, "signal"], ["BTC", "long", 74, 56, -5.2, 430, "stop"], ["SOL", "long", 40, 22, 17.8, 400, "max_hold"]], holds: [["SOL", "long", 9, 3.1, 90, 5, 2.4, null, true], ["ETH", "short", 5, -0.7, 85, 5, 1.2, null]], more: { editedAt: now - 6 * H, events: [{ at: now - 6 * H, kind: "edited", version: 3 }, { at: now - 50 * H, kind: "edited", version: 2 }] } }),
    runOf(now, {
      n: 21, strategy: 2, version: 1, spec: squeeze, hours: 9 * 24, holds: [["HYPE", "long", 20, 5.6, 180, 3, 3, 12]],
      deals: [["SOL", "long", 205, 180, 21.5, 520, "lock"], ["BTC", "short", 190, 172, -9.4, 530, "stop"], ["HYPE", "long", 160, 131, 28.9, 540, "target"], ["ETH", "long", 128, 110, -8.8, 520, "stop"], ["SOL", "short", 104, 80, 16.2, 540, "trail"], ["HYPE", "short", 78, 66, -9.9, 545, "stop"], ["BTC", "long", 60, 38, 12.7, 550, "lock"], ["ETH", "short", 36, 24, 7.1, 555, "signal"], ["SOL", "long", 33, 25, 4.4, 555, "not_in_profit"]],
      more: { skipped: { total: 2, rows: [{ symbol: "SOL", side: "long", reason: "slots", from: now - 12 * H, to: now - 4 * H, bars: 3 }, { symbol: "BTC", side: "long", reason: "cooldown", from: now - 30 * H, to: now - 30 * H, bars: 1 }] } },
    }),
    runOf(now, {
      n: 31, strategy: 3, version: 1, spec: dip, hours: 5 * 24, holds: [["BTC", "long", 14, -1.9, 120, 5, 4, 6], ["SOL", "long", 11, -2.6, 110, 5, 4, 6], ["HYPE", "long", 3, 0.8, 100, 5, 4, 6]],
      deals: [["HYPE", "long", 112, 101, -14.6, 500, "stop"], ["ETH", "long", 96, 70, 9.3, 480, "target"], ["SOL", "long", 88, 74, -41.2, 470, "liquidation"], ["BTC", "long", 60, 44, -12.1, 460, "stop"], ["ETH", "long", 40, 22, 8.7, 440, "target"]],
      more: { events: [{ at: now - 71 * H, kind: "resumed" }, { at: now - 75 * H, kind: "held" }] },
    }),
    runOf(now, { n: 41, strategy: 4, version: 1, spec: turtle, hours: 24 * 24, deals: [["BTC", "long", 560, 470, -62.4, 1_200, "stop"], ["BTC", "short", 430, 300, 38.5, 1_130, "signal"], ["BTC", "long", 260, 190, -71.9, 1_160, "stop"], ["BTC", "short", 150, 60, -104.2, 1_080, "drawdown_stop"]], more: { status: "ended", endedAt: now - 60 * H, endedBy: "drawdown_stop", nextAt: null, events: [{ at: now - 60 * H, kind: "ended", reason: "drawdown_stop" }] } }),
    runOf(now, { n: 51, strategy: 5, version: 1, spec: burst, hours: 0.6 }),
  ];
  const strategy = (n: number, list: SavedVersion[], place: Place = "private"): SavedStrategy => {
    const run = runs.find((r) => r.strategy === sid(n))!;
    return { id: sid(n), name: list[0]!.name, createdAt: list.at(-1)!.createdAt, updatedAt: list[0]!.createdAt, versions: list, run, private: place === "private", place, entry: place === "public" ? { id: `e_00000000-0000-4000-8000-00000000000${n}`, since: run.startedAt, returnPct: run.returnPct } : null, from: null };
  };
  const strategies = [
    strategy(1, versions(now, [{ spec: trend, hours: 96 }, { spec: { ...trend, universe: { kind: "list", symbols: ["BTC", "ETH", "SOL"] }, timeframe: "1h" }, hours: 50 }, { spec: tight, hours: 6 }]), "public"), strategy(2, versions(now, [{ spec: squeeze, hours: 9 * 24 }]), "private"),
    strategy(3, versions(now, [{ spec: dip, hours: 5 * 24 }]), "public"), strategy(4, versions(now, [{ spec: turtle, hours: 24 * 24 }])), strategy(5, versions(now, [{ spec: burst, hours: 0.6 }])),
  ];
  const { id: _id, strategy: _of, version: _version, changing: _changing, endedBy: _by, checkedAt: _at, fired: _fired, nextAt: _next, ...first } = runs[0]!;
  const entry: PublicEntryView = { ...first, id: strategies[0]!.entry!.id, by: { id: "u_00000000-0000-4000-8000-000000000001", nickname: "Trust Me Bro" }, direction: tight.direction, leverage: 5, since: first.startedAt, days: 4, copies: 3, number: 1, from: { id: strategies[2]!.entry!.id, name: "Trend Rider", by: "Rekt Randy" }, text: strategies[0]!.versions[0]!.text, events: [] };
  return {
    entry, runs, data: { strategies, running: runs.filter((r) => r.status === "running").length, most: 10, community: { on: true } },
    shows: [{ id: sid(1), label: "In two trades, public" }, { id: entry.id, label: "The same, as others see it" }, { id: sid(2), label: "Up, many trades, private" }, { id: sid(3), label: "Down, one liquidated" }, { id: sid(4), label: "Ended by its stop" }, { id: sid(5), label: "Just started" }],
  };
}
