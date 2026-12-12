// Runtime for the compiled design: one component per HTML element kind.
// The compiler (scripts/compile-design.mjs) turns the Claude Design template
// into a tree of these components; styles come from the design's own
// stylesheet through sheet.ts, so the screens match the prototype.

import React, { Children, Fragment, createContext, isValidElement, useContext, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { Image, PanResponder, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions, type GestureResponderEvent, type GestureResponderHandlers, type PanResponderGestureState, type TextStyle, type ViewStyle } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import Svg, { Circle, Line, Path, Polygon, Polyline, Rect, SvgUri, SvgXml } from 'react-native-svg'

import { CURRENT_COLOR, applyDecls, cloneResolved, emptyResolved, inline, type Resolved } from './css'
import { ancestorKey, match, type Node } from './sheet'
import { ICONS } from '../generated/icons'
import { ASSETS } from '../generated/assets'
import { AnimView, animDesc } from './anim'
import { holdLive } from '../../live/hold'

// style records are built key by key from CSS, then handed to React Native
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Dict = Record<string, any>
type Handlers = Record<string, ((e?: unknown) => void) | undefined>

// ---------- contexts ----------

type TextCtxValue = { t: TextStyle & Dict; te: Resolved['te']; ws?: string; to?: string }
const ROOT_TEXT: TextCtxValue = { t: { color: '#F6F8F9', fontSize: 15 }, te: { weight: 400, lhMult: 1.4, family: 'sans' } }
const TextCtx = createContext<TextCtxValue>(ROOT_TEXT)

type AncValue = { nodes: Node[]; key: string }
const AncCtx = createContext<AncValue>({ nodes: [], key: '' })

type ParentValue = { dir: 'row' | 'column'; block: boolean }
const ParentCtx = createContext<ParentValue>({ dir: 'column', block: true })

type InTextValue = { weight: number; family: 'mono' | 'sans' } | null
const InTextCtx = createContext<InTextValue>(null)

// a draggable panel (sheet, Sigma panel) hands its gesture handlers to its handle and header
type DragValue = { zone: GestureResponderHandlers; header: GestureResponderHandlers; tap: { current?: () => void } }
const DragCtx = createContext<DragValue | null>(null)

// the Claude Design canvas width; narrower phones show the screen scaled down (Prototype.tsx), so a
// finger's screen distance is divided by the same factor
const DESIGN_W = 412
const scaleOf = (width: number) => (width > 0 && width < DESIGN_W ? width / DESIGN_W : 1)

// ---------- helpers ----------

const BLOCK_TAGS = new Set(['div', 'p', 'nav', 'section', 'header', 'footer', 'ul', 'li', 'form', 'label'])
const INLINE_BLOCK_TAGS = new Set(['button', 'input', 'img', 'svg', 'textarea', 'select'])
// the style keys an animated clickable gives to the Pressable that holds its content (the rest stays on the animated box)
const INNER_LAYOUT = new Set([
  'flexDirection', 'flexWrap', 'alignItems', 'justifyContent', 'alignContent', 'gap', 'rowGap', 'columnGap',
  'padding', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight', 'paddingHorizontal', 'paddingVertical', 'paddingStart', 'paddingEnd',
])

export function fontFamily(weight: number | undefined, family: 'mono' | 'sans' | undefined): string {
  if (family === 'mono') return 'monospace'
  const w = weight ?? 400
  if (w >= 600) return 'Inter_600SemiBold'
  if (w >= 500) return 'Inter_500Medium'
  return 'Inter_400Regular'
}

function finalText(ctx: TextCtxValue): { style: TextStyle; lines?: number; ellipsize?: 'tail' | 'clip' } {
  const t: Dict = { ...ctx.t }
  const size = (t.fontSize as number) ?? 15
  t.fontFamily = fontFamily(ctx.te.weight, ctx.te.family)
  delete t.fontWeight
  if (ctx.te.lhMult) t.lineHeight = Math.round(size * ctx.te.lhMult * 100) / 100
  if (ctx.te.lsEm !== undefined) t.letterSpacing = ctx.te.lsEm * size
  if (t.color === CURRENT_COLOR) t.color = '#F6F8F9'
  // lineHeight below font size clips glyphs on Android: let it breathe
  if (typeof t.lineHeight === 'number' && t.lineHeight < size * 1.15) t.lineHeight = Math.ceil(size * 1.2)
  const nowrap = ctx.ws === 'nowrap'
  return { style: t as TextStyle, lines: nowrap ? 1 : undefined, ellipsize: ctx.to === 'ellipsis' ? 'tail' : nowrap ? 'clip' : undefined }
}

function resolveColor(style: Dict, color: unknown) {
  for (const k of ['backgroundColor', 'borderColor', 'borderTopColor', 'borderBottomColor', 'borderLeftColor', 'borderRightColor']) {
    if (style[k] === CURRENT_COLOR) style[k] = color
  }
}

function classesOf(c: string | undefined): string[] {
  if (!c) return []
  return c.split(/\s+/).filter(Boolean)
}

type Computed = {
  r: Resolved
  after?: Resolved
  placeholderColor?: string
  active?: Resolved
  disabled?: Resolved
}

// The style of an element depends only on its tag, classes, inline style, index and ancestors, so it is
// computed once per combination (every screen refresh re-renders every element). Nothing mutates a
// Computed: callers copy what they change.
const computedCache = new Map<string, Computed>()

function compute(tag: string, classes: string[], s: string | undefined, index: number | undefined, anc: AncValue): Computed {
  const key = tag + '\u0001' + classes.join(' ') + '\u0001' + (s ?? '') + '\u0001' + (index ?? '') + '\u0001' + anc.key
  const hit = computedCache.get(key)
  if (hit) return hit
  // inline styles carry live numbers (bar widths, positions): keep the cache bounded
  if (computedCache.size > 20000) computedCache.clear()
  const out = computeUncached(tag, classes, s, index, anc)
  computedCache.set(key, out)
  return out
}

function computeUncached(tag: string, classes: string[], s: string | undefined, index: number | undefined, anc: AncValue): Computed {
  const m = match({ tag, classes }, index, anc.nodes, anc.key)
  const r = cloneResolved(m.base)
  const il = inline(s)
  if (il) {
    Object.assign(r.v, il.v)
    Object.assign(r.t, il.t)
    Object.assign(r.te, il.te)
    Object.assign(r.x, il.x)
  }
  if (m.important.length) applyDecls(r, m.important)
  let active: Resolved | undefined
  if (m.active) {
    active = emptyResolved()
    applyDecls(active, m.active)
  }
  let disabled: Resolved | undefined
  if (m.disabled) {
    disabled = emptyResolved()
    applyDecls(disabled, m.disabled)
  }
  return { r, after: m.after, placeholderColor: m.placeholder?.t.color as string | undefined, active, disabled }
}

function flatten(children: ReactNode): ReactNode[] {
  const out: ReactNode[] = []
  Children.toArray(children).forEach((ch) => {
    if (isValidElement(ch) && ch.type === Fragment) out.push(...flatten((ch.props as { children?: ReactNode }).children))
    else out.push(ch)
  })
  return out
}

function childIsAbsolute(ch: ReactNode, anc: AncValue): boolean {
  if (!isValidElement(ch)) return false
  const p = ch.props as { t?: string; c?: string; s?: string }
  if (!p.t) return false
  const cp = compute(p.t, classesOf(p.c), p.s, undefined, anc)
  return cp.r.v.position === 'absolute'
}

// ---------- the element ----------

type EProps = {
  t: string
  c?: string
  s?: string
  i?: number
  on?: Handlers
  a?: Dict
  children?: ReactNode
  gs?: ViewStyle
}

// Text does not follow the phone's font size setting (allowFontScaling false): the design is laid out
// in fixed pixels, and at a 1.3 system font scale (the operator's S24 Ultra) labels broke across lines.
export function E({ t: tag, c, s, i: index, on, a, children, gs }: EProps) {
  const anc = useContext(AncCtx)
  const textCtx = useContext(TextCtx)
  const parent = useContext(ParentCtx)
  const drag = useContext(DragCtx)
  const [pressed, setPressed] = useState(false)
  const classes = useMemo(() => classesOf(c), [c])
  const cp = compute(tag, classes, s, index, anc)
  const { r } = cp
  const disabled = !!a?.disabled && a.disabled !== 'false'
  if (r.x.display === 'none') return null

  // text inheritance
  const ownText = Object.keys(r.t).length || Object.keys(r.te).length || r.x.whiteSpace || r.x.textOverflow
  const tctx: TextCtxValue = ownText
    ? { t: { ...textCtx.t, ...r.t }, te: { ...textCtx.te, ...r.te }, ws: r.x.whiteSpace ?? textCtx.ws, to: r.x.textOverflow ?? textCtx.to }
    : textCtx
  if (tag === 'font' && a?.color) tctx.t = { ...tctx.t, color: a.color as string }
  const color = (tctx.t.color as string) ?? '#F6F8F9'

  // display
  const disp = r.x.display ?? (BLOCK_TAGS.has(tag) ? 'block' : INLINE_BLOCK_TAGS.has(tag) ? 'inline-block' : 'inline')
  const isFlex = disp === 'flex' || disp === 'inline-flex'
  const isGrid = disp === 'grid' || disp === 'inline-grid'
  const inlineLevel = disp.startsWith('inline')

  const v: Dict = { ...r.v }
  resolveColor(v, color)
  if (isFlex) v.flexDirection = (r.v.flexDirection as ViewStyle['flexDirection']) ?? 'row'
  else v.flexDirection = 'column'
  if (tag === 'button' && !isFlex && !isGrid) v.justifyContent = v.justifyContent ?? 'center'
  // flex item defaults that differ between CSS and Yoga
  if (parent.dir === 'row' && v.flexShrink === undefined) v.flexShrink = 1
  if (parent.block && inlineLevel && v.alignSelf === undefined && v.width === undefined && v.position !== 'absolute') {
    const ta = textCtx.t.textAlign
    v.alignSelf = ta === 'center' ? 'center' : ta === 'right' ? 'flex-end' : 'flex-start'
  }
  if (gs === FILL) {
    if (v.height === undefined && v.position !== 'absolute') v.flexGrow = 1
  } else if (gs) Object.assign(v, gs)
  const pressedStyle = pressed && cp.active ? cp.active.v : undefined
  const disabledStyle = disabled && cp.disabled ? cp.disabled.v : undefined

  const node: Node = { tag, classes }
  const nextAnc: AncValue = { nodes: [...anc.nodes, node], key: anc.key + ancestorKey([node]) }
  const dir: 'row' | 'column' = isFlex ? ((v.flexDirection as string)?.startsWith('row') ? 'row' : 'column') : 'column'

  // overlay for ::after (the covered page dim)
  const overlay = cp.after && cp.after.v.opacity ? (
    <View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }, cp.after.v as ViewStyle]} />
  ) : null

  // children: grid emulation or pass through
  let kids: ReactNode = children
  // a grid sized by its content (not stretched by its parent) sizes fr columns by content
  const shrinkWrap = v.width === undefined && ((parent.dir === 'row' && !((v.flexGrow as number) > 0)) || (parent.block && inlineLevel))
  if (isGrid) kids = renderGrid(children, r, nextAnc, shrinkWrap)

  const wrap = (el: ReactNode) => (
    <AncCtx.Provider value={nextAnc}>
      <TextCtx.Provider value={tctx}>
        <ParentCtx.Provider value={{ dir: isGrid ? 'column' : dir, block: !isFlex && !isGrid }}>{el}</ParentCtx.Provider>
      </TextCtx.Provider>
    </AncCtx.Provider>
  )

  const pe = r.x.pointerEvents
  const label = typeof a?.['aria-label'] === 'string' ? (a['aria-label'] as string) : undefined
  const desc = animDesc(classes)
  const blinkIdx = tag === 'i' && anc.nodes[anc.nodes.length - 1]?.classes.includes('dots') ? (index ?? 0) : -1

  // the drag handles of a sheet (.grab, a 4 px bar) and of the Sigma panel (.grabbtn): a tap does what
  // the handle did, a swipe moves the panel
  const parentNode = anc.nodes[anc.nodes.length - 1]
  if (drag && (classes.includes('grabbtn') || (classes.includes('grab') && !parentNode?.classes.includes('grabbtn')))) {
    drag.tap.current = on?.click ? () => on.click?.() : undefined
    if (classes.includes('grabbtn'))
      return wrap(
        <View accessibilityRole="button" accessibilityLabel={label} {...drag.zone} style={[v, { alignItems: 'center', justifyContent: 'center' }]}>
          {kids}
        </View>,
      )
    return (
      <View {...drag.zone} style={{ alignSelf: 'stretch', height: 24, marginTop: -8, marginBottom: -10, marginHorizontal: -16, alignItems: 'center', justifyContent: 'center' }}>
        <View style={v} />
      </View>
    )
  }

  // inputs
  if (tag === 'input') {
    if (a?.type === 'range') return <Range style={v} a={a} on={on} />
    const ft = finalText(tctx)
    const ts = { ...ft.style, ...(r.v as Dict) } as Dict
    resolveColor(ts, color)
    delete ts.width
    const inRow = parent.dir === 'row'
    return (
      <TextInput
        allowFontScaling={false}
        accessibilityLabel={label}
        value={a?.value === undefined || a?.value === null ? '' : String(a.value)}
        placeholder={a?.placeholder as string | undefined}
        placeholderTextColor={cp.placeholderColor ?? '#6F7A84'}
        keyboardType={a?.inputmode === 'decimal' ? 'decimal-pad' : a?.inputmode === 'numeric' ? 'number-pad' : 'default'}
        onChangeText={(text) => on?.change?.({ target: { value: text }, currentTarget: { value: text } })}
        onSubmitEditing={(e) => on?.keydown?.({ key: 'Enter', preventDefault() {}, target: { value: e.nativeEvent.text } })}
        returnKeyType={on?.keydown ? 'send' : 'done'}
        style={[ts, { padding: 0, margin: 0, includeFontPadding: false }, inRow ? { flex: 1, minWidth: 0 } : { alignSelf: 'stretch' }]}
      />
    )
  }

  if (tag === 'button' || on?.click) {
    // An animated clickable (a "rise" row, a Running card, a scrim) holds its content inside its Pressable, as a plain
    // one does: with the Pressable beside the content, a tap on the content reached either only the content (My agents
    // rows did not open) or only the Pressable (a Running card's Copy button was covered). React Native gives a touch to
    // the view under the finger and its ancestors, never to a sibling (Fable audit and re-audit 2026-12-11). The animated
    // box keeps the size, place, look and motion; the Pressable takes the content layout and the padding.
    if (desc) {
      const outer: Dict = {}
      const inner: Dict = { flexGrow: 1 }
      for (const st of [v, pressedStyle, disabledStyle]) {
        if (!st) continue
        for (const [k, val] of Object.entries(st as Dict)) (INNER_LAYOUT.has(k) ? inner : outer)[k] = val
      }
      return wrap(
        <AnimView desc={desc} style={outer} pointerEvents={pe}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            disabled={disabled}
            onPress={on?.click ? () => on.click?.() : undefined}
            onPressIn={() => setPressed(true)}
            onPressOut={() => setPressed(false)}
            style={inner as ViewStyle}
          >
            {kids}
            {overlay}
          </Pressable>
        </AnimView>,
      )
    }
    return wrap(
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={disabled}
        onPress={on?.click ? () => on.click?.() : undefined}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        pointerEvents={pe}
        style={[v, pressedStyle, disabledStyle]}
      >
        {kids}
        {overlay}
      </Pressable>,
    )
  }

  // a sheet is also a scroll box (max-height 92 %): the panel slides and follows a swipe, its content
  // scrolls inside it
  if (desc && (on?.swipedown || on?.swipeup) && (r.x.overflowY === 'auto' || r.x.overflowY === 'scroll')) {
    const { outer, content } = splitScroll(v)
    return wrap(
      <DragPanel desc={desc} style={[outer, disabledStyle]} pe={pe} label={label} on={on} isMax={classes.includes('max')}>
        <ScrollView
          style={{ flexGrow: 0, flexShrink: 1 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={100}
          onScroll={onScrollHold}
          onScrollBeginDrag={onScrollHold}
          onMomentumScrollBegin={onMomentumHold}
          contentContainerStyle={content}
        >
          {kids}
        </ScrollView>
        {overlay}
      </DragPanel>,
    )
  }

  if (r.x.overflowY === 'auto' || r.x.overflowY === 'scroll' || r.x.overflowX === 'auto' || r.x.overflowX === 'scroll') {
    const horizontal = r.x.overflowX === 'auto' || r.x.overflowX === 'scroll'
    const { outer, content } = splitScroll(v)
    // a column-reverse scroll box (the Sigma threads) starts at its end on the web; keep it there as it grows
    if (!horizontal && content.flexDirection === 'column-reverse') {
      return wrap(
        <EndScroll style={outer} content={content}>
          {kids}
        </EndScroll>,
      )
    }
    return wrap(
      <ScrollView
        horizontal={horizontal}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        // new market data waits while the list moves (src/live/hold.ts)
        scrollEventThrottle={100}
        onScroll={onScrollHold}
        onScrollBeginDrag={onScrollHold}
        onMomentumScrollBegin={onMomentumHold}
        style={outer}
        contentContainerStyle={[content, horizontal ? { flexDirection: 'row' } : null]}
      >
        {kids}
      </ScrollView>,
    )
  }

  if (blinkIdx >= 0) return <AnimView desc={{ kind: 'blink', out: false, delay: blinkIdx * 150 }} style={v} />
  // a sheet or the Sigma panel follows a swipe on its handle or header (operator request 2026-12-10)
  if (desc && (on?.swipedown || on?.swipeup))
    return wrap(
      <DragPanel desc={desc} style={[v, disabledStyle]} pe={pe} label={label} on={on} isMax={classes.includes('max')}>
        {kids}
        {overlay}
      </DragPanel>,
    )
  if (drag && classes.includes('hdr') && parentNode?.classes.includes('sgp'))
    return wrap(
      <View {...drag.header} accessibilityLabel={label} pointerEvents={pe} style={[v, disabledStyle]}>
        {kids}
        {overlay}
      </View>,
    )
  if (desc)
    return wrap(
      <AnimView desc={desc} style={[v, disabledStyle]} pointerEvents={pe} accessibilityLabel={label}>
        {kids}
        {overlay}
      </AnimView>,
    )
  return wrap(
    <View accessibilityLabel={label} pointerEvents={pe} style={[v, disabledStyle]}>
      {kids}
      {overlay}
    </View>,
  )
}

const CONTENT_KEYS = new Set([
  'padding', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'paddingHorizontal', 'paddingVertical',
  'gap', 'rowGap', 'columnGap', 'flexDirection', 'alignItems', 'justifyContent', 'flexWrap',
])

function splitScroll(v: Dict) {
  const outer: Dict = {}
  const content: Dict = {}
  for (const [k, val] of Object.entries(v)) (CONTENT_KEYS.has(k) ? content : outer)[k] = val
  if (outer.flexDirection) delete outer.flexDirection
  return { outer: outer as ViewStyle, content: content as ViewStyle }
}

// A scroll box that behaves like the web's flex-direction:column-reverse one: it opens at its end and
// follows the end when its content grows (a new message, a streamed reply) or its frame shrinks (the
// keyboard). Fable re-audit 2026-12-12: the Sigma thread stayed put and new messages fell below the fold.
function EndScroll({ style, content, children }: { style: ViewStyle; content: ViewStyle; children?: ReactNode }) {
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null)
  const shown = useRef(false)
  const toEnd = () => {
    ref.current?.scrollToEnd({ animated: shown.current })
    shown.current = true
  }
  return (
    <ScrollView
      ref={ref}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      scrollEventThrottle={100}
      onScroll={onScrollHold}
      onScrollBeginDrag={onScrollHold}
      onMomentumScrollBegin={onMomentumHold}
      onContentSizeChange={toEnd}
      onLayout={toEnd}
      style={style}
      contentContainerStyle={content}
    >
      {children}
    </ScrollView>
  )
}

