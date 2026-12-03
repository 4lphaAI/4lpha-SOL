export type IconName =
  | "grid-trading"
  | "lp-rebalance"
  | "yield"
  | "health-shield"
  | "wallet"
  | "activate"
  | "pause"
  | "key"
  | "revoke"
  | "live"
  | "refresh"
  | "verified"
  | "identity"
  | "payment"
  | "activity"
  | "search"
  | "filter"
  | "settings"
  | "sort"
  | "external"
  | "warning"
  | "success"
  | "info"
  | "clock"
  | "copy"
  | "chevron-right"
  | "chevron-down"
  | "close"
  | "plus"
  | "arrow-right";

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  /** Icon name from the 4lpha set. */
  name: IconName;
  /** Rendered square size in px. Default 16. */
  size?: number;
  /** Stroke width in px. Default 1.75 — do not go below 1.5. */
  strokeWidth?: number;
  /** Overrides currentColor. Prefer inheriting colour from the parent. */
  color?: string;
  /** Accessible label. Omit for decorative icons. */
  title?: string;
}

export declare function Icon(props: IconProps): JSX.Element;
export declare const iconNames: IconName[];
