"use client";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ds/Icon";
import styles from "./DeployCard.module.css";

export type DeployBlockData = {
  strategyId: string;
  strategyName: string;
  market: string;
  operationId?: string | null;
};

type OperationStatus = "pending" | "confirming" | "confirmed" | "failed" | "unknown";

type OperationState = {
  status: OperationStatus;
  txSignature?: string | null;
  note?: string;
};

const STATUS_LABEL: Record<OperationStatus, string> = {
  pending: "Waiting",
  confirming: "Confirming on-chain",
  confirmed: "Deployed",
  failed: "Failed",
  unknown: "Unknown",
};

async function fetchOperationStatus(operationId: string): Promise<OperationState> {
  try {
    const res = await fetch(`/api/plane/v1/operations/${encodeURIComponent(operationId)}`);
    if (!res.ok) return { status: "unknown" };
    const json = (await res.json()) as { data?: { status?: string; txSignature?: string | null; note?: string } };
    const raw = json.data?.status ?? "unknown";
    const status: OperationStatus = ["pending", "confirming", "confirmed", "failed"].includes(raw)
      ? (raw as OperationStatus)
      : "unknown";
    return { status, txSignature: json.data?.txSignature, note: json.data?.note };
  } catch {
    return { status: "unknown" };
  }
}

function statusIcon(s: OperationStatus): string {
  if (s === "confirmed") return "success";
  if (s === "failed") return "warning";
  return "refresh";
}

type OpFetchState = { loaded: false } | { loaded: true; op: OperationState };

export function DeployCard({ data }: { data: DeployBlockData }) {
  const [fetchState, setFetchState] = useState<OpFetchState>({ loaded: false });

  useEffect(() => {
    if (!data.operationId) return;
    fetchOperationStatus(data.operationId).then((s) => {
      setFetchState({ loaded: true, op: s });
    }).catch(() => {
      setFetchState({ loaded: true, op: { status: "unknown" } });
    });
  }, [data.operationId]);

  const deployHref = data.strategyId === "neutral-carry" || data.strategyId === "grid" || data.strategyId === "regime-switch"
    ? `/deploy/${encodeURIComponent(data.strategyId)}`
    : `/hire/fund`;

  const loading = !!data.operationId && !fetchState.loaded;
  const op = fetchState.loaded ? fetchState.op : null;
  const spin = loading || op?.status === "pending" || op?.status === "confirming";
  const statusLabel = loading ? "Checking status" : (op ? STATUS_LABEL[op.status] : null);

  return (
    <div className={styles.card} role="region" aria-label={`Deploy ${data.strategyName}`}>
      <div className={styles.head}>
        <span className={styles.glyph}>
          <Icon name="activate" size={16} />
        </span>
        <div className={styles.info}>
          <span className={styles.name}>{data.strategyName}</span>
          <span className={styles.market}>{data.market}-PERP</span>
        </div>
        {statusLabel && (
          <span className={`${styles.badge} ${op?.status === "confirmed" ? styles.badgeOk : op?.status === "failed" ? styles.badgeErr : styles.badgePending}`} aria-live="polite">
            <Icon name={statusIcon(op?.status ?? "pending")} size={12} className={spin ? styles.spin : undefined} />
            {statusLabel}
          </span>
        )}
      </div>
      <a
        href={deployHref}
        className="fl-btn fl-btn--primary"
        style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", textDecoration: "none" }}
      >
        Configure and deploy
        <Icon name="arrow-right" size={14} />
      </a>
      <p className={styles.note}>You review permissions and sign every transaction. Only your wallet can withdraw.</p>
    </div>
  );
}
