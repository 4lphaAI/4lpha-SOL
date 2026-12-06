// Same-origin proxy entry for the Grid agent routes (and the manual reads the agent screen shares). The manual entry
// (/api/plane/...) keeps its own, narrower allowlist.
import { agentOrManualPath, planeProxy } from '../../../../../lib/manual/proxy';
import { webEnv } from '../../../../../lib/serverEnv';
export const dynamic = 'force-dynamic';
async function proxy(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  return planeProxy(req, (await ctx.params).path, webEnv('PLANE_URL'), agentOrManualPath);
}
export { proxy as GET, proxy as POST };
