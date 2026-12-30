"use client";
/** The header nav's link to the page with all strategies of the wallet, in the nav links' style. Only where the lab keeps
 *  simulations: elsewhere that page has nothing to show. The answer is kept for the tab, so that the link does not come late
 *  on every page. */
import { useSyncExternalStore } from "react";
import { NewBadge } from "./NewBadge";

const KEY = "4lpha-lab-on", heard = new Set<() => void>();
let asked = false, on: boolean | null = null;
const known = (): boolean => { if (on !== null) return on; try { return sessionStorage.getItem(KEY) === "1"; } catch { return false; } };
function listen(tell: () => void): () => void {
  heard.add(tell);
  if (!asked) {
    asked = true;
    void fetch("/api/lab").then(async (r) => {
      if (!r.ok) return;
      on = ((await r.json()) as { data?: { simulations?: boolean } }).data?.simulations === true;
      try { sessionStorage.setItem(KEY, on ? "1" : "0"); } catch { /* the next page asks again */ }
      for (const t of heard) t();
    }).catch(() => {});
  }
  return () => { heard.delete(tell); };
}

/** Whether the lab keeps simulations here, as far as this tab knows. */
export const useLabKept = (): boolean => useSyncExternalStore(listen, known, () => false);

export function StratsNavLink({ active = false }: { readonly active?: boolean }) {
  return useLabKept() ? (
    <a className={`fl-navlink${active ? " fl-navlink--active" : ""}`} href="/sim" aria-current={active ? "page" : undefined}
      style={{ display: "flex", alignItems: "center", height: "28px", padding: "0 10px", borderRadius: "6px", font: "500 13px/1 var(--font-sans)", color: active ? "var(--brand)" : "var(--text-muted)", textDecoration: "none", whiteSpace: "nowrap" }}>
      Your Strats<NewBadge />
    </a>
  ) : null;
}
