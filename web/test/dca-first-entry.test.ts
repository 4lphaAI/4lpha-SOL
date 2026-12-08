import { describe, expect, it, vi } from 'vitest';
import { dcaFirstOpen, readFirstEntry } from '../lib/agent/firstEntry';
import { agentCardPrices } from '../lib/agent/AgentsTable';
import { publicAgents } from '../lib/account/publicAgents';
import type { AgentView } from '../lib/agent/types';

const agent = {
  agentId: 'run', owner: 'owner', market: 'BTC', strategyId: 'futures-dca', state: 'running', agentKey: 'key',
  depositedMicro: '1000000', params: {}, dca: { roundNo: 3, roundPhase: 'active', side: 'short', basisPrice: '46795',
    adds: [], rounds: [{ roundNo: 3, openSignature: 'later' }, { roundNo: 1, openSignature: 'first' }] },
  positions: [{ symbol: 'BTC', side: 'short', size: '1', entryPrice: '46795', markPrice: '46567' }],
} as unknown as AgentView;
const fill = { symbol: 'BTC', signature: 'first', fields: { side: 'sell', liquidity: 'taker', openedFromFlat: true, price: '48001' } };
const page = (items: unknown[], nextCursor: string | null = null) => Response.json({ data: { items, nextCursor } });

describe('first entry on a Futures DCA run card', () => {
  it('ties private and public cards to round one and keeps the current mark separate', () => {
    const opening = dcaFirstOpen(agent);
    expect(opening?.signature).toBe('first');
    expect(dcaFirstOpen(publicAgents('owner', [agent])[0])).toEqual(opening);
    expect(agentCardPrices(agent, null)).toMatchObject({ entry: '--', mark: '$46,567' });
    const recorded = { ...agent, dca: { ...agent.dca!, firstEntryPrice: '48001' } };
    expect(agentCardPrices(recorded, null).entry).toBe('$48,001');
  });
  it('finds the first fill of the confirmed opening across pages, ignoring adds and other trades', async () => {
    const read = vi.fn().mockResolvedValueOnce(page([{ ...fill, signature: 'later' }, { ...fill, symbol: 'ETH' },
      { ...fill, fields: { ...fill.fields, side: 'buy' } }, { ...fill, fields: { ...fill.fields, openedFromFlat: false } }], 'older'))
      .mockResolvedValueOnce(page([fill]));
    expect(await readFirstEntry(dcaFirstOpen(agent)!, new AbortController().signal, read)).toBe(48001);
    expect(read.mock.calls[1][0]).toContain('cursor=older');
  });
  it('leaves an unverified entry unavailable, even when a later round or an average is present', async () => {
    expect(dcaFirstOpen({ ...agent, dca: { ...agent.dca!, rounds: [agent.dca!.rounds![0]] } })).toBeUndefined();
    const read = vi.fn().mockImplementation(async () => page([{ ...fill, signature: null }], 'same'));
    expect(await readFirstEntry(dcaFirstOpen(agent)!, new AbortController().signal, read)).toBeNull();
    expect(read).toHaveBeenCalledTimes(2);
  });
});