// marker style: "fill the grid cell vertically if no height of your own"
const FILL: ViewStyle = { flexGrow: 1 }

const onScrollHold = () => holdLive(350)
const onMomentumHold = () => holdLive(900)

function renderGrid(children: ReactNode, r: Resolved, anc: AncValue, shrinkWrap = false): ReactNode {
  const cols = r.x.gridCols ?? ['1fr']
  const colGap = r.x.colGap ?? 0
  const rowGap = r.x.rowGap ?? 0
  const center = r.x.placeItems === 'center'
  const items = flatten(children)
  const abs: ReactNode[] = []
  const flow: ReactNode[] = []
  for (const ch of items) (childIsAbsolute(ch, anc) ? abs : flow).push(ch)
  const cellStyle = (tok: string): ViewStyle => {
    const fr = /^([\d.]+)fr$/.exec(tok)
    if (fr) return shrinkWrap ? { flexGrow: parseFloat(fr[1]), flexShrink: 0, flexBasis: 'auto' } : { flexGrow: parseFloat(fr[1]), flexShrink: 1, flexBasis: 0, minWidth: 0 }
    const px = /^([\d.]+)px$/.exec(tok)
    if (px) return { width: parseFloat(px[1]), flexGrow: 0, flexShrink: 0 }
    return { flexGrow: 0, flexShrink: 0 }
  }
  const rows: ReactNode[] = []
  for (let k = 0; k < flow.length; k += cols.length) {
    // each cell is a box of the column's width; its item keeps its own size
    // (centered with place-items:center) or fills the cell when it has none
    const cells = flow.slice(k, k + cols.length).map((ch, j) => {
      const cell: ViewStyle = { ...cellStyle(cols[j]), ...(center ? { alignItems: 'center', justifyContent: 'center' } : {}) }
      const item = isValidElement(ch) && !center ? React.cloneElement(ch as ReactElement<{ gs?: ViewStyle }>, { gs: FILL }) : ch
      return (
        <View key={j} style={cell}>
          {item as ReactNode}
        </View>
      )
    })
    rows.push(
      <View key={k} style={{ flexDirection: 'row', columnGap: colGap, alignItems: center ? 'center' : 'stretch', justifyContent: center ? 'center' : undefined }}>
        {cells}
      </View>,
    )
  }
  return (
    <>
      <View style={{ rowGap, flexGrow: 1, justifyContent: center ? 'center' : undefined }}>{rows}</View>
      {abs}
    </>
  )
}

