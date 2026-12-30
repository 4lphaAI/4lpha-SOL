// The rules of a run on their own: put away and picked up at every bar they end where the backtest ends, and live prices
// follow the same rules as recorded ones.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { bookDesk } from '../../src/lab/runner.ts';
import { computeSignals, newRun, recordedDesk, runBacktest, signalAt, walk, type BarSignal, type MarketSymbol, type RunState, type SkippedSignal, type Spec, type Trade } from '../../packages/strategy-engine/index.ts';
import { c, card, DAY, FREE, history, HOUR, QUARTER, T0, walk as candles } from './support.ts';

const COSTS = Object.fromEntries(['BTC', 'ETH', 'SOL', 'GOLD'].map((s) => [s, [[1_000, 4], [5_000, 9]]]));
const signal = (symbol: MarketSymbol, end: number, more: Partial<BarSignal> = {}): BarSignal => ({ symbol, end, prev: end - QUARTER, entry: 0, rank: 0, exitLong: false, exitShort: false, atr: null, ...more });
/** One market at a price, live. */
const at = (price: number) => () => price;

describe('a run that is put away after every bar', () => {
  const CROSS = c('ma_cross', { ma: 'ema', fast: 5, slow: 13 });
  const cards: [string, Spec][] = [
    ['stop, locks and a target', card({ symbols: ['BTC', 'ETH', 'SOL'], direction: 'both', entry: [[CROSS]], exit: { unit: 'price', stop: { pct: 0.8 }, locks: [{ at: 0.8, keep: 0 }, { at: 1.5, keep: 50 }], takeProfit: 3 }, sizing: { marginPct: 30, leverage: 4 }, limits: { maxPositions: 2, cooldownHours: 1, pauseAfterLosses: 3 } })],
    ['closing signals and time', card({ symbols: ['BTC', 'SOL'], direction: 'both', entry: [[CROSS]], exit: { unit: 'margin', trail: { pct: 6, after: 3 }, maxHoldHours: 5, closeIfFlatHours: 2, when: [{ ...CROSS, is: 'opposite' }] }, sizing: { marginPct: 45, leverage: 3 }, limits: { maxPositions: 2, maxEntriesPerDay: 4, dailyLossPct: 2 } })],
    ['no stop at 5x, liquidated', card({ symbols: ['BTC', 'ETH'], direction: 'long', entry: [[CROSS]], sizing: { marginPct: 45, leverage: 5 }, limits: { maxPositions: 2 } })],
    ['gold on its own margin', card({ symbols: ['GOLD', 'BTC'], direction: 'both', entry: [[CROSS]], exit: { unit: 'price', stop: { atr: 1.5 } }, sizing: { riskPct: 2, maxLeverage: 5 }, limits: { maxPositions: 2, marketHours: 'always', drawdownStopPct: 40 } })],
  ];
  for (const [name, spec] of cards) {
    it(`ends like the backtest: ${name}`, () => {
      const days = 40, symbols = spec.universe.kind === 'list' ? spec.universe.symbols : [];
      const data = Object.fromEntries(symbols.map((s, i) => [s, history(candles(i + 3, days * 96, T0, 100, name.startsWith('no stop') ? 0.03 : 0.011), { funding: { t: Float64Array.from({ length: days * 24 }, (_, h) => T0 + h * HOUR), rate: Float64Array.from({ length: days * 24 }, (_, h) => (h % 5 ? 0.0001 : -0.0002)) } })]));
      const want = runBacktest(spec, data, { from: T0, to: T0 + days * DAY, costs: COSTS });
      const signals = computeSignals(spec, data), trades: Trade[] = [], skipped: SkippedSignal[] = [];
      let kept = JSON.stringify(newRun(1_000));
      for (let t = want.period!.from; t < T0 + days * DAY; t += QUARTER) {
        const state = JSON.parse(kept) as RunState, k = (t - T0) / QUARTER;
        const run = walk(spec, state, signals.map((s) => s.symbol), recordedDesk(COSTS), (id, row) => { skipped[id] = { ...row }; });
        run.step({
          at: t, end: t + QUARTER, signals: signals.flatMap((s) => { const i = s.bars.end.indexOf(t), x = signalAt(s, i); return x ? [x] : []; }),
          bar: (s) => { const f = data[s]!.fine!; return { o: f.o[k]!, h: f.h[k]!, l: f.l[k]!, c: f.c[k]! }; }, rate: (s) => data[s]!.funding!.rate[(t - T0) / HOUR],
        });
        trades.push(...state.account.trades.splice(0));
        kept = JSON.stringify(state);
      }
      const state = JSON.parse(kept) as RunState;
      assert.ok(want.trades.length > 1, String(want.trades.length));
      if (name.startsWith('no stop')) assert.ok(want.liquidations > 0);
      assert.deepEqual(trades, JSON.parse(JSON.stringify(want.trades)));
      assert.deepEqual(skipped, want.skipped);
      assert.deepEqual([state.account.liquidations, state.worstDrop * 100, state.ended], [want.liquidations, want.maxDrawdownPct, want.ended]);
    });
  }
});

