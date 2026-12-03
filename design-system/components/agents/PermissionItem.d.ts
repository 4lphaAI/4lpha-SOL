import React from "react";

export interface PermissionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /** allow = the agent may do this (green tick). deny = it can never do this (red cross). info = neutral fact. */
  kind?: "allow" | "deny" | "info";
  /** The sentence. Wrap amounts and limits in <b> so they render mono. */
  children: React.ReactNode;
  /** Quieter second line — the reassurance or the mechanism. */
  note?: string;
}

/**
 * Human-readable permission line.
 * @startingPoint section="Marketplace" subtitle="Permission checklist, step indicator" viewport="700x320"
 */
export declare function PermissionItem(props: PermissionItemProps): JSX.Element;
