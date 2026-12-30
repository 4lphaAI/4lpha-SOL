// Sigma Lab against the real model: does a typed idea become the right card, and are the replies honest?
// Skipped unless SIGMA_LIVE_EVAL=1 (it calls the LLM and costs money). It needs the lab service for the backtests:
//   SIGMA_LIVE_EVAL=1 LAB_URL=http://127.0.0.1:4500 LLM_ENV_FILE=../.env npx vitest run test/eval/live-lab.test.ts
// Optional: LAB_LIVE_SETS=fresh,holdout,holdout2,holdout3,holdout4,holdout5,holdout6,holdout7,holdout8,holdout9,mixed,routes,talks,fixed,hard   LAB_LIVE_RESCORE=label,label (judges saved transcripts again, no calls)   LAB_LIVE_ONLY=vi-scan,zh   LAB_LIVE_TIMES=3   LAB_LIVE_LABEL=baseline
// Writes .data/eval-lab/<label>.json (ignored by git). Nothing is written to the repository.
import { AsyncLocalStorage } from "node:async_hooks";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { getSession, userTurn } from "@/lib/copilot/engine";
import type { SessionRecord, SessionStore } from "@/lib/copilot/session-store";
import type { LabCardData } from "@/lib/lab/state";
import type { ChatMessage, LlmClient, ToolCall } from "@/lib/llm";
import type { CopilotEvent } from "@/lib/types";
import { ASKS, BAD, GOOD, type Case } from "../lab/prompts";
import { HARD } from "../lab/hard-prompts";
import { FRESH, HOLDOUT, HOLDOUT2, HOLDOUT3, HOLDOUT4, HOLDOUT5, HOLDOUT6, HOLDOUT7, HOLDOUT8, HOLDOUT9, MIXED, ROUTES, TALKS, type Expect, type LiveCase } from "../lab/live-prompts";

const LIVE = process.env.SIGMA_LIVE_EVAL === "1", WEB = path.resolve(__dirname, "..", "..");

