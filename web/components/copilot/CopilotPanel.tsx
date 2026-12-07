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

/**
 * A market symbol shape (letters and digits, as Phoenix lists them, e.g. "SOL", "kBONK"). The copilot covers
 * every active Phoenix market; the server checks the symbol against the live market list when asked.
 */
const MARKET_SHAPE = /^[A-Za-z0-9]{1,16}$/;
// Strategy ids from docs/API.md. ("regime-switch" is the page URL, not the id.)
const ALLOWED_STRATEGY_IDS = new Set(["neutral-carry", "grid", "regime"]);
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
      typeof raw.market === "string" && MARKET_SHAPE.test(raw.market)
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

function statusLabel(ctx: CopilotPanelContext): string {
  if (ctx.page === "strategy") return "Strategy copilot";
  if (ctx.page === "agent") return "Agent copilot";
  return "Perps copilot";
}

function suggestionsFor(ctx: CopilotPanelContext): string[] {
  if (ctx.page === "strategy") return ["How does it work?", "What are the risks?", "Set this up for me"];
  if (ctx.page === "agent") return ["How is my agent doing?", "Why is it holding?", "How do I stop and withdraw?"];
  return ["Which agent fits me?", "Explain Neutral Carry", "What does Grid risk?"];
}

type Props = {
  open: boolean;
  context: CopilotPanelContext;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
  onBusyChange?: (busy: boolean) => void;
  petState?: PetState;
  onPoke?: () => void;
  /** True on narrow screens: render as a bottom sheet instead of a floating panel. */
  mobile?: boolean;
  /** A question from a page button ("Ask Copilot"); sent once per id. */
  ask?: { id: number; text: string } | null;
};

export function CopilotPanel({ open, context, onClose, triggerRef, onBusyChange, petState = "idle", onPoke, mobile, ask }: Props) {
  const [sessionId] = useState(() => crypto.randomUUID());
  const panelRef = useRef<HTMLDivElement>(null);
  const [hasMessages, setHasMessages] = useState(false);
  const newChatRef = useRef<(() => void) | null>(null);
  const sendRef = useRef<((text: string) => void) | null>(null);
  const sentAskRef = useRef<number | null>(null);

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

  // Send a page button's question once the chat is mounted (the child sets sendRef first).
  useEffect(() => {
    if (!ask || !mounted || sentAskRef.current === ask.id || !sendRef.current) return;
    sentAskRef.current = ask.id;
    sendRef.current(ask.text);
  }, [ask, mounted]);
  if (!mounted) return null;

  const busy = petState === "review" || petState === "running";
  const statusText = busy ? "Working on it" : statusLabel(context);

  return (
    <>
      {mobile && panelVisible && (
        <div className={styles.scrim} onClick={onClose} aria-hidden="true" />
      )}
    <div
      ref={panelRef}
      className={`${styles.panel}${mobile ? ` ${styles.panelMobile}` : ""}${panelClosing ? ` ${styles.panelClosing}` : ""}${panelVisible ? "" : ` ${styles.panelHidden}`}`}
      aria-hidden={!panelVisible}
      inert={!panelVisible}
      role="complementary"
      aria-label="Sigma copilot panel"
      tabIndex={-1}
      data-testid="copilot-panel"
    >
      {mobile && <div className={styles.handle} aria-hidden="true" />}
      <div className={styles.header}>
        <button
          type="button"
          className={styles.avatar}
          aria-label="Say hi to Sigma"
          onClick={onPoke}
        >
          <span className={styles.avatarPet}>
            <SigmaPet state={petState === "waving" ? "idle" : petState} size={66} />
          </span>
        </button>
        <span className={styles.titleWrap}>
          <span className={styles.title}>Sigma</span>
          <span className={styles.status}>
            <span className={`${styles.dot}${busy ? ` ${styles.dotBusy}` : ""}`} aria-hidden="true" />
            {statusText}
          </span>
        </span>
        {hasMessages && (
          <button
            type="button"
            className="sw-iconbtn"
            aria-label="New chat"
            title="New chat"
            onClick={() => newChatRef.current?.()}
          >
            <Icon name="refresh" size={15} />
          </button>
        )}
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
          suggestions={suggestionsFor(context)}
          surface="panel"
          onBusyChange={onBusyChange}
          onHasMessages={setHasMessages}
          newChatRef={newChatRef}
          sendRef={sendRef}
        />
      </div>
    </div>
    </>
  );
}
