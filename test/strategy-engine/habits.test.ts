// Habits of a wallet: figures, planted habits that must be found, and everyday patterns that must not be taken for one.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HABIT_RULES, habitsOf, habitTrades, series, walletFigures, type ClosedPosition, type HabitId, type HabitPrices, type HabitTrade } from '../../packages/strategy-engine/index.ts';
import { DAY, HOUR, QUARTER, random, T0, walk } from './support.ts';

const LENGTH = 120, prices: HabitPrices = Object.fromEntries(['BTC', 'ETH', 'SOL'].map((s, i) => [s, series(walk(11 + i, LENGTH * 96, T0))])), until = T0 + LENGTH * DAY;
const closeAt = (s: string, t: number): number => { const p = prices[s]!; return p.c[Math.min(p.c.length - 1, Math.max(0, Math.floor((t - T0) / QUARTER) - 1))]!; };
const move = (s: string, t: number, hours: number) => closeAt(s, t) / closeAt(s, t - hours * HOUR) - 1;
const trade = (symbol: string, long: boolean, open: number, hours: number, more: Partial<HabitTrade> = {}): HabitTrade => {
  const close = open + hours * HOUR;
  return { symbol, long, open, close, net: 100 * ((closeAt(symbol, close) / closeAt(symbol, open) - 1) * (long ? 1 : -1) - 7e-4), cost: 7e-4, flipped: false, turned: false, ...more };
};
const at = (r: () => number) => T0 + 3 * DAY + r() * (LENGTH - 6) * DAY, coin = (r: () => number) => ['BTC', 'ETH', 'SOL'][Math.floor(r() * 3)]!;
const make = (n: number, seed: number, one: (r: () => number) => HabitTrade | HabitTrade[]) => { const r = random(seed); return Array.from({ length: n }, () => one(r)).flat(); };
const stated = (list: readonly HabitTrade[]): HabitId[] => habitsOf(list, prices, until).checks.filter((c) => c.stated).map((c) => c.id);
const get = <I extends HabitId>(list: readonly HabitTrade[], id: I) => habitsOf(list, prices, until).checks.find((c) => c.id === id)!;

const closed = (more: Partial<ClosedPosition> = {}): ClosedPosition => ({ symbol: 'BTC', long: true, open: T0, close: T0 + HOUR, notional: 1000, fees: 1, funding: 0, net: 10, liquidated: false, flipped: false, turned: false, whole: true, ...more });

describe('figures of a wallet', () => {
  it('adds up net, fees and funding, and leaves the best trade out', () => {
    const f = walletFigures([closed(), closed({ net: -30, fees: 2, funding: -1, close: T0 + 5 * HOUR, liquidated: true }), closed({ symbol: 'ETH', net: 100, fees: -0.5, close: T0 + 3 * HOUR }), closed({ net: 0, close: T0 + 2 * DAY })])!;
    assert.deepEqual([f.trades, f.markets, f.netUsd, f.beforeFeesUsd, f.feesUsd, f.fundingUsd, f.wonPct, f.bestUsd, f.withoutBestUsd, f.liquidated], [4, 2, 80, 83.5, 3.5, -1, 50, 100, -20, 1]);
    assert.deepEqual(f.most, [{ symbol: 'BTC', trades: 3 }, { symbol: 'ETH', trades: 1 }]);
    assert.deepEqual([f.heldWonMs, f.heldLostMs, f.from, f.to], [2 * HOUR, 5 * HOUR, T0, T0 + 2 * DAY]);
  });
  it('counts a position known only in part in the result, not in the times or the habits', () => {
    const list = [closed(), closed({ whole: false, close: T0 + 90 * DAY, net: 5 })], f = walletFigures(list)!;
    assert.deepEqual([f.partial, f.netUsd, f.heldWonMs], [1, 15, HOUR]);
    assert.equal(habitTrades(list).length, 1);
  });
  it('has nothing to say about nothing', () => {
    assert.equal(walletFigures([]), null);
    const h = habitsOf([], prices, until);
    assert.deepEqual([h.priced, h.entries, h.checks.some((c) => c.enough || c.stated)], [0, 0, false]);
  });
  it('sends trades without anything that tells whose they are', () => {
    assert.deepEqual(Object.keys(habitTrades([{ ...closed(), wallet: 'x' } as ClosedPosition])[0]!).sort(), ['close', 'cost', 'flipped', 'long', 'net', 'open', 'symbol', 'turned']);
  });
});