// ---------- text ----------

type XProps = { t?: string; c?: string; s?: string; a?: Dict; children?: ReactNode }

function isOneWord(children: ReactNode): boolean {
  const parts = Array.isArray(children) ? children : [children]
  if (!parts.every((p) => typeof p === 'string' || typeof p === 'number')) return false
  const text = parts.join('')
  return text.length > 0 && !/\s/.test(text)
}

export function X({ t: tag = '#text', c, s, a, children }: XProps) {
  const anc = useContext(AncCtx)
  const textCtx = useContext(TextCtx)
  const parent = useContext(ParentCtx)
  const inText = useContext(InTextCtx)
  const classes = useMemo(() => classesOf(c), [c])
  let own: Resolved | undefined
  if (tag !== '#text' || c || s) {
    own = compute(tag === '#text' ? 'span' : tag, classes, s, undefined, anc).r
    if (tag === 'b' || tag === 'strong') own.te.weight = own.te.weight ?? 700
    if (tag === 'u') (own.t as Dict).textDecorationLine = 'underline'
    if (tag === 'font' && a?.color) (own.t as Dict).color = a.color as string
  }
  if (inText) {
    // nested run: only what this span sets, on top of the parent Text
    if (!own) return <>{children}</>
    const st = { ...own.t } as Dict
    const weight = own.te.weight ?? inText.weight
    const family = own.te.family ?? inText.family
    if (own.te.weight !== undefined || own.te.family !== undefined) st.fontFamily = fontFamily(weight, family)
    if (own.te.lsEm !== undefined) st.letterSpacing = own.te.lsEm * ((st.fontSize as number) ?? (textCtx.t.fontSize as number) ?? 15)
    return (
      <InTextCtx.Provider value={{ weight, family }}>
        <Text allowFontScaling={false} style={st}>
          {children}
        </Text>
      </InTextCtx.Provider>
    )
  }
  const merged: TextCtxValue = own
    ? { t: { ...textCtx.t, ...own.t }, te: { ...textCtx.te, ...own.te }, ws: own.x.whiteSpace ?? textCtx.ws, to: own.x.textOverflow ?? textCtx.to }
    : textCtx
  const ft = finalText(merged)
  const box = own ? ({ ...own.v } as Dict) : {}
  // A single word (SOL, -PERP, 25x) never shrinks: at a fractional density (2.8125 on the S24 Ultra)
  // pixel rounding left such words one pixel short and Android broke them mid-word.
  if (parent.dir === 'row' && box.flexShrink === undefined) box.flexShrink = isOneWord(children) ? 0 : 1
  return (
    <InTextCtx.Provider value={{ weight: merged.te.weight ?? 400, family: merged.te.family ?? 'sans' }}>
      <Text allowFontScaling={false} textBreakStrategy="simple" numberOfLines={ft.lines} ellipsizeMode={ft.ellipsize} style={[ft.style, box as TextStyle]}>
        {children}
      </Text>
    </InTextCtx.Provider>
  )
}

