// When two cards are the same strategy (docs/specs/strategy-builder.md section 19.2).
import { blockDef } from './blocks.ts';
import { DAY, TIMEFRAMES } from './calendar.ts';
import { MARKETS } from './markets.ts';
import { candidates, marketsOf } from './signals.ts';
import { DEFAULT_PAUSE_HOURS, hoursMode, leverageOf, type Condition, type Spec } from './spec.ts';
import { TEMPLATES } from './templates.ts';

const ordered = (x: unknown): unknown => (Array.isArray(x) ? x.map(ordered) : typeof x === 'object' && x !== null ? Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, ordered(v)])) : x);
/** Two cards that trade the same way have the same key: the name says nothing about a run, and neither does the order in which a database gives the fields back. */
export const cardKey = ({ name: _, ...rules }: Spec): string => JSON.stringify(ordered(rules));
/** Conditions that all have to hold: their order and one that stands there twice change nothing. */
const setOf = (rules: readonly unknown[]): string[] => [...new Set(rules.map((x) => JSON.stringify(ordered(x))))].sort();
/**
 * The rules of a strategy as far as they trade: writing the same ones in another way is no change (section 19.2). What
 * stands there and changes nothing is taken out; exits in percent of the margin become percent of the price. Where it is not
 * sure that two cards trade alike they count as two.
 */
export function recordKey({ name: _, ...rules }: Spec): string {
  const { universe: u, exit: { when, ...exit }, limits, sizing, timeframe } = rules, markets = candidates(rules), most = markets.length, only = u.kind === 'list' && markets.length === 1 ? markets[0] : null;
  const plain = <T extends Condition>({ timeframe: tf, symbol, within, ...rest }: T): unknown => ({ ...rest, ...(tf === undefined || tf === timeframe ? {} : { timeframe: tf }), ...(symbol === undefined || symbol === only ? {} : { symbol }), ...(within ? { within } : {}) });
  const unit = exit.unit === 'margin' ? 1 / leverageOf(sizing) : 1, price = (x: number) => Math.round(x * unit * 1e6) / 1e6;
  const { stop, takeProfit, trail, locks, ...ends } = exit;
  // As many places as markets are enough, except where a place also sets the size. A scan keeps the positions of coins that left
  // its top, so all its coins count.
  const places = 'riskPct' in sizing ? limits.maxPositions : Math.min(limits.maxPositions, most);
  const { maxSameSide, maxEntriesPerDay, cooldownHours, pauseHours, marketHours: __, maxPositions: ___, ...others } = limits, closes = DAY / TIMEFRAMES[timeframe];
  // The first setup that fires decides the side, and the strength where the card compares markets: only then does their order count.
  // The order of the markets always does: it says who gets the last place or the last of the margin.
  const setups = rules.entry.map((setup) => JSON.stringify(setOf(setup.map(plain)))), first = rules.direction === 'both' || rules.entry.flat().some((x) => blockDef(x.block).across);
  return JSON.stringify(ordered({
    ...rules, universe: u.kind === 'list' ? { ...u, symbols: [...new Set(u.symbols)] } : { ...u, exclude: u.exclude?.length ? setOf(u.exclude) : undefined },
    entry: first ? [...new Set(setups)] : [...new Set(setups)].sort(),
    exit: {
      ...ends, unit: 'price', stop: stop && 'pct' in stop ? { pct: price(stop.pct) } : stop, takeProfit: takeProfit === undefined ? undefined : price(takeProfit),
      trail: trail && { pct: price(trail.pct), after: trail.after ? price(trail.after) : undefined }, locks: locks?.length ? locks.map((l) => ({ ...l, at: price(l.at) })) : undefined, when: when?.length ? setOf(when.map(plain)) : undefined,
    },
    limits: {
      ...others, maxPositions: places, maxSameSide: maxSameSide !== undefined && maxSameSide < places ? maxSameSide : undefined, maxEntriesPerDay: maxEntriesPerDay !== undefined && maxEntriesPerDay < closes * Math.min(limits.maxPositions, most) ? maxEntriesPerDay : undefined,
      cooldownHours: cooldownHours || undefined, pauseHours: pauseHours === DEFAULT_PAUSE_HOURS ? undefined : pauseHours, marketHours: marketsOf(rules).every((s) => MARKETS[s].kind === 'crypto') ? undefined : hoursMode(rules),
    },
  }));
}

const READY = new Set(TEMPLATES.map((t) => recordKey(t.spec)));
/** Neither the rules of a ready strategy nor those that a copy began with. Fifty people who press the same button are not fifty strategies. */
export const ownRules = (spec: Spec, copied: Spec | null): boolean => { const key = recordKey(spec); return !READY.has(key) && (copied === null || recordKey(copied) !== key); };
