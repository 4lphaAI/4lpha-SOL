// CoinGecko spot prices for the Trade markets (the ones GET /api/market/markets lists), matched to
// Phoenix by symbol and price. Public, read-only, cached 30 s on the server.
import { coingeckoPrices } from "../../../../lib/market/coingecko-prices";
import { phoenixTradeMarkets } from "../../../../lib/market/phoenix";
import { ok, upstream } from "../../../../lib/market/respond";

const TRADE_MARKET_COUNT = 50;

export async function GET() {
  try {
    const markets = await phoenixTradeMarkets(TRADE_MARKET_COUNT);
    return ok(await coingeckoPrices(markets.map((m) => ({ symbol: m.symbol, price: m.price }))), 30);
  } catch (err) {
    return upstream(err);
  }
}
