// What a card and a backtest state about themselves, worked out by code (sections 3.4 and 7). Facts, never a verdict.
import { DAY, HOUR } from './calendar.ts';
import { CLOSED_HOURS_COST, MAINTENANCE_RATIO, MARKETS, MIN_USDC, START_EQUITY, type MarketSymbol } from './markets.ts';
import { candidates, type Histories } from './signals.ts';
import { hoursMode, leverageOf, type Spec } from './spec.ts';
import type { Backtest } from './backtest.ts';
import type { SkipReason } from './run.ts';

export interface CardFact {
  readonly code: 'no_stop' | 'never_closes' | 'closing_signal' | 'only_stop' | 'liquidation' | 'liquidation_before_stop' | 'market_hours' | 'scan_size';
  readonly text: string;
}
const pct = (x: number, digits = 0) => `${x.toFixed(digits)} %`;
const day = (ms: number) => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** Share of equity that one position uses as margin, at most. */
function marginShare(spec: Spec): number {
  const { sizing, exit, limits } = spec;
  if ('marginPct' in sizing) return sizing.marginPct / 100;
  if ('marginUsd' in sizing) return Math.min(1, sizing.marginUsd / START_EQUITY);
  const cap = 0.95 / limits.maxPositions;
  if (!exit.stop || !('pct' in exit.stop)) return cap;
  const stop = (exit.stop.pct / 100) * (exit.unit === 'margin' ? 1 / sizing.maxLeverage : 1);
  return Math.min(cap, sizing.riskPct / 100 / stop / sizing.maxLeverage);
}

/**
 * The move against a position, as a share of price, at which it is liquidated when `positions` like it go wrong together.
 * Null when no move does it. A market with its own margin is judged alone.
 */
export function liquidationMove(spec: Spec, symbol: MarketSymbol, side: 'long' | 'short', positions = 1): number | null {
  const market = MARKETS[symbol], leverage = leverageOf(spec.sizing);
  const exposure = market.isolatedOnly ? leverage : Math.min(marginShare(spec) * positions, 1) * leverage;
  const maintenance = MAINTENANCE_RATIO / market.maxLeverage;
  const move = (1 - exposure * maintenance) / (exposure * (side === 'long' ? 1 - maintenance : 1 + maintenance));
  return side === 'long' && move >= 1 ? null : Math.max(0, move);
}

export function cardFacts(spec: Spec): CardFact[] {
  const out: CardFact[] = [];
  const { exit, limits } = spec, markets = candidates(spec), leverage = leverageOf(spec.sizing);
  const fromStart = exit.trail && (exit.trail.after ?? 0) === 0 ? exit.trail.pct : null;
  if (!exit.stop) out.push({ code: 'no_stop', text: fromStart === null ? 'Stop loss: none.' : 'Stop loss: none, but the trailing stop works from the start.' });
  if (!exit.stop && exit.takeProfit === undefined && !exit.trail && !exit.locks && exit.maxHoldHours === undefined && exit.closeIfFlatHours === undefined && !exit.when) {
    out.push({ code: 'never_closes', text: 'Nothing on this card closes a position.' });
  }
  const others = exit.takeProfit !== undefined || exit.trail || exit.locks || exit.maxHoldHours !== undefined || exit.closeIfFlatHours !== undefined || exit.when || limits.drawdownStopPct !== undefined;
  if (exit.stop && !others) out.push({ code: 'only_stop', text: 'Only the stop loss closes a position. Nothing on this card takes a gain.' });
  if (exit.when?.length) out.push({ code: 'closing_signal', text: 'No new positions while a closing signal is on.' });
  const sides = spec.direction === 'both' ? ['long', 'short'] as const : [spec.direction];
  const nearest = (positions: number) => markets.flatMap((symbol) => sides.map((side) => ({ symbol, side, move: liquidationMove(spec, symbol, side, positions) })))
    .reduce<{ symbol: MarketSymbol; side: 'long' | 'short'; move: number } | null>((best, x) => (x.move !== null && (!best || x.move < best.move) ? { ...x, move: x.move } : best), null);
  const many = Math.min(limits.maxPositions, markets.length);
  const one = nearest(1), all = nearest(many);
  const say = (x: { symbol: MarketSymbol; side: 'long' | 'short'; move: number }) => `a ${x.side === 'long' ? 'fall' : 'rise'} of about ${pct(x.move * 100)}`;
  const guarded = exit.stop !== undefined || fromStart !== null;
  if (!guarded && one && one.move < 1) out.push({ code: 'liquidation', text: `Liquidation comes after ${say(one)} in ${one.symbol} with one position open.` });
  if (!guarded && many > 1 && all && all.move < 1) out.push({ code: 'liquidation', text: `With ${many} positions going wrong together, liquidation comes after ${say(all)}.` });
  const nearestStop = Math.min(exit.stop && 'pct' in exit.stop ? exit.stop.pct : Number.POSITIVE_INFINITY, fromStart ?? Number.POSITIVE_INFINITY);
  if (Number.isFinite(nearestStop) && all) {
    const stop = (nearestStop / 100) * (exit.unit === 'margin' ? 1 / leverage : 1);
    if (all.move <= stop) {
      out.push({ code: 'liquidation_before_stop', text: one && one.move <= stop ? 'Liquidation comes before this stop.' : `With ${many} positions going wrong together, liquidation comes before this stop.` });
    }
  }
  const kinds = new Set(markets.map((m) => MARKETS[m].kind));
  if (kinds.has('stock') || kinds.has('gold')) {
    const names = [...(kinds.has('gold') ? ['gold'] : []), ...(kinds.has('stock') ? ['stocks'] : [])].join(' and ');
    out.push({ code: 'market_hours', text: hoursMode(spec) === 'open'
      ? `No new positions in ${names} while the outside market is closed. Open positions stay guarded.`
      : `Trades ${names} on weekends too, at Phoenix's own price. Days are calendar days.` });
  }
  if (spec.universe.kind === 'scan' && spec.universe.top > markets.length) out.push({ code: 'scan_size', text: `Top ${spec.universe.top} asked, ${markets.length} coins available.` });
  return out;
}

