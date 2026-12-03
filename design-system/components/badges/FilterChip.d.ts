import React from "react";

export interface FilterChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Defaults to the category label, or "All" when no categoryId is given. */
  label?: string;
  /** One of the four agent categories — adds the 6px category dot. */
  categoryId?: "grid" | "lp" | "yield" | "health";
  /** Agent count for this filter. */
  count?: number;
  active?: boolean;
}

export declare function FilterChip(props: FilterChipProps): JSX.Element;
