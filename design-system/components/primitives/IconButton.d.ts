import React from "react";

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required accessible label — also used as the tooltip. */
  label: string;
  size?: "sm" | "md";
  /** plain = transparent (toolbars), bordered = hairline + surface, danger = red on hover. */
  variant?: "plain" | "bordered" | "danger";
  /** A single <Icon/>. */
  children: React.ReactNode;
}

export declare function IconButton(props: IconButtonProps): JSX.Element;