describe('live prices', () => {
  const NOW = T0 + QUARTER + 20_000, open = (spec: Spec, side: 1 | -1 = 1, price = 100) => {
    const state = newRun(1_000), run = walk(spec, state, ['BTC'], recordedDesk(FREE));
    run.decide({ at: T0 + QUARTER, now: NOW, signals: [signal('BTC', T0 + QUARTER, { entry: side })], late: false, mark: at(price), rate: () => undefined });
    return { state, run };
  };
  const spec = card({ exit: { unit: 'price', stop: { pct: 2 }, takeProfit: 5 }, sizing: { marginPct: 50, leverage: 2 } });
  it('opens at the price of the moment, and keeps both the close and the real time', () => {
    const { state } = open(spec), [p] = state.account.positions;
    assert.deepEqual([p!.entry, p!.openedAt, p!.filledAt, p!.stop, p!.target], [100, T0 + QUARTER, NOW, 98, 105]);
  });
  it('closes at the price it sees, not at the stop it had hoped for', () => {
    const { state, run } = open(spec);
    run.tick(NOW + 5_000, at(98.5));
    assert.equal(state.account.positions.length, 1);
    run.tick(NOW + 10_000, at(97));
    const [t] = state.account.trades;
    assert.deepEqual([t!.exit, t!.reason, t!.closedAt], [97, 'stop', NOW + 10_000]);
  });
  it('moves the stop with the best price at once', () => {
    const { state, run } = open(card({ exit: { unit: 'price', trail: { pct: 1, after: 2 }, locks: [{ at: 4, keep: 50 }] }, sizing: { marginPct: 50, leverage: 2 } }));
    run.tick(NOW, at(101.9)); assert.equal(state.account.positions[0]!.stop, null);
    run.tick(NOW, at(103)); assert.ok(Math.abs(state.account.positions[0]!.stop! - 103 * 0.99) < 1e-9);
    run.tick(NOW, at(101.9)); assert.equal(state.account.trades[0]!.reason, 'trail');
  });
  it('liquidates an account whose loss eats its margin', () => {
    const { state, run } = open(card({ sizing: { marginPct: 95, leverage: 5 } }));
    run.tick(NOW, at(84)); assert.equal(state.account.liquidations, 0);
    run.tick(NOW, at(79)); assert.deepEqual([state.account.liquidations, state.account.trades[0]!.reason], [1, 'liquidation']);
  });
  it('judges the drawdown stop at every look, closes everything and ends', () => {
    const { state, run } = open(card({ sizing: { marginPct: 95, leverage: 2 }, limits: { maxPositions: 1, drawdownStopPct: 10 } }));
    run.tick(NOW, at(94)); assert.deepEqual([state.ended, state.account.trades[0]!.reason], [{ reason: 'drawdown_stop', at: NOW }, 'drawdown_stop']);
    const cash = state.account.cash;
    run.tick(NOW, at(200)); run.stop(NOW, at(200)); assert.equal(state.account.cash, cash, 'nothing happens after the end');
  });
  it('counts hours from the close, so a time limit is not a quarter hour late', () => {
    const { state, run } = open(card({ exit: { unit: 'price', maxHoldHours: 1 } }));
    const close = (q: number) => run.decide({ at: T0 + q * QUARTER, now: T0 + q * QUARTER + 7_000, signals: [], late: false, mark: at(100), rate: () => undefined });
    close(4); assert.equal(state.account.positions.length, 1);
    close(5); assert.deepEqual([state.account.trades[0]!.reason, state.account.trades[0]!.closedAt, state.account.trades[0]!.leftAt], ['max_hold', T0 + 5 * QUARTER, T0 + 5 * QUARTER + 7_000]);
  });
  it('does not open what a stop has closed after the bar, and lists what came too late', () => {
    const { state, run } = open(card({ exit: { unit: 'price', stop: { pct: 1 } } })), next = T0 + 2 * QUARTER, rows: SkippedSignal[] = [];
    run.tick(next + 5_000, at(98));
    const again = walk(card({ exit: { unit: 'price', stop: { pct: 1 } } }), state, ['BTC'], recordedDesk(FREE), (id, row) => { rows[id] = { ...row }; });
    const ask = (q: number, late: boolean) => again.decide({ at: T0 + q * QUARTER, now: T0 + q * QUARTER + 9_000, signals: [signal('BTC', T0 + q * QUARTER, { entry: 1 })], late, mark: at(98), rate: () => undefined });
    ask(2, false); ask(3, true); ask(4, true); ask(5, false);
    assert.deepEqual(rows.map((r) => [r.reason, r.bars]), [['just_closed', 1], ['late', 2]]);
    assert.equal(state.account.positions.length, 1);
  });
  it('pays funding once an hour, at the settled rate', () => {
    const { state, run } = open(spec);
    run.decide({ at: T0 + 2 * QUARTER, now: T0 + 2 * QUARTER, signals: [], late: false, mark: at(100), rate: () => 0.01 });
    assert.equal(state.account.positions[0]!.funding, 0);
    run.decide({ at: T0 + HOUR, now: T0 + HOUR, signals: [], late: false, mark: at(100), rate: () => 0.0001 });
    assert.ok(Math.abs(state.account.positions[0]!.funding + 0.1) < 0.001);
  });
  it('closes what is open when it ends', () => {
    const { state, run } = open(spec, -1);
    run.stop(NOW, at(99));
    assert.deepEqual([state.ended!.reason, state.account.trades[0]!.reason, state.account.positions.length], ['unvisited', 'stopped', 0]);
    assert.ok(state.account.trades[0]!.pnl > 0);
  });
});

describe('an order in the live book', () => {
  const recorded = recordedDesk({ BTC: [[1_000, 50]] }), desk = bookDesk(new Map([['BTC', { bids: [[99, 1], [98, 9]], asks: [[101, 1], [103, 1]] }]]), recorded);
  it('takes level after level on its own side', () => {
    assert.deepEqual(desk.fill('BTC', 1, 2, 100, false), { price: 102, slippage: 4 });
    assert.deepEqual(desk.fill('BTC', -1, 1, 100, false), { price: 99, slippage: 1 });
  });
  it('costs what was recorded when the book is too thin or missing', () => {
    assert.deepEqual(desk.fill('BTC', 1, 5, 100, false), recorded.fill('BTC', 1, 5, 100, false));
    assert.deepEqual(bookDesk(new Map(), recorded).fill('BTC', 1, 1, 100, false), recorded.fill('BTC', 1, 1, 100, false));
  });
  it('can be better than the mark, and says so', () => assert.equal(desk.fill('BTC', 1, 1, 102, false).slippage, -1));
});
