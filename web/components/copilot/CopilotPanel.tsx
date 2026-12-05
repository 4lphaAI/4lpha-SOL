"use client";
import { useEffect, useRef, useState } from "react";
import { Copilot } from "./Copilot";
import { Icon } from "@/components/ds/Icon";
import styles from "./CopilotPanel.module.css";

export type CopilotPanelContext = {
  page: "home" | "strategy" | "dashboard";
  strategyId?: string;
  market?: string;
};

function buildInitialQuestion(ctx: CopilotPanelContext): string {
  if (ctx.page === "strategy" && ctx.strategyId) {
    const name = ctx.strategyId === "neutral-carry" ? "Neutral Carry" : ctx.strategyId === "grid" ? "Grid" : "Regime Switch";
    return ctx.market ? `Tell me about ${name} on ${ctx.market}` : `Tell me about ${name}`;
  }
  if (ctx.page === "dashboard") return "How is my agent doing?";
  return "";
}

type Props = {
  open: boolean;
  context: CopilotPanelContext;
  onClose: () => void;
};

export function CopilotPanel({ open, context, onClose }: Props) {
  const [sessionId] = useState(() => crypto.randomUUID());
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      panelRef.current?.focus();
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  return (
    <>
      <div className={styles.scrim} onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        className={styles.panel}
        role="complementary"
        aria-label="Sigma copilot panel"
        tabIndex={-1}
        data-testid="copilot-panel"
      >
        <div className={styles.header}>
          <span className={styles.title}>
            <Icon name="spark" size={14} />
            Sigma
          </span>
          <button
            type="button"
            className="sw-iconbtn"
            aria-label="Close Sigma panel"
            onClick={onClose}
            data-testid="copilot-panel-close"
          >
            <Icon name="close" size={15} />
          </button>
        </div>
        <div className={styles.body}>
          <Copilot
            sessionId={sessionId}
            initialQuestion={buildInitialQuestion(context)}
            sample
          />
        </div>
      </div>
    </>
  );
}
