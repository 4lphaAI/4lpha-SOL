// Glue between chat order commands and the copilot engine (ruling 11 plus the paper mode chosen
// by the colleague on 2026-12-05). Builds the sigma.order@1 block; nothing here signs or sends.
import type { Market, Strategy } from "@/lib/types";
import { computeOrder, type ComputedOrder, type MarketTerms, type OrderError } from "./compute";
import { coerceFields, numbersNotFromUser, parseOrderText, type OrderFields } from "./parse";
import { availableUsdc, closePaper, executePaper, isPaperAccount, newPaperAccount, unrealizedUsdc, type PaperAccount, type PaperFill } from "./paper";

export type OrderExecution = "paper" | "live";

export type StoredOrder = { fields: OrderFields; text: string; createdAt: number };

export type OrderBlockData = {
  orderId: string;
  /** The user's own sentence, so the card shows what was read. */
  text: string;
  execution: OrderExecution;
  status: "draft" | "invalid" | "filled" | "rejected";
  order: ComputedOrder | null;
  errors: OrderError[];
  fill: PaperFill | null;
  account: PaperSummary | null;
  sample: boolean;
};

export type PaperSummary = {
  cashUsdc: string;
  realizedPnlUsdc: string;
  positions: Array<{ id: string; symbol: string; side: "long" | "short"; sizeBase: string; entryPrice: string; markPrice: string | null; unrealizedUsdc: string | null; stopPrice: string | null; takeProfitPrice: string | null }>;
};

/** Order state kept on the server-side session. */
export type OrderState = { paper: PaperAccount; orders: Record<string, StoredOrder> };

export function emptyOrderState(): OrderState {
  return { paper: newPaperAccount(), orders: {} };
}

/** Restores order state from a stored record, dropping anything malformed. */
export function restoreOrderState(raw: unknown): OrderState {
  const r = (raw && typeof raw === "object" ? raw : {}) as { paper?: unknown; orders?: unknown };
  const orders: Record<string, StoredOrder> = {};
  if (r.orders && typeof r.orders === "object") {
    for (const [id, v] of Object.entries(r.orders as Record<string, unknown>)) {
      const o = v as Partial<StoredOrder> | null;
      if (/^ord_[A-Za-z0-9-]{8,64}$/.test(id) && o && typeof o.text === "string" && typeof o.createdAt === "number") {
        orders[id] = { fields: coerceFields(o.fields), text: o.text.slice(0, 300), createdAt: o.createdAt };
      }
    }
  }
  return { paper: isPaperAccount(r.paper) ? r.paper : newPaperAccount(), orders };
}

/** Market terms for one symbol from the plane's market list and the venue taker fee. */
export function marketTerms(markets: unknown, strategies: Strategy[], symbol: string | undefined): MarketTerms | null {
  if (!symbol || !Array.isArray(markets)) return null;
  const m = (markets as Market[]).find((x) => x && x.symbol === symbol);
  const taker = strategies.find((s) => typeof s.fees?.venueTakerBps === "number")?.fees.venueTakerBps;
  if (!m || typeof m.markPrice !== "string" || typeof m.maxLeverage !== "number" || typeof taker !== "number") return null;
  return { symbol: m.symbol, markPrice: m.markPrice, maxLeverage: m.maxLeverage, takerBps: taker, asOf: m.asOf };
}

export function summarize(acct: PaperAccount, markets: unknown): PaperSummary {
  const list = Array.isArray(markets) ? (markets as Market[]) : [];
  return {
    cashUsdc: acct.cashUsdc,
    realizedPnlUsdc: acct.realizedPnlUsdc,
    positions: acct.positions.map((p) => {
      const mark = list.find((m) => m.symbol === p.symbol)?.markPrice ?? null;
      return { id: p.id, symbol: p.symbol, side: p.side, sizeBase: p.sizeBase, entryPrice: p.entryPrice, markPrice: mark, unrealizedUsdc: mark ? unrealizedUsdc(p, mark) : null, stopPrice: p.stopPrice, takeProfitPrice: p.takeProfitPrice };
    }),
  };
}

