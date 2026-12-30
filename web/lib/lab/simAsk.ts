// What a message says about simulations, as far as code can tell. It runs on every chat message while simulations are on,
// and what it decides ends the turn, so it only takes messages that name a simulation: "my strategy" may be an agent with
// real money, and "tiền ảo" is the everyday word for crypto. The rest is the model's to read.
import { isQuestion, parseOrderText } from "../copilot/order/parse";
import { marketsOf, read } from "./text";

/** Without accents: the message is compared in its folded form. */
const NOUN = String.raw`(?:simulations?|4lpha ?sim|mo phong|(?:lan|luot|con|bot|ban|chien luoc) (?:dang )?chay (?:thu )?(?:bang |voi |tren )?(?:tien )?ao|chay (?:thu )?(?:bang |voi |tren )?tien ao)`;
const SAVED = String.raw`(?:(?:my |the )?saved strateg(?:y|ies)|strateg(?:y|ies) (?:that )?i(?:'ve| have)? saved|chien luoc (?:toi |tao |minh |em )?da luu|chien luoc da luu (?:cua )?)`;
const re = (s: string) => new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${s})(?![\p{L}\p{N}])`, "u");
const NAMED = re(`${NOUN}|${SAVED}`);
const ENDS = re(String.raw`(?:(?:stop|end|cancel|kill|turn off|shut down|delete|remove)(?: \p{L}+){0,3} ${NOUN}|(?:delete|remove)(?: \p{L}+){0,2} ${SAVED}|(?:dung|tat(?! (?:ca|may|app|web|trinh duyet|dien thoai))|ngung|ket thuc|xoa|huy)(?: (?!thi )\p{L}+){0,4} ${NOUN}|xoa(?: \p{L}+){0,3} ${SAVED})`);
const RUNS = re(String.raw`simulate|run (?:it|this|that|the card) (?:as |in |on )?(?:a |an )?(?:simulation|virtual)|(?:start|run|launch|begin) (?:a |the |this |my )?simulation|(?:chay|bat dau|mo)(?: \p{L}+){0,2} (?:mo phong|tien ao)|mo phong (?:di|thu|no|cai nay|the nay|giup|gium|luon)|chay ao`);
const EXPLAINS = re(String.raw`difference|differ|differs|different from|what(?:'s| is| are| does)(?: a| the)? simulations?|how (?:does|do|long|many|much)(?: \p{L}+){0,4} simulations? (?:work|run|last|cost|keep)|how many simulations can|mean|means|khac (?:gi|nhau|biet)|la gi|nghia la|hoat dong (?:sao|nhu the nao|the nao)`);
const ASKS = re(String.raw`how|what|which|why|show|list|see|check|status|doing|any|did|sao|the nao|bao nhieu|xem|toi dau|lai|lo|chua|gi|nao|cua (?:tao|toi|minh|em|t|m)|on khong|on ko`);
const TELLS = re(String.raw`sao roi|the nao|ra sao|bao nhieu|lai|lo|toi dau|on (?:khong|ko)`);
/** "Does the simulation keep going?" is about simulations; "has my simulation traded?" is about this user's. */
const OWN = re(String.raw`(?:my|our)(?: \p{L}+){0,2} (?:${NOUN})|${SAVED}`);
/** A text that names simulations, in the words above. */
export const NAMES_SIMS = /simulat|mô phỏng|chạy (?:thử )?(?:tiền )?ảo/iu;
const YOURS = /(?<!\p{L})your(?: [\p{L}\p{N}.,%-]+){0,4} simulations?(?!\p{L})|(?:mô phỏng|chạy (?:thử )?(?:tiền )?ảo)[^.!?]{0,40}(?<!\p{L})(?:của|cho) (?:bạn|mày|anh|chị|em)(?!\p{L})/iu;
/** The user asked how their simulations do, or the reply says it. */
export const ownSims = (asked: string, reply: string): boolean => YOURS.test(reply) || aboutSims(asked) === "read";
const WISH = /^(?:(?:can|could|will|would) (?:you|u|we)|please|pls|ok|now|let'?s|i want)\b/iu;

/** `start`: "simulate it", "chạy tiền ảo đi". `read`: "how is my simulation doing". `stop`: "stop my simulation". */
export function aboutSims(text: string): "start" | "stop" | "read" | null {
  const t = read(text), s = t.folded, order = parseOrderText(text, marketsOf(t).named.map((m) => m.symbol));
  // "Simulate a $100 long on BTC" is an order for the paper account.
  if (order.fields.size !== undefined && order.fields.side) return null;
  if (EXPLAINS.test(s)) return null;
  if (ENDS.test(s) && !/^(?:why|should|did|has|does|sao|vi sao|tai sao|co nen)/u.test(s.trim())) return "stop";
  if (RUNS.test(s) && !TELLS.test(s) && (!isQuestion(text) || WISH.test(text.trim())) && !/^(?:how|what|which|why|show|sao|vi sao)/u.test(s.trim())) return "start";
  return NAMED.test(s) && (ASKS.test(s) || OWN.test(s)) ? "read" : null;
}

const ENTERS = String.raw`(?:enter\w*|open\w*|trad(?:e|es|ed|ing)|buy\w*|bought|sell\w*|sold|short\w*|long\w*|tak(?:e|es|en|ing)|took|fir(?:e|ed|ing)|trigger\w*|position|positions|signals?|orders?|start\w*|do(?:ne|ing)?|did|anything|happen\w*)`;
const VAO = String.raw`(?:vao|mo|mua|ban|trade|dat|khop|long|short|lam|chay|giao dich|co (?:lenh|tin hieu|vi the)|thay)`;
const WHY_NOT = [re(String.raw`(?:why|how come|reason)(?: [\p{L}'’]+){0,8} (?:no|not|never|nothing|n't)(?: [\p{L}'’]+){0,4} ${ENTERS}`), re(String.raw`(?:why|how come)(?: [\p{L}'’]+){0,6} ?\p{L}*n['’]?t(?: [\p{L}'’]+){0,4} ${ENTERS}`), re(String.raw`(?:why|how come)(?: [\p{L}'’]+){0,6} (?:skip\w*|miss\w*|ignor\w*)`), re(String.raw`why no (?:trades?|positions?|entry|entries|orders?)`),
  re(String.raw`(?:sao|vi sao|tai sao|ly do)(?: \p{L}+){0,8} (?:chua|khong|ko|k|bo qua|bo lo)(?: \p{L}+){0,2} ${VAO}`), re(String.raw`(?:sao|vi sao|tai sao)(?: \p{L}+){0,8} (?:bo qua|bo lo)`)];
/** "Why did it not enter?", "sao chưa vào lệnh nào": asks for the reason and not for the result. */
export const asksWhyNot = (text: string): boolean => { const s = read(text).folded.replace(/’/g, "'"); return WHY_NOT.some((x) => x.test(s)); };
