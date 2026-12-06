import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { AccountAgents, type AccountTab } from '../components/account/AccountAgents';
import type { AgentView } from '../lib/agent/types';
import { snapshot } from '../lib/account/phoenix';

const panel = vi.hoisted(() => ({ agents: [] as AgentView[], activity: {}, disabled: false, issue: null }));
vi.mock('../lib/agent/GridAgent', () => ({ agentActions: () => [], useAccountAgentRows: () => panel }));
vi.mock('../lib/wallet/WalletProvider', () => ({ useWallet: () => ({}), shortAddress: (s: string) => s }));
const owner = 'owner';
const account = snapshot({ authority: owner, traderKey: 'main', traderPdaIndex: 0, traderSubaccountIndex: 0, state: 'active',
  riskState: 'healthy', portfolioValue: '80', collateralBalance: '70', positions: [{ symbol: 'SOL', positionSize: '2', positionValue: '120',
    entryPrice: '55', unrealizedPnl: '10', liquidationPrice: '15', takeProfitPrice: '65' }] }, owner, 'main');
const screen = (tab: AccountTab) => renderToStaticMarkup(<AccountAgents owner={owner} snapshot={account} tab={tab} setTab={() => {}}/>);
it('shows the Trade positions table before the empty agent message', () => {
  panel.agents = [];
  const html = screen('positions');
  expect(html.match(/aria-pressed=/g)).toHaveLength(6);
  expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
  expect(screen('running')).not.toContain('Position value');
  expect(html.indexOf('acct-table')).toBeLessThan(html.indexOf('No running agents'));
  expect(html).toContain('Position value');
  expect(html).toContain('href="/trade/sol/manual"');
  expect(html).toContain('65.00');
  expect(html).not.toContain('Close</button>');
});
it('keeps a finished run tied to its own valuation and stop time', () => {
  const run: AgentView = { agentId: 'first', owner, agentKey: 'delegate', strategyId: 'grid', market: 'SOL', preset: null, state: 'stopped',
    heldReason: null, params: {}, startedAt: '2026-12-01T00:00:00Z', stoppedAt: '2026-12-02T03:00:00Z', depositedMicro: '10000000',
    equityMicro: '11000000', pnlMicro: '1000000', finalEquity: true, positions: [], asOf: '2026-12-03T00:00:00Z' };
  panel.agents = [run, { ...run, market: 'HYPE', agentId: 'second', pnlMicro: '-1000000', equityMicro: '9000000' }];
  const html = screen('history');
  for (const value of ['11.00 USDC', '9.00 USDC', '+1.00 USDC', '-1.00 USDC', '1d 3h']) expect(html).toContain(value);
  expect(html).toContain('grid-agents-table');
  expect(html).toContain('href="/deploy/grid?market=SOL">SOL-PERP</a>');
  expect(html).toContain('href="/deploy/grid?market=HYPE">HYPE-PERP</a>');
  expect(html).not.toContain('Position value');
});
