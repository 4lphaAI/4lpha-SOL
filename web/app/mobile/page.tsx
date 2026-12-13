// /mobile: the landing page for the 4LPHA Android app, with the APK download, a QR code for desktop
// visitors and the app's own screenshots. A server component: it loads fast and works without a wallet.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { DOWNLOAD_PATH, MOBILE_RELEASE, SITE, formatSize } from "../../lib/mobile-release";
import styles from "./mobile.module.css";

const DESCRIPTION =
  "Download 4LPHA for Android: Phoenix perps on Solana from your own wallet, Sigma's order drafts, 4lpha's agents and Demo Mode with virtual USDC.";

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
  chart: { src: "/mobile/screens/2-market-chart.png", alt: "SOL-PERP candles with the CoinGecko spot line and funding" },
  trade: { src: "/mobile/screens/3-trade.png", alt: "Order ticket and an open position with its margin and ROI" },
  sigma: { src: "/mobile/screens/4-sigma-order-draft.png", alt: "Sigma turns a sentence into an order draft" },
  agents: { src: "/mobile/screens/5-agents-grid.png", alt: "Grid agents with win rate, median and worst 10% from backtests" },
  demo: { src: "/mobile/screens/6-demo-mode.png", alt: "Demo Mode with 1,000 virtual USDC" },
} satisfies Record<string, Shot>;

const FEATURES: { id: string; eyebrow: string; title: string; body: ReactNode; shot: Shot }[] = [
  {
    id: "markets",
    eyebrow: "Markets",
    title: "Live Phoenix markets next to CoinGecko spot",
    body: (
      <>
        <p>
          Twenty Phoenix perpetual markets with the mark price, funding and the CoinGecko spot price side by side, so
          the basis is one glance away.
        </p>
        <p>SOL, BTC, ETH and HYPE add candles with the spot line and their funding history.</p>
      </>
    ),
    shot: SHOTS.chart,
  },
  {
    id: "trade",
    eyebrow: "Trade",
    title: "Trade from your own wallet",
    body: (
      <>
        <p>
          Connect Solflare, Phantom or the Seeker&apos;s Seed Vault Wallet through Mobile Wallet Adapter. Place market
          and limit orders with the leverage you choose, and close them from the same screen.
        </p>
        <p>Your wallet signs every order on Solana mainnet. 4lpha never holds your funds.</p>
      </>
    ),
    shot: SHOTS.trade,
  },
  {
    id: "sigma",
    eyebrow: "Sigma copilot",
    title: "Type an order, review the draft",
    body: (
      <>
        <p>
          Tell Sigma what you want, for example <q>Long $100 SOL at 5x</q>. It shows how it read each number, and the
          server computes the size, entry and liquidation price from your own words.
        </p>
        <p>Nothing is placed from the chat: you review the order and sign it in your wallet.</p>
      </>
    ),
    shot: SHOTS.sigma,
  },
  {
    id: "agents",
    eyebrow: "Agents",
    title: "Agents shown with their history",
    body: (
      <>
        <p>
          Browse Arbitrage, Grid, Smart Switch and Futures DCA agents. Backtests are labelled as history, and Grid shows
          its whole range of outcomes: win rate, median and worst 10%. You can also watch agents other people run.
        </p>
        <p>
          Agents you start on the phone run in Demo Mode. Real agents start on{" "}
          <Link href="/">{SITE.replace("https://", "")}</Link>, where one signature lets an agent trade your Phoenix
          account but never withdraw.
        </p>
      </>
    ),
    shot: SHOTS.agents,
  },
  {
    id: "demo",
    eyebrow: "Demo Mode",
    title: "Try it all with 1,000 virtual USDC",
    body: (
      <>
        <p>
          No wallet needed. Trade, start agents and ask Sigma on live Phoenix prices with virtual USDC.
        </p>
        <p>A banner stays on every screen in Demo Mode, and nothing in it is traded.</p>
      </>
    ),
    shot: SHOTS.demo,
  },
];

function Phone({ shot, priority = false, className = "" }: { shot: Shot; priority?: boolean; className?: string }) {
  return (
    <div className={`${styles.phone} ${className}`}>
      <Image
        src={shot.src}
        alt={shot.alt}
        width={1080}
        height={1920}
        sizes="(max-width: 720px) 60vw, 280px"
        priority={priority}
        className={styles.screen}
      />
    </div>
  );
}

