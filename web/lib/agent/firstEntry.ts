import type { AgentView } from './types';

export interface DcaFirstOpen {
  owner: string;
  market: string;
  side: 'buy' | 'sell';
  signature: string;
}

export function dcaFirstOpen(a: AgentView): DcaFirstOpen | undefined {
  const dca = a.dca;
  const signature = dca?.rounds?.find(r => r.roundNo === 1)?.openSignature ?? dca?.firstOpenSignature;
  if (!signature || !dca || !['short', 'long'].includes(dca.side)) return;
  return { owner: a.owner, market: a.market.replace(/-PERP$/i, '').toUpperCase(), signature, side: dca.side === 'short' ? 'sell' : 'buy' };
}

interface HistoryFill {
  symbol: string;
  signature: string | null;
  fields: { side?: string; liquidity?: string; openedFromFlat?: boolean; price?: string | number };
}

/** The fill that changed the position from zero in round one's opening transaction. */
export async function readFirstEntry(open: DcaFirstOpen, signal: AbortSignal, read = fetch): Promise<number | null> {
  const params = new URLSearchParams({ owner: open.owner, part: 'trades', market: open.market });
  const seen = new Set<string>();
  do {
    const response = await read('/api/account?' + params, { signal, cache: 'no-store' });
    if (!response.ok) throw Error('First fill unavailable');
    const { data } = await response.json() as { data: { items: HistoryFill[]; nextCursor: string | null } };
    for (const fill of data.items) {
      if (fill.signature !== open.signature || fill.symbol.toUpperCase() !== open.market || fill.fields.side !== open.side ||
          fill.fields.liquidity !== 'taker' || fill.fields.openedFromFlat !== true) continue;
      const price = Number(fill.fields.price);
      return Number.isFinite(price) && price > 0 ? price : null;
    }
    if (!data.nextCursor || seen.has(data.nextCursor)) return null;
    seen.add(data.nextCursor);
    params.set('cursor', data.nextCursor);
  } while (seen.size < 50);
  return null;
}
