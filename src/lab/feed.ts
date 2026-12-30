// Live prices of every market of the lab over one WebSocket connection to Phoenix, whatever the number of runs: marks, the
// 15m candles as they close, and the funding rate as it settles. While it is silent the marks come from one REST call every
// five seconds (section 8.2). Measured on 2026-12-25: 72 of 72 closed candles were the final ones of the REST API, about
// two seconds after the close, and the running funding rate just before the hour was the settled one.
import { HOUR, isMarket, MARKET_SYMBOLS, QUARTER, type Candle, type MarketSymbol } from '../../packages/strategy-engine/index.ts';
import { PHOENIX, type Read } from './source.ts';

export interface Mark { readonly price: number; readonly at: number }
export interface Feed {
  mark(symbol: MarketSymbol): Mark | null;
  /** The closed 15m candle that began at `t`, when its end was seen; else null. */
  bar(symbol: MarketSymbol, t: number): Candle | null;
  /** The funding rate that settled at `hour`, as a fraction, when the moments before it were seen; else null. */
  rate(symbol: MarketSymbol, hour: number): number | null;
  /** Every second or so: notices silence. */
  check(): void;
  close(): void;
}
export const SILENCE_MS = 10_000, POLL_MS = 5_000;
/** After the first sign of the next candle the last one may still be corrected for a moment. */
const SETTLES_MS = 500, RATE_SEEN_MS = 5_000;
const URL_WS = 'wss://perp-api.phoenix.trade/v1/ws';
const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;

/** Marks and running funding rates out of a message of `marketStatsV2`, or out of the answer of /v1/markets/stats/latest. */
export function marksIn(x: unknown): { symbol: MarketSymbol; price: number; rate: number | null }[] {
  if (!isRecord(x)) return [];
  const list = Array.isArray(x.stats) && x.channel === 'marketStatsV2' ? x.stats as unknown[] : Array.isArray(x.markets) ? x.markets as unknown[] : [];
  return list.flatMap((y) => {
    if (!isRecord(y) || !isMarket(y.symbol)) return [];
    const price = Number(y.markPrice ?? y.mark_price);
    // Phoenix writes it in percent of the position, as in its funding history.
    const rate = Number(y.currentFundingRate ?? y.current_funding_rate ?? Number.NaN) / 100;
    return price > 0 && Number.isFinite(price) ? [{ symbol: y.symbol, price, rate: Number.isFinite(rate) ? rate : null }] : [];
  });
}
/** A 15m candle of mark prices out of a message, still open or just closed. */
export function candleIn(x: unknown): { symbol: MarketSymbol; candle: Candle } | null {
  if (!isRecord(x) || x.channel !== 'candle' || x.timeframe !== '15m' || !isMarket(x.symbol) || !isRecord(x.candle)) return null;
  const c = x.candle, at = Number(c.time), numbers = [c.markOpen, c.markHigh, c.markLow, c.markClose].map(Number) as [number, number, number, number], t = at > 1e12 ? at : at * 1_000;
  return t % QUARTER === 0 && numbers.every((n) => n > 0 && Number.isFinite(n)) ? { symbol: x.symbol, candle: [t, ...numbers] } : null;
}

