import React from "react";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  /** Plain strings are used as both value and label. */
  options?: Array<string | SelectOption>;
}

export declare function Select(props: SelectProps): JSX.Element;
