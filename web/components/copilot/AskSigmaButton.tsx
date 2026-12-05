"use client";
import { useRef, useState } from "react";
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
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={className ?? "fl-btn fl-btn--secondary"}
        style={style}
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close Sigma panel" : label}
        data-testid="ask-sigma-btn"
      >
        {open ? (
          <Icon name="close" size={14} />
        ) : (
          <>
            <Icon name="spark" size={14} />
            {label}
          </>
        )}
      </button>
      <CopilotPanel
        open={open}
        context={context}
        onClose={() => setOpen(false)}
        triggerRef={triggerRef}
      />
    </>
  );
}
