// Demo answers for the agent surface (src/http/app.ts agent reads, owner-ops.ts, phoenix-session.ts), in the plane's
// shapes, so web/lib/agent/* and the strategy screens run unchanged on virtual agents. Validation and the strategy
// catalog stay the live plane's (lib/demo/upstream.ts); prepare, confirm and every owner action act on the demo session.
import { randomBytes, randomUUID } from "node:crypto";
import { deposit, isSymbol, swapSpot, valuation, withdraw, withdrawable, type Quotes } from "../exchange";
import { dec, iso, micro, microPos } from "../format";
import { base58 } from "../address";
import { err, ok, demoActive, newOperation, settleExpiry, symbolsOf, demoTextSignature, checkSigned, SHARED, type Ctx, type Reply } from "../manual";
import type { DemoOperation, DemoState } from "../store";
import { ownerOpTx, swapTx, demoSignatureOf, messageOfWire } from "../tx";
import { upstream } from "../upstream";
import { activeAgent, agentEquity } from "./run";
import { isDemoStrategy, log, type DemoAgent } from "./types";
import { gridInputOf, planGrid } from "./grid";
import { carryStart, carrySwapIn, carrySwapOut, carryView, carryEntryEligible, type CarrySim } from "./carry";
import { dcaStart, dcaView } from "./dca";
import { regimeStart, regimeView, regimeSwapIn, regimeSwapOut } from "./regime";
import { PHOENIX_PROGRAM, COMPUTE_BUDGET_PROGRAM, TOKEN_PROGRAM } from "../../agent/message";
import { PARROT_PROGRAM, SWAP_ASSETS, type SwapMarket } from "../../agent/swap";

const ACTIVITY_PAGE = 50;
const MIN_SOL_LAMPORTS = "5000000";
const DAY = 86_400_000;
const STRATEGY_LABEL: Record<string, string> = { grid: "Grid", "neutral-carry": "Arbitrage", "futures-dca": "Futures DCA", regime: "Smart Switch" };

// ------------------------------------------------------------------ views

export function agentViewData(s: DemoState, a: DemoAgent, now: number) {
  const n = a.normalized;
  const started = a.startedAt !== null;
  const equity = !started ? null : a.equityUsdc ?? a.amountUsdc;
  return {
    agentId: a.agentId, owner: s.owner, account: { portfolioIndex: 0, subaccountIndex: 0 }, agentKey: a.agentKey, state: a.state, heldReason: a.heldReason,
    strategyId: a.strategyId, market: a.market, preset: a.preset, params: (n.params as Record<string, unknown>) ?? {},
    ...(a.strategyId === "futures-dca" ? { side: n.side } : {}),
    ...(a.strategyId === "grid" ? { range: n.range ?? null, stops: n.stops ?? null } : {}),
    startedAt: a.startedAt === null ? null : iso(a.startedAt), stoppedAt: a.stoppedAt === null ? null : iso(a.stoppedAt), depositedMicro: micro(a.amountUsdc),
    equityMicro: equity === null ? null : micro(equity), pnlMicro: equity === null ? null : micro(equity - a.amountUsdc),
    valuationAt: a.valuationAt === null ? null : iso(a.valuationAt), finalEquity: a.finalEquity,
    fundingEarnedMicro: null, feesPaidMicro: null, bufferMicro: null, marginHealth: null, positions: [], collateral: [],
    swap: a.strategyId === "neutral-carry" ? carryView(a.sim.carry as CarrySim | undefined) : a.strategyId === "regime" ? carryView(a.sim.carry as CarrySim | undefined) : null,
    dca: a.strategyId === "futures-dca" ? dcaView(a, now) : null,
    regime: a.strategyId === "regime" ? regimeView(a, now) : null,
    asOf: iso(now),
  };
}

const MISSING = { missing: { fundingEarnedMicro: "Demo Mode follows the live plane: not reported per agent.", feesPaidMicro: "Not reported per agent.", bufferMicro: "Not reported per agent.", marginHealth: "Not reported per agent." } };

export async function ownerAgents(s: DemoState, owner: string): Promise<Reply> {
  if (owner !== s.owner) return ok([]);
  const now = Date.now();
  const list = s.agents
    .filter((a) => a.state !== "stopped" || (a.stoppedAt ?? now) > now - 30 * DAY)
    .sort((x, y) => y.createdAt - x.createdAt)
    .map((a) => agentViewData(s, a, now));
  return ok(list, list.length ? MISSING : undefined);
}

export async function agentView(s: DemoState, a: DemoAgent): Promise<Reply> {
  return ok(agentViewData(s, a, Date.now()), MISSING);
}

