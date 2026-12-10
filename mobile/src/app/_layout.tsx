import '../global.css'

import * as SplashScreen from 'expo-splash-screen'
import { useState } from 'react'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

import { AppIntro } from '@/intro/AppIntro'
import { FundingHost } from '@/live/funding'
import { PnlShareHost } from '@/live/share'
import { Prototype } from '@/proto/Prototype'

// Keep the native splash up until the intro has drawn its first frame (AppIntro hides it), so no
// empty screen shows between the two.
SplashScreen.preventAutoHideAsync().catch(() => {})
SplashScreen.setOptions({ fade: true, duration: 220 })

export default function Layout() {
  // The intro video covers the app at launch; the prototype mounts behind it shortly after it starts
  // (the video plays on its own surface), so the app is ready when the video fades out.
  const [appMounted, setAppMounted] = useState(false)
  const [introDone, setIntroDone] = useState(false)
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#15191D' }}>
      {appMounted && <Prototype />}
      {appMounted && <PnlShareHost />}
      {appMounted && <FundingHost />}
      {!introDone && <AppIntro onLanded={() => setAppMounted(true)} onDone={() => setIntroDone(true)} />}
    </GestureHandlerRootView>
  )
}
