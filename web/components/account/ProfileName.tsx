"use client";
// The name of a wallet in Community, on its owner's Account page and nowhere else (docs/specs/strategy-builder.md section
// 19.4): a random one until it is changed, with a pencil next to it.
import { useEffect, useRef, useState } from "react";
import { NAME_PROBLEMS, publicName, type PublicPerson } from "@4lpha/strategy-engine";
import { Icon } from "../ds/Icon";
import { CHANGED, simRequest } from "../strategy/simRequest";
import { focusOnce } from "../strategy/StaleLine";
import { usePolled } from "../strategy/usePolled";
import { walletLogin } from "../../lib/manual/client";
import { useWallet } from "../../lib/wallet/WalletProvider";
import s from "./ProfileName.module.css";

export function ProfileName() {
  const { data, failure, wallet, reload } = usePolled<PublicPerson>("/api/lab/profile", 300_000), { account } = useWallet(), [signing, setSigning] = useState(false), [error, setError] = useState<string | null>(null), here = useRef(account?.address);
  useEffect(() => { here.current = account?.address; return () => { here.current = undefined; }; }, [account]);
  const signIn = async () => {
    if (!account || signing) return;
    setSigning(true); setError(null);
    const signedFor = account.address;
    // It stops when the user switches the wallet or leaves while the wallet is open.
    try { await walletLogin(account, () => here.current === signedFor); window.dispatchEvent(new Event(CHANGED)); } catch (e) { setError(e instanceof Error && e.message ? e.message : "The sign-in did not finish. Try again."); } finally { setSigning(false); }
  };
  if (data) return <Name key={data.nickname} person={data} wallet={wallet} onChanged={reload} />;
  if (failure?.code !== "sign_in" || !account) return null;
  return <p className={s.line}><button type="button" className={s.link} disabled={signing} onClick={() => void signIn()}>{signing ? "Waiting for your wallet…" : "Sign in to see your name"}</button>{error && <span className={s.note} role="alert">{error}</span>}</p>;
}

/** On screen, also for a test. */
export function Name({ person, wallet, onChanged, first = null }: { readonly person: PublicPerson; readonly wallet: string | null; readonly onChanged: () => void; readonly first?: "edit" | "delete" | null }) {
  const [mode, setMode] = useState<"edit" | "delete" | null>(first), [name, setName] = useState(person.nickname), [working, setWorking] = useState(false), [error, setError] = useState<string | null>(null);
  const act = async (method: "POST" | "DELETE") => {
    setWorking(true); setError(null);
    const got = await simRequest("/api/lab/profile", { method, ...(method === "POST" ? { body: { nickname: name } } : {}), wallet });
    setWorking(false);
    if (got.code === undefined) { setMode(null); onChanged(); } else setError(got.message);
  };
  if (mode === null) return (
    <p className={s.line}><b>{person.nickname}</b><button type="button" className={s.pen} aria-label="Change your name" title="Change your name" onClick={() => { setName(person.nickname); setError(null); setMode("edit"); }}><Icon name="pencil" size={15} /></button></p>
  );
  if (mode === "delete") return (
    <div className={s.line} role="alertdialog" aria-label="Delete public profile">
      <span className={s.note}>Delete your public profile? Your strategies turn private and leave 4lphaSim, and you get another name. Their simulations go on.</span>
      <button type="button" className={s.link} data-danger disabled={working} onClick={() => void act("DELETE")}>{working ? "Deleting…" : "Delete"}</button>
      <button type="button" ref={focusOnce} className={s.link} onClick={() => setMode(null)}>Keep it</button>
      {error && <span className={s.note} role="alert">{error}</span>}
    </div>
  );
  const x = publicName(name), wrong = x.ok ? null : NAME_PROBLEMS[x.why];
  return (
    <form className={s.line} onSubmit={(e) => { e.preventDefault(); if (name.trim() === person.nickname) setMode(null); else if (!wrong && !working) void act("POST"); }}>
      <input value={name} maxLength={40} autoComplete="off" autoFocus aria-label="Your name in 4lphaSim" aria-invalid={wrong !== null} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") setMode(null); }} />
      <button type="submit" className={s.link} disabled={working || wrong !== null}>{working ? "Saving…" : "Save"}</button>
      <button type="button" className={s.link} data-quiet onClick={() => setMode(null)}>Cancel</button>
      <span className={s.note} role={error || wrong ? "alert" : undefined}>{error ?? wrong ?? "Shown with your public strategies. Your wallet never is."}</span>
      <button type="button" className={s.link} data-quiet onClick={() => setMode("delete")}>Delete public profile</button>
    </form>
  );
}
