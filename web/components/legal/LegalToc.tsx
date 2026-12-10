"use client";
// Contents rail for the legal pages: sticky on wide screens with the current section highlighted,
// a collapsible list on phones. Works without JavaScript (plain anchor links).
import { useEffect, useState } from "react";
import styles from "./LegalPage.module.css";

export type TocItem = { id: string; label: string; n: number };

export function LegalToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const nodes = items.map((i) => document.getElementById(i.id)).filter((n): n is HTMLElement => n !== null);
    if (nodes.length === 0 || typeof IntersectionObserver === "undefined") return;
    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.set(e.target.id, e.boundingClientRect.top);
          else visible.delete(e.target.id);
        }
        if (visible.size > 0) {
          const first = [...visible.entries()].sort((a, b) => a[1] - b[1])[0];
          if (first) setActive(first[0]);
        }
      },
      { rootMargin: "-96px 0px -55% 0px", threshold: 0 },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [items]);

  const list = (
    <ol className={styles.tocList}>
      {items.map((i) => (
        <li key={i.id}>
          <a href={`#${i.id}`} className={active === i.id ? styles.tocActive : undefined} aria-current={active === i.id ? "location" : undefined}>
            <span className={styles.tocNum}>{i.n}</span>
            <span>{i.label}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <nav className={styles.tocDesktop} aria-label="Contents">
        <p className={styles.tocTitle}>On this page</p>
        {list}
      </nav>
      <details className={styles.tocMobile}>
        <summary>Contents ({items.length} sections)</summary>
        <nav aria-label="Contents">{list}</nav>
      </details>
    </>
  );
}

export function PrintButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.print()}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 9V2h12v7" />
        <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
        <path d="M6 14h12v8H6z" />
      </svg>
      Print or save as PDF
    </button>
  );
}
