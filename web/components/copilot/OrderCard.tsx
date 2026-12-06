"use client";
import { Icon } from "@/components/ds/Icon";
import type { OrderBlockData } from "@/lib/copilot/order/handler";
import styles from "./OrderCard.module.css";

type Props = {
  data: OrderBlockData;
  /** "placing" while the paper order request runs. */
  pending?: boolean;
  fullAccess?: boolean;
  disabled?: boolean;
  onPlace?: () => void;
  onClose?: (positionId: string) => void;
};

function Row({ label, value, tone }: { label: string; value: string; tone?: "profit" | "loss" }) {
  return (
    <div className={styles.row}>
      <span className={styles.label}>{label}</span>
      <span className={`${styles.value}${tone ? ` ${styles[tone]}` : ""}`}>{value}</span>
    </div>
  );
}

const STATUS: Record<OrderBlockData["status"], string> = {
  draft: "Draft",
  invalid: "Needs a fix",
  filled: "Filled",
  rejected: "Not placed",
};

/** sigma.order@1: a chat order on the paper account. Every number comes from code, never from the model. */
export function OrderCard({ data, pending, fullAccess, disabled, onPlace, onClose }: Props) {
  const o = data.order;
  const sideTone = o?.side === "short" ? "loss" : "profit";
  const filledPos = data.fill ? data.account?.positions.find((p) => p.id === data.fill!.positionId) : undefined;
  return (
    <div className={styles.card} role="region" aria-label="Order">
      <div className={styles.head}>
        {o ? (
          <span className={`${styles.side} ${styles[sideTone]}`}>{o.side.toUpperCase()}</span>
        ) : (
          <Icon name="warning" size={14} />
        )}
        <span className={styles.title}>{o ? `${o.symbol}-PERP` : "Order"}</span>
        {o && <span className={styles.meta}>{o.orderType === "limit" ? "Limit" : "Market"} · {o.leverage}x</span>}
        <span className={`${styles.status} ${styles[`st_${data.status}`]}`}>{pending ? "Placing" : STATUS[data.status]}</span>
      </div>

      <p className={styles.quote}>“{data.text}”</p>

      {o && (
        <div className={styles.grid}>
          <Row label={data.status === "filled" ? "Fill price" : "Entry (est.)"} value={data.fill?.price ?? o.entryPrice} />
          <Row label="Size" value={`${o.sizeBase} ${o.symbol}`} />
          <Row label="Notional" value={`${o.notionalUsdc} USDC`} />
          <Row label="Margin" value={`${o.marginUsdc} USDC`} />
          <Row label="Liquidation (est.)" value={o.liquidationPrice} tone="loss" />
          <Row label="Fee (taker)" value={`${o.feeUsdc} USDC`} />
          {o.stopPrice && <Row label="Stop loss" value={`${o.stopPrice} · -${o.lossAtStopUsdc} USDC`} tone="loss" />}
          {o.takeProfitPrice && <Row label="Take profit" value={`${o.takeProfitPrice} · +${o.gainAtTakeProfitUsdc} USDC`} tone="profit" />}
        </div>
      )}

      {data.errors.length > 0 && (
        <ul className={styles.errors}>
          {data.errors.map((e) => (
            <li key={e.code + e.field}>
              <strong>{e.message}</strong> {e.hint}
              {e.nearestValid && <span className={styles.nearest}> Nearest valid: {e.nearestValid}</span>}
            </li>
          ))}
        </ul>
      )}

      {o && data.status === "draft" && (
        <details className={styles.readings}>
          <summary>How your words were read</summary>
          <ul>
            {o.readings.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </details>
      )}

      {data.account && (
        <div className={styles.account}>
          <Icon name="wallet" size={13} />
          Paper account: {data.account.cashUsdc} USDC free · {data.account.positions.length} open
        </div>
      )}

      <div className={styles.actions}>
        {data.status === "draft" && (
          <button type="button" className="fl-btn fl-btn--primary fl-btn--sm" disabled={disabled || pending} onClick={onPlace}>
            Place paper order
          </button>
        )}
        {data.status === "draft" && fullAccess && <span className={styles.auto}>Full access: placing on the paper account</span>}
        {filledPos && onClose && (
          <button type="button" className="fl-btn fl-btn--secondary fl-btn--sm" disabled={disabled} onClick={() => onClose(filledPos.id)}>
            Close position
          </button>
        )}
        <button type="button" className="fl-btn fl-btn--ghost fl-btn--sm" disabled title="Live orders need the plane's order builder and your Solflare signature; not connected yet.">
          Sign live in Solflare
        </button>
      </div>
      <p className={styles.note}>
        Paper trading: {data.sample ? "sample" : "live Phoenix"} prices, no real funds. Estimates until filled. Not financial advice.
      </p>
    </div>
  );
}
