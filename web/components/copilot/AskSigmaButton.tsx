"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type React from "react";
import { petStateFor } from "@/lib/copilot/pet";
import { CopilotPanel, type CopilotPanelContext } from "./CopilotPanel";
import { SigmaPet } from "./SigmaPet";
import styles from "./AskSigmaButton.module.css";

type Props = {
  context: CopilotPanelContext;
  label?: string;
  /** Kept for older call sites; the launcher ignores them now. */
  className?: string;
  style?: React.CSSProperties;
};

type DragPos = { left: number; bottom: number };

/** True for Cmd+K (Mac) or Ctrl+K (others), without other modifiers. */
export function isLauncherShortcut(e: Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey">): boolean {
  return e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey;
}

/**
 * Floating Sigma launcher: an icon-only sprite that glows as the cursor approaches,
 * can be dragged anywhere on screen, and opens the copilot panel.
 */
export function AskSigmaButton({ context, label = "Ask Sigma" }: Props) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const [busy, setBusy] = useState(false);
  const [justFinished, setJustFinished] = useState(false);
  const [dragPos, setDragPos] = useState<DragPos | null>(null);
  const [dragging, setDragging] = useState(false);
  const [mobile, setMobile] = useState(false);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const finishTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const wasBusy = useRef(false);
  const dragRef = useRef<{ px: number; py: number; ox: number; ob: number; moved: boolean } | null>(null);

  // Restore drag position from localStorage on mount.
  useEffect(() => {
    try {
      const s = localStorage.getItem("sigma-dock-pos");
      if (s) setDragPos(JSON.parse(s) as DragPos);
    } catch {}
  }, []);

  // Mobile breakpoint detection.
  useEffect(() => {
    const check = () => setMobile(window.innerWidth <= 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Keyboard shortcut Cmd/Ctrl+K.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isLauncherShortcut(e)) return;
      e.preventDefault();
      setOpen((v) => !v);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Proximity glow: sets --prox on the button based on cursor distance (up to 180px).
  useEffect(() => {
    const onMouse = (e: MouseEvent) => {
      if (open || !triggerRef.current) return;
      const r = triggerRef.current.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      triggerRef.current.style.setProperty("--prox", String(Math.max(0, 1 - d / 180)));
    };
    document.addEventListener("mousemove", onMouse);
    return () => document.removeEventListener("mousemove", onMouse);
  }, [open]);

  useEffect(() => () => clearTimeout(finishTimer.current), []);

  const onBusyChange = useCallback((b: boolean) => {
    setBusy(b);
    if (wasBusy.current && !b) {
      setJustFinished(true);
      clearTimeout(finishTimer.current);
      finishTimer.current = setTimeout(() => setJustFinished(false), 900);
    }
    wasBusy.current = b;
  }, []);

  const close = useCallback(() => setOpen(false), []);
  const size = mobile ? 60 : 72;
  const box = size + 4;
  const pet = petStateFor({ busy, justFinished, hover: hover && !open });

  // --- Drag handlers ---

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const br = e.currentTarget.getBoundingClientRect();
    const dr = dockRef.current!.getBoundingClientRect();
    dragRef.current = {
      px: e.clientX,
      py: e.clientY,
      ox: br.left,
      ob: window.innerHeight - dr.bottom,
      moved: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const s = dragRef.current;
    if (!s) return;
    const dx = e.clientX - s.px;
    const dy = e.clientY - s.py;
    if (!s.moved && Math.hypot(dx, dy) < 6) return;
    if (!s.moved) {
      s.moved = true;
      setDragging(true);
      setOpen(false);
    }
    const left = Math.max(0, Math.min(window.innerWidth - box, s.ox + dx));
    const bottom = Math.max(0, Math.min(window.innerHeight - box, s.ob - dy));
    setDragPos({ left, bottom });
  };

  const onPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const s = dragRef.current;
    if (!s) return;
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch {}
    if (!s.moved) {
      setOpen((v) => !v);
    } else {
      setDragging(false);
      try { localStorage.setItem("sigma-dock-pos", JSON.stringify(dragRef.current ? { left: Math.max(0, Math.min(window.innerWidth - box, s.ox + (e.clientX - s.px))), bottom: Math.max(0, Math.min(window.innerHeight - box, s.ob - (e.clientY - s.py))) } : dragPos)); } catch {}
    }
    dragRef.current = null;
  };

  // Dock position: use dragPos when set, otherwise default bottom-right.
  const dockOnLeft = !!dragPos && dragPos.left < (typeof window !== "undefined" ? window.innerWidth : 1280) / 2;

  const dockStyle: React.CSSProperties = dragPos
    ? {
        left: `${Math.min(dragPos.left, (typeof window !== "undefined" ? window.innerWidth : 1280) - box)}px`,
        bottom: `${Math.min(dragPos.bottom, (typeof window !== "undefined" ? window.innerHeight : 800) - box)}px`,
        right: "auto",
      }
    : {};

  // Anchor for the panel: when dragged, position panel next to the dock.
  const anchor = dragPos
    ? {
        left: Math.max(16, Math.min(dragPos.left, (typeof window !== "undefined" ? window.innerWidth : 1280) - 436)),
        bottom: dragPos.bottom + box + 12,
      }
    : null;

  return (
    <>
      <div
        ref={dockRef}
        className={`${styles.dock}${dockOnLeft ? ` ${styles.dockLeft}` : ""}`}
        style={dockStyle}
      >
        {!open && !mobile && (
          <span
            className={`${styles.tip}${hover && !dragging ? ` ${styles.tipOn}` : ""}${dockOnLeft ? ` ${styles.tipLeft}` : ""}`}
            role="tooltip"
            id="ask-sigma-tip"
          >
            <span>{label}</span>
            <kbd className={styles.kbd}>⌘K</kbd>
          </span>
        )}
        <button
          ref={triggerRef}
          type="button"
          className={`${styles.launcher}${open ? ` ${styles.launcherOpen}` : ""}${busy ? ` ${styles.launcherBusy}` : ""}${dragging ? ` ${styles.launcherDragging}` : ""}`}
          style={{ width: `${box}px`, height: `${box}px` }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp as React.PointerEventHandler<HTMLButtonElement>}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
          aria-label={open ? "Close Sigma" : `${label} (Cmd+K)`}
          aria-expanded={open}
          aria-describedby={open ? undefined : "ask-sigma-tip"}
          data-testid="ask-sigma-btn"
        >
          <SigmaPet state={pet} size={size} />
          {busy && !open && <span className={styles.badge} aria-hidden="true" />}
        </button>
      </div>
      <CopilotPanel
        open={open}
        context={context}
        onClose={close}
        triggerRef={triggerRef}
        onBusyChange={onBusyChange}
        petState={pet}
        anchor={anchor}
        mobile={mobile}
      />
    </>
  );
}
