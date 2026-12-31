// The web shows no spot series any more. Released Android builds (1.0.3 and older) still poll this route: an empty
// series makes them show no spot at their normal pace, where an error would make them retry every 5 seconds.
import { fail, ok } from "../../../../../lib/market/respond";
import { isMarket } from "../../../../../lib/market/types";

export async function GET(_request: Request, ctx: { params: Promise<{ symbol: string }> }) {
  const { symbol } = await ctx.params;
  return isMarket(symbol) ? ok({ poolName: "", bars: [] }, 300) : fail(404, "not_found", "Unknown market.");
}
