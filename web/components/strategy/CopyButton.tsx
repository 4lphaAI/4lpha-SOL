"use client";
// Copy: a strategy of the visitor's own with the rules of a public one, opened in a new chat with Sigma.
import { useState } from "react";
import { useDemo } from "@/lib/demo/client";
import { useWallet } from "@/lib/wallet/WalletProvider";
import { simRequest } from "./simRequest";
import { WalletGate, type Stop } from "./WalletGate";
import s from "./LabCard.module.css";

export function CopyButton({ id, name, block = false }: { readonly id: string; readonly name: string; /** As wide as its card. */ readonly block?: boolean }) {
  const { address } = useWallet(), demo = useDemo().status !== "off", [working, setWorking] = useState(false), [stop, setStop] = useState<Stop | null>(null), [error, setError] = useState<string | null>(null);
  const copy = async () => {
    if (working) return;
    if (!address && !demo) { setStop("sign_in"); return; }
    setWorking(true); setError(null);
    const got = await simRequest<{ strategy: string; version: number }>(`/api/lab/community/${id}/copy`, { body: {}, wallet: demo ? null : address });
    // A page that the browser brings back has a button that works.
    if (got.code === undefined) { setWorking(false); location.assign(`/chat?strategy=${got.data.strategy}&version=${got.data.version}`); return; }
    setWorking(false);
    if (got.code === "sign_in" || got.code === "demo") setStop(got.code); else { setStop(null); setError(got.message); }
  };
  return (
    <>
      <button type="button" className={`fl-btn fl-btn--primary ${block ? "fl-btn--lg run-copy" : ""}`} disabled={working} aria-label={`Copy ${name}`} onClick={() => void copy()}>{working ? "Copying…" : "Copy"}</button>
      {stop && <div className={s.gate}><WalletGate stop={stop} why="to copy this strategy" onSignedIn={() => void copy()} /></div>}
      {error && <p className={s.error} role="alert">{error}</p>}
    </>
  );
}
