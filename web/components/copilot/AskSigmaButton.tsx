"use client";
import { useState } from "react";
import type React from "react";
import { Icon } from "@/components/ds/Icon";
import { CopilotPanel, type CopilotPanelContext } from "./CopilotPanel";

type Props = {
  context: CopilotPanelContext;
  className?: string;
  label?: string;
  style?: React.CSSProperties;
};

export function AskSigmaButton({ context, className, label = "Ask Sigma", style }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={className ?? "fl-btn fl-btn--secondary"}
        style={style}
        onClick={() => setOpen(true)}
        aria-label={label}
        data-testid="ask-sigma-btn"
      >
        <Icon name="spark" size={14} />
        {label}
      </button>
      <CopilotPanel
        open={open}
        context={context}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