// A run of inline boxes and text inside a block: lay it out on one wrapping line.
export function R({ children }: { children?: ReactNode }) {
  const textCtx = useContext(TextCtx)
  const ta = textCtx.t.textAlign
  return (
    <ParentCtx.Provider value={{ dir: 'row', block: false }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: ta === 'center' ? 'center' : ta === 'right' ? 'flex-end' : 'flex-start' }}>
        {children}
      </View>
    </ParentCtx.Provider>
  )
}

// ---------- icons, images, svg ----------

export function Ic({ c, s, a, gs }: { t?: string; c?: string; s?: string; a?: Dict; gs?: ViewStyle }) {
  const anc = useContext(AncCtx)
  const textCtx = useContext(TextCtx)
  const parent = useContext(ParentCtx)
  const classes = classesOf(c)
  const { r } = compute('i', classes, s, undefined, anc)
  const name = classes.find((k) => k.startsWith('i-'))
  const color = ((r.t.color as string) ?? (textCtx.t.color as string) ?? '#F6F8F9').replace(CURRENT_COLOR, '#F6F8F9')
  const w = (r.v.width as number) ?? 20
  const h = (r.v.height as number) ?? 20
  const box: Dict = { ...(r.v as Dict), width: w, height: h, flexShrink: 0 }
  delete box.backgroundColor
  if (parent.dir === 'row') box.flexShrink = 0
  if (gs && gs !== FILL) Object.assign(box, gs)
  const icon = name ? ICONS[name] : undefined
  if (!icon) return <View style={box} />
  if (icon.png) return <Image source={icon.png} style={[box, { tintColor: color }]} resizeMode="contain" />
  return (
    <View style={box} pointerEvents="none">
      <Svg width={w} height={h} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={icon.sw ?? 1.75} strokeLinecap="round" strokeLinejoin="round">
        {icon.els.map((el, k) => {
          if (el[0] === 'path') return <Path key={k} d={el[1]} />
          if (el[0] === 'circle') return <Circle key={k} cx={el[1]} cy={el[2]} r={el[3]} />
          if (el[0] === 'rect') return <Rect key={k} x={el[1]} y={el[2]} width={el[3]} height={el[4]} rx={el[5]} />
          if (el[0] === 'line') return <Line key={k} x1={el[1]} y1={el[2]} x2={el[3]} y2={el[4]} />
          if (el[0] === 'polyline') return <Polyline key={k} points={el[1]} />
          if (el[0] === 'polygon') return <Polygon key={k} points={el[1]} />
          return null
        })}
      </Svg>
    </View>
  )
}

