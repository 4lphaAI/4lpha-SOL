import React from "react";

export interface MetricTileProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Short uppercase label, e.g. "TOTAL DELEGATED". */
  label: string;
  /** Pre-formatted value string. */
  value: string | number;
  /** Colour of the value. Capital and counts stay flat. */
  tone?: "flat" | "profit" | "loss";
  /** Secondary change value, e.g. "+4.1%". */
  delta?: string;
  deltaTone?: "auto" | "profit" | "loss" | "flat";
  /** Trailing context, e.g. "last 30 days" or "data as of 5 min ago". */
  note?: string;
  /** Small leading <Icon/> in the label row. */
  icon?: React.ReactNode;
  size?: "sm" | "md";
  /** Drop the card border/background — for metrics already inside a card. */
  plain?: boolean;
}

export declare function MetricTile(props: MetricTileProps): JSX.Element;
