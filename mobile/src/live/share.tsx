// Share PnL cards: a port of the web's share card (web/components/share/pnlCard.ts and PnlShare.tsx). The card is
// drawn with react-native-svg on the same 1672 x 941 canvas, with the web's positions, sizes, colours, scenes and
// labels (SVG text y is the baseline, as canvas fillText's), exported as a PNG with toDataURL, written to the cache
// and handed to the Android share sheet. A Demo Mode card carries the web's demo stamp and footer in the picture.
// Numbers come only from what the caller read (the account snapshot); a row without them gets no card.

import { File, Paths } from 'expo-file-system'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Image as RNImage, Modal, Pressable, StyleSheet, Text as RNText, useWindowDimensions, View } from 'react-native'
import Svg, { Circle, Image as SvgImage, Rect, Text, TSpan } from 'react-native-svg'

import type { AccountPosition } from './account'
import { groupFixed } from './format'
import { leverageText } from './poslev'

const W = 1672
const H = 941

const gainScenes = ['trading-desk', 'phone-check', 'candle-climb'] as const
export type Scene = (typeof gainScenes)[number] | 'on-fire'
type PnlTone = 'up' | 'down' | 'flat'
export function pickScene(tone: PnlTone): Scene {
  if (tone === 'down') return 'on-fire'
  if (tone === 'flat') return 'trading-desk'
  return gainScenes[Math.floor(Math.random() * gainScenes.length)]!
}
const strategies = {
  grid: { name: 'Grid', icon: 'grid' },
  'neutral-carry': { name: 'Arbitrage', icon: 'arbitrage' },
  regime: { name: 'Smart Switch', icon: 'smart-switch' },
  'futures-dca': { name: 'Futures DCA', icon: 'futures-dca' },
} as const
export type Strategy = keyof typeof strategies
export function shareStrategy(id: string): Strategy | null {
  if (id === 'regime-switch') return 'regime'
  return Object.prototype.hasOwnProperty.call(strategies, id) ? (id as Strategy) : null
}
/** demo: a Demo Mode result; the image itself carries the label, so it never leaves the app as a real one. */
export type PnlCard = { symbol: string; percent: string; tone: PnlTone; entry: string; mark: string; demo?: boolean } & (
  | { kind: 'position'; side: string; leverage: string | null }
  | { kind: 'agent'; strategy: Strategy; runTime: string | null; side?: string; valuation?: string }
)
export function cardTitle(data: PnlCard) {
  return data.symbol + ' ' + (data.kind === 'agent' ? strategies[data.strategy].name + ' agent' : data.side + ' position')
}

export const DEMO_STAMP = 'DEMO · VIRTUAL USDC · NOT REAL'
export const DEMO_FOOTER = '4lpha Demo Mode: virtual USDC on live Phoenix prices. Nothing was traded.'

const SCENES: Record<Scene, number> = {
  'trading-desk': require('../../assets/pnl/trading-desk.webp'),
  'phone-check': require('../../assets/pnl/phone-check.webp'),
  'candle-climb': require('../../assets/pnl/candle-climb.webp'),
  'on-fire': require('../../assets/pnl/on-fire.webp'),
}
const AGENT_ICONS: Record<string, number> = {
  grid: require('../../assets/pnl/grid.png'),
  arbitrage: require('../../assets/pnl/arbitrage.png'),
  'smart-switch': require('../../assets/pnl/smart-switch.png'),
  'futures-dca': require('../../assets/pnl/futures-dca.png'),
}
const TOKENS: Record<string, number> = {
  BTC: require('../../assets/pnl/token-btc.png'),
  ETH: require('../../assets/pnl/token-eth.png'),
  SOL: require('../../assets/pnl/token-sol.png'),
  HYPE: require('../../assets/pnl/token-hype.png'),
}

// ---------- numbers, as the web formats them (web/components/manual/AccountTables.tsx) ----------

const num = (v: string | number | null | undefined) => (v == null || v === '' ? NaN : Number(v))
function price(v: string | number | null | undefined) {
  const x = num(v)
  if (!Number.isFinite(x)) return '--'
  // the web's toLocaleString('en-US', ...) text, without Intl (slow on Hermes Android): src/live/format.ts
  return x >= 1000 ? groupFixed(x, 0, 2) : groupFixed(x, 2, 4)
}

