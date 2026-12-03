import React from "react";
import { Icon } from "../icons/Icon.jsx";

const MARK = { allow: "success", deny: "close", info: "info" };

/** A permission written as a sentence a non-crypto user can check. Never shows a hex address. */
export function PermissionItem({ kind = "allow", children, note, ...rest }) {
  return (
    <div className="fl-perm" {...rest}>
      <span className={`fl-perm__mark fl-perm__mark--${kind}`}><Icon name={MARK[kind]} size={13} /></span>
      <div>
        <div className="fl-perm__text">{children}</div>
        {note && <div className="fl-perm__note">{note}</div>}
      </div>
    </div>
  );
}
