import React from "react";
import { Icon } from "../icons/Icon.jsx";
import { IconButton } from "../primitives/IconButton.jsx";

/** Centred modal on desktop; pass `sheet` for the mobile bottom-sheet form of the same content. */
export function Modal({ open = true, sheet, title, header, onClose, footer, children, width, ...rest }) {
  if (!open) return null;
  return (
    <div className={`fl-scrim${sheet ? " fl-scrim--sheet" : ""}`} onClick={onClose}>
      <div className="fl-modal" style={width ? { maxWidth: width } : undefined} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} {...rest}>
        {sheet && <div className="fl-sheet__grip" />}
        <div className="fl-modal__head">
          {header || <span className="fl-modal__title">{title}</span>}
          {onClose && <IconButton label="Close" onClick={onClose}><Icon name="close" size={16} /></IconButton>}
        </div>
        <div className="fl-modal__body">{children}</div>
        {footer && <div className="fl-modal__foot">{footer}</div>}
      </div>
    </div>
  );
}
