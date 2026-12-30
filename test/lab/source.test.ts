// The door to the market APIs: how many requests go out, which go first, and what happens when Phoenix says no.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HOUR, MARKET_SYMBOLS, QUARTER } from '../../packages/strategy-engine/index.ts';
import { createFeed, marksIn } from '../../src/lab/feed.ts';
import { BURST, createSource, PER_MINUTE, PHOENIX, type Want } from '../../src/lab/source.ts';

const HOURLY = Date.UTC(2026, 5, 1, 9), tick = () => new Promise<void>((r) => setImmediate(r));
function clock(start: number, answer: (url: string) => Response | Promise<Response> = () => Response.json({})) {
  const later: { at: number; work: () => void }[] = [], sent: { at: number; url: string }[] = [];
  const t = {
    now: start, sent,
    async to(end: number) {
      while (t.now < end) {
        t.now = Math.min(end, t.now + 50);
        for (const x of later.filter((l) => l.at <= t.now)) { later.splice(later.indexOf(x), 1); x.work(); }
        await tick(); await tick();
      }
    },
  };
  const source = createSource({ now: () => t.now, later: (ms, work) => { later.push({ at: t.now + ms, work }); }, fetch: (async (url: string) => { sent.push({ at: t.now, url: String(url) }); return answer(String(url)); }) as typeof fetch });
  return { t, source };
}
/** The most requests in any minute that begins in [from, to). */
const busiest = (sent: readonly { at: number }[], from: number, to: number) => Math.max(0, ...sent.filter((x) => x.at >= from && x.at < to).map((x) => sent.filter((y) => y.at >= x.at && y.at < x.at + 60_000).length));

describe('requests to Phoenix', () => {
  it('keeps to the budget when everything comes at once on the hour, and answers the urgent first', async () => {
    const { t, source } = clock(HOURLY + 4_000), done: { want: Want; at: number; ok: boolean }[] = [];
    const ask = (want: Want, n: number) => { for (let i = 0; i < n; i++) void source.read(`${PHOENIX}/${want}/${i}`, { want }).then(() => done.push({ want, at: t.now, ok: true }), () => done.push({ want, at: t.now, ok: false })); };
    // Candles and funding of 18 markets, some cost readings, then exits and entries in as many.
    ask('candles', 36); ask('rest', 18); await t.to(HOURLY + 5_000); ask('exit', 18); ask('entry', 18);
    await t.to(HOURLY + 5 * 60_000);
    assert.ok(busiest(t.sent, HOURLY, HOURLY + 60_000) <= BURST); assert.ok(busiest(t.sent, HOURLY + 60_000, HOURLY + 5 * 60_000) <= PER_MINUTE);
    assert.ok(done.filter((x) => x.want === 'candles').every((x) => x.ok), 'candles wait and arrive');
    assert.ok(done.filter((x) => x.want === 'rest').every((x) => x.ok));
    assert.ok(done.filter((x) => x.want === 'exit' || x.want === 'entry').every((x) => x.at <= HOURLY + 12_000), 'an order is never kept waiting: it fills at the recorded cost instead');
    assert.equal(done.length, 36 + 18 + 36);
  });
  it('sends the book of an exit before candles that asked first', async () => {
    const { t, source } = clock(HOURLY + 5 * 60_000);
    for (let i = 0; i < PER_MINUTE; i++) void source.read(`${PHOENIX}/x${i}`, { want: 'entry' });
    await t.to(t.now + 58_000);
    for (let i = 0; i < 10; i++) void source.read(`${PHOENIX}/candle${i}`, { want: 'candles' });
    await t.to(t.now + 1_000); void source.read(`${PHOENIX}/exit`, { want: 'exit' });
    await t.to(t.now + 3_000);
    assert.equal(t.sent[PER_MINUTE]!.url, `${PHOENIX}/exit`);
  });
  it('keeps room for an order while the readings of every market are under way', async () => {
    const { t, source } = clock(HOURLY + 2 * 60_000), waited: number[] = [], failed: string[] = [];
    for (let i = 0; i < 3 * MARKET_SYMBOLS.length; i++) void source.read(`${PHOENIX}/rest${i}`).catch(() => failed.push('rest'));
    // An exit every 20 seconds, for as long as the readings take.
    for (let i = 0; i < 24; i++) { await t.to(t.now + 20_000); const from = t.now; void source.read(`${PHOENIX}/exit${i}`, { want: 'exit' }).then(() => waited.push(t.now - from), () => failed.push('exit')); }
    await t.to(HOURLY + 14 * 60_000);
    assert.deepEqual([failed, waited.length], [[], 24]); assert.ok(Math.max(...waited) <= 500, String(Math.max(...waited)));
    assert.equal(t.sent.filter((x) => x.url.includes('rest')).length, 3 * MARKET_SYMBOLS.length, 'and all of them are read before the next quarter hour');
  });
  it('waits as long as Phoenix says after 429, and repeats what can wait', async () => {
    let refuse = 1;
    const { t, source } = clock(HOURLY, () => (refuse-- > 0 ? new Response('{}', { status: 429, headers: { 'retry-after': '7' } }) : Response.json({ ok: 1 })));
    let got: unknown = null; void source.read(`${PHOENIX}/a`, { want: 'candles' }).then((x) => { got = x; });
    await t.to(HOURLY + 6_500); void source.read(`${PHOENIX}/b`); await t.to(HOURLY + 6_800);
    assert.equal(t.sent.length, 1, 'nothing goes out in the pause'); await t.to(HOURLY + 20_000);
    assert.deepEqual([got, t.sent.length], [{ ok: 1 }, 3]);
  });
  it('gives up at once on a wrong request and on an order, and after a few tries on the rest', async () => {
    const { t, source } = clock(HOURLY, (url) => new Response('', { status: url.endsWith('bad') ? 404 : 500 })), failed: string[] = [];
    for (const [url, want] of [['bad', 'candles'], ['book', 'exit'], ['late', 'candles']] as const) void source.read(`${PHOENIX}/${url}`, { want }).catch((e: Error) => failed.push(`${url} ${e.message}`));
    await t.to(HOURLY + 500); assert.deepEqual(failed.map((x) => x.split(' ')[0]), ['bad', 'book']);
    await t.to(HOURLY + 120_000); assert.equal(failed.length, 3); assert.equal(t.sent.filter((x) => x.url.endsWith('late')).length, 4);
  });
});

