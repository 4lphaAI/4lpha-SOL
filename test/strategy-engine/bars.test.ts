import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { barCloses, isOpen, newYorkOffset, wallClock } from '../../packages/strategy-engine/calendar.ts';
import { buildBars, series, type Candle } from '../../packages/strategy-engine/bars.ts';
import { DAY, HOUR, QUARTER, T0, walk } from './support.ts';

const ny = (text: string) => Date.parse(`${text}-05:00`);

describe('strategy engine: calendar', () => {
  it('knows New York time in winter, summer and at both changes', () => {
    const format = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hourCycle: 'h23', weekday: 'short', day: 'numeric' });
    for (let ms = Date.UTC(2025, 0, 1); ms < Date.UTC(2028, 0, 1); ms += 7 * HOUR) {
      const parts = Object.fromEntries(format.formatToParts(ms).map((p) => [p.type, p.value]));
      const at = wallClock(ms, 'new_york');
      assert.equal(at.hour, Number(parts.hour), new Date(ms).toISOString());
      assert.equal(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][at.weekday], parts.weekday);
    }
    assert.equal(newYorkOffset(Date.UTC(2026, 2, 8, 6, 59)), -5 * HOUR);
    assert.equal(newYorkOffset(Date.UTC(2026, 2, 8, 7)), -4 * HOUR);
    assert.equal(newYorkOffset(Date.UTC(2026, 10, 1, 5, 59)), -4 * HOUR);
    assert.equal(newYorkOffset(Date.UTC(2026, 10, 1, 6)), -5 * HOUR);
  });

  it('opens and closes stocks and gold at the published hours', () => {
    const open = (kind: 'stock' | 'gold', text: string) => isOpen(kind, ny(text));
    // Friday 2026-01-09 to Monday 2026-01-12
    assert.equal(open('stock', '2026-01-09T19:45:00'), true);
    assert.equal(open('stock', '2026-01-09T20:00:00'), false);
    assert.equal(open('stock', '2026-01-10T12:00:00'), false);
    assert.equal(open('stock', '2026-01-11T19:45:00'), false);
    assert.equal(open('stock', '2026-01-11T20:00:00'), true);
    assert.equal(open('gold', '2026-01-09T16:45:00'), true);
    assert.equal(open('gold', '2026-01-09T17:00:00'), false);
    assert.equal(open('gold', '2026-01-11T18:00:00'), true);
    assert.equal(open('gold', '2026-01-12T17:15:00'), false);
    assert.equal(open('gold', '2026-01-12T18:00:00'), true);
    // Thanksgiving and the short day after it
    assert.equal(open('stock', '2026-11-26T12:00:00'), false);
    assert.equal(open('stock', '2026-11-26T20:00:00'), true);
    assert.equal(open('stock', '2026-11-27T12:45:00'), true);
    assert.equal(open('stock', '2026-11-27T13:00:00'), false);
    assert.equal(isOpen('crypto', ny('2026-01-10T12:00:00')), true);
  });
});

