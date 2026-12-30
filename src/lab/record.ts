// Recorded market data for the strategy engine, from public read-only endpoints: Phoenix candles (mark prices), funding
// and one order book reading per market, Hyperliquid volume. No key, no wallet, nothing is sent but the request itself.
// One JSON file a market in the data folder: .strategy-data/ here, ignored by git; a server names its own.
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import {
  DAY, HOUR, MARKETS, QUARTER, series, TIMEFRAMES, type Candle, type Costs, type Histories, type History, type MarketSymbol, type Timeframe,
} from '../../packages/strategy-engine/index.ts';
import { HYPERLIQUID, PHOENIX, SourceError, type Read, type Want } from './source.ts';

export const DATA_DIR = new URL('../../.strategy-data/', import.meta.url);
const PAGE = 4_900;
/** The card's year plus the warm-up of its longest blocks. */
export const MONTHS_KEPT = 15;
const COST_READINGS = 24;
const MINUTE = 60_000;

export interface Stretch { readonly name: string; readonly from: number; until: number }
export interface Recorded {
  readonly savedAt: number;
  readonly fine: readonly Candle[];
  readonly coarse: readonly Candle[];
  /** Stretches in which the prices come from the venue named: before Phoenix listed the market, and short outages. */
  readonly outside: readonly Stretch[];
  readonly funding: readonly (readonly [t: number, rate: number])[];
  readonly outsideFunding: readonly (readonly [t: number, rate: number])[];
  readonly volume: Partial<Record<Timeframe, readonly (readonly [t: number, usd: number])[]>>;
  /** Open interest on Hyperliquid in USD, one reading an hour since the recorder runs. */
  readonly openInterest?: readonly (readonly [t: number, usd: number])[];
  /** What an order costs: the middle value of the readings. */
  readonly cost: CostPoints;
  /** One order book reading an hour, the latest day of them. */
  readonly costReadings?: readonly { readonly t: number; readonly cost: CostPoints }[];
}
type CostPoints = readonly (readonly [usd: number, bps: number])[];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;
const list = (x: unknown): readonly unknown[] => (Array.isArray(x) ? x : []);
const positive = (x: unknown): number => { const n = Number(x); if (!(n > 0 && Number.isFinite(n))) throw new Error('bad number in market data'); return n; };

/** One request at a time, spaced out, for a script that has nothing else to do. A running lab uses source.ts. */
const paced: Read = async (url, { body } = {}) => {
  for (let attempt = 1; ; attempt++) {
    const init = body === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) };
    const response = await fetch(url, { ...init, signal: AbortSignal.timeout(20_000) });
    if (response.ok) { const data: unknown = await response.json(); await wait(650); return data; }
    if (attempt === 5 || (response.status !== 429 && response.status < 500)) throw new Error(`HTTP ${response.status} from ${new URL(url).host}`);
    await wait(8_000 * attempt);
  }
};

/** Phoenix's answers into mark price candles in order, with the stretches it took from another venue. */
export function toCandles(pages: readonly unknown[], size: number, from: number, to: number): { bars: Candle[]; outside: Stretch[] } {
  const bars = new Map<number, Candle>(), sources = new Map<number, string>();
  for (const data of pages) {
    for (const x of list(isRecord(data) ? data.bars : null)) {
      if (!isRecord(x) || x.isFinal !== true) continue;
      const t = positive(x.time);
      if (t % size !== 0 || t < from || t >= to) continue;
      bars.set(t, [t, positive(x.markOpen), positive(x.markHigh), positive(x.markLow), positive(x.markClose)]);
      if (typeof x.externalSource === 'string' && x.externalSource) sources.set(t, x.externalSource);
      else sources.delete(t);
    }
  }
  const outside: Stretch[] = [];
  for (const [t, name] of [...sources].sort((a, b) => a[0] - b[0])) {
    const last = outside.at(-1);
    if (last && last.name === name && last.until === t) last.until = t + size;
    else outside.push({ name, from: t, until: t + size });
  }
  return { bars: [...bars.values()].sort((a, b) => a[0] - b[0]), outside };
}
async function candles(read: Read, symbol: MarketSymbol, timeframe: '1m' | '15m' | '1h', from: number, to: number, want: Want = 'rest'): Promise<{ bars: Candle[]; outside: Stretch[] }> {
  const size = timeframe === '1m' ? MINUTE : TIMEFRAMES[timeframe], pages: unknown[] = [];
  for (let at = from; at < to; at += PAGE * size) {
    pages.push(await read(`${PHOENIX}/v1/candles_v2/${symbol}?timeframe=${timeframe}&from=${at}&to=${Math.min(to, at + PAGE * size) - 1}&limit=5000`, { want }));
  }
  return toCandles(pages, size, from, to);
}

