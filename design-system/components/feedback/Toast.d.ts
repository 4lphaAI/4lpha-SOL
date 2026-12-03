import React from "react";

export interface ToastProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: "success" | "warning" | "danger" | "info";
  /** What happened, past tense, in the user's terms. */
  title: string;
  /** Optional second line with the number or the tx reference. */
  detail?: string;
  /** A single ghost Button, e.g. "View on BscScan". */
  action?: React.ReactNode;
  onClose?: () => void;
}

/**
 * Toast.
 * @startingPoint section="Feedback" subtitle="Toasts and empty states" viewport="700x300"
 */
export declare function Toast(props: ToastProps): JSX.Element;
