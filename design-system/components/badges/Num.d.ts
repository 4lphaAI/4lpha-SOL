import React from "react";

export interface NumProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Pre-formatted string ("+$1,284.30", "12.4%") or a number. */
  value: string | number;
  /** auto reads a leading +/- from the string. flat = neutral grey. */
  tone?: "auto" | "profit" | "loss" | "flat";
  /** Prefix a "+" when a numeric value is positive. */
  sign?: boolean;
  /** CSS font-size override, e.g. "var(--text-2xl)". */
  size?: string;
}

export declare function Num(props: NumProps): JSX.Element;
