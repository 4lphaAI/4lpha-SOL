// The site header of the marketplace home (from the Claude Design export Main.dc.html), shared so other
// pages such as /mobile show the same header. `active` highlights one nav link. Under 760px only the
// logo and the wallet controls stay (sol-hide-sm), so the header fits a phone; under 480px the logo is the compact 4l mark.
import type { CSSProperties } from "react";
import WalletButton from "./wallet/WalletButton";
import { WallpaperButton } from "./wallpaper/Wallpaper";
import { AppNavLink } from "./AppNavLink";
import { XNavLink } from "./XNavLink";
import { StratsNavLink } from "./StratsNavLink";
import { NewBadge } from "./NewBadge";
import styles from "./SiteHeader.module.css";

export type SiteSection = "chat" | "marketplace" | "trade" | "account" | "app";

const LINK: CSSProperties = {
  display: "flex",
  alignItems: "center",
  height: "28px",
  padding: "0 10px",
  borderRadius: "6px",
  font: "500 13px/1 var(--font-sans)",
  color: "var(--text-muted)",
  textDecoration: "none",
};

const NAV: Array<[SiteSection, string, string]> = [
  ["chat", "/chat", "Chat"],
  ["marketplace", "/", "Marketplace"],
  ["trade", "/trade/sol", "Trade"],
  ["account", "/agent", "Account"],
];

export function SiteHeader({ active }: { active?: SiteSection }) {
  return (
    <header className="fl-header">
      <a href="/" aria-label="4lpha home" style={{ display: "flex", alignItems: "center", textDecoration: "none" }}>
        <img src="/assets/design/logo-wordmark.png" alt="4lpha" className={styles.logoFull} />
        <img src="/logo-mark-180.png" alt="" width={28} height={28} className={styles.logoMark} />
      </a>
      <nav className="sol-hide-sm" style={{ display: "flex", alignItems: "center", gap: "2px" }}>
        {NAV.map(([key, href, label]) => (
          <a
            key={key}
            href={href}
            className={`fl-navlink${active === key ? " fl-navlink--active" : ""}`}
            aria-current={active === key ? "page" : undefined}
            style={active === key ? { ...LINK, color: "var(--brand)" } : LINK}
          >
            {label}
            {key === "chat" && <NewBadge />}
          </a>
        ))}
        <StratsNavLink />
        <XNavLink />
        <a href="https://docs.4lpha.tech/sol" target="_blank" rel="noopener noreferrer" className="fl-navlink" style={{ ...LINK, gap: "6px" }}>
          Docs
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M13.6 4.6h5.8v5.8M19.4 4.6 11 13" />
            <path d="M18 13.6v4.4a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V7.5A1.5 1.5 0 0 1 6 6h4.4" />
          </svg>
        </a>
      </nav>
      <div className={styles.right}>
        <AppNavLink active={active === "app"} />
        <button type="button" className="fl-netbtn sol-hide-sm" aria-label="Network: Solana">
          <img src="/assets/design/coin-sol.svg" alt="" width="16" height="16" />
          <span>SOLANA</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 10l5 5 5-5" />
          </svg>
        </button>
        <span className="sol-hide-sm" style={{ display: "flex" }}>
          <WallpaperButton />
        </span>
        <WalletButton />
      </div>
    </header>
  );
}
