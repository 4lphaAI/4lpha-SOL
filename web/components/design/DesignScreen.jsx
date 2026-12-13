"use client";
// Client-only loader for the screens generated from the 2026-12-05 Claude Design
// export. The screens read the clock and the window while rendering, so they
// skip server rendering to avoid hydration mismatches.
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useWallet } from "../../lib/wallet/WalletProvider";
import { useAvailableUsdc } from "../../lib/wallet/useAvailableUsdc";

/** Shown while a screen's code loads, so the first visit is not a blank page. */
function ScreenLoading() {
  return (
    <div role="status" style={{ display: "grid", placeItems: "center", minHeight: "60vh", color: "var(--ink-3)", fontSize: "13px" }}>
      Loading…
    </div>
  );
}

const SCREENS = {
  Main: dynamic(() => import("./Main"), { ssr: false, loading: ScreenLoading }),
  CarryDetail: dynamic(() => import("./CarryDetail"), { ssr: false, loading: ScreenLoading }),
  GridConfigure: dynamic(() => import("./GridConfigure"), { ssr: false, loading: ScreenLoading }),
  DcaDetail: dynamic(() => import("./DcaDetail"), { ssr: false, loading: ScreenLoading }),
  RegimeDetail: dynamic(() => import("./RegimeDetail"), { ssr: false, loading: ScreenLoading }),
  HireFund: dynamic(() => import("./HireFund"), { ssr: false, loading: ScreenLoading }),
  HirePermissions: dynamic(() => import("./HirePermissions"), { ssr: false, loading: ScreenLoading }),
  HireConfirm: dynamic(() => import("./HireConfirm"), { ssr: false, loading: ScreenLoading }),
  Dashboard: dynamic(() => import("./Dashboard"), { ssr: false, loading: ScreenLoading }),
  StopWithdraw: dynamic(() => import("./StopWithdraw"), { ssr: false, loading: ScreenLoading }),
  Copilot: dynamic(() => import("./Copilot"), { ssr: false, loading: ScreenLoading }),
  Trade: dynamic(() => import("./Trade"), { ssr: false, loading: ScreenLoading }),
  Chat: dynamic(() => import("./Chat"), { ssr: false, loading: ScreenLoading }),
};

/** @param {{ name: keyof typeof SCREENS, market?: string, initialSettings?: object }} props */
export default function DesignScreen({ name, market, initialSettings }) {
  const Screen = SCREENS[name];
  const { address } = useWallet();
  const agentPanel = ["CarryDetail", "GridConfigure", "DcaDetail", "RegimeDetail"].includes(name);
  const availableUsdc = useAvailableUsdc(agentPanel ? address : null);
  return <Screen market={market} availableUsdc={availableUsdc} initialSettings={initialSettings} />;
}

/**
 * A modal screen opened over the screen it belongs to (hire over Marketplace,
 * stop over Account, copilot drawer over Account). Escape or a click on the
 * scrim goes to closeHref.
 * @param {{ base: keyof typeof SCREENS, modal: keyof typeof SCREENS, closeHref: string }} props
 */
export function OverlayScreen({ base, modal, closeHref }) {
  const router = useRouter();
  const Base = SCREENS[base];
  const Modal = SCREENS[modal];
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") router.push(closeHref);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [router, closeHref]);
  const onClick = (e) => {
    const t = e.target;
    if (t instanceof HTMLElement && (t.classList.contains("sol-overlay") || t.classList.contains("sol-drawer"))) router.push(closeHref);
  };
  return (
    <>
      <div aria-hidden="true" inert>
        <Base />
      </div>
      <div onClick={onClick}>
        <Modal />
      </div>
    </>
  );
}
