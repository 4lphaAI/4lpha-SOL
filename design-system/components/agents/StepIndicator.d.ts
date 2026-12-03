import React from "react";

export interface StepIndicatorProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Step labels, e.g. ["Fund", "Permissions", "Confirm"]. */
  steps: string[];
  /** Zero-based index of the current step. */
  current?: number;
  /** Show only the active step's label — for the mobile bottom sheet. */
  compact?: boolean;
}

export declare function StepIndicator(props: StepIndicatorProps): JSX.Element;
