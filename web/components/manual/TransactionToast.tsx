'use client';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Operation } from '../../lib/manual/client';
import { useDemo } from '../../lib/demo/client';

/** How long a confirmation stays up before it closes by itself; the × closes it sooner. */
const AUTO_DISMISS_MS = 8000;

function title(kind: Operation['kind'], demo: boolean) {
  const what = kind === 'manual_deposit' ? 'Deposit' : kind === 'manual_withdraw' ? 'Withdrawal' : demo ? 'Order' : 'Transaction';
  return demo ? what + ' done in demo mode' : what + ' confirmed';
}

/** Mounted once per confirmed operation, independent of the selected trading panel. */
export function TransactionToast({ operation }: { operation: Operation }) {
  const [dismissed, setDismissed] = useState(false);
  const demo = useDemo().status === 'on';
  useEffect(() => {
    const t = setTimeout(() => setDismissed(true), AUTO_DISMISS_MS);
    return () => clearTimeout(t);
  }, []);
  if (dismissed || typeof document === 'undefined') return null;
  // A demo action has no transaction on Solana, so there is nothing to open on Solscan.
  const signature = demo ? undefined : operation.transactions.find(tx => tx.landed && tx.signature)?.signature ?? operation.transactions[0]?.signature;
  return createPortal(
    <div className="fl-toast fl-toast--success trade-confirmation">
      <span className="fl-toast__icon" aria-hidden="true">✓</span>
      <div><strong role="status">{title(operation.kind, demo)}</strong>
        {signature && <a href={'https://solscan.io/tx/' + signature} target="_blank" rel="noreferrer">View on Solscan</a>}
      </div>
      <button type="button" aria-label="Dismiss confirmation" title="Dismiss" onClick={() => setDismissed(true)}>×</button>
    </div>, document.body,
  );
}
