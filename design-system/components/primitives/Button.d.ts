import React from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary = gold, one per screen. secondary = bordered. ghost = toolbar. danger = revoke/destructive. */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  /** sm = 28px (inside rows), md = 34px (default), lg = 40px (hire CTA, modal footer). */
  size?: "sm" | "md" | "lg";
  /** Fill the container width — used in the hire modal footer and mobile sheets. */
  block?: boolean;
  /** Leading <Icon/>. */
  icon?: React.ReactNode;
  /** Trailing <Icon/> — chevron or external-link only. */
  iconRight?: React.ReactNode;
  children?: React.ReactNode;
}

export declare function Button(props: ButtonProps): JSX.Element;
