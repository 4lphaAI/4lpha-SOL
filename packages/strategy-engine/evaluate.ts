// What each block says at the close of each bar. Sides are 1 (true) or 0; `ready` is the first bar with enough history.
// Nothing here reads a bar after the one it answers for.
import { HOUR, wallClock } from './calendar.ts';
import type { Bars } from './bars.ts';
import { lastAtOrBefore } from './bars.ts';
import { blockDef, inSession, num, text, type BlockName, type Params } from './blocks.ts';
import { adx, atr, deviation, ema, macd, previousExtreme, rsi, sma, windowStat } from './indicators.ts';

/** Hourly funding as a fraction of the position's value; positive: longs pay shorts. `t` is the hour of settlement. */
export interface Funding { readonly t: Float64Array; readonly rate: Float64Array }
/** USD volume of each bar of one timeframe, by the bar's open time. */
export interface Volume { readonly t: Float64Array; readonly usd: Float64Array }
export interface Sides { readonly long: Uint8Array; readonly short: Uint8Array; readonly ready: number }
export interface BlockInput { readonly bars: Bars; readonly barHours: number; readonly funding?: Funding | undefined; readonly volume?: Volume | undefined }

const HOURS_PER_YEAR = 8_760;
const average = (p: Params, c: Float64Array, bars: number) => (p.ma === 'ema' ? ema(c, bars) : sma(c, bars));

