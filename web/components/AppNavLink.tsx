import styles from "./AppNavLink.module.css";

/** The header's link to the Android app page (/mobile): a control in the SOLANA button's style, placed just
 *  before it on the right of the header. Stays visible on phones (icon only under 480px). */
export function AppNavLink({ active = false }: { active?: boolean }) {
  return (
    <a
      className={`fl-netbtn ${styles.link}`}
      href="/mobile"
      title="4LPHA for Android"
      aria-label="App: 4LPHA for Android"
      aria-current={active ? "page" : undefined}
      style={{
        gap: "6px",
        font: "600 13px/1 var(--font-sans)",
        color: active ? "var(--brand)" : "var(--ink-1)",
        borderColor: active ? "var(--brand-line)" : undefined,
        textDecoration: "none",
      }}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
        <path d="M10.5 18h3" />
      </svg>
      <span className={styles.label}>App</span>
    </a>
  );
}
