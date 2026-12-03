import React from "react";

export interface SkeletonProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** CSS width. Default "100%". */
  w?: string | number;
  /** CSS height in px. Default 12. */
  h?: string | number;
  radius?: string;
}

/**
 * Loading placeholders.
 * @startingPoint section="Data display" subtitle="Card-grid and metric loading skeletons" viewport="700x260"
 */
export declare function Skeleton(props: SkeletonProps): JSX.Element;
export declare function SkeletonCard(props: React.HTMLAttributes<HTMLDivElement>): JSX.Element;
export declare function SkeletonMetric(props: React.HTMLAttributes<HTMLDivElement>): JSX.Element;
