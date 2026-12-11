// Motion for the design's animation classes (see the @keyframes in app.css).
// Enter motion runs on mount; exit motion runs when the logic adds `out` or
// `pout`, which it does a few hundred milliseconds before removing the element.

import React, { useEffect, useState, type ReactNode } from 'react'
import { type LayoutChangeEvent, type ViewStyle } from 'react-native'
import Animated, { Easing, type SharedValue, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated'

export const ANIM_ENABLED = true

type Kind = 'fade' | 'rise' | 'up' | 'right' | 'layer' | 'heads' | 'toast' | 'inR' | 'inL' | 'cover' | 'pulse' | 'spin' | 'blink'

export type AnimDesc = { kind: Kind; out: boolean; covered?: boolean; delay?: number }

const ENTER: Record<string, Kind> = {
  troot: 'fade',
  rise: 'rise',
  scr2: 'fade',
  mscr: 'fade',
  sh: 'up',
  sgp: 'up',
  pin: 'right',
  pout: 'right',
  layer: 'layer',
  heads: 'heads',
  toast2: 'toast',
  inR: 'inR',
  inL: 'inL',
  launch: 'rise',
}

const DUR: Partial<Record<Kind, number>> = { fade: 200, rise: 300, up: 300, right: 300, layer: 340, heads: 360, toast: 240, inR: 260, inL: 260 }
const EASE_IN = Easing.bezier(0.2, 0, 0, 1)
const EASE_OUT = Easing.bezier(0.4, 0, 1, 1)

export function animDesc(classes: string[]): AnimDesc | undefined {
  if (!ANIM_ENABLED) return undefined
  const out = classes.includes('out') || classes.includes('pout')
  if (classes.includes('base') || classes.includes('pg')) {
    // pages: slide in on mount, slide out on pout, shift left when covered
    if (classes.includes('pin') || classes.includes('pout')) return { kind: 'right', out, covered: classes.includes('covered') }
    return { kind: 'cover', out: false, covered: classes.includes('covered') }
  }
  for (const k of classes) if (ENTER[k]) return { kind: ENTER[k], out }
  if (classes.includes('pulse')) return { kind: 'pulse', out: false }
  if (classes.includes('spin')) return { kind: 'spin', out: false }
  return undefined
}

export function AnimView({
  desc,
  style,
  children,
  pointerEvents,
  accessibilityLabel,
  extraY,
  onSize,
}: {
  desc: AnimDesc
  style: unknown
  children?: ReactNode
  pointerEvents?: 'none'
  accessibilityLabel?: string
  // a drag offset added to the motion's own translateY (swipe down on a sheet or the Sigma panel)
  extraY?: SharedValue<number>
  onSize?: (w: number, h: number) => void
}) {
  const zero = useSharedValue(0)
  const ey = extraY ?? zero
  const p = useSharedValue(desc.kind === 'cover' || desc.kind === 'pulse' || desc.kind === 'spin' ? 1 : 0)
  const cov = useSharedValue(desc.covered ? 1 : 0)
  const loop = useSharedValue(0)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const w = useSharedValue(0)
  const h = useSharedValue(0)

  useEffect(() => {
    if (desc.kind === 'pulse') loop.value = withRepeat(withSequence(withTiming(1, { duration: 1200 }), withTiming(0, { duration: 1200 })), -1)
    else if (desc.kind === 'spin') loop.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.linear }), -1, false)
    else if (desc.kind === 'blink') loop.value = withDelay(desc.delay ?? 0, withRepeat(withSequence(withTiming(1, { duration: 400 }), withTiming(0, { duration: 600 })), -1))
    else if (desc.kind !== 'cover') p.value = withTiming(1, { duration: DUR[desc.kind] ?? 260, easing: EASE_IN })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    if (desc.out) p.value = withTiming(0, { duration: desc.kind === 'right' ? 260 : 220, easing: EASE_OUT })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desc.out])
  useEffect(() => {
    cov.value = withTiming(desc.covered ? 1 : 0, { duration: 300, easing: EASE_IN })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desc.covered])

  const kind = desc.kind
  const measured = size !== null
  const a = useAnimatedStyle(() => {
    const t = p.value
    switch (kind) {
      case 'fade':
        return { opacity: t }
      case 'rise':
        return { opacity: t, transform: [{ translateY: (1 - t) * 10 }] }
      case 'toast':
        return { opacity: t, transform: [{ translateY: (1 - t) * 10 }] }
      case 'up':
        return { opacity: measured ? 1 : 0, transform: [{ translateY: (1 - t) * h.value + ey.value }] }
      case 'layer':
        return { opacity: measured ? 0.5 + 0.5 * t : 0, transform: [{ translateY: (1 - t) * h.value }] }
      case 'heads':
        return { opacity: measured ? 1 : 0, transform: [{ translateY: -(1 - t) * 1.4 * h.value }] }
      case 'inR':
        return { opacity: t, transform: [{ translateX: (1 - t) * 40 }] }
      case 'inL':
        return { opacity: t, transform: [{ translateX: -(1 - t) * 40 }] }
      case 'right':
        return { opacity: measured ? 1 : 0, transform: [{ translateX: (1 - t) * w.value - cov.value * 0.22 * w.value }] }
      case 'cover':
        return { transform: [{ translateX: -cov.value * 0.22 * w.value }] }
      case 'pulse':
        return { opacity: 1 - 0.65 * loop.value }
      case 'blink':
        return { opacity: 0.25 + 0.75 * loop.value }
      case 'spin':
        return { transform: [{ rotate: `${loop.value * 360}deg` }] }
      default:
        return {}
    }
  })
  const onLayout = (e: LayoutChangeEvent) => {
    w.value = e.nativeEvent.layout.width
    h.value = e.nativeEvent.layout.height
    onSize?.(e.nativeEvent.layout.width, e.nativeEvent.layout.height)
    if (!size) setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })
  }
  // the CSS transform for .covered is replaced by the animated one
  const base = stripTransform(style, kind)
  return (
    <Animated.View accessibilityLabel={accessibilityLabel} pointerEvents={pointerEvents} onLayout={onLayout} style={[base as ViewStyle, a]}>
      {children}
    </Animated.View>
  )
}

function stripTransform(style: unknown, kind: Kind): unknown {
  // a static CSS transform would be replaced by the animated one anyway (React Native does not merge them)
  if (kind !== 'cover' && kind !== 'right' && kind !== 'up' && kind !== 'heads' && kind !== 'spin' && kind !== 'toast') return style
  const flat = Object.assign({}, ...(Array.isArray(style) ? style.filter(Boolean) : [style])) as Record<string, unknown>
  delete flat.transform
  return flat
}

export function Blink({ index, style }: { index: number; style: unknown }) {
  return <AnimView desc={{ kind: 'blink', out: false, delay: index * 150 }} style={style} />
}
