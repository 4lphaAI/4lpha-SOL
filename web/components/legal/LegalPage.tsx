// Shared layout for /terms and /privacy. Plain server component: no wallet, no client state,
// so the pages load fast and stay readable from the Android app and the dApp Store listing.
import Link from "next/link";
import type { ReactNode } from "react";
import { LEGAL, SITE_HOST, legalPlaceholders } from "../../lib/legal";
import styles from "./LegalPage.module.css";

export type LegalSection = { id: string; title: string; body: ReactNode };

/** A paragraph set in capitals, for the warranty disclaimer and the liability limit. */
export function Caps({ children }: { children: ReactNode }) {
  return <p className={styles.caps}>{children}</p>;
}

export function LegalPage({ title, summary, sections }: { title: string; summary: ReactNode[]; sections: LegalSection[] }) {
  const draft = legalPlaceholders().length > 0;
  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <Link href="/" className={styles.brand}>4lpha</Link>
        <Link href="/" className={styles.back}>Back to app</Link>
      </header>
      <main className={styles.doc}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.meta}>
          Effective {LEGAL.effectiveDate}. Applies to {SITE_HOST} and the 4lpha Android app.
        </p>
        {draft && (
          <p className={styles.draft} role="note">
            <span className={styles.draftLabel}>Draft</span>
            This document is under review and not in effect yet. Some details are still missing.
          </p>
        )}

        <section className={styles.summary} aria-labelledby="short-version">
          <h2 id="short-version" className={styles.summaryTitle}>The short version</h2>
          <ul>
            {summary.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
          <p className={styles.summaryNote}>This summary helps you read the full text below; it does not replace it.</p>
        </section>

        <nav className={styles.toc} aria-label="Contents">
          <ol>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.title}</a>
              </li>
            ))}
          </ol>
        </nav>

        {sections.map((s, i) => (
          <section key={s.id} id={s.id} className={styles.section}>
            <h2>
              {i + 1}. {s.title}
            </h2>
            {s.body}
          </section>
        ))}
      </main>
      <footer className={styles.foot}>
        <Link href="/terms">Terms of Service</Link>
        <Link href="/privacy">Privacy Policy</Link>
        <Link href="/">Open 4lpha</Link>
      </footer>
    </div>
  );
}
