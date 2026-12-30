"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDemo } from "@/lib/demo/client";
import { useWallet } from "@/lib/wallet/WalletProvider";
import { CHANGED, simRequest } from "./simRequest";

/** Time for the wallet of last time to connect by itself before the page asks for one. */
const RECONNECT_MS = 2_500;
export type Failure = { code: string; message: string };
export type Polled<T> = { data: T | null; failure: Failure | null; readAt: number | null; reload: () => void };
/**
 * Reads a path now and every `every` ms while the page is on screen. What was read stays when a later read fails, with the
 * time it is from; it goes away when `who` or the path changes, and when the answer says that it is not theirs or is gone.
 */
function useRead<T>(path: string | null, every: number, who: string | null, wallet: string | null): Polled<T> {
  const key = `${who} ${path}`, [got, setGot] = useState<{ key: string; data: T | null; failure: Failure | null; readAt: number | null } | null>(null);
  const turn = useRef(0), reading = useRef(false);
  const read = useCallback(async () => {
    if (!who || path === null) return;
    const mine = ++turn.current;
    reading.current = true;
    const x = await simRequest<T>(path, { wallet });
    // A newer read has begun, for example after a button: its answer counts.
    if (mine !== turn.current) return;
    reading.current = false;
    if (x.code === undefined) { setGot({ key, data: x.data, failure: null, readAt: Date.now() }); return; }
    const failure = { code: x.code, message: x.message }, over = ["sign_in", "demo", "not_found", "off"].includes(x.code);
    setGot((was) => (over || was?.key !== key ? { key, data: null, failure, readAt: null } : { ...was, failure }));
  }, [path, wallet, who, key]);
  useEffect(() => {
    const turns = turn, now = reading;
    const look = () => { if (document.visibilityState === "visible" && !now.current) void read(); };
    void read();
    const timer = setInterval(look, every);
    document.addEventListener("visibilitychange", look);
    // The answer to a read that is on its way may be from before the change.
    const changed = () => void read();
    window.addEventListener(CHANGED, changed);
    return () => { turns.current++; now.current = false; clearInterval(timer); window.removeEventListener(CHANGED, changed); document.removeEventListener("visibilitychange", look); };
  }, [read, every]);
  const shown = got && got.key === key ? got : null;
  return { data: shown?.data ?? null, failure: shown?.failure ?? null, readAt: shown?.readAt ?? null, reload: () => void read() };
}
/** What belongs to the connected wallet. Without a path nothing is read. */
export function usePolled<T>(path: string | null, every: number): Polled<T> & { wallet: string | null } {
  const { address } = useWallet(), demo = useDemo().status !== "off", wallet = demo ? null : address, who = demo ? "demo" : address, [waited, setWaited] = useState(false);
  useEffect(() => { const t = setTimeout(() => setWaited(true), RECONNECT_MS); return () => clearTimeout(t); }, []);
  const x = useRead<T>(path, every, who, wallet);
  return { ...x, failure: !who && waited ? { code: "sign_in", message: "" } : x.failure, wallet };
}
/** What everybody sees alike. */
export const usePublic = <T,>(path: string, every: number): Polled<T> => useRead<T>(path, every, "everybody", null);
