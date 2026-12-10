import { ASSET_LINKS } from '../../../lib/asset-links';

// Served as https://sol.4lpha.tech/.well-known/assetlinks.json through the rewrite in next.config.mjs.
// The Content-Type must be exactly "application/json" (no charset): Solana Mobile's verifier compares
// the whole header value.
export const dynamic = 'force-static';

export function GET() {
  return new Response(JSON.stringify(ASSET_LINKS), {
    headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=3600' },
  });
}
