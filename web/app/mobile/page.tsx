// /mobile: the landing page for the 4LPHA Android app, with the APK download, a QR code for desktop
// visitors and the app's own screenshots. A server component; the motion is CSS only (mobile.module.css).
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { DOWNLOAD_PATH, MOBILE_RELEASE, SITE, formatSize } from "../../lib/mobile-release";
import styles from "./mobile.module.css";

const DESCRIPTION =
  "Download 4LPHA for Android: Phoenix perps on Solana, an AI copilot and trading agents. Your wallet stays the owner.";

export const metadata: Metadata = {
  title: "Android app",
  description: DESCRIPTION,
  alternates: { canonical: "/mobile" },
  openGraph: { url: "/mobile", title: "4LPHA for Android", description: DESCRIPTION },
  twitter: { title: "4LPHA for Android", description: DESCRIPTION },
};

const R = MOBILE_RELEASE;
const SIZE = formatSize(R.sizeBytes);
const REPO_APP = "https://github.com/4lphaAI/4lpha-SOL/tree/main/mobile";
const COINGECKO = "https://www.coingecko.com";

type Shot = { src: string; alt: string };

const SHOTS = {
  markets: { src: "/mobile/screens/1-markets.png", alt: "Markets: Phoenix mark prices next to CoinGecko spot prices" },
  chart: { src: "/mobile/screens/2-market-chart.png", alt: "SOL-PERP candles with the CoinGecko spot line" },
  trade: { src: "/mobile/screens/3-trade.png", alt: "Order ticket and an open position" },
  sigma: { src: "/mobile/screens/4-sigma-order-draft.png", alt: "Sigma turns a sentence into an order draft" },
  agents: { src: "/mobile/screens/5-agents-grid.png", alt: "Grid agents with win rate, median and worst 10% from backtests" },
  demo: { src: "/mobile/screens/6-demo-mode.png", alt: "Demo Mode with 1,000 virtual USDC" },
} satisfies Record<string, Shot>;

const FEATURES: { title: string; line: string; shot: Shot }[] = [
  { title: "Live markets", line: "Phoenix perps next to CoinGecko spot.", shot: SHOTS.chart },
  { title: "Your wallet signs", line: "Solflare, Phantom or Seed Vault.", shot: SHOTS.trade },
  { title: "Ask Sigma", line: "Type an order, review, then sign.", shot: SHOTS.sigma },
  { title: "Agents", line: "Every backtest shown as history.", shot: SHOTS.agents },
  { title: "Demo Mode", line: "1,000 virtual USDC, no wallet.", shot: SHOTS.demo },
];

const TRUST: { title: string; line: ReactNode; icon: string }[] = [
  { title: "You own your account", line: "Your wallet holds the keys. 4lpha never holds your funds.", icon: "M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3Zm-3 9 2.2 2.2L15.5 10" },
  { title: "No seed phrase, ever", line: "We never ask for it. Anyone who does is not us.", icon: "M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9.5h-13zM12 15v2.5" },
  {
    title: "Open source",
    line: (
      <>
        Code and every APK are public on <a href={REPO_APP}>GitHub</a>.
      </>
    ),
    icon: "m8.5 8-4 4 4 4m7-8 4 4-4 4m-2-10-3 12",
  },
];

const STEPS: { title: string; line: string }[] = [
  { title: "Download the APK", line: "Or scan the QR code with your phone." },
  { title: "Allow the install", line: "On Samsung, turn off Auto Blocker first." },
  { title: "Open 4LPHA", line: "Try Demo Mode or connect your wallet." },
];

function Phone({ shot, priority = false, className = "", sizes = "280px" }: { shot: Shot; priority?: boolean; className?: string; sizes?: string }) {
  return (
    <div className={`${styles.phone} ${className}`}>
      <Image src={shot.src} alt={shot.alt} width={1080} height={1920} sizes={sizes} priority={priority} className={styles.screen} />
    </div>
  );
}

