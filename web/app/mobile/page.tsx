// /mobile: the landing page for the 4LPHA Android app, with the APK download (the Solana dApp Store's
// file), a QR code for desktop visitors and the app's own screenshots. The header is the home page's.
// The screenshots have the Demo Mode banner cut out; the Demo section shows it once, on demo.png.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { SiteHeader } from "../../components/SiteHeader";
import { DOWNLOAD_PATH, MOBILE_RELEASE, SITE, formatSize } from "../../lib/mobile-release";
import { FeatureShowcase, type Feature } from "./FeatureShowcase";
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

type Shot = { src: string; alt: string; width: number; height: number };

/** From mobile/store/screenshots 1-6: 1080 x 1836 with the Demo Mode banner cut out; demo.png keeps it (1080 x 1920). */
const SHOTS = {
  markets: { src: "/mobile/screens/markets.png", alt: "Markets: Phoenix mark prices next to CoinGecko spot prices", width: 1080, height: 1836 },
  chart: { src: "/mobile/screens/chart.png", alt: "SOL-PERP candles with the CoinGecko spot line", width: 1080, height: 1836 },
  trade: { src: "/mobile/screens/trade.png", alt: "Order ticket and an open position", width: 1080, height: 1836 },
  sigma: { src: "/mobile/screens/sigma.png", alt: "Sigma turns a sentence into an order draft", width: 1080, height: 1836 },
  agents: { src: "/mobile/screens/agents.png", alt: "Grid agents with win rate, median and worst 10% from backtests", width: 1080, height: 1836 },
  demo: { src: "/mobile/screens/demo.png", alt: "Demo Mode with 1,000 virtual USDC", width: 1080, height: 1920 },
} satisfies Record<string, Shot>;

const FEATURES: Feature[] = [
  { title: "Live markets", line: "Every Phoenix perp, next to its CoinGecko spot price.", ...SHOTS.chart },
  { title: "Your wallet signs", line: "Trade from Solflare, Phantom or Seed Vault. We never hold your funds.", ...SHOTS.trade },
  { title: "Ask Sigma", line: "Type an order in plain words. Review it, then sign.", ...SHOTS.sigma },
  { title: "Agents", line: "Pick a strategy by its backtest, shown as history.", ...SHOTS.agents },
];

const TRUST: { title: string; line: ReactNode; icon: string }[] = [
  { title: "You own your account", line: "Your wallet holds the keys. 4lpha never holds your funds.", icon: "M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3Zm-3 9 2.2 2.2L15.5 10" },
  { title: "No seed phrase, ever", line: "We never ask for it. Anyone who does is not us.", icon: "M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9.5h-13zM12 15v2.5" },
  {
    title: "Open source",
    line: (
      <>
        The app&apos;s code is public on <a href={REPO_APP}>GitHub</a>.
      </>
    ),
    icon: "m8.5 8-4 4 4 4m7-8 4 4-4 4m-2-10-3 12",
  },
];

const STEPS: { title: string; line: string }[] = [
  { title: "Download the APK", line: "Or scan the QR code with your phone." },
  { title: "Allow the install", line: "On your Android phone, allow installs from your browser." },
  { title: "Open 4LPHA", line: "Try Demo Mode or connect your wallet." },
];

function Phone({ shot, priority = false, className = "", sizes }: { shot: Shot; priority?: boolean; className?: string; sizes: string }) {
  return (
    <div className={`${styles.phone} ${className}`}>
      <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes={sizes} priority={priority} className={styles.screen} />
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
      <SiteHeader active="app" />

      <main>
        <section className={styles.hero} aria-labelledby="mobile-title">
          <div className={styles.heroText}>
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
            <Phone shot={SHOTS.sigma} className={styles.phoneBack} sizes="(max-width: 900px) 210px, 300px" />
            <Phone shot={SHOTS.markets} priority className={styles.phoneFront} sizes="(max-width: 900px) 240px, 340px" />
          </div>
        </section>

        <section className={styles.section} aria-labelledby="features-title">
          <h2 id="features-title" className={`${styles.h2} ${styles.reveal}`}>Everything in one app</h2>
          <FeatureShowcase features={FEATURES} />
        </section>

        <section className={`${styles.section} ${styles.demo}`} aria-labelledby="demo-title">
          <div className={`${styles.demoText} ${styles.reveal}`}>
            <span className={styles.demoChip}>
              <span className={styles.demoDot} />
              Demo, virtual USDC. Not real results.
            </span>
            <h2 id="demo-title" className={styles.demoTitle}>Try it with 1,000 virtual USDC</h2>
            <p className={styles.demoLine}>Trade, run agents and ask Sigma on live prices. No wallet needed, nothing is traded.</p>
          </div>
          <div className={`${styles.demoShot} ${styles.reveal}`}>
            <Phone shot={SHOTS.demo} sizes="(max-width: 900px) 78vw, 340px" />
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
          </nav>
        </div>
      </footer>
    </div>
  );
}