function Download({ qr = true }: { qr?: boolean }) {
  return (
    <div className={styles.download}>
      <div className={styles.downloadMain}>
        <a className={styles.primary} href={R.apkUrl}>
          <svg className={styles.primaryIcon} viewBox="0 0 20 20" aria-hidden="true">
            <path d="M10 3v9m0 0-3.5-3.5M10 12l3.5-3.5M4 15.5h12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Download APK
        </a>
        <p className={styles.meta}>
          Version {R.version} · {SIZE} · Android {R.minAndroid} or newer
        </p>
        <p className={styles.store}>
          On a Seeker, you can also install 4LPHA from the Solana dApp Store.
        </p>
      </div>
      {qr && (
        <figure className={styles.qr}>
          <div className={styles.qrTile}>
            <Image src="/mobile/qr-download.svg" alt={`QR code for ${SITE}${DOWNLOAD_PATH}`} width={148} height={148} unoptimized />
          </div>
          <figcaption>Scan with your Android phone to download</figcaption>
        </figure>
      )}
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
            <p className={styles.eyebrow}>4LPHA for Android</p>
            <h1 id="mobile-title" className={styles.title}>
              Trade Phoenix perps from your phone
            </h1>
            <p className={styles.lede}>
              Live Phoenix markets with CoinGecko spot prices, orders signed in your own wallet, Sigma&apos;s order drafts
              and 4lpha&apos;s agents, in one Android app. 4lpha never holds your funds and never asks for your seed
              phrase.
            </p>
            <Download />
          </div>
          <div className={styles.heroPhones}>
            <Phone shot={SHOTS.sigma} className={styles.phoneBack} />
            <Phone shot={SHOTS.markets} priority className={styles.phoneFront} />
          </div>
        </section>

        <section className={styles.features} aria-label="What the app does">
          {FEATURES.map((f, i) => (
            <article key={f.id} id={f.id} className={`${styles.feature} ${i % 2 ? styles.featureFlip : ""}`}>
              <div className={styles.featureText}>
                <p className={styles.eyebrow}>{f.eyebrow}</p>
                <h2 className={styles.featureTitle}>{f.title}</h2>
                <div className={styles.featureBody}>{f.body}</div>
              </div>
              <div className={styles.featureShot}>
                <Phone shot={f.shot} />
              </div>
            </article>
          ))}
        </section>

        <section className={styles.trust} aria-label="Your funds">
          <div className={styles.trustItem}>
            <h3>Your wallet stays the owner</h3>
            <p>
              Your wallet owns your Phoenix account. If 4lpha ever went away, you would open phoenix.trade with the same
              wallet and keep full control.
            </p>
          </div>
          <div className={styles.trustItem}>
            <h3>No seed phrase, ever</h3>
            <p>4lpha never asks for your seed phrase or private key. Anyone who does is not us.</p>
          </div>
          <div className={styles.trustItem}>
            <h3>Open source</h3>
            <p>
              The app&apos;s code is public on <a href={REPO_APP}>GitHub</a>, and every APK is listed on its release page
              with its SHA-256.
            </p>
          </div>
        </section>

        <section className={styles.install} aria-labelledby="install-title">
          <div className={styles.installSteps}>
            <h2 id="install-title" className={styles.featureTitle}>Install the APK</h2>
            <ol className={styles.steps}>
              <li>
                <span className={styles.stepNum}>1</span>
                <p>
                  Download <code>{R.apkFile}</code> on your Android phone, or scan the QR code with it.
                </p>
              </li>
              <li>
                <span className={styles.stepNum}>2</span>
                <p>
                  Open the file and allow installs from your browser when Android asks. On Samsung phones, Auto Blocker
                  has to be off to install apps from outside the stores.
                </p>
              </li>
              <li>
                <span className={styles.stepNum}>3</span>
                <p>Open 4LPHA, then try Demo Mode or connect your wallet.</p>
              </li>
            </ol>
            <p className={styles.note}>
              Installed the 1.0.0 test build from GitHub? Uninstall it first: it was signed with a development key.
            </p>
          </div>
          <dl className={styles.details}>
            <div>
              <dt>Version</dt>
              <dd>
                {R.version} (build {R.versionCode}), released {R.released}
              </dd>
            </div>
            <div>
              <dt>Size</dt>
              <dd>{SIZE}</dd>
            </div>
            <div>
              <dt>Requires</dt>
              <dd>Android {R.minAndroid} or newer (arm64 phones, Seeker, x86_64 emulators)</dd>
            </div>
            <div>
              <dt>Package</dt>
              <dd>{R.packageName}</dd>
            </div>
            <div>
              <dt>SHA-256</dt>
              <dd className={styles.hash}>{R.sha256}</dd>
            </div>
            <div>
              <dt>Release notes</dt>
              <dd>
                <a href={R.releaseUrl}>GitHub release v{R.version}</a>
              </dd>
            </div>
          </dl>
        </section>

        <section className={styles.final} aria-labelledby="final-title">
          <h2 id="final-title" className={styles.featureTitle}>Get 4LPHA on your phone</h2>
          <Download />
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p className={styles.attribution}>
            <Image src="/assets/coingecko.svg" alt="" width={16} height={16} unoptimized />
            <span>
              Spot prices: data provided by <a href={COINGECKO}>CoinGecko</a>. Perpetual markets: Phoenix.
            </span>
          </p>
          <p className={styles.risk}>
            Perpetual futures are risky: with leverage you can lose all the margin you put in, quickly. Nothing in 4lpha
            is financial advice. Phoenix&apos;s terms exclude residents and citizens of the United States, Canada and the
            United Kingdom.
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
