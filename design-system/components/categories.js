/** The five agent categories. Colour, icon and headline-metric label are fixed per category. */
export const CATEGORIES = {
  grid: { id: "grid", label: "Grid Agent", icon: "grid-trading", color: "var(--cat-grid)", tint: "var(--cat-grid-tint)", metricLabel: "30d PnL" },
  trading: { id: "trading", label: "Trading Agent", icon: "yield", color: "var(--cat-yield)", tint: "var(--cat-yield-tint)", metricLabel: "30d PnL" },
  lp: { id: "lp", label: "LP Agent", icon: "lp-rebalance", color: "var(--cat-lp)", tint: "var(--cat-lp-tint)", metricLabel: "Fees earned vs IL" },
  health: { id: "health", label: "Lending Agent", icon: "health-shield", color: "var(--cat-health)", tint: "var(--cat-health-tint)", metricLabel: "Positions saved" },
};

export const CATEGORY_LIST = Object.values(CATEGORIES);

export function category(id) {
  return CATEGORIES[id] || CATEGORIES.grid;
}

/** Capitalized alias so the compiled bundle exposes it. */
export const Category = category;