/** The minutes of a market from `from` to `to`, for the time in which nobody watched it. */
export const minutes = async (read: Read, symbol: MarketSymbol, from: number, to: number): Promise<readonly Candle[]> => (await candles(read, symbol, '1m', from, to, 'candles').catch((err: unknown) => { if (isUnknown(err)) return { bars: [] }; throw err; })).bars;

async function funding(read: Read, symbol: MarketSymbol, from: number, to: number, want: Want = 'rest'): Promise<[number, number][]> {
  const out = new Map<number, number>();
  for (let at = from; at < to; at += 900 * HOUR) {
    const data = await read(`${PHOENIX}/v1/funding/${symbol}/rates?startTime=${at}&endTime=${Math.min(to, at + 900 * HOUR)}&limit=1000`, { want });
    for (const x of list(isRecord(data) ? data.rates : null)) {
      if (!isRecord(x)) continue;
      const rate = Number(x.fundingRatePercentage) / 100;
      // Stamped at the hour or a second after it.
      if (Number.isFinite(rate)) out.set(Math.round((positive(x.timestamp) * 1000) / HOUR) * HOUR, rate);
    }
  }
  return [...out].sort((a, b) => a[0] - b[0]);
}
async function hyperliquidFunding(read: Read, coin: MarketSymbol, from: number, to: number): Promise<[number, number][]> {
  const out = new Map<number, number>();
  for (let at = from; at < to; at += 490 * HOUR) {
    for (const x of list(await read(HYPERLIQUID, { body: { type: 'fundingHistory', coin, startTime: at, endTime: Math.min(to, at + 490 * HOUR) - 1 } }))) {
      if (isRecord(x) && Number.isFinite(Number(x.fundingRate))) out.set(Math.round(positive(x.time) / HOUR) * HOUR, Number(x.fundingRate));
    }
  }
  return [...out].sort((a, b) => a[0] - b[0]);
}
async function volume(read: Read, coin: MarketSymbol, now: number, have: Recorded['volume'] = {}): Promise<Recorded['volume']> {
  const out: Partial<Record<Timeframe, (readonly [number, number])[]>> = {};
  for (const timeframe of Object.keys(TIMEFRAMES) as Timeframe[]) {
    const old = have[timeframe] ?? [], since = old.length ? old.at(-1)![0] + TIMEFRAMES[timeframe] : 0;
    // Nothing has closed since the last reading.
    if (since + TIMEFRAMES[timeframe] > now) { out[timeframe] = [...old]; continue; }
    const rows = list(await read(HYPERLIQUID, { body: { type: 'candleSnapshot', req: { coin, interval: timeframe, startTime: since, endTime: now } }, want: 'candles' }));
    out[timeframe] = [...old, ...rows.flatMap((x): [number, number][] => {
      if (!isRecord(x) || Number(x.t) < since || Number(x.t) + TIMEFRAMES[timeframe] > now) return [];
      return [[Number(x.t), Number(x.v) * ((Number(x.h) + Number(x.l) + Number(x.c)) / 3)]];
    })];
  }
  return out;
}
/** Open interest of every coin now, in USD. */
export async function openInterest(read: Read): Promise<ReadonlyMap<string, number>> {
  const data = list(await read(HYPERLIQUID, { body: { type: 'metaAndAssetCtxs' } })), names = isRecord(data[0]) ? list(data[0].universe) : [], out = new Map<string, number>();
  list(data[1]).forEach((x, i) => {
    const name = names[i], usd = isRecord(x) ? Number(x.openInterest) * Number(x.markPx) : Number.NaN;
    if (isRecord(name) && typeof name.name === 'string' && usd > 0) out.set(name.name, usd);
  });
  return out;
}
export interface Book { readonly bids: readonly (readonly [price: number, size: number])[]; readonly asks: readonly (readonly [price: number, size: number])[] }
/** Both sides of an order book, the best price first. */
export function toBook(symbol: string, data: unknown): Book {
  if (!isRecord(data)) throw new Error(`no order book for ${symbol}`);
  const levels = (side: unknown, up: boolean) => list(side).map((x) => list(x).map(Number)).filter((x) => x[0]! > 0 && x[1]! > 0).sort((a, b) => (up ? a[0]! - b[0]! : b[0]! - a[0]!));
  const bids = levels(data.bids, false) as [number, number][], asks = levels(data.asks, true) as [number, number][];
  if (!bids.length || !asks.length) throw new Error(`empty order book for ${symbol}`);
  return { bids, asks };
}
export const readBook = async (read: Read, symbol: MarketSymbol, want: Want): Promise<Book> => toBook(symbol, await read(`${PHOENIX}/v1/view/orderbook/${symbol}`, { want }));
/** What a market order of 1,000 and 5,000 USD costs against the middle of the book; the dearer side counts. */
export function bookCost(symbol: string, data: unknown): [number, number][] {
  const { bids, asks } = toBook(symbol, data);
  const mid = (bids[0]![0]! + asks[0]![0]!) / 2;
  return [1_000, 5_000].map((usd) => {
    const bps = [bids, asks].map((side) => {
      let left = usd, size = 0;
      for (const [price, amount] of side) { const take = Math.min(left, price * amount); size += take / price; left -= take; if (left <= 1e-9) break; }
      if (left > 1e-9) throw new Error(`order book of ${symbol} is too thin for ${usd} USD`);
      return Math.abs(usd / size / mid - 1) * 10_000;
    });
    return [usd, Math.round(Math.max(...bps) * 100) / 100];
  });
}