/** The user's words, or LLM-proposed fields checked against them. Returns the card data. */
export function draftOrder(input: {
  state: OrderState;
  orderId: string;
  userText: string;
  proposed?: unknown;
  markets: unknown;
  strategies: Strategy[];
  sample: boolean;
  now: number;
}): OrderBlockData {
  const parsed = parseOrderText(input.userText);
  // Code's own reading wins; LLM fields only fill what code could not read, and every number must be the user's.
  const llm = input.proposed === undefined ? {} : coerceFields(input.proposed);
  const fields: OrderFields = { ...llm, ...Object.fromEntries(Object.entries(parsed.fields).filter(([, v]) => v !== undefined)) };
  if (fields.orderType === "market") delete fields.limitPrice;
  const errors: OrderError[] = [];
  const foreign = numbersNotFromUser(fields, input.userText);
  if (foreign.length) {
    errors.push({ code: "number_not_from_user", field: "order", message: "Some numbers were not in your message.", hint: "Type the order with your own numbers, for example \"long $100 SOL with 10% stop loss\"." });
  }
  if (parsed.unsupportedSymbol && !fields.symbol) {
    errors.push({ code: "unsupported_market", field: "symbol", message: `${parsed.unsupportedSymbol} is not traded here.`, hint: "Phoenix markets here: SOL, BTC, ETH, HYPE." });
  }
  const base = { orderId: input.orderId, text: input.userText.slice(0, 300), execution: "paper" as const, fill: null, sample: input.sample };
  if (errors.length) return { ...base, status: "invalid", order: null, errors, account: summarize(input.state.paper, input.markets) };

  const res = computeOrder(fields, marketTerms(input.markets, input.strategies, fields.symbol), availableUsdc(input.state.paper));
  input.state.orders[input.orderId] = { fields, text: base.text, createdAt: input.now };
  // Keep the last 30 drafts.
  const ids = Object.keys(input.state.orders);
  for (const id of ids.slice(0, Math.max(0, ids.length - 30))) delete input.state.orders[id];
  if (!res.ok) return { ...base, status: "invalid", order: null, errors: res.errors, account: summarize(input.state.paper, input.markets) };
  return { ...base, status: "draft", order: res.order, errors: [], account: summarize(input.state.paper, input.markets) };
}

/** Executes a stored draft in the paper account. Recomputes from the stored fields and the current market. */
export function executeStoredOrder(input: {
  state: OrderState;
  orderId: string;
  markets: unknown;
  strategies: Strategy[];
  sample: boolean;
  now: Date;
  newId: () => string;
}): OrderBlockData | null {
  const stored = input.state.orders[input.orderId];
  if (!stored) return null;
  const terms = marketTerms(input.markets, input.strategies, stored.fields.symbol);
  const res = executePaper(input.state.paper, input.orderId, stored.fields, terms, input.now, input.newId);
  const base = { orderId: input.orderId, text: stored.text, execution: "paper" as const, sample: input.sample };
  if (!res.ok) {
    return { ...base, status: "rejected", order: null, errors: res.errors as OrderError[], fill: null, account: summarize(input.state.paper, input.markets) };
  }
  input.state.paper = res.account;
  return { ...base, status: "filled", order: res.order, errors: [], fill: res.fill, account: summarize(res.account, input.markets) };
}

export function closeStoredPosition(input: { state: OrderState; positionId: string; markets: unknown; strategies: Strategy[] }): { ok: true; pnlUsdc: string; account: PaperSummary } | { ok: false; message: string } {
  const p = input.state.paper.positions.find((x) => x.id === input.positionId);
  if (!p) return { ok: false, message: "That paper position is already closed." };
  const terms = marketTerms(input.markets, input.strategies, p.symbol);
  if (!terms) return { ok: false, message: `No mark price for ${p.symbol} right now.` };
  const res = closePaper(input.state.paper, input.positionId, terms.markPrice, terms.takerBps);
  if (!res.ok) return res;
  input.state.paper = res.account;
  return { ok: true, pnlUsdc: res.pnlUsdc, account: summarize(res.account, input.markets) };
}

/** Short code-built sentence for the chat after a draft. No figure here is written by the model. */
export function draftSentence(d: OrderBlockData): string {
  if (d.status === "invalid") return `I could not build that order: ${d.errors.map((e) => e.message).join(" ")}`;
  const o = d.order!;
  return `Order ready: ${o.side} ${o.sizeBase} ${o.symbol} (${o.notionalUsdc} USDC at ${o.leverage}x) on the paper account. The card shows every number.`;
}

export { parseOrderText };
