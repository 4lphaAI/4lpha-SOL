"use client";
// The Demo Mode bar: on every page of a demo session, above everything, so no screen reads as a real account
// (CLAUDE.md "Honest numbers"; docs/specs/demo-mode.md). Reset starts the virtual account over; Exit leaves Demo Mode.
import { useState } from "react";
import { useDemo } from "../../lib/demo/client";
import "./demo-mode.css";

export const DEMO_BAR_TEXT = "Demo mode: virtual USDC on live Phoenix prices. Nothing is signed or sent, and results are not real.";

export const DEMO_PUBLIC_TEXT = "Demo account: virtual USDC on live Phoenix prices. These results are not real and nothing here was traded on Phoenix.";

export { publicTarget } from "../../lib/demo/client";

/** Outside Demo Mode: labels a public view of a demo account or demo agent (the server decides, not the address). */
function DemoPublicNotice() {
  const { publicDemo } = useDemo();
  if (!publicDemo) return null;
  return (
    <div className="demo-mode-bar" role="note" aria-label="Demo account">
      <span className="demo-mode-bar__dot" aria-hidden="true" />
      <span>{DEMO_PUBLIC_TEXT}</span>
    </div>
  );
}

export function DemoModeBar() {
  const { status, busy, exit, reset, start } = useDemo();
  const [confirmReset, setConfirmReset] = useState(false);
  if (status === "off") return <DemoPublicNotice />;
  return (
    <div className="demo-mode-bar" role="note" aria-label="Demo mode">
      <span className="demo-mode-bar__dot" aria-hidden="true" />
      {status === "expired" ? (
        <span>{"This demo session has ended."}</span>
      ) : (
        <span>{DEMO_BAR_TEXT}</span>
      )}
      <span className="demo-mode-bar__actions">
        {status === "expired" ? (
          <button type="button" className="demo-mode-bar__btn" disabled={busy} onClick={() => void start("/")}>{"Start a new demo"}</button>
        ) : confirmReset ? (
          <>
            <span>{"Start over with 1,000 virtual USDC?"}</span>
            <button type="button" className="demo-mode-bar__btn" disabled={busy} onClick={() => void reset()}>{"Reset"}</button>
            <button type="button" className="demo-mode-bar__btn demo-mode-bar__btn--quiet" onClick={() => setConfirmReset(false)}>{"Cancel"}</button>
          </>
        ) : (
          <button type="button" className="demo-mode-bar__btn demo-mode-bar__btn--quiet" disabled={busy || status !== "on"} onClick={() => setConfirmReset(true)}>{"Reset demo"}</button>
        )}
        <button type="button" className="demo-mode-bar__btn" disabled={busy} onClick={() => void exit()}>{"Exit demo"}</button>
      </span>
    </div>
  );
}

/** "Try the demo" entry for the wallet modal and the header when no wallet is connected. */
export function TryDemoButton({ variant = "header" }: { variant?: "header" | "modal" }) {
  const { status, start, busy, error } = useDemo();
  if (status !== "off") return null;
  if (variant === "modal") {
    return (
      <div className="demo-try-modal">
        <button type="button" className="sol-mkrow demo-try-modal__btn" disabled={busy} onClick={() => void start()}>
          <span className="demo-try-modal__icon" aria-hidden="true">{"D"}</span>
          <span className="demo-try-modal__text">
            <span>{"Try the demo"}</span>
            <span className="demo-try-modal__sub">{"1,000 virtual USDC, live prices, no wallet needed"}</span>
          </span>
        </button>
        {error ? <span role="alert" className="demo-try-modal__error">{error}</span> : null}
      </div>
    );
  }
  return (
    <button type="button" className="fl-btn demo-try-header" disabled={busy} onClick={() => void start()} title="Virtual USDC, live prices, no wallet needed">
      {"Try demo"}
    </button>
  );
}
