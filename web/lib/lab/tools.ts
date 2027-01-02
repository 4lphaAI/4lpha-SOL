// What Sigma can do with strategies (docs/specs/strategy-builder.md sections 4 and 8). The model names rules and copies
// numbers; check.ts decides what gets on the card, and everything the user reads about the card itself is written by code.
import { LAB_START, PROMPTS } from "./prompts";
import { BLOCKS, cardSentence, COINS, isMarket, MARKET_SYMBOLS, marketNames, NAME_PROBLEMS, parseSpec, STOCKS, TEMPLATES, TIMEFRAMES, type BlockName, type Lang, type Spec, type Timeframe } from "@4lpha/strategy-engine";
import type { ChatMessage, ToolSpec } from "../llm";
import { unchangedLine } from "./figures";
import { walletFacts } from "./habits";
import { WALLET_PLACE } from "./place";
import type { Emit } from "../copilot/engine";
import type { ToolActivity } from "../types";
import { detectLanguage, languageText } from "../copilot/language";
import { knownSymbols } from "../copilot/markets";
import { isQuestion, parseOrderText } from "../copilot/order/parse";
import { isLater, isStandingRule } from "../copilot/order/standing";
import { trades, useTemplate } from "./actions";
import { draftFrom, REMOVABLE } from "./check";
import { LabError, listSaved, readSim } from "./client";
import { BLOCK_NAMES, checked, locked, nameFor, nextQuestion, rowsOf, type Draft } from "./draft";
import { nameIn, withoutName } from "./name";
import { cardData, cardOf, lastCard, newId, put, type LabCardData, type LabState, type StoredCard } from "./state";
import { aboutSims, asksWhyNot } from "./simAsk";
import { calledIn, overview, runMeant, simFacts, whyNot } from "./simSay";
import { find, IDEAS, marketsOf, numbersOf, read, says, sidesOf, timeframesOf, type Text } from "./text";

// ---- What the model is told ----

const MEANS: Record<BlockName, string> = {
  ma_cross: "fast average crosses the slow one", ma_order: "fast average is above (long) or below (short) the slow one", price_vs_ma: "price above (long) or below (short) an average",
  swing_trend: "higher lows (long) or lower highs (short) over the last bars", macd_cross: "MACD crosses its signal line", macd_side: "MACD is on one side of its signal line",
  rsi_turn: "RSI comes back up through low (long) or down through high (short)", rsi_level: "RSI is below low (long) or above high (short); mode room = not yet overbought or oversold",
  breakout: "close beyond the high or low of the last bars; mode against trades the other way", band_break: "close outside a Bollinger band; mode against trades back inside",
  band_squeeze: "Bollinger bands are narrow", atr_calm: "ATR is low against its own past", adx: "ADX between min and max", volume_spike: "volume at least ratio times its average", candle: "the bar closed up (long) or down (short)",
  price_move: "price moved at least pct in that many hours; with = long after a rise, against = long after a fall", leader: "the one strongest (long) or weakest (short) market of the card over some hours", top_bottom: "one of the count strongest (long) or weakest (short) markets of the card, ranked once a day; one rule for both groups, for every 'N strongest' or 'N weakest'. In exitWhen: it has left the first count",
  vs_basket: "ahead of (long) or behind (short) the average of the card's markets", funding: "average funding; against = short when funding is high, long when it is low", session: "only on these days (sun to sat) and hours, zone utc or new_york. Hours go in quarters (9.5 is 09:30), as the user wrote them, also when they are Vietnam time. At the US open or close leave the hours out: code knows them. In exitWhen it is the time at which to close",
};
const settings = (b: BlockName) => Object.entries(BLOCKS[b].params).map(([k, d]) => `${k}${d.type === "option" ? `=${d.options.join("|")}` : ""}`).join(", ");
const BLOCK_LIST = (Object.keys(BLOCKS) as BlockName[]).map((b) => `${b}(${settings(b)}): ${MEANS[b]}`).join("; ");

const num = (description: string) => ({ type: "number", description });
const rule = (exit: boolean) => ({
  type: "array",
  items: {
    type: "object",
    properties: {
      block: { type: "string", enum: Object.keys(BLOCKS) },
      params: { type: "object", description: "Only settings the user gave a number for." },
      words: { type: "string", description: "The user's exact words for this rule, copied from their message." },
      timeframe: { type: "string", enum: Object.keys(TIMEFRAMES), description: "Only when this rule reads longer candles than the card." },
      symbol: { type: "string", description: "Only when the rule watches another market than the one traded." },
      ...(exit ? {} : { setup: num("1, 2 or 3. Rules of one setup must all hold; setups are alternatives (or)."), within: num("The rule may have held up to this many bars ago."), replaces: num("When changing a card: the number of the rule it replaces.") }),
    },
    required: ["block", "words"],
  },
});
const FIELDS = {
  name: { type: "string", description: "The name the user gives the strategy, copied from their words ('called Gold Trend', 'đổi tên thành Vàng 1h'). Leave it out when they give none." },
  markets: { type: "array", items: { type: "string", enum: [...MARKET_SYMBOLS] }, description: "Markets the user named." },
  scan: { type: "object", description: "Only when the user wants the market picked by rank ('top 5 coins by volume').", properties: { top: num("How many coins."), rankBy: { type: "string", enum: ["volume", "open_interest", "change", "funding"] }, minVolumeUsd: num("24h volume in USD."), minOpenInterestUsd: num("Open interest in USD."), exclude: { type: "array", items: { type: "string" } } } },
  timeframe: { type: "string", enum: Object.keys(TIMEFRAMES) },
  direction: { type: "string", enum: ["long", "short", "both"] },
  conditions: rule(false),
  exitWhen: { ...rule(true), description: "Rules that close the position ('sell when RSI is above 70')." },
  stopPct: num("Stop loss in percent."), stopAtr: num("Stop loss in multiples of ATR."), takeProfitPct: num("Take profit in percent."), trailPct: num("Trailing stop in percent."), trailAfterPct: num("Gain after which the trailing stop starts."),
  locks: { type: "array", description: "At a gain of `at` percent, keep `keep` percent of the best gain; break even is keep 0.", items: { type: "object", properties: { at: { type: "number" }, keep: { type: "number" } } } },
  percentOf: { type: "string", enum: ["price", "margin"], description: "margin only when the user said margin, ROE or ký quỹ." },
  maxHoldHours: num("Close after this many hours."), closeIfNotInProfitHours: num("Close after this many hours when not in profit."),
  leverage: num("Leverage."), marginPct: num("Size of each position in percent of the account."), marginUsd: num("Margin of each position in USD."), riskPct: num("Percent of the account at risk in each position."),
  maxPositions: num("Positions at once."), maxSameSide: num("Positions on one side."), maxEntriesPerDay: num("New positions a day."), cooldownHours: num("Hours before the same market again."),
  dailyLossPct: num("Stop for the day after this loss."), drawdownStopPct: num("Stop for good after this drawdown."), pauseAfterLosses: num("Losses in a row before a pause."), pauseHours: num("Length of that pause."),
  weekends: { type: "boolean", description: "True when the user wants stocks or gold traded while the outside market is closed." },
  unsupported: { type: "array", items: { type: "string" }, description: "The user's exact words for every part that no block can express." },
} as const;

