// What a version of a card changed against the one before it, worked out by code from the two sets of rules.
import { describeCard } from './describe.ts';
import { presetOf } from './presets.ts';
import type { Spec } from './spec.ts';

/** `path` as in `describeCard`; `exit` alone is a whole preset, by its name. Null: there was no such rule, or there is none now. */
export interface RuleChange { readonly path: string; readonly before: string | null; readonly after: string | null }

interface Rule { readonly path: string; readonly text: string; readonly data: string }
/** A rule with its own fields, so that one which only reads differently (another leverage, the other side) is not taken for a change. */
function rulesOf(spec: Spec): Rule[] {
  return describeCard(spec).map(({ path, text }) => {
    let at: unknown = spec;
    for (const step of path.split('.')) at = typeof at === 'object' && at !== null ? (at as Record<string, unknown>)[step] : undefined;
    // The unit of the exits and the length of a pause are said in the line of another field.
    const along = path.startsWith('exit.') && !path.startsWith('exit.when') ? spec.exit.unit : path === 'limits.pauseAfterLosses' ? spec.limits.pauseHours : null;
    return { path, text, data: JSON.stringify([along ?? null, at ?? null]) };
  });
}
const setups = (spec: Spec): string => spec.entry.map((s, i) => s.map((_, j) => describeCard(spec).find((l) => l.path === `entry.${i}.${j}`)!.text).join(' and ')).join('; or ');
const listed = (path: string): string | null => /^(entry|exit\.when)\./.exec(path)?.[1] ?? null;

export function ruleChanges(before: Spec, after: Spec): RuleChange[] {
  const a = rulesOf(before), b = rulesOf(after), out: RuleChange[] = [];
  for (const kind of ['entry', 'exit.when']) {
    // Rules of a list move up when one goes, so they are compared by what they say.
    const was = a.filter((r) => listed(r.path) === kind), now = b.filter((r) => listed(r.path) === kind), same = (x: Rule, y: Rule) => x.text === y.text || x.data === y.data;
    const gone = was.filter((x) => !now.some((y) => same(x, y))), come = now.filter((y) => !was.some((x) => same(x, y)));
    for (let i = 0; i < Math.max(gone.length, come.length); i++) out.push({ path: (come[i] ?? gone[i])!.path, before: gone[i]?.text ?? null, after: come[i]?.text ?? null });
  }
  // The same rules, but all of them together instead of any one, or the other way round.
  if (!out.some((c) => c.path.startsWith('entry')) && JSON.stringify(before.entry.map((s) => s.length)) !== JSON.stringify(after.entry.map((s) => s.length))) out.push({ path: 'entry', before: setups(before), after: setups(after) });
  const single = (rules: Rule[]) => new Map(rules.filter((r) => !listed(r.path)).map((r) => [r.path, r])), x = single(a), y = single(b);
  for (const path of new Set([...y.keys(), ...x.keys()])) {
    const p = x.get(path), q = y.get(path);
    if (p?.text !== q?.text && p?.data !== q?.data) out.push({ path, before: p?.text ?? null, after: q?.text ?? null });
  }
  const from = presetOf(before.exit), to = presetOf(after.exit);
  if (to && to !== from) { const rest = out.filter((c) => !c.path.startsWith('exit')); return [...rest, { path: 'exit', before: from?.name ?? null, after: to.name }]; }
  return out;
}