const file = (symbol: MarketSymbol, dir: URL) => new URL(`${symbol}.json`, dir);
/** A reader never sees half a file: the new one takes the old one's place in one step. */
async function save(symbol: MarketSymbol, data: Recorded, dir: URL): Promise<void> {
  await mkdir(dir, { recursive: true });
  const target = file(symbol, dir), draft = new URL(`${symbol}.json.new`, dir);
  await writeFile(draft, JSON.stringify(data));
  // Windows refuses while a thread is reading the old file, which takes a moment.
  for (let tries = 0; ; tries++) try { await rename(draft, target); return; } catch (err) {
    if (tries >= 40 || !['EPERM', 'EACCES', 'EBUSY'].includes((err as NodeJS.ErrnoException).code ?? '')) throw err;
    await wait(50);
  }
}
export async function stored(symbol: MarketSymbol, dir: URL = DATA_DIR): Promise<Recorded | null> {
  const text = await readFile(file(symbol, dir), 'utf8').catch((err: NodeJS.ErrnoException) => { if (err.code === 'ENOENT') return null; throw err; });
  return text === null ? null : JSON.parse(text) as Recorded;
}

/** Downloads one market from scratch and replaces its file. */
export async function record(symbol: MarketSymbol, months = MONTHS_KEPT, dir: URL = DATA_DIR, read: Read = paced): Promise<string> {
  const now = Date.now(), to = Math.floor(now / QUARTER) * QUARTER, from = Math.floor((to - months * 30.5 * DAY) / DAY) * DAY;
  // First, because a book that is too thin right now ends this, and the rest takes a minute.
  const cost = bookCost(symbol, await read(`${PHOENIX}/v1/view/orderbook/${symbol}`));
  const fine = await candles(read, symbol, '15m', from, to);
  const first = fine.bars[0]?.[0] ?? to;
  const early = first > from ? await candles(read, symbol, '1h', from, Math.ceil(first / HOUR) * HOUR) : { bars: [], outside: [] };
  const outside = [...early.outside, ...fine.outside];
  const own = await funding(read, symbol, from, now);
  const crypto = MARKETS[symbol].kind === 'crypto';
  const data: Recorded = {
    savedAt: now, fine: fine.bars, coarse: early.bars, outside, funding: own,
    outsideFunding: crypto && (own[0]?.[0] ?? now) > from + DAY ? await hyperliquidFunding(read, symbol, from, own[0]?.[0] ?? now) : [],
    volume: crypto ? await volume(read, symbol, now) : {}, cost, costReadings: [{ t: now, cost }],
  };
  await save(symbol, data, dir);
  const day = (ms: number | undefined) => (ms ? new Date(ms).toISOString().slice(0, 10) : 'none');
  const gaps = fine.bars.reduce((n, x, i) => n + (i && x[0] !== fine.bars[i - 1]![0] + QUARTER ? 1 : 0), 0);
  return `${symbol}: ${fine.bars.length} candles of 15m from ${day(fine.bars[0]?.[0])}, ${gaps} gaps, ${early.bars.length} of 1h before; ${outside.length ? `from outside: ${outside.map((x) => `${x.name} ${day(x.from)} to ${day(x.until)}`).join(', ')}` : 'all from Phoenix'}; funding ${own.length} h from ${day(own[0]?.[0])}; cost ${data.cost.map((x) => `${x[1]} bps at $${x[0]}`).join(', ')}`;
}

