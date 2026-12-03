import React from "react";

export interface SegmentedOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
}

export interface SegmentedToggleProps {
  /** 2–3 options. More than 3 belongs in a Select. */
  options: Array<string | SegmentedOption>;
  value: string;
  onChange?: (value: string) => void;
  /** Gold-fill the active option — reserve for the Live / Paper mode switch. */
  accent?: boolean;
}

export declare function SegmentedToggle(props: SegmentedToggleProps): JSX.Element;