export function Img({ c, s, a, gs }: { t?: string; c?: string; s?: string; a?: Dict; gs?: ViewStyle }) {
  const anc = useContext(AncCtx)
  const { r } = compute('img', classesOf(c), s, undefined, anc)
  const src = String(a?.src ?? '')
  const id = /([0-9a-f]{32})/.exec(src)?.[1] ?? src
  const asset = ASSETS[id]
  const w = (r.v.width as number) ?? (a?.width ? Number(a.width) : 24)
  const h = (r.v.height as number) ?? (a?.height ? Number(a.height) : w)
  const box: Dict = { ...(r.v as Dict), width: w, height: h, flexShrink: 0 }
  if (gs && gs !== FILL) Object.assign(box, gs)
  // a Trade market beyond the design's four: its logo from Phoenix's CDN (from the markets route)
  if (!asset && /^https:\/\/phoenixcdn\.trade\//.test(src)) return <RemoteLogo src={src} box={box} badge={!anc.nodes.some((n) => n.classes.includes('coinmk'))} />
  if (!asset) return <View style={box} />
  // operator request 2026-12-09: every market coin carries the Phoenix mark, as on the web
  // app; the design's .coinmk markers already draw one, so skip those
  const badge = COIN_IDS.has(id) && !anc.nodes.some((n) => n.classes.includes('coinmk')) ? <PhoenixBadge size={w} /> : null
  if (asset.svg) {
    const radius = (box.borderTopLeftRadius as number) ?? 0
    return (
      <View style={box}>
        <View style={{ width: '100%', height: '100%', overflow: radius ? 'hidden' : undefined, borderRadius: radius }}>
          <SvgXml xml={asset.svg} width="100%" height="100%" />
        </View>
        {badge}
      </View>
    )
  }
  const label = typeof a?.alt === 'string' && a.alt ? a.alt : undefined
  if (badge)
    return (
      <View style={box}>
        <Image source={asset.png} style={{ width: '100%', height: '100%' }} resizeMode="contain" accessibilityLabel={label} />
        {badge}
      </View>
    )
  return <Image source={asset.png} style={box as never} resizeMode="contain" accessibilityLabel={label} />
}

function RemoteLogo({ src, box, badge }: { src: string; box: Dict; badge: boolean }) {
  const [failed, setFailed] = useState(false)
  const w = box.width as number
  const radius = (box.borderTopLeftRadius as number) ?? 0
  const inner = failed ? null : /\.svg(\?|$)/i.test(src) ? (
    <SvgUri uri={src} width="100%" height="100%" onError={() => setFailed(true)} />
  ) : (
    <Image source={{ uri: src }} style={{ width: '100%', height: '100%' }} resizeMode="contain" onError={() => setFailed(true)} />
  )
  return (
    <View style={box}>
      <View style={{ width: '100%', height: '100%', overflow: radius ? 'hidden' : undefined, borderRadius: radius }}>{inner}</View>
      {badge ? <PhoenixBadge size={w} /> : null}
    </View>
  )
}

// SOL, BTC, ETH, HYPE icon uploads in the design
const COIN_IDS = new Set(['fa22fd138e490d2489abdd3d230a9b31', 'a25cb771faef970551e1b773bbd4fb7e', '3143f815a76bbff13ced9c228456da7d', 'f07c6816249dfa68440f8eb62d523093'])

// same proportions as the design's .coinmk img.b (16 px mark on a 34 px coin)
function PhoenixBadge({ size }: { size: number }) {
  const s = Math.max(7, Math.round((size * 16) / 34))
  const off = -Math.round((size * 3) / 34)
  const border = size >= 24 ? 2 : 1
  return (
    <Image
      source={ASSETS['7223cdbd3f3c79c9b52253c054578040']?.png}
      resizeMode="contain"
      style={{ position: 'absolute', right: off, bottom: off, width: s, height: s, borderRadius: Math.max(2, Math.round((s * 4) / 16)), borderWidth: border, borderColor: '#1F252B', backgroundColor: '#1F252B' }}
    />
  )
}

export function SvgE({ c, s, a, children, gs }: { t?: string; c?: string; s?: string; a?: Dict; children?: ReactNode; gs?: ViewStyle }) {
  const anc = useContext(AncCtx)
  const textCtx = useContext(TextCtx)
  const { r } = compute('svg', classesOf(c), s, undefined, anc)
  const color = ((r.t.color as string) ?? (textCtx.t.color as string) ?? '#F6F8F9')
  // react-native-svg takes numbers or percentages only: resolve `auto` from the viewBox ratio
  const vb = String(a?.viewBox ?? '').split(/[\s,]+/).map(Number)
  const ratio = vb.length === 4 && vb[2] > 0 ? vb[3] / vb[2] : undefined
  const pick = (attr: unknown, css: unknown) => {
    const x = attr ?? css
    return x === undefined || x === 'auto' || x === '' ? undefined : (x as string | number)
  }
  let w = pick(a?.width, r.v.width)
  let h = pick(a?.height, r.v.height)
  if (h === undefined && typeof w === 'number' && ratio) h = w * ratio
  if (w === undefined && typeof h === 'number' && ratio) w = h / ratio
  w = w ?? '100%'
  h = h ?? (ratio ? undefined : '100%')
  const aspect = h === undefined && ratio ? { aspectRatio: 1 / ratio } : null
  const box = { ...(r.v as Dict) } as Dict
  delete box.width
  delete box.height
  if (gs && gs !== FILL) Object.assign(box, gs)
  return (
    <Svg
      width={w}
      height={h}
      viewBox={a?.viewBox as string | undefined}
      fill={a?.fill as string | undefined}
      stroke={a?.stroke as string | undefined}
      strokeWidth={a?.['stroke-width'] as string | undefined}
      strokeLinecap={a?.['stroke-linecap'] as never}
      strokeLinejoin={a?.['stroke-linejoin'] as never}
      color={color}
      style={[box, aspect, { overflow: 'visible' }]}
    >
      {children}
    </Svg>
  )
}

// ---------- the pet sprite and its draggable launcher ----------

const PET_SIZES: Record<string, [number, number]> = { pet28: [26, 28], pet40: [37, 40], pet72: [66, 72] }

export function Pet({ c, gs }: { t?: string; c?: string; s?: string; gs?: ViewStyle }) {
  const classes = classesOf(c)
  const size = classes.map((k) => PET_SIZES[k]).find(Boolean) ?? [26, 28]
  const sheet = classes.includes('pet-wait') ? ASSETS.petWait : ASSETS.petIdle
  const [frame, setFrame] = useState(0)
  const period = classes.includes('pet-wait') ? 1000 : 1200
  React.useEffect(() => {
    const id = setInterval(() => setFrame((f) => (f + 1) % 6), period / 6)
    return () => clearInterval(id)
  }, [period])
  return (
    <View style={[{ width: size[0], height: size[1], overflow: 'hidden', flexShrink: 0 }, gs === FILL ? null : gs]} pointerEvents="none">
      <Image source={sheet?.png} style={{ width: size[0] * 6, height: size[1], transform: [{ translateX: -size[0] * frame }] }} />
    </View>
  )
}

// The launcher keeps its spot across tab switches (it remounts with its tab).
let petPos: { left: number; top: number } | null = null

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x))