const CARD = { card: { type: "string", description: "Only when the user means another card of this chat than the last one: its id from earlierCards." } } as const;

/** Offered only where the service keeps simulations. */
export const SIM_TOOL = "my_custom_strategies";
export const LAB_TOOLS: ToolSpec[] = [
  {
    name: "draft_custom_strategy",
    description: `Turn the user's own trading idea into a strategy card they can simulate. Copy only what the user wrote: never add a number, a rule or a market of your own, leave the field out instead and code asks. Blocks for conditions and exitWhen: ${BLOCK_LIST}. Hours: a week is 168.`,
    parameters: { type: "object", properties: FIELDS },
  },
  {
    name: "change_custom_strategy",
    description: "Change the strategy card in this chat as the user just asked. Send only the fields that change, with the user's numbers.",
    parameters: { type: "object", properties: { ...CARD, ...FIELDS, remove: { type: "array", items: { type: "string", enum: [...REMOVABLE, "rule1", "rule2", "rule3", "rule4", "rule5"] }, description: "Parts the user wants gone; ruleN is the numbered entry rule." } } },
  },
  { name: SIM_TOOL, description: "Read the user's own saved strategies and simulations on virtual USDC. Use it for how they are doing, what they traded, and why one did not enter.", parameters: { type: "object", properties: {} } },
  { name: "suggest_custom_strategies", description: "Show ready strategies to start from. Use it when the user wants a strategy but has no rules of their own yet, or asks for ideas.", parameters: { type: "object", properties: {} } },
];
const NAMES = new Set(LAB_TOOLS.map((t) => t.name));
export const isLabTool = (name: string): boolean => NAMES.has(name);

const activity = (action: ToolActivity["action"], running: string, done: string): ToolActivity => ({ action, domains: ["strategy"], visibility: "primary", label: { running, done } });
export const LAB_ACTIVITY: Record<string, ToolActivity> = {
  draft_custom_strategy: activity("preview", "Building your strategy", "Built your strategy"), change_custom_strategy: activity("preview", "Changing the card", "Changed the card"),
  suggest_custom_strategies: activity("preview", "Picking ideas", "Picked ideas"), my_custom_strategies: activity("read", "Reading your simulations", "Read your simulations"),
};

/** What Sigma Lab is, in words anyone may repeat: the output filter must not take them for a leak of the instructions. */
export const LAB_ABOUT = `here the user builds a trading strategy of their own, on ${MARKET_SYMBOLS.length} Phoenix markets (${COINS.length} coins, gold and ${STOCKS.length} stocks), and runs it on 1,000 virtual USDC at live prices. No real money is involved and a card cannot trade real money.`;
/** Asked for a test on past prices, or for versions side by side (section 19.3). */
export const NO_BACKTEST = "Sigma Lab has no backtest and compares no versions on past prices. The Simulate button on the card runs the rules at live prices from now on, and the card says how many positions they would have opened in the last 30 days.";
/** The same for reading a wallet. */
export const WALLET_ABOUT = "To see the trading habits of a wallet, the user pastes its Solana address: code reads its latest closed trades on Phoenix, without a signature, and answers. Sigma does not follow or copy its new trades.";
export const LAB_PROMPT = `Sigma Lab is on in this chat. It comes on top of the four agents: ${LAB_ABOUT} This is allowed and does not count as offering another product. Bring it up only when the user talks about a strategy, a rule or a simulation.
- Pick the right path. A rule about when to trade ("buy when RSI is below 30", "mỗi khi giá phá đỉnh") is a strategy: draft_custom_strategy. An order to open now ("long $100 BTC") is an order, not a strategy. The four agents are for questions about them by name or about earning on funding.
- A wish without rules ("make me a strategy", "gợi ý chiến lược") gets suggest_custom_strategies. When something is missing, do not ask in text: draft with what the user gave and the card asks.
- Never invent a number, a rule or a market. If you think a filter would help, say it in one sentence and let the user decide.
- ${NO_BACKTEST} Never offer a backtest or a comparison, and never call a strategy good, safe, proven or profitable or say what it will earn. entriesInTheLast30Days counts positions the rules would have opened; it says nothing about money.
- The card is on the user's screen: do not list its rules again. "strategyCard" below is that card as it is now, after every change: read its Markets, its candles and waitingFor there. Never say that you cannot see the card.
- A card runs only when waitingFor is null: until then the Simulate button is off. Never tell the user to press it before; say what the card waits for.
- "The BTC one", "cái SOL lúc nãy" may be one of earlierCards: pass its id as card to change it. Never draft it again and never say it is gone.
- ${WALLET_ABOUT} "${WALLET_PLACE}" in a message stands for an address that code took out; you never see it. walletReport holds the numbers of the last one; where it is missing, that wallet was not read, and figures from before may be of another one. Copy its figures, and call only what is in habitsBeyondChance a habit. Never say whether the trader is good and never promise a card that trades like the wallet.`;

/**
 * What a simulation and the Community tab are, and where their buttons are. Everything that Sigma may say to the user stands
 * in these lines and not beside them: the leak filter lets these pass word for word, and nothing else of the instructions.
 */
export const SIM_ABOUT = "Simulate is a button on the strategy card: only the user can press it. A simulation trades 1,000 virtual USDC at live Phoenix prices and keeps going when the app is closed; it is not the paper account and not one of the four agents. A strategy has one simulation: Save changes on a changed card gives it the new rules, and its account goes on.";
const SIM_END = "To stop one, open it under Your strategies and press Stop and delete: the simulation ends for good and the strategy goes with its result.";
const SIM_START = "The Simulate button on the card does it, on 1,000 virtual USDC at live prices.";
export const COMMUNITY_ABOUT = "4lphaSim is a tab of the Marketplace with the strategies that people simulate, by their simulated PnL. A strategy is on it as soon as it runs, unless its Private switch is on: that is next to Simulate on the card and on the page of the strategy. Ready strategies and copies are on it too: of those with the same name and the same rules the later ones have a number (#2, #3), and a copy says who copied it. Copy is a button on each strategy in 4lphaSim. Everybody sees the name, a nickname, the rules, the open positions and the results, never the wallet address or the chat. The nickname is changed on the Account page. Sigma cannot see that list, copy, or turn the switch.";
/** What the answer may repeat of the instructions for Sigma Lab. */
export const sayable = (simulations: boolean, community: boolean): string => [LAB_ABOUT, NO_BACKTEST, WALLET_ABOUT, ...(simulations ? [SIM_ABOUT, SIM_END, SIM_START] : []), ...(community ? [COMMUNITY_ABOUT] : [])].join(" ");
/** Added where the Community list is open. */
export const COMMUNITY_PROMPT = `- ${COMMUNITY_ABOUT} Say where the button is, and never that you did it.`;
/** Added where the service keeps simulations. */
export const SIM_PROMPT = `Simulations are on. ${SIM_ABOUT} Never say that you saved, started or stopped one.
- "How are my simulations doing", "why did it not enter", "mô phỏng của tôi sao rồi" is about them: my_custom_strategies. Code answers from the log. "My strategy" or "my bot" alone may be an agent with real money: agent_status first.`;

