// Reads the closed trades of a wallet on Phoenix, from its public API (docs/specs/strategy-builder.md section 16). The user
// pastes an address; code takes it out of the message before the model, the session file or a log can see it. Nothing here
// signs, needs a key, or looks at new trades.
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { habitTrades, walletFigures, type ClosedPosition, type Lang } from "@4lpha/strategy-engine";
import type { ChatMessage } from "../llm";
import type { Emit } from "../copilot/engine";
import { detectLanguage, languageText } from "../copilot/language";
import { base58Decode } from "../copilot/scrub-core";
import { assertPhoenixReady, notePhoenixRateLimit } from "../market/phoenix-cooldown";
import { counted, type Who } from "./actions";
import { fetchHabits, LabError } from "./client";
import { walletSentence, type WalletReport } from "./habits";
import { emptyLab, type LabState } from "./state";
import { read } from "./text";
import { wasOrder } from "./tools";
import { WALLET_PLACE } from "./place";

// ---- Taking the address out of the message ----

/** Characters that nobody sees, by Unicode's own lists: soft hyphen, zero-width ones, marks for the direction of writing, fillers. */
const UNSEEN = /^[\p{Default_Ignorable_Code_Point}\p{Cf}\u2800]$/u;
/**
 * The text as an address in it reads: link codes (%2F) as their letter, wide letters as plain ones, without what nobody sees.
 * `from` and `to` say where each letter stands in the message, which itself stays as it was typed.
 */
function seen(text: string): { read: string; from: number[]; to: number[] } {
  const from: number[] = [], to: number[] = [], coded = /%(?:25)*([0-7][0-9A-Fa-f])/y;
  let out = "";
  for (let i = 0; i < text.length;) {
    coded.lastIndex = i;
    const code = coded.exec(text), c = text.charCodeAt(i), sign = String.fromCodePoint(text.codePointAt(i)!), hidden = !code && UNSEEN.test(sign), n = code ? code[0].length : hidden ? sign.length : 1;
    if (!hidden) { out += code ? String.fromCharCode(parseInt(code[1]!, 16)) : c >= 0xff01 && c <= 0xff5e ? String.fromCharCode(c - 0xfee0) : text[i]!; from.push(i); to.push(i + n); }
    i += n;
  }
  return { read: out, from, to };
}
const LETTERS = "[1-9A-HJ-NP-Za-km-z]", bytesOf = (x: string): number => base58Decode(x)?.length ?? 0;
const WHOLE = new RegExp(`^${LETTERS}{32,44}$`), RUN = /[A-Za-z0-9]{32,}/g;
/** How often the kind of letter changes (digit, small, capital): about 27 times in an address, far less in words, names and figures of its length. */
const changes = (x: string): number => x.match(/\d(?=\D)|[a-z](?=[^a-z])|[A-Z](?=[^A-Z])/g)?.length ?? 0, MIXED = 15;
/** An address with something else right next to it, such as "wallet7xKX...". Where it begins cannot be known. Longer ones are transactions. */
const glued = (run: string): boolean => (run.match(new RegExp(`${LETTERS}{43,}`, "g")) ?? []).some((x) => x.length <= 64 && Array.from({ length: x.length - 42 }, (_, i) => x.slice(i, i + 43)).some((y) => changes(y) >= MIXED && bytesOf(y) === 32));
type Found = { at: number; end: number; address: string | null };
const over = (a: Found, b: Found): boolean => a.at < b.end && b.at < a.end;
/** Reads as a word, a number or a figure such as 5x and 24h. A short piece may as well. */
const WORD = /^(?:[A-Z]?[a-z]+|[A-Z]+|\d+[A-Za-z]{0,2})$/;
/**
 * Addresses that a line break cut into two or three. A word next to a piece may seem to belong to it: the reading with the
 * fewest words counts, then the one with the fewest mere spaces. Between two as good ones nobody can tell, so all of it goes
 * and none is read.
 */
