// The markets a strategy card may use (docs/specs/strategy-builder.md, section 5.2). Leverage limits and fees were read
// from Phoenix's public market registry on 2026-12-24 and 2026-12-30. The list is a constant the operator changes. A coin has
// to allow MAX_LEVERAGE and must not be isolated-only: one that does not would lower every card that trades all coins.

export type MarketKind = 'crypto' | 'stock' | 'gold';
export interface MarketInfo {
  readonly kind: MarketKind;
  readonly maxLeverage: number;
  /** Phoenix allows this market only with its own margin: it cannot reach the rest of the account. */
  readonly isolatedOnly: boolean;
}

const market = (kind: MarketKind, maxLeverage: number, isolatedOnly = false): MarketInfo => ({ kind, maxLeverage, isolatedOnly });

export const MARKETS = {
  BTC: market('crypto', 40),
  ETH: market('crypto', 25),
  SOL: market('crypto', 25),
  ZEC: market('crypto', 10),
  HYPE: market('crypto', 10),
  NEAR: market('crypto', 10),
  PUMP: market('crypto', 10),
  ENA: market('crypto', 10),
  ONDO: market('crypto', 10),
  XRP: market('crypto', 15),
  DOGE: market('crypto', 10),
  BNB: market('crypto', 10),
  ADA: market('crypto', 10),
  LINK: market('crypto', 10),
  SUI: market('crypto', 10),
  AVAX: market('crypto', 10),
  LTC: market('crypto', 10),
  TRX: market('crypto', 10),
  UNI: market('crypto', 10),
  AAVE: market('crypto', 10),
  ARB: market('crypto', 15),
  JUP: market('crypto', 10),
  WLD: market('crypto', 10),
  CRV: market('crypto', 10),
  MORPHO: market('crypto', 5),
  MON: market('crypto', 5),
  LIT: market('crypto', 5),
  VVV: market('crypto', 5),
  FARTCOIN: market('crypto', 10),
  kPEPE: market('crypto', 10),
  GOLD: market('gold', 25, true),
  SPY: market('stock', 20),
  NVDA: market('stock', 20),
  TSLA: market('stock', 20),
  AAPL: market('stock', 20),
  GOOGL: market('stock', 20),
  AMZN: market('stock', 20),
  MSFT: market('stock', 20),
  META: market('stock', 20),
  QQQ: market('stock', 20),
  COIN: market('stock', 10),
  MSTR: market('stock', 10),
  HOOD: market('stock', 10),
  CRCL: market('stock', 10),
  PLTR: market('stock', 10),
  AMD: market('stock', 10),
  INTC: market('stock', 10),
  MU: market('stock', 15),
  TSM: market('stock', 10),
  NFLX: market('stock', 10),
  ORCL: market('stock', 10),
} as const satisfies Readonly<Record<string, MarketInfo>>;

export type MarketSymbol = keyof typeof MARKETS;
export const MARKET_SYMBOLS = Object.keys(MARKETS) as readonly MarketSymbol[];
export const COINS = MARKET_SYMBOLS.filter((s) => MARKETS[s].kind === 'crypto');
export const STOCKS = MARKET_SYMBOLS.filter((s) => MARKETS[s].kind === 'stock');
export const isMarket = (s: unknown): s is MarketSymbol => typeof s === 'string' && Object.hasOwn(MARKETS, s);

/** Phoenix taker fee, each side. */
export const TAKER_BPS = 3.5;
/** Phoenix liquidation fee. */
export const LIQUIDATION_BPS = 10;
/** Maintenance margin as a share of the initial margin at the market's maximum leverage (Phoenix risk factor 50 %). */
export const MAINTENANCE_RATIO = 0.5;
/** Slippage outside the outside market's hours, as a multiple of the recorded cost, until weekend costs are measured. */
export const CLOSED_HOURS_COST = 3;
export const START_EQUITY = 1_000;
/** A run ends below this equity, and an entry below this margin is skipped. */
export const MIN_USDC = 10;
export const MAX_LEVERAGE = 5;
/** Five long and five short at once (section 22.4). */
export const MAX_POSITIONS = 10;