describe('live prices', () => {
  class Socket { static all: Socket[] = []; onopen?: () => void; onmessage?: (e: { data: string }) => void; onclose?: () => void; sent: string[] = []; closed = false; constructor() { Socket.all.push(this); } send(x: string) { this.sent.push(x); } close() { this.closed = true; this.onclose?.(); } }
  const stats = (price: number) => JSON.stringify({ channel: 'marketStatsV2', stats: [{ symbol: 'SOL', markPrice: price }, { symbol: 'SHIB', markPrice: 1 }, { symbol: 'BTC', markPrice: 0 }, null] });
  it('takes marks of its markets and nothing else', () => {
    assert.deepEqual(marksIn(JSON.parse(stats(62))), [{ symbol: 'SOL', price: 62, rate: null }]);
    assert.deepEqual(marksIn({ markets: [{ symbol: 'BTC', mark_price: 5, current_funding_rate: 0.00125 }] }), [{ symbol: 'BTC', price: 5, rate: 0.0000125 }]);
    for (const x of [null, 1, { channel: 'other', stats: [{ symbol: 'SOL', markPrice: 1 }] }, { stats: 'x' }]) assert.deepEqual(marksIn(x), []);
  });
  it('gives a closed candle and a settled rate only when it saw the end of them', () => {
    Socket.all = []; const close = HOURLY + HOUR, open = close - QUARTER; let now = close - 60_000;
    const feed = createFeed({ now: () => now, socket: () => new Socket() as unknown as WebSocket, wanted: () => false, read: async () => ({}) }), [s] = Socket.all;
    const candle = (t: number, c: number, more: Record<string, unknown> = {}) => s!.onmessage!({ data: JSON.stringify({ channel: 'candle', symbol: 'SOL', timeframe: '15m', candle: { time: t / 1_000, open: 9, markOpen: 10, markHigh: 12, markLow: 9, markClose: c }, ...more }) });
    const paid = (rate: number) => s!.onmessage!({ data: JSON.stringify({ channel: 'marketStatsV2', stats: [{ symbol: 'SOL', markPrice: 10, currentFundingRate: rate }] }) });
    candle(open, 11); paid(0.002); candle(open, 99, { timeframe: '1h' }); candle(open + 1_000, 99); candle(open, Number.NaN);
    now = close - 1_000; paid(0.003); now = close + 1_900; assert.equal(feed.bar('SOL', open), null, 'the last word came before its close');
    candle(open, 10.5); candle(close, 10.6); assert.equal(feed.bar('SOL', open), null, 'one moment more'); now += 600; paid(-0.5);
    assert.deepEqual([feed.bar('SOL', open), feed.rate('SOL', close), feed.bar('SOL', close), feed.rate('SOL', close + HOUR), feed.bar('BTC', open)], [[open, 10, 12, 9, 10.5], 0.00003, null, null, null]);
    // A break over the next close: neither the candle nor the rate is known.
    now = close + HOUR + 60_000; candle(close + HOUR, 11); paid(0.1); now += 5_000;
    assert.deepEqual([feed.bar('SOL', close + HOUR - QUARTER), feed.rate('SOL', close + HOUR)], [null, null]); feed.close();
  });
  it('asks once for all markets, polls while the feed is silent, and comes back', async () => {
    Socket.all = []; let now = HOURLY, polls = 0, wanted = false; const events: string[] = [];
    const feed = createFeed({ now: () => now, socket: () => new Socket() as unknown as WebSocket, wanted: () => wanted, log: (e) => events.push(e), read: async () => { polls++; return { markets: [{ symbol: 'SOL', mark_price: 70 }] }; } });
    const [one] = Socket.all; one!.onopen!(); assert.deepEqual(JSON.parse(one!.sent[0]!).subscription.symbols, [...MARKET_SYMBOLS]);
    one!.onmessage!({ data: stats(62) }); one!.onmessage!({ data: 'no json' }); assert.deepEqual(feed.mark('SOL'), { price: 62, at: HOURLY });
    const pass = async (seconds: number) => { for (let i = 0; i < seconds; i++) { now += 1_000; feed.check(); await tick(); } };
    await pass(9); assert.equal(one!.closed, false); await pass(11);
    assert.deepEqual([one!.closed, polls, events], [true, 0, ['feed_silent']], 'nobody needs prices, so nobody asks for them');
    assert.equal(Socket.all.length, 2); assert.equal(Socket.all[1]!.closed, false, 'a new connection gets its time');
    wanted = true; await pass(20); assert.ok(polls >= 4 && polls <= 5, String(polls)); assert.equal(feed.mark('SOL')!.price, 70);
    assert.ok(Socket.all.length > 2 && Socket.all.length < 6, 'it tries again, less and less often');
    while (Socket.all.at(-1)!.closed) await pass(1);
    const last = Socket.all.at(-1)!; last.onopen!(); last.onmessage!({ data: stats(63) }); const before = polls; await pass(5);
    assert.deepEqual([feed.mark('SOL')!.price, polls, events.at(-1)], [63, before, 'feed_back']);
    feed.close(); assert.equal(last.closed, true);
  });
});
