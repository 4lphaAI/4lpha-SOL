import React from "react";

/** Two-to-three option segmented control. Powers the Live / Paper switch and range pickers. */
export function SegmentedToggle({ options = [], value, onChange, accent, ...rest }) {
  return (
    <div className="fl-seg" role="tablist" {...rest}>
      {options.map((o) => {
        const opt = typeof o === "string" ? { value: o, label: o } : o;
        const active = opt.value === value;
        const cls = ["fl-seg__opt", active ? "fl-seg__opt--active" : "", active && accent ? "fl-seg__opt--accent" : ""].filter(Boolean).join(" ");
        return (
          <button key={opt.value} type="button" role="tab" data-seg={opt.value} aria-selected={active} className={cls} onClick={() => onChange && onChange(opt.value)}>
            {opt.icon}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
