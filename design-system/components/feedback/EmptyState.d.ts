import React from "react";

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Icon name from the 4lpha set. */
  icon?: string;
  /** One short line stating the situation. */
  title: string;
  /** One or two sentences telling the user what to do. */
  children?: React.ReactNode;
  /** A single primary Button pointing at that next step. */
  action?: React.ReactNode;
}

export declare function EmptyState(props: EmptyStateProps): JSX.Element;
