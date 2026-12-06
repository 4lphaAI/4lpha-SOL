// Ruling 12 caps for live chat orders. Browser-safe (no env, no fetch): the card and the popup show them.
/** Caps from ruling 12. The plane enforces them; the web app checks them first so the card can say why. */
export const LIVE_CAPS = {
  maxMarginUsdc: 100,
  maxLeverage: 5,
  ordersPerDay: 20,
  dailyLossPct: 10,
  /** Applied when the user gave no stop loss; shown on the card. */
  defaultStopPct: "10",
  symbols: ["SOL", "BTC", "ETH", "HYPE"] as readonly string[],
} as const;

export function liveCapsSentence(): string {
  return `Caps: up to ${LIVE_CAPS.maxMarginUsdc} USDC margin and ${LIVE_CAPS.maxLeverage}x per order, ${LIVE_CAPS.ordersPerDay} orders a day, a stop loss on every order (${LIVE_CAPS.defaultStopPct} % if you give none), and live mode turns off after a ${LIVE_CAPS.dailyLossPct} % loss in a day.`;
}
