// Versions of a card with one field changed (section 7, "Compare variants"). Whoever asks names the field; the values are
// picked here, the next steps below and above the card's own, or taken from numbers the user typed.
import { blockDef } from './blocks.ts';
import { TIMEFRAMES, type Timeframe } from './calendar.ts';
import { candidates } from './signals.ts';
import { EXIT_PRESETS, presetOf, withPreset } from './presets.ts';
import { exitPercent, plain, span } from './describe.ts';
import { MARKETS, MAX_LEVERAGE } from './markets.ts';
import { leverageOf, type Sizing, type Spec } from './spec.ts';
import { parseSpec } from './validate.ts';

export const VARY_FIELDS = ['stop', 'takeProfit', 'trail', 'exit', 'leverage', 'timeframe', 'positions', 'cooldown', 'length'] as const;
export type VaryField = (typeof VARY_FIELDS)[number];
export const MOST_VARIANTS = 5;
export interface Variant { readonly label: string; readonly spec: Spec }

const PRICE_STEPS = [0.5, 1, 1.5, 2, 3, 4, 5, 7, 10, 15, 20, 30, 50, 75, 100, 150, 200] as const;
const ATR_STEPS = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 7, 10] as const;
const COOLDOWN_STEPS = [0, 2, 4, 8, 12, 24, 48, 72] as const;

/** Up to `count` steps around a value, the nearest first in distance along the list, without the value itself. */
function around(steps: readonly number[], value: number, count: number): number[] {
  const below = steps.filter((x) => x < value - 1e-9).reverse(), above = steps.filter((x) => x > value + 1e-9), out: number[] = [];
  for (let i = 0; out.length < count && (i < below.length || i < above.length); i++) {
    for (const x of [below[i], above[i]]) if (x !== undefined && out.length < count) out.push(x);
  }
  return out.sort((a, b) => a - b);
}
export const withLeverage = (sizing: Sizing, leverage: number): Sizing => ('riskPct' in sizing ? { ...sizing, maxLeverage: leverage } : { ...sizing, leverage });
/** The first number of the card that is a length in bars: what "try another length" means. */
function lengthAt(spec: Spec): { setup: number; at: number; key: string } | null {
  for (const [setup, conditions] of spec.entry.entries()) for (const [at, c] of conditions.entries()) {
    for (const key of ['bars', 'period', 'fast'] as const) if (blockDef(c.block).params[key]) return { setup, at, key };
  }
  return null;
}

/** Which fields of this card can be varied. */
export function variable(spec: Spec): VaryField[] {
  return VARY_FIELDS.filter((f) => (f === 'takeProfit' ? spec.exit.takeProfit !== undefined : f === 'trail' ? spec.exit.trail !== undefined
    : f === 'length' ? lengthAt(spec) !== null : f === 'positions' ? candidates(spec).length > 1 : true));
}

/**
 * The versions to run next to the card itself, valid ones only, at most five. `values` are numbers the user typed: percent
 * of price for a stop, a target or a trail, else the field's own unit.
 */
export function vary(spec: Spec, field: VaryField, values: readonly number[] = []): Variant[] {
  const { exit } = spec, leverage = leverageOf(spec.sizing);
  /** Percent of price to the card's exit unit and back. */
  const unit = exit.unit === 'margin' ? leverage : 1;
  const out: Variant[] = [];
  const add = (label: string, next: Spec) => {
    const parsed = parseSpec(next);
    if (parsed.ok && out.length < MOST_VARIANTS && JSON.stringify(parsed.spec) !== JSON.stringify(spec)) out.push({ label, spec: parsed.spec });
  };
  const pick = (steps: readonly number[], now: number, count = 4) => (values.length ? [...new Set(values)].filter((x) => Math.abs(x - now) > 1e-9) : around(steps, now, count));
  switch (field) {
    case 'stop': {
      if (exit.stop && 'atr' in exit.stop) for (const x of pick(ATR_STEPS, exit.stop.atr)) add(`${plain(x)}x ATR`, { ...spec, exit: { ...exit, stop: { atr: x } } });
      else for (const x of pick(PRICE_STEPS, exit.stop ? exit.stop.pct / unit : 5, exit.stop ? 4 : 5)) add(exitPercent(x * unit, spec), { ...spec, exit: { ...exit, stop: { pct: x * unit } } });
      if (exit.stop && !values.length) { const { stop: _, ...rest } = exit; add('No stop', { ...spec, exit: rest }); }
      break;
    }
    case 'takeProfit': {
      for (const x of pick(PRICE_STEPS, (exit.takeProfit ?? 10 * unit) / unit)) add(exitPercent(x * unit, spec), { ...spec, exit: { ...exit, takeProfit: x * unit } });
      if (exit.takeProfit !== undefined && !values.length) { const { takeProfit: _, ...rest } = exit; add('No take profit', { ...spec, exit: rest }); }
      break;
    }
    case 'trail': {
      const trail = exit.trail;
      if (!trail) break;
      for (const x of pick(PRICE_STEPS, trail.pct / unit, 5)) add(exitPercent(x * unit, spec), { ...spec, exit: { ...exit, trail: { ...trail, pct: x * unit } } });
      break;
    }
    case 'exit':
      for (const p of EXIT_PRESETS) if (presetOf(exit)?.id !== p.id) add(p.name, withPreset(spec, p));
      break;
    case 'leverage': {
      const most = Math.min(MAX_LEVERAGE, ...candidates(spec).map((m) => MARKETS[m].maxLeverage));
      for (const x of pick([1, 2, 3, 4, 5].filter((n) => n <= most), leverage)) add(`${plain(x)}x`, { ...spec, sizing: withLeverage(spec.sizing, x) });
      break;
    }
    case 'timeframe':
      for (const tf of Object.keys(TIMEFRAMES) as Timeframe[]) if (tf !== spec.timeframe) add(tf, { ...spec, timeframe: tf });
      break;
    case 'positions':
      for (const x of pick([1, 2, 3, 4, 5, 6, 9].filter((n) => n <= candidates(spec).length), spec.limits.maxPositions)) add(`${x} at once`, { ...spec, limits: { ...spec.limits, maxPositions: x } });
      break;
    case 'cooldown':
      for (const x of pick(COOLDOWN_STEPS, spec.limits.cooldownHours ?? 0, 5)) add(x === 0 ? 'No wait' : `Wait ${span(x)}`, { ...spec, limits: { ...spec.limits, cooldownHours: x } });
      break;
    case 'length': {
      const found = lengthAt(spec);
      if (!found) break;
      const now = Number(spec.entry[found.setup]![found.at]!.params[found.key]);
      for (const x of values.length ? values : [0.5, 0.75, 1.5, 2].map((k) => Math.round(now * k))) {
        add(`${found.key === 'fast' ? 'Fast average' : 'Length'} ${plain(x)}`, {
          ...spec, entry: spec.entry.map((s, i) => (i !== found.setup ? s : s.map((c, j) => (j !== found.at ? c : { ...c, params: { ...c.params, [found.key]: x } })))),
        });
      }
    }
  }
  return out;
}
