// Development stand-in for the plane while PLANE_URL is not set. Serves web/fixtures/ (the examples in
// docs/API.md) and a small validator that mirrors the plane's rules closely enough to build the UI.
// It is not the plane's validator: deploy/prepare validates again for real.
import health from "@/fixtures/health.json";
import markets from "@/fixtures/markets.json";
import funding from "@/fixtures/markets-SOL-funding.json";
import candles from "@/fixtures/markets-SOL-candles.json";
import strategies from "@/fixtures/strategies.json";
import carryBacktest from "@/fixtures/strategies-neutral-carry-backtest.json";
import gridBacktest from "@/fixtures/strategies-grid-backtest.json";
import regimeBacktest from "@/fixtures/strategies-regime-backtest.json";
import agent from "@/fixtures/agents-owner.json";
import activity from "@/fixtures/agents-owner-activity.json";
import balances from "@/fixtures/wallets-owner-balances.json";
import { formatMicro } from "./money";
import type { DraftRequest, DraftResult, Strategy } from "./types";

const ROUTES: Array<[RegExp, unknown]> = [
  [/^\/v1\/health$/, health],
  [/^\/v1\/markets$/, markets],
  [/^\/v1\/wallets\/[^/]+\/balances$/, balances],
  [/^\/v1\/markets\/SOL\/funding/, funding],
  [/^\/v1\/markets\/SOL\/candles/, candles],
  [/^\/v1\/strategies$/, strategies],
  [/^\/v1\/strategies\/neutral-carry\/backtest$/, carryBacktest],
  [/^\/v1\/strategies\/grid\/backtest$/, gridBacktest],
  [/^\/v1\/strategies\/regime\/backtest$/, regimeBacktest],
  [/^\/v1\/owners\/[^/]+\/agents$/, { data: [(agent as { data: unknown }).data] }],
  [/^\/v1\/agents\/[^/]+\/activity/, activity],
  [/^\/v1\/agents\/[^/]+$/, agent],
];

export function fixtureGet<T>(path: string): T {
  for (const [re, body] of ROUTES) {
    if (re.test(path)) return (body as { data: T }).data;
  }
  throw Object.assign(new Error("No fixture for this path."), { code: "not_found" });
}

export function fixtureValidate(draft: DraftRequest): DraftResult {
  const list = (strategies as { data: Strategy[] }).data;
  const s = list.find((x) => x.id === draft.strategyId && x.enabled);
  if (!s) return { ok: false, errors: [{ field: "strategyId", rule: "enabled", message: "This strategy is not available." }] };
  const errors: DraftResult["errors"] = [];
  if (!s.markets.includes(draft.market)) errors.push({ field: "market", rule: "enum", message: `Choose one of ${s.markets.join(", ")}.` });
  // Presets can be market-specific (HYPE: Conservative 35 %, Standard 25 %). presetsByMarket lists the allowed
  // ids for a market; a preset with its own `markets` list is offered only there.
  const byMarket = (s as Strategy & { presetsByMarket?: Record<string, string[]> }).presetsByMarket?.[draft.market];
  const allowed = s.presets.filter((p) => {
    const only = (p as { markets?: string[] }).markets;
    return byMarket ? byMarket.includes(p.id) : !only || only.includes(draft.market);
  });
  const preset = allowed.find((p) => p.id === draft.preset);
  if (!preset) errors.push({ field: "preset", rule: "enum", message: `Choose one of ${allowed.map((p) => p.label).join(", ")}.` });
  let amount: bigint;
  try {
    amount = BigInt(draft.amountMicro);
  } catch {
    amount = -1n;
  }
  if (amount < BigInt(s.minAmountMicro))
    errors.push({ field: "amountMicro", rule: "min", message: `The minimum is ${formatMicro(s.minAmountMicro)} USDC.`, nearestValid: s.minAmountMicro });
  else if (amount > BigInt(s.maxAmountMicro))
    errors.push({ field: "amountMicro", rule: "max", message: `The maximum is ${formatMicro(s.maxAmountMicro)} USDC.`, nearestValid: s.maxAmountMicro });
  if (errors.length || !preset) return { ok: false, errors };

  const bufferBps = BigInt(Number(preset.params.bufferBps ?? 2000));
  const buffer = (amount * bufferBps) / 10_000n;
  const swapped = amount - buffer;
  const m = draft.market;
  return {
    ok: true,
    errors: [],
    normalized: { strategyId: s.id, market: m, preset: preset.id, params: { ...preset.params }, amountMicro: amount.toString() },
    summary: [
      `Swaps about ${formatMicro(swapped.toString())} USDC into ${m} inside your Phoenix account.`,
      `Shorts the same amount of ${m}.`,
      `Keeps ${formatMicro(buffer.toString())} USDC as a buffer.`,
    ],
    permissions: [
      { kind: "allow", text: `Trade the ${m} perpetual on Phoenix from your account.` },
      { kind: "allow", text: `Swap between USDC and ${m} inside your Phoenix account. 4lpha sets a slippage limit on every swap; the chain does not enforce it.` },
      { kind: "allow", text: `Keep at least ${formatMicro(buffer.toString())} USDC of your deposit as a safety buffer.` },
      { kind: "deny", text: "Withdraw funds from your Phoenix account. Only your wallet can." },
      { kind: "info", text: "You can revoke this at any time, on-chain, from your wallet." },
    ],
    minimums: { amountMicro: s.minAmountMicro },
    warnings: [],
  };
}
