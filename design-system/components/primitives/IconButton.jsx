import React from "react";

/** Square icon-only control for row actions and toolbars. */
export function IconButton({ label, size = "md", variant = "plain", children, className = "", ...rest }) {
  const cls = ["fl-iconbtn", size === "sm" ? "fl-iconbtn--sm" : "", variant === "bordered" ? "fl-iconbtn--bordered" : "", variant === "danger" ? "fl-iconbtn--danger" : "", className].filter(Boolean).join(" ");
  return (
    <button type="button" className={cls} aria-label={label} title={label} {...rest}>
      {children}
    </button>
  );
}