// The Sigma launcher: tap opens Sigma, drag moves it and it settles on the nearest side.
// The position lives in shared values, so a drag does not re-render the app.
export function Launch({ c, s, on, a, children }: EProps) {
  const anc = useContext(AncCtx)
  const { r } = compute('button', classesOf(c), s, undefined, anc)
  const win = useWindowDimensions()
  const k = scaleOf(win.width)
  const env = useRef({ k, W: win.width / k, H: win.height / k - 120, on })
  env.current = { k, W: win.width / k, H: win.height / k - 120, on }
  const box = useRef({ x: 0, y: 0, w: 48, h: 48 })
  const [placed, setPlaced] = useState(petPos !== null)
  const placedRef = useRef(placed)
  placedRef.current = placed
  const left = useSharedValue(petPos?.left ?? 0)
  const top = useSharedValue(petPos?.top ?? 0)
  const start = useRef<{ left: number; top: number; moved: boolean } | null>(null)
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          start.current = placedRef.current
            ? { left: left.value, top: top.value, moved: false }
            : { left: box.current.x, top: box.current.y, moved: false }
        },
        onPanResponderMove: (_e, g) => {
          const st = start.current
          if (!st) return
          const { k: kk, W, H } = env.current
          const dx = g.dx / kk
          const dy = g.dy / kk
          if (!st.moved && Math.abs(dx) + Math.abs(dy) < 6) return
          if (!st.moved) {
            st.moved = true
            left.value = st.left
            top.value = st.top
            if (!placedRef.current) {
              placedRef.current = true
              setPlaced(true)
            }
          }
          holdLive(300)
          left.value = clamp(st.left + dx, 4, W - box.current.w - 4)
          top.value = clamp(st.top + dy, 60, H - box.current.h - 4)
        },
        onPanResponderRelease: () => {
          const st = start.current
          start.current = null
          if (!st) return
          if (!st.moved) {
            env.current.on?.click?.()
            return
          }
          const { W } = env.current
          const x = left.value + box.current.w / 2 < W / 2 ? 6 : W - box.current.w - 6
          left.value = withTiming(x, { duration: 220, easing: Easing.out(Easing.cubic) })
          petPos = { left: x, top: top.value }
        },
        onPanResponderTerminate: () => {
          start.current = null
        },
      }),
    // the handlers read everything that changes through refs and shared values
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const moved = useAnimatedStyle(() => ({ left: left.value, top: top.value }))
  const v = { ...(r.v as Dict) } as Dict
  if (placed) {
    delete v.right
    delete v.bottom
  }
  return (
    <Animated.View
      accessibilityRole="button"
      accessibilityLabel={a?.['aria-label'] as string | undefined}
      {...responder.panHandlers}
      onLayout={(e) => {
        const l = e.nativeEvent.layout
        box.current = { x: l.x, y: l.y, w: l.width, h: l.height }
      }}
      style={[v as ViewStyle, { flexDirection: 'row' }, placed ? moved : null]}
    >
      {children}
    </Animated.View>
  )
}

