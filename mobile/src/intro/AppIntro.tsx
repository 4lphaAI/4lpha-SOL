// Opening of the app: the portrait outro of the 4lpha SOL video (the 3D mark flies in, then
// "Agents that trade Phoenix perps on Solana"), 3 s, chosen by the operator (2026-12-10: v3, which opens on the
// splash screen's logo over the splash colour). Source:
// D:\4lpha-NEAR\scripts\tmp\intro-3d\out\4lpha-sol-outro-mobile-v3-true-logo.mp4 (outro-sol.js), copied
// to assets/intro/intro.mp4 without re-encoding (moved the index to the front for fast start).
// Tap to skip. Skipped for reduced motion, for dev `?start=` deep links, and on a build without expo-video.

import * as Linking from 'expo-linking'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { Pressable, StyleSheet } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

type VideoModule = typeof import('expo-video')

// expo-video is a native module: a development build made before it was added does not have it,
// and importing it there would throw. The intro is then skipped instead of breaking the app.
let Video: VideoModule | null = null
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- a guarded runtime import, see above
  Video = require('expo-video') as VideoModule
} catch {
  Video = null
}

const SOURCE = require('../../assets/intro/intro.mp4')
// the splash screen's colour, which is also the video's first frame: no dark flash before it starts
const BG = '#15191D'
const LANDED_AT = 300 // the app mounts behind the video (it plays on its own surface, so it stays smooth)
const FADE_MS = 380
const GIVE_UP_MS = 9000 // finish even if the video never reports its end

type Props = { onLanded: () => void; onDone: () => void }

export function AppIntro({ onLanded, onDone }: Props) {
  const reduced = useReducedMotion()
  const url = Linking.useLinkingURL()
  const devStart = __DEV__ && url ? Linking.parse(url).queryParams?.start : undefined
  const skip = reduced || !!devStart || !Video

  const cb = useRef({ onLanded, onDone })
  useLayoutEffect(() => {
    cb.current = { onLanded, onDone }
  })

  useEffect(() => {
    if (!skip) return
    SplashScreen.hideAsync().catch(() => {})
    cb.current.onLanded()
    cb.current.onDone()
  }, [skip])

  if (skip || !Video) return null
  return <IntroVideo video={Video} cb={cb} />
}

function IntroVideo({ video, cb }: { video: VideoModule; cb: React.RefObject<Props> }) {
  const { useVideoPlayer, VideoView } = video
  const landed = useRef(false)
  const fading = useRef(false)
  const fade = useSharedValue(1)

  const player = useVideoPlayer(SOURCE, (p) => {
    p.muted = true
    p.loop = false
    p.play()
  })

  const land = () => {
    if (landed.current) return
    landed.current = true
    cb.current.onLanded()
  }
  const done = () => cb.current.onDone()
  const finish = () => {
    if (fading.current) return
    fading.current = true
    land()
    fade.value = withTiming(0, { duration: FADE_MS, easing: Easing.bezier(0.2, 0, 0, 1) }, (finished) => {
      if (finished) scheduleOnRN(done)
    })
  }

  useEffect(() => {
    const ended = player.addListener('playToEnd', finish)
    const status = player.addListener('statusChange', ({ status: s }) => {
      if (s === 'error') {
        SplashScreen.hideAsync().catch(() => {})
        finish()
      }
    })
    const timers = [
      setTimeout(land, LANDED_AT),
      setTimeout(() => SplashScreen.hideAsync().catch(() => {}), 1500),
      setTimeout(finish, GIVE_UP_MS),
    ]
    return () => {
      ended.remove()
      status.remove()
      timers.forEach(clearTimeout)
    }
    // The listeners belong to this player for the life of the intro.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player])

  const rootStyle = useAnimatedStyle(() => ({ opacity: fade.value }))

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: BG }, rootStyle]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={finish} accessibilityLabel="Skip intro">
        <VideoView
          player={player}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          nativeControls={false}
          pointerEvents="none"
          onFirstFrameRender={() => SplashScreen.hideAsync().catch(() => {})}
        />
      </Pressable>
    </Animated.View>
  )
}
