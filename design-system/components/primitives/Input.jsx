import React from "react";

/** Labelled text input. Numeric values get mono so they line up with the metrics they map to. */
export function Input({ label, hint, error, prefix, suffix, icon, mono, id, className = "", ...rest }) {
  const inputId = id || (label ? `fl-${label.replace(/\W+/g, "-").toLowerCase()}` : undefined);
  const cls = ["fl-input", mono ? "fl-input--mono" : "", error ? "fl-input--invalid" : "", prefix || icon ? "fl-input--with-prefix" : "", suffix ? "fl-input--with-suffix" : "", className].filter(Boolean).join(" ");
  return (
    <div className="fl-field">
      {label && <label className="fl-field__label" htmlFor={inputId}>{label}</label>}
      <div className="fl-input-wrap">
        {prefix && <span className="fl-input__affix fl-input__affix--prefix">{prefix}</span>}
        {icon && <span className="fl-input__icon">{icon}</span>}
        <input id={inputId} className={cls} {...rest} />
        {suffix && <span className="fl-input__affix fl-input__affix--suffix">{suffix}</span>}
      </div>
      {(error || hint) && <span className={`fl-field__hint${error ? " fl-field__hint--error" : ""}`}>{error || hint}</span>}
    </div>
  );
}
