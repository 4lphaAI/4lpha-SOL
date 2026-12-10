// CSS declaration strings to React Native styles.
// Used for the design's stylesheet rules and for inline style="" strings.
// Text properties are kept apart from box properties so they can be inherited
// down the tree the way CSS inherits them.

import type { TextStyle, ViewStyle } from 'react-native'

export type Extra = {
  display?: string
  gridCols?: string[]
  rowGap?: number
  colGap?: number
  placeItems?: string
  overflowX?: string
  overflowY?: string
  pointerEvents?: 'none'
  whiteSpace?: string
  textOverflow?: string
  objectFit?: string
}

export type TextExtra = {
  lhMult?: number
  lsEm?: number
  weight?: number
  family?: 'mono' | 'sans'
}

export type Resolved = {
  v: ViewStyle & Record<string, unknown>
  t: TextStyle & Record<string, unknown>
  te: TextExtra
  x: Extra
}

export type Decl = { p: string; val: string; imp: boolean }

const declCache = new Map<string, Decl[]>()

export function parseDecls(src: string): Decl[] {
  const hit = declCache.get(src)
  if (hit) return hit
  const out: Decl[] = []
  let depth = 0
  let quote = ''
  let start = 0
  const push = (seg: string) => {
    const i = seg.indexOf(':')
    if (i < 0) return
    const p = seg.slice(0, i).trim().toLowerCase()
    let val = seg.slice(i + 1).trim()
    if (!p || !val) return
    let imp = false
    if (/!important\s*$/.test(val)) {
      imp = true
      val = val.replace(/\s*!important\s*$/, '')
    }
    out.push({ p, val, imp })
  }
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    if (quote) {
      if (ch === quote) quote = ''
      continue
    }
    if (ch === '"' || ch === "'") quote = ch
    else if (ch === '(') depth++
    else if (ch === ')') depth--
    else if (ch === ';' && depth === 0) {
      push(src.slice(start, i))
      start = i + 1
    }
  }
  push(src.slice(start))
  declCache.set(src, out)
  return out
}

function splitTop(s: string, sep = /\s/): string[] {
  const out: string[] = []
  let depth = 0
  let cur = ''
  for (const ch of s) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (depth === 0 && sep.test(ch)) {
      if (cur) out.push(cur)
      cur = ''
    } else cur += ch
  }
  if (cur) out.push(cur)
  return out
}

export function len(v: string, fontSize = 15): number | string | undefined {
  const s = v.trim()
  if (s === 'auto') return 'auto'
  if (s === '0') return 0
  let m = /^(-?[\d.]+)px$/.exec(s)
  if (m) return parseFloat(m[1])
  m = /^(-?[\d.]+)%$/.exec(s)
  if (m) return s
  m = /^(-?[\d.]+)em$/.exec(s)
  if (m) return parseFloat(m[1]) * fontSize
  m = /^(-?[\d.]+)rem$/.exec(s)
  if (m) return parseFloat(m[1]) * 16
  m = /^(-?[\d.]+)$/.exec(s)
  if (m) return parseFloat(m[1])
  if (s.startsWith('calc(')) return undefined
  return undefined
}

function num(v: string): number | undefined {
  const n = parseFloat(v)
  return Number.isFinite(n) ? n : undefined
}

const CUR = '__currentColor__'

function color(v: string): string {
  const s = v.trim()
  if (s.toLowerCase() === 'currentcolor') return CUR
  return s
}

export const CURRENT_COLOR = CUR

function box4(vals: (number | string | undefined)[]) {
  const [a, b = a, c = a, d = b] = vals
  return [a, b, c, d]
}

function setBorder(v: Record<string, unknown>, side: string, val: string) {
  const parts = splitTop(val)
  const key = (k: string) => (side ? `border${side}${k}` : `border${k}`)
  if (val === '0' || val === 'none') {
    v[key('Width')] = 0
    return
  }
  for (const p of parts) {
    const l = len(p)
    if (typeof l === 'number') v[key('Width')] = l
    else if (/^(solid|dashed|dotted|none)$/.test(p)) v[key('Style')] = p === 'none' ? 'solid' : p
    else v[key('Color')] = color(p)
  }
}