/** The middle value of the readings, for each order size. */
export function usualCost(readings: readonly { readonly cost: CostPoints }[]): CostPoints {
  const sizes = readings.at(-1)?.cost.map((x) => x[0]) ?? [];
  return sizes.map((usd, i) => {
    const all = readings.flatMap((r) => (r.cost[i]?.[0] === usd ? [r.cost[i]![1]] : [])).sort((a, b) => a - b);
    return [usd, all[(all.length - 1) >> 1]!] as const;
  });
}
/** What was recorded, with newer rows added and rows that no backtest reads any more dropped. */
export function extend(old: Recorded, more: { now: number; fine: { bars: readonly Candle[]; outside: readonly Stretch[] }; funding: Recorded['funding']; volume: Recorded['volume']; cost: CostPoints | null; openInterest?: number | undefined }): Recorded {
  const keep = Math.floor((more.now - MONTHS_KEPT * 30.5 * DAY) / DAY) * DAY;
  const lastBar = old.fine.at(-1)?.[0] ?? Number.NEGATIVE_INFINITY, lastPaid = old.funding.at(-1)?.[0] ?? Number.NEGATIVE_INFINITY;
  const before = old.costReadings ?? [{ t: old.savedAt, cost: old.cost }];
  const costReadings = more.cost ? [...before, { t: more.now, cost: more.cost }].slice(-COST_READINGS) : before;
  return {
    savedAt: more.now, costReadings, cost: usualCost(costReadings), volume: more.volume,
    fine: [...old.fine, ...more.fine.bars.filter((x) => x[0] > lastBar)].filter((x) => x[0] >= keep),
    coarse: old.coarse.filter((x) => x[0] >= keep),
    outside: joined([...old.outside, ...more.fine.outside]).filter((x) => x.until > keep),
    funding: [...old.funding, ...more.funding.filter((x) => x[0] > lastPaid)].filter((x) => x[0] >= keep),
    ...(old.openInterest || more.openInterest ? { openInterest: [...(old.openInterest ?? []), ...(more.openInterest ? [[more.now, more.openInterest] as const] : [])].filter((x) => x[0] >= keep) } : {}),
    outsideFunding: old.outsideFunding.filter((x) => x[0] >= keep),
  };
}
/** What the live feed saw; null where it did not see it to its end. */
export interface Seen { bar(symbol: MarketSymbol, t: number): Candle | null; rate(symbol: MarketSymbol, hour: number): number | null }
export interface UpdateOptions {
  readonly read?: Read;
  readonly seen?: Seen;
  /** Take only what the feed has: it may only need another moment. */
  readonly wait?: boolean;
  /** Phoenix was asked for the candles since the last one and has none. */
  readonly empty?: () => void;
}