const duration = (ms: number): string => (ms < HOUR ? `${Math.round(ms / 60_000)} minutes` : `${Math.round((ms / HOUR) * 10) / 10} h`);

export const WHY_SKIPPED: Readonly<Record<SkipReason, string>> = {
  position_open: 'already in that market', closing: 'a closing signal was on', slots: 'no free place', side_slots: 'too many on one side', day_limit: 'entries a day used up',
  daily_loss: 'daily loss limit', loss_pause: 'pause after losses', cooldown: 'cooldown', just_closed: 'closed at that moment', too_small: `order under ${MIN_USDC} USDC`,
  market_closed: 'outside market closed', no_price: 'no price', late: 'read too late',
};
/** Why entry signals did not become trades, most frequent first. Null when all of them did. */
export function skippedFact(result: Backtest): string | null {
  const count = new Map<SkipReason, number>();
  for (const x of result.skipped) count.set(x.reason, (count.get(x.reason) ?? 0) + 1);
  if (!count.size) return null;
  const parts = [...count].sort((a, b) => b[1] - a[1]).map(([reason, n]) => `${n} ${WHY_SKIPPED[reason]}`);
  return `${result.skipped.length} signals not taken: ${parts.join(', ')}.`;
}

/** The line under a backtest: period, what is included, where prices come from, what is missing. Only what applies. */
export function backtestFacts(spec: Spec, data: Histories, result: Backtest): string[] {
  const { period } = result;
  if (!period) return ['Backtest: not enough price history for this card.'];
  const out = [`Backtest, ${day(period.from)} to ${day(period.to)}. Fees, slippage and funding included.`];
  const markets = result.markets.map((m) => m.symbol);
  for (const m of result.markets) {
    if (m.readyAt === null) out.push(`${m.symbol} has not enough history and took no part.`);
    else if (m.readyAt > period.from + DAY) out.push(`${m.symbol} joins on ${day(m.readyAt)}, when it has enough history.`);
  }
  const outside = new Map<string, MarketSymbol[]>();
  for (const m of markets) for (const x of data[m]?.outside ?? []) {
    if (x.until <= period.from || x.from >= period.to) continue;
    const when = x.from <= period.from ? `before ${day(x.until)}` : day(x.from) === day(x.until - 1) ? `on ${day(x.from)} (${duration(x.until - x.from)})` : `from ${day(x.from)} to ${day(x.until)}`;
    const text = `${when} from ${x.name}`;
    outside.set(text, [...(outside.get(text) ?? []), m]);
  }
  for (const [text, list] of outside) out.push(`${list.join(', ')} prices ${text}.`);
  const noFunding = result.markets.filter((m) => m.missingFundingHours > 0);
  if (noFunding.length) out.push(`Funding missing for some hours with an open position: ${noFunding.map((m) => `${m.symbol} ${m.missingFundingHours} h`).join(', ')}.`);
  if (result.hourlyClockUntil !== null) out.push(`Exits were checked on 1h bars until ${day(result.hourlyClockUntil - HOUR)}.`);
  if (spec.universe.kind === 'scan') out.push("The coins to choose from are today's list.");
  if (result.daysWithoutOpenInterest) out.push(`Open interest filter not applied on ${result.daysWithoutOpenInterest} days without data.`);
  if (hoursMode(spec) === 'always' && markets.some((m) => MARKETS[m].kind !== 'crypto')) out.push(`Orders while the outside market is closed cost ${CLOSED_HOURS_COST} times the measured slippage.`);
  return out;
}