const FONT_RE = /^(?:(italic|normal|oblique)\s+)?(?:(\d{3}|bold|normal|lighter|bolder)\s+)?([\d.]+)px(?:\/([\d.]+)(px)?)?\s+(.+)$/

function weightOf(s: string): number {
  if (s === 'bold') return 700
  if (s === 'normal') return 400
  const n = parseInt(s, 10)
  return Number.isFinite(n) ? n : 400
}

function familyOf(s: string): 'mono' | 'sans' {
  return /mono|menlo|courier/i.test(s) ? 'mono' : 'sans'
}

function transform(val: string): unknown[] | undefined {
  if (val === 'none') return []
  const out: Record<string, unknown>[] = []
  const re = /([a-zA-Z]+)\(([^)]*)\)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(val))) {
    const fn = m[1]
    const args = m[2].split(',').map((x) => x.trim())
    const L = (a: string) => {
      const l = len(a)
      return l === undefined ? 0 : l
    }
    if (fn === 'translateX') out.push({ translateX: L(args[0]) })
    else if (fn === 'translateY') out.push({ translateY: L(args[0]) })
    else if (fn === 'translate') {
      out.push({ translateX: L(args[0]) })
      if (args[1] !== undefined) out.push({ translateY: L(args[1]) })
    } else if (fn === 'scale') {
      out.push({ scale: num(args[0]) ?? 1 })
    } else if (fn === 'rotate') out.push({ rotate: args[0] })
  }
  return out
}

function flexShort(v: Record<string, unknown>, val: string) {
  const parts = splitTop(val)
  if (val === 'none') {
    v.flexGrow = 0
    v.flexShrink = 0
    v.flexBasis = 'auto'
    return
  }
  if (val === 'auto') {
    v.flexGrow = 1
    v.flexShrink = 1
    v.flexBasis = 'auto'
    return
  }
  if (parts.length === 1 && /^[\d.]+$/.test(parts[0])) {
    v.flexGrow = parseFloat(parts[0])
    v.flexShrink = 1
    v.flexBasis = 0
    return
  }
  const [g, s, b] = parts
  if (g !== undefined) v.flexGrow = parseFloat(g)
  if (s !== undefined) {
    if (/^[\d.]+$/.test(s)) v.flexShrink = parseFloat(s)
    else v.flexBasis = len(s) ?? 'auto'
  }
  if (b !== undefined) v.flexBasis = len(b) ?? 'auto'
}

function gridCols(val: string): string[] {
  const out: string[] = []
  for (const tok of splitTop(val)) {
    const rep = /^repeat\((\d+),\s*(.+)\)$/.exec(tok)
    if (rep) {
      const n = parseInt(rep[1], 10)
      const inner = rep[2].trim()
      for (let i = 0; i < n; i++) out.push(inner)
    } else out.push(tok)
  }
  return out.map((t) => (/^minmax\(\s*0\s*,\s*(.+)\)$/.exec(t)?.[1] ?? t))
}

const resCache = new Map<string, Resolved>()

