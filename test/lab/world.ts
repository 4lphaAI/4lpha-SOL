// A market that exists only in a test: one minute candles from a seed, a clock that the test moves, and everything the
// runner asks for, answered from those candles.
import { HOUR, QUARTER, series, type Candle, type Costs, type Histories, type MarketSymbol, type Spec } from '../../packages/strategy-engine/index.ts';
import { liveRead } from '../../src/lab/live.ts';
import { createRunner, together, type Runner, type RunnerOptions } from '../../src/lab/runner.ts';
import { createMemoryStore, type LabStore, type Run } from '../../src/lab/store.ts';

export const MINUTE = 60_000;
export const OWNER = 'Aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa1', OTHER = 'Bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb2';
export interface World {
  now: number;
  /** Seconds between a close and its candle being recorded. */
  delay: number;
  /** Prices stop coming at this moment. */
  blindFrom: number;
  blindUntil: number;
  minutesDown: boolean;
  /** How long the minutes take to come, and until when they are known for each market. */
  minutesTake: number;
  minutesEnd: Partial<Record<MarketSymbol, number>>;
  /** How long after its hour a funding rate is known. */
  fundingLate: number;
  readonly minutes: Record<string, Candle[]>;
  readonly calls: { signals: number; books: number; minutes: number };
  readonly costs: Costs;
  histories(until?: number, paidUntil?: number): Histories;
  priceAt(symbol: MarketSymbol, at: number): number;
  options(store: LabStore, more?: Partial<RunnerOptions>): RunnerOptions;
  /** Moves the clock in steps of five seconds, one look each. */
  run(runner: Runner, until: number, step?: number): Promise<void>;
}
export function createWorld(symbols: readonly MarketSymbol[], start: number, days: number, seed = 7, more: { readonly swing?: number; readonly costBps?: number; readonly funding?: number } = {}): World {
  const { swing = 0.0012, costBps = 0, funding = 0.00001 } = more, minutes: Record<string, Candle[]> = {};
  let x = seed;
  const random = () => { x = (x * 1_103_515_245 + 12_345) % 2_147_483_648; return x / 2_147_483_648; };
  const begin = start - 20 * 24 * HOUR, count = (20 + days) * 1_440;
  symbols.forEach((symbol, k) => {
    let price = 100 * (k + 1);
    minutes[symbol] = Array.from({ length: count }, (_, i): Candle => {
      const o = price, c = o * (1 + swing * (random() - 0.5) * 2 + Math.sin(i / (400 + 90 * k)) * swing * 0.12), h = Math.max(o, c) * (1 + swing * random() * 0.7), l = Math.min(o, c) * (1 - swing * random() * 0.7);
      price = c;
      return [begin + i * MINUTE, o, h, l, c];
    });
  });
  const costs: Costs = Object.fromEntries(symbols.map((s) => [s, [[1_000, costBps], [5_000, costBps]]]));
  const quarters = Object.fromEntries(symbols.map((s) => [s, Array.from({ length: count / 15 }, (_, i): Candle => { const t = begin + i * QUARTER, b = together(minutes[s]!.slice(i * 15, i * 15 + 15), t, t + QUARTER)!; return [t, b.o, b.h, b.l, b.c]; })]));
  const rates = Array.from({ length: count / 60 }, (_, i) => [begin + i * HOUR, funding * (i % 7 === 0 ? -2 : 1)] as const);
  const calls = { signals: 0, books: 0, minutes: 0 };
  const coming: { readonly at: number; readonly give: () => void }[] = [];
  const world: World = {
    minutesTake: 0, minutesEnd: {}, fundingLate: 0, now: start, delay: 5_000, blindFrom: Number.POSITIVE_INFINITY, blindUntil: 0, minutesDown: false, minutes, calls, costs,
    histories(until = Number.POSITIVE_INFINITY, paidUntil = until) {
      return Object.fromEntries(symbols.map((s) => {
        const rows = quarters[s]!.filter((c) => c[0] + QUARTER <= until), paid = rates.filter((r) => r[0] <= Math.min(until, paidUntil));
        return [s, { fine: series(rows), funding: { t: Float64Array.from(paid, (r) => r[0]), rate: Float64Array.from(paid, (r) => r[1]) }, ownFundingFrom: begin }];
      }));
    },
    priceAt(symbol, at) {
      // Inside a minute: open, one end at 20 s, the other at 40 s, close. A look every five seconds sees all four.
      const [, o, h, l, c] = minutes[symbol]![Math.floor((at - begin) / MINUTE)]!, s = ((at - begin) % MINUTE) / 1_000, first = c >= o ? l : h, second = c >= o ? h : l;
      const between = (a: number, b: number, part: number) => a + (b - a) * part;
      return s < 20 ? between(o, first, s / 20) : s < 40 ? between(first, second, (s - 20) / 20) : between(second, c, (s - 40) / 20);
    },
    options(store, own = {}) {
      const recordedUntil = () => Math.floor((world.now - world.delay) / QUARTER) * QUARTER;
      return {
        store, now: () => world.now, costs: () => costs, version: () => recordedUntil() + Math.floor((world.now - world.fundingLate) / HOUR),
        mark: (s) => { const at = world.now >= world.blindFrom && world.now < world.blindUntil ? world.blindFrom : world.now; return { price: world.priceAt(s, at), at }; },
        signals: async (specs, after, until) => { calls.signals++; const data = world.histories(recordedUntil(), world.now - world.fundingLate); return specs.map((spec) => liveRead(spec, after, until, data)); },
        book: async (s) => { calls.books++; const p = world.priceAt(s, world.now); return { bids: [[p * (1 - costBps / 1e4), 1e9]], asks: [[p * (1 + costBps / 1e4), 1e9]] }; },
        minutes: async (s, from, to) => { calls.minutes++; if (world.minutesDown) throw new Error('HTTP 503'); const got = minutes[s]!.filter((c) => c[0] >= from && c[0] < Math.min(to, world.minutesEnd[s] ?? to)); if (world.minutesTake) await new Promise<void>((give) => { coming.push({ at: world.now + world.minutesTake, give }); }); return got; },
        ...own,
      };
    },
    async run(runner, until, step = 5_000) {
      while (world.now < until) { world.now += step; for (const x of coming.filter((c) => c.at <= world.now)) { coming.splice(coming.indexOf(x), 1); x.give(); } await runner.beat(); await new Promise((r) => setImmediate(r)); }
    },
  };
  return world;
}
export async function begin(store: LabStore, spec: Spec, at: number, owner = OWNER, ref = 'chat:c1'): Promise<Run> {
  const { strategy } = await store.save({ owner, ref, strategy: null, version: 1, name: spec.name, spec, card: null, private: null, at });
  return (await store.start(owner, strategy, at)).run;
}
export { createMemoryStore, createRunner };