describe('habits that are there', () => {
  it('trading against the last day, and with the last hour', () => {
    const dips = make(90, 1, (r) => { const s = coin(r), t = at(r); return trade(s, (r() < 0.9) === move(s, t, 24) < 0, t, 1 + r() * 10); });
    assert.deepEqual(stated(dips), ['move24']);
    const c = get(dips, 'move24');
    assert.ok(c.id === 'move24' && c.againstPct > 80 && c.chancePct > 40 && c.chancePct < 60, JSON.stringify(c));
    const chase = make(90, 2, (r) => { const s = coin(r), t = at(r); return trade(s, (r() < 0.9) === move(s, t, 1) > 0, t, 1 + r() * 10); }), d = get(chase, 'move1');
    assert.ok(d.id === 'move1' && d.stated && d.againstPct < 20, JSON.stringify(d));
  });
  it('holding losers: a near target and a far stop', () => {
    const list = make(120, 3, (r) => {
      const s = coin(r), long = r() < 0.5, open = T0 + Math.floor((at(r) - T0) / QUARTER) * QUARTER, entry = closeAt(s, open);
      for (let t = open + QUARTER; t < until - DAY; t += QUARTER) { const x = (closeAt(s, t) / entry - 1) * (long ? 1 : -1); if (x > 0.006 || x < -0.03) return trade(s, long, open, (t - open) / HOUR); }
      return [];
    }), c = get(list, 'held');
    assert.ok(c.id === 'held' && c.stated && c.lostMs > 1.5 * c.wonMs, JSON.stringify(c));
  });
  it('coming back within the hour after a loss', () => {
    const list = make(30, 4, (r) => {
      const s = coin(r), out: HabitTrade[] = [];
      for (let t = at(r), i = 0; i < 8; i++) { const x = trade(s, r() < 0.5, t, 0.5 + r() * 3); out.push(x); if (r() > (x.net < 0 ? 0.85 : 0.15)) break; t = x.close + r() * 0.8 * HOUR; }
      return out;
    }), c = get([...list, ...make(60, 5, (r) => trade(coin(r), r() < 0.5, at(r), 1 + r() * 3))], 'again');
    assert.ok(c.id === 'again' && c.stated && c.afterLostPct - c.afterWonPct > 15, JSON.stringify(c));
  });
});