export function agentRead(c: Ctx, id: string): Reply {
  const a = c.s.agents.find((x) => x.agentId === id);
  if (!a) return demoActive();
  return ok(agentViewData(c.s, a, c.now), MISSING);
}

export function activity(a: DemoAgent, cursor: string | null): Reply {
  const items = [...a.activity].reverse();
  const start = cursor && /^\d{1,18}$/.test(cursor) ? Number(cursor) : 0;
  const page = items.slice(start, start + ACTIVITY_PAGE);
  return ok({ items: page, nextCursor: start + ACTIVITY_PAGE < items.length ? String(start + ACTIVITY_PAGE) : null });
}

export function activityRead(c: Ctx, id: string, cursor: string | null): Reply {
  const a = c.s.agents.find((x) => x.agentId === id);
  if (!a) return demoActive();
  return activity(a, cursor);
}

export function balances(c: Ctx, owner: string): Reply {
  if (owner !== c.s.owner) return demoActive();
  return ok({ owner, usdcMicro: microPos(c.s.walletUsdc), solLamports: String(Math.round(c.s.walletSol * 1e9)), minSolLamportsToStart: MIN_SOL_LAMPORTS, asOf: iso(c.now) });
}

// ------------------------------------------------------------------ Phoenix session (Arbitrage, Smart Switch)

const phoenixNonces = SHARED.phoenixNonces;

export function phoenixSession(c: Ctx): Reply {
  if (!c.s.signedIn) return err(401, "unauthorized", "Sign in with your wallet first.");
  return ok(c.s.phoenixSession ? { status: "active", refreshExpiresAt: iso(c.now + 7 * DAY) } : { status: "none" });
}

export function phoenixNonce(c: Ctx): Reply {
  if (!c.s.signedIn) return err(401, "unauthorized", "Sign in with your wallet first.");
  const expiresAt = c.now + 10 * 60_000;
  const message = ["phoenix-wallet-login-v1", "wallet:" + c.s.owner, "nonce:" + randomBytes(16).toString("hex"), "expires_at:" + iso(expiresAt)].join("\n");
  phoenixNonces.set(c.s.sid, { message, expiresAt });
  return ok({ message, expiresAt: iso(expiresAt) });
}

export function phoenixVerify(c: Ctx, body: Record<string, unknown>): Reply {
  if (!c.s.signedIn) return err(401, "unauthorized", "Sign in with your wallet first.");
  const n = phoenixNonces.get(c.s.sid);
  if (!n || c.now > n.expiresAt) return err(410, "expired", "The Phoenix sign-in expired. Sign in again.");
  if (body.signature !== demoTextSignature(n.message)) return err(401, "unauthorized", "The Phoenix sign-in signature did not match.");
  phoenixNonces.delete(c.s.sid);
  c.s.phoenixSession = true;
  return ok({ status: "active" });
}

// ------------------------------------------------------------------ validate (live plane), prepare, confirm

export async function validate(_c: Ctx, raw: string): Promise<Reply> {
  const u = await upstream("POST", "drafts/validate", raw);
  try {
    const j = JSON.parse(u.body) as { data?: unknown; error?: { code: string; message: string }; meta?: Record<string, unknown> };
    return { status: u.status, ...(j.error ? { error: j.error } : { data: j.data }), ...(j.meta ? { meta: j.meta } : {}) };
  } catch {
    return err(502, "unavailable", "The 4lpha service returned an unreadable answer.");
  }
}

function openOwnerOp(s: DemoState, now: number): DemoOperation | null {
  for (const op of Object.values(s.operations)) {
    settleExpiry(op, now);
    if (op.status === "prepared" && op.id.startsWith("op_")) return op;
  }
  return null;
}

function delegated(s: DemoState): DemoAgent | null {
  return s.agents.find((a) => a.state === "stopped" && !a.revoked) ?? null;
}

function accountEmpty(s: DemoState): boolean {
  const a = s.account;
  return !a.positions.length && !a.orders.length && !a.triggers.length && !Object.keys(a.spot).length;
}

function sameJson(a: unknown, b: unknown): boolean {
  const norm = (x: unknown): unknown => (Array.isArray(x) ? x.map(norm) : x && typeof x === "object" ? Object.fromEntries(Object.keys(x as object).sort().map((k) => [k, norm((x as Record<string, unknown>)[k])])) : x);
  return JSON.stringify(norm(a)) === JSON.stringify(norm(b));
}

