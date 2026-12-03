import React from "react";

/** Checkbox with a sentence label. `locked` shows a permission the user cannot switch off. */
export function Checkbox({ checked, locked, onChange, children, ...rest }) {
  const on = locked ? true : checked;
  const cls = ["fl-check", on ? "fl-check--checked" : "", locked ? "fl-check--locked" : ""].filter(Boolean).join(" ");
  return (
    <label className={cls} {...rest}>
      <span className="fl-check__box">{on && <svg width="11" height="9" viewBox="0 0 12 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1.5 5.2L4.5 8.2L10.5 1.5" /></svg>}</span>
      <span>{children}</span>
      <input type="checkbox" checked={!!on} disabled={locked} onChange={(e) => onChange && onChange(e.target.checked)} style={{ position: "absolute", opacity: 0, width: 0, height: 0 }} />
    </label>
  );
}
