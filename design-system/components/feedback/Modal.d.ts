import React from "react";

export interface ModalProps extends React.HTMLAttributes<HTMLDivElement> {
  open?: boolean;
  /** Dock to the bottom of the viewport as a sheet — the mobile form of the hire flow. */
  sheet?: boolean;
  /** Plain title text. */
  title?: string;
  /** Replaces the title with custom header content, e.g. a StepIndicator. */
  header?: React.ReactNode;
  onClose?: () => void;
  /** Footer actions, laid out left-to-right; the primary button goes last. */
  footer?: React.ReactNode;
  /** CSS max-width override. Default 480px. */
  width?: string;
  children?: React.ReactNode;
}

export declare function Modal(props: ModalProps): JSX.Element;
