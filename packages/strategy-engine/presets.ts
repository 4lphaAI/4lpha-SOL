// Exits a user can pick in one tap (section 3.6): fixed numbers in percent of margin. Never applied by themselves. The
// three shapes come from Senpi's preset file, see THIRD-PARTY-NOTICES.md.
import type { Exit, Spec } from './spec.ts';
import { leverageOf } from './spec.ts';
import { plain, span } from './describe.ts';

export interface ExitPreset { readonly id: 'let-it-run' | 'swing' | 'quick-bounce'; readonly name: string; readonly fits: string; readonly exit: Exit }
const steps = (...list: (readonly [number, number])[]) => list.map(([at, keep]) => ({ at, keep }));

export const EXIT_PRESETS: readonly ExitPreset[] = [
  { id: 'let-it-run', name: 'Let it run', fits: 'for trends and breakouts', exit: { unit: 'margin', stop: { pct: 8 }, locks: steps([20, 25], [30, 40], [50, 60], [75, 75], [100, 85]) } },
  { id: 'swing', name: 'Swing', fits: 'for a move within about three days', exit: { unit: 'margin', stop: { pct: 8 }, locks: steps([10, 30], [20, 30], [35, 50], [60, 70], [100, 85]), maxHoldHours: 72 } },
  { id: 'quick-bounce', name: 'Quick bounce', fits: 'for a return to the average', exit: { unit: 'margin', stop: { pct: 6 }, locks: steps([5, 30], [10, 50], [15, 65], [25, 80], [40, 90]), maxHoldHours: 48 } },
];
export const presetOf = (exit: Exit): ExitPreset | null => EXIT_PRESETS.find((p) => JSON.stringify(p.exit) === JSON.stringify(exit)) ?? null;

/** One line for the chip: the stop as a price move at this card's leverage, the first lock, the longest hold. */
export function presetLine(p: ExitPreset, spec: Pick<Spec, 'sizing'>): string {
  const lev = leverageOf(spec.sizing), price = (x: number) => `${plain(x / lev)} %`;
  const stop = p.exit.stop && 'pct' in p.exit.stop ? p.exit.stop.pct : 0, first = p.exit.locks![0]!;
  return `Stop at ${price(stop)}, starts keeping gains at +${price(first.at)}${p.exit.maxHoldHours ? `, out after ${span(p.exit.maxHoldHours)}` : ''}`;
}
/** The preset instead of the card's own exit. */
export const withPreset = (spec: Spec, p: ExitPreset): Spec => ({ ...spec, exit: structuredClone(p.exit) });
