// A drop-in SVG group for the generated views. react-native-svg 15.16.0 draws a group whose opacity is
// not 1 through an offscreen layer, and when the same group's opacity goes from below 1 to exactly 1
// and back, its GroupView calls setBitmap on the screen canvas it kept from the opaque frame: the next
// restore underflows and the app crashes ("Underflow in restore", seen on the Grid quick guide, whose
// groups fade between 0.35, 0.55 and 1). This group never gives its own opacity to react-native-svg:
// it multiplies it into each child's opacity, so every group draws straight to the screen canvas.
import React, { Children, Fragment, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react'
import { G as SvgG } from 'react-native-svg'

type Props = { opacity?: number | string | null; children?: ReactNode } & Record<string, unknown>

function num(v: unknown): number {
  const n = typeof v === 'string' ? parseFloat(v) : v
  return typeof n === 'number' && Number.isFinite(n) ? n : 1
}

function clamp01(n: number): number {
  return n < 0 ? 0 : n > 1 ? 1 : n
}

function fade(children: ReactNode, o: number): ReactNode {
  return Children.map(children, (child) => {
    if (!isValidElement(child)) return child
    const el = child as ReactElement<{ opacity?: unknown; children?: ReactNode }>
    if (el.type === Fragment) return <Fragment key={el.key ?? undefined}>{fade(el.props.children, o)}</Fragment>
    const own = el.props.opacity
    return cloneElement(el, { opacity: clamp01((own === undefined || own === null ? 1 : num(own)) * o) })
  })
}

export function G({ opacity, children, ...rest }: Props) {
  if (opacity === undefined || opacity === null) return <SvgG {...rest}>{children}</SvgG>
  return <SvgG {...rest}>{fade(children, clamp01(num(opacity)))}</SvgG>
}
