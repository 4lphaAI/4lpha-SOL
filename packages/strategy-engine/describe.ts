// A card in plain words, written by code from the spec (section 4, check 7): what will run, in English for the card and in
// English or Vietnamese for the sentence in the chat. Every number on screen comes from here, never from the model.
import { DAYS, num, outside, text, type Params } from './blocks.ts';
import type { Timeframe } from './calendar.ts';
import { COINS, MARKET_SYMBOLS, MARKETS, START_EQUITY, STOCKS, type MarketSymbol } from './markets.ts';
import { DEFAULT_PAUSE_HOURS, hoursMode, leverageOf, STOP_ATR_BARS, type Condition, type Direction, type ExitCondition, type Spec } from './spec.ts';
import { candidates } from './signals.ts';

export type Lang = 'en' | 'vi';
/** `path` names the part of the spec the words are about: `universe`, `entry.0.1`, `exit.stop`, `limits.maxPositions`. */
export interface Line { readonly path: string; readonly text: string }
type Pair = readonly [long: string, short: string];

export const plain = (x: number): string => String(Math.round(x * 100) / 100);
const percent = (x: number) => `${plain(x)} %`;
export function money(x: number): string {
  if (x >= 1e9) return `$${plain(x / 1e9)}B`;
  if (x >= 1e6) return `$${plain(x / 1e6)}M`;
  return `$${x.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
}
export function span(hours: number, lang: Lang = 'en'): string {
  const vi = lang === 'vi';
  if (hours < 1) return `${plain(hours * 60)} ${vi ? 'phút' : 'minutes'}`;
  if (hours >= 24 && hours % 24 === 0) return `${hours / 24} ${vi ? 'ngày' : hours === 24 ? 'day' : 'days'}`;
  return `${plain(hours)} ${vi ? 'giờ' : hours === 1 ? 'hour' : 'hours'}`;
}
const bars = (n: number, tf: Timeframe, lang: Lang): string => (tf === '1d'
  ? `${n} ${lang === 'vi' ? 'ngày' : 'days'}` : lang === 'vi' ? `${n} nến ${tf}` : `${n} bars of ${tf}`);
const clock = (h: number): string => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
export const list = (items: readonly string[], lang: Lang, word: 'and' | 'or'): string => {
  const join = lang === 'vi' ? (word === 'and' ? 'và' : 'hoặc') : word;
  return items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${join} ${items.at(-1)}`;
};
const DAY_WORDS: Readonly<Record<Lang, Readonly<Record<string, string>>>> = {
  en: { sun: 'Sun', mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat' },
  vi: { sun: 'CN', mon: 'T2', tue: 'T3', wed: 'T4', thu: 'T5', fri: 'T6', sat: 'T7' },
};

/** Those a ranking buys and those it sells short: "one of the 5 strongest over 14 days". */
function groups(p: Params, lang: Lang): Pair {
  const n = num(p, 'count'), vi = lang === 'vi', over = `${vi ? 'qua' : 'over'} ${span(num(p, 'hours'), lang)}`;
  const steady = p.measure !== 'steady' ? '' : vi ? ' (đi đều được tính cao hơn)' : ' (steady moves count more)';
  const say = (en: string, viet: string) => `${vi ? (n === 1 ? `là mã ${viet} nhất` : `thuộc ${n} mã ${viet} nhất`) : n === 1 ? `the ${en}` : `one of the ${n} ${en}`} ${over}${steady}`;
  const strong = say('strongest', 'mạnh'), weak = say('weakest', 'yếu');
  return p.mode === 'against' ? [weak, strong] : [strong, weak];
}

/** Those that a two-way ranking sells short: "5 weakest". */
function soldShort(p: Params, lang: Lang): string {
  const n = num(p, 'count'), many = n === 1 ? '' : `${n} `;
  return lang === 'vi' ? `${many}mã ${p.mode === 'against' ? 'mạnh' : 'yếu'} nhất` : `${many}${p.mode === 'against' ? 'strongest' : 'weakest'}`;
}
/** The other end of a ranking in a two-way card: the days and the hour are the same, so they are said once. */
const otherEnd = (p: Params, long: string, lang: Lang): string => `${long} (${lang === 'vi' ? `bán khống: ${soldShort(p, lang)}` : `short: ${num(p, 'count') === 1 ? 'the' : 'one of the'} ${soldShort(p, lang)}`})`;

/** What a condition says for a long and for a short. The same words twice when it takes no side. */
function sides(c: Condition, tf: Timeframe, lang: Lang): Pair {
  const [long, short] = blockSides(c, tf, lang);
  return c.flip ? [short, long] : [long, short];
}
function blockSides(c: Condition, tf: Timeframe, lang: Lang): Pair {
  const p: Params = c.params, vi = lang === 'vi';
  const own = c.timeframe ?? tf;
  const ma = (key: string) => `${text(p, 'ma').toUpperCase()} ${num(p, key)}`;
  const macd = () => `MACD (${num(p, 'fast')}, ${num(p, 'slow')}, ${num(p, 'signal')})`;
  const rsi = () => `RSI ${num(p, 'period')}`;
  const both = (s: string): Pair => [s, s];
  /** A block that can be followed or faded: its words for "up" and "down" change places. */
  const follow = (up: string, down: string): Pair => (p.mode === 'against' ? [down, up] : [up, down]);
  switch (c.block) {
    case 'ma_cross': return vi
      ? [`${ma('fast')} cắt lên trên ${ma('slow')}`, `${ma('fast')} cắt xuống dưới ${ma('slow')}`]
      : [`${ma('fast')} crosses above ${ma('slow')}`, `${ma('fast')} crosses below ${ma('slow')}`];
    case 'ma_order': return vi
      ? [`${ma('fast')} nằm trên ${ma('slow')}`, `${ma('fast')} nằm dưới ${ma('slow')}`]
      : [`${ma('fast')} is above ${ma('slow')}`, `${ma('fast')} is below ${ma('slow')}`];
    case 'price_vs_ma': return vi
      ? [`giá trên ${ma('period')}`, `giá dưới ${ma('period')}`]
      : [`the price is above ${ma('period')}`, `the price is below ${ma('period')}`];
    case 'swing_trend': {
      const steps = num(p, 'steps'), all = num(p, 'bars') - 1;
      if (p.mode === 'with') return vi
        ? [`ít nhất ${steps}/${all} nến gần nhất có đáy cao hơn`, `ít nhất ${steps}/${all} nến gần nhất có đỉnh thấp hơn`]
        : [`at least ${steps} of the last ${all} bars made a higher low`, `at least ${steps} of the last ${all} bars made a lower high`];
      return vi
        ? [`xu hướng không đi xuống (${all} nến gần nhất)`, `xu hướng không đi lên (${all} nến gần nhất)`]
        : [`the last ${all} bars do not trend down`, `the last ${all} bars do not trend up`];
    }
    case 'macd_cross': return vi
      ? [`${macd()} cắt lên đường tín hiệu`, `${macd()} cắt xuống đường tín hiệu`]
      : [`${macd()} crosses above its signal line`, `${macd()} crosses below its signal line`];
    case 'macd_side': return vi
      ? [`${macd()} trên đường tín hiệu`, `${macd()} dưới đường tín hiệu`]
      : [`${macd()} is above its signal line`, `${macd()} is below its signal line`];
    case 'rsi_turn': return vi
      ? [`${rsi()} vượt lại lên trên ${num(p, 'low')}`, `${rsi()} rơi lại xuống dưới ${num(p, 'high')}`]
      : [`${rsi()} turns back above ${num(p, 'low')}`, `${rsi()} turns back below ${num(p, 'high')}`];
    case 'rsi_level': {
      const [low, high] = p.mode === 'room' ? [num(p, 'high'), num(p, 'low')] : [num(p, 'low'), num(p, 'high')];
      return vi ? [`${rsi()} dưới ${low}`, `${rsi()} trên ${high}`] : [`${rsi()} is below ${low}`, `${rsi()} is above ${high}`];
    }
    case 'breakout': {
      const n = bars(num(p, 'bars'), own, lang);
      return vi
        ? follow(`giá đóng cửa vượt đỉnh ${n} trước`, `giá đóng cửa thủng đáy ${n} trước`)
        : follow(`the price closes above the high of the previous ${n}`, `the price closes below the low of the previous ${n}`);
    }
    case 'band_break': {
      const b = `Bollinger (${num(p, 'period')}, ${plain(num(p, 'width'))})`;
      return vi
        ? follow(`giá đóng cửa trên dải trên ${b}`, `giá đóng cửa dưới dải dưới ${b}`)
        : follow(`the price closes above the upper ${b} band`, `the price closes below the lower ${b} band`);
    }
    case 'band_squeeze': {
      const n = bars(num(p, 'bars'), own, lang), r = plain(num(p, 'ratio')), low = p.against === 'lowest';
      return both(vi
        ? `dải Bollinger hẹp: không quá ${r} lần ${low ? 'mức hẹp nhất' : 'mức thường'} của ${n}`
        : `Bollinger bands are narrow: at most ${r}x ${low ? 'the narrowest' : 'the usual width'} of the last ${n}`);
    }
    case 'atr_calm': {
      const n = bars(num(p, 'bars'), own, lang), r = plain(num(p, 'ratio'));
      return both(vi ? `biến động thấp: ATR ${num(p, 'period')} không quá ${r} lần mức thường của ${n}` : `the market is calm: ATR ${num(p, 'period')} at most ${r}x its usual level of the last ${n}`);
    }
    case 'adx': {
      const min = plain(num(p, 'min')), max = num(p, 'max'), n = `ADX ${num(p, 'period')}`;
      if (max >= 100) return both(vi ? `${n} từ ${min} trở lên` : `${n} is at least ${min}`);
      if (num(p, 'min') <= 0) return both(vi ? `${n} không quá ${plain(max)}` : `${n} is at most ${plain(max)}`);
      return both(vi ? `${n} từ ${min} đến ${plain(max)}` : `${n} is between ${min} and ${plain(max)}`);
    }
    case 'volume_spike': {
      const n = bars(num(p, 'bars'), own, lang), r = plain(num(p, 'ratio'));
      return both(vi ? `khối lượng gấp ít nhất ${r} lần trung bình ${n}` : `volume is at least ${r}x its average of ${n}`);
    }
    case 'candle': return vi ? ['nến đóng cửa tăng', 'nến đóng cửa giảm'] : ['the bar closes above its open', 'the bar closes below its open'];
    case 'price_move': {
      const move = percent(num(p, 'pct')), time = span(num(p, 'hours'), lang);
      return vi
        ? follow(`giá đã tăng ít nhất ${move} trong ${time}`, `giá đã giảm ít nhất ${move} trong ${time}`)
        : follow(`the price rose at least ${move} in ${time}`, `the price fell at least ${move} in ${time}`);
    }
    case 'leader': {
      const time = span(num(p, 'hours'), lang), more = [
        ...(num(p, 'minMovePct') > 0 ? [vi ? `đi hơn ${percent(num(p, 'minMovePct'))}` : `by a move of more than ${percent(num(p, 'minMovePct'))}`] : []),
        ...(num(p, 'minLeadPct') > 0 ? [vi ? `cách mã kế tiếp hơn ${percent(num(p, 'minLeadPct'))}` : `more than ${percent(num(p, 'minLeadPct'))} ahead of the next one`] : []),
      ].map((x) => `, ${x}`).join('');
      return vi
        ? [`mạnh nhất trong nhóm qua ${time}${more}`, `yếu nhất trong nhóm qua ${time}${more}`]
        : [`it is the strongest market of the card over ${time}${more}`, `it is the weakest market of the card over ${time}${more}`];
    }
    case 'vs_basket': {
      const time = span(num(p, 'hours'), lang), gap = percent(num(p, 'gapPct'));
      return vi
        ? [`mạnh hơn mức giữa của nhóm trên ${gap} qua ${time}`, `yếu hơn mức giữa của nhóm trên ${gap} qua ${time}`]
        : [`it runs more than ${gap} ahead of the group's middle over ${time}`, `it runs more than ${gap} behind the group's middle over ${time}`];
    }
    case 'top_bottom': {
      const [strong, weak] = groups(p, lang);
      return vi ? [`${strong}, xếp hạng mỗi ngày lúc 00:00 UTC`, `${weak}, xếp hạng mỗi ngày lúc 00:00 UTC`] : [`it is ${strong}, ranked daily at 00:00 UTC`, `it is ${weak}, ranked daily at 00:00 UTC`];
    }
    case 'funding': {
      const rate = percent(num(p, 'annualPct')), time = span(num(p, 'avgHours'), lang);
      const high = vi ? `funding trung bình ${time} trên +${rate} một năm` : `funding averaged over ${time} is above +${rate} a year`;
      const low = vi ? `funding trung bình ${time} dưới -${rate} một năm` : `funding averaged over ${time} is below -${rate} a year`;
      return p.mode === 'with' ? [high, low] : [low, high];
    }
    case 'session': {
      const days = p.days as readonly string[], week = ['mon', 'tue', 'wed', 'thu', 'fri'];
      const names = days.length === 7 ? (vi ? 'mỗi ngày' : 'every day')
        : days.length === 5 && week.every((d) => days.includes(d)) ? (vi ? 'T2 đến T6' : 'Mon to Fri')
          : DAYS.filter((d) => days.includes(d)).map((d) => DAY_WORDS[lang][d]!).join(', ');
      const zone = p.zone === 'new_york' ? (vi ? 'giờ New York' : 'New York time') : 'UTC';
      const all = num(p, 'fromHour') === 0 && num(p, 'toHour') === 24;
      return both(`${names}${all ? '' : `, ${clock(num(p, 'fromHour'))} ${vi ? 'đến' : 'to'} ${clock(num(p, 'toHour'))}`} ${zone}`);
    }
  }
}

/** Which market, which timeframe, how long it stays valid: the end of a condition's words. */
function tail(c: Condition, spec: Pick<Spec, 'timeframe'>, lang: Lang): string {
  const vi = lang === 'vi', tf = c.timeframe !== spec.timeframe ? c.timeframe : undefined;
  return [
    ...(c.symbol ? [vi ? `của ${c.symbol}` : `in ${c.symbol}`] : []),
    ...(tf ? [vi ? `trên nến ${tf === '1d' ? 'ngày' : tf}` : `on ${tf === '1d' ? 'daily' : tf} bars`] : []),
    ...(c.within ? [vi ? `(còn hiệu lực ${c.within} nến)` : `(still counts for ${c.within} more ${c.within === 1 ? 'bar' : 'bars'})`] : []),
  ].map((x) => ` ${x}`).join('');
}
const bySide = (long: string, short: string, direction: Direction, lang: Lang): string => (long === short || direction === 'long' ? long : direction === 'short' ? short
  : `${long} (${lang === 'vi' ? 'bán khống' : 'short'}: ${short})`);

/** One condition for the sides the card trades. A two-way card names the short side after the long one. */
export function conditionText(c: Condition, spec: Pick<Spec, 'timeframe' | 'direction'>, lang: Lang = 'en'): string {
  const [long, short] = sides(c, spec.timeframe, lang);
  return (c.block === 'top_bottom' && spec.direction === 'both' ? otherEnd(c.params, long, lang) : bySide(long, short, spec.direction, lang)) + tail(c, spec, lang);
}

/** `opposite` closes a long when the block says short, `holds` while a filter is true, `gone` when the block stops being true. */
function exitSignal(c: ExitCondition, spec: Spec, lang: Lang): string {
  // "Not 16:00 to 15:45" is 15:45 to 16:00: the hours in which it closes.
  const closing = c.block === 'session' && c.is === 'gone' ? outside(c.params) : null;
  if (closing) return sides({ ...c, params: closing }, spec.timeframe, lang)[0];
  const [long, short] = sides(c, spec.timeframe, lang);
  if (c.is === 'holds') return long + tail(c, spec, lang);
  if (c.is === 'opposite') return bySide(short, long, spec.direction, lang) + tail(c, spec, lang);
  if (c.block === 'top_bottom') { const [up, down] = groups(c.params, lang).map((x) => (lang === 'vi' ? `không còn ${x}` : `it is no longer ${x}`)) as [string, string]; return (spec.direction === 'both' ? otherEnd(c.params, up, lang) : bySide(up, down, spec.direction, lang)) + tail(c, spec, lang); }
  return (lang === 'vi' ? 'không còn đúng: ' : 'no longer true: ') + bySide(long, short, spec.direction, lang) + tail(c, spec, lang);
}

/** A percent of the card's exit unit, with the price move it means at the card's leverage. */
export function exitPercent(x: number, spec: Spec, lang: Lang = 'en'): string {
  const lev = leverageOf(spec.sizing), vi = lang === 'vi';
  if (lev === 1) return vi ? `${percent(x)} giá` : `${percent(x)} of price`;
  const [price, margin] = spec.exit.unit === 'margin' ? [x / lev, x] : [x, x * lev];
  return vi ? `${percent(price)} giá (${percent(margin)} ký quỹ ở ${plain(lev)}x)` : `${percent(price)} of price (${percent(margin)} of margin at ${plain(lev)}x)`;
}

export function describeCard(spec: Spec, lang: Lang = 'en'): Line[] {
  const vi = lang === 'vi', out: Line[] = [];
  const say = (path: string, words: string) => out.push({ path, text: words });
  const u = spec.universe;
  if (u.kind === 'list') say('universe', marketNames(u.symbols, vi));
  else {
    const by = { volume: vi ? 'khối lượng 24 giờ' : '24 h volume', open_interest: 'open interest', change: vi ? 'mức thay đổi 24 giờ' : '24 h change', funding: 'funding' }[u.rankBy];
    const more = [
      ...(u.minVolumeUsd ? [vi ? `khối lượng từ ${money(u.minVolumeUsd)}` : `volume at least ${money(u.minVolumeUsd)}`] : []),
      ...(u.minOpenInterestUsd ? [vi ? `open interest từ ${money(u.minOpenInterestUsd)}` : `open interest at least ${money(u.minOpenInterestUsd)}`] : []),
      ...(u.exclude?.length ? [vi ? `trừ ${u.exclude.join(', ')}` : `without ${u.exclude.join(', ')}`] : []),
    ];
    const n = Math.min(u.top, candidates(spec).length);
    say('universe', vi ? `${n} coin đứng đầu theo ${by}${more.length ? `, ${more.join(', ')}` : ''}, chọn lại mỗi ngày` : `Top ${n} coins by ${by}${more.length ? `, ${more.join(', ')}` : ''}, picked again each day`);
  }
  say('timeframe', spec.timeframe);
  say('direction', { long: vi ? 'Chỉ mua lên' : 'Long only', short: vi ? 'Chỉ bán khống' : 'Short only', both: vi ? 'Hai chiều' : 'Long and short' }[spec.direction]);
  spec.entry.forEach((setup, i) => setup.forEach((c, j) => say(`entry.${i}.${j}`, conditionText(c, spec, lang))));

  const { exit, limits, sizing } = spec;
  const amount = (x: number) => exitPercent(x, spec, lang);
  if (!exit.stop) say('exit.stop', vi ? 'Không có' : 'None');
  else if ('pct' in exit.stop) say('exit.stop', amount(exit.stop.pct));
  else say('exit.stop', vi ? `${plain(exit.stop.atr)} lần ATR ${STOP_ATR_BARS}` : `${plain(exit.stop.atr)}x ATR ${STOP_ATR_BARS} (${STOP_ATR_BARS} bars of ${spec.timeframe})`);
  if (exit.takeProfit !== undefined) say('exit.takeProfit', amount(exit.takeProfit));
  if (exit.trail) say('exit.trail', `${amount(exit.trail.pct)} ${vi ? 'sau giá tốt nhất' : 'behind the best price'}${exit.trail.after ? (vi ? `, bắt đầu khi lời ${amount(exit.trail.after)}` : `, once the gain reaches ${amount(exit.trail.after)}`) : ''}`);
  if (exit.locks) {
    const lev = exit.unit === 'margin' ? leverageOf(sizing) : 1, row = (of: (l: { at: number; keep: number }) => number) => exit.locks!.map((l) => plain(of(l))).join(' / ');
    const at = row((l) => l.at / lev), keep = row((l) => l.keep);
    // Keeping nothing of the gain is a stop at the entry price.
    if (exit.locks.every((l) => l.keep === 0)) say('exit.locks', vi ? `Khi lệnh lời ${at} % giá, dời cắt lỗ về giá vào` : `Once a position is up ${at} % of price, its stop moves to the entry price`);
    else say('exit.locks', vi ? `Khi lệnh lời ${at} % giá, giữ ${keep} % mức lời tốt nhất` : `Once a position is up ${at} % of price, keeps ${keep} % of the best gain`);
  }
  if (exit.maxHoldHours !== undefined) say('exit.maxHoldHours', vi ? `Sau ${span(exit.maxHoldHours, lang)}` : `After ${span(exit.maxHoldHours)}`);
  if (exit.closeIfFlatHours !== undefined) say('exit.closeIfFlatHours', vi ? `Chưa có lời sau ${span(exit.closeIfFlatHours, lang)}` : `Not in profit after ${span(exit.closeIfFlatHours)}`);
  exit.when?.forEach((c, i) => say(`exit.when.${i}`, exitSignal(c, spec, lang)));

  const lev = `${plain(leverageOf(sizing))}x`;
  if ('marginPct' in sizing) say('sizing', vi ? `${percent(sizing.marginPct)} vốn mỗi lệnh, đòn bẩy ${lev}` : `${percent(sizing.marginPct)} of equity each, ${lev} leverage`);
  else if ('marginUsd' in sizing) say('sizing', vi ? `${money(sizing.marginUsd)} ký quỹ mỗi lệnh (vốn ${money(START_EQUITY)}), đòn bẩy ${lev}` : `${money(sizing.marginUsd)} of margin each (account ${money(START_EQUITY)}), ${lev} leverage`);
  else say('sizing', vi ? `Mỗi lệnh rủi ro ${percent(sizing.riskPct)} vốn, đòn bẩy tối đa ${lev}` : `Risks ${percent(sizing.riskPct)} of equity each, up to ${lev} leverage`);
  say('limits.maxPositions', vi ? `Tối đa ${limits.maxPositions} lệnh cùng lúc` : `At most ${limits.maxPositions} ${limits.maxPositions === 1 ? 'position' : 'positions'} at once`);
  if (limits.maxSameSide !== undefined) say('limits.maxSameSide', vi ? `Tối đa ${limits.maxSameSide} lệnh cùng chiều` : `At most ${limits.maxSameSide} on one side`);
  if (limits.maxEntriesPerDay !== undefined) say('limits.maxEntriesPerDay', vi ? `Tối đa ${limits.maxEntriesPerDay} lệnh mới mỗi ngày` : `At most ${limits.maxEntriesPerDay} new ${limits.maxEntriesPerDay === 1 ? 'position' : 'positions'} a day`);
  if (limits.cooldownHours) say('limits.cooldownHours', vi ? `Chờ ${span(limits.cooldownHours, lang)} trước khi vào lại cùng mã` : `Waits ${span(limits.cooldownHours)} before the same market again`);
  if (limits.dailyLossPct !== undefined) say('limits.dailyLossPct', vi ? `Ngừng vào lệnh đến hôm sau khi lỗ ${percent(limits.dailyLossPct)} trong ngày` : `No new positions until the next day after losing ${percent(limits.dailyLossPct)} in a day`);
  if (limits.drawdownStopPct !== undefined) say('limits.drawdownStopPct', vi ? `Đóng hết và dừng khi sụt ${percent(limits.drawdownStopPct)} từ đỉnh` : `Closes everything and ends after a drawdown of ${percent(limits.drawdownStopPct)}`);
  if (limits.pauseAfterLosses !== undefined) {
    const pause = limits.pauseHours ?? DEFAULT_PAUSE_HOURS;
    say('limits.pauseAfterLosses', vi ? `Nghỉ ${span(pause, lang)} sau ${limits.pauseAfterLosses} lệnh thua liên tiếp` : `Pauses ${span(pause)} after ${limits.pauseAfterLosses} losing trades in a row`);
  }
  if (candidates(spec).some((m) => MARKETS[m].kind !== 'crypto')) {
    say('limits.marketHours', hoursMode(spec) === 'open'
      ? (vi ? 'Cổ phiếu, vàng: không vào lệnh khi thị trường ngoài đóng cửa' : 'Stocks and gold: no new positions while the outside market is closed')
      : (vi ? 'Cổ phiếu, vàng: chạy cả cuối tuần' : 'Stocks and gold: weekends too'));
  }
  return out;
}

/** By name, or "All 30 coins", "All coins except BTC", "GOLD and all 20 stocks", "All 51 markets" where the names would fill the card. */
export function marketNames(symbols: readonly MarketSymbol[], vi = false): string {
  if (symbols.length === MARKET_SYMBOLS.length) return vi ? `Cả ${symbols.length} thị trường` : `All ${symbols.length} markets`;
  const left = new Set(symbols), whole: string[] = [];
  for (const [all, en, viet] of [[COINS, 'coins', 'coin'], [STOCKS, 'stocks', 'cổ phiếu']] as const) {
    const out = all.filter((s) => !left.has(s));
    if (all.length - out.length <= 9 || out.length > 5) continue;
    for (const s of all) left.delete(s);
    whole.push(!out.length ? (vi ? `cả ${all.length} ${viet}` : `all ${all.length} ${en}`) : vi ? `tất cả ${viet} trừ ${out.join(', ')}` : `all ${en} except ${out.join(', ')}`);
  }
  // Names first: "all coins except BTC, GOLD" would leave gold out.
  const names = symbols.filter((s) => left.has(s)).join(', '), parts = [...(names ? [names] : []), ...whole];
  return (names ? (x: string) => x : upper)(parts.length < 2 ? parts[0] ?? '' : `${parts.slice(0, -1).join('; ')} ${vi ? 'và' : 'and'} ${parts.at(-1)}`);
}

const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The card as two or three sentences for the chat. */
export function cardSentence(spec: Spec, lang: Lang = 'en'): string {
  const vi = lang === 'vi', lines = new Map(describeCard(spec, lang).map((l) => [l.path, l.text]));
  const { symbols } = spec.universe.kind === 'list' ? spec.universe : { symbols: null };
  const what = !symbols ? lines.get('universe')! : symbols.length > 4 ? (vi ? `một trong ${symbols.length} mã` : `any of ${symbols.length} markets`) : list(symbols, lang, 'or');
  const verb = spec.direction === 'short' ? (vi ? 'Bán khống' : 'Shorts') : vi ? 'Mua' : 'Buys';
  // A two-way card is told from its long side; every block is mirrored.
  const one = { ...spec, direction: spec.direction === 'short' ? 'short' as const : 'long' as const };
  const setups = spec.entry.map((s) => list(s.map((c) => conditionText(c, one, lang)), lang, 'and'));
  const when = setups.length === 1 ? setups[0]! : setups.map((s, i) => `(${i + 1}) ${s}`).join(vi ? '; hoặc ' : '; or ');
  const exits = describeCard(one, lang).map((l) => [l.path, l.text] as const).filter(([path]) => path.startsWith('exit.') && !(path === 'exit.stop' && !spec.exit.stop)).map(([path, t]) => {
    const name = {
      stop: vi ? 'cắt lỗ' : 'stop loss', takeProfit: vi ? 'chốt lời' : 'take profit', trail: vi ? 'dừng lỗ bám giá' : 'trailing stop', locks: vi ? 'khóa lãi' : 'profit locks',
      maxHoldHours: vi ? 'thời gian' : 'time', closeIfFlatHours: vi ? 'thời gian' : 'time', when: vi ? 'khi' : 'when',
    }[path.split('.')[1]!]!;
    return path.startsWith('exit.when') ? `${name} ${t}` : `${name} ${t.charAt(0).toLowerCase()}${t.slice(1)}`;
  });
  const none = vi ? 'Không có gì tự đóng lệnh' : 'Nothing closes a position by itself';
  const size = lines.get('sizing')!;
  // A ranking alone has a name for its other end; with a second rule next to it that one is mirrored too.
  const only = spec.entry.length === 1 && spec.entry[0]!.length === 1 && spec.entry[0]![0]!.block === 'top_bottom' ? spec.entry[0]![0]!.params : null;
  const mirror = spec.direction !== 'both' ? '' : only ? (vi ? `; bán khống ${soldShort(only, lang)}` : `; shorts the ${soldShort(only, lang)}`) : vi ? '; bán khống khi ngược lại' : '; shorts on the opposite';
  return `${verb} ${what} ${vi ? 'khi' : 'when'} ${when}${mirror}, ${vi ? `nến ${spec.timeframe}` : `on ${spec.timeframe} bars`}. ${exits.length ? `${vi ? 'Thoát lệnh' : 'Exit'}: ${exits.join('; ')}` : none}. ${upper(size)}.`;
}