function inPieces(shown: string, whole: readonly Found[]): Found[] {
  const parts = [...shown.matchAll(/[A-Za-z0-9]+/g)].map((m) => ({ at: m.index, end: m.index + m[0].length, address: null, word: WORD.test(m[0]) })), all: (Found & { doubt: number })[] = [], out: typeof all = [];
  for (let i = 0; i < parts.length; i++) for (const n of [2, 3]) {
    const some = parts.slice(i, i + n), at = some[0]!.at, end = some.at(-1)!.end, typed = shown.slice(at, end), address = typed.replace(/[-\u2010]?\s+/g, "");
    if (some.length === n && address.length >= 43 && WHOLE.test(address) && changes(address) >= MIXED && bytesOf(address) === 32 && !whole.some((w) => over(w, { at, end, address }))) all.push({ at, end, address, doubt: some.filter((p) => p.word).length + (typed.match(/\s+/g) ?? []).filter((gap) => !/[\r\n\u2028]/.test(gap)).length / 4 });
  }
  for (const x of all.sort((a, b) => a.doubt - b.doubt)) {
    const rival = out.find((o) => over(o, x));
    if (!rival) out.push(x); else if (rival.doubt === x.doubt) Object.assign(rival, { at: Math.min(rival.at, x.at), end: Math.max(rival.end, x.end), address: null });
  }
  return out;
}