const queues = new Map<string, Promise<unknown>>();
/** Changes of one file go one after the other. Each reads it, adds to it and writes it back, with nothing slow in between. */
function change(symbol: MarketSymbol, dir: URL, work: (old: Recorded) => Recorded | null): Promise<boolean> {
  const key = file(symbol, dir).href, mine = (queues.get(key) ?? Promise.resolve()).then(async () => {
    const old = await stored(symbol, dir), next = old && work(old);
    if (!next) return false;
    await save(symbol, next, dir);
    return true;
  });
  queues.set(key, mine.catch(() => undefined));
  return mine;
}
/** "There is no such market", not "try again later" and not "you may not". */
const isUnknown = (err: unknown): boolean => err instanceof SourceError && [400, 404, 410, 422].includes(err.status);
const NOTHING = { fine: { bars: [], outside: [] }, funding: [], cost: null } as const;

/**
 * Adds the candles and the funding that came since the last visit; a market without a file is downloaded whole. True when
 * something was added. What the live feed saw to its end is taken from there, so that nothing is asked of Phoenix at a
 * close; `check` reads it again later. Nothing else is waited for: signals wait for this.
 */
export async function update(symbol: MarketSymbol, dir: URL = DATA_DIR, { read = paced, seen, wait: waits = false, empty }: UpdateOptions = {}): Promise<boolean> {
  const old = await stored(symbol, dir);
  if (!old?.fine.length) { await record(symbol, MONTHS_KEPT, dir, read); return true; }
  const now = Date.now(), from = old.fine.at(-1)![0] + QUARTER, to = Math.floor(now / QUARTER) * QUARTER, hour = Math.floor(now / HOUR) * HOUR, paidUntil = old.funding.at(-1)?.[0] ?? Math.floor(from / HOUR) * HOUR;
  const bars: Candle[] = [], paid: (readonly [number, number])[] = [];
  for (let t = from; t < to; t += QUARTER) { const bar = seen?.bar(symbol, t); if (!bar) break; bars.push(bar); }
  for (let h = paidUntil + HOUR; h <= hour; h += HOUR) { const rate = seen?.rate(symbol, h) ?? null; if (rate === null) break; paid.push([h, rate]); }
  const next = from + bars.length * QUARTER;
  const [more, later] = await Promise.all([
    waits || next >= to ? null : candles(read, symbol, '15m', next, to, 'candles').catch((err: unknown) => { if (isUnknown(err)) return { bars: [], outside: [] }; if (!bars.length && !paid.length) throw err; return null; }),
    waits || (paid.at(-1)?.[0] ?? paidUntil) >= hour ? [] : funding(read, symbol, (paid.at(-1)?.[0] ?? paidUntil) + 1, now, 'candles').catch(() => []),
  ]);
  const fine = { bars: [...bars, ...(more?.bars ?? [])], outside: more?.outside ?? [] }, rates = [...paid, ...later];
  if (more && !fine.bars.length) empty?.();
  return fine.bars.length || rates.length ? change(symbol, dir, (x) => extend(x, { ...NOTHING, now, fine, funding: rates, volume: x.volume })) : false;
}
/** Traded volume of a coin from Hyperliquid, and its open interest where given. On its own: another venue holds up no candle. */
export async function updateVolume(symbol: MarketSymbol, dir: URL = DATA_DIR, read: Read = paced, openInterestUsd?: number, empty?: () => void): Promise<boolean> {
  const old = await stored(symbol, dir), now = Date.now();
  if (!old || MARKETS[symbol].kind !== 'crypto') return false;
  const behind = (Object.keys(TIMEFRAMES) as Timeframe[]).some((tf) => (old.volume[tf]?.at(-1)?.[0] ?? 0) + 2 * TIMEFRAMES[tf] <= now);
  const traded = behind ? await volume(read, symbol, now, old.volume).catch(() => old.volume) : old.volume;
  if (traded !== old.volume && traded['15m']?.at(-1)?.[0] === old.volume['15m']?.at(-1)?.[0]) empty?.();
  return traded !== old.volume || openInterestUsd !== undefined ? change(symbol, dir, (x) => extend(x, { ...NOTHING, now, volume: traded, openInterest: openInterestUsd })) : false;
}
/** The final rows in place of the first ones. `gaps`: a row the final numbers do not have, between two that they have, goes. */
const corrected = <T extends readonly [number, ...number[]]>(old: readonly T[], final: readonly T[], gaps = false): readonly T[] => {
  const by = new Map(final.map((x) => [x[0], x])), first = final[0]?.[0] ?? Number.POSITIVE_INFINITY, last = final.at(-1)?.[0] ?? Number.NEGATIVE_INFINITY;
  return old.flatMap((x) => { const y = by.get(x[0]); return y ? [y] : gaps && x[0] > first && x[0] < last ? [] : [x]; });
};
/**
 * Once an hour, without hurry: what an order costs now, and the candles and funding of the last hours once more, in case
 * the feed and the final numbers were not the same. A thin book for a moment is no reason to complain.
 */
