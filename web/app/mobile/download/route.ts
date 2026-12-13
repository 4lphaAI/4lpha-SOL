import { MOBILE_RELEASE } from "../../../lib/mobile-release";

// https://sol.4lpha.tech/mobile/download, the link in the /mobile QR code. A temporary redirect, so the
// QR keeps working when MOBILE_RELEASE points at a newer APK.
export const dynamic = "force-static";

export function GET() {
  return new Response(null, {
    status: 302,
    headers: { location: MOBILE_RELEASE.apkUrl, "cache-control": "public, max-age=300" },
  });
}