function Download({ center = false }: { center?: boolean }) {
  return (
    <div className={`${styles.download} ${center ? styles.downloadCenter : ""}`}>
      <div className={styles.downloadMain}>
        <a className={styles.primary} href={R.apkUrl}>
          <svg className={styles.primaryIcon} viewBox="0 0 20 20" aria-hidden="true">
            <path d="M10 3v9m0 0-3.5-3.5M10 12l3.5-3.5M4 15.5h12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Download APK
        </a>
        <p className={styles.meta}>
          v{R.version} · {SIZE} · Android {R.minAndroid}+
        </p>
        <p className={styles.store}>Also on the Solana dApp Store</p>
      </div>
      <figure className={styles.qr}>
        <div className={styles.qrTile}>
          <Image src="/mobile/qr-download.svg" alt={`QR code for ${SITE}${DOWNLOAD_PATH}`} width={132} height={132} unoptimized />
        </div>
        <figcaption>Scan to download</figcaption>
      </figure>
    </div>
  );
}

export default function MobilePage() {
  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <div className={styles.topInner}>
          <Link href="/" className={styles.brand} aria-label="4lpha home">
            <Image src="/assets/logo-wordmark-transparent.png" alt="4lpha" width={107} height={25} priority />
            <span className={styles.brandTag}>Android app</span>
          </Link>
          <nav className={styles.topNav} aria-label="Site">
            <Link href="/trade/sol" className={styles.topLink}>Trade</Link>
            <Link href="/" className={styles.topLink}>Marketplace</Link>
            <Link href="/" className={styles.topCta}>Open web app</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className={styles.hero} aria-labelledby="mobile-title">
          <div className={styles.heroText}>
            <p className={`${styles.eyebrow} ${styles.enter}`}>4LPHA for Android</p>
            <h1 id="mobile-title" className={`${styles.title} ${styles.enter}`}>
              Phoenix perps
              <br />
              in your pocket
            </h1>
            <p className={`${styles.lede} ${styles.enter}`}>
              Live markets, an AI copilot and trading agents. Your wallet stays the owner.
            </p>
            <div className={styles.enter}>
              <Download />
            </div>
          </div>
          <div className={styles.heroPhones}>
            <div className={styles.heroGlow} aria-hidden="true" />
            <Phone shot={SHOTS.sigma} className={styles.phoneBack} sizes="(max-width: 900px) 190px, 236px" />
            <Phone shot={SHOTS.markets} priority className={styles.phoneFront} sizes="(max-width: 900px) 216px, 268px" />
          </div>
        </section>

        <section className={styles.section} aria-labelledby="features-title">
          <h2 id="features-title" className={`${styles.h2} ${styles.reveal}`}>Everything in one app</h2>
          <div className={styles.gallery}>
            {FEATURES.map((f) => (
              <figure key={f.title} className={`${styles.card} ${styles.reveal}`}>
                <Phone shot={f.shot} sizes="(max-width: 900px) 64vw, 216px" />
                <figcaption>
                  <strong>{f.title}</strong>
                  <span>{f.line}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className={styles.section} aria-label="Your funds">
          <div className={styles.trust}>
            {TRUST.map((t) => (
              <div key={t.title} className={`${styles.trustItem} ${styles.reveal}`}>
                <svg className={styles.trustIcon} viewBox="0 0 24 24" aria-hidden="true">
                  <path d={t.icon} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <h3>{t.title}</h3>
                <p>{t.line}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="install-title">
          <h2 id="install-title" className={`${styles.h2} ${styles.reveal}`}>Install in 3 steps</h2>
          <ol className={styles.steps}>
            {STEPS.map((s, i) => (
              <li key={s.title} className={styles.reveal}>
                <span className={styles.stepNum}>{i + 1}</span>
                <strong>{s.title}</strong>
                <span>{s.line}</span>
              </li>
            ))}
          </ol>
          <p className={`${styles.checksum} ${styles.reveal}`}>
            <span>SHA-256</span> <code title={R.sha256}>{R.sha256}</code> · <a href={R.releaseUrl}>Release notes</a>
          </p>
        </section>

        <section className={`${styles.section} ${styles.final}`} aria-labelledby="final-title">
          <h2 id="final-title" className={`${styles.h2} ${styles.reveal}`}>Get 4LPHA</h2>
          <div className={styles.reveal}>
            <Download center />
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p className={styles.attribution}>
            <Image src="/assets/coingecko.svg" alt="" width={16} height={16} unoptimized />
            <span>
              Spot prices: data provided by <a href={COINGECKO}>CoinGecko</a>
            </span>
          </p>
          <p className={styles.risk}>
            Perpetual futures are risky: you can lose all your margin. Not financial advice. Phoenix&apos;s terms exclude
            residents and citizens of the United States, Canada and the United Kingdom.
          </p>
          <nav className={styles.footerNav} aria-label="Legal">
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
            <a href={R.releaseUrl}>Release notes</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
