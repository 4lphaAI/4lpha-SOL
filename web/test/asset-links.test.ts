import { describe, expect, it } from 'vitest';
import { ANDROID_CERT_SHA256, ANDROID_PACKAGE, ASSET_LINKS } from '../lib/asset-links';
import { GET } from '../app/api/asset-links/route';

// The grammar Solana Mobile's verifier (digital-asset-links-android, AssetLinksGrammar) applies.
const FINGERPRINT = /^(?:[0-9A-F]{2}:){31}[0-9A-F]{2}$/;
const PACKAGE = /^(?:[a-zA-Z0-9_]+\.)+[a-zA-Z0-9_]+$/;

describe('Digital Asset Links for the Android app', () => {
  it('names the app package with the handle_all_urls relation', () => {
    expect(ASSET_LINKS).toHaveLength(1);
    const statement = ASSET_LINKS[0];
    expect(statement.relation).toContain('delegate_permission/common.handle_all_urls');
    expect(statement.target.namespace).toBe('android_app');
    expect(statement.target.package_name).toBe('tech.alpha4.sol');
    expect(ANDROID_PACKAGE).toMatch(PACKAGE);
  });

  it('lists the release and debug certificates in the verifier format', () => {
    const fingerprints = ASSET_LINKS[0].target.sha256_cert_fingerprints;
    expect(fingerprints).toEqual([ANDROID_CERT_SHA256.release, ANDROID_CERT_SHA256.debug]);
    for (const fp of fingerprints) expect(fp).toMatch(FINGERPRINT);
    expect(ANDROID_CERT_SHA256.release.replaceAll(':', '').toLowerCase()).toBe('3d659e8ed34a9e68a014114dc3999daff4c4959e232bf71eb5abf825e9b9f4c2');
    expect(ANDROID_CERT_SHA256.debug.replaceAll(':', '').toLowerCase()).toBe('fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c');
  });

  it('serves the statements with a Content-Type of exactly application/json', async () => {
    const response = GET();
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('application/json');
    expect(await response.json()).toEqual(ASSET_LINKS);
  });
});
