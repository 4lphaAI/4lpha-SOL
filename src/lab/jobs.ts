// What the lab's worker threads do: run cards on the recorded prices. No clock, no network, no key.
import {
  COINS, DAY, habitsOf, HOUR, marketsOf, QUARTER, runBacktest,
  type Activity, type Costs, type Habits, type HabitTrade, type Histories, type History, type MarketSymbol, type Spec,
} from '../../packages/strategy-engine/index.ts';
import { liveRead, missingIn, NOBODY_QUIET, type LiveRead, type Quiet } from './live.ts';

/** The stretch that a card is walked over to see how often it trades, up to the newest recorded candle. */
export const PERIOD = 30 * DAY;

export interface Loaded { readonly data: Histories; readonly costs: Costs }
export type Job =
  | { readonly kind: 'activity'; readonly spec: Spec }
  | { readonly kind: 'habits'; readonly trades: readonly HabitTrade[]; readonly until: number }
  | { readonly kind: 'live'; readonly specs: readonly Spec[]; readonly after: number; readonly until: number; readonly quiet?: Quiet };
/** A card needs a market that has not been recorded. */
export class NoData extends Error {
  override readonly name = 'NoData';
  readonly symbols: readonly MarketSymbol[];
  constructor(symbols: readonly MarketSymbol[]) { super(`no recorded data for ${symbols.join(', ')}`); this.symbols = symbols; }
}

const newest = (d: History): number => Math.max(d.fine?.t.length ? d.fine.t.at(-1)! + QUARTER : 0, d.coarse?.t.length ? d.coarse.t.at(-1)! + HOUR : 0);
/** How often the rules would have opened a position lately. The engine is the one that simulations run by. */
export function activity(spec: Spec, { data, costs }: Loaded): Activity {
  const has = (s: MarketSymbol) => (data[s]?.fine?.t.length ?? 0) > 0, missing = missingIn(spec, has), symbols = marketsOf(spec).filter(has);
  if (missing.length) throw new NoData(missing);
  const to = Math.max(...symbols.map((s) => newest(data[s]!))), r = runBacktest(spec, data, { from: to - PERIOD, to, costs });
  return { from: to - PERIOD, to, entries: r.trades.length + r.openAtEnd.length };
}

/** Habits of a wallet nobody here knows: trades in, checks out (section 16.1). Coins only: a stock hardly moves while its market sleeps. */
export const habits = (list: readonly HabitTrade[], until: number, { data }: Loaded): Habits => habitsOf(list, Object.fromEntries(COINS.flatMap((s) => { const fine = data[s]?.fine; return fine ? [[s, fine]] : []; })), until);

/** For running simulations: what their cards say about the bars that have just closed. Null for a card that fails: the others have their answer. */
export const live = (specs: readonly Spec[], after: number, until: number, { data }: Loaded, quiet: Quiet = NOBODY_QUIET): (LiveRead | null)[] => specs.map((s) => { try { return liveRead(s, after, until, data, quiet); } catch { return null; } });
