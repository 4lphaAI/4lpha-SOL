import React from "react";
import { Icon } from "../icons/Icon.jsx";

/** Provenance of an agent: audited by 4lpha, or discovered in the ERC-8004 registry. */
export function TierBadge({ tier = "verified", label, ...rest }) {
  const verified = tier === "verified";
  return (
    <span className={`fl-tier fl-tier--${verified ? "verified" : "registry"}`} {...rest}>
      <Icon name={verified ? "verified" : "identity"} size={12} />
      {label || (verified ? "Verified" : "Registry")}
    </span>
  );
}
