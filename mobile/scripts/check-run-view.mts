// Offline tests for src/live/runView.ts, the data of a running agent's read-only page (ports of the web's
// PublicRunTables runActivity and orderLabel, runFunding, carrySpot and the chart levels).
// Run: node --test scripts/check-run-view.mts
import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  carryActive,
  carrySince,
  orderLabel,
  pastRunStart,
  runActivity,
  runFillMarks,
  runFunding,
  runLevels,
  runOrders,
  runPosition,
  spotLeg,
  swapInPrice,
  type RunLike,
} from '../src/live/runView.ts'

const dca: RunLike = {
  strategyId: 'futures-dca',
  market: 'BTC',
  state: 'running',
  startedAt: '2026-12-11T10:11:00Z',
  side: 'long',
  dca: {
    side: 'long',
    roundPhase: 'open',
    basisPrice: '48313',
    takeProfitPrice: '48893',
    stopLossPrice: '39617',
    adds: [
      { k: 1, price: '47992', filled: true },
      { k: 2, price: '47500' },
    ],
    rounds: [{ roundNo: 4, openSignature: 'sigR4' }],
  },
}
const fill = (
  time: string,
  side: string,
  price: string,
  extra: Record<string, unknown> = {},
  signature: string | null = null,
  symbol = 'BTC',
) => ({
  symbol,
  time,
  signature,
  fields: { side, size: '0.0002', price, fee: '0.00048', realizedPnl: '0', liquidity: 'maker', ...extra },
})

test('runActivity: events and fills of the run, newest first, labelled from the plan', () => {
  const rows = runActivity(
    dca,
    [
      { t: '2026-12-11T10:11:30Z', kind: 'deployed', text: 'Deployed: deposited 20 USDC.', signature: 'sigDeploy' },
      { t: '2026-12-13T09:00:00Z', kind: 'held', text: 'Waiting for Phoenix data.' },
      { t: '2026-12-13T08:59:00Z', kind: 'held', text: 'Waiting for Phoenix data.' },
    ],
    [
      fill('2026-12-13T10:05:36Z', 'buy', '47992'),
      fill('2026-12-13T05:03:42Z', 'buy', '48473', { liquidity: 'taker' }, 'sigR4'),
      fill('2026-12-13T05:00:00Z', 'sell', '48522', { realizedPnl: '0.33' }),
      fill('2026-12-11T10:11:30Z', 'buy', '46966', {}, 'sigDeploy'),
      fill('2026-12-10T10:00:00Z', 'buy', '46000'),
      fill('2026-12-13T10:00:00Z', 'buy', '200', {}, null, 'SOL'),
    ],
  )
  assert.deepEqual(
    rows.map((r) => r.label),
    ['DCA add 1', 'Held', 'Round 4 open', 'Close', 'Deployed'],
  )
  const held = rows[1]
  assert.ok(held.type === 'event' && held.repeats === 2, 'repeated holds collapse')
  const close = rows[3]
  assert.ok(close.type === 'fill' && close.realized === 0.33 && close.side === 'sell')
})

test('orderLabel and runOrders: the plan names each resting order', () => {
  assert.equal(orderLabel(dca, { price: '47500' }), 'DCA add 2')
  assert.equal(orderLabel(dca, { price: '48893' }), 'Take profit')
  const grid: RunLike = {
    strategyId: 'grid',
    market: 'HYPE',
    state: 'running',
    range: { lowerPrice: '46', upperPrice: '76', gridCount: 16 },
  }
  assert.equal(orderLabel(grid, { price: '60' }), 'Grid level')
  assert.equal(orderLabel(grid, { price: '90', reduceOnly: true }), 'Reduce only')
  const snap = {
    positions: [
      {
        symbol: 'BTC',
        side: 'long',
        size: '0.0006',
        entryPrice: '48313',
        markPrice: '47902',
        unrealizedPnlMicro: '-246400',
        liquidationPrice: '13462',
        leverage: '1.38',
      },
    ],
    orders: [
      { symbol: 'BTC', side: 'buy', price: '47000', size: '0.0002' },
      { symbol: 'BTC-PERP', side: 'buy', price: '47500', size: '0.0002' },
      { symbol: 'SOL', side: 'buy', price: '50', size: '1' },
    ],
  }
  assert.deepEqual(
    runOrders(snap, 'BTC')?.map((o) => o.price),
    ['47500', '47000'],
  )
  assert.equal(runOrders({ positions: [] }, 'BTC'), null, 'no orders read is not an empty list')
  assert.equal(runPosition(snap, 'BTC')?.liquidationPrice, '13462')
  assert.equal(runPosition(snap, 'ETH'), null)
})

