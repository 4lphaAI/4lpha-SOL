import React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Sentence-case label above the field. */
  label?: string;
  /** Helper line under the field — plain language, no jargon. */
  hint?: string;
  /** Error message; replaces the hint and reddens the border. */
  error?: string;
  /** Static leading text, e.g. "$". */
  prefix?: React.ReactNode;
  /** Static trailing text, e.g. "USDT". */
  suffix?: React.ReactNode;
  /** Leading <Icon/> — search fields only. */
  icon?: React.ReactNode;
  /** Render the value in IBM Plex Mono with tabular figures. True for any amount, address or id. */
  mono?: boolean;
}

/**
 * 4lpha text input.
 * @startingPoint section="Controls" subtitle="Text, amount, search and select inputs" viewport="700x260"
 */
export declare function Input(props: InputProps): JSX.Element;
