// The card in words, the exit presets, the versions with one field changed and the short view for a screen.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  BLOCKS, cardSentence, conditionText, DAYS, describeCard, EXIT_PRESETS, parseSpec, presetLine, presetOf, runBacktest, runTogether, TEMPLATES, toView, tradeRows, variable, vary, VARY_FIELDS, withPreset,
  type BlockName, type Params, type Spec,
} from '../../packages/strategy-engine/index.ts';
import { c, card, FREE, history, T0, DAY, walk } from './support.ts';

const defaults = (block: BlockName): Params => Object.fromEntries(Object.entries(BLOCKS[block].params).map(([k, d]) => [k, d.def])) as Params;

describe('a card in words', () => {
  it('has words in both languages for every block, on both sides', () => {
    for (const block of Object.keys(BLOCKS) as BlockName[]) {
      const own = c(block, defaults(block));
      for (const lang of ['en', 'vi'] as const) {
        const [long, short, both] = (['long', 'short', 'both'] as const).map((direction) => conditionText(own, { timeframe: '1h', direction }, lang));
        for (const text of [long!, short!, both!]) { assert.ok(text.length > 5, block); assert.doesNotMatch(text, /undefined|NaN|\[object|\u2014/, block); }
        if (long === short) assert.equal(both, long, block);
        else if (block === 'top_bottom') assert.equal(both, `${long} (${lang === 'vi' ? 'bán khống: 5 mã yếu nhất' : 'short: one of the 5 weakest'})`, 'days and hour once');
        else assert.equal(both, `${long} (${lang === 'vi' ? 'bán khống' : 'short'}: ${short})`, block);
      }
    }
  });
  it('says for a long what the engine checks for a long', () => {
    const text = (block: BlockName, params: Params, direction: 'long' | 'short' = 'long') => conditionText(c(block, { ...defaults(block), ...params }), { timeframe: '1h', direction });
    assert.equal(text('rsi_level', { mode: 'extreme', low: 30, high: 70 }), 'RSI 14 is below 30');
    assert.equal(text('rsi_level', { mode: 'room', low: 30, high: 70 }), 'RSI 14 is below 70');
    assert.equal(text('rsi_level', { mode: 'room', low: 30, high: 70 }, 'short'), 'RSI 14 is above 30');
    assert.match(text('breakout', { mode: 'with', bars: 20 }), /closes above the high of the previous 20 bars of 1h/);
    assert.match(text('breakout', { mode: 'against', bars: 20 }), /closes below the low/);
    assert.match(text('funding', { mode: 'against' }), /below -/);
    assert.match(text('funding', { mode: 'with' }), /above \+/);
    assert.match(text('swing_trend', { mode: 'with' }), /higher low/);
  });
  it('names the other market, the other timeframe and how long a condition counts', () => {
    const text = conditionText(c('price_vs_ma', { ma: 'sma', period: 50 }, { symbol: 'BTC', timeframe: '1d', within: 3 }), { timeframe: '4h', direction: 'long' });
    assert.equal(text, 'the price is above SMA 50 in BTC on daily bars (still counts for 3 more bars)');
  });
  it('writes a percent of margin as a price move too, and never hides that there is no stop', () => {
    const spec = card({ exit: { unit: 'margin', stop: { pct: 9 }, takeProfit: 30 }, sizing: { marginPct: 20, leverage: 3 } });
    const line = (s: Spec, path: string) => describeCard(s).find((x) => x.path === path)?.text;
    assert.equal(line(spec, 'exit.stop'), '3 % of price (9 % of margin at 3x)');
    assert.equal(line(spec, 'exit.takeProfit'), '10 % of price (30 % of margin at 3x)');
    assert.equal(line(card({ exit: { unit: 'price' } }), 'exit.stop'), 'None');
    assert.match(cardSentence(card({ exit: { unit: 'price' } })), /Nothing closes a position by itself/);
  });
  it('tells a closing signal from the side it closes', () => {
    const when = [c('ma_cross', { ma: 'ema', fast: 9, slow: 21 })].map((x) => ({ ...x, is: 'opposite' as const }));
    const line = (direction: Spec['direction']) => describeCard(card({ direction, exit: { unit: 'price', when } })).find((x) => x.path === 'exit.when.0')?.text;
    assert.equal(line('long'), 'EMA 9 crosses below EMA 21');
    assert.equal(line('short'), 'EMA 9 crosses above EMA 21');
    assert.equal(line('both'), 'EMA 9 crosses below EMA 21 (short: EMA 9 crosses above EMA 21)');
  });
  it('names the hours in which a card closes, not the hours in which it does not', () => {
    const says = (params: object) => describeCard({ ...card({}), exit: { unit: 'price', when: [{ block: 'session', params: params as Params, is: 'gone' }] } }).find((x) => x.path === 'exit.when.0')!.text;
    assert.equal(says({ days: [...DAYS], fromHour: 16, toHour: 15.75, zone: 'new_york' }), 'every day, 15:45 to 16:00 New York time');
    assert.equal(says({ days: DAYS.filter((d) => d !== 'fri'), fromHour: 0, toHour: 24, zone: 'utc' }), 'Fri UTC');
    assert.match(says({ days: ['fri'], fromHour: 9, toHour: 21, zone: 'utc' }), /no longer true: Fri, 09:00 to 21:00 UTC/);
  });
  it('writes every template in both languages', () => {
    for (const { spec } of TEMPLATES) for (const lang of ['en', 'vi'] as const) {
      const all = [cardSentence(spec, lang), ...describeCard(spec, lang).map((x) => x.text)].join('\n');
      assert.doesNotMatch(all, /undefined|NaN|\[object|\u2014/);
    }
  });
});

describe('exit presets', () => {
  it('are valid on every template and known again', () => {
    for (const p of EXIT_PRESETS) for (const t of TEMPLATES) {
      const parsed = parseSpec(withPreset(t.spec, p));
      assert.ok(parsed.ok, `${p.id} on ${t.id}`);
      assert.equal(presetOf(parsed.spec.exit)?.id, p.id);
      assert.equal(parsed.spec.exit.when, undefined);
    }
    assert.equal(presetOf(TEMPLATES[0]!.spec.exit), null);
  });
  it('show the price move at the card\'s leverage', () => {
    assert.equal(presetLine(EXIT_PRESETS[1]!, { sizing: { marginPct: 10, leverage: 2 } }), 'Stop at 4 %, starts keeping gains at +5 %, out after 3 days');
  });
});

describe('versions with one field changed', () => {
  const base = card({ symbols: ['BTC', 'ETH', 'SOL'], exit: { unit: 'price', stop: { pct: 3 }, takeProfit: 6 }, sizing: { marginPct: 20, leverage: 2 } });
  const without = (s: Spec, field: string) => { const { name: _, ...x } = structuredClone(s) as unknown as Record<string, unknown>; delete x[field]; return x; };
  it('are valid, different, at most five, and change nothing else', () => {
    const place = { stop: 'exit', takeProfit: 'exit', trail: 'exit', exit: 'exit', leverage: 'sizing', timeframe: 'timeframe', positions: 'limits', cooldown: 'limits', length: 'entry' } as const;
    for (const spec of [base, ...TEMPLATES.map((t) => t.spec)]) for (const field of VARY_FIELDS) {
      const got = vary(spec, field);
      assert.ok(got.length <= 5);
      if (variable(spec).includes(field) && field !== 'length') assert.ok(got.length > 0, field);
      assert.equal(new Set(got.map((v) => JSON.stringify(v.spec))).size, got.length);
      for (const v of got) { assert.ok(parseSpec(v.spec).ok); assert.deepEqual(without(v.spec, place[field]), without(spec, place[field])); assert.notDeepEqual(v.spec, spec); }
    }
  });
  it('steps around the card\'s own stop, in percent of price', () => {
    assert.deepEqual(vary(base, 'stop').map((v) => v.label), ['1.5 % of price (3 % of margin at 2x)', '2 % of price (4 % of margin at 2x)', '4 % of price (8 % of margin at 2x)', '5 % of price (10 % of margin at 2x)', 'No stop']);
    const margin = { ...base, exit: { unit: 'margin' as const, stop: { pct: 6 } } };
    assert.deepEqual(vary(margin, 'stop', [5]).map((v) => v.spec.exit.stop), [{ pct: 10 }]);
  });
  it('uses the numbers the user typed instead, and drops what cannot run', () => {
    assert.deepEqual(vary(base, 'leverage', [1, 2, 4, 9]).map((v) => v.label), ['1x', '4x']);
  });
  it('offers more positions only to a card with more markets', () => {
    assert.ok(!variable(card()).includes('positions'));
    assert.deepEqual(vary({ ...base, limits: { maxPositions: 2 } }, 'positions').map((v) => v.label), ['1 at once', '3 at once']);
  });
});

describe('a backtest for the screen', () => {
  const data = { BTC: history(walk(3, 96 * 20)), ETH: history(walk(4, 96 * 20)) };
  const options = { from: T0, to: T0 + 20 * DAY, costs: FREE };
  const spec = card({ symbols: ['BTC', 'ETH'], direction: 'both', exit: { unit: 'price', stop: { pct: 0.6 }, takeProfit: 0.9 }, sizing: { marginPct: 40, leverage: 2 }, limits: { maxPositions: 1 } });
  it('keeps the figures of the run and counts the signals it skipped', () => {
    const r = runBacktest(spec, data, options), v = toView(spec, data, r);
    assert.ok(r.trades.length > 5);
    assert.deepEqual([v.returnPct, v.maxDrawdownPct, v.trades, v.winPct, v.holdPct], [r.returnPct, r.maxDrawdownPct, r.trades.length, r.winPct, r.holdPct]);
    assert.equal(v.skipped.reasons.reduce((s, x) => s + x.count, 0), r.skipped.length);
    assert.equal(v.skipped.total, r.skipped.length);
    assert.ok(v.line.length <= 162);
    assert.equal(v.line.at(-1)![0], r.equity.at(-1)![0]);
    assert.equal(v.line[0]![0], r.equity[0]![0]);
  });
  it('draws the line of holding from the same start to the same end', () => {
    const r = runBacktest(spec, data, options);
    assert.equal(r.hold.length, r.equity.length);
    assert.ok(Math.abs(r.hold.at(-1)! - 1_000 * (1 + r.holdPct! / 100)) < 1e-6);
    // Half in each market, worked out here from the candles.
    const at = r.equity[Math.floor(r.equity.length / 2)]![0], from = r.period!.from;
    const close = (s: 'BTC' | 'ETH', t: number) => { const f = data[s].fine!; let i = f.t.findLastIndex((x) => x + 900_000 <= t); if (i < 0) i = 0; return f.c[i]!; };
    const want = 500 * (close('BTC', at) / close('BTC', from) + close('ETH', at) / close('ETH', from));
    assert.ok(Math.abs(r.hold[Math.floor(r.equity.length / 2)]! - want) < 1e-6);
  });
  it('lists the newest trades first, open positions on top', () => {
    const rows = tradeRows(runBacktest(spec, data, options));
    const closed = rows.filter((x) => x.closedAt !== null);
    assert.ok(closed.every((x, i) => i === 0 || closed[i - 1]!.closedAt! >= x.closedAt!));
    assert.ok(rows.findIndex((x) => x.closedAt !== null) === rows.length - closed.length);
  });
  it('runs versions over one period, that of the slowest to get ready', () => {
    const slow: Spec = { ...spec, entry: [[c('price_vs_ma', { ma: 'sma', period: 200 })]] };
    const [a, b] = runTogether([spec, slow], data, options);
    assert.equal(a!.period!.from, b!.period!.from);
    assert.ok(a!.period!.from > runBacktest(spec, data, options).period!.from);
  });
});
