// Shared layout for /terms and /privacy. A server component apart from the contents rail and the
// print button, so the pages load fast and stay readable from the Android app and store listings.
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LEGAL, OFFICIAL_CHANNELS, SITE_HOST, legalPlaceholders } from "../../lib/legal";
import { LegalToc, PrintButton } from "./LegalToc";
import styles from "./LegalPage.module.css";

export type LegalSection = { id: string; title: string; body: ReactNode };

/** A paragraph set in capitals, for the warranty disclaimer and the liability limit. */
export function Caps({ children }: { children: ReactNode }) {
  return <p className={styles.caps}>{children}</p>;
}

/** A numbered clause inside a section, for example "6.2 What the agent cannot do". */
export function Clause({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <div className={styles.clause}>
      <h3>
        <span className={styles.clauseNum}>{n}</span> {title}
      </h3>
      {children}
    </div>
  );
}

/** A highlighted box for a notice the reader must not miss. */
export function Callout({ tone = "info", title, children }: { tone?: "info" | "warn"; title?: string; children: ReactNode }) {
  return (
    <div className={`${styles.callout} ${tone === "warn" ? styles.calloutWarn : ""}`} role="note">
      {title && <p className={styles.calloutTitle}>{title}</p>}
      {children}
    </div>
  );
}

type Props = {
  title: string;
  /** Short line under the title. */
  lede?: string;
  summary: ReactNode[];
  sections: LegalSection[];
  /** "Last updated" date, shown when given. */
  updated?: string;
  version?: string;
  /** Shown above the summary, for notices such as the arbitration clause. */
  notice?: ReactNode;
};

const YEAR = 2026;

export function LegalPage({ title, lede, summary, sections, updated, version, notice }: Props) {
  const draft = legalPlaceholders().length > 0;
  const toc = sections.map((s, i) => ({ id: s.id, label: s.title, n: i + 1 }));
  return (
    <div className={styles.page} id="top">
      <header className={styles.top}>
        <div className={styles.topInner}>
          <Link href="/" className={styles.brand} aria-label="4lpha home">
            <Image src="/assets/logo-wordmark-transparent.png" alt="4lpha" width={107} height={25} priority />
            <span className={styles.brandTag}>Legal</span>
          </Link>
          <nav className={styles.topNav} aria-label="Legal documents">
            <Link href="/terms" className={styles.topLink}>Terms</Link>
            <Link href="/privacy" className={styles.topLink}>Privacy</Link>
            <Link href="/" className={styles.topCta}>Open app</Link>
          </nav>
        </div>
      </header>

      <div className={styles.hero}>
        <div className={styles.heroInner}>
          <p className={styles.eyebrow}>Legal</p>
          <h1 className={styles.title}>{title}</h1>
          {lede && <p className={styles.lede}>{lede}</p>}
          <dl className={styles.meta}>
            {updated && (
              <div>
                <dt>Last updated</dt>
                <dd>{updated}</dd>
              </div>
            )}
            <div>
              <dt>Effective</dt>
              <dd>{LEGAL.effectiveDate}</dd>
            </div>
            {version && (
              <div>
                <dt>Version</dt>
                <dd>{version}</dd>
              </div>
            )}
            <div>
              <dt>Applies to</dt>
              <dd>{SITE_HOST} and the 4lpha Android app</dd>
            </div>
          </dl>
          <PrintButton className={styles.print} />
        </div>
      </div>

      <div className={styles.layout}>
        <aside className={styles.rail}>
          <LegalToc items={toc} />
        </aside>

        <main className={styles.doc}>
          {draft && (
            <p className={styles.draft} role="note">
              <span className={styles.draftLabel}>Draft</span>
              This document is under review and not in effect yet. Some details are still missing.
            </p>
          )}

          {notice}

          <section className={styles.summary} aria-labelledby="short-version">
            <h2 id="short-version" className={styles.summaryTitle}>The short version</h2>
            <ul>
              {summary.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
            <p className={styles.summaryNote}>This summary helps you read the full text below; it does not replace it.</p>
          </section>

          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className={styles.section} aria-labelledby={`${s.id}-h`}>
              <h2 id={`${s.id}-h`}>
                <span className={styles.secNum}>{i + 1}</span>
                <span>{s.title}</span>
                <a href={`#${s.id}`} className={styles.anchor} aria-label={`Link to section ${i + 1}`}>#</a>
              </h2>
              {s.body}
            </section>
          ))}

          <a href="#top" className={styles.toTop}>Back to top</a>
        </main>
      </div>

      <footer className={styles.foot}>
        <div className={styles.footInner}>
          <div className={styles.footBrand}>
            <Image src="/assets/logo-wordmark-transparent.png" alt="4lpha" width={86} height={20} />
          </div>
          <nav className={styles.footLinks} aria-label="Footer">
            <Link href="/terms">Terms of Service</Link>
            <Link href="/privacy">Privacy Policy</Link>
            <a href={OFFICIAL_CHANNELS.docs} target="_blank" rel="noopener noreferrer">Docs</a>
            <a href={OFFICIAL_CHANNELS.x} target="_blank" rel="noopener noreferrer">X {OFFICIAL_CHANNELS.xHandle}</a>
            <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>
          </nav>
        </div>
        <p className={styles.footFine}>© {YEAR} 4lpha</p>
      </footer>
    </div>
  );
}
