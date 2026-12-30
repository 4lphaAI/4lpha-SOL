// Turns outside input into a Spec or refuses it with reasons (section 3.4). Unknown fields are refused, every number has
// a range, and nothing is corrected in silence: a problem names the field and, where there is one, the nearest valid value.
import { barCloses, DAY, isTimeframe, TIMEFRAMES, HOUR, wallClock, type MarketHours, type Timeframe } from './calendar.ts';
import { blockDef, DAYS, follows, inSession, isBlock, type Params } from './blocks.ts';
import { COINS, isMarket, MARKETS, MAX_LEVERAGE, MAX_POSITIONS, MIN_USDC, START_EQUITY, type MarketKind, type MarketSymbol } from './markets.ts';
import type { Spec } from './spec.ts';

export interface Problem { readonly path: string; readonly message: string; readonly nearest?: number | string }
export type Parsed = { readonly ok: true; readonly spec: Spec } | { readonly ok: false; readonly problems: readonly Problem[] };
type Fields = Readonly<Record<string, unknown>>;
/** A ranking that counts steady moves says nothing over fewer days. */
export const STEADY_HOURS = 168;
const isFields = (x: unknown): x is Fields => typeof x === 'object' && x !== null && !Array.isArray(x);
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
/** Two ordinary weeks, one in winter and one in summer time. */
const SAMPLE_WEEKS = [Date.UTC(2026, 1, 1), Date.UTC(2026, 6, 12)].map((from) => [from, from + 7 * DAY] as const);