test('runFunding: the market inside the run window, newest first, with its sum', () => {
  const page = {
    items: [
      { symbol: 'BTC', text: '', time: '2026-12-13T14:00:00Z', signature: null, fields: { payment: '-0.000264' } },
      { symbol: 'BTC', text: '', time: '2026-12-13T13:00:00Z', signature: null, fields: { payment: '0.001' } },
      { symbol: 'SOL', text: '', time: '2026-12-13T13:00:00Z', signature: null, fields: { payment: '5' } },
      { symbol: 'BTC', text: '', time: '2026-12-10T13:00:00Z', signature: null, fields: { payment: '9' } },
    ],
    nextCursor: 'x',
  }
  const f = runFunding([page, page], dca, true)
  assert.equal(f.rows.length, 2, 'other markets, rows before the start and duplicates are left out')
  assert.ok(Math.abs(f.total - 0.000736) < 1e-12)
  assert.ok(Math.abs(f.received - 0.001) < 1e-12 && Math.abs(f.paid + 0.000264) < 1e-12)
  assert.equal(pastRunStart(page, dca.startedAt), true)
  assert.equal(pastRunStart({ items: page.items.slice(0, 2), nextCursor: null }, dca.startedAt), false)
})

test('the Arbitrage spot leg: active legs only, entry from the newest swap in', () => {
  const carry: RunLike = {
    strategyId: 'neutral-carry',
    market: 'ETH',
    state: 'held',
    startedAt: '2026-12-07T10:00:00Z',
    swap: { phase: 'hedged', remaining: '0.01087709' },
  }
  assert.equal(carryActive(carry), true)
  const entry = swapInPrice([
    { t: '2026-12-07T10:01:00Z', kind: 'swapped', text: 'Swapped 16.00 USDC for 0.01087709 wETH of spot collateral.' },
    { t: '2026-12-06T10:01:00Z', kind: 'swapped', text: 'Swapped 10.00 USDC for 0.01 wETH of spot collateral.' },
    { t: '2026-12-08T10:01:00Z', kind: 'swapped', text: 'Swapped 0.01 wETH back to USDC.' },
  ])
  assert.ok(entry !== null && Math.abs(entry - 16 / 0.01087709) < 1e-9)
  assert.deepEqual(spotLeg(carry, entry), { symbol: 'wETH', size: 0.01087709, entry })
  assert.deepEqual(spotLeg(carry, null), { symbol: 'wETH', size: 0.01087709, entry: null })
  assert.equal(spotLeg({ ...carry, swap: { remaining: '0.01', receiptMismatch: true } }, entry), null)
  const regime: RunLike = {
    strategyId: 'regime',
    market: 'SOL',
    state: 'running',
    startedAt: '2026-12-01T00:00:00Z',
    regime: { mode: 'grid' },
    swap: { remaining: '0.2' },
  }
  assert.equal(spotLeg(regime, 100), null, 'Smart Switch holds a leg only in its Arbitrage mode')
  const switched = { ...regime, regime: { mode: 'carry', lastSwitch: { to: 'carry', at: '2026-12-08T04:00:00Z' } } }
  assert.equal(carrySince(switched), '2026-12-08T04:00:00Z')
  assert.equal(spotLeg(switched, 100)?.symbol, 'SOL')
})

