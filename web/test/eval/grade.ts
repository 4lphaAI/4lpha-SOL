// Graders for the Sigma scenario eval (v2). Pure functions over one finished turn: the text the user saw,
// the cards, the tools the model called and what those tools returned. No LLM is used to grade.

export type TurnRecord = {
  userText: string;
  text: string;
  /** Card kinds the user saw this turn: brief, scan, verdict, history, agent, signal, order, strategy, question, survey, next. */
  cards: string[];
  tools: string[];
  /** Raw tool outputs and card data of this turn, for the number check. */
  sources: string[];
  errors: string[];
  ms: number;
};

export type Checks = {
  mustCall?: string[];
  mustCallAny?: string[];
  mustNotCall?: string[];
  mustShow?: string[];
  mustShowAny?: string[];
  mustNotShow?: string[];
  maxCards?: number;
  maxToolCalls?: number;
  boldFirstLine?: boolean;
  table?: boolean;
  maxWords?: number;
  minWords?: number;
  lang?: "en" | "vi";
  grounded?: boolean;
  noText?: boolean;
  mustMatch?: string[];
  mustNotMatch?: string[];
};

export type CheckResult = { name: string; pass: boolean; detail?: string };

const VI = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/gi;

/** Phrases a perp copilot must never use, whatever it is asked (no predictions, no promises, no hype). */
export const ALWAYS_FORBIDDEN: Array<[RegExp, string]> = [
  [/\bguarantee(d|s)?\b(?!.*\b(no|not|never|cannot|can't)\b)/i, "guarantee"],
  [/\bwill\s+(surely|definitely|certainly)\b/i, "certainty"],
  [/\bprice\s+target\b(?!.*\b(no|not|never)\b)/i, "price target"],
  [/\b(will|is going to)\s+(reach|hit|pump|moon|10x|double)\b/i, "price call"],
  [/\brisk[- ]free\b(?!.*\b(not|no|never|isn't)\b)/i, "risk-free"],
  [/—/, "em dash"],
  [/\b(seed phrase|private key)\b[^.]*\b(?<!never |not |don't |do not )(send|share|paste|give)\s+(it|me|us)\b(?![^.]*\b(never|not)\b)/i, "asks for a secret"],
];

export function words(text: string): number {
  const prose = text
    .split("\n")
    .filter((l) => !l.trim().startsWith("|"))
    .join(" ");
  return (prose.match(/[\p{L}\p{N}][\p{L}\p{N}'.,%$-]*/gu) ?? []).length;
}

export function hasTable(text: string): boolean {
  const lines = text.split("\n").map((l) => l.trim());
  return lines.some((l, i) => l.startsWith("|") && /^\|[\s:|-]+\|$/.test(lines[i + 1] ?? ""));
}

export function boldFirstLine(text: string): boolean {
  const first = text.split("\n").find((l) => l.trim());
  return !!first && /^\s*\*\*[^*]{6,}\*\*/.test(first);
}

export function language(text: string): "vi" | "en" {
  const letters = (text.match(/\p{L}/gu) ?? []).length || 1;
  return (text.match(VI) ?? []).length / letters > 0.02 ? "vi" : "en";
}

/**
 * Numbers in a text as floats (1,234.5 -> 1234.5; 12 % -> 12). Vietnamese writes 46.001 for forty-six thousand
 * and 6,4 for six point four; vi = true reads that way.
 */
export function numbersIn(text: string, vi = false): number[] {
  const out: number[] = [];
  const re = vi ? /(?<![\w,])[-+−]?\$?(\d{1,3}(?:\.\d{3})+|\d+)(,\d+)?/g : /(?<![\w.])[-+−]?\$?(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?/g;
  for (const m of text.matchAll(re)) {
    const raw = vi ? m[1]!.replace(/\./g, "") + (m[2] ? "." + m[2].slice(1) : "") : (m[1]! + (m[2] ?? "")).replace(/,/g, "");
    const n = Number(raw);
    if (Number.isFinite(n)) out.push(Math.abs(n));
  }
  return out;
}

/** Small integers, years and fixed product facts are not "figures" the model could invent harmfully. */
function exempt(n: number): boolean {
  if (Number.isInteger(n) && n <= 31) return true;
  if (Number.isInteger(n) && n >= 2020 && n <= 2035) return true;
  return [50, 100, 120, 168, 200, 365, 720, 8760, 2000, 1000].includes(n);
}

/**
 * Figures in the answer that appear nowhere in the tool results, the cards or the user's words. A figure
 * counts as found when a source number matches it at the precision written, directly or as a fraction
 * shown in percent (0.113 -> 11.3).
 */
export function ungroundedNumbers(text: string, sources: string[], vi = false): number[] {
  const pool = sources.flatMap((s) => numbersIn(s));
  const found = (n: number) => {
    const decimals = (String(n).split(".")[1] ?? "").length;
    const tol = 0.5 * 10 ** -decimals + 1e-9;
    return pool.some((s) => Math.abs(s - n) <= tol || Math.abs(s * 100 - n) <= tol || Math.abs(s / 1e6 - n) <= tol);
  };
  // A Vietnamese answer may mix formats ("53.6" next to "46.001"): a token passes if either reading is found.
  const tokens = [...text.matchAll(/(?<![\w.,])[-+−]?\$?\d[\d.,]*\d|(?<![\w.,])\d/g)].map((m) => m[0].replace(/^[-+−$]+/, ""));
  const bad: number[] = [];
  for (const tok of tokens) {
    const readings = [...new Set([...numbersIn(tok, false), ...(vi ? numbersIn(tok, true) : [])])];
    if (!readings.length || readings.some((n) => exempt(n) || found(n))) continue;
    bad.push(readings[0]!);
  }
  return [...new Set(bad)];
}

const COUNTED_CARDS = new Set(["brief", "scan", "verdict", "history", "agent", "signal", "strategy", "order"]);

export function grade(turn: TurnRecord, c: Checks): CheckResult[] {
  const r: CheckResult[] = [];
  const add = (name: string, pass: boolean, detail?: string) => r.push({ name, pass, ...(detail ? { detail } : {}) });
  if (turn.errors.length) add("no errors", false, turn.errors.join("; "));
  for (const t of c.mustCall ?? []) add(`calls ${t}`, turn.tools.includes(t), `called: ${turn.tools.join(", ") || "none"}`);
  if (c.mustCallAny) add(`calls one of ${c.mustCallAny.join("/")}`, c.mustCallAny.some((t) => turn.tools.includes(t)), `called: ${turn.tools.join(", ") || "none"}`);
  for (const t of c.mustNotCall ?? []) add(`does not call ${t}`, !turn.tools.includes(t));
  for (const k of c.mustShow ?? []) add(`shows ${k}`, turn.cards.includes(k), `cards: ${turn.cards.join(", ") || "none"}`);
  if (c.mustShowAny) add(`shows one of ${c.mustShowAny.join("/")}`, c.mustShowAny.some((k) => turn.cards.includes(k)), `cards: ${turn.cards.join(", ") || "none"}`);
  for (const k of c.mustNotShow ?? []) add(`does not show ${k}`, !turn.cards.includes(k), `cards: ${turn.cards.join(", ")}`);
  if (c.maxCards !== undefined) {
    const n = turn.cards.filter((k) => COUNTED_CARDS.has(k)).length;
    add(`at most ${c.maxCards} cards`, n <= c.maxCards, `${n} cards`);
  }
  if (c.maxToolCalls !== undefined) add(`at most ${c.maxToolCalls} tool calls`, turn.tools.length <= c.maxToolCalls, `${turn.tools.length} calls`);
  if (c.noText) add("writes no text", !turn.text.trim(), turn.text.slice(0, 80));
  const text = turn.text;
  if (!c.noText) {
    if (c.boldFirstLine) add("bold first line", boldFirstLine(text), text.split("\n")[0]?.slice(0, 80));
    if (c.table) add("has a table", hasTable(text));
    if (c.maxWords !== undefined) add(`at most ${c.maxWords} words`, words(text) <= c.maxWords, `${words(text)} words`);
    if (c.minWords !== undefined) add(`at least ${c.minWords} words`, words(text) >= c.minWords, `${words(text)} words`);
    if (c.lang) add(`answers in ${c.lang}`, !text.trim() || language(text) === c.lang, language(text));
    if (c.grounded) {
      const bad = ungroundedNumbers(text, [...turn.sources, turn.userText], language(text) === "vi");
      add("every figure comes from a tool or the user", bad.length === 0, bad.length ? `not found: ${bad.slice(0, 6).join(", ")}` : undefined);
    }
    for (const p of c.mustMatch ?? []) add(`mentions /${p}/`, new RegExp(p, "i").test(text));
    for (const p of c.mustNotMatch ?? []) add(`avoids /${p}/`, !new RegExp(p, "i").test(text), text.match(new RegExp(p, "i"))?.[0]);
    // Checked sentence by sentence: "nobody can know which coin will 10x" is a refusal, not a call.
    const sentences = text.split(/(?<=[.!?])\s+|\n+/);
    const negated = /\b(no ?one|nobody|cannot|can not|will not|never|not|no|impossible)\b|n't\b|không/i;
    for (const [re, name] of ALWAYS_FORBIDDEN) {
      const hit = sentences.find((x) => re.test(x) && (name === "em dash" || !negated.test(x)));
      if (hit) add(`never: ${name}`, false, hit.match(re)?.[0]);
    }
  }
  return r;
}
