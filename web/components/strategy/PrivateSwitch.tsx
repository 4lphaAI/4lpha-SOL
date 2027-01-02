"use client";
// The switch "Private" (docs/specs/strategy-builder.md section 19.2): off means that everybody can see and copy the strategy
// once it runs. What that means stands next to it before anything is started.
import { useId } from "react";
import s from "./PrivateSwitch.module.css";

export function PrivateSwitch({ on, disabled = false, onChange }: { readonly on: boolean; readonly disabled?: boolean; readonly onChange: (on: boolean) => void }) {
  const id = useId();
  return (
    <span className={s.box}>
      <span id={id}>Private</span>
      <button type="button" role="switch" aria-checked={on} aria-labelledby={id} className={s.switch} disabled={disabled} onClick={() => onChange(!on)}><i /></button>
    </span>
  );
}
export const whoSees = (on: boolean): string => (on ? "Only you can see it." : "Everyone can see and copy it in 4lphaSim. Your wallet is never shown.");