export async function check(symbol: MarketSymbol, dir: URL = DATA_DIR, read: Read = paced): Promise<boolean> {
  const before = await stored(symbol, dir), now = Date.now(), last = before?.fine.at(-1)?.[0];
  if (!before || last === undefined || (before.costReadings?.at(-1)?.t ?? before.savedAt) >= now - HOUR) return false;
  const cost = await read(`${PHOENIX}/v1/view/orderbook/${symbol}`).then((x) => bookCost(symbol, x)).catch(() => null);
  const fine = await candles(read, symbol, '15m', last - 2 * HOUR, last + QUARTER).catch(() => null), paid = await funding(read, symbol, last - 4 * HOUR, now).catch(() => null);
  if (!cost && !fine && !paid) return false;
  return change(symbol, dir, (x) => extend({ ...x, fine: corrected(x.fine, fine?.bars ?? []), funding: corrected(x.funding, paid ?? [], true) }, { ...NOTHING, now, fine: { bars: [], outside: fine?.outside.filter((o) => o.from > (x.outside.at(-1)?.until ?? 0)) ?? [] }, volume: x.volume, cost }));
}

/** Venues whose own terms do not allow commercial use of their price files (read 2026-12-24). Phoenix passes their prices on. */
const RESTRICTED: readonly string[] = ['binance'];
/** Neighbours from the same venue as one stretch (1h bars, then 15m bars). */
const joined = (list: readonly Stretch[]): Stretch[] => list.reduce<Stretch[]>((out, x) => {
  const last = out.at(-1);
  if (last && last.name === x.name && last.until >= x.from) last.until = Math.max(last.until, x.until);
  else out.push({ ...x });
  return out;
}, []);

/** Without `all`, prices from the venues above are left out. */
export function toHistory(r: Recorded, all: boolean): History {
  const outside = joined(all ? r.outside : r.outside.filter((x) => !RESTRICTED.includes(x.name)));
  const left = all ? [] : r.outside.filter((x) => RESTRICTED.includes(x.name));
  const used = (t: number) => !left.some((x) => t >= x.from && t < x.until);
  const column = (rows: readonly (readonly [number, number])[], i: 0 | 1) => Float64Array.from(rows, (x) => x[i]);
  const paid = [...r.outsideFunding, ...r.funding];
  const fine = r.fine.filter((x) => used(x[0])), coarse = r.coarse.filter((x) => used(x[0]));
  return {
    ...(fine.length ? { fine: series(fine) } : {}), ...(coarse.length ? { coarse: series(coarse) } : {}),
    ...(paid.length ? { funding: { t: column(paid, 0), rate: column(paid, 1) } } : {}),
    ...(r.funding[0] ? { ownFundingFrom: r.funding[0][0] } : {}),
    ...(r.openInterest?.length ? { openInterest: { t: column(r.openInterest, 0), usd: column(r.openInterest, 1) } } : {}),
    volume: Object.fromEntries(Object.entries(r.volume).map(([tf, rows]) => [tf, { t: column(rows, 0), usd: column(rows, 1) }])),
    ...(outside.length ? { outside } : {}),
  };
}
/** Reads markets for the engine. A market without a file is an error. */
export async function load(symbols: readonly MarketSymbol[], all: boolean, dir: URL = DATA_DIR): Promise<{ data: Histories; costs: Costs }> {
  const data: Partial<Record<MarketSymbol, History>> = {}, costs: Partial<Record<MarketSymbol, Recorded['cost']>> = {};
  for (const symbol of symbols) {
    const r = await stored(symbol, dir);
    if (!r) throw new Error(`no recorded data for ${symbol}: run with --update first`);
    data[symbol] = toHistory(r, all);
    costs[symbol] = r.cost;
  }
  return { data, costs };
}
