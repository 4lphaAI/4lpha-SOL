"use client";
import { useEffect, useRef, useState } from "react";
import type React from "react";
import { Copilot } from "./Copilot";
import { Icon } from "@/components/ds/Icon";
import type { PetState } from "@/lib/copilot/pet";
import { SigmaPet } from "./SigmaPet";
import styles from "./CopilotPanel.module.css";

export type CopilotPanelContext = {
  page: "home" | "strategy" | "dashboard" | "agent";
  strategyId?: string;
  market?: string;
};

const ALLOWED_MARKETS = new Set(["SOL", "BTC", "ETH", "HYPE"]);
const ALLOWED_STRATEGY_IDS = new Set(["neutral-carry", "grid", "regime-switch"]);
const ALLOWED_PAGES = new Set<CopilotPanelContext["page"]>(["home", "strategy", "agent"]);

/** Sanitize raw URL param values before use in the prefill question. Any value outside the allowlist is dropped. */
export function sanitizeContext(raw: {
  page?: string | null;
  strategyId?: string | null;
  market?: string | null;
}): CopilotPanelContext {
  const rawPage = typeof raw.page === "string" ? raw.page : "";
  const page: CopilotPanelContext["page"] = ALLOWED_PAGES.has(rawPage as CopilotPanelContext["page"])
    ? (rawPage as CopilotPanelContext["page"])
    : "home";
  return {
    page,
    strategyId:
      typeof raw.strategyId === "string" && ALLOWED_STRATEGY_IDS.has(raw.strategyId)
        ? raw.strategyId
        : undefined,
    market:
      typeof raw.market === "string" && ALLOWED_MARKETS.has(raw.market)
        ? raw.market
        : undefined,
  };
}

function buildInitialQuestion(ctx: CopilotPanelContext): string {
  if (ctx.page === "strategy" && ctx.strategyId) {
    const name = ctx.strategyId === "neutral-carry" ? "Neutral Carry" : ctx.strategyId === "grid" ? "Grid" : "Regime Switch";
    return ctx.market ? `Tell me about ${name} on ${ctx.market}` : `Tell me about ${name}`;
  }
  if (ctx.page === "dashboard" || ctx.page === "agent") return "How is my agent doing?";
  return "";
}

type Props = {
  open: boolean;
  context: CopilotPanelContext;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
  onBusyChange?: (busy: boolean) => void;
  petState?: PetState;
  /** Override panel position when the launcher has been dragged. */
  anchor?: { left: number; bottom: number } | null;
  /** True on narrow screens: render as a bottom sheet instead of a floating panel. */
  mobile?: boolean;
};

export function CopilotPanel({ open, context, onClose, triggerRef, onBusyChange, petState = "idle", anchor, mobile }: Props) {
  const [sessionId] = useState(() => crypto.randomUUID());
  const panelRef = useRef<HTMLDivElement>(null);

  // `panelClosing` drives the close animation; visibility is derived from open || panelClosing.
  const [panelClosing, setPanelClosing] = useState(false);
  const panelVisible = open || panelClosing;
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Track whether panel was open on the previous render to detect open->close transitions.
  const wasOpenRef = useRef(open);

  useEffect(() => {
    const wasOpen = wasOpenRef.current;
    wasOpenRef.current = open;
    if (open) {
      clearTimeout(closeTimer.current);
      return;
    }
    // Only animate close when transitioning from open to closed.
    if (!wasOpen) return;
    setPanelClosing(true);
    closeTimer.current = setTimeout(() => setPanelClosing(false), 200);
    return () => clearTimeout(closeTimer.current);
  }, [open]);

  useEffect(() => {
    if (!panelVisible || panelClosing) return;
    panelRef.current?.focus();
  }, [panelVisible, panelClosing]);

  useEffect(() => {
    if (!panelVisible) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [panelVisible, onClose]);

  useEffect(() => {
    if (!panelVisible) return;
    const handleDown = (e: MouseEvent) => {
      if (triggerRef?.current?.contains(e.target as Node)) return;
      if (panelRef.current?.contains(e.target as Node)) return;
      onClose();
    };
    document.addEventListener("mousedown", handleDown);
    return () => document.removeEventListener("mousedown", handleDown);
  }, [panelVisible, onClose, triggerRef]);

  // Mounted on first open and kept after closing, so the chat and a running turn survive.
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  if (!mounted) return null;

  const panelStyle: React.CSSProperties | undefined =
    !mobile && anchor ? { left: `${anchor.left}px`, bottom: `${anchor.bottom}px`, right: "auto" } : undefined;

  return (
    <>
      {mobile && panelVisible && (
        <div className={styles.scrim} onClick={onClose} aria-hidden="true" />
      )}
    <div
      ref={panelRef}
      className={`${styles.panel}${mobile ? ` ${styles.panelMobile}` : ""}${panelClosing ? ` ${styles.panelClosing}` : ""}${panelVisible ? "" : ` ${styles.panelHidden}`}`}
      style={panelStyle}
      aria-hidden={!panelVisible}
      inert={!panelVisible}
      role="complementary"
      aria-label="Sigma copilot panel"
      tabIndex={-1}
      data-testid="copilot-panel"
    >
      <div className={styles.header}>
        <span className={styles.avatar}>
          <SigmaPet state={petState === "waving" ? "idle" : petState} size={40} />
        </span>
        <span className={styles.titleWrap}>
          <span className={styles.title}>Sigma</span>
          <span className={styles.status}>
            <span className={`${styles.dot}${petState === "review" ? ` ${styles.dotBusy}` : ""}`} aria-hidden="true" />
            {petState === "review" ? "Working on it" : "Your perps copilot"}
          </span>
        </span>
        <a className="sw-iconbtn" href="/copilot" aria-label="Open Sigma full screen" title="Open full screen">
          <Icon name="external" size={15} />
        </a>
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
      <div className={`${styles.body} sw--compact`}>
        <Copilot
          sessionId={sessionId}
          initialQuestion={buildInitialQuestion(context)}
          sample
          onBusyChange={onBusyChange}
        />
      </div>
    </div>
    </>
  );
}
