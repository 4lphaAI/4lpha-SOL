// The strategy card as data (docs/specs/strategy-builder.md, section 3.1). A spec is plain data with fixed fields: no
// expression, no script, no URL. `parseSpec` in validate.ts is the only way to make one from outside input.
import type { MarketHours, Timeframe } from './calendar.ts';
import type { MarketSymbol } from './markets.ts';
import { blockDef, follows, type BlockName, type Params } from './blocks.ts';

export type Direction = 'long' | 'short' | 'both';
export type RankBy = 'volume' | 'open_interest' | 'change' | 'funding';
export type Universe =
  | { readonly kind: 'list'; readonly symbols: readonly MarketSymbol[] }
  | {
    readonly kind: 'scan'; readonly top: number; readonly rankBy: RankBy;
    readonly minVolumeUsd?: number; readonly minOpenInterestUsd?: number; readonly exclude?: readonly MarketSymbol[];
  };

export interface Condition {
  readonly block: BlockName;
  readonly params: Params;
  /** Read another market instead of the one being traded. */
  readonly symbol?: MarketSymbol;
  /** Read a higher timeframe than the card's. */
  readonly timeframe?: Timeframe;
  /** Still true for this many more bars of the condition's own timeframe. */
  readonly within?: number;
  /** The block's two sides change places: a short card opens on what a long one reads. Not for blocks that follow or go against a move. */
  readonly flip?: true;
}
/** `opposite`: the block points the other way. `holds`: a filter without sides is true now. `gone`: the block is no longer true. */
export interface ExitCondition extends Condition { readonly is: 'opposite' | 'holds' | 'gone' }

export interface Exit {
  /** `price`: percent of price. `margin`: percent of the position's margin. */
  readonly unit: 'price' | 'margin';
  readonly stop?: { readonly pct: number } | { readonly atr: number };
  readonly takeProfit?: number;
  readonly trail?: { readonly pct: number; readonly after?: number };
  readonly locks?: readonly { readonly at: number; readonly keep: number }[];
  readonly maxHoldHours?: number;
  readonly closeIfFlatHours?: number;
  readonly when?: readonly ExitCondition[];
}
export type Sizing =
  | { readonly marginPct: number; readonly leverage: number }
  | { readonly marginUsd: number; readonly leverage: number }
  | { readonly riskPct: number; readonly maxLeverage: number };
export interface Limits {
  readonly maxPositions: number;
  readonly maxSameSide?: number;
  readonly maxEntriesPerDay?: number;
  readonly cooldownHours?: number;
  readonly dailyLossPct?: number;
  readonly drawdownStopPct?: number;
  readonly pauseAfterLosses?: number;
  readonly pauseHours?: number;
  readonly marketHours?: MarketHours;
}
export interface Spec {
  readonly schema: 1;
  readonly name: string;
  readonly universe: Universe;
  readonly timeframe: Timeframe;
  readonly direction: Direction;
  readonly entry: readonly (readonly Condition[])[];
  readonly exit: Exit;
  readonly sizing: Sizing;
  readonly limits: Limits;
}

export const DEFAULT_PAUSE_HOURS = 24;
/** Bars of the card's timeframe in the ATR that a stop in ATR uses. */
export const STOP_ATR_BARS = 14;
/** The same block with its sides the other way round. On a card that turns from long to short it keeps the words of the rule. */
export function turned<C extends Condition>(c: C): C {
  const def = blockDef(c.block);
  if (!def.sides) return c;
  if (follows(def)) return { ...c, params: { ...c.params, mode: c.params.mode === 'with' ? 'against' : 'with' } };
  const { flip, ...rest } = c;
  return (flip ? rest : { ...rest, flip: true }) as C;
}
export const leverageOf = (s: Sizing): number => ('riskPct' in s ? s.maxLeverage : s.leverage);
export const hoursMode = (spec: Pick<Spec, 'limits'>): MarketHours => spec.limits.marketHours ?? 'open';
