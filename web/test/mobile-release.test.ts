import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DOWNLOAD_PATH, MOBILE_RELEASE, SITE, formatSize } from '../lib/mobile-release';
import { GET } from '../app/mobile/download/route';

const WEB = join(__dirname, '..');

describe('/mobile: the Android app release', () => {
  it('downloads the Solana dApp Store file named by its SHA-256', () => {
    const r = MOBILE_RELEASE;
    expect(r.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(r.apkUrl).toBe(`https://r2.solanaappstore.com/a/${r.sha256}.apk`);
    expect(r.packageName).toBe('tech.alpha4.sol');
    expect(r.version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('shows the size in decimal megabytes', () => {
    expect(formatSize(56_530_802)).toBe('56.5 MB');
  });

  it('redirects the QR code link to the current APK, temporarily', () => {
    const res = GET();
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe(MOBILE_RELEASE.apkUrl);
  });

  it('ships the QR code for the stable link and the screenshots the page shows', () => {
    const qr = readFileSync(join(WEB, 'public/mobile/qr-download.svg'), 'utf8');
    expect(qr).toContain(`<title>QR code: ${SITE}${DOWNLOAD_PATH}</title>`);
    const page = readFileSync(join(WEB, 'app/mobile/page.tsx'), 'utf8');
    const shots = [...page.matchAll(/"(\/mobile\/screens\/[^"]+\.png)"/g)].map((m) => m[1]);
    expect(shots.length).toBe(6);
    for (const s of shots) expect(existsSync(join(WEB, 'public', s)), s).toBe(true);
  });

  it('uses the home page header, which links the app page', () => {
    for (const f of ['components/design/Main.jsx', 'app/mobile/page.tsx']) {
      expect(readFileSync(join(WEB, f), 'utf8'), f).toMatch(/<SiteHeader active="(marketplace|app)" \/>/);
    }
    const headers = [
      'components/SiteHeader.tsx', 'components/design/CarryDetail.jsx', 'components/design/Chat.jsx',
      'components/design/Dashboard.jsx', 'components/design/DcaDetail.jsx', 'components/design/GridConfigure.jsx',
      'components/design/RegimeDetail.jsx', 'components/design/Trade.jsx', 'components/MarketplaceHeader.tsx',
      'components/copilot/ChatHeader.tsx',
    ];
    for (const h of headers) {
      const src = readFileSync(join(WEB, h), 'utf8');
      // On the right of the header, out of the nav links, and next to the SOLANA button where there is one.
      expect(src.indexOf('<AppNavLink'), h).toBeGreaterThan(src.indexOf('</nav>'));
      // The strategies of the wallet are one of the nav links, after Account.
      expect(src, h).toMatch(/<StratsNavLink[^>]*\/>\s*<XNavLink \/>/);
      if (src.includes('fl-netbtn')) expect(src, h).toMatch(/<AppNavLink[^>]*\/>\s*(\{!publicView && )?<button type="button" className="fl-netbtn/);
    }
    expect(readFileSync(join(WEB, 'components/AppNavLink.tsx'), 'utf8')).toContain('href="/mobile"');
  });

  it('keeps Try demo as a boxed header button, beside the connect panel and wallet menu entries', () => {
    const src = readFileSync(join(WEB, 'components/wallet/WalletButton.tsx'), 'utf8');
    expect(src).toContain('<TryDemoButton />');
    expect(src).toContain('<TryDemoButton variant="wallet" />');
    expect(src).toContain('<TryDemoButton variant="modal" />');
    const css = readFileSync(join(WEB, 'components/demo/demo-mode.css'), 'utf8');
    expect(css).toMatch(/\.demo-try-header \{[^}]*border: 1px solid var\(--line-2\)/);
  });
});
