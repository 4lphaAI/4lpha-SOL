// What a screen and the chat are told about a simulation (docs/specs/strategy-builder.md section 8.1). Types only: the lab
// fills them in, the web draws them.
import type { ExitReason } from './account.ts';
import type { Timeframe } from './calendar.ts';
import type { RuleChange } from './changes.ts';
import type { Line } from './describe.ts';
import type { MarketSymbol } from './markets.ts';
import type { Ended, SkippedSignal } from './run.ts';

/** Why nothing happens in a run at the moment. `held`: for more than three hours. */
export interface SimNote { readonly kind: 'waiting_prices' | 'catching_up' | 'held'; readonly since: number }
export type SimEvent =
  | { readonly at: number; readonly kind: 'gap'; readonly from: number }
  | { readonly at: number; readonly kind: 'held' | 'resumed' }
  | { readonly at: number; readonly kind: 'edited'; readonly version: number }
  | { readonly at: number; readonly kind: 'ended'; readonly reason: Ended['reason'] };

export interface SimSummary {
  readonly id: string;
  readonly strategy: string;
  /** The rules it runs by now. */
  readonly version: number;
  /** Newer rules were saved, and it goes over to them at its next look or when prices are back. */
  readonly changing: boolean;
  /** When its rules were last changed while the account went on. */
  readonly editedAt: number | null;
  readonly name: string;
  readonly timeframe: Timeframe;
  readonly symbols: readonly MarketSymbol[];
  readonly status: 'running' | 'ended';
  readonly startedAt: number;
  readonly endedAt: number | null;
  readonly endedBy: Ended['reason'] | null;
  readonly equity: number;
  readonly returnPct: number;
  readonly maxDrawdownPct: number;
  /** Closed ones, and how many of them in a hundred ended with a gain. */
  readonly trades: number;
  readonly winPct: number | null;
  readonly open: number;
  /** What the open positions add to the return, in percent of the start. */
  readonly openPct: number;
  readonly liquidations: number;
  readonly note: SimNote | null;
  /** The last bar of the card that was read, and when the next one closes. */
  readonly checkedAt: number | null;
  /** Whether that bar gave a signal to open something. */
  readonly fired: boolean;
  readonly nextAt: number | null;
}
/** Percentages are of the position's value, as in the list of a backtest. */
export interface SimPosition {
  readonly symbol: MarketSymbol; readonly side: 'long' | 'short'; readonly openedAt: number; readonly entry: number; readonly mark: number;
  readonly margin: number; readonly valueUsd: number; readonly gain: number; readonly gainPct: number;
  readonly stop: number | null; readonly stopKind: 'stop' | 'lock' | 'trail'; readonly target: number | null;
  /** It closes by the rules from before the last change. */
  readonly older: boolean;
  /** For others: it was open already when they could first see the account, so its gain counts from then. */
  readonly earlier?: true;
  /** Its market has no price any more, since when, and when the position closes at the last one. */
  readonly halted?: { readonly since: number; readonly until: number };
}
export interface SimTrade {
  readonly symbol: MarketSymbol; readonly side: 'long' | 'short'; readonly openedAt: number; readonly closedAt: number; readonly entry: number; readonly exit: number;
  readonly pnl: number; readonly pnlPct: number; readonly reason: ExitReason;
  /** Worked out afterwards from recorded prices, because nobody was looking. */
  readonly history: boolean;
}
export interface SimView extends SimSummary {
  readonly rules: readonly Line[];
  readonly startEquity: number;
  readonly costUsd: number;
  readonly fundingUsd: number;
  /** Hours with an open position whose settled funding has not been read yet. */
  readonly fundingMissedHours: number;
  readonly positions: readonly SimPosition[];
  /** Time and equity: the start, each hour (each quarter hour on the first day), now. */
  readonly line: readonly (readonly [at: number, usd: number])[];
  /** The newest first. */
  readonly rows: readonly SimTrade[];
  readonly skipped: { readonly total: number; readonly rows: readonly SkippedSignal[] };
  readonly events: readonly SimEvent[];
}
/** What a page draws of a simulation: its owner's page and the one that everybody can see are the same but for the buttons. */
export type SimBody = Pick<SimView, 'symbols' | 'timeframe' | 'status' | 'startedAt' | 'endedAt' | 'equity' | 'startEquity' | 'maxDrawdownPct' | 'trades' | 'winPct' | 'open' | 'liquidations' | 'rules' | 'costUsd' | 'fundingUsd' | 'fundingMissedHours' | 'positions' | 'line' | 'rows' | 'skipped' | 'events'>;
/** Positions that the rules of a card would have opened in a stretch of recorded prices. Nothing about money (section 19.3). */
export interface Activity { readonly from: number; readonly to: number; readonly entries: number }
export interface SavedVersion {
  readonly version: number; readonly name: string; readonly createdAt: number;
  /** Its rules in one sentence. */
  readonly text: string;
  /** Against the saved version before it; null for the first one. */
  readonly changes: readonly RuleChange[] | null;
}
/** `hidden`: 4lpha took it off the list. */
export type Place = 'public' | 'private' | 'hidden';
export interface SavedStrategy {
  readonly id: string;
  readonly name: string;
  readonly createdAt: number;
  readonly updatedAt: number;
  /** The newest first. */
  readonly versions: readonly SavedVersion[];
  /** Its simulation. Null: it has not run yet. */
  readonly run: SimSummary | null;
  /** What the switch says; `place` is what comes of it. */
  readonly private: boolean;
  readonly place: Place;
  /** Its page in Community, once others can see it there. */
  readonly entry: { readonly id: string; readonly since: number; readonly returnPct: number } | null;
  /** The public strategy it is a copy of, and whose that is. `gone`: that one is not there any more, and nobody is named. */
  readonly from: { readonly id: string; readonly name: string; readonly by: string | null; readonly state: 'live' | 'left' | 'gone' } | null;
}
export interface SavedStrategies {
  readonly strategies: readonly SavedStrategy[]; readonly running: number; readonly most: number;
  /** `on`: whether there is a Community list here at all. */
  readonly community: { readonly on: boolean };
}