describe('strategy engine: bars', () => {
  it('adds 15m candles up to higher timeframes on the UTC grid', () => {
    const candles = walk(1, 96 * 3);
    for (const [tf, size] of [['1h', 4], ['4h', 16], ['1d', 96]] as const) {
      const bars = buildBars('crypto', 'open', tf, { fine: series(candles) });
      assert.equal(bars.length, (96 * 3) / size);
      for (let i = 0; i < bars.length; i++) {
        const part = candles.slice(i * size, (i + 1) * size);
        assert.equal(bars.t[i], part[0]![0]);
        assert.equal(bars.end[i], part.at(-1)![0] + QUARTER);
        assert.equal(bars.o[i], part[0]![1]);
        assert.equal(bars.h[i], Math.max(...part.map((x) => x[2])));
        assert.equal(bars.l[i], Math.min(...part.map((x) => x[3])));
        assert.equal(bars.c[i], part.at(-1)![4]);
      }
    }
  });

  it('drops a first bar without its beginning and a last bar that has not closed', () => {
    const bars = buildBars('crypto', 'open', '1h', { fine: series(walk(2, 12).slice(1, 10)) });
    assert.deepEqual([...bars.t], [T0 + HOUR]);
  });

  it('uses 1h candles only before the first full hour of 15m candles', () => {
    const fine = walk(3, 8, T0 + 2 * HOUR + QUARTER);
    const coarse: Candle[] = Array.from({ length: 5 }, (_, i) => [T0 + i * HOUR, 1, 1, 1, 1]);
    const bars = buildBars('crypto', 'open', '1h', { fine: series(fine), coarse: series(coarse) });
    assert.deepEqual([...bars.t], [0, 1, 2, 3].map((i) => T0 + i * HOUR));
    assert.deepEqual([...bars.c.slice(0, 3)], [1, 1, 1]);
    assert.equal(bars.c[3], fine[6]![4]);
  });

  it('gives a stock five daily bars a week that end at 20:00 in New York', () => {
    const from = Date.UTC(2026, 0, 4), candles = walk(4, 96 * 14, from);
    const bars = buildBars('stock', 'open', '1d', { fine: series(candles) });
    assert.equal(bars.length, 10);
    for (const end of bars.end) assert.equal(wallClock(end, 'new_york').hour, 20);
    assert.deepEqual([...bars.end].map((e) => wallClock(e, 'new_york').weekday), [1, 2, 3, 4, 5, 1, 2, 3, 4, 5]);
    // The weekend is in no bar: Friday's bar ends before it and Monday's starts on Sunday evening.
    assert.equal(bars.t[5], ny('2026-01-11T20:00:00'));
    assert.equal(buildBars('stock', 'always', '1d', { fine: series(candles) }).length, 14);
  });

  it('ends a gold day at 17:00 in New York, before the daily break', () => {
    const ends = barCloses('gold', 'open', '1d', Date.UTC(2026, 0, 5), Date.UTC(2026, 0, 10));
    assert.ok(ends.every((e) => wallClock(e, 'new_york').hour === 17));
    const four = barCloses('gold', 'open', '4h', ny('2026-01-05T18:00:00'), ny('2026-01-06T18:00:00'));
    assert.deepEqual(four.map((e) => wallClock(e, 'new_york').hour), [22, 2, 6, 10, 14, 17]);
  });

  it('closes a bar early on a short day, but never before the data in it', () => {
    const from = ny('2026-11-27T12:00:00');
    const fine = buildBars('gold', 'open', '1h', { fine: series(walk(5, 16, from)) });
    assert.equal(fine.end.at(-1), ny('2026-11-27T14:45:00'));
    const coarse: Candle[] = [[from, 1, 1, 1, 1], [from + HOUR, 1, 1, 1, 1], [from + 2 * HOUR, 1, 1, 1, 1]];
    assert.equal(buildBars('gold', 'open', '1h', { coarse: series(coarse) }).end.at(-1), from + 3 * HOUR);
  });

  it('keeps the same bars when later candles are added', () => {
    const candles = walk(6, 96 * 20, Date.UTC(2026, 1, 20));
    for (const kind of ['crypto', 'stock', 'gold'] as const) for (const tf of ['15m', '1h', '4h', '1d'] as const) {
      const all = buildBars(kind, 'open', tf, { fine: series(candles) });
      for (const cut of [500, 777, 1203]) {
        const part = buildBars(kind, 'open', tf, { fine: series(candles.slice(0, cut)) });
        const known = candles[cut]![0];
        assert.equal(part.length, all.end.filter((e) => e <= known).length, `${kind} ${tf} ${cut}`);
        assert.deepEqual(part.c, all.c.slice(0, part.length));
        assert.deepEqual(part.end, all.end.slice(0, part.length));
      }
    }
    assert.ok(DAY);
  });
});
