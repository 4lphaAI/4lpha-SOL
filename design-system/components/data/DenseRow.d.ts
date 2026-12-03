import React from "react";

export interface DenseRowProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string;
  categoryId: "grid" | "lp" | "yield" | "health";
  status?: "live" | "paused" | "warning" | "danger";
  /** Category-contextual sentence: what the agent is doing right now. */
  statusLine: string;
  /** Pre-formatted PnL string. */
  value: string;
  valueTone?: "auto" | "profit" | "loss" | "flat";
  /** Small line under the value, e.g. "since 12 Jun". */
  valueSub?: string;
  /** Always-visible Pause / Revoke buttons. */
  actions?: React.ReactNode;
  /** Amber row treatment — the agent is actively handling a risk event. */
  warning?: boolean;
}

export interface DenseRowHeaderProps {
  columns?: string[];
}

export declare function DenseRow(props: DenseRowProps): JSX.Element;
export declare function DenseRowHeader(props: DenseRowHeaderProps): JSX.Element;
