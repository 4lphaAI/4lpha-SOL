import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DOWNLOAD_PATH, MOBILE_RELEASE, SITE, formatSize } from '../lib/mobile-release';
import { GET } from '../app/mobile/download/route';

const WEB = join(__dirname, '..');

describe('/mobile: the Android app release', () => {
  it('points every link at the same GitHub release and version', () => {
    const r = MOBILE_RELEASE;
    expect(r.apkFile).toBe(`4lpha-${r.version}.apk`);
    expect(r.apkUrl).toBe(`https://github.com/4lphaAI/4lpha-SOL/releases/download/v${r.version}/${r.apkFile}`);
    expect(r.releaseUrl).toBe(`https://github.com/4lphaAI/4lpha-SOL/releases/tag/v${r.version}`);
    expect(r.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(r.packageName).toBe('tech.alpha4.sol');
  });

  it('shows the size in decimal megabytes', () => {
    expect(formatSize(93_629_172)).toBe('93.6 MB');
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

  it('links the app page from every header that has the X link', () => {
    const headers = [
      'components/design/CarryDetail.jsx', 'components/design/Chat.jsx', 'components/design/Dashboard.jsx',
      'components/design/DcaDetail.jsx', 'components/design/GridConfigure.jsx', 'components/design/Main.jsx',
      'components/design/RegimeDetail.jsx', 'components/design/Trade.jsx', 'components/MarketplaceHeader.tsx',
      'components/copilot/ChatHeader.tsx',
    ];
    for (const h of headers) {
      const src = readFileSync(join(WEB, h), 'utf8');
      expect(src, h).toMatch(/<AppNavLink \/>\s*<XNavLink \/>/);
    }
    expect(readFileSync(join(WEB, 'components/AppNavLink.tsx'), 'utf8')).toContain('href="/mobile"');
  });
});
