// The name a person has in public until they choose another one (docs/specs/strategy-builder.md section 19.4): random, a
// little silly, never made from the wallet. The app gives these names to people who did not ask for them, so nothing in
// here insults a group of people or turns into a slur when its sounds are swapped. `foldName` keeps them apart.
import { randomInt } from 'node:crypto';

export const FULL_NAMES: readonly string[] = [
  'Rekt Randy', 'Bagholder Bob', 'Exit Liquidity Larry', 'Buy High Brian', 'Sell Low Sally', 'Margin Call Marge', 'Moonboy Mike', 'Fomo Fiona', 'Stop Loss Steve',
  'Paper Hands Pete', 'Diamond Hands Dana', 'Wick Victim Vic', 'Dip Buyer Dave', 'Liquidated Linda', 'Leverage Lenny', 'Bullish Barry', 'Bearish Becky', 'Funding Fee Fred',
  'Sir Loss A Lot', 'Captain Drawdown', 'Professor Pump', 'Doctor Dump', 'Count Candles', 'Baron von Bags', 'Duke of Dips', 'Uncle Fomo', 'Auntie Volatility',
  'Grandma Longs', 'Grandpa Shorts', 'The Last Buyer', 'Not A Whale', 'Certified Bagholder', 'Almost Profitable', 'Trust Me Bro', 'Two More Weeks', 'Number Go Sideways',
  'Buy The Tip', 'One More Trade', 'Broke But Bullish', 'Ctrl Alt Short', 'Overleveraged Otter', 'Wen Lunch', 'Still Holding', 'Accidental Genius', 'Chart Whisperer',
];
/** Always with a number behind them. */
export const HANDLES: readonly string[] = [
  'Slayer', 'VampKing', 'RektLord', 'MoonGoblin', 'DipWizard', 'WickHunter', 'CandleGremlin', 'FomoFarmer', 'GigaNoob', 'StopLossSloth', 'HodlYeti', 'DegenDuck', 'ChartGoblin',
  'LiquidLlama', 'PaperPanda', 'DiamondDonkey', 'GasFeeGoose', 'MarginMoose', 'TurboTurtle', 'SirBuysHigh', 'LordOfDips', 'NgmiNinja', 'CopeDealer', 'RugDodger', 'WhaleSnack',
  'PumpPirate', 'BagWizard', 'ShortKing', 'LongCat', 'YoloYak', 'WagmiWalrus', 'CandleVampire', 'DumpsterPhoenix', 'NapTrader', 'PonziPenguin',
];
export const NUMBERS: readonly string[] = ['69', '420', '1337', '9000', '007', '404', '101', '247', '777', '42', '999', '360'];
const pick = <T>(list: readonly T[]): T => list[randomInt(list.length)]!;
/** Free or not is for the store to say; the more were taken, the longer the number. */
export function anyNickname(tries: number): string {
  if (tries < 12) return randomInt(2) ? pick(FULL_NAMES) : `${pick(HANDLES)}${pick(NUMBERS)}`;
  // From 1,900 on, so that no short number with a meaning of its own comes out.
  return `${pick(HANDLES)}${randomInt(1_900, tries < 40 ? 10_000 : 10_000_000)}`;
}