/** The Solana addresses of a text, and the text without them. `glued`: one was taken out that cannot be read, because it runs into other letters. */
export function takeAddresses(text: string): { text: string; addresses: string[]; glued?: true } {
  const { read: shown, from, to } = seen(text), found: Found[] = [];
  for (const m of shown.matchAll(RUN)) {
    const whole = WHOLE.test(m[0]) && bytesOf(m[0]) === 32;
    if (whole || glued(m[0])) found.push({ at: m.index, end: m.index + m[0].length, address: whole ? m[0] : null });
  }
  found.push(...inPieces(shown, found));
  if (!found.length) return { text, addresses: [] };
  found.sort((a, b) => a.at - b.at);
  let clean = "", done = 0;
  for (const f of found) { if (from[f.at]! >= done) clean += text.slice(done, from[f.at]) + WALLET_PLACE; done = Math.max(done, to[f.end - 1]!); }
  return { text: clean + text.slice(done), addresses: [...new Set(found.flatMap((f) => (f.address ? [f.address] : [])))], ...(found.some((f) => !f.address) ? { glued: true as const } : {}) };
}
/** An address next to these words is something to pay, or no wallet at all. */
const NOT_A_WALLET = /\b(?:token|mint|coin|contract|nft|send|transfer|withdraw|deposit|pay)\b|\bCA\b/i, NOT_IN_VIETNAMESE = /(?<!\p{L})(?:gui|rut|nap|hop dong|chuyen (?:tien|sol|usdc|cho|toi|den|vao|\d))(?!\p{L})/u;
/** These only where the message begins with them: "what stop does this wallet use?" is about the wallet. */
const ASKS_ELSE = /^\W*(?:(?:please|pls|now|can you|could you|i want to|i'd like to|hay|giup (?:toi|tao|minh|em)|cho (?:toi|tao|minh|em)) )*(?:swap|bridge|stake|unstake|revoke|cancel|close|buy|sell|stop(?! loss)|mua|dong (?:lenh|vi the)|dung (?:bot|agent|lenh|chien luoc)|huy (?:lenh|bot|agent))(?!\p{L})/u;
const isRead = (text: string): boolean => { if (!text.includes(WALLET_PLACE)) return false; const said = read(text).folded; return !NOT_A_WALLET.test(text) && !NOT_IN_VIETNAMESE.test(said) && !ASKS_ELSE.test(said) && !wasOrder(text.replaceAll(WALLET_PLACE, " ")); };

/** The address to read in one run. A value that the route hands on: two messages at once never share it. */
export type WalletAsk = { address: string | null; more: boolean; glued?: boolean };
/** What code took out of one message. In memory only; the session file has the message without it. */
export type Taken = { addresses: readonly string[]; glued?: boolean; ask: WalletAsk | null };
/** What stays with the message. `reported`: the chat has the figures of its first address. */
type Kept = Omit<Taken, "ask"> & { reported?: true };
const askOf = (text: string, { addresses, glued: stuck }: Kept): WalletAsk | null => (isRead(text) ? { address: addresses[0] ?? null, more: addresses.length > 1, ...(stuck && !addresses.length ? { glued: true } : {}) } : null);
/** Called by every route that takes a message, before anything else reads the text. */
export function takeWallet(session: { labCards?: boolean }, typed: string): { text: string; wallet: Taken | null } {
  if (!session.labCards) return { text: typed, wallet: null };
  const { text, addresses, glued: stuck } = takeAddresses(typed);
  if (!addresses.length && !stuck) return { text, wallet: null };
  const taken = { addresses, ...(stuck ? { glued: true } : {}) };
  return { text, wallet: { ...taken, ask: askOf(text, taken) } };
}
/** For Retry: the addresses of a message, held as long as the message itself is, and by nothing that could be written down. */
const kept = new WeakMap<ChatMessage, Kept>();
export const keepWallet = (message: ChatMessage, { addresses, glued: stuck }: Taken): void => { kept.set(message, { addresses, ...(stuck ? { glued: true } : {}) }); };
/** Retry sends the stored message again, which no longer has the address. */
export function takeWalletAgain(session: { labCards?: boolean }, message: ChatMessage | null, stored: string): Taken | null {
  if (!session.labCards || !message || !stored.includes(WALLET_PLACE)) return null;
  const { addresses, glued: stuck } = kept.get(message) ?? { addresses: [] }, taken = { addresses, ...(stuck ? { glued: true } : {}) };
  return { ...taken, ask: askOf(stored, taken) };
}

// ---- Reading Phoenix ----

const PAGES = 6, PAGE = 50, KEPT_MS = 10 * 60_000, MOST_WAITING = 3;
type Json = Record<string, unknown>;
const object = (x: unknown): Json => { if (typeof x !== "object" || x === null || Array.isArray(x)) throw new Error("Phoenix sent an odd record"); return x as Json; };
const amount = (x: unknown): number => { if (typeof x !== "string" || !/^-?\d+(?:\.\d+)?$/.test(x)) throw new Error("Phoenix sent an odd amount"); return Number(x); };

export function closedPosition(raw: unknown): ClosedPosition {
  const p = object(raw), whole = p.complete === true, close = Date.parse(String(p.closedAt)), opened = Date.parse(String(p.openedAt)), open = Number.isNaN(opened) && !whole ? close : opened;
  if (typeof p.marketSymbol !== "string" || !/^[A-Za-z0-9]{1,16}$/.test(p.marketSymbol) || (p.side !== "long" && p.side !== "short") || p.status !== "closed" || !(close >= open)) throw new Error("Phoenix sent an odd position");
  return {
    symbol: p.marketSymbol, long: p.side === "long", open, close, notional: amount(p.entrySize) * amount(p.avgEntryPrice), fees: amount(p.fees), funding: amount(p.fundingPayment), net: amount(p.netPnl),
    liquidated: p.closeReason === "liquidated", flipped: p.reversedFrom != null, turned: p.closeReason === "reversed" || p.reversedInto != null, whole,
  };
}

const NONE = "This address has no trades on Phoenix. Paste the wallet that owns the account, not a token or a transaction.";
const UNREAD = "Phoenix did not answer, so this read brought no figures. Paste the address again in a moment.";
const ODD = "Phoenix sent something this reader does not know, so there is no report.";
const FULL = "Several wallets are being read right now. Try again in a minute.";
const ONE = "Your last wallet is still being read. Wait until it is done.";
const IN_VIETNAMESE: Record<string, string> = {
  [NONE]: "Địa chỉ này chưa có lệnh nào trên Phoenix. Dán địa chỉ ví sở hữu tài khoản nhé, không phải token hay mã giao dịch.", [UNREAD]: "Phoenix chưa trả lời nên lần đọc này không có số liệu nào. Lát nữa dán lại địa chỉ nhé.",
  [ODD]: "Phoenix gửi về dữ liệu mà phần đọc ví chưa hiểu, nên chưa có báo cáo.", [FULL]: "Đang có mấy ví chờ đọc rồi. Một phút nữa thử lại nhé.", [ONE]: "Ví trước của bạn còn đang đọc. Chờ xong rồi dán ví này nhé.",
};
async function page(address: string, status: "closed" | "open", cursor: string | null): Promise<{ rows: unknown[]; next: string | null }> {
  try { assertPhoenixReady("wallet read"); } catch { throw new LabError("busy", UNREAD); }
  const query = new URLSearchParams({ traderPdaIndex: "0", limit: String(PAGE), status, ...(cursor ? { cursor } : {}) });
  let res: Response;
  try { res = await fetch(`https://perp-api.phoenix.trade/v1/users/${address}/positions?${query}`, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(12_000) }); } catch { throw new LabError("unavailable", UNREAD); }
  if (res.status === 429) notePhoenixRateLimit(res.headers.get("retry-after"));
  // Only the first page can say that there is nothing: later ones belong to a wallet that has trades.
  if ((res.status === 404 || res.status === 400) && status === "closed" && cursor === null) throw new LabError("no_trades", NONE);
  if (!res.ok) throw new LabError("unavailable", UNREAD);
  try {
    const body = object(await res.json());
    if (!Array.isArray(body.data)) throw new Error("Phoenix sent no list");
    const next = typeof body.nextCursor === "string" && body.nextCursor ? body.nextCursor : null;
    // More to come and no way to ask for it: not all of the trades, so no report.
    if (body.hasMore === true && !next) throw new Error("Phoenix sent no cursor");
    return { rows: body.data as unknown[], next: body.hasMore === true ? next : null };
  } catch { throw new LabError("unavailable", UNREAD); }
}

type Trades = { list: ClosedPosition[]; older: boolean; openNow: number | null; readAt: number };
/** One position closed in parts has a row for each; the same row on two pages is one. */
const rowId = (raw: unknown): string | null => { const p = object(raw); return typeof p.positionId === "string" || typeof p.positionId === "number" ? JSON.stringify([p.positionId, p.marketSymbol, p.side, p.openedAt, p.closedAt, p.netPnl]) : null; };
/** The latest trades, whole or not at all: a report over half of them would look like a report over all. Null for an address without any. */
async function trades(address: string, pause: number, wanted: () => boolean): Promise<Trades | null> {
  const readAt = Date.now(), list: ClosedPosition[] = [], cursors = new Set<string>(), rows = new Set<string>();
  // Stopped by everybody who asked. Before the first request it costs nothing, later it does.
  const still = (code: "busy" | "timeout") => { if (!wanted()) throw new LabError(code, UNREAD); };
  const rest = async () => { await new Promise((done) => { setTimeout(done, pause); }); still("timeout"); };
  let next: string | null = null;
  still("busy");
  for (let i = 0; i < PAGES; i++) {
    if (i) await rest();
    let got: Awaited<ReturnType<typeof page>>;
    // An answer like any other: it counts against the hourly limit and is kept.
    try { got = await page(address, "closed", next); } catch (e) { if (e instanceof LabError && e.code === "no_trades") return null; throw e; }
    try { for (const raw of got.rows) { const id = rowId(raw); if (id !== null && rows.has(id)) continue; if (id !== null) rows.add(id); list.push(closedPosition(raw)); } } catch { throw new LabError("unavailable", ODD); }
    next = got.next;
    if (!next) break;
    if (cursors.has(next)) throw new LabError("unavailable", UNREAD);
    cursors.add(next);
  }
  await rest();
  const open = await page(address, "open", null).then((x) => (x.next ? null : x.rows.length), () => null);
  return { list, older: next !== null, openNow: open, readAt };
}

/** `wanted`: how many turns wait for it right now. */
type Reading = { read: Promise<Trades | null>; wanted: number; done: boolean; who: Who };
/** What was read, for ten minutes and not longer. The key does not give the address away. */
const readings = new Map<string, Reading>(), salt = randomBytes(16), keyOf = (address: string) => createHash("sha256").update(salt).update(address).digest("base64");
/** For tests. */
export const forgetWallets = (): void => readings.clear(), rememberedWallets = (): string[] => [...readings.keys()];
/** One wallet at a time: Phoenix counts requests per address, and the rest of the site shares it. */
let line: Promise<unknown> = Promise.resolve();
function reading(address: string, who: Who, pause: number): Reading {
  const key = keyOf(address), had = readings.get(key);
  if (had) return had;
  const waiting = [...readings.values()].filter((r) => !r.done && r.wanted > 0);
  if (waiting.some((r) => r.who.person === who.person)) throw new LabError("busy", ONE);
  // Guests are told apart by their chat, so the address behind them has a limit of its own.
  if (waiting.length >= MOST_WAITING || waiting.filter((r) => r.who.ip === who.ip).length >= MOST_WAITING - 1) throw new LabError("busy", FULL);
  const mine: Reading = { read: Promise.resolve(null), wanted: 0, done: false, who }, forget = () => { if (readings.get(key) === mine) readings.delete(key); };
  readings.set(key, mine);
  mine.read = counted(who, 1, async () => {
    const work = () => trades(address, pause, () => mine.wanted > 0), turn = line.then(work, work);
    line = turn.catch(() => undefined);
    return { data: await turn, cached: false };
  }, "wallets").finally(() => { mine.done = true; });
  mine.read.then(() => { setTimeout(forget, KEPT_MS).unref?.(); }, forget);
  return mine;
}
class Stopped extends Error {}
const orStopped = async <T>(work: Promise<T>, signal: AbortSignal | undefined): Promise<T> => {
  if (!signal) return work;
  work.catch(() => undefined);
  let stop = () => {};
  const stopped = new Promise<never>((_, no) => { stop = () => no(new Stopped()); if (signal.aborted) stop(); else signal.addEventListener("abort", stop, { once: true }); });
  try { return await Promise.race([work, stopped]); } finally { signal.removeEventListener("abort", stop); }
};

export async function readWallet(address: string, who: Who, pause = 650, signal?: AbortSignal): Promise<WalletReport> {
  const one = reading(address, who, pause);
  let got: Trades | null;
  one.wanted++;
  try { got = await orStopped(one.read, signal); } finally { one.wanted--; }
  if (!got) throw new LabError("no_trades", NONE);
  const { list, older, openNow, readAt } = got;
  const sent = habitTrades(list);
  // Prices are with the lab. Without it the figures still stand.
  const habits = sent.length ? await orStopped(fetchHabits(sent, readAt).then((r) => r.data, () => null), signal) : null;
  return { figures: walletFigures(list), older, openNow, habits, readAt };
}

// ---- The turn ----

const FOLLOW = /\b(?:copy|follow|mirror|clone)\b|(?<!\p{L})(?:sao chép|chép|bám|đi theo|đánh theo|theo lệnh)(?!\p{L})/iu;
/** "xem ví này": short, and without a letter that only Vietnamese has. */
const VI = /(?<!\p{L})(?:ví|xem|soi|giúp|địa chỉ|thói quen|phân tích|đọc|vi nay|cua toi|thoi quen|phan tich)(?!\p{L})/iu;
type Turn = { id: string; messages: ChatMessage[]; labState?: LabState; labIp?: string; walletAddress?: string | null };

const OF_WALLET = /(?<!\p{L})(?:wallets?|traders?|trades|habits?|winners|losers|ví|thói quen|lệnh)(?!\p{L})/iu;
/** The reply speaks of the wallet that one of the user's last messages asked about, whether or not it brought a report. */
export const aboutWallet = (session: Turn, reply: string): boolean => OF_WALLET.test(reply) && session.messages.filter((m) => m.role === "user").slice(-4, -1).some((m) => typeof m.content === "string" && (session.labState?.wallet ? m.content.includes(WALLET_PLACE) : isRead(m.content)));
/** What code says in place of figures of a wallet that brought none. */
export const noFigures = (lang: Lang): string => (lang === "vi" ? "Chưa có số liệu nào của ví gần nhất nên không nêu số được. Dán địa chỉ ví để đọc nhé." : "There are no figures of the last wallet, so none can be given. Paste an address to read one.");

export async function walletTurn(session: Turn, ask: WalletAsk, emit: Emit, signal: AbortSignal): Promise<void> {
  const asked = session.messages.findLast((m) => m.role === "user"), typed = asked?.content ?? "", mine = asked && kept.get(asked);
  const spoken = languageText(session.messages), lang: Lang = VI.test(spoken) || detectLanguage(spoken) === "Vietnamese" ? "vi" : "en", vi = lang === "vi";
  const say = (text: string) => { session.messages.push({ role: "assistant", content: text }); emit({ type: "text_delta", text }); };
  // The report of another wallet is not about this one, whatever becomes of the read. The model sees the same words for both
  // addresses, so code says when they are two.
  const before = session.messages.flatMap((m) => { const k = m === asked ? undefined : kept.get(m); return k?.reported ? k.addresses.slice(0, 1) : []; }).at(-1);
  const another = before !== undefined && before !== ask.address ? (vi ? " Số liệu phía trên là của ví khác." : " The figures above are of another wallet.") : "";
  if (session.labState && (before === undefined || before !== ask.address)) delete session.labState.wallet;
  if (ask.glued) return say(vi ? "Địa chỉ trong tin nhắn dính liền với chữ khác nên không đọc được. Dán riêng địa chỉ ví nhé." : "The address in your message runs into other letters, so it cannot be read. Paste the wallet address on its own.");
  if (!ask.address) return say(vi ? "Địa chỉ ví không được lưu lại trong đoạn chat. Dán lại địa chỉ để đọc nhé." : "The address is not kept with this chat. Paste it again to read the wallet.");
  const toolId = `wallet_${randomUUID()}`, started = Date.now();
  const done = (ok: boolean) => emit({ type: "tool_result", toolId, tool: "read_wallet", ok, durationMs: Date.now() - started, sources: ok ? [{ provider: "phoenix", label: "Phoenix closed positions" }] : [] });
  emit({ type: "tool_start", toolId, tool: "read_wallet", activity: { action: "read", domains: ["portfolio"], visibility: "primary", label: { running: "Reading the wallet's closed trades", done: "Read the wallet's closed trades" } }, startedAt: new Date(started).toISOString() });
  // Without an answer of its own in the history, Retry would go back to the message before and show another wallet's report.
  const halted = () => { session.messages.push({ role: "assistant", content: (vi ? "Đã dừng trước khi đọc xong ví." : "Stopped before the wallet was read.") + another }); };
  let report: WalletReport;
  try { report = await readWallet(ask.address, { person: session.walletAddress ?? session.id, ip: session.labIp ?? "local" }, undefined, signal); } catch (e) {
    if (signal.aborted) return halted();
    done(false);
    const why = e instanceof LabError ? e.message : UNREAD;
    return say(((vi && IN_VIETNAMESE[why]) || why) + another);
  }
  if (signal.aborted) return halted();
  done(true);
  (session.labState ??= emptyLab()).wallet = report;
  if (mine) mine.reported = true;
  if (report.figures) emit({ type: "block", namespace: "sigma", blockType: "lab_wallet", version: 1, data: report });
  const more = [
    ...(FOLLOW.test(typed) ? [vi ? "Sigma chỉ đọc lệnh cũ, không chạy theo lệnh mới của ví." : "Sigma reads past trades only: it does not follow or copy a wallet's new ones."] : []),
    ...(ask.more ? [vi ? "Tin nhắn có nhiều địa chỉ, đây là ví đầu tiên; gửi từng ví một nhé." : "Your message had several addresses and this is the first: send them one at a time."] : []),
  ];
  say([walletSentence(report, lang), ...more].join(" "));
}
