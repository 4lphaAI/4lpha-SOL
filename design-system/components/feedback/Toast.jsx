import React from "react";
import { Icon } from "../icons/Icon.jsx";

const ICONS = { success: "success", warning: "warning", danger: "warning", info: "info" };

/** Short confirmation of something that happened on-chain. */
export function Toast({ tone = "success", title, detail, action, onClose, ...rest }) {
  return (
    <div className={`fl-toast fl-toast--${tone}`} role="status" {...rest}>
      <span className="fl-toast__icon"><Icon name={ICONS[tone]} size={16} /></span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="fl-toast__title">{title}</div>
        {detail && <div className="fl-toast__detail">{detail}</div>}
      </div>
      {action}
      {onClose && (
        <button type="button" className="fl-iconbtn fl-iconbtn--sm" aria-label="Dismiss" onClick={onClose}><Icon name="close" size={13} /></button>
      )}
    </div>
  );
}
