// The design prototype, full screen. The compiled view and logic live in
// ./generated (do not edit); adaptations for the phone live in ./runtime.

import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, useFonts } from '@expo-google-fonts/inter'
import * as Linking from 'expo-linking'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { Keyboard, useWindowDimensions, View } from 'react-native'
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context'

import { WalletProvider } from '../live/wallet'
import { MainLogic } from './generated/MainLogic'

const PAGE = '#15191D'
const TABBAR = '#1A1F24'
// The Claude Design canvas is 412 px wide. A narrower phone (the S24 Ultra is 384 dp) shows the same
// layout scaled down, as a browser fits a page to its viewport; wider phones keep the native width.
const DESIGN_W = 412

// `start` picks one of the design's states; the app starts as a guest.
// Development builds also accept mobile://?start=<state> to open a state for checks.
export function Prototype({ start = 'guest' }: { start?: string }) {
  const [loaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold })
  const url = Linking.useLinkingURL()
  const devStart = __DEV__ && url ? (Linking.parse(url).queryParams?.start as string | undefined) : undefined
  const state = devStart ?? start
  if (!loaded) return <View style={{ flex: 1, backgroundColor: PAGE }} />
  return (
    <SafeAreaProvider>
      <WalletProvider>
        <StatusBar style="light" />
        <Frame>
          <MainLogic key={state} start={state} live />
        </Frame>
      </WalletProvider>
    </SafeAreaProvider>
  )
}

// The keyboard's height above the bottom system bar, 0 when it is closed. The app draws edge to edge
// (edgeToEdgeEnabled), so Android no longer shrinks the window for the keyboard (adjustResize): the frame
// gives that height up itself, and the Sigma input and the tab bar sit above the keyboard.
function useKeyboardHeight(): number {
  const [h, setH] = useState(0)
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (e) => setH(Math.max(0, e.endCoordinates.height)))
    const hide = Keyboard.addListener('keyboardDidHide', () => setH(0))
    return () => {
      show.remove()
      hide.remove()
    }
  }, [])
  return h
}

function Frame({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets()
  // Sized from the window, not from an onLayout event: a dropped first layout event left the app blank.
  const win = useWindowDimensions()
  const kb = useKeyboardHeight()
  const bottom = insets.bottom + kb
  const box = { w: win.width - insets.left - insets.right, h: win.height - insets.top - bottom }
  const k = box.w > 0 && box.w < DESIGN_W ? box.w / DESIGN_W : 1
  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <View style={{ height: insets.top, backgroundColor: PAGE }} />
      <View style={{ flex: 1, overflow: 'hidden' }}>
        {k < 1 ? (
          <View style={{ position: 'absolute', left: 0, top: 0, width: DESIGN_W, height: box.h / k, transformOrigin: 'top left', transform: [{ scale: k }] }}>{children}</View>
        ) : (
          children
        )}
      </View>
      <View style={{ height: bottom, backgroundColor: TABBAR }} />
    </View>
  )
}
