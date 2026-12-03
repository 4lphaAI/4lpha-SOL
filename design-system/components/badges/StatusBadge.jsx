import React from "react";

const LABELS = { live: "Live", paused: "Paused", warning: "Attention", danger: "Stopped" };

/** Agent run state. The dot is the primary signal; the word is the confirmation. */
export function StatusBadge({ status = "live", label, pill, ...rest }) {
  const cls = ["fl-status", `fl-status--${status}`, pill ? "fl-status--pill" : ""].filter(Boolean).join(" ");
  return (
    <span className={cls} {...rest}>
      <span className="fl-status__dot" />
      {label || LABELS[status]}
    </span>
  );
}
