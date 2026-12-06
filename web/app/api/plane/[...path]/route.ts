import { planeProxy } from '../../../../lib/manual/proxy';
import { webEnv } from '../../../../lib/serverEnv';
export const dynamic = 'force-dynamic';
async function proxy(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  return planeProxy(req, (await ctx.params).path, webEnv('PLANE_URL'));
}
export { proxy as GET, proxy as POST };
