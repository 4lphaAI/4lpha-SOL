// Offline tests for src/live/agentRecords.ts, the pure parts of Phase B (docs/specs/mobile-owner-signing.md revision 4,
// B.3, B.5, B.6). Run: node --test scripts/check-agent-records.mts
import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  AGENT_LOCK_TEXT,
  agentResultText,
  deployBlock,
  KEEP_FAILED_TEXT,
  liveAmountBlock,
  OPEN_TEXT,
  reconcile,
  records,
  REVOKED_TEXT,
  UNSENT_TEXT,
  withdrawOpenFrom,
  type KV,
} from '../src/live/agentRecords.ts'

const OWNER = 'J47FaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaA1N'
const OP1 = 'op_11111111-1111-4111-8111-111111111111'
const OP2 = 'op_22222222-2222-4222-8222-222222222222'
const AG1 = 'ag_aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
const AG2 = 'ag_bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'

function memKV(failWrites = false): KV & { map: Map<string, string> } {
  const map = new Map<string, string>()
  return {
    map,
    getString: (k) => map.get(k),
    set: (k, v) => {
      if (failWrites) throw new Error('disk full')
      map.set(k, v)
    },
    remove: (k) => map.delete(k),
  }
}
const signedOp = (id = OP1) => ({ operationId: id, kind: 'deploy' as const, agentId: AG1, txId: 'start-1', signature: 'sig', savedAt: 1 })
const preparedOp = (id = OP1) => ({ operationId: id, kind: 'deploy' as const, agentId: AG1, phase: 'prepared' as const })
const view = (status: string, operationId = OP1) => ({ operationId, kind: 'deploy', status, transactions: [], updatedAt: '' }) as never
const notFound = Object.assign(new Error('Unknown operation.'), { code: 'not_found' })
const isNotFound = (e: unknown) => (e as { code?: unknown } | null)?.code === 'not_found'

test('a failed write stops the operation (signed and prepared records)', () => {
  const r = records(memKV(true), OWNER)
  assert.throws(() => r.pending.save(signedOp()), { message: KEEP_FAILED_TEXT })
  assert.throws(() => r.savePrepared(preparedOp()), { message: KEEP_FAILED_TEXT })
})

test('records are per owner, validated, and cleared by id', () => {
  const kv = memKV()
  const r = records(kv, OWNER)
  r.savePrepared(preparedOp(OP1))
  r.pending.save(signedOp(OP1))
  assert.equal(records(kv, 'other').pending.load(), null)
  assert.equal(r.pending.load()?.operationId, OP1)
  r.pending.clear(OP2)
  assert.equal(r.pending.load()?.operationId, OP1, 'another id leaves the record')
  assert.equal(r.loadPrepared()?.operationId, OP1)
  r.pending.clear(OP1)
  assert.equal(r.pending.load(), null)
  assert.equal(r.loadPrepared(), null, 'clearing the signed record clears its prepared record')
  kv.map.set('4lpha.agent.prepared.' + OWNER, JSON.stringify({ operationId: 'manual_x', kind: 'deploy', agentId: AG1, phase: 'prepared' }))
  assert.equal(r.loadPrepared(), null, 'a malformed record is ignored')
})

test('reconcile: a signed record still open is resumed and blocks; settled clears both', async () => {
  const r = records(memKV(), OWNER)
  r.savePrepared(preparedOp(OP1))
  r.pending.save(signedOp(OP1))
  const resumed: string[] = []
  assert.equal(await reconcile(r, async () => view('submitted'), isNotFound, (s) => resumed.push(s.operationId)), OPEN_TEXT)
  assert.deepEqual(resumed, [OP1])
  assert.equal(await reconcile(r, async () => { throw new Error('network') }, isNotFound, () => {}), OPEN_TEXT, 'a failed read keeps the lock')
  assert.equal(await reconcile(r, async () => { throw notFound }, isNotFound, () => {}), OPEN_TEXT, 'not_found never clears a signed record')
  assert.ok(r.pending.load())
  assert.equal(await reconcile(r, async () => view('confirmed'), isNotFound, () => {}), null)
  assert.equal(r.pending.load(), null)
  assert.equal(r.loadPrepared(), null)
})

