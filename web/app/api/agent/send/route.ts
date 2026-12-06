// Broadcasts exactly the bytes the owner signed, once, after checking them again: the signed message must equal the
// reviewed one and carry the owner's valid signature alone. The plane then matches the landed transaction.
import { agentRoute } from '../../../../lib/agent/server';
import { webEnv } from '../../../../lib/serverEnv';

export const dynamic = 'force-dynamic';

export function POST(req: Request) {
  return agentRoute(req, 'send', { rpcUrl: webEnv('WEB_SOLANA_RPC_URL'), planeUrl: webEnv('PLANE_URL') });
}