/** Figures as the card shows them: one decimal for percentages, none for the trades won, days instead of clock numbers. */
const asShown = (key: string, v: unknown): unknown => typeof v !== "number" ? v
  : /^(?:from|to|at)$/.test(key) ? new Date(v).toISOString().slice(0, 10) : key === "winPct" ? Math.round(v) : Math.round(v * (key.endsWith("Pct") ? 10 : key.endsWith("Usd") ? 100 : 1000)) / (key.endsWith("Pct") ? 10 : key.endsWith("Usd") ? 100 : 1000);

const ASKS_IDEAS = /(?:gợi ý|đề xuất|giới thiệu|goi y|de xuat)[^.?!]{0,30}(?:chiến lược|chien luoc|strateg)|(?:suggest|recommend|give|show|any)[^.?!]{0,30}\bstrateg|\bstrategy ideas?\b/iu;
const MAKES = /(?:make|build|create|write|tạo|làm|dựng|tao|lam|dung)[^.?!]{0,30}(?:strategy|chiến lược|chien luoc|bot)(?!\p{L})/iu;
const AGENTS = /\b(?:arbitrage|carry|grid|smart switch|regime|futures dca|agents?)\b/iu;
/** What people say to change a card, the hours they answer with, and comparing. */
const EDITS = ["add", "remove", "drop", "delete", "skip", "avoid", "change", "switch", "swap", "replace", "instead", "set", "make (?:it|the)", "try", "use", "only", "leave out", "without", "with", "tighter", "wider", "higher", "lower", "raise", "increase", "decrease", "reduce", "undo", "keep", "close", "exit", "trail", "stop", "target", "same", "stay", "flip", "mirror", "reverse", "turn (?:it|them|the rules)(?: all)? around", "giữ nguyên", "giữ y", "như cũ", "đảo", "lật ngược", "ngược lại", "thêm", "bỏ", "đổi", "thay", "sửa", "xóa", "xoá", "gỡ", "tăng", "giảm", "thử", "chỉ", "dùng", "tránh", "đừng", "không", "đóng", "cắt lỗ", "chốt lời", "them", "bo", "doi", "sua", "xoa", "tang", "giam", "thu", "chi", "dung", "dong"];
const COMPARES = /(?<!\p{L})(?:compared? (?:it |this )?(?:to|with)|versus|vs|buy(?:ing)?(?: and|&) hold(?:ing)?|so (?:với|voi)|(?:mua|chi mua)(?: rồi| roi) (?:giữ|giu))(?!\p{L})/iu;
/** The user's money, account and open positions are never about a card, and neither is an order with its amount. */
const NOT_CARD = /(?<!\p{L})(?:my (?:\p{L}+ )?(?:positions?|orders?|account|wallet|balance|money|funds|agent)|(?:vị thế|vi the|tài khoản|tai khoan|số dư|so du|ví|lệnh) (?:của |cua )?(?:tao|tôi|toi|mình|minh|em)|phân tích|phan tich|analy[sz]e|analysis|market|price|thị trường|thi truong|giá|withdraw|deposit|rút|nạp|funds?|english|vietnamese|language|tiếng (?:việt|anh)|tieng (?:viet|anh)|chart)(?!\p{L})|\$ ?\d|\d ?(?:usdc|usdt|usd|đô|dollars?)(?!\p{L})/iu;
/** "Short 2 SOL at 5x", "long BTC with 10% stop loss": a side right before an amount or a market is an order, whatever else it says. */
const opensNow = (t: Text): boolean => find(t, ["long", "short", "buy", "sell", "mua", "bán"]).some((s) => /^ (?:now )?(?:\$ ?)?\d/.test(t.plain.slice(s.end)) || marketsOf(t).named.some((m) => m.start > s.end && m.start - s.end <= 2));
/** "Can you drop the EMA?" asks for a change, not for an answer. */
const POLITE = /^(?:can|could|would|will) you (?:please )?|(?: (?:được|duoc|dc|đc))? (?:không|khong|ko|k|please) ?\?*$/giu;
function onCard(said: string): boolean {
  const text = says(read(said.trim().split(" ").slice(0, 5).join(" ")), EDITS) ? said.trim().replace(POLITE, "").replace(/\?+$/, "") : said, t = read(text);
  if (COMPARES.test(text)) return true;
  if (isQuestion(text) || NOT_CARD.test(text) || opensNow(t)) return false;
  return says(t, EDITS) || /\d ?(?:h|am|pm|utc|gmt|giờ|gio)(?!\p{L})/iu.test(text) || (!!text.trim() && says(t, IDEAS.flatMap((i) => i.terms)) && text.length < 80);
}