function deploySummary(strategy: string, depositMicro: string, agentKey: string, extra: string[]): string[] {
  return [
    BigInt(depositMicro) > 0n ? "Deposits " + dec(Number(depositMicro) / 1e6, 6) + " USDC from your wallet into your Phoenix account." : "Deposits nothing: the USDC is already in your Phoenix account.",
    "Lets 4lpha's agent key " + agentKey.slice(0, 4) + "..." + agentKey.slice(-4) + " trade in your main Phoenix account. It cannot withdraw.",
    "Do not trade by hand in this account while the " + (STRATEGY_LABEL[strategy] ?? strategy) + " agent runs.",
    ...extra,
  ];
}

export async function prepareDeploy(c: Ctx, body: Record<string, unknown>): Promise<Reply> {
  if (!c.s.signedIn) return err(401, "unauthorized", "Sign in with your wallet first.");
  const strategyId = body.strategyId;
  if (!isDemoStrategy(strategyId) || !isSymbol(body.market)) return err(400, "validation_failed", "Unknown strategy or market.");
  if (openOwnerOp(c.s, c.now)) return err(409, "operation_pending", "Another transaction is waiting for your signature.");
  if (activeAgent(c.s)) return err(409, "agent_exists", "An agent is already active. Stop it before you start another.");
  if (!c.s.account.registered) return err(409, "trader_not_activated", "Open your Phoenix account first.");
  if (delegated(c.s)) return err(409, "account_delegated", "Your account is still delegated to the last agent. Withdraw or revoke it first.");
  if (!accountEmpty(c.s)) return err(409, "main_account_not_empty", "Close your positions, orders and triggers in the main account before starting an agent.");
  // The live plane validates the draft again; the prepared draft must be exactly what it returns.
  const v = await validate(c, JSON.stringify(stripNormalized(body)));
  const vd = v.data as { ok?: boolean; normalized?: Record<string, unknown>; permissions?: unknown[]; estimate?: Record<string, unknown>; errors?: unknown[] } | undefined;
  if (v.error) return v;
  if (!vd?.ok || !vd.normalized) return err(400, "validation_failed", "The draft changed. Review it again.", { errors: vd?.errors ?? [] });
  if (!samePlan(vd.normalized, body)) return err(400, "validation_failed", "The draft changed. Review it again.", { errors: [{ field: "draft", rule: "changed", message: "The draft changed. Review it again." }] });
  if (strategyId === "neutral-carry" && vd.estimate?.fundingRuleNow !== "enter") {
    return err(409, "entry_not_eligible", "Funding does not meet the entry rule now (7-day average above 5 % a year). Nothing was started.");
  }
  if ((strategyId === "neutral-carry" || strategyId === "regime") && !c.s.phoenixSession) return err(409, "phoenix_session_missing", "Sign in to Phoenix first.");
  const amount = Number(body.amountMicro) / 1e6;
  const quoteCash = Math.max(0, c.s.account.collateral);
  const depositUsdc = Math.max(0, Math.round((amount - quoteCash) * 1e6) / 1e6);
  if (depositUsdc > c.s.walletUsdc + 1e-9) return err(400, "validation_failed", "Your wallet does not hold enough USDC for this start.", { errors: [{ field: "amountMicro", rule: "wallet_usdc", message: "Your demo wallet holds " + c.s.walletUsdc.toFixed(2) + " USDC." }] });
  const agentId = "ag_" + randomUUID();
  const agentKey = base58(randomBytes(32));
  const operationId = "op_" + randomUUID();
  const swapsEnabled = strategyId === "neutral-carry";
  const depositMicro = micro(depositUsdc);
  const tx = await ownerOpTx({ kind: "deploy", owner: c.s.owner, agentKey, depositMicro: BigInt(depositMicro), swapsEnabled });
  const agent: DemoAgent = {
    agentId, agentKey, strategyId, market: body.market, preset: typeof body.preset === "string" ? body.preset : strategyId === "futures-dca" ? String(body.shape ?? "") : null,
    normalized: body, state: "preparing", heldReason: null, createdAt: c.now, startedAt: null, stoppedAt: null, amountUsdc: amount, baselineUsdc: 0,
    equityUsdc: null, valuationAt: null, finalEquity: false, activity: [], withdrawn: false, revoked: false, sim: {}, request: "none",
  };
  c.s.agents.push(agent);
  // Bounded history: every agent that is not stopped, plus the newest 50 stopped ones.
  const stopped = c.s.agents.filter((x) => x.state === "stopped").sort((x, y) => y.createdAt - x.createdAt);
  const drop = new Set(stopped.slice(50).map((x) => x.agentId));
  if (drop.size) c.s.agents = c.s.agents.filter((x) => !drop.has(x.agentId));
  const extra: string[] = [];
  const est = vd.estimate ?? {};
  if (strategyId === "grid" && typeof est.qtyPerOrder === "string") extra.push("Places " + est.buyOrders + " buys and " + est.sellOrders + " sells of " + est.qtyPerOrder + " " + body.market + "; worst loss at the stops about " + dec(Number(est.worstLossAtStopMicro ?? 0) / 1e6, 2) + " USDC.");
  if (strategyId === "futures-dca") extra.push("Opens a " + String(body.side) + " round with a take profit and a stop loss on every round.");
  const op = newOperation(c.s, operationId, "deploy", { txId: "start-1", agentId, depositMicro, swapsEnabled }, tx.messageBase64, c.now);
  const prepared = {
    operationId, kind: "deploy", agentId, account: { portfolioIndex: 0, subaccountIndex: 0 }, agentKey, permissions: vd.permissions ?? [],
    transactions: [{ id: "start-1", base64: tx.wireBase64, summary: deploySummary(strategyId, depositMicro, agentKey, extra) }],
    expected: { depositMicro, positionAuthority: agentKey, swapsEnabled, programs: [...new Set(tx.template.map((t) => t.programId))], instructions: { "start-1": tx.template }, feePayer: c.s.owner, signers: [c.s.owner], messageBase64: tx.messageBase64 },
    expiresAt: iso(op.expiresAt),
  };
  op.result = prepared;
  return ok(prepared);
}

