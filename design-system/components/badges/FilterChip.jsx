import React from "react";
import { category } from "../categories.js";

/** Marketplace filter chip. `categoryId` adds the category dot; omit it for "All". */
export function FilterChip({ label, categoryId, count, active, onClick, ...rest }) {
  const cat = categoryId ? category(categoryId) : null;
  return (
    <button type="button" aria-pressed={!!active} className={`fl-chip${active ? " fl-chip--active" : ""}`} onClick={onClick} {...rest}>
      {cat && <span className="fl-chip__dot" style={{ background: cat.color }} />}
      {label || (cat ? cat.label : "All")}
      {count != null && <span className="fl-chip__count">{count}</span>}
    </button>
  );
}