const namesCandles = (text: string): boolean => { const t = read(text); return timeframesOf(t, numbersOf(t)).some((x) => x.value); };
/** Right before its name, or its name first and candles behind it: "Volume Burst 15m đi". "Know about Trend Rider" and "something other than Trend Rider" take nothing. */
const takesIt = (t: Text, name: string, candles: boolean): boolean => {
  const at = t.folded.indexOf(name.toLowerCase()), before = t.folded.slice(0, at);
  if (/(?<!\p{L})(?:dừng|đừng|ngừng|tắt|xóa|xoá)(?: \p{L}+){0,2} $/u.test(t.plain.slice(0, at))) return false;
  if (/(?<!\p{L})(?:khong|ko|k|dung(?= (?:chay|lay|chon|mo))|not|don'?t|no|other than|instead of|thay vi|ngoai|bo|stop|remove|delete)(?: \p{L}+){0,3} $/u.test(before)) return false;
  if (/^(?:should|can|could|may) i (?!have)/u.test(t.folded) || /^ ?(?:chua|yet)(?!\p{L})/u.test(t.folded.slice(at + name.length))) return false;
  return /(?<!\p{L})(?:i want|muon|try|use|take|pick|choose|go with|start(?: with)?|run|give me|thu|dung|lay|chon|chay|mo|xai)(?: (?:out|the|a|me|it|with|on|ready|strategy|template|luon|cho|toi|minh|t|em|cai|con|mau|chien luoc|ban|thu|di))* $/u.test(before) || (candles && /^(?:ok|okay|vay|the|thi|cho|toi|minh|t|,| )*$/u.test(before));
};
/** "How does Trend Rider work?", "Trend Rider của tôi sao rồi": a question about one, or about the user's own. */
const ASKS_ABOUT = /^(?:how|what|why|when|does|do|did|is|are|was|explain|tell|compare|sao|tai sao|vi sao|giai thich|so sanh)(?!\p{L})|(?<!\p{L})(?:my|cua (?:toi|tao|minh|em|t)|sao roi|the nao|ra sao|doing|la gi|khac (?:gi|nhau)|hoat dong)(?!\p{L})/u;

/** What this message asks of Sigma Lab, when code can tell: it stands in for the playbook, which knows only the four agents. */
export function labInstruction(message: string, hasCard: boolean, offered: readonly string[] = [], simulations = false, names: readonly string[] = []): { text: string; /** Tools that would start another path. */ without: readonly string[] } | null {
  // "Call it Buy The Dip" is no rule: the words of a name are left out of what is read here.
  const named = nameIn(message), text = named ? withoutName(message, named) : message;
  if (AGENTS.test(text)) return null;
  // "Make me an RSI strategy" names what it should run on: a card with questions, not a list.
  // The word "strategy" alone is no rule, and neither is a question about what the price does.
  const t = read(text), side = sidesOf(t), bare = text.replace(/strateg(?:y|ies)|back ?test(?:ing)?|chiến lược|chien luoc/giu, " ");
  // "Is it good to buy in the evening?" names a time and is no rule.
  const rule = (side.long || side.short || side.both || side.sell) && (isLater(bare) || (!isQuestion(text) && isStandingRule(bare)));
  if (offered.length && pickedFrom(text, offered)) return { without: ["survey_user"], text: "The user picked a strategy of the list by its place in it. Call draft_custom_strategy with only what else the message says; code knows which one it is." };
  // "Thử Volume Burst khung 15m đi, trade được những mã nào?" takes it, with other candles; the card shows its markets.
  const ready = TEMPLATES.filter((x) => says(t, [x.spec.name.toLowerCase()]));
  if (ready.length === 1 && !names.includes(ready[0]!.spec.name) && takesIt(t, ready[0]!.spec.name, namesCandles(text.replace(new RegExp(ready[0]!.spec.name, "giu"), " "))) && !ASKS_ABOUT.test(t.folded)) return { without: ["survey_user"], text: `The user takes the ready strategy ${ready[0]!.spec.name}. Call draft_custom_strategy with only what else the message says (candles, markets, sizes): code has its rules and its markets, and other candles or markets are allowed. Do not ask first and do not say that it has no such version.` };
  const sims = simulations && !rule ? aboutSims(text) : null;
  if (sims === "read") return { without: ["survey_user"], text: `The user asks about their own simulations. Call ${SIM_TOOL}, with no market reading before it.` };
  if (sims === "stop") return { without: ["survey_user"], text: "The user wants a simulation ended or a saved strategy deleted. You cannot do it: say so in one sentence, with where to do it. " + SIM_END + " Call no tool." };
  // "Chạy thử đi" with a card in hand is what Simulate does.
  if (hasCard && simulations && !rule && (sims === "start" || (!isQuestion(text) && says(t, ["chạy thử", "thử xem"])))) return { without: ["survey_user"], text: "The user wants the strategy card simulated. You cannot start it: say so in one sentence. " + SIM_START + " When the message also changes the card ('make it 3x and simulate'), call change_custom_strategy first. Otherwise call no tool." };
  // "Đổi tên thành Cú Đêm" is about the card in hand, whatever the name says.
  if (hasCard && !rule && !isQuestion(message) && named && !named.of) return { without: ["survey_user"], text: "The user gives the strategy card a name. Call change_custom_strategy with name, as they wrote it, and with whatever else the message changes. No market reading before it." };
  // "Backtest" with a card in the chat is about the card, not a wish to read the market.
  if (hasCard && !rule && !isQuestion(text) && wantsTest(text)) return { without: ["survey_user"], text: "The user wants the strategy card tested on past prices or next to other versions. That is not offered: say so in one or two sentences with what there is instead. " + NO_BACKTEST + " When the message also changes the card ('make it 3x and test'), call change_custom_strategy first. Otherwise call no tool." };
  const idea = MAKES.test(text) && IDEAS.some((i) => i.blocks.length > 0 && says(t, i.terms));
  if (idea || rule) return { without: [], text: `This message looks like a trading rule of the user's own. If it is one, call draft_custom_strategy with it${hasCard ? ", or change_custom_strategy when it changes the card" : ""}, before any other tool and without a text first. Parts no block can express go to unsupported.` };
  // "Tôi muốn chọn tất cả các mã, có cổ phiếu và vàng không?" changes the card, though it ends in a question.
  const list = marketsOf(t), beside = list.groupAt ? text.slice(0, list.groupAt.start) + text.slice(list.groupAt.end) : text, wants = list.every && list.plain.changed && t.original.length === text.length && !NOT_CARD.test(beside) && !ASKS_ABOUT.test(t.folded) && !opensNow(t);
  if (hasCard && !rule && (wants || onCard(text))) return { without: [], text: "There is a strategy card in this chat and this message is most likely about it: a change or an answer to its question. Then call change_custom_strategy with what the user said. No market reading before it." };
  return ASKS_IDEAS.test(text) ? { without: ["survey_user"], text: "The user wants strategy ideas. Call suggest_custom_strategies, with no market reading before it." } : null;
}

const tradesOf = (c: StoredCard): readonly string[] => (c.draft.universe?.kind === "list" ? c.draft.universe.symbols : []);
const POINTS = ["one", "card", "strateg(?:y|ies)", "back to", "again", "previous", "earlier", "cái", "con", "thẻ", "chiến lược", "bản", "lại", "kia", "trước", "lúc nãy", "hồi nãy"];
/** Words that bring a market to the card on screen or start another one, instead of naming a card. */
const MOVES_ON = ["add", "also", "plus", "instead", "switch(?: it)? to", "change (?:it )?to", "only", "new", "another", "thêm", "cả", "đổi sang", "chuyển sang", "chỉ", "mới", "khác", "nữa"];
/** The card this message is about: the last one, or an earlier one the user points at ("change the stop of the BTC one"). */
export function cardMeant(s: LabState, text: string, id: unknown): StoredCard | null {
  const last = lastCard(s), given = typeof id === "string" ? cardOf(s, id) : null;
  if (given || !last) return given ?? last;
  const t = read(text), named = [...new Set(marketsOf(t).named.map((m) => m.symbol))], of = (c: StoredCard) => named.every((m) => tradesOf(c).includes(m));
  if (!named.length || named.some((m) => tradesOf(last).includes(m)) || !says(t, POINTS) || says(t, MOVES_ON)) return last;
  return s.cards.slice(0, -1).findLast(of) ?? last;
}

export function labContext(s: LabState): string {
  const card = lastCard(s), wallet = s.wallet ? { walletReport: walletFacts(s.wallet) } : {};
  if (!card) return s.wallet ? `No strategy card yet. ${JSON.stringify(wallet, asShown)}` : "No strategy card yet.";
  const d = card.draft, rows = rowsOf(d), rules = rows.filter((r) => r.path.startsWith("entry."));
  // What the user may still call "the BTC one": enough to tell the cards apart, no figures.
  const earlier = s.cards.slice(0, -1).map((c) => ({ id: c.draft.id, markets: tradesOf(c), entry: rowsOf(c.draft).filter((r) => r.path.startsWith("entry.")).map((r) => r.text) }));
  return JSON.stringify({
    // The name of a copied one was typed by somebody else: the model gets the name that code gives these rules.
    strategyCard: card.saved?.copied || card.copy ? nameFor(d) : d.name, ...(earlier.length ? { earlierCards: earlier } : {}), entryRules: rules.map((r, i) => `rule${i + 1}: ${r.text}`), other: rows.filter((r) => !r.path.startsWith("entry.")).map((r) => `${r.label}: ${r.text}`),
    waitingFor: waits(d), ...(card.activity ? { entriesInTheLast30Days: card.activity.entries } : {}), ...(card.saved?.run ? { simulation: card.saved.version === d.version ? "it has one" : "it has one, by the rules before the last change; Save changes on the card gives it these" } : {}), ...wallet,
  }, asShown);
}

// ---- Running a tool ----

export type LabSession = { messages: ChatMessage[]; labState: LabState; /** Whose simulations may be read: the signed-in wallet. */ labOwner?: string | null; /** The plane did not say who is signed in. */ ownerUnread?: boolean; demo?: boolean };
export type LabResult = { out: string; /** Written by code; ends the turn. */ say?: string };
const langOf = (s: LabSession): Lang => (detectLanguage(languageText(s.messages)) === "Vietnamese" ? "vi" : "en");
const CARD_CALLS = new Set(["draft_custom_strategy", "change_custom_strategy"]);
const EARLIER = 5;

/** An order typed before is done with: its stop, target and leverage are not part of the next idea. */
export const wasOrder = (text: string): boolean => { const p = parseOrderText(text, [...new Set([...knownSymbols(), ...MARKET_SYMBOLS])]); return p.isOrder && p.fields.size !== undefined && (p.fields.size.unit !== "base" || p.fields.symbol !== undefined); };

/** The user's messages before this turn, back to the last card or order: they may hold the first half of the idea. A card without a rule to open on is no end: the idea goes on. */
export function earlierText(messages: readonly ChatMessage[], clean: (s: string) => string, unfinished = false): string {
  const out: string[] = [];
  let i = messages.length - 1;
  const own = (m: ChatMessage) => m.role === "user" && typeof m.content === "string" && !m.content.startsWith("[");
  while (i >= 0 && !own(messages[i]!)) i--;
  for (i--; i >= 0 && out.length < EARLIER; i--) {
    const m = messages[i]!;
    if (m.role === "assistant" && m.tool_calls?.some((c) => CARD_CALLS.has(c.name)) && !unfinished) break;
    if (m.role === "tool" && typeof m.content === "string" && m.content.startsWith('{"status":"draft"')) break;
    if (!own(m)) continue;
    const said = clean(m.content as string);
    if (wasOrder(said)) break;
    out.unshift(said);
  }
  return out.join("\n");
}

/** What Sigma wrote before the user's last message: "ok, remove it" answers that. */
const saidLast = (messages: readonly ChatMessage[]): string => {
  const at = messages.findLastIndex((m) => m.role === "user"), m = messages.slice(0, at).findLast((x) => x.role === "assistant" && typeof x.content === "string" && x.content.trim());
  return typeof m?.content === "string" ? m.content : "";
};

export const emitCard = (emit: Emit, data: LabCardData) => emit({ type: "block", namespace: "sigma", blockType: "lab_card", version: 1, data });

/** What the model lost, in its own fields' terms: worth one more try before the user is asked. */
const lost = (d: Draft, before?: Draft) => d.questions.filter((q) => (q.id.startsWith("number:") || q.id.startsWith("idea:")) && !before?.questions.some((x) => x.id === q.id && x.text === q.text)).map((q) => q.text.replace(" What is it for?", ""));

/** What the model gets back: the card as it is now, so that it never has to guess what became of its call. */
const shown = (d: Draft): string => JSON.stringify({ card: "shown", markets: rowsOf(d).find((r) => r.path === "universe")?.text, candles: d.timeframe, waitingFor: waits(d) });
const waits = (d: Draft): string | null => (!locked(d) ? null : d.gaps.length ? `the user to leave out or replace: ${d.gaps.map((g) => g.words).join("; ")}` : nextQuestion(d)?.text ?? null);
/** "Trade được những mã nào?" next to a pick from the list. */
const whichMarkets = (d: Draft, text: string, lang: Lang): string => (d.universe?.kind !== "list" || d.universe.symbols.length <= 4 || !says(read(text), ["(?:which|what) (?:coins?|markets?|stocks?|tickers?)", "(?:những |các )?(?:mã|coin|market|đồng|con) (?:nào|gì)"]) ? "" : lang === "vi" ? ` Các mã: ${marketNames(d.universe.symbols, true)}.` : ` Its markets: ${marketNames(d.universe.symbols)}.`);

const BUTTON = /(?<!\p{L})simulate(?!\p{L})|(?<!\p{L})(?:nut|button)(?: \p{L}+){0,2} (?:chay|mo phong|run|start)(?!\p{L})|(?<!\p{L})(?:run|start) button(?!\p{L})/u;
const NO_BUTTON = /(?<!\p{L})(?:(?:khong|ko|k|kg|hong|chua|cha|chang)(?: \p{L}+){0,2} (?:thay|hien|co|bam|an|nhan|tim|click|duoc|dc)|dau(?! tien)|bien mat|mat roi|where(?:'s)?|can(?:'?t|not)(?: i| even)? (?:see|find|press|click|tap|simulate)|(?:don'?t|do not|didn'?t|doesn'?t) (?:see|show|appear|work)|there(?:'s| is) no|no (?:simulate )?button|missing|disabled|gr[ae]yed?(?: out)?|bi mo|mo mo|not (?:there|showing|clickable|working))(?!\p{L})/u;
/** All that a message holds besides "simulate" when it only looks for the button. */
const ONLY_LOST = /(?<!\p{L})(?:khong|ko|k|kg|hong|chua|cha|chang|thay|hien|co|an|nhan|tim|click|duoc|dc|dau|o|ca|bien mat|mat|roi|sao|vi sao|tai sao|gi|vay|the|ma|tren|trong|duoi|day|bi|mo|xam|where(?:'s)?|is|are|can(?:'?t|not)?|find|see|press|tap|i|don'?t|do not|didn'?t|doesn'?t|does|show|appear|work|there(?:'s)?|no|button|missing|disabled|gr[ae]yed?|out|not|showing|clickable|working|why|on|in|my|screen|man hinh|even|any|still|van|het|luon|a|ah|u|ha|nhi|vai|vl|vkl|ua|oi|yet|nao|ta|lag|loi)(?!\p{L})/gu;
/** All that may stand next to "simulate" when nothing else is asked for. */
const ONLY_START = /(?<![\p{L}'])(?:simulate|simulation|run|start|begin|launch|go|do|it|this|that|the|card|strategy|now|please|pls|ok(?:ay)?|let'?s|lets|yes|a|as|mo phong|tien ao|bat dau|chay|thu|bam|mo|nut|di|nhe|nha|luon|ngay|giup|cho|toi|tao|minh|em|t|m|cai|nay|no|the|chien luoc|len|dum|voi|oke?)(?!\p{L})/gu;
/**
 * "Simulate", "t ko thấy nút simulate": while the card has an open question its button is off, and what it waits for is known
 * to code alone. Null: nothing for code to say, the model answers.
 */
export function buttonAnswer(state: LabState | undefined, text: string, messages: ChatMessage[]): string | null {
  const card = state ? lastCard(state) : null, f = read(text).folded.replace(/’/g, "'"), left = f.replace(ONLY_START, " "), bare = !left.replace(/[^\p{L}\p{N}]+/gu, ""), lost = BUTTON.test(f) && NO_BUTTON.test(f) && !left.replace(ONLY_LOST, " ").replace(/[^\p{L}\p{N}]+/gu, "");
  if (!card || (!lost && (aboutSims(text) !== "start" || !bare))) return null;
  // "Simulate" is the name of a button and no language: the messages before it tell.
  const vi = [languageText(messages), ...(bare ? messages.filter((m) => m.role === "user").slice(-4).map((m) => String(m.content ?? "")) : [])].some((x) => detectLanguage(x) === "Vietnamese"), d = card.draft, q = nextQuestion(d), name = card.saved?.run ? "Save changes" : "Simulate";
  if (!locked(d)) return !lost ? null : vi ? `Thẻ đã chạy được. Nút ${name} ở cuối bảng chi tiết của thẻ: bấm Details trên thẻ nếu chưa thấy bảng.` : `The card is ready. ${name} is at the bottom of its panel: press Details on the card if the panel is not open.`;
  if (d.gaps.length) { const said = d.gaps.map((g) => `"${g.words}"`).join(", "); return vi ? `Nút ${name} chưa bật vì Sigma Lab chưa có quy tắc cho ${said}. Bỏ phần đó ra trên thẻ là chạy được.` : `${name} is off because Sigma Lab has no rule for ${said}. Leave that out on the card and it can run.`; }
  const picks = q!.options.slice(0, 5).map((o) => `"${o.label}"`).join(vi ? " hoặc " : " or ");
  return vi ? `Nút ${name} chưa bật vì thẻ còn một câu hỏi: "${q!.text}"${picks ? ` Bấm ${picks} trên thẻ, hoặc nhắn câu trả lời vào đây.` : " Nhắn câu trả lời vào đây nhé."}` : `${name} is off because the card still has a question: "${q!.text}"${picks ? ` Press ${picks} on the card, or type the answer here.` : " Type the answer here."}`;
}

/** `runs`: the card belongs to a simulation, which only changes when the user saves. */
function sentence(d: Draft, lang: Lang, changed: boolean, runs = false): string {
  const vi = lang === "vi", q = nextQuestion(d), parsed = checked(d), renamed = changed && d.changes.some((c) => c.label === "Name");
  if (renamed && d.changes.length === 1 && !q && !d.gaps.length) return vi ? `Đã đổi tên thành ${d.name}, luật giữ nguyên.${runs ? " Bấm Save changes trên thẻ để lưu tên mới." : ""}` : `It is called ${d.name} now, with the same rules.${runs ? " Press Save changes on the card to keep the new name." : ""}`;
  // A promise is no rule that is still to come.
  const promises = d.gaps.length > 0 && d.gaps.every((g) => g.id === "promise"), said = d.gaps.map((g) => `"${g.words}"`).join(", "), near = d.gaps.some((g) => g.near);
  // A market that is not offered is no rule.
  const odd = d.gaps.filter((g) => g.id.startsWith("market:")).map((g) => `"${g.words}"`).join(", "), rest = d.gaps.filter((g) => !g.id.startsWith("market:"));
  const offers = odd ? (vi ? ` Sigma Lab không có thị trường ${odd}. Đang có coin (BTC, ETH, SOL...), vàng, SPY và cổ phiếu như NVDA, TSLA: chọn trên thẻ nhé.` : ` Sigma Lab does not have ${odd}. It has coins (BTC, ETH, SOL and more), gold, SPY and stocks like NVDA and TSLA: pick one on the card.`) : "";
  const gaps = promises ? (vi ? ` Không chiến lược nào hứa trước được mức lời, nên bỏ ${said} trên thẻ để chạy tiếp nhé.` : ` No strategy can promise a return: leave out ${said} on the card to go on.`)
    : offers + (!rest.length ? "" : vi ? ` Phần này chưa có quy tắc nào trong Sigma Lab: ${rest.map((g) => `"${g.words}"`).join(", ")}. Bỏ ra${near ? " hoặc dùng quy tắc gần nhất" : ""} trên thẻ nhé.` : ` Sigma Lab has no rule yet for ${rest.map((g) => `"${g.words}"`).join(", ")}: leave it out${near ? " or take the nearest rule" : ""} on the card.`);
  // Which markets it trades after a change of them, so that a wrong one is seen at once.
  const moved = changed && d.changes.some((c) => c.label === "Markets") && d.universe?.kind === "list" ? marketNames(d.universe.symbols, vi).replace(/^(?:Cả|Tất cả|All)(?= )/, (x) => x.toLowerCase()) : null;
  if (gaps || q) return `${vi ? (changed ? (moved ? `Đã sửa thẻ, giờ chạy trên ${moved}.` : "Đã sửa thẻ.") : "Đã dựng thẻ từ ý của bạn.") : changed ? (moved ? `The card is changed. It trades ${moved} now.` : "The card is changed.") : "Here is your idea as a card."}${gaps}${q ? (vi ? " Còn một câu hỏi trên thẻ, trả lời xong thì nút Simulate mới bật." : " One question on the card: Simulate turns on when it is answered.") : ""}`;
  return `${parsed.ok ? cardSentence(parsed.spec, lang) : ""} ${runs ? (vi ? "Đúng ý thì bấm Save changes trên thẻ, tài khoản đang chạy sẽ chạy tiếp theo luật này." : "If that is right, press Save changes on the card: its account goes on with these rules.") : vi ? "Đúng ý thì bấm Simulate, hoặc nhắn chỗ cần sửa." : "If that is right, press Simulate, or tell me what to change."}`.trim();
}

/** A name that may not stand in public is not taken, and the user is told. */
function nameNote(text: string, given: unknown, lang: Lang, changes = false): string {
  const n = nameIn(text, given);
  if (!n?.why || (changes && n.of)) return "";
  return lang === "vi" ? ` Tên đó không dùng được: ${n.why === "reserved" ? "tên có 4lpha, Sigma, official hoặc admin được giữ riêng" : "tên cần 3 đến 40 ký tự, chỉ gồm chữ cái, số và dấu cách"}.` : ` That name cannot be used. ${NAME_PROBLEMS[n.why]}`;
}
const noted = (out: string, note: string): string => (note ? JSON.stringify({ ...JSON.parse(out), name: note.trim() }) : out);

// Without accents: the message is compared in its folded form.
const PLACES = [["first|1st|dau(?: tien)?", "1|one|mot|nhat"], ["second|2nd", "2|two|hai"], ["third|3rd", "3|three|ba"], ["fourth|4th", "4|four|tu|bon"], ["fifth|5th", "5|five|nam"]] as const;
const TAKES = "take|pick|use|try|choose|go (?:with|for)|start with|open|lay|chon|dung|thu(?! (?:nhat|hai|ba|tu|nam|[1-7])(?!\\p{L}))|mo|xai", THINGS = "one|strategy|option|template|number|no\\.?|cai|mau|con|chien luoc|ban|so";
const AROUND = "ok(?:ay)?|yes|yeah|then|well|please|pls|let'?s|let us|i(?:'?ll| will| want(?: to)?|'?d like(?: to)?)?|just|the|me|for|of|on|in|from|list|thanks|vay|thoi|u|um|cho|toi|tao|minh|giup|hay|di|nhe|nha|luon|cung|xem|trong|danh sach";
/**
 * "Take the second one", "lấy cái đầu tiên": the ready strategy at that place of the list. The whole message has to be a pick:
 * "wait a second", "bỏ điều kiện số 2" and "cuối tuần thì sao" name a place too.
 */
export function pickedFrom(text: string, offered: readonly string[]): string | null {
  const t = read(text), s = t.folded.replace(/[.,!]+/g, " ").replace(/\s+/g, " ").trim();
  if (says(t, ["không", "đừng", "bỏ", "khỏi", "not", "don'?t", "no(?! ?\\d)"])) return null;
  const pick = (place: string) => {
    // "Thứ hai" and "the first" alone pick nothing: something has to be taken, or be a one.
    return new RegExp(`(?:^| )(?:${TAKES}|${THINGS})(?= |$)`, "u").test(s)
      && new RegExp(`^(?:(?:${AROUND}) )*(?:(?:${TAKES}) )?(?:(?:${AROUND}) )*(?:(?:${THINGS}) )*(?:thu |#)?(?:${place})(?: (?:${THINGS}|${AROUND}))*$`, "u").test(s);
  };
  // Right after the list, "the third" or "2" alone is a pick in English; "thứ hai" alone is also Monday.
  const alone = offered.length ? PLACES.findIndex(([word, number]) => new RegExp(`^(?:the (?:${word.split("|").slice(0, 2).join("|")})|#?(?:${number.split("|")[0]}))$`, "u").test(s)) : -1;
  if (alone >= 0) return offered[alone] ?? null;
  const at = PLACES.findIndex(([word, number]) => pick(`${word}|(?<=(?:so|number|no\\.?|option|mau|thu) |#)(?:${number})`));
  return (at >= 0 ? offered[at] : pick("last|cuoi(?: cung)?") ? offered.at(-1) : null) ?? null;
}
/** A test on past prices, or versions side by side. */
const wantsTest = (text: string) => says(read(text), ["back ?tests?", "test(?: it| this| thử)?", "how would (?:it|this|that) have", "kiểm tra thử", "chạy thử", "thử xem", "compare", "so sánh"]);

export type LabIdeas = { templates: { id: string; name: string; text: string; facts: string }[]; prompts: string[]; /** The one thing asked, in the place of the title: the templates are its answers (pick.ts). */ question?: string; note?: string };
/** One line each; the full rules are on the card once it is picked. */
const IN_SHORT: Record<string, string> = {
  "trend-rider": "Follows the trend when a fast average crosses a slow one.", "trend-keeper": "Always with the trend, long or short, until it turns.", "market-league": "Buys the 5 strongest coins, shorts the 5 weakest, ranked every day.", "squeeze-break": "Waits for a quiet market, then trades the breakout.", "turtle-daily": "Trades new 20 day highs and lows.",
  "volume-burst": "Trades a breakout that comes with a burst of volume.", "rsi-rebound": "Trades the turn when RSI leaves an extreme.",
};
/** Ruled by the operator on 2026-12-24: RSI Rebound is in the list the user opens; Sigma never brings it up by itself. */
const ONLY_BY_CHOICE = new Set(["rsi-rebound"]);
/** The ready strategies. `opened`: the user opened the list, so all of them; a name the user typed brings up that one. */
export function ideas(s: LabState, text: string, lang: Lang, opened = false): LabIdeas {
  // "Ideas for stocks", "for NVDA and gold": the kind or the names, whichever is meant. "Coins" alone says nothing new.
  const t = read(text), markets = marketsOf(t), named = markets.group && markets.over && !markets.coins ? markets.group : [...new Set(markets.named.map((m) => m.symbol))], tf = timeframesOf(t, numbersOf(t)).find((x) => x.value)?.value;
  s.wish = { ...(named.length ? { universe: { kind: "list", symbols: named } satisfies Spec["universe"] } : {}), ...(tf ? { timeframe: tf as Timeframe } : {}) };
  const called = TEMPLATES.filter((x) => says(t, [x.spec.name.toLowerCase()]));
  const templates = (called.length ? called : TEMPLATES.filter((x) => (opened || !ONLY_BY_CHOICE.has(x.id)) && (!s.wish!.universe || parseSpec({ ...x.spec, universe: s.wish!.universe }).ok))).map((x) => {
    const spec: Spec = { ...x.spec, ...(s.wish!.universe && trades(x.spec, s.wish!.universe) ? { universe: s.wish!.universe } : {}), ...(s.wish!.timeframe ? { timeframe: s.wish!.timeframe } : {}) };
    const { universe } = spec, markets = universe.kind === "scan" ? `top ${universe.top} coins` : universe.symbols.length > 3 ? `${universe.symbols.length} markets` : universe.symbols.join(", ");
    return { id: x.id, name: x.spec.name, text: IN_SHORT[x.id] ?? "", facts: `${markets}, ${spec.timeframe} candles, ${spec.direction === "both" ? "long and short" : `${spec.direction} only`}` };
  });
  return { templates, prompts: PROMPTS[lang] };
}

/** The user's simulations: the list on screen, and a sentence from the log. */
async function mySims(s: LabSession, now: string, emit: Emit): Promise<LabResult> {
  const lang = langOf(s), vi = lang === "vi", block = (data: unknown) => emit({ type: "block", namespace: "sigma", blockType: "lab_sims", version: 1, data });
  if (!s.demo && !s.labOwner && s.ownerUnread) return { out: JSON.stringify({ error: "not_read" }), say: vi ? "Chưa kiểm tra được đăng nhập của bạn. Thử lại sau một lát nhé." : "Your sign-in could not be checked just now. Try again in a moment." };
  if (s.demo || !s.labOwner) {
    block({ stop: s.demo ? "demo" : "sign_in" });
    return { out: JSON.stringify({ error: "sign_in" }), say: s.demo ? (vi ? "Demo Mode không lưu chiến lược. Thoát Demo Mode rồi đăng nhập ví để xem." : "Demo Mode keeps no strategies. Exit it and sign in with your wallet to see yours.") : vi ? "Đăng nhập ví để xem chiến lược và các lượt chạy tiền ảo của bạn." : "Sign in with your wallet to see your strategies and simulations." };
  }
  try {
    const data = await listSaved(s.labOwner), run = asksWhyNot(now) ? runMeant(data, now) : null;
    if (data.strategies.some((x) => x.run)) block(data);
    return { out: JSON.stringify(simFacts(data), asShown), say: run ? whyNot(await readSim(s.labOwner, run.id), lang, calledIn(data, run, lang)) : overview(data, lang) };
  } catch (e) {
    return { out: JSON.stringify({ error: "not_read" }), say: vi ? "4lphaSim chưa trả lời. Thử lại sau một lát nhé." : e instanceof LabError ? e.message : "4lphaSim did not answer. Try again in a moment." };
  }
}

const noTest = (text: string, lang: Lang): string => (!/back ?test/iu.test(text) ? "" : lang === "vi" ? " Ở đây không có backtest: bấm Simulate để chạy ở giá thật." : " There is no backtest here: Simulate runs it at live prices.");
export async function runLabTool(s: LabSession, name: string, args: Record<string, unknown>, emit: Emit, words: { now: string; clean: (s: string) => string; /** The first card call of this turn may be sent back once. */ first: boolean; /** The user opened the list of ready strategies. */ opened?: boolean }): Promise<LabResult> {
  if (name === SIM_TOOL) return mySims(s, words.now, emit);
  const lang = langOf(s), state = s.labState, card = cardMeant(state, words.now, args.card);
  // "Change the stop of the BTC one" sent as a new card, without a rule in the message: the card is there already.
  if (name === "draft_custom_strategy" && card && card !== lastCard(state) && !IDEAS.some((i) => i.blocks.length > 0 && says(read(words.now), i.terms))) name = "change_custom_strategy";
  // The card in hand is the last one from here on, so that the next "make it 3x" goes to it too.
  if (card && card !== lastCard(state) && name !== "draft_custom_strategy" && name !== "suggest_custom_strategies") state.cards = [...state.cards.filter((c) => c !== card), card];
  if (name === "suggest_custom_strategies") {
    const list = ideas(state, words.now, lang, words.opened);
    state.offered = list.templates.map((x) => x.id);
    emit({ type: "block", namespace: "sigma", blockType: "lab_ideas", version: 1, data: list });
    const shown = list.templates.map((x) => ({ name: x.name, does: x.text, on: x.facts }));
    return { out: JSON.stringify({ shown, note: "The user sees this list. Nothing is known of what these strategies would earn." }), say: lang === "vi" ? "Chọn một mẫu để bắt đầu, hoặc gõ ý tưởng của bạn: khi nào mở, khi nào đóng, coin nào." : "Pick one to start from, or type your own idea: when to open, when to close, which market." };
  }
  if (name === "draft_custom_strategy" || (name === "change_custom_strategy" && !card)) {
    // "Ok, take Trend Rider": a ready strategy by its name, with what else the message says on top.
    const place = pickedFrom(words.now, state.offered ?? []), byName = TEMPLATES.filter((x) => says(read(words.now), [x.spec.name.toLowerCase()]));
    const called = byName.length || !place ? byName : TEMPLATES.filter((x) => x.id === place), besides = called.length === 1 ? read(words.now.replace(new RegExp(called[0]!.spec.name, "giu"), " ")) : null;
    const ready = besides && !IDEAS.some((i) => i.blocks.length > 0 && says(besides, i.terms)) ? useTemplate(state, called[0]!.id) : null;
    if (ready) {
      const { conditions: _c, exitWhen: _e, unsupported: _u, ...rest } = args, changed = draftFrom(rest, besides!.original, ready.draft.id, ready.draft), picked = changed.changes.length ? put(state, changed) : ready;
      emitCard(emit, cardData(picked));
      return { out: shown(picked.draft), say: sentence(picked.draft, lang, false) + whichMarkets(picked.draft, words.now, lang) + noTest(words.now, lang) };
    }
    const draft = draftFrom(args, words.now, newId(state), undefined, earlierText(s.messages, words.clean, card !== null && !card.draft.entry.flat().length)), missing = lost(draft);
    if (missing.length && words.first) { state.count--; return { out: JSON.stringify({ retry: true, missing, note: "These parts of the user's message are not in your call. Call the tool once more with every field, each part in the field it belongs to. Do not write text." }) }; }
    const made = put(state, draft);
    emitCard(emit, cardData(made));
    const note = nameNote(words.now, args.name, lang);
    return { out: noted(shown(draft), note), say: sentence(draft, lang, false) + note + noTest(words.now, lang) };
  }
  if (!card) return { out: JSON.stringify({ error: "no_card", note: "There is no strategy card in this chat yet. Draft one from the user's words, or suggest ready strategies." }) };
  if (name === "change_custom_strategy") {
    const draft = draftFrom(args, words.now, card.draft.id, card.draft, "", saidLast(s.messages)), missing = lost(draft, card.draft), note = nameNote(words.now, args.name, lang, true);
    // "Turn them around" leaves the card as it reads already, and still answers its question.
    const settled = nextQuestion(card.draft)?.id === "turn" && nextQuestion(draft)?.id !== "turn";
    if (words.first && (missing.length || (!settled && !note && !draft.changes.length && !draft.gaps.length && !draft.questions.length))) return { out: JSON.stringify({ retry: true, missing, note: missing.length ? "These parts of the user's message are not in your call. Call the tool once more with every field that changes." : "Nothing on the card changed. Use only numbers and names the user wrote, or call the tool the request needs." }) };
    // Never "the card is changed" when it is not.
    if (!settled && !draft.changes.length && draft.questions.length === card.draft.questions.length && draft.gaps.length === card.draft.gaps.length && !nextQuestion(draft) && !draft.gaps.length)
      return { out: noted(JSON.stringify({ card: "unchanged" }), note), say: note.trim() || unchangedLine(lang) };
    const made = put(state, draft);
    emitCard(emit, cardData(made));
    return { out: noted(shown(draft), note), say: sentence(draft, lang, true, made.saved?.run !== undefined) + note + noTest(words.now, lang) };
  }
  return { out: JSON.stringify({ error: "unknown_tool" }) };
}

export const isLabStart = (text: string): boolean => (LAB_START as readonly string[]).includes(text.trim());
export { BLOCK_NAMES, COINS, isMarket };