// ---------- draggable panels (sheets, the Sigma panel) ----------

type PanelHandlers = Handlers

function DragPanel({
  desc,
  style,
  pe,
  label,
  on,
  isMax,
  children,
}: {
  desc: NonNullable<ReturnType<typeof animDesc>>
  style: unknown
  pe?: 'none'
  label?: string
  on: PanelHandlers
  isMax: boolean
  children?: ReactNode
}) {
  const dy = useSharedValue(0)
  const size = useRef(400)
  const onRef = useRef(on)
  onRef.current = on
  const maxRef = useRef(isMax)
  maxRef.current = isMax
  const win = useWindowDimensions()
  const kRef = useRef(1)
  kRef.current = scaleOf(win.width)
  const value = useMemo<DragValue>(() => {
    const tap: { current?: () => void } = {}
    let moved = false
    const move = (_e: GestureResponderEvent, g: PanResponderGestureState) => {
      const d = g.dy / kRef.current
      if (!moved && Math.abs(d) < 6) return
      moved = true
      holdLive(300)
      // down follows the finger; up only stretches a little (it maximizes Sigma on release)
      dy.value = d >= 0 ? d : onRef.current.swipeup && !maxRef.current ? d * 0.35 : d * 0.12
    }
    const settle = (g: PanResponderGestureState) => {
      const d = g.dy / kRef.current
      const h = size.current
      const o = onRef.current
      if (o.swipedown && (d > Math.min(140, h * 0.25) || (g.vy > 0.9 && d > 20))) {
        // a maximized Sigma panel only gets smaller; anything else slides out and the logic removes it
        const closes = !maxRef.current
        dy.value = closes ? withTiming(h, { duration: 200, easing: Easing.in(Easing.quad) }) : withTiming(0, { duration: 200 })
        const ok = (o.swipedown as () => unknown)()
        if (ok === false) dy.value = withTiming(0, { duration: 180 })
      } else if (o.swipeup && !maxRef.current && (d < -50 || (g.vy < -0.9 && d < -20))) {
        dy.value = withTiming(0, { duration: 200 })
        o.swipeup()
      } else dy.value = withTiming(0, { duration: 180 })
    }
    const common = {
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: move,
      onPanResponderRelease: (_e: GestureResponderEvent, g: PanResponderGestureState) => {
        if (!moved) {
          dy.value = 0
          tap.current?.()
          return
        }
        settle(g)
      },
      onPanResponderTerminate: () => {
        dy.value = withTiming(0, { duration: 180 })
      },
    }
    const vertical = (_e: GestureResponderEvent, g: PanResponderGestureState) => Math.abs(g.dy) > 8 && Math.abs(g.dy) > Math.abs(g.dx) * 1.2
    return {
      // the handle: a tap or a drag
      zone: PanResponder.create({ ...common, onStartShouldSetPanResponder: () => true, onPanResponderGrant: () => { moved = false } }).panHandlers,
      // the header: only a vertical drag, taken from the buttons inside it once the finger moves
      header: PanResponder.create({ ...common, onMoveShouldSetPanResponderCapture: vertical, onPanResponderGrant: () => { moved = true } }).panHandlers,
      tap,
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <DragCtx.Provider value={value}>
      <AnimView desc={desc} style={style} pointerEvents={pe} accessibilityLabel={label} extraY={dy} onSize={(_w, h) => (size.current = h)}>
        {children}
      </AnimView>
    </DragCtx.Provider>
  )
}

// ---------- range input (invisible overlay over a drawn track) ----------

function Range({ style, a, on }: { style: Dict; a: Dict; on?: Handlers }) {
  const [w, setW] = useState(1)
  const last = useRef<number | null>(null)
  const min = Number(a.min ?? 0)
  const max = Number(a.max ?? 100)
  const step = Number(a.step ?? 1)
  // The overlay reaches 8 px past each end of the track (left:-8px, width calc(100% + 16px) in the design).
  // A value goes to the logic only when it changes: each one re-renders the app.
  const emit = (x: number) => {
    holdLive(300)
    const frac = Math.max(0, Math.min(1, (x - 8) / Math.max(1, w - 16)))
    const raw = min + frac * (max - min)
    const val = Math.round(raw / step) * step
    if (val === last.current) return
    last.current = val
    on?.change?.({ target: { value: String(val) }, currentTarget: { value: String(val) } })
  }
  const st = { ...style } as Dict
  delete st.width
  return (
    <View
      accessibilityLabel={a['aria-label'] as string | undefined}
      onLayout={(e) => setW(e.nativeEvent.layout.width || 1)}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      // true keeps the touch: a scroll view around the slider must not take a sideways drag over
      onResponderGrant={(e) => {
        last.current = null
        emit(e.nativeEvent.locationX)
        return true
      }}
      onResponderMove={(e) => emit(e.nativeEvent.locationX)}
      onResponderTerminationRequest={() => false}
      style={[st as ViewStyle, { right: -8, opacity: 0 }]}
    />
  )
}
