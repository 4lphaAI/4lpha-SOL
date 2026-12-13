// The Android app release the /mobile page offers. A new release changes this file only: the QR code in
// public/mobile/qr-download.svg encodes the stable link DOWNLOAD_PATH, which redirects to apkUrl.
//
// The APK is the Solana dApp Store build (arm64-v8a, release key), served from the store's own file host
// under its SHA-256. The GitHub release carries the same version for arm64-v8a and x86_64 (emulators).
//
// QR code: qr 0.6.0 (paulmillr, from mobile/node_modules), error correction M, quiet zone 4 modules,
// encoding `${SITE}${DOWNLOAD_PATH}`. It was checked by decoding a raster of the same matrix.

export const SITE = "https://sol.4lpha.tech";

/** Short, stable link in the QR code; app/mobile/download/route.ts redirects it to the current APK. */
export const DOWNLOAD_PATH = "/mobile/download";

const SHA256 = "aabba738808e5142cbf1ea48ac0be336ae457f008ebce92a46257406dde79beb";

export const MOBILE_RELEASE = {
  appName: "4LPHA",
  version: "1.0.2",
  versionCode: 3,
  packageName: "tech.alpha4.sol",
  sha256: SHA256,
  apkUrl: `https://r2.solanaappstore.com/a/${SHA256}.apk`,
  sizeBytes: 56_530_802,
  minAndroid: "7",
} as const;

/** "56.5 MB" (decimal megabytes, as Android shows download sizes). */
export function formatSize(bytes: number): string {
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}