/**
 * The normalized draft mapped back to the input drafts/validate takes, pinning the same plan: a Grid as its exact range
 * and stops (never preset and range together, which the plane refuses), a Futures DCA with a named shape as the shape
 * and leverage only (custom keeps its fields), Arbitrage and Smart Switch as they are (the plane accepts their
 * normalized form, checked against the plane on 2026-12-08).
 */
export function inputOf(n: Record<string, unknown>): Record<string, unknown> {
  if (n.strategyId === "grid") {
    const params = (n.params as Record<string, unknown> | undefined) ?? {};
    return { strategyId: "grid", market: n.market, range: n.range, stops: n.stops, params: { leverage: params.leverage ?? 1 }, amountMicro: n.amountMicro };
  }
  if (n.strategyId === "futures-dca" && n.shape !== "custom") {
    const params = (n.params as Record<string, unknown> | undefined) ?? {};
    return { strategyId: "futures-dca", market: n.market, side: n.side, shape: n.shape, params: { leverage: params.leverage }, amountMicro: n.amountMicro };
  }
  return { ...n };
}

/** The plan the agent runs: normalized fields compared without the Grid's preset label (the input carries the range). */
function samePlan(a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  const strip = (x: Record<string, unknown>) => (x.strategyId === "grid" ? { ...x, preset: null } : x);
  return sameJson(strip(a), strip(b));
}

function stripNormalized(n: Record<string, unknown>): Record<string, unknown> {
  return inputOf(n);
}

