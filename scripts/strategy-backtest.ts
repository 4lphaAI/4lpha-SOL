// Card in, backtest out, on recorded candles (docs/specs/strategy-builder.md, step 1). Reads public data only: no key, no
// wallet, no order.
//   node scripts/strategy-backtest.ts --update                 record all markets (about 20 minutes)
//   node scripts/strategy-backtest.ts --update=BTC,NVDA        record some of them again
//   node scripts/strategy-backtest.ts --template=trend-rider   run a template (--template=all for each of them)
//   node scripts/strategy-backtest.ts --card=my-card.json      run a card from a file
// Options: --months=12, --trades (list them), --json, --binance (also use the Binance prices Phoenix passes on).
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import {
  backtestFacts, BLOCKS, candidates, cardFacts, DAY, isMarket, MARKET_SYMBOLS, marketsOf, parseSpec, runBacktest, skippedFact, TEMPLATES, type Spec,
} from '../packages/strategy-engine/index.ts';
import { load, record } from '../src/lab/record.ts';

const args = process.argv.slice(2).map((a) => (a === '--update' ? '--update=all' : a));
const { values } = parseArgs({ args, options: {
  update: { type: 'string' }, template: { type: 'string' }, card: { type: 'string' }, months: { type: 'string', default: '12' },
  trades: { type: 'boolean' }, json: { type: 'boolean' }, binance: { type: 'boolean' },
} });
const say = (line = '') => console.log(line);
const signed = (x: number, digits = 1) => `${x > 0 ? '+' : ''}${x.toFixed(digits)}`;
const minute = (ms: number) => new Date(ms).toISOString().slice(0, 16).replace('T', ' ');

async function show(spec: Spec): Promise<void> {
  const { data, costs } = await load(marketsOf(spec), values.binance ?? false);
  const now = Date.now(), began = performance.now();
  const r = runBacktest(spec, data, { from: now - Number(values.months) * 30.4375 * DAY, to: now, costs });
  const took = performance.now() - began;
  if (values.json) return say(JSON.stringify({ card: spec, facts: { card: cardFacts(spec), backtest: backtestFacts(spec, data, r) }, result: r }, null, 2));
  say(`\n${spec.name} (${candidates(spec).join(', ')}; ${spec.timeframe}; ${spec.direction})`);
  for (const f of cardFacts(spec)) say(`  ${f.text}`);
  say(`  Backtest ${signed(r.returnPct)} % in ${r.trades.length} trades, max drawdown ${r.maxDrawdownPct.toFixed(1)} %${r.ended ? `, stopped ${minute(r.ended.at)} (${r.ended.reason})` : ''}`);
  const cost = r.feesUsd + r.slippageUsd;
  say(`  Winning ${r.winPct === null ? 'none' : `${r.winPct.toFixed(0)} %`}; fees and slippage ${cost.toFixed(2)} USDC${r.trades.length ? ` (${(cost / r.trades.length).toFixed(2)} a trade)` : ''}; funding ${signed(r.fundingUsd, 2)}; liquidations ${r.liquidations}; open at the end ${r.openAtEnd.length}`);
  say(`  By quarter: ${r.quarters.map((q) => `${q.label} ${signed(q.returnPct)} %`).join(', ')}; holding the same markets ${r.holdPct === null ? 'n/a' : `${signed(r.holdPct)} %`}`);
  for (const f of backtestFacts(spec, data, r)) say(`  ${f}`);
  if (!r.trades.length) spec.entry.forEach((s, i) => s.forEach((c, j) => say(`  ${c.block} held on ${r.held[i]![j]!.toFixed(1)} % of bars`)));
  const skipped = skippedFact(r);
  if (skipped) say(`  ${skipped}`);
  say(`  Worked out in ${took.toFixed(0)} ms`);
  if (values.trades) for (const t of r.trades) say(`  ${minute(t.openedAt)} to ${minute(t.closedAt)} ${t.symbol} ${t.side} ${t.entry.toPrecision(6)} to ${t.exit.toPrecision(6)} ${signed(t.pnl, 2)} ${t.reason}`);
}

if (values.update) {
  const wanted = values.update === 'all' ? MARKET_SYMBOLS : values.update.split(',');
  for (const s of wanted) {
    if (!isMarket(s)) throw new Error(`${s} is not in the list of markets`);
    say(await record(s, Number(values.months) + 3));
  }
}
if (values.template) {
  const chosen = values.template === 'all' ? TEMPLATES : TEMPLATES.filter((t) => t.id === values.template);
  if (!chosen.length) throw new Error(`templates: ${TEMPLATES.map((t) => t.id).join(', ')}`);
  for (const t of chosen) await show(t.spec);
}
if (values.card) {
  const parsed = parseSpec(JSON.parse(await readFile(values.card, 'utf8')));
  if (parsed.ok) await show(parsed.spec);
  else {
    say('This card cannot run:');
    for (const p of parsed.problems) say(`  ${p.path}: ${p.message}${p.nearest === undefined ? '' : ` (nearest: ${p.nearest})`}`);
    process.exitCode = 1;
  }
}
if (!values.update && !values.template && !values.card) say(`Use --update, --template=<${TEMPLATES.map((t) => t.id).join('|')}|all> or --card=<file>. Blocks: ${Object.keys(BLOCKS).join(', ')}`);
