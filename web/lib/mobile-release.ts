// The Android app release the /mobile page offers. A new release changes this file only: the QR code in
// public/mobile/qr-download.svg encodes the stable link DOWNLOAD_PATH, which redirects to apkUrl.
//
// The APK is the GitHub release build for arm64-v8a and x86_64 (phones, Seeker and the emulator), signed
// with the same release key as the Solana dApp Store build, so either one updates the other.
//
// QR code: qr 0.6.0 (paulmillr, from mobile/node_modules), error correction M, quiet zone 4 modules,
// encoding `${SITE}${DOWNLOAD_PATH}`. It was checked by decoding a raster of the same matrix.

export const SITE = "https://sol.4lpha.tech";

/** Short, stable link in the QR code; app/mobile/download/route.ts redirects it to the current APK. */
export const DOWNLOAD_PATH = "/mobile/download";

export const MOBILE_RELEASE = {
  appName: "4LPHA",
  version: "1.0.2",
  versionCode: 3,
  packageName: "tech.alpha4.sol",
  apkFile: "4lpha-1.0.2.apk",
  apkUrl: "https://github.com/4lphaAI/4lpha-SOL/releases/download/v1.0.2/4lpha-1.0.2.apk",
  releaseUrl: "https://github.com/4lphaAI/4lpha-SOL/releases/tag/v1.0.2",
  sizeBytes: 93_629_172,
  sha256: "ec4c46622ea878d95e16abde0c32d48e67c898c011d72d7cf2072b46efbe1331",
  minAndroid: "7",
  released: "12 December 2026",
} as const;

/** "93.6 MB" (decimal megabytes, as Android shows download sizes). */
export function formatSize(bytes: number): string {
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}