export async function prepareOwnerOp(c: Ctx, agentId: string, action: "withdraw" | "revoke" | "swap"): Promise<Reply> {
  const a = c.s.agents.find((x) => x.agentId === agentId);
  if (!a) return demoActive();
  if (!c.s.signedIn) return err(401, "unauthorized", "Sign in with your wallet first.");
  const current = [...c.s.agents].sort((x, y) => y.createdAt - x.createdAt)[0];
  if (action !== "swap" && current?.agentId !== a.agentId) return err(409, "agent_exists", "This is not your current agent.");
  if (openOwnerOp(c.s, c.now)) return err(409, "operation_pending", "Another transaction is waiting for your signature.");
  const operationId = "op_" + randomUUID();
  if (action === "withdraw") {
    if (c.s.agents.some((x) => x.state !== "stopped")) return err(409, "agent_not_stopped", "Stop the agent and wait until it is stopped before you withdraw.");
    if (!accountEmpty(c.s)) return err(409, "main_account_not_empty", "Close everything in the main account before you withdraw.");
    const q = await c.quotes(symbolsOf(c.s.account));
    const amount = Math.floor(withdrawable(c.s.account, q) * 1e6) / 1e6;
    if (!(amount > 0)) return err(400, "validation_failed", "There is nothing to withdraw.", { errors: [{ field: "amountMicro", rule: "nothing_to_withdraw", message: "There is nothing to withdraw." }] });
    const withdrawMicro = micro(amount);
    const tx = await ownerOpTx({ kind: "withdraw", owner: c.s.owner, withdrawMicro: BigInt(withdrawMicro) });
    const op = newOperation(c.s, operationId, "withdraw", { txId: "withdraw-1", agentId, withdrawMicro }, tx.messageBase64, c.now);
    op.result = {
      operationId, kind: "withdraw", agentId, account: { portfolioIndex: 0, subaccountIndex: 0 }, agentKey: a.agentKey, permissions: [],
      transactions: [{ id: "withdraw-1", base64: tx.wireBase64, summary: ["Withdraws " + dec(amount, 6) + " USDC from your Phoenix account to your wallet.", "Returns the trading permission to your wallet."] }],
      expected: { withdrawMicro, positionAuthority: c.s.owner, programs: [...new Set(tx.template.map((t) => t.programId))], instructions: { "withdraw-1": tx.template }, feePayer: c.s.owner, signers: [c.s.owner], messageBase64: tx.messageBase64 },
      expiresAt: iso(op.expiresAt),
    };
    return ok(op.result);
  }
  if (action === "revoke") {
    if (a.revoked) return err(400, "validation_failed", "Your account is already yours: nothing to revoke.", { errors: [{ field: "agent", rule: "not_delegated", message: "Nothing to revoke." }] });
    const tx = await ownerOpTx({ kind: "revoke", owner: c.s.owner });
    const op = newOperation(c.s, operationId, "revoke", { txId: "revoke-1", agentId }, tx.messageBase64, c.now);
    op.result = {
      operationId, kind: "revoke", agentId, account: { portfolioIndex: 0, subaccountIndex: 0 }, agentKey: a.agentKey, permissions: [],
      transactions: [{ id: "revoke-1", base64: tx.wireBase64, summary: ["Returns the trading permission to your wallet. The agent stops; nothing is withdrawn."] }],
      expected: { positionAuthority: c.s.owner, programs: [...new Set(tx.template.map((t) => t.programId))], instructions: { "revoke-1": tx.template }, feePayer: c.s.owner, signers: [c.s.owner], messageBase64: tx.messageBase64 },
      expiresAt: iso(op.expiresAt),
    };
    return ok(op.result);
  }
  // Owner-signed swap: the direction comes from the swap phase.
  const carry = a.sim.carry as CarrySim | undefined;
  if (!carry || (a.strategyId !== "neutral-carry" && a.strategyId !== "regime")) return err(400, "validation_failed", "This agent has no swap to sign.", { errors: [{ field: "agent", rule: "no_swap", message: "No swap to sign." }] });
  const kind = carry.phase === "awaiting_swap_in" && a.state === "held" ? "swap_in" : carry.phase === "awaiting_swap_out" && a.state === "stopping" ? "swap_out" : null;
  if (!kind) return err(400, "validation_failed", "There is no swap to sign now.", { errors: [{ field: "agent", rule: "no_swap", message: "No swap to sign now." }] });
  if (!c.s.phoenixSession) return err(409, "phoenix_session_missing", "Sign in to Phoenix first.");
  const q = await c.quotes([a.market], [a.market]);
  const quote = q[a.market];
  if (!quote) return err(409, "market_not_ready", "Phoenix prices are not available right now. Try again in a minute.");
  const asset = SWAP_ASSETS[a.market as SwapMarket];
  let amountIn: bigint;
  let fairOut: bigint;
  if (kind === "swap_in") {
    if (carry.swapInDeadline !== null && c.now > carry.swapInDeadline) return err(409, "swap_in_expired", "The swap was not signed in time.");
    if (!(await carryEntryEligible(a.market))) return err(409, "entry_not_eligible", "Funding does not meet the entry rule now (7-day average above 5 % a year). Nothing was swapped.");
    const base = Math.min(a.amountUsdc, Math.max(0, c.s.account.collateral));
    const usdcIn = Math.floor((base * (10_000 - carry.bufferBps)) / 10_000 * 1e6);
    amountIn = BigInt(usdcIn);
    fairOut = BigInt(Math.floor((usdcIn / 1e6 / quote.mark) * 10 ** asset.decimals));
  } else {
    const atoms = Math.floor(Math.min(c.s.account.spot[a.market] ?? 0, carry.remaining) * 10 ** asset.decimals);
    if (atoms <= 0) return err(400, "validation_failed", "There is no spot to swap back.", { errors: [{ field: "agent", rule: "nothing_to_swap", message: "No spot to swap back." }] });
    amountIn = BigInt(atoms);
    fairOut = BigInt(Math.floor((atoms / 10 ** asset.decimals) * quote.mark * 1e6));
  }
  if (amountIn <= 0n || fairOut <= 0n) return err(400, "validation_failed", "The swap amount is too small.", { errors: [{ field: "amountMicro", rule: "quote", message: "The swap amount is too small." }] });
  const minOut = (fairOut * 9_950n) / 10_000n;
  const tx = swapTx(c.s.owner, operationId, a.market as SwapMarket, kind === "swap_in" ? "buy" : "sell", amountIn, minOut);
  const op = newOperation(c.s, operationId, kind, { txId: kind + "-1", agentId, amountIn: amountIn.toString(), minOut: minOut.toString(), fairOut: fairOut.toString() }, tx.messageBase64, c.now);
  const fmtIn = kind === "swap_in" ? dec(Number(amountIn) / 1e6, 6) + " USDC" : dec(Number(amountIn) / 10 ** asset.decimals, asset.decimals) + " " + asset.symbol;
  const fmtOut = kind === "swap_in" ? dec(Number(minOut) / 10 ** asset.decimals, asset.decimals) + " " + asset.symbol : dec(Number(minOut) / 1e6, 6) + " USDC";
  op.result = {
    operationId, kind, agentId, account: { portfolioIndex: 0, subaccountIndex: 0 }, agentKey: a.agentKey, permissions: [],
    transactions: [{ id: kind + "-1", base64: tx.wireBase64, summary: kind === "swap_in"
      ? ["Swaps " + fmtIn + " for at least " + fmtOut + " inside your Phoenix account.", "After it lands, 4lpha's agent opens a short of the same size. Until the short fills, the " + a.market + " is unhedged."]
      : ["Swaps " + fmtIn + " for at least " + fmtOut + " inside your Phoenix account.", "After it lands, 4lpha's agent closes the short. Then you can withdraw."] }],
    expected: {
      programs: [COMPUTE_BUDGET_PROGRAM, PARROT_PROGRAM, PHOENIX_PROGRAM, TOKEN_PROGRAM], instructions: {}, feePayer: c.s.owner, signers: [c.s.owner], messageBase64: tx.messageBase64, lookupTables: {},
      swap: { direction: kind === "swap_in" ? "buy" : "sell", market: a.market, asset: asset.symbol, amountInAtoms: amountIn.toString(), minOutAtoms: minOut.toString(), fairOutAtoms: fairOut.toString() },
    },
    expiresAt: iso(op.expiresAt),
  };
  return ok(op.result);
}

