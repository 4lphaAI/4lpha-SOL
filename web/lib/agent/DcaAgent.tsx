"use client";
// Futures DCA's hire path on the shared DeployPanel (docs/agents-ui/README.md section 1): the plane validates the
// draft, the start is Grid's transaction shape (deposit and delegate, collateral swaps off), the review shows the
// plane's plan and the distribution of exactly this setting. Nothing here builds a number that reaches a transaction.
import { client, DeployPanel, type DeployAdapter, type DeployPanelProps } from './GridAgent';
import { DcaHireReview } from './ReviewModal';
import { pctText, usdcText } from './draft';
import type { DcaDraftInput, DcaValidation } from './types';

type DcaOk = Extract<DcaValidation, { ok: true }>;

/** The estimate rows once the plane accepted the setting (Trade ticket style: label, value, tone). */
export function dcaPlaneRows(v: DcaOk): [string, string, string?][] {
  const e = v.estimate, n = v.normalized;
  const first = e.adds[0], last = e.adds[e.adds.length - 1];
  return [
    ['Base order', e.base.qty + ' ' + n.market + (e.baseMarginMicro ? ' · ' + usdcText(e.baseMarginMicro) + ' USDC margin' : '')],
    ['Add orders', e.adds.length + (e.addMarginMicro ? ' × ' + usdcText(e.addMarginMicro) + ' USDC margin' : '')],
    ['Add prices', first && last ? first.price + ' to ' + last.price : '--'],
    ['Take profit now', e.provisionalBracket.takeProfitPrice],
    ...(e.allFilled ? [['Avg entry if all fill', e.allFilled.averagePrice] as [string, string], ['Stop if all fill', e.allFilled.stopLossPrice, 'grid-loss'] as [string, string, string]] : []),
    ['Worst loss at stop, ex. funding', usdcText(e.worstLossMicro) + ' USDC (' + pctText(e.worstLossShare) + ')', 'grid-loss'],
  ];
}

/** The smallest amount the plane accepts for this setting, from its answer, or null. */
export function dcaMinimum(v: DcaValidation | null): string | null {
  if (!v) return null;
  if (v.ok) return v.minimums.amountMicro;
  return v.errors.find((e) => e.field === 'amountMicro' && e.nearestValid)?.nearestValid ?? null;
}

/**
 * The adapter. `onValidation` hands the plane's answer to the screen (chart lines, the adds that fit). Create it once
 * per screen: the panel re-validates when the adapter changes.
 */
export function dcaAdapter(onValidation?: (v: DcaValidation | null) => void): DeployAdapter<DcaValidation> {
  return {
    testId: 'dca-deploy', label: 'Futures DCA agent', title: 'Hire Futures DCA agent', swapsEnabled: false, phoenixSession: false,
    feeRow: ['Fees', 'Taker 0.035% · maker 0.005%'],
    async validate(draft, signal) {
      const v = await client.validateDca(draft as DcaDraftInput, signal);
      if (!signal.aborted) onValidation?.(v);
      return v;
    },
    minimum: dcaMinimum,
    rows: (ok, formRows) => [...formRows, ...dcaPlaneRows(ok)],
    prepare: (ok) => client.prepareDeploy(ok.normalized),
    amountMicro: (ok) => ok.normalized.amountMicro,
    review: (ok, prepared) => <DcaHireReview v={ok} prepared={prepared} />,
  };
}

export function DcaDeployPanel({ adapter, ...props }: DeployPanelProps<DcaDraftInput> & { adapter: DeployAdapter<DcaValidation> }) {
  return <DeployPanel adapter={adapter} {...props} />;
}