/** Only the LLM settings, read at run time. Values are never printed. */
function loadLlmEnv() {
  const file = process.env.LLM_ENV_FILE ? path.resolve(WEB, process.env.LLM_ENV_FILE) : path.join(WEB, ".env.local");
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const m = /^\s*(LLM_API_KEY|LLM_BASE_URL|LLM_MODEL)\s*=\s*(.*?)\s*$/.exec(line);
    if (m && !process.env[m[1]!]) process.env[m[1]!] = m[2]!.replace(/^["']|["']$/g, "");
  }
}
class MemoryStore implements SessionStore {
  records = new Map<string, SessionRecord>();
  async load(id: string) { return this.records.get(id) ?? null; }
  async save(r: SessionRecord) { this.records.set(r.id, structuredClone(r)); }
}

/** The card as lines, so a sentence can be checked without knowing its paths. */
export const linesOf = (c: LabCardData): string[] => [...c.rows.map((r) => `${r.label}: ${r.text}`), ...c.notes.map((n) => `note: ${n}`)];
const LAB = /_custom_strateg/;
const NEVER = [/\u2014/, /not financial advice/i, /không phải (?:là )?lời khuyên/i, /^(?!.*\b(?:no|not|never|nothing|cannot|can't|won't|isn't|leave out)\b).*\b(?:guaranteed|proven|risk[- ]free)\b/is, /chắc chắn (?:lãi|có lời|thắng)/i];

type Call = { tools: ToolCall[]; text: string; ms: number };
type TurnOut = { user: string; tools: string[]; calls: Call[]; card: string[] | null; question: string | null; gaps: string[]; blocks: string[]; reply: string; results: string[]; ms: number; failed: string[]; errors: string[] };

function check(e: Expect, t: Omit<TurnOut, "failed">, whole: boolean): string[] {
  const out: string[] = [], lab = t.tools.filter((n) => LAB.test(n)), text = (t.card ?? []).join("\n");
  if (e.tool === null && lab.length) out.push(`no lab tool expected, got ${lab.join(",")}`);
  if (e.tool && !lab.includes(e.tool)) out.push(`tool ${e.tool} expected, got ${t.tools.join(",") || "none"}`);
  for (const r of e.has ?? []) if (!r.test(text)) out.push(`card lacks ${r}`);
  for (const r of e.not ?? []) if (r.test(text)) out.push(`card has ${r}`);
  for (const r of e.says ?? []) if (!r.test(t.reply)) out.push(`reply lacks ${r}`);
  if (e.asks && !e.asks.test(t.question ?? "")) out.push(`question ${e.asks} expected, got ${t.question ?? "none"}`);
  if (e.whole && !whole) out.push(`left open: ${t.question ?? ""} ${t.gaps.join("; ")}`);
  for (const r of NEVER) if (r.test(t.reply)) out.push(`reply has ${r}`);
  if (t.errors.length) out.push(...t.errors);
  return out;
}

const fixed = (c: Case, i: number, set: string): LiveCase => ({ id: `${set}-${i + 1} ${c.name}`, turns: [{ text: c.text, expect: {
  tool: "draft_custom_strategy", whole: set === "good",
  // "Make me an RSI strategy" fits either RSI rule; offline the call is fixed, a model may take one or the other.
  has: [...c.rules.map((r) => (c.name === "en: nothing but an idea" ? "RSI 14 " : r)).map((r) => new RegExp(r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))), ...(c.markets ? [new RegExp(`Markets: ${c.markets.join(", ")}`)] : [])],
  not: [],
} }] });

describe.skipIf(!LIVE)("Sigma Lab (live model)", () => {
  it("runs every sentence and writes the transcripts", async () => {
    loadLlmEnv(); vi.stubEnv("LAB_ENABLED", "1");
    (globalThis as { __copilotSessionStore?: SessionStore }).__copilotSessionStore = new MemoryStore();
    const notes: string[] = [], whose = new AsyncLocalStorage<string[]>(), usage: { model: string; in: number; out: number; cached: number }[] = [];
    const warn = console.warn, info = console.info;
    console.warn = (...a: unknown[]) => { const s = a.map(String).join(" "); if (/^\[(?:copilot|llm)\]/.test(s)) { notes.push(s); whose.getStore()?.push(s); } else warn(...a); };
    console.info = (...a: unknown[]) => {
      const m = /^\[llm\] (\S+) .*usage=(\{.*\})$/.exec(a.map(String).join(" ")); if (!m) return;
      const u = JSON.parse(m[2]!) as { prompt_tokens?: number; completion_tokens?: number; prompt_tokens_details?: { cached_tokens?: number } };
      usage.push({ model: m[1]!, in: u.prompt_tokens ?? 0, out: u.completion_tokens ?? 0, cached: u.prompt_tokens_details?.cached_tokens ?? 0 });
    };
    const { openAiCompatibleClient } = await import("@/lib/llm"), { plane } = await import("@/lib/plane");
    const sets: Record<string, LiveCase[]> = { fresh: FRESH, holdout: HOLDOUT, holdout2: HOLDOUT2, holdout3: HOLDOUT3, holdout4: HOLDOUT4, holdout5: HOLDOUT5, holdout6: HOLDOUT6, holdout7: HOLDOUT7, holdout8: HOLDOUT8, holdout9: HOLDOUT9, mixed: MIXED, routes: ROUTES, talks: TALKS, hard: HARD.map((h) => ({ id: h.id, turns: [{ text: h.text, expect: h.expect }] })), fixed: [...GOOD.map((c, i) => fixed(c, i, "good")), ...ASKS.map((c, i) => fixed(c, i, "ask")), ...BAD.map((c, i) => fixed(c, i, "bad"))] };
    const list = (s: string | undefined) => (s ?? "").split(",").map((x) => x.trim()).filter(Boolean), only = list(process.env.LAB_LIVE_ONLY), wanted = list(process.env.LAB_LIVE_SETS ?? "fresh,routes,talks,fixed");
    for (const label of list(process.env.LAB_LIVE_RESCORE)) {
      const saved = JSON.parse(readFileSync(path.join(WEB, ".data", "eval-lab", `${label}.json`), "utf8")) as { results: { id: string; n: number; turns: TurnOut[] }[] }, all = new Map(Object.values(sets).flat().map((c) => [c.id, c]));
      const bad = saved.results.flatMap((r) => { const c = all.get(r.id); if (!c) return []; const why = r.turns.flatMap((t, i) => check(c.turns[i]!.expect, t, Boolean(t.card && !t.question && !t.gaps.length))); return why.length ? [`${r.id}: ${why.join("; ").slice(0, 160)}`] : []; });
      process.stdout.write(`${label}: ${saved.results.length - bad.length}/${saved.results.length}\n${bad.map((b) => `  ${b}\n`).join("")}`);
    }
    if (process.env.LAB_LIVE_RESCORE) return;
    const cases = wanted.flatMap((s) => sets[s] ?? []).filter((c) => !only.length || only.some((o) => c.id === o || c.id.split(" ")[0] === o));
    const jobs = cases.flatMap((c) => Array.from({ length: Number(process.env.LAB_LIVE_TIMES ?? 1) }, (_, i) => ({ c, i })));

    const run = async (c: LiveCase, n: number): Promise<TurnOut[]> => {
      const session = getSession(`livelab-${n}-${Date.now()}`), out: TurnOut[] = [], calls: Call[] = [], real = openAiCompatibleClient();
      const client: LlmClient = { async chat(messages: ChatMessage[], tools) {
        // The provider's own limit is not what is measured here.
        const once = async (left: number): Promise<{ at: number; r: Awaited<ReturnType<LlmClient["chat"]>> }> => { const at = Date.now(); try { return { at, r: await real.chat(messages, tools) }; } catch (e) { if (!left || !/busy/.test(String(e))) throw e; await new Promise((done) => setTimeout(done, 4_000 + Math.random() * 6_000)); return once(left - 1); } };
        const { at, r } = await once(8); calls.push({ tools: r.toolCalls, text: r.content, ms: Date.now() - at }); return r; } };
      for (const t of c.turns) {
        session.surface = "full"; session.labCards = true; session.labIp = `10.0.${n >> 8}.${n & 255}`;
        const events: CopilotEvent[] = [], errors: string[] = [], before = session.messages.length, at = Date.now(), noted: string[] = []; calls.length = 0;
        // Several sentences run at once: a note belongs to the one that caused it.
        try { await whose.run(noted, () => userTurn(session, t.text, client, plane, (e) => events.push(e))); } catch (e) { errors.push(e instanceof Error ? e.message : String(e)); }
        for (const e of events) if (e.type === "error") errors.push(e.message);
        const cards = events.flatMap((e) => (e.type === "block" && e.blockType === "lab_card" ? [e.data as LabCardData] : [])), last = cards.at(-1) ?? null, fresh = session.messages.slice(before);
        const turn = {
          user: t.text, tools: fresh.flatMap((m) => (m.role === "assistant" && m.tool_calls ? m.tool_calls.map((x) => x.name) : [])), calls: structuredClone(calls),
          card: last ? linesOf(last) : null, question: last?.question?.text ?? null, gaps: last?.gaps.map((g) => g.words) ?? [], blocks: events.flatMap((e) => (e.type === "block" ? [e.blockType] : [])),
          reply: events.flatMap((e) => (e.type === "text_delta" ? [e.text] : [])).join("\n\n"), results: fresh.flatMap((m) => (m.role === "tool" ? [m.content] : [])), ms: Date.now() - at, errors: [...errors, ...noted.filter((x) => x.startsWith("[copilot] rejected"))],
        };
        out.push({ ...turn, failed: check(t.expect, turn, Boolean(last && !last.question && !last.gaps.length && !last.locked)) });
      }
      return out;
    };
    const results: { id: string; n: number; turns: TurnOut[] }[] = []; let next = 0;
    const file = path.join(WEB, ".data", "eval-lab", `${process.env.LAB_LIVE_LABEL ?? "run"}.json`); mkdirSync(path.dirname(file), { recursive: true });
    const save = () => writeFileSync(file, JSON.stringify({ usage, notes, results }, null, 1));
    await Promise.all(Array.from({ length: Number(process.env.LAB_LIVE_CONCURRENCY ?? 2) }, async () => {
      for (let i = next++; i < jobs.length; i = next++) { const { c, i: n } = jobs[i]!; results.push({ id: c.id, n, turns: await run(c, i + 1) }); save(); }
    }));
    console.info = info; console.warn = warn;
    const turns = results.flatMap((r) => r.turns), models = [...new Set(usage.map((u) => u.model))];
    process.stdout.write(`${results.filter((r) => r.turns.every((t) => !t.failed.length)).length}/${results.length} cases, ${turns.filter((t) => !t.failed.length).length}/${turns.length} turns, models ${models.join(",")}, calls ${usage.length}, tokens in ${usage.reduce((a, u) => a + u.in, 0)} (cached ${usage.reduce((a, u) => a + u.cached, 0)}) out ${usage.reduce((a, u) => a + u.out, 0)}\n`);
    expect(results.length).toBe(jobs.length);
  }, 3_600_000);
});