/** Blocks that look at one market. `leader`, `vs_basket` and `top_bottom` compare several and live in signals.ts. */
export function evaluate(block: BlockName, p: Params, input: BlockInput): Sides {
  const { bars } = input;
  const { o, h, l, c } = bars;
  const n = bars.length;
  const long = new Uint8Array(n), short = new Uint8Array(n);
  let ready = blockDef(block).needs(p, input.barHours) - 1;
  const each = (rule: (i: number) => readonly [boolean, boolean]) => {
    for (let i = Math.max(0, ready); i < n; i++) {
      const [up, down] = rule(i);
      long[i] = up ? 1 : 0;
      short[i] = down ? 1 : 0;
    }
  };
  /** Follow the move, or trade against it. */
  const follow = (rule: (i: number) => readonly [boolean, boolean]) => each(p.mode === 'against' ? (i) => { const [a, b] = rule(i); return [b, a]; } : rule);
  const both = (rule: (i: number) => boolean) => each((i) => { const on = rule(i); return [on, on]; });

  switch (block) {
    case 'ma_cross': case 'ma_order': {
      const fast = average(p, c, num(p, 'fast')), slow = average(p, c, num(p, 'slow'));
      if (block === 'ma_order') each((i) => [fast[i]! > slow[i]!, fast[i]! < slow[i]!]);
      else each((i) => [fast[i]! > slow[i]! && fast[i - 1]! <= slow[i - 1]!, fast[i]! < slow[i]! && fast[i - 1]! >= slow[i - 1]!]);
      break;
    }
    case 'price_vs_ma': {
      const m = average(p, c, num(p, 'period'));
      each((i) => [c[i]! > m[i]!, c[i]! < m[i]!]);
      break;
    }
    case 'macd_cross': case 'macd_side': {
      const m = macd(c, num(p, 'fast'), num(p, 'slow'), num(p, 'signal'));
      const gap = m.line.map((x, i) => x - m.signal[i]!);
      if (block === 'macd_side') each((i) => [gap[i]! > 0, gap[i]! < 0]);
      else each((i) => [gap[i]! > 0 && gap[i - 1]! <= 0, gap[i]! < 0 && gap[i - 1]! >= 0]);
      break;
    }
    case 'rsi_turn': case 'rsi_level': {
      const r = rsi(c, num(p, 'period')), low = num(p, 'low'), high = num(p, 'high');
      if (block === 'rsi_turn') each((i) => [r[i]! > low && r[i - 1]! <= low, r[i]! < high && r[i - 1]! >= high]);
      else if (p.mode === 'room') each((i) => [r[i]! <= high, r[i]! >= low]);
      else each((i) => [r[i]! < low, r[i]! > high]);
      break;
    }
    case 'breakout': {
      const top = previousExtreme(h, num(p, 'bars'), true), bottom = previousExtreme(l, num(p, 'bars'), false);
      follow((i) => [c[i]! > top[i]!, c[i]! < bottom[i]!]);
      break;
    }
    case 'band_break': {
      const m = sma(c, num(p, 'period')), d = deviation(c, num(p, 'period')), w = num(p, 'width');
      follow((i) => [c[i]! > m[i - 1]! + w * d[i - 1]!, c[i]! < m[i - 1]! - w * d[i - 1]!]);
      break;
    }
    case 'band_squeeze': {
      const m = sma(c, num(p, 'period')), width = deviation(c, num(p, 'period')).map((x, i) => x / m[i]!);
      const usual = windowStat(width, num(p, 'bars'), text(p, 'against') === 'lowest' ? 'lowest' : 'median');
      both((i) => width[i]! <= num(p, 'ratio') * usual[i]!);
      break;
    }
    case 'atr_calm': {
      const a = atr(h, l, c, num(p, 'period')), usual = windowStat(a, num(p, 'bars'), 'median');
      both((i) => a[i]! <= num(p, 'ratio') * usual[i]!);
      break;
    }
    case 'adx': {
      const a = adx(h, l, c, num(p, 'period'));
      both((i) => a[i]! >= num(p, 'min') && a[i]! <= num(p, 'max'));
      break;
    }
    case 'volume_spike': {
      const k = num(p, 'bars'), usd = new Float64Array(n).fill(Number.NaN);
      const v = input.volume;
      for (let i = 0; v && i < n; i++) {
        const j = lastAtOrBefore(v.t, bars.t[i]!);
        if (j >= 0 && v.t[j] === bars.t[i]) usd[i] = v.usd[j]!;
      }
      const first = usd.findIndex((x) => !Number.isNaN(x));
      ready = first < 0 ? n : first + k;
      both((i) => {
        let sum = 0;
        for (let j = i - k; j < i; j++) sum += usd[j]!;
        return usd[i]! >= num(p, 'ratio') * (sum / k) && sum > 0;
      });
      break;
    }
    case 'candle': each((i) => [c[i]! > o[i]!, c[i]! < o[i]!]); break;
    case 'price_move': {
      const back = Math.round(num(p, 'hours') / input.barHours), pct = num(p, 'pct') / 100;
      follow((i) => { const move = c[i]! / c[i - back]! - 1; return [move >= pct, move <= -pct]; });
      break;
    }
    case 'swing_trend': {
      const k = num(p, 'bars'), steps = num(p, 'steps');
      each((i) => {
        let higherLows = 0, lowerHighs = 0;
        for (let j = i - k + 2; j <= i; j++) { if (l[j]! > l[j - 1]!) higherLows++; if (h[j]! < h[j - 1]!) lowerHighs++; }
        const up = higherLows >= steps, down = !up && lowerHighs >= steps;
        return p.mode === 'with' ? [up, down] : [!down, !up];
      });
      break;
    }
    case 'funding': {
      const f = input.funding, span = num(p, 'avgHours'), limit = num(p, 'annualPct');
      const first = f?.t[0];
      if (!f || first === undefined) { ready = n; break; }
      ready = bars.end.findIndex((e) => e >= first + (span - 1) * HOUR);
      if (ready < 0) ready = n;
      // Positive funding: longs pay, the crowd is long.
      const paid = (i: number): number => {
        const last = lastAtOrBefore(f.t, bars.end[i]!);
        let sum = 0, seen = 0;
        for (let j = last; j >= 0 && f.t[j]! > bars.end[i]! - span * HOUR; j--) { sum += f.rate[j]!; seen++; }
        return seen ? (sum / seen) * HOURS_PER_YEAR * 100 : Number.NaN;
      };
      each((i) => { const a = paid(i); return p.mode === 'with' ? [a >= limit, a <= -limit] : [a <= -limit, a >= limit]; });
      break;
    }
    case 'session': {
      const zone = p.zone === 'new_york' ? 'new_york' : 'utc';
      both((i) => inSession(p, wallClock(bars.end[i]!, zone)));
      break;
    }
    case 'leader': case 'vs_basket': case 'top_bottom': throw new Error(`${block} compares several markets`);
  }
  return { long, short, ready: Math.max(0, ready) };
}
