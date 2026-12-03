import React from "react";

export interface ChartFrameProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Chart title, e.g. "Cumulative PnL". */
  title?: string;
  /** Headline value shown under the title, pre-formatted. */
  value?: string;
  valueTone?: "flat" | "profit" | "loss";
  /** Right side of the header — usually a SegmentedToggle of ranges. */
  right?: React.ReactNode;
  /** Numeric series; drawn as a 1.5px line with a faint gold area fill. */
  series?: number[];
  /** Plot height in px. Default 160. */
  height?: number;
  /** Axis labels spread across the bottom, e.g. ["12 Jun", "…", "Today"]. */
  axis?: string[];
  /** Degraded-data footer sentence, e.g. "Data as of 5 min ago — BscScan indexer lagging." */
  stale?: React.ReactNode;
  /** Line colour override; defaults to gold. Use a category colour on category pages. */
  color?: string;
  /** Custom plot content instead of `series`. */
  children?: React.ReactNode;
}

export declare function ChartFrame(props: ChartFrameProps): JSX.Element;