// ---- What everybody may see (section 9). Nothing in here says whose wallet it is. ----

export interface PublicPerson { readonly id: string; readonly nickname: string }
export interface PublicEntry {
  readonly id: string;
  readonly name: string;
  /** Its place among those of the list with the same name and the same rules, the oldest first. It is shown from 2 on. A copy is not counted and has 1: it says who copied it. */
  readonly number: number;
  readonly by: PublicPerson;
  readonly symbols: readonly MarketSymbol[];
  readonly timeframe: Timeframe;
  readonly direction: 'long' | 'short' | 'both';
  readonly leverage: number;
  /** Since when everybody can see it. All figures count from here. */
  readonly since: number;
  readonly days: number;
  /** When its rules were last changed since then. */
  readonly editedAt: number | null;
  /** What the account is worth now, in virtual USDC. */
  readonly equity: number;
  readonly returnPct: number;
  readonly maxDrawdownPct: number;
  readonly trades: number;
  readonly winPct: number | null;
  readonly open: number;
  readonly openPct: number;
  readonly liquidations: number;
  readonly note: SimNote | null;
  /** Wallets that copied it, its owner left out. */
  readonly copies: number;
  /** What it was copied from, and whose that is. Without both names when that one is gone; without an id when it is not in the list. */
  readonly from: { readonly id: string | null; readonly name: string | null; readonly by: string | null } | null;
}
/** One that is public and has ended. */
export interface PublicLine { readonly name: string; readonly since: number; readonly endedAt: number; readonly endedBy: Ended['reason']; readonly returnPct: number; readonly trades: number; readonly liquidations: number }
/** Its account from `since` on: `startedAt` and `startEquity` are those of that moment, and nothing in here is from before. */
export interface PublicEntryView extends PublicEntry, SimBody { readonly text: string }
/** What a list of simulations can be sorted by. */
export const SIM_SORTS = ['value', 'return', 'win', 'drop', 'trades', 'open', 'time'] as const;
export type SimSort = (typeof SIM_SORTS)[number];
export const isSimSort = (x: unknown): x is SimSort => (SIM_SORTS as readonly unknown[]).includes(x);
/**
 * The figures by which two simulations compare, as they are shown: a drop of 5 % stands as -5 %, so a small one is the high
 * end. Null has nothing to compare, and comes last both ways.
 */
export type SimFigures = { readonly equity: number; readonly returnPct: number; readonly winPct: number | null; readonly maxDrawdownPct: number; readonly trades: number; readonly open: number; /** When it began. */ readonly since: number };
export function bySort(sort: SimSort, up: boolean): (a: SimFigures | null, b: SimFigures | null) => number {
  const of = (x: SimFigures | null): number | null => (!x ? null : { value: x.equity, return: x.returnPct, win: x.winPct, drop: -x.maxDrawdownPct, trades: x.trades, open: x.open, time: -x.since }[sort]);
  return (a, b) => { const x = of(a), y = of(b); return x === y ? 0 : x === null ? 1 : y === null ? -1 : up ? x - y : y - x; };
}
/** What the chart on top of the list can show. `all`: from where its first line begins. */
export const CHART_RANGES = ['1d', '7d', '30d', 'all'] as const;
export type ChartRange = (typeof CHART_RANGES)[number];
export const isChartRange = (x: unknown): x is ChartRange => (CHART_RANGES as readonly unknown[]).includes(x);
/** When, and the return since the strategy was public, in percent. */
export type ChartPoint = readonly [at: number, pct: number];
/** `parts`: between two of them nobody saw the account, so nothing is drawn there. */
export interface PerformanceLine { readonly entry: PublicEntry; readonly parts: readonly (readonly ChartPoint[])[] }
export interface Performance {
  readonly at: number;
  /** When the first of its lines begins, and from when on this range shows them. */
  readonly begins: number;
  readonly from: number;
  readonly range: ChartRange;
  /** The leaders of the list, among those that have traded. */
  readonly lines: readonly PerformanceLine[];
  /** Of the whole list, not only of the lines. The last two count those that have traded. */
  readonly total: number;
  readonly traded: number;
  readonly positive: number;
  readonly medianPct: number | null;
}
export interface CommunityPage { readonly entries: readonly PublicEntry[]; readonly total: number; readonly page: number; readonly pages: number }
export interface PublicProfile extends PublicPerson { readonly live: readonly PublicEntry[]; readonly ended: readonly PublicLine[] }