export interface FeedOptions {
  readonly read: Read;
  /** Whether anybody needs prices; without that a silent feed is not polled around. */
  readonly wanted: () => boolean;
  readonly now?: () => number;
  readonly socket?: () => WebSocket;
  readonly log?: (event: string, detail?: string) => void;
}
export function createFeed({ read, wanted, now = Date.now, socket = () => new WebSocket(URL_WS), log = () => undefined }: FeedOptions): Feed {
  const marks = new Map<MarketSymbol, Mark>(), running = new Map<MarketSymbol, { readonly rate: number; readonly at: number }>(), settled = new Map<string, number>();
  const bars = new Map<string, { candle: Candle; readonly first: number; last: number }>();
  /** Two hours of them are plenty: what is older has been recorded or is read again. */
  const forget = () => { for (const kept of [settled, bars]) for (const key of [...kept.keys()].slice(0, Math.max(0, kept.size - MARKET_SYMBOLS.length * 9))) kept.delete(key); };
  let ws: WebSocket | null = null, heard = now(), connectedAt = 0, retryAt = 0, tries = 0, polledAt = 0, polling = false, closed = false, silent = false;
  const take = (x: unknown): boolean => {
    const list = marksIn(x), at = now();
    for (const m of list) {
      marks.set(m.symbol, { price: m.price, at });
      if (m.rate === null) continue;
      const before = running.get(m.symbol), hour = Math.floor(at / HOUR) * HOUR;
      if (before && before.at < hour && hour - before.at <= RATE_SEEN_MS) { settled.set(`${m.symbol} ${hour}`, before.rate); forget(); }
      running.set(m.symbol, { rate: m.rate, at });
    }
    return list.length > 0;
  };
  const takeCandle = (x: unknown) => {
    const got = candleIn(x);
    if (!got) return;
    const key = `${got.symbol} ${got.candle[0]}`, known = bars.get(key), at = now();
    if (known) { known.candle = got.candle; known.last = at; } else { bars.set(key, { candle: got.candle, first: at, last: at }); forget(); }
  };
  const connect = () => {
    let mine: WebSocket;
    try { mine = socket(); } catch { ws = null; retryAt = now() + 30_000; return; }
    ws = mine; connectedAt = now();
    const gone = () => { if (ws === mine) { ws = null; retryAt = now() + Math.min(30_000, 1_000 * 2 ** tries++); } };
    mine.onopen = () => {
      const ask = (subscription: Record<string, unknown>) => mine.send(JSON.stringify({ type: 'subscribe', subscription }));
      ask({ channel: 'marketStatsV2', symbols: MARKET_SYMBOLS });
      for (const symbol of MARKET_SYMBOLS) ask({ channel: 'candles', symbol, timeframe: '15m' });
    };
    mine.onmessage = (e: MessageEvent) => {
      if (ws !== mine || typeof e.data !== 'string') return;
      let x: unknown;
      try { x = JSON.parse(e.data); } catch { return; }
      if (!take(x)) { takeCandle(x); return; }
      heard = now(); tries = 0;
      if (silent) { silent = false; log('feed_back'); }
    };
    mine.onclose = gone; mine.onerror = gone;
  };
  const poll = async () => {
    polling = true; polledAt = now();
    try { take(await read(`${PHOENIX}/v1/markets/stats/latest`, { want: 'marks' })); } catch { /* The next look tries again. */ } finally { polling = false; }
  };
  connect();
  return {
    mark: (symbol) => marks.get(symbol) ?? null,
    bar(symbol, t) {
      const it = bars.get(`${symbol} ${t}`), next = bars.get(`${symbol} ${t + QUARTER}`);
      // Its last word came after its close, and the next one has begun. A break over the close leaves one of the two out.
      return it && next && it.last >= t + QUARTER && now() - next.first >= SETTLES_MS ? it.candle : null;
    },
    rate: (symbol, hour) => settled.get(`${symbol} ${hour}`) ?? null,
    check() {
      if (closed) return;
      const t = now();
      if (ws && t - Math.max(heard, connectedAt) > SILENCE_MS) {
        // Open but silent is as good as closed. A new connection gets its time.
        const old = ws;
        ws = null; retryAt = t + Math.min(30_000, 1_000 * 2 ** tries++);
        try { old.close(); } catch { /* It is gone anyway. */ }
      }
      if (t - heard > SILENCE_MS) {
        if (!silent) { silent = true; log('feed_silent'); }
        if (wanted() && !polling && t - polledAt >= POLL_MS) void poll();
      }
      if (!ws && t >= retryAt) connect();
    },
    close() { closed = true; const old = ws; ws = null; try { old?.close(); } catch { /* It is gone anyway. */ } },
  };
}
