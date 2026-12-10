// Digital Asset Links for the 4LPHA Android app (package tech.alpha4.sol), served at
// https://sol.4lpha.tech/.well-known/assetlinks.json (next.config.mjs rewrites it to
// /api/asset-links). Mobile Wallet Adapter wallets read this file to check that the app calling them
// is the one the identity URI https://sol.4lpha.tech names. Solana Mobile's verifier
// (digital-asset-links-android, used by Fake Wallet) needs an android_app statement with the
// relation delegate_permission/common.handle_all_urls, fingerprints as uppercase hex pairs joined
// by colons, HTTP 200 without a redirect, and a Content-Type of exactly "application/json".

export const ANDROID_PACKAGE = "tech.alpha4.sol";

/**
 * SHA-256 of each signing certificate allowed to speak for sol.4lpha.tech.
 * - release: the dApp Store key the operator created on 2026-12-10 (mobile/store/signing.md).
 * - debug: the operator's build machine debug key, which signs the judge APK on the GitHub release v1.0.0.
 */
export const ANDROID_CERT_SHA256 = {
  release: "3D:65:9E:8E:D3:4A:9E:68:A0:14:11:4D:C3:99:9D:AF:F4:C4:95:9E:23:2B:F7:1E:B5:AB:F8:25:E9:B9:F4:C2",
  debug: "FA:C6:17:45:DC:09:03:78:6F:B9:ED:E6:2A:96:2B:39:9F:73:48:F0:BB:6F:89:9B:83:32:66:75:91:03:3B:9C",
} as const;

export const ASSET_LINKS = [
  {
    relation: ["delegate_permission/common.handle_all_urls", "delegate_permission/common.get_login_creds"],
    target: {
      namespace: "android_app",
      package_name: ANDROID_PACKAGE,
      sha256_cert_fingerprints: [ANDROID_CERT_SHA256.release, ANDROID_CERT_SHA256.debug],
    },
  },
] as const;
