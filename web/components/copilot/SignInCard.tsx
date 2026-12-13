"use client";
// sigma.sign_in@1: shown under Sigma's answer when it could not read the owner's agent because this browser has
// no 4lpha session yet. The button asks the connected wallet for the same sign-in message the Trade screen uses
// (a message signature: no transaction, no funds), then asks Sigma again. Nothing is signed without the user's
// press and their wallet's approval.
import { useEffect, useRef, useState } from "react";
import { walletLogin } from "@/lib/manual/client";
import { useWallet } from "@/lib/wallet/WalletProvider";

export function SignInCard({ disabled, onSignedIn }: { disabled?: boolean; onSignedIn: () => void }) {
  const wallet = useWallet();
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const [state, setState] = useState<"idle" | "signing" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const account = wallet.account;
  const name = wallet.wallet?.name ?? "your wallet";

  const signIn = async () => {
    if (!account || state !== "idle") return;
    setState("signing");
    setError(null);
    const signedFor = account.address;
    // Stop if the user switches wallet or leaves the chat while the wallet is open.
    const current = () => alive.current && wallet.account?.address === signedFor;
    try {
      await walletLogin(account, current);
      if (!alive.current) return;
      setState("done");
      onSignedIn();
    } catch (e) {
      if (!alive.current) return;
      setState("idle");
      setError(e instanceof Error && e.message ? e.message : "The sign-in did not finish. Try again.");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "460px", padding: "14px 16px", border: "1px solid var(--line-2)", borderRadius: "12px", background: "var(--raised)" }}>
      {account ? (
        <>
          <span style={{ fontSize: "13px", color: "var(--ink-2)" }}>
            {state === "done"
              ? "Signed in. Sigma is reading your agent."
              : `Sign in once with ${name} so Sigma can read your agent. It is a message signature: no transaction, no funds move.`}
          </span>
          {state !== "done" ? (
            <button type="button" className="fl-btn fl-btn--primary" style={{ alignSelf: "flex-start" }} disabled={disabled || state === "signing"} onClick={() => void signIn()}>
              {state === "signing" ? "Waiting for your wallet…" : `Sign in with ${name}`}
            </button>
          ) : null}
        </>
      ) : (
        <>
          <span style={{ fontSize: "13px", color: "var(--ink-2)" }}>Connect Solflare or Phantom first, then sign in so Sigma can read your agent.</span>
          <button type="button" className="fl-btn fl-btn--primary" style={{ alignSelf: "flex-start" }} disabled={disabled} onClick={() => wallet.openModal()}>
            Connect wallet
          </button>
        </>
      )}
      {error ? <span style={{ fontSize: "12px", color: "var(--loss)" }}>{error}</span> : null}
    </div>
  );
}
