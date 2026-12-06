import { isAddress } from '@solana/kit';
import { accountPart } from '../../../lib/account/phoenix';

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const owner = params.get('owner'), part = params.get('part');
  const headers = { 'cache-control': 'private, no-store' };
  if (!owner || !isAddress(owner) || !(part === 'snapshot' || part === 'flows' || part === 'history' || part === 'all'))
    return Response.json({ data: null }, { headers, status: 400 });
  try {
    return Response.json({ data: await accountPart(owner, part) }, { headers });
  } catch {
    return Response.json({ data: null }, { headers, status: 502 });
  }
}