/**
 * The web's position card (AccountTables.tsx): PnL over entry notional; null without the numbers it needs. With the
 * leverage the position was opened with on this phone (src/live/poslev.ts), the card shows that leverage and the ROI
 * (PnL over the margin, entry notional / leverage), as the position card does.
 */
export function positionCard(p: AccountPosition, demo: boolean, opened?: number | null): PnlCard | null {
  const size = num(p.size)
  const entry = num(p.entryPrice)
  const mark = num(p.markPrice)
  const pnl = p.unrealizedPnlMicro == null ? NaN : Number(p.unrealizedPnlMicro) / 1e6
  const basis = size * entry
  const chosen = opened != null && Number.isFinite(opened) && opened >= 1 ? opened : null
  const pct = Number.isFinite(pnl) && basis > 0 ? (pnl / basis) * 100 * (chosen ?? 1) : NaN
  if (!Number.isFinite(pct)) return null
  const lev = num(p.leverage)
  return {
    kind: 'position',
    symbol: p.symbol,
    side: p.side.charAt(0).toUpperCase() + p.side.slice(1),
    tone: pnl > 0 ? 'up' : pnl < 0 ? 'down' : 'flat',
    percent: (pct > 0 ? '+' : '') + pct.toFixed(2) + '%',
    leverage: chosen ? leverageText(chosen) : Number.isFinite(lev) ? lev.toFixed(1) + 'x' : null,
    entry: entry > 0 ? '$' + price(entry) : '--',
    mark: mark > 0 ? '$' + price(mark) : '--',
    demo,
  }
}

// ---------- the card ----------

const white = '#f7f8f7'
const green = '#99ff00'
const red = '#ff8278'
const grey = '#c2c8c7'
const amber = '#f5b941'
const ink = '#16181c'
const NB = ' ' // keeps the web's spaces (SVG collapses ordinary ones)

/** Number of images the card waits for before it can be exported. */
function imageCount(data: PnlCard) {
  const token = TOKENS[data.symbol.replace(/-PERP$/i, '').toUpperCase()]
  return 1 + (token ? 1 : 0) + (data.kind === 'agent' ? 1 : 0)
}

