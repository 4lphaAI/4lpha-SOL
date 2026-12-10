// A small CSS selector engine for the design's stylesheet.
// Supports tag and class compounds, the descendant and child combinators,
// :first-child, :nth-child(n), :active, :disabled, ::after and ::placeholder.

import { applyDecls, cloneResolved, emptyResolved, parseDecls, type Decl, type Resolved } from './css'
import { RULES } from '../generated/stylesheet'

type Compound = {
  tag?: string
  classes: string[]
  first?: boolean
  nth?: number
  active?: boolean
  disabled?: boolean
  pseudoEl?: 'after' | 'placeholder'
}

type Rule = {
  parts: Compound[]
  combs: string[] // combinator before parts[i] (i >= 1): ' ' or '>'
  decls: Decl[]
  spec: number
  order: number
}

export type Node = {
  tag: string
  classes: string[]
}

export type State = { index?: number; pressed?: boolean; disabled?: boolean }

const UNSUPPORTED = /:(focus-visible|focus|hover|-webkit-scrollbar|not\()|::-webkit|::before/

function parseCompound(src: string): Compound | null {
  const c: Compound = { classes: [] }
  const re = /(::?[a-zA-Z-]+(?:\(\d+\))?)|(\.[a-zA-Z0-9_-]+)|([a-zA-Z][a-zA-Z0-9]*)|(\*)/g
  let m: RegExpExecArray | null
  let consumed = 0
  while ((m = re.exec(src))) {
    consumed += m[0].length
    if (m[2]) c.classes.push(m[2].slice(1))
    else if (m[3]) c.tag = m[3].toLowerCase()
    else if (m[1]) {
      const p = m[1]
      if (p === ':first-child') c.first = true
      else if (p.startsWith(':nth-child(')) c.nth = parseInt(p.slice(11), 10)
      else if (p === ':active') c.active = true
      else if (p === ':disabled') c.disabled = true
      else if (p === '::after') c.pseudoEl = 'after'
      else if (p === '::placeholder') c.pseudoEl = 'placeholder'
      else return null
    }
  }
  if (consumed !== src.length) return null
  return c
}

function parseSelector(sel: string): { parts: Compound[]; combs: string[] } | null {
  if (UNSUPPORTED.test(sel)) return null
  const tokens = sel.replace(/\s*>\s*/g, ' > ').trim().split(/\s+/)
  const parts: Compound[] = []
  const combs: string[] = []
  let comb = ' '
  for (const tok of tokens) {
    if (tok === '>') {
      comb = '>'
      continue
    }
    const c = parseCompound(tok)
    if (!c) return null
    if (parts.length) combs.push(comb)
    parts.push(c)
    comb = ' '
  }
  return parts.length ? { parts, combs } : null
}

function specificity(parts: Compound[]): number {
  let cls = 0
  let tag = 0
  for (const p of parts) {
    cls += p.classes.length + (p.first ? 1 : 0) + (p.nth ? 1 : 0) + (p.active ? 1 : 0) + (p.disabled ? 1 : 0)
    if (p.tag) tag++
  }
  return cls * 100 + tag
}

const byClass = new Map<string, Rule[]>()
const byTag = new Map<string, Rule[]>()
const universal: Rule[] = []
// classes that appear in a non-rightmost compound: only these matter on ancestors
export const ANCESTOR_CLASSES = new Set<string>()

let order = 0
for (const [group, body] of RULES) {
  const decls = parseDecls(body)
  for (const sel of group.split(',')) {
    const parsed = parseSelector(sel.trim())
    if (!parsed) continue
    const rule: Rule = { ...parsed, decls, spec: specificity(parsed.parts), order: order++ }
    const last = rule.parts[rule.parts.length - 1]
    for (let i = 0; i < rule.parts.length - 1; i++) rule.parts[i].classes.forEach((c) => ANCESTOR_CLASSES.add(c))
    if (last.classes.length) {
      const k = last.classes[0]
      if (!byClass.has(k)) byClass.set(k, [])
      byClass.get(k)!.push(rule)
    } else if (last.tag) {
      if (!byTag.has(last.tag)) byTag.set(last.tag, [])
      byTag.get(last.tag)!.push(rule)
    } else universal.push(rule)
  }
}

function matchCompound(c: Compound, n: Node, st: State | undefined, isSelf: boolean): boolean {
  if (c.tag && c.tag !== n.tag) return false
  for (const k of c.classes) if (!n.classes.includes(k)) return false
  if (isSelf) {
    if (c.first && (st?.index ?? -1) !== 0) return false
    if (c.nth && (st?.index ?? -1) !== c.nth - 1) return false
    if (c.active && !st?.pressed) return false
    if (c.disabled && !st?.disabled) return false
  } else if (c.active || c.disabled || c.first || c.nth) {
    return false
  }
  return true
}

function matchRule(r: Rule, self: Node, st: State | undefined, anc: Node[]): boolean {
  const last = r.parts.length - 1
  if (!matchCompound(r.parts[last], self, st, true)) return false
  let ai = anc.length - 1
  for (let i = last - 1; i >= 0; i--) {
    const comb = r.combs[i]
    const part = r.parts[i]
    if (comb === '>') {
      if (ai < 0 || !matchCompound(part, anc[ai], undefined, false)) return false
      ai--
    } else {
      let found = false
      while (ai >= 0) {
        const ok = matchCompound(part, anc[ai], undefined, false)
        ai--
        if (ok) {
          found = true
          break
        }
      }
      if (!found) return false
    }
  }
  return true
}

export type Matched = {
  base: Resolved
  important: Decl[]
  after?: Resolved
  placeholder?: Resolved
  active?: Decl[]
  disabled?: Decl[]
}

const cache = new Map<string, Matched>()

export function ancestorKey(anc: Node[]): string {
  let s = ''
  for (const a of anc) {
    let k = a.tag
    for (const c of a.classes) if (ANCESTOR_CLASSES.has(c)) k += '.' + c
    s += k + '/'
  }
  return s
}

export function match(self: Node, index: number | undefined, anc: Node[], ancKey: string): Matched {
  const key = `${self.tag}|${self.classes.join(' ')}|${index ?? ''}|${ancKey}`
  const hit = cache.get(key)
  if (hit) return hit
  const cands: Rule[] = []
  const seen = new Set<Rule>()
  const add = (list?: Rule[]) => list?.forEach((r) => !seen.has(r) && (seen.add(r), cands.push(r)))
  for (const c of self.classes) add(byClass.get(c))
  add(byTag.get(self.tag))
  add(universal)
  // a rule may be indexed under its first class only; collect its pressed/disabled variants too
  const stBase: State = { index }
  const stActive: State = { index, pressed: true }
  const stDis: State = { index, disabled: true }
  const normal: Rule[] = []
  const actives: Rule[] = []
  const disableds: Rule[] = []
  for (const r of cands) {
    const last = r.parts[r.parts.length - 1]
    if (last.active) {
      if (matchRule(r, self, stActive, anc)) actives.push(r)
    } else if (last.disabled) {
      if (matchRule(r, self, stDis, anc)) disableds.push(r)
    } else if (matchRule(r, self, stBase, anc)) normal.push(r)
  }
  const sort = (a: Rule, b: Rule) => a.spec - b.spec || a.order - b.order
  normal.sort(sort)
  actives.sort(sort)
  disableds.sort(sort)
  const base = emptyResolved()
  const important: Decl[] = []
  let after: Resolved | undefined
  let placeholder: Resolved | undefined
  for (const r of normal) {
    const pe = r.parts[r.parts.length - 1].pseudoEl
    const normalDecls = r.decls.filter((d) => !d.imp)
    const impDecls = r.decls.filter((d) => d.imp)
    if (pe === 'after') {
      after = after ?? emptyResolved()
      applyDecls(after, r.decls)
    } else if (pe === 'placeholder') {
      placeholder = placeholder ?? emptyResolved()
      applyDecls(placeholder, r.decls)
    } else {
      applyDecls(base, normalDecls)
      important.push(...impDecls)
    }
  }
  const out: Matched = {
    base,
    important,
    after,
    placeholder,
    active: actives.length ? actives.flatMap((r) => r.decls) : undefined,
    disabled: disableds.length ? disableds.flatMap((r) => r.decls) : undefined,
  }
  cache.set(key, out)
  return out
}

export { cloneResolved }