// Apply a list of declarations onto an accumulator (later declarations win).
export function applyDecls(acc: Resolved, decls: Decl[]) {
  const v = acc.v as Record<string, unknown>
  const t = acc.t as Record<string, unknown>
  const te = acc.te
  const x = acc.x
  for (const { p, val } of decls) {
    // `inherit` keeps the parent's value: inherited text props already flow down
    if (val === 'inherit' || val === 'initial' || val === 'unset') continue
    switch (p) {
      // ---- text (inherited) ----
      case 'color':
        t.color = color(val)
        break
      case 'font-size': {
        const l = len(val)
        if (typeof l === 'number') t.fontSize = l
        break
      }
      case 'font-weight':
        te.weight = weightOf(val)
        break
      case 'font-family':
        te.family = familyOf(val)
        break
      case 'font-style':
        t.fontStyle = val === 'italic' ? 'italic' : 'normal'
        break
      case 'font': {
        const m = FONT_RE.exec(val.trim())
        if (m) {
          if (m[1]) t.fontStyle = m[1] === 'italic' ? 'italic' : 'normal'
          te.weight = m[2] ? weightOf(m[2]) : 400
          t.fontSize = parseFloat(m[3])
          if (m[4]) {
            if (m[5]) {
              delete te.lhMult
              t.lineHeight = parseFloat(m[4])
            } else {
              te.lhMult = parseFloat(m[4])
              delete t.lineHeight
            }
          } else {
            delete te.lhMult
            delete t.lineHeight
          }
          te.family = familyOf(m[6])
        } else if (val === 'inherit') {
          // keep inherited
        }
        break
      }
      case 'line-height': {
        if (val === 'normal') {
          delete te.lhMult
          delete t.lineHeight
        } else if (/px$/.test(val)) {
          delete te.lhMult
          t.lineHeight = parseFloat(val)
        } else {
          const n = num(val)
          if (n !== undefined) {
            te.lhMult = n
            delete t.lineHeight
          }
        }
        break
      }
      case 'letter-spacing': {
        if (val === 'normal') {
          delete te.lsEm
          t.letterSpacing = 0
        } else if (/em$/.test(val)) {
          te.lsEm = parseFloat(val)
          delete t.letterSpacing
        } else {
          const l = len(val)
          if (typeof l === 'number') {
            delete te.lsEm
            t.letterSpacing = l
          }
        }
        break
      }
      case 'text-align':
        t.textAlign = val === 'start' ? 'left' : val === 'end' ? 'right' : val
        break
      case 'text-transform':
        t.textTransform = val
        break
      case 'white-space':
        x.whiteSpace = val
        break
      case 'text-overflow':
        x.textOverflow = val
        break
      case 'font-variant-numeric':
      case 'font-feature-settings':
        if (/tabular-nums|tnum/.test(val)) t.fontVariant = ['tabular-nums']
        break
      case 'text-decoration':
      case 'text-decoration-line': {
        const parts = splitTop(val)
        for (const part of parts) {
          if (/^(underline|line-through|none)$/.test(part)) t.textDecorationLine = part
          else if (/^(solid|dotted|dashed|double)$/.test(part)) t.textDecorationStyle = part
          else t.textDecorationColor = color(part)
        }
        break
      }
      // ---- box ----
      case 'display':
        x.display = val
        break
      case 'position':
        v.position = val === 'fixed' || val === 'sticky' ? 'absolute' : val === 'absolute' ? 'absolute' : 'relative'
        break
      case 'top':
      case 'left':
      case 'right':
      case 'bottom':
        v[p] = len(val)
        break
      case 'inset': {
        const [a, b, c, d] = box4(splitTop(val).map((s) => len(s)))
        v.top = a
        v.right = b
        v.bottom = c
        v.left = d
        break
      }
      case 'z-index':
        v.zIndex = parseInt(val, 10)
        break
      case 'width':
      case 'height':
      case 'min-width':
      case 'min-height':
      case 'max-width':
      case 'max-height': {
        const key = p.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())
        const l = len(val)
        if (l !== undefined && !(val === 'auto' && p.startsWith('m'))) v[key] = l
        else if (val === 'auto') delete v[key]
        break
      }
      case 'aspect-ratio': {
        const m = /^([\d.]+)\s*\/\s*([\d.]+)$/.exec(val)
        v.aspectRatio = m ? parseFloat(m[1]) / parseFloat(m[2]) : num(val)
        break
      }
      case 'padding':
      case 'margin': {
        const [a, b, c, d] = box4(splitTop(val).map((s) => len(s)))
        const k = p === 'padding' ? 'padding' : 'margin'
        v[`${k}Top`] = a
        v[`${k}Right`] = b
        v[`${k}Bottom`] = c
        v[`${k}Left`] = d
        break
      }
      case 'padding-top':
      case 'padding-right':
      case 'padding-bottom':
      case 'padding-left':
      case 'margin-top':
      case 'margin-right':
      case 'margin-bottom':
      case 'margin-left': {
        const key = p.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())
        v[key] = len(val)
        break
      }
      case 'gap': {
        const parts = splitTop(val).map((s) => len(s))
        if (parts.length === 1) {
          v.gap = parts[0]
          x.rowGap = parts[0] as number
          x.colGap = parts[0] as number
        } else {
          v.rowGap = parts[0]
          v.columnGap = parts[1]
          x.rowGap = parts[0] as number
          x.colGap = parts[1] as number
        }
        break
      }
      case 'row-gap':
        v.rowGap = len(val)
        x.rowGap = len(val) as number
        break
      case 'column-gap':
        v.columnGap = len(val)
        x.colGap = len(val) as number
        break
      case 'flex':
        flexShort(v, val)
        break
      case 'flex-grow':
        v.flexGrow = num(val)
        break
      case 'flex-shrink':
        v.flexShrink = num(val)
        break
      case 'flex-basis':
        v.flexBasis = len(val) ?? 'auto'
        break
      case 'flex-direction':
        v.flexDirection = val
        break
      case 'flex-wrap':
        v.flexWrap = val
        break
      case 'align-items':
        v.alignItems = val === 'start' ? 'flex-start' : val === 'end' ? 'flex-end' : val
        break
      case 'align-self':
        v.alignSelf = val === 'start' ? 'flex-start' : val === 'end' ? 'flex-end' : val
        break
      case 'align-content':
        v.alignContent = val
        break
      case 'justify-content':
        v.justifyContent = val === 'start' ? 'flex-start' : val === 'end' ? 'flex-end' : val
        break
      case 'place-items':
        x.placeItems = val
        break
      case 'grid-template-columns':
        x.gridCols = gridCols(val)
        break
      case 'background':
      case 'background-color': {
        if (val === 'none' || val === 'transparent') v.backgroundColor = 'transparent'
        else if (!/url\(|gradient\(/.test(val)) v.backgroundColor = color(splitTop(val)[0])
        break
      }
      case 'border':
        setBorder(v, '', val)
        break
      case 'border-top':
        setBorder(v, 'Top', val)
        break
      case 'border-right':
        setBorder(v, 'Right', val)
        break
      case 'border-bottom':
        setBorder(v, 'Bottom', val)
        break
      case 'border-left':
        setBorder(v, 'Left', val)
        break
      case 'border-color':
        v.borderColor = color(val)
        break
      case 'border-top-color':
        v.borderTopColor = color(val)
        break
      case 'border-width': {
        const l = len(val)
        if (typeof l === 'number') v.borderWidth = l
        break
      }
      case 'border-style':
        v.borderStyle = val
        break
      case 'border-radius': {
        const vals = splitTop(val.split('/')[0]).map((s) => (s.endsWith('%') ? 9999 : len(s)))
        const [a, b, c, d] = box4(vals)
        v.borderTopLeftRadius = a
        v.borderTopRightRadius = b
        v.borderBottomRightRadius = c
        v.borderBottomLeftRadius = d
        break
      }
      case 'opacity':
        v.opacity = num(val)
        break
      case 'visibility':
        if (val === 'hidden') v.opacity = 0
        break
      case 'overflow':
        if (val === 'hidden') v.overflow = 'hidden'
        if (val === 'auto' || val === 'scroll') x.overflowY = val
        break
      case 'overflow-x':
        x.overflowX = val
        break
      case 'overflow-y':
        x.overflowY = val
        break
      case 'box-shadow':
        v.boxShadow = val === 'none' ? undefined : val
        break
      case 'filter':
        if (/drop-shadow/.test(val)) v.filter = val
        break
      case 'transform':
        v.transform = transform(val)
        break
      case 'pointer-events':
        if (val === 'none') x.pointerEvents = 'none'
        break
      case 'object-fit':
        x.objectFit = val
        break
      default:
        break
    }
  }
}

export function emptyResolved(): Resolved {
  return { v: {}, t: {}, te: {}, x: {} }
}

export function cloneResolved(r: Resolved): Resolved {
  return { v: { ...r.v }, t: { ...r.t }, te: { ...r.te }, x: { ...r.x } }
}

// Inline style string -> Resolved (cached).
export function inline(src: string | undefined): Resolved | undefined {
  if (!src) return undefined
  const hit = resCache.get(src)
  if (hit) return hit
  const r = emptyResolved()
  applyDecls(r, parseDecls(src))
  resCache.set(src, r)
  return r
}