function CardSvg({ data, scene, width, svgRef, onImage }: { data: PnlCard; scene: Scene; width: number; svgRef: React.RefObject<Svg | null>; onImage: () => void }) {
  const tone = data.tone === 'up' ? green : data.tone === 'down' ? red : white
  const token = TOKENS[data.symbol.replace(/-PERP$/i, '').toUpperCase()]
  const tokenAt = (x: number, y: number, size: number) =>
    token ? (
      <SvgImage href={token} x={x} y={y} width={size} height={size} onLoad={onImage} />
    ) : (
      <>
        <Circle cx={x + size / 2} cy={y + size / 2} r={size / 2} fill="#344247" />
        <Text x={x + size / 2} y={y + size * 0.65} fontSize={size * 0.38} fontWeight="700" fill={white} textAnchor="middle">
          {data.symbol.slice(0, 3)}
        </Text>
      </>
    )
  const entryY = data.kind === 'agent' ? 550 : 535
  const entryLabel = data.kind === 'agent' && data.strategy === 'futures-dca' ? 'Entry Price' : 'Entry price'
  // The web's stamp: 46px bold text squeezed to at most 760 wide, in a box 64 wider, 64 from the right, 56 from the top.
  const stampW = 760 + 64
  const stampX = W - stampW - 64
  return (
    <Svg ref={svgRef} width={width} height={(width * H) / W} viewBox={`0 0 ${W} ${H}`}>
      <SvgImage href={SCENES[scene]} x={0} y={0} width={W} height={H} preserveAspectRatio="none" onLoad={onImage} />
      {data.kind === 'agent' ? (
        <>
          <SvgImage href={AGENT_ICONS[strategies[data.strategy].icon]} x={92} y={201} width={76} height={76} onLoad={onImage} />
          <Text x={185} y={260} fontSize={59} fontWeight="700" fill={white}>
            {strategies[data.strategy].name + ' agent'}
          </Text>
          {tokenAt(93, 307, 41)}
          <Text x={146} y={339} fontSize={32} fontWeight="700" fill={white}>
            <TSpan>{data.symbol}</TSpan>
            {data.side ? <TSpan>{NB + '/' + NB}</TSpan> : null}
            {data.side ? <TSpan fill={data.side === 'Short' ? red : green}>{data.side}</TSpan> : null}
            {data.runTime ? (
              <TSpan dx={24} fontSize={29} fontWeight="500" fill={grey}>
                {'Run time' + NB + NB + '·' + NB + NB + data.runTime}
              </TSpan>
            ) : null}
          </Text>
          <Text x={85} y={480} fontSize={134} fontWeight="700" fill={tone}>
            {data.percent}
          </Text>
          {data.valuation ? (
            <Text x={94} y={679} fontSize={26} fontWeight="400" fill={grey}>
              {'As of ' + data.valuation}
            </Text>
          ) : null}
        </>
      ) : (
        <>
          {tokenAt(92, 193, 80)}
          <Text x={193} y={251} fontSize={56} fontWeight="700" fontStyle="italic" fill={white}>
            <TSpan>{data.symbol}</TSpan>
            <TSpan dx={16} fill={data.side.toLowerCase() === 'short' ? red : green}>
              {data.side}
            </TSpan>
            {data.leverage ? (
              <TSpan dx={18} fontSize={54} fill={white}>
                {data.leverage}
              </TSpan>
            ) : null}
          </Text>
          <Text x={84} y={445} fontSize={139} fontWeight="700" fill={tone}>
            {data.percent}
          </Text>
        </>
      )}
      <Text x={96} y={entryY} fontSize={34} fontWeight="400" fill={white}>
        {entryLabel}
      </Text>
      <Text x={317} y={entryY} fontSize={44} fontWeight="700" fill={white}>
        {data.entry}
      </Text>
      <Text x={96} y={entryY + 75} fontSize={34} fontWeight="400" fill={white}>
        Mark price
      </Text>
      <Text x={317} y={entryY + 75} fontSize={44} fontWeight="700" fill={white}>
        {data.mark}
      </Text>
      {data.demo ? (
        <>
          <Rect x={stampX} y={56} width={stampW} height={84} rx={18} fill={amber} />
          {/* canvas textBaseline 'middle' at y + h/2 + 2: about 0.35 em below that is the baseline */}
          <Text x={stampX + 32} y={56 + 42 + 2 + 46 * 0.35} fontSize={46} fontWeight="800" fill={ink} textLength={760} lengthAdjust="spacingAndGlyphs">
            {DEMO_STAMP}
          </Text>
          <Rect x={0} y={H - 78} width={W} height={78} fill="rgba(22, 24, 28, 0.82)" />
          <Rect x={0} y={H - 78} width={W} height={4} fill={amber} />
          <Text x={64} y={H - 37 + 30 * 0.35} fontSize={30} fontWeight="600" fill={amber}>
            {DEMO_FOOTER}
          </Text>
        </>
      ) : null}
    </Svg>
  )
}

// ---------- the share sheet ----------

type Open = { data: PnlCard; scene: Scene; key: number }
let current: Open | null = null
const subs = new Set<() => void>()
const subscribe = (fn: () => void) => {
  subs.add(fn)
  return () => {
    subs.delete(fn)
  }
}
const set = (next: Open | null) => {
  current = next
  subs.forEach((fn) => fn())
}

/** Opens the share sheet for a card (the card is captured as it is now; later polls do not change it). */
export function openPnlShare(data: PnlCard) {
  set({ data, scene: pickScene(data.tone), key: Date.now() })
}

type SharingModule = { shareAsync(url: string, options?: { mimeType?: string; dialogTitle?: string }): Promise<void> }