export function parseSpec(input: unknown): Parsed {
  const problems: Problem[] = [];
  const bad = (path: string, message: string, nearest?: number | string) => {
    problems.push(nearest === undefined ? { path, message } : { path, message, nearest });
  };
  const fields = (x: unknown, path: string, allowed: readonly string[]): Fields => {
    if (!isFields(x)) { bad(path, 'missing or not an object'); return {}; }
    for (const key of Object.keys(x)) if (!allowed.includes(key)) bad(path, `unknown field "${key.slice(0, 40)}"`);
    return x;
  };
  const number = (o: Fields, key: string, path: string, min: number, max: number, rule: { need?: boolean; integer?: boolean } = {}) => {
    const v = o[key];
    if (v === undefined) { if (rule.need) bad(`${path}.${key}`, 'missing'); return; }
    if (typeof v !== 'number' || !Number.isFinite(v)) bad(`${path}.${key}`, 'not a number');
    else if (v < min || v > max) bad(`${path}.${key}`, `${v} is outside ${min} to ${max}`, clamp(v, min, max));
    else if (rule.integer && !Number.isInteger(v)) bad(`${path}.${key}`, 'must be a whole number', Math.round(v));
  };
  const choice = (v: unknown, path: string, options: readonly string[]) => {
    if (typeof v !== 'string' || !options.includes(v)) bad(path, `must be one of ${options.join(', ')}`);
  };

  const s = fields(input, 'card', ['schema', 'name', 'universe', 'timeframe', 'direction', 'entry', 'exit', 'sizing', 'limits']);
  if (s.schema !== 1) bad('schema', 'must be 1');
  if (typeof s.name !== 'string' || !/^[\p{L}\p{N}\p{M}][\p{L}\p{N}\p{M} ,&%+/()'-]{0,39}$/u.test(s.name)) bad('name', '1 to 40 letters, digits or spaces');
  const timeframe = isTimeframe(s.timeframe) ? s.timeframe : null;
  if (!timeframe) bad('timeframe', `must be one of ${Object.keys(TIMEFRAMES).join(', ')}`);
  choice(s.direction, 'direction', ['long', 'short', 'both']);

  // Markets
  const symbolList = (v: unknown, path: string, allowed: readonly MarketSymbol[] | null): MarketSymbol[] => {
    if (!Array.isArray(v)) { bad(path, 'must be a list'); return []; }
    const out: MarketSymbol[] = [];
    for (const x of v) {
      if (!isMarket(x) || (allowed && !allowed.includes(x))) bad(path, `${String(x).slice(0, 20)} is not in the list of markets`);
      else if (out.includes(x)) bad(path, `${x} is there twice`);
      else out.push(x);
    }
    return out;
  };
  let symbols: readonly MarketSymbol[] = [];
  const u = isFields(s.universe) ? s.universe : {};
  if (u.kind === 'list') {
    fields(u, 'universe', ['kind', 'symbols']);
    symbols = symbolList(u.symbols, 'universe.symbols', null);
    if (!symbols.length) bad('universe.symbols', 'no market');
  } else if (u.kind === 'scan') {
    fields(u, 'universe', ['kind', 'top', 'rankBy', 'minVolumeUsd', 'minOpenInterestUsd', 'exclude']);
    number(u, 'top', 'universe', 1, 30, { need: true, integer: true });
    choice(u.rankBy, 'universe.rankBy', ['volume', 'open_interest', 'change', 'funding']);
    number(u, 'minVolumeUsd', 'universe', 0, 1e12);
    number(u, 'minOpenInterestUsd', 'universe', 0, 1e12);
    const out = u.exclude === undefined ? [] : symbolList(u.exclude, 'universe.exclude', COINS);
    symbols = COINS.filter((c) => !out.includes(c));
    if (!symbols.length) bad('universe.exclude', 'no market left');
  } else bad('universe.kind', 'must be list or scan');

  // Limits first: the market hours decide which bars exist.
  const l = fields(s.limits, 'limits', ['maxPositions', 'maxSameSide', 'maxEntriesPerDay', 'cooldownHours', 'dailyLossPct',
    'drawdownStopPct', 'pauseAfterLosses', 'pauseHours', 'marketHours']);
  const whole = { integer: true };
  number(l, 'maxPositions', 'limits', 1, MAX_POSITIONS, { need: true, integer: true });
  number(l, 'maxSameSide', 'limits', 1, MAX_POSITIONS, whole);
  number(l, 'maxEntriesPerDay', 'limits', 1, 50, whole);
  number(l, 'cooldownHours', 'limits', 0, 168);
  number(l, 'dailyLossPct', 'limits', 1, 50);
  number(l, 'drawdownStopPct', 'limits', 5, 80);
  number(l, 'pauseAfterLosses', 'limits', 2, 10, whole);
  number(l, 'pauseHours', 'limits', 1, 168);
  if (l.pauseHours !== undefined && l.pauseAfterLosses === undefined) bad('limits.pauseHours', 'needs pauseAfterLosses');
  if (l.marketHours !== undefined) choice(l.marketHours, 'limits.marketHours', ['open', 'always']);
  const hours: MarketHours = l.marketHours === 'always' ? 'always' : 'open';

  // Conditions
  /** A window needs a bar inside it; a signal that closes when the window is left (`gone`) needs one outside it. */
  const checkSession = (p: Params, path: string, tf: Timeframe, is?: unknown) => {
    for (const kind of new Set<MarketKind>(symbols.map((x) => MARKETS[x].kind))) {
      const zone = p.zone === 'new_york' ? 'new_york' : 'utc';
      const hits = (t: Timeframe) => SAMPLE_WEEKS.every(([a, b]) => barCloses(kind, hours, t, a, b).some((e) => inSession(p, wallClock(e, zone)) === (is !== 'gone')));
      if (hits(tf)) continue;
      const fits = (Object.keys(TIMEFRAMES) as Timeframe[]).filter((t) => TIMEFRAMES[t] < TIMEFRAMES[tf] && hits(t)).at(-1);
      const where = is ? 'at the time it should close' : 'inside this window';
      return fits ? bad(path, `no ${tf} bar closes ${where}; ${fits} bars do`, fits) : bad(path, `no bar closes ${where}`);
    }
  };
  const condition = (x: unknown, path: string, exit: boolean) => {
    const c = fields(x, path, ['block', 'params', 'symbol', 'timeframe', 'within', 'flip', ...(exit ? ['is'] : [])]);
    if (!isBlock(c.block)) { bad(`${path}.block`, 'no such block'); return; }
    const def = blockDef(c.block);
    const before = problems.length;
    const p = fields(c.params, `${path}.params`, Object.keys(def.params));
    for (const [key, d] of Object.entries(def.params)) {
      const at = `${path}.params.${key}`;
      if (d.type === 'number') number(p, key, `${path}.params`, d.min, d.max, { need: true, integer: d.integer });
      else if (d.type === 'option') choice(p[key], at, d.options);
      else {
        const days = p[key];
        if (!Array.isArray(days) || !days.length || !days.every((v) => DAYS.includes(v)) || new Set(days).size !== days.length) bad(at, 'must name days, each once');
      }
    }
    if (c.symbol !== undefined && !isMarket(c.symbol)) bad(`${path}.symbol`, 'is not in the list of markets');
    if (c.timeframe !== undefined && !isTimeframe(c.timeframe)) bad(`${path}.timeframe`, `must be one of ${Object.keys(TIMEFRAMES).join(', ')}`);
    else if (c.timeframe !== undefined && timeframe && TIMEFRAMES[c.timeframe] < TIMEFRAMES[timeframe]) bad(`${path}.timeframe`, "lower than the card's timeframe", timeframe);
    number(c, 'within', path, 0, 5, whole);
    // One way to write each rule: a block that can go against a move says so in its mode.
    if (c.flip !== undefined && (c.flip !== true || !def.sides || follows(def))) bad(`${path}.flip`, c.flip !== true ? 'must be true' : def.sides ? 'use mode for this block' : 'this block takes no sides');
    if (exit) {
      choice(c.is, `${path}.is`, ['opposite', 'holds', 'gone']);
      if (c.is === 'holds' && def.sides) bad(`${path}.is`, 'this block takes sides; use opposite or gone', 'opposite');
      if (c.is === 'gone' && def.kind === 'event') bad(`${path}.is`, 'this block is a single moment, it cannot be gone; use opposite', 'opposite');
    }
    if (problems.length > before) return;
    const params = p as Params;
    if (exit && c.is === 'opposite' && !def.decides(params)) bad(`${path}.is`, def.sides ? 'this block has no opposite; use gone' : 'this block has no opposite; use holds or gone', def.sides ? 'gone' : 'holds');
    if (typeof params.fast === 'number' && typeof params.slow === 'number' && params.fast >= params.slow) bad(`${path}.params.fast`, 'must be below slow');
    if (c.block === 'adx' && (params.min as number) >= (params.max as number)) bad(`${path}.params.min`, 'must be below max');
    if (c.block === 'swing_trend' && (params.steps as number) >= (params.bars as number)) bad(`${path}.params.steps`, 'must be below bars', (params.bars as number) - 1);
    if ('hours' in def.params) {
      // These blocks compare prices some bars apart, so the time must be a whole number of the card's bars.
      if (c.timeframe !== undefined) bad(`${path}.timeframe`, "this block uses the card's timeframe");
      const bar = timeframe ? TIMEFRAMES[timeframe] / HOUR : 0;
      const h = params.hours as number;
      if (c.block === 'top_bottom') {
        if (h % 24 !== 0) bad(`${path}.params.hours`, 'must be whole days', Math.max(24, Math.round(h / 24) * 24));
        else if (params.measure === 'steady' && h < STEADY_HOURS) bad(`${path}.params.hours`, `steady moves need at least ${STEADY_HOURS / 24} days`, STEADY_HOURS);
      } else if (bar && h % bar !== 0) bad(`${path}.params.hours`, `must be a whole number of ${timeframe} bars`, Math.max(bar, Math.round(h / bar) * bar));
    }
    if (def.across && c.symbol !== undefined) bad(`${path}.symbol`, 'this block compares all markets of the card');
    if (def.across) {
      const least = c.block === 'vs_basket' ? 3 : 2, compared = u.kind === 'scan' ? Math.min(u.top as number, symbols.length) : symbols.length;
      if (compared < least) bad(path, `needs at least ${least} markets`);
      else if (c.block === 'top_bottom') {
        const count = params.count as number, half = Math.floor(compared / 2);
        if (count > half) bad(`${path}.params.count`, `${count} at the top and ${count} at the bottom need ${2 * count} markets, the card has ${compared}`, half);
        if (hours === 'open' && symbols.some((m) => MARKETS[m].kind !== 'crypto')) bad(path, 'ranks at 00:00 UTC, which stocks and gold have only with market hours "always"');
      }
      // With `open`, bars of coins, gold and stocks close at different times and could not be compared.
      if (c.block !== 'top_bottom' && hours === 'open' && new Set(symbols.map((m) => MARKETS[m].kind)).size > 1) bad(path, 'compares coins, gold and stocks only with market hours "always"');
    }
    if (c.block === 'session') {
      if (c.symbol !== undefined || c.timeframe !== undefined || c.within !== undefined) bad(path, 'a time window has no market, timeframe or within');
      for (const key of ['fromHour', 'toHour'] as const) {
        const h = params[key] as number;
        if (h % 0.25 !== 0) bad(`${path}.params.${key}`, 'must be a quarter hour', Math.round(h * 4) / 4);
      }
      if (params.fromHour === params.toHour) bad(`${path}.params.toHour`, 'the window is empty');
      else if (timeframe && symbols.length) checkSession(params, path, timeframe, exit ? c.is : undefined);
    }
    if (c.block === 'volume_spike' && (c.symbol === undefined ? symbols : [c.symbol as MarketSymbol]).some((m) => MARKETS[m].kind !== 'crypto')) {
      bad(path, 'there is no volume series for stocks and gold');
    }
  };

  if (!Array.isArray(s.entry) || !s.entry.length || s.entry.length > 3) bad('entry', 'must have 1 to 3 setups');
  else s.entry.forEach((setup: unknown, i) => {
    if (!Array.isArray(setup) || !setup.length || setup.length > 5) { bad(`entry.${i}`, 'must have 1 to 5 conditions'); return; }
    setup.forEach((c: unknown, j) => condition(c, `entry.${i}.${j}`, false));
    const says = setup.some((c: unknown) => isFields(c) && isBlock(c.block) && isFields(c.params) && blockDef(c.block).decides(c.params as Params));
    if (s.direction === 'both' && !says) bad(`entry.${i}`, 'nothing in this setup says long or short');
  });

  // Exit
  const x = fields(s.exit, 'exit', ['unit', 'stop', 'takeProfit', 'trail', 'locks', 'maxHoldHours', 'closeIfFlatHours', 'when']);
  choice(x.unit, 'exit.unit', ['price', 'margin']);
  if (x.stop !== undefined) {
    const stop = fields(x.stop, 'exit.stop', ['pct', 'atr']);
    if ((stop.pct === undefined) === (stop.atr === undefined)) bad('exit.stop', 'needs either pct or atr');
    number(stop, 'pct', 'exit.stop', 0.2, 80);
    number(stop, 'atr', 'exit.stop', 0.5, 10);
  }
  number(x, 'takeProfit', 'exit', 0.2, 500);
  if (x.trail !== undefined) {
    const trail = fields(x.trail, 'exit.trail', ['pct', 'after']);
    number(trail, 'pct', 'exit.trail', 0.2, 80, { need: true });
    number(trail, 'after', 'exit.trail', 0, 500);
  }
  if (x.locks !== undefined) {
    if (!Array.isArray(x.locks) || !x.locks.length || x.locks.length > 6) bad('exit.locks', 'must have 1 to 6 steps');
    else {
      let previous = 0;
      x.locks.forEach((v: unknown, i) => {
        const lock = fields(v, `exit.locks.${i}`, ['at', 'keep']);
        number(lock, 'at', `exit.locks.${i}`, 0.2, 1000, { need: true });
        number(lock, 'keep', `exit.locks.${i}`, 0, 95, { need: true });
        if (typeof lock.at === 'number') { if (lock.at <= previous) bad(`exit.locks.${i}.at`, 'must be above the step before'); previous = lock.at; }
      });
    }
  }
  number(x, 'maxHoldHours', 'exit', 0.25, 2160);
  number(x, 'closeIfFlatHours', 'exit', 0.25, 720);
  if (x.when !== undefined) {
    if (!Array.isArray(x.when) || !x.when.length || x.when.length > 3) bad('exit.when', 'must have 1 to 3 signals');
    else x.when.forEach((c: unknown, i) => condition(c, `exit.when.${i}`, true));
  }

  // A ranking that is left sooner than it is entered: what comes in between would close at once, so it never opens.
  const rankings = (list: unknown) => (Array.isArray(list) ? list : []).flatMap((c: unknown, i) => (isFields(c) && c.block === 'top_bottom' && isFields(c.params) ? [{ i, is: c.is, count: c.params.count, by: [c.params.hours, c.params.measure, c.params.mode].join() }] : []));
  for (const out of rankings(x.when)) {
    const into = Math.max(0, ...rankings(Array.isArray(s.entry) ? s.entry.flat() : []).flatMap((r) => (r.by === out.by && typeof r.count === 'number' ? [r.count] : [])));
    // The same ranking read the other way round: a long of the strongest is never among the weakest, so "gone" is true from the start.
    const reversed = rankings(Array.isArray(s.entry) ? s.entry.flat() : []).filter((r) => r.by !== out.by && r.by.replace('against', 'with') === out.by.replace('against', 'with') && typeof r.count === 'number' && typeof out.count === 'number');
    if (reversed.some((r) => out.is === 'gone' || (out.is === 'opposite' && (out.count as number) >= (r.count as number)))) bad(`exit.when.${out.i}`, 'closes at once what the ranking opens, so nothing would ever open');
    if (out.is === 'gone' && typeof out.count === 'number' && out.count < into) bad(`exit.when.${out.i}.params.count`, `leaves the first ${out.count} but enters the first ${into}`, into);
  }

  // Size
  const z = fields(s.sizing, 'sizing', ['marginPct', 'marginUsd', 'riskPct', 'leverage', 'maxLeverage']);
  if ([z.marginPct, z.marginUsd, z.riskPct].filter((v) => v !== undefined).length !== 1) bad('sizing', 'needs one of marginPct, marginUsd or riskPct');
  const most = Math.min(MAX_LEVERAGE, ...symbols.map((m) => MARKETS[m].maxLeverage));
  const other = z.riskPct === undefined ? 'maxLeverage' : 'leverage';
  number(z, z.riskPct === undefined ? 'leverage' : 'maxLeverage', 'sizing', 1, most, { need: true });
  if (z[other] !== undefined) bad(`sizing.${other}`, 'does not belong to this way of sizing');
  number(z, 'marginPct', 'sizing', 1, 95);
  number(z, 'marginUsd', 'sizing', MIN_USDC, START_EQUITY);
  number(z, 'riskPct', 'sizing', 0.1, 5);
  if (z.riskPct !== undefined && x.stop === undefined) bad('sizing.riskPct', 'needs a stop: the stop defines the size');
  if (typeof z.marginPct === 'number' && typeof l.maxPositions === 'number' && l.maxPositions >= 1 && z.marginPct * l.maxPositions > 95) {
    bad('sizing.marginPct', `${z.marginPct} % for each of ${l.maxPositions} positions is over 95 %`, Math.floor(9500 / l.maxPositions) / 100);
  }

  if (s.direction === 'short' && typeof x.takeProfit === 'number') {
    const most = 100 * (x.unit === 'margin' ? Number(z.leverage ?? z.maxLeverage) : 1);
    if (x.takeProfit >= most) bad('exit.takeProfit', 'a short cannot gain more than the whole price', most - 1);
  }

  if (problems.length) return { ok: false, problems };
  // Own copy, so a caller cannot change a checked spec afterwards.
  return { ok: true, spec: structuredClone(input) as Spec };
}
