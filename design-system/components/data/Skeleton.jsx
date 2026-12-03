import React from "react";

/** Loading placeholder. Mirrors the shape of the content it replaces. */
export function Skeleton({ w = "100%", h = 12, radius = "var(--radius-xs)", style, ...rest }) {
  return <span className="fl-skel" style={{ display: "block", width: w, height: h, borderRadius: radius, ...style }} {...rest} />;
}

/** Agent-card-shaped skeleton for the marketplace grid. */
export function SkeletonCard({ ...rest }) {
  return (
    <div className="fl-skel--card" {...rest}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <Skeleton w={32} h={32} radius="var(--radius-sm)" />
        <Skeleton w={54} h={20} radius="var(--radius-pill)" />
      </div>
      <Skeleton w="62%" h={14} />
      <Skeleton w="100%" h={10} />
      <Skeleton w="78%" h={10} />
      <Skeleton w="100%" h={58} radius="var(--radius-sm)" />
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginTop: 4 }}>
        <Skeleton w={80} h={16} />
        <Skeleton w={92} h={28} radius="var(--radius-sm)" />
      </div>
    </div>
  );
}

/** Metric-tile-shaped skeleton. */
export function SkeletonMetric({ ...rest }) {
  return (
    <div className="fl-skel--card" style={{ gap: "var(--space-4)" }} {...rest}>
      <Skeleton w={92} h={9} />
      <Skeleton w={132} h={24} />
      <Skeleton w={70} h={9} />
    </div>
  );
}
