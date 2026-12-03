import React from "react";
import { Icon } from "../icons/Icon.jsx";

/** Native select with the 4lpha chevron. Used for sort controls and form pickers. */
export function Select({ label, hint, options = [], id, className = "", ...rest }) {
  const selectId = id || (label ? `fl-sel-${label.replace(/\W+/g, "-").toLowerCase()}` : undefined);
  return (
    <div className="fl-field">
      {label && <label className="fl-field__label" htmlFor={selectId}>{label}</label>}
      <div className="fl-select-wrap">
        <select id={selectId} className={`fl-select ${className}`} {...rest}>
          {options.map((o) => {
            const opt = typeof o === "string" ? { value: o, label: o } : o;
            return <option key={opt.value} value={opt.value}>{opt.label}</option>;
          })}
        </select>
        <span className="fl-select__chev"><Icon name="chevron-down" size={15} /></span>
      </div>
      {hint && <span className="fl-field__hint">{hint}</span>}
    </div>
  );
}
