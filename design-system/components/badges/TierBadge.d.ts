import React from "react";

export interface TierBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** verified = audited by 4lpha (gold). registry = external ERC-8004 agent (muted grey). */
  tier?: "verified" | "registry";
  label?: string;
}

export declare function TierBadge(props: TierBadgeProps): JSX.Element;