export function operation(c: Ctx, id: string): Reply {
  if (!c.s.signedIn) return err(401, "unauthorized", "Sign in with your wallet first.");
  const op = c.s.operations[id];
  if (!op) return err(404, "not_found", "Operation not found.");
  return ok(opView(op, c.now));
}

function opView(op: DemoOperation, now: number) {
  settleExpiry(op, now);
  return {
    operationId: op.id, kind: op.kind, status: op.status === "prepared" ? "awaiting_signatures" : op.status === "submitting" ? "submitted" : op.status,
    transactions: [{ id: String(op.payload.txId), signature: null, landed: op.status === "confirmed", slot: null, ...(op.error ? { error: op.error } : {}) }],
    hints: [], observed: null, updatedAt: iso(op.status === "prepared" ? op.createdAt : now),
  };
}

export async function confirm(c: Ctx, kind: "deploy" | "withdraw" | "revoke" | "swap", agentId: string | null, body: Record<string, unknown>): Promise<Reply> {
  if (!c.s.signedIn) return err(401, "unauthorized", "Sign in with your wallet first.");
  const id = body.operationId;
  const op = typeof id === "string" ? c.s.operations[id] : undefined;
  if (!op || !op.id.startsWith("op_")) return err(404, "not_found", "Operation not found.");
  const kindOk = kind === "swap" ? op.kind === "swap_in" || op.kind === "swap_out" : op.kind === kind;
  if (!kindOk || (agentId !== null && op.payload.agentId !== agentId)) return err(404, "not_found", "Operation not found.");
  if (!Array.isArray(body.signatures)) return err(400, "validation_failed", "Send the signatures.");
  const a = c.s.agents.find((x) => x.agentId === op.payload.agentId);
  return ok({ operation: opView(op, c.now), agent: { agentId: String(op.payload.agentId), state: a?.state ?? "stopped", heldReason: a?.heldReason ?? null } });
}

// ------------------------------------------------------------------ owner controls

