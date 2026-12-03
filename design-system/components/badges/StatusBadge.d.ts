import React from "react";

export interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** live = green (pulsing dot), paused = grey, warning = amber (fast pulse), danger = red. */
  status?: "live" | "paused" | "warning" | "danger";
  /** Overrides the default word — use a state sentence like "Handling risk event". */
  label?: string;
  /** Wrap in a bordered pill. Use on cards; leave bare inside dense rows. */
  pill?: boolean;
}

/**
 * Status and tier badges.
 * @startingPoint section="Data display" subtitle="Status dots, tier badges and category chips" viewport="700x180"
 */
export declare function StatusBadge(props: StatusBadgeProps): JSX.Element;
