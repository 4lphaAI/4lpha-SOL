import React from "react";

/** Primary action. Gold is reserved for the single most important action on a screen. */
export function Button({ variant = "primary", size = "md", block, icon, iconRight, children, className = "", ...rest }) {
  const cls = ["fl-btn", `fl-btn--${variant}`, size !== "md" ? `fl-btn--${size}` : "", block ? "fl-btn--block" : "", className].filter(Boolean).join(" ");
  return (
    <button type="button" className={cls} {...rest}>
      {icon}
      {children}
      {iconRight}
    </button>
  );
}