function Preview({ data, scene, width }: { data: PnlCard; scene: Scene; width: number }) {
  const svgRef = useRef<Svg | null>(null)
  const loaded = useRef(0)
  const [png, setPng] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState(false)
  const title = cardTitle(data) + (data.demo ? ' (demo)' : '')
  const need = imageCount(data)

  useEffect(() => {
    loaded.current = 0
  }, [attempt])
  // No picture after 10 s: say so (the web's words); a picture that arrived stops the clock.
  useEffect(() => {
    if (png) return
    const timer = setTimeout(() => setError((e) => e || 'Could not load this card.'), 10_000)
    return () => clearTimeout(timer)
  }, [attempt, png])

  // Export at the web's size. An image already in the cache draws without an onLoad event, so the card is exported
  // shortly after it mounts, and again after each image that loads later (the last export is the one shared).
  const exportTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const exportSoon = (ms: number) => {
    if (exportTimer.current) clearTimeout(exportTimer.current)
    exportTimer.current = setTimeout(() => {
      const svg = svgRef.current
      if (!svg) return
      try {
        svg.toDataURL((base64) => (base64 ? setPng(base64) : setError('Could not load this card.')), { width: W, height: H })
      } catch {
        setError('Could not load this card.')
      }
    }, ms)
  }
  useEffect(() => {
    exportSoon(700)
    return () => {
      if (exportTimer.current) clearTimeout(exportTimer.current)
    }
  }, [attempt])
  const onImage = () => {
    loaded.current += 1
    exportSoon(loaded.current >= need ? 120 : 400)
  }

  async function share() {
    if (!png || busy) return
    setBusy(true)
    try {
      const name = title.replace(/[^a-z0-9]+/gi, '-').replace(/-+$/, '').toLowerCase() + '-pnl.png'
      const file = new File(Paths.cache, name)
      if (file.exists) file.delete()
      file.create()
      file.write(png, { encoding: 'base64' })
      // eslint-disable-next-line @typescript-eslint/no-require-imports -- loaded on use: a build without the native module still runs
      const Sharing = require('expo-sharing') as SharingModule
      await Sharing.shareAsync(file.uri, { mimeType: 'image/png', dialogTitle: title + ' PnL' })
    } catch {
      setError('Sharing unavailable.')
    } finally {
      setBusy(false)
    }
  }

  const height = (width * H) / W
  return (
    <>
      <View style={{ width, height, borderRadius: 8, overflow: 'hidden', backgroundColor: '#15191D' }}>
        <CardSvg key={attempt} data={data} scene={scene} width={width} svgRef={svgRef} onImage={onImage} />
        {png ? <RNImage source={{ uri: 'data:image/png;base64,' + png }} style={[StyleSheet.absoluteFill, { width, height }]} accessibilityLabel={title + ', PnL ' + data.percent} /> : null}
        {!png ? (
          <View style={[StyleSheet.absoluteFill, styles.center, { backgroundColor: 'rgba(21,25,29,.72)' }]}>
            <RNText style={styles.mut}>{error || 'Preparing card…'}</RNText>
            {error ? (
              <Pressable
                style={[styles.btn, styles.btnS, { marginTop: 10, paddingHorizontal: 16 }]}
                onPress={() => {
                  setError('')
                  setPng(null)
                  setAttempt((n) => n + 1)
                }}
              >
                <RNText style={styles.btnSText}>Retry</RNText>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>
      {png ? (
        <>
          {error ? <RNText style={[styles.mut, { textAlign: 'center' }]}>{error}</RNText> : null}
          <Pressable style={[styles.btn, styles.btnP, busy && { opacity: 0.6 }]} onPress={() => void share()} accessibilityLabel="Share image">
            <RNText style={styles.btnPText}>Share image</RNText>
          </Pressable>
        </>
      ) : null}
    </>
  )
}

/** Mounted once at the root: the share sheet for the card opened with openPnlShare. */
export function PnlShareHost() {
  const open = useSyncExternalStore(subscribe, () => current)
  const { width } = useWindowDimensions()
  if (!open) return null
  const title = cardTitle(open.data) + (open.data.demo ? ' (demo)' : '')
  const close = () => set(null)
  return (
    <Modal transparent animationType="fade" statusBarTranslucent onRequestClose={close}>
      <Pressable style={styles.scrim} onPress={close}>
        <Pressable style={styles.sheet} onPress={() => {}} accessibilityLabel={title + ' PnL card'}>
          <View style={styles.head}>
            <RNText style={styles.title} numberOfLines={1}>
              {title} PnL
            </RNText>
            <Pressable onPress={close} hitSlop={10}>
              <RNText style={styles.close}>Close</RNText>
            </Pressable>
          </View>
          <Preview key={open.key} data={open.data} scene={open.scene} width={width - 32} />
        </Pressable>
      </Pressable>
    </Modal>
  )
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,.55)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#262D34',
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,.12)',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
    gap: 14,
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { color: '#F6F8F9', fontSize: 17, fontWeight: '600', flexShrink: 1 },
  close: { color: '#A3ADB6', fontSize: 15, fontWeight: '500' },
  center: { alignItems: 'center', justifyContent: 'center' },
  mut: { color: '#A3ADB6', fontSize: 14 },
  btn: { height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'transparent' },
  btnP: { backgroundColor: '#86DC57' },
  btnPText: { color: '#10200A', fontSize: 16, fontWeight: '600' },
  btnS: { backgroundColor: '#262D34', borderColor: 'rgba(255,255,255,.12)', height: 40 },
  btnSText: { color: '#F6F8F9', fontSize: 14, fontWeight: '500' },
})
