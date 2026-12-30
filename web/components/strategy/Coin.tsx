import type { MarketSymbol } from "@4lpha/strategy-engine";
import s from "./Coin.module.css";

const DRAWN: readonly MarketSymbol[] = ["BTC", "ETH", "SOL", "HYPE", "ZEC", "NEAR", "PUMP", "ENA", "ONDO", "XRP", "BNB", "ADA", "LINK", "SUI", "AVAX", "LTC", "TRX", "UNI", "AAVE", "ARB", "JUP", "WLD", "MORPHO", "MON", "LIT", "VVV", "GOLD", "NVDA", "COIN"];
const PICTURES: readonly MarketSymbol[] = ["DOGE", "CRV", "FARTCOIN", "kPEPE", "SPY", "TSLA", "AAPL", "GOOGL", "AMZN", "MSFT", "META", "MU"];
/** From Phoenix's own list of markets (`logoUri`), where the Trade screen takes its logos from too. */
const AT_PHOENIX: Partial<Record<MarketSymbol, string>> = {
  QQQ: "QQQ/7552cea9c829b7e8bc078d1182d95f0eb9199d291add618d066de8d407c6fc3f.svg",
  MSTR: "MSTR/dfc0bbaee0f8137b27c183a9a07664dd06ab1770a791f9cda0a8c7687299ce3e.svg",
  HOOD: "HOOD/ce38b0b6d7c4e92cd9bd5a099c03cf7a82a8274286f12968c600159f81cda22c.svg",
  CRCL: "CRCL/d36951a09d6e5841e88a3522c0da46cd3fe80d9f2a296f9ad8adefd9868114c5.svg",
  PLTR: "PLTR/a5ff173d23d424864f15341b58bb9cc0d22a48a11253652f135b1d3e10f5fb9c.svg",
  AMD: "AMD/669b7351d35d12afea21ded403546060b99940db4249f94a705113817ac87629.svg",
  INTC: "INTC/31ec4548306d398e91621c8393d2e70970c0219f11c0649386a7c95e59b19571.svg",
  TSM: "TSM/6b3e11fca21922209fc0c2a01a77c57749b8e38fc09f360434b299e8d91285eb.svg",
  NFLX: "NFLX/d4cb50ebf6f0780e345b0850853711c8080902760c776d8cda41cdcb50564176.svg",
  ORCL: "ORCL/4ae89266dc80d63a21705a93f9c37a3e5191734cca1f59af0d5f6465050070eb.svg",
};
const file = (type: string) => (x: MarketSymbol): [MarketSymbol, string] => [x, `/assets/design/coin-${x.toLowerCase()}.${type}`];
const LOGO: Partial<Record<MarketSymbol, string>> = Object.fromEntries([...DRAWN.map(file("svg")), ...PICTURES.map(file("webp")), ...Object.entries(AT_PHOENIX).map(([x, path]) => [x, `https://phoenixcdn.trade/logos/${path}`])]);
/** The logo of a market, or its first letters where there is none in the app. */
export function Coin({ symbol, size = 28 }: { readonly symbol: MarketSymbol; readonly size?: number }) {
  const logo = LOGO[symbol];
  return logo ? <img className={s.coin} src={logo} alt="" width={size} height={size} /> : <span className={s.coin} style={{ width: size, height: size, fontSize: size * 0.34 }} aria-hidden="true">{symbol.slice(0, 3)}</span>;
}
/** The markets of a strategy next to each other, a few of them. */
export function Coins({ symbols, most = 4 }: { readonly symbols: readonly MarketSymbol[]; readonly most?: number }) {
  return <span className={s.row} aria-hidden="true">{symbols.slice(0, most).map((x) => <Coin key={x} symbol={x} size={18} />)}{symbols.length > most && <i>+{symbols.length - most}</i>}</span>;
}