export async function control(c: Ctx, agentId: string, action: "pause" | "resume" | "stop"): Promise<Reply> {
  const a = c.s.agents.find((x) => x.agentId === agentId);
  if (!a) return demoActive();
  if (!c.s.signedIn) return err(401, "unauthorized", "Sign in with your wallet first.");
  const carry = a.sim.carry as CarrySim | undefined;
  const swapOpen = Object.values(c.s.operations).some((op) => {
    settleExpiry(op, c.now);
    return op.status === "prepared" && (op.kind === "swap_in" || op.kind === "swap_out") && op.payload.agentId === agentId;
  });
  if (action === "pause" && carry?.phase === "hedging") return err(409, "swap_in_flight", "The agent is placing its hedge. Try again in a moment.");
  if ((action === "pause" || action === "stop") && swapOpen) return err(409, "swap_in_flight", "A swap is waiting for your signature. Finish or let it expire first.");
  if (action === "pause" && (a.state === "running" || a.state === "held")) {
    a.sim.pausedFrom = { state: a.state, reason: a.heldReason };
    a.state = "paused";
    a.heldReason = null;
    a.request = "pause";
    log(a, "paused", "Owner paused strategy.", c.now);
  } else if (action === "resume" && a.state === "paused") {
    const from = (a.sim.pausedFrom as { state?: DemoAgent["state"]; reason?: string | null } | undefined) ?? {};
    a.state = from.state ?? "running";
    a.heldReason = from.reason ?? null;
    a.request = "resume";
    log(a, "resumed", "Owner resumed strategy.", c.now);
  } else if (action === "stop" && a.state !== "stopped" && a.state !== "stopping" && a.state !== "preparing") {
    a.state = "stopping";
    a.heldReason = null;
    a.request = "stop";
  } else if (action === "stop" && a.strategyId === "regime" && a.state === "stopping" && (a.sim.switchExit as boolean | undefined)) {
    a.sim.switchExit = false;
    log(a, "stopped", "Owner stopped. The agent stops after the swap back.", c.now);
  }
  return ok({ agentId, state: a.state, heldReason: a.heldReason, strategyId: a.strategyId, market: a.market, updatedAt: iso(c.now) });
}

// ------------------------------------------------------------------ check and send (/api/agent/check, /api/agent/send)

/** The demo transaction check: the wire is exactly an owner operation this session prepared, unsigned and unexpired. */
export function agentCheck(s: DemoState, body: Record<string, unknown>, now: number): Reply {
  if (body.owner !== s.owner) return demoActive();
  if (typeof body.operationId !== "string" || typeof body.wire !== "string") return err(400, "validation_failed", "Independent verification failed (request). Nothing was sent.");
  const op = s.operations[body.operationId];
  if (!op || !op.id.startsWith("op_")) return err(400, "validation_failed", "Independent verification failed (operation). Nothing was sent.");
  settleExpiry(op, now);
  const message = messageOfWire(body.wire);
  if (op.status !== "prepared" || op.kind !== body.kind || !message || Buffer.from(message).toString("base64") !== op.messageBase64) {
    return err(400, "validation_failed", "Independent verification failed (message). Nothing was sent.");
  }
  return ok({ ok: true, unitsConsumed: null });
}

export async function agentSend(c: Ctx, body: Record<string, unknown>): Promise<Reply> {
  if (body.owner !== c.s.owner) return demoActive();
  if (typeof body.operationId !== "string") return err(400, "validation_failed", "The signed transaction did not match. Nothing was sent.");
  const op = c.s.operations[body.operationId];
  if (!op || !op.id.startsWith("op_") || op.kind !== body.kind) return err(400, "validation_failed", "The signed transaction did not match. Nothing was sent.");
  settleExpiry(op, c.now);
  if (op.status === "expired") return err(410, "expired", "This review expired. Review it again. Nothing was sent.");
  if (op.status !== "prepared") return err(409, "operation_pending", "This operation was already sent.");
  if (body.reviewedMessageBase64 !== op.messageBase64) return err(400, "wallet_change_refused", "The wallet changed the reviewed transaction. Nothing was sent.");
  const bad = checkSigned(c.s, op, body.signedWire);
  if (bad) return err(400, "validation_failed", bad + " Nothing was sent.");
  op.status = "submitting";
  await executeOwnerOp(c, op);
  return ok({ signature: base58(demoSignatureOf(Buffer.from(op.messageBase64, "base64"))) });
}