test('runLevels: each strategy draws its own plan; an ended run draws nothing', () => {
  const pos = {
    symbol: 'BTC',
    side: 'long',
    size: '0.0006',
    entryPrice: '48313',
    markPrice: '47902',
    unrealizedPnlMicro: '0',
    liquidationPrice: '13462',
    leverage: '1.4',
  }
  assert.deepEqual(
    runLevels(dca, pos, [], null).map((l) => l.title),
    ['Avg', 'DCA 1', 'DCA 2', 'TP', 'SL', 'Liq'],
  )
  const grid: RunLike = {
    strategyId: 'grid',
    market: 'HYPE',
    state: 'running',
    range: { lowerPrice: '46', upperPrice: '76', gridCount: 16 },
  }
  const orders = [
    { symbol: 'HYPE', side: 'buy', price: '58', size: '0.02' },
    { symbol: 'HYPE', side: 'sell', price: '64', size: '0.02' },
  ]
  assert.deepEqual(
    runLevels(grid, null, orders, null).map((l) => l.title),
    ['Lower', 'Upper', 'Buy', 'Sell'],
  )
  assert.deepEqual(runLevels({ ...grid, state: 'stopped' }, null, orders, null), [])
  const carry: RunLike = { strategyId: 'neutral-carry', market: 'ETH', state: 'running', swap: { remaining: '0.01' } }
  const short = { ...pos, symbol: 'ETH', side: 'short', entryPrice: '1480', liquidationPrice: '5200' }
  assert.deepEqual(
    runLevels(carry, short, [], 1470).map((l) => l.title),
    ['Short', 'Liq', 'Spot'],
  )
})

test('runFillMarks: this market, inside the run window, in seconds', () => {
  const marks = runFillMarks(dca, [
    fill('2026-12-13T10:05:36Z', 'buy', '47992'),
    fill('2026-12-10T10:00:00Z', 'buy', '46000'),
    fill('2026-12-13T10:00:00Z', 'sell', '200', {}, null, 'SOL'),
  ])
  assert.deepEqual(marks, [{ time: Date.parse('2026-12-13T10:05:36Z') / 1000, side: 'buy', price: 47992 }])
})

test('dcaFirstEntry: round one opening taker fill from flat, on the run side', async () => {
  const { dcaFirstEntry, dcaFirstOpen } = await import('../src/live/runView.ts')
  const run: RunLike = { strategyId: 'futures-dca', market: 'BTC', state: 'running', dca: { side: 'long', rounds: [{ roundNo: 1, openSignature: 'sig1' }, { roundNo: 2, openSignature: 'sig2' }] } }
  assert.deepEqual(dcaFirstOpen(run), { signature: 'sig1', side: 'buy' })
  const f = (sig: string, side: string, price: string, extra: Record<string, unknown> = {}) => ({ symbol: 'BTC', time: '2026-12-11T10:12:00Z', signature: sig, fields: { side, price, size: '0.0004', liquidity: 'taker', openedFromFlat: true, ...extra } })
  assert.equal(dcaFirstEntry(run, [f('sig2', 'buy', '47258'), f('sig1', 'buy', '46966')]), 46966)
  assert.equal(dcaFirstEntry(run, [f('sig1', 'buy', '46966', { liquidity: 'maker' })]), null, 'a maker fill is not the opening fill')
  assert.equal(dcaFirstEntry(run, [f('sig1', 'buy', '46966', { openedFromFlat: false })]), null)
  assert.equal(dcaFirstEntry(run, [f('sig1', 'sell', '46966')]), null, 'the other side is not the opening fill')
  assert.equal(dcaFirstEntry({ ...run, dca: { side: 'long', firstOpenSignature: 'sig9' } }, [f('sig9', 'buy', '45000')]), 45000)
  assert.equal(dcaFirstOpen({ strategyId: 'grid', market: 'SOL', state: 'running' }), null)
})
