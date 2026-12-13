/** The header nav's link to the Android app page (/mobile), left of the X link, in the nav links' style. */
export function AppNavLink({ active = false }: { active?: boolean }) {
  return (
    <a className={`fl-navlink${active ? " fl-navlink--active" : ""}`} href="/mobile" title="4LPHA for Android"
      aria-current={active ? "page" : undefined}
      style={{ display: "flex", alignItems: "center", gap: "6px", height: "28px", padding: "0 10px", borderRadius: "6px", font: "500 13px/1 var(--font-sans)", color: active ? "var(--brand)" : "var(--text-muted)", textDecoration: "none" }}>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
        <path d="M10.5 18h3" />
      </svg>
      App
    </a>
  );
}