async function executeOwnerOp(c: Ctx, op: DemoOperation) {
  const s = c.s;
  const a = s.agents.find((x) => x.agentId === op.payload.agentId);
  try {
    if (!a) throw new Error("The agent is gone.");
    const q: Quotes = await c.quotes([a.market, ...symbolsOf(s.account)], [a.market]);
    if (op.kind === "deploy") {
      const dep = Number(op.payload.depositMicro) / 1e6;
      if (dep > s.walletUsdc + 1e-9) throw new Error("Your demo wallet does not hold enough USDC.");
      if (dep > 0) {
        s.walletUsdc -= dep;
        deposit(s.account, dep, c.now, "demo");
      }
      const equity = valuation(s.account, q).equity;
      a.baselineUsdc = Math.max(0, equity - a.amountUsdc);
      a.startedAt = c.now;
      a.equityUsdc = Math.min(equity, a.amountUsdc);
      a.valuationAt = c.now;
      const deployed = dep > 0
        ? "Deployed: deposited " + dec(dep, 2) + " USDC and gave the agent key trading permission in your main Phoenix account."
        : "Deployed: gave the agent key trading permission in your main Phoenix account.";
      if (a.strategyId === "neutral-carry") {
        a.sim.carry = carryStart(a, c.now, false);
        a.state = "held";
        a.heldReason = "swap_in_pending";
        log(a, "deployed", deployed + " Next: sign the swap into spot collateral.", c.now);
      } else {
        a.state = "running";
        log(a, "deployed", deployed, c.now);
        if (a.strategyId === "grid") {
          const inp = gridInputOf(a.normalized);
          const quote = q[a.market];
          const plan = inp && quote ? planGrid(inp, quote.mark, quote.lotDecimals) : "No live price for this market right now.";
          if (typeof plan === "string") {
            a.sim.grid = undefined;
            a.state = "held";
            a.heldReason = "venue_unavailable";
            log(a, "held", "The grid could not start: " + plan, c.now);
          } else a.sim.grid = plan;
        } else if (a.strategyId === "futures-dca") dcaStart(a, c.now);
        else if (a.strategyId === "regime") regimeStart(a, c.now);
      }
    } else if (op.kind === "withdraw") {
      const amount = Number(op.payload.withdrawMicro) / 1e6;
      withdraw(s.account, q, amount, c.now, "demo");
      s.walletUsdc += amount;
      a.withdrawn = true;
      a.revoked = true;
      log(a, "withdrawn", "Withdrew " + dec(amount, 2) + " USDC to your wallet.", c.now);
      log(a, "revoked", "Trading permission returned to your wallet.", c.now);
    } else if (op.kind === "revoke") {
      a.revoked = true;
      if (a.state !== "stopped") {
        a.state = "stopped";
        a.heldReason = null;
        a.stoppedAt = a.stoppedAt ?? c.now;
        a.equityUsdc = agentEquity(s, a, q);
        a.valuationAt = c.now;
        a.finalEquity = true;
        const carry = a.sim.carry as CarrySim | undefined;
        if (carry) carry.phase = "done";
      }
      log(a, "revoked", "Trading permission returned to your wallet.", c.now);
    } else if (op.kind === "swap_in") {
      const usdcIn = Number(op.payload.amountIn) / 1e6;
      const quote = q[a.market];
      if (!quote) throw new Error("No live price.");
      const base = usdcIn / quote.mark;
      swapSpot(s.account, q, a.market, "buy", base, c.now, a.agentId);
      if (a.strategyId === "regime") regimeSwapIn(a, base, c.now);
      else carrySwapIn(a, base, usdcIn, c.now);
    } else if (op.kind === "swap_out") {
      const asset = SWAP_ASSETS[a.market as SwapMarket];
      const base = Number(op.payload.amountIn) / 10 ** asset.decimals;
      const held = s.account.spot[a.market] ?? 0;
      swapSpot(s.account, q, a.market, "sell", Math.min(base, held), c.now, a.agentId);
      if (a.strategyId === "regime") regimeSwapOut(a, Math.min(base, held), c.now, s.account.spot[a.market] ?? 0);
      else carrySwapOut(a, Math.min(base, held), c.now, s.account.spot[a.market] ?? 0);
    }
    op.status = "confirmed";
  } catch (e) {
    op.status = "failed";
    op.error = e instanceof Error ? e.message : "The demo exchange refused this transaction.";
    if (a && op.kind === "deploy") {
      a.state = "stopped";
      a.stoppedAt = c.now;
      a.revoked = true;
    }
  }
}

/** Unsigned deploys that expired leave the agent "Did not start", as the plane does. */
export function settleExpiredDeploys(s: DemoState, now: number) {
  for (const op of Object.values(s.operations)) {
    settleExpiry(op, now);
    if (op.kind === "deploy" && op.status === "expired") {
      const a = s.agents.find((x) => x.agentId === op.payload.agentId);
      if (a && a.state === "preparing") {
        a.state = "stopped";
        a.stoppedAt = now;
        a.revoked = true;
      }
    }
  }
}