describe('what is no habit', () => {
  const rising: HabitPrices = Object.fromEntries(Object.entries(prices).map(([s, p]) => [s, series(Array.from(p!.t, (t, i) => { const k = Math.exp((3 * i) / p!.t.length); return [t, p!.o[i]! * k, p!.h[i]! * k, p!.l[i]! * k, p!.c[i]! * k] as const; }))]));
  it('mostly longs in a rising market follow the move by themselves', () => {
    const c = habitsOf(make(150, 6, (r) => trade(coin(r), r() < 0.95, at(r), 1 + r() * 30)), rising, until).checks[0]!;
    assert.ok(c.id === 'move24' && c.enough && !c.stated && c.againstPct < 40 && c.chancePct < 40, JSON.stringify(c));
  });
  it('sixty entries on three afternoons are not sixty proofs', () => {
    // Long right after a fall, in three bursts, and a few trades on other days so that there are enough days.
    const falls = Array.from({ length: LENGTH * 24 - 200 }, (_, i) => T0 + (100 + i) * HOUR).filter((t) => move('BTC', t, 24) < -0.01), bursts = [falls[10]!, falls[Math.floor(falls.length / 2)]!, falls.at(-10)!];
    const list = [...bursts.flatMap((t) => Array.from({ length: 20 }, (_, i) => trade('BTC', true, t + i * 3 * 60_000, 0.04))), ...make(8, 7, (r) => trade('BTC', r() < 0.5, at(r), 2))], c = get(list, 'move24');
    assert.ok(c.id === 'move24' && c.enough && c.againstPct > 75 && !c.stated, JSON.stringify(c));
  });
  it('leaving at a stop as near as the target is not holding losers, whatever the fees', () => {
    // Of 240 such wallets the first comparison alone calls these four a habit, and one more that both do.
    for (const seed of [451, 458, 550, 647]) {
      const list = make(70, seed, (r) => {
        const s = coin(r), long = r() < 0.5, open = T0 + Math.floor((at(r) - T0) / QUARTER) * QUARTER, entry = closeAt(s, open);
        for (let t = open + QUARTER; t < until - DAY; t += QUARTER) if (Math.abs(closeAt(s, t) / entry - 1) > 0.005) { const x = trade(s, long, open, (t - open) / HOUR, { cost: 1.7e-3 }); return { ...x, net: x.net - 0.1 }; }
        return [];
      });
      const c = get(list, 'held'); assert.ok(c.enough && !c.stated, JSON.stringify(c));
    }
  });
  it('someone who is always back soon is not back because of a loss', () => {
    const list = make(12, 8, (r) => { const s = coin(r); let t = at(r); return Array.from({ length: 12 }, () => { const x = trade(s, r() < 0.5, t, 0.2 + r()); t = x.close + r() * 0.5 * HOUR; return x; }); }), c = get(list, 'again');
    assert.ok(c.id === 'again' && c.enough && c.afterLostPct > 80 && !c.stated, JSON.stringify(c));
  });
  it('turning a position around is not coming back', () => {
    const list = make(60, 9, (r) => { const s = coin(r), a = trade(s, true, at(r), 1, { turned: true }), b = trade(s, false, a.close, 1, { flipped: true }); return [a, b]; }), c = get(list, 'again');
    assert.ok(c.id === 'again' && c.afterLostPct < 10 && c.afterWonPct < 10, JSON.stringify(c));
  });
  it('few trades, few days or unknown markets say nothing', () => {
    const dip = (r: () => number) => { const s = coin(r), t = at(r); return trade(s, move(s, t, 24) < 0, t, 2); };
    assert.equal(get(make(HABIT_RULES.leastTrades - 1, 10, dip), 'move24').enough, false);
    const day = make(80, 11, dip).map((x) => ({ ...x, open: T0 + 40 * DAY + (x.open % (3 * DAY)), close: T0 + 40 * DAY + (x.open % (3 * DAY)) + HOUR }));
    assert.equal(get(day, 'move24').enough, false);
    const h = habitsOf(make(80, 12, dip).map((x) => ({ ...x, symbol: 'XYZ' })), prices, until);
    assert.deepEqual([h.priced, h.entries, h.checks.filter((c) => c.enough).length], [0, 80, 0]);
  });
  it('chance is called a habit in no more reports than the rule allows', () => {
    let wrong = 0;
    const wallets = 60;
    for (let i = 0; i < wallets; i++) wrong += stated(make(12, 100 + i, (r) => {
      // Bursts on one coin, mostly one side, with a tempo of their own: how people trade, without any habit.
      const s = coin(r), long = r() < 0.5, hours = Math.exp(r() * 5 - 2);
      let t = at(r);
      return Array.from({ length: 1 + Math.floor(r() * 10) }, () => { const x = trade(s, r() < 0.9 === long, t, hours * (0.5 + r())); t = x.close + r() * 2 * HOUR; return x; }).filter((x) => x.close < until);
    })).length ? 1 : 0;
    assert.ok(wrong <= 6, `${wrong} of ${wallets}`);
  });
  it('gives the same wallet the same answer', () => {
    const list = make(60, 13, (r) => trade(coin(r), r() < 0.5, at(r), 1 + r() * 5));
    assert.deepEqual(habitsOf(list, prices, until), habitsOf([...list], prices, until));
  });
});
