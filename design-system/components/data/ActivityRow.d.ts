import React from "react";

export interface ActivityRowProps extends React.HTMLAttributes<HTMLDivElement> {
  /** What happened, in plain language: "Bought 0.42 BNB at grid level 3". */
  title: string;
  /** Optional second line with the numbers or the reason. */
  detail?: string;
  /** Relative or clock time, rendered mono. */
  time: string;
  /** Icon name for the feed variant. */
  icon?: string;
  /** Colours the node/icon: live = executed, warning = defensive action, danger = blocked. */
  tone?: "default" | "live" | "warning" | "danger";
  /** Truncated tx hash, e.g. "0x8f2a…c41". Renders a BscScan link. */
  txHash?: string;
  /** BscScan URL. */
  href?: string;
  /** Vertical rail with nodes instead of boxed icons — the run log on /my/[id]. */
  timeline?: boolean;
}

/**
 * On-chain activity row.
 * @startingPoint section="Data display" subtitle="Activity feed and run-log timeline rows" viewport="700x220"
 */
export declare function ActivityRow(props: ActivityRowProps): JSX.Element;
