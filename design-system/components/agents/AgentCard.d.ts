import React from "react";

export interface AgentCardProps extends React.HTMLAttributes<HTMLElement> {
  name: string;
  categoryId: "grid" | "lp" | "yield" | "health";
  /** One plain-language sentence. No jargon, no ticker soup, max ~90 characters. */
  tagline: string;
  /** Protocol the agent operates on, e.g. "PancakeSwap v3", "Venus". */
  protocol?: string;
  status?: "live" | "paused" | "warning" | "danger";
  /** verified = hireable now. registry = external ERC-8004 agent; Hire becomes "View profile". */
  tier?: "verified" | "registry";
  /** Defaults to the category's canonical metric label. */
  metricLabel?: string;
  /** The ONE headline metric. Pre-formatted. */
  metricValue: string;
  metricTone?: "auto" | "profit" | "loss" | "flat";
  /** How many users currently have this agent hired. */
  hiredCount?: number;
  /** Price string, e.g. "$12" or "10% of profit". */
  price: string;
  /** Unit under the price, e.g. "per month", "performance fee". */
  priceUnit?: string;
  onHire?: () => void;
  onOpen?: () => void;
  /** Greys out Hire — agent at capacity or unavailable on this network. */
  disabled?: boolean;
  /** Who holds the funds; shown as "Custody by …". Default "altana". */
  custody?: "altana" | "agentic-wallet" | Array<"altana" | "agentic-wallet">;
}

export declare function AgentCard(props: AgentCardProps): JSX.Element;
