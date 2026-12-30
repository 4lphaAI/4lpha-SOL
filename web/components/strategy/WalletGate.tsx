"use client";
// What stands between a visitor and keeping a strategy: a wallet sign-in, or leaving Demo Mode first. The sign-in is the
// message signature the Trade screen uses; nothing is signed without the user's press and their wallet's approval.
import { useEffect, useRef, useState } from "react";
import { useDemo } from "@/lib/demo/client";
import { walletLogin } from "@/lib/manual/client";
import { useWallet } from "@/lib/wallet/WalletProvider";
import { CHANGED } from "./simRequest";
import s from "./LabCard.module.css";

export type Stop = "sign_in" | "demo";
type Props = {
  readonly stop: Stop;
  /** "to simulate it": ends the sentence. */
  readonly why: string;
  /** Tries again: after a sign-in, and when a wallet connects that may still be signed in. */
  readonly onSignedIn: () => void;
  /** In a chat `onSignedIn` sends a message, so there it waits for a press and does not follow a wallet that connects by itself. */
  readonly onPressOnly?: boolean;
  /** Where to go on after Demo Mode; this page when left out. */
  readonly next?: string;
};

export function WalletGate({ stop, why, onSignedIn, onPressOnly = false, next }: Props) {
  const wallet = useWallet(), demo = useDemo(), alive = useRef(true), { account } = wallet, address = useRef(account?.address), again = useRef(onSignedIn);
  const [signing, setSigning] = useState(false), [done, setDone] = useState(false), [error, setError] = useState<string | null>(null);
  const name = wallet.wallet?.name ?? "your wallet";
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { again.current = onSignedIn; });
  useEffect(() => {
    const before = address.current;
    address.current = account?.address;
    if (stop === "sign_in" && !onPressOnly && !before && account) again.current();
  }, [account, stop, onPressOnly]);
  const signIn = async () => {
    if (!account || signing) return;
    setSigning(true); setError(null);
    const signedFor = account.address;
    try {
      // Stop if the user switches wallet or leaves while the wallet is open.
      await walletLogin(account, () => alive.current && address.current === signedFor);
      // The other lists on the page can be read now as well.
      if (alive.current) { setDone(true); window.dispatchEvent(new Event(CHANGED)); onSignedIn(); }
    } catch (e) {
      if (alive.current) setError(e instanceof Error && e.message ? e.message : "The sign-in did not finish. Try again.");
    } finally { if (alive.current) setSigning(false); }
  };
  if (stop === "demo") {
    return (
      <div className={s.next} role="group" aria-label="Demo Mode">
        <p>Demo Mode has its own account and keeps no strategies. Exit it, then sign in with your wallet {why}.</p>
        <button type="button" className="fl-btn fl-btn--primary fl-btn--sm" disabled={demo.busy} onClick={() => void demo.exit(next ?? location.pathname + location.search)}>Exit Demo Mode</button>
      </div>
    );
  }
  // Elsewhere what was asked for takes this place; in a chat the answer comes below it.
  if (done && onPressOnly) return <p className={s.quiet}>Signed in.</p>;
  return (
    <div className={s.next} role="group" aria-label="Sign in">
      <p>{account ? `Sign in with ${name} ${why}.` : `Connect a wallet and sign in ${why}.`}</p>
      <p className={s.quiet}>A message signature: no transaction, no funds move. The strategy is kept for this wallet, and only this wallet can change it.</p>
      {account
        ? <button type="button" className="fl-btn fl-btn--primary fl-btn--sm" disabled={signing} onClick={() => void signIn()}>{signing ? "Waiting for your wallet…" : `Sign in with ${name}`}</button>
        : <button type="button" className="fl-btn fl-btn--primary fl-btn--sm" onClick={() => wallet.openModal()}>Connect wallet</button>}
      {error && <p className={s.quiet} role="alert">{error}</p>}
    </div>
  );
}
