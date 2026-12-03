import React from "react";
import { Icon } from "../icons/Icon.jsx";

/** Empty state: always names the next step, never just says "nothing here". */
export function EmptyState({ icon = "wallet", title, children, action, ...rest }) {
  return (
    <div className="fl-empty" {...rest}>
      <span className="fl-empty__icon"><Icon name={icon} size={20} /></span>
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", alignItems: "center" }}>
        <span className="fl-empty__title">{title}</span>
        {children && <p className="fl-empty__body">{children}</p>}
      </div>
      {action}
    </div>
  );
}