test('reconcile: a prepared-only record waits for the plane, and clears on not_found or a settled status', async () => {
  const r = records(memKV(), OWNER)
  r.savePrepared(preparedOp(OP2))
  assert.equal(await reconcile(r, async () => view('awaiting_signatures', OP2), isNotFound, () => {}), UNSENT_TEXT)
  assert.equal(await reconcile(r, async () => { throw new Error('network') }, isNotFound, () => {}), UNSENT_TEXT)
  assert.equal(await reconcile(r, async () => view('expired', OP2), isNotFound, () => {}), null)
  r.savePrepared(preparedOp(OP2))
  assert.equal(await reconcile(r, async () => { throw notFound }, isNotFound, () => {}), null)
  assert.equal(r.loadPrepared(), null)
})

const account = (over: Record<string, unknown> = {}) =>
  ({ owner: OWNER, registered: true, manualLocked: false, lockedByAgentId: null, equityMicro: '0', availableMicro: '0', positions: [], orders: [], triggers: [], ...over }) as never
const balances = (sol: string, min: string) => ({ owner: OWNER, usdcMicro: '0', solLamports: sol, minSolLamportsToStart: min })

test('deployBlock: the web pre-checks in order', () => {
  assert.match(String(deployBlock(account({ registered: false }), null)), /no Phoenix account yet/)
  assert.equal(deployBlock(account({ lockedByAgentId: AG1, manualLocked: true }), null), AGENT_LOCK_TEXT)
  assert.match(String(deployBlock(account({ manualLocked: true }), null)), /still holds the trading permission/)
  assert.match(String(deployBlock(account({ positions: [{}] }), null)), /open positions, orders or triggers/)
  assert.match(String(deployBlock(account({ triggers: [{}] }), null)), /open positions, orders or triggers/)
  assert.match(String(deployBlock(account(), balances('1000', '20000000'))), /at least 0\.020 SOL/)
  assert.equal(deployBlock(account(), balances('20000000', '20000000')), null)
  assert.equal(deployBlock(account(), null), null)
})

test('withdrawOpenFrom: only the newest agent, stopped, while the account is delegated and no agent is active', () => {
  const stopped = [{ agentId: AG2, state: 'stopped' }, { agentId: AG1, state: 'stopped' }]
  assert.equal(withdrawOpenFrom(stopped, { manualLocked: true, lockedByAgentId: null }), AG2)
  assert.equal(withdrawOpenFrom(stopped, { manualLocked: false, lockedByAgentId: null }), null)
  assert.equal(withdrawOpenFrom([{ agentId: AG2, state: 'running' }], { manualLocked: true, lockedByAgentId: AG2 }), null)
  assert.equal(withdrawOpenFrom([{ agentId: AG2, state: 'stopping' }], { manualLocked: true, lockedByAgentId: AG2 }), null)
  assert.equal(withdrawOpenFrom([], { manualLocked: true, lockedByAgentId: null }), null)
})

test('agentResultText: the web words, and the revoke line', () => {
  assert.equal(agentResultText('deploy', view('confirmed')), 'Agent hired.')
  assert.match(agentResultText('withdraw', view('confirmed')), /^Withdrawn to your wallet/)
  assert.equal(agentResultText('revoke', view('confirmed')), REVOKED_TEXT)
  assert.match(agentResultText('deploy', view('expired')), /expired without landing/)
  assert.match(agentResultText('deploy', view('failed')), /failed on Solana/)
  assert.match(agentResultText('deploy', null), /do not sign again/)
})

test('liveAmountBlock: the 10 to 20 USDC live cap, in code', () => {
  assert.equal(liveAmountBlock('9999999'), 'Agents need at least 10 USDC.')
  assert.equal(liveAmountBlock('10000000'), null)
  assert.equal(liveAmountBlock('20000000'), null)
  assert.equal(liveAmountBlock('20000001'), 'Agents take at most 20 USDC.')
  assert.equal(liveAmountBlock('2000000000'), 'Agents take at most 20 USDC.')
})
