// Phone hooks the design prototype has no notion of: the Android hardware Back key.

import { BackHandler } from 'react-native'

/** Calls fn on each hardware Back press; fn returns true when it handled the press (false lets Android leave the app). */
export function onHardwareBack(fn: () => boolean): () => void {
  const sub = BackHandler.addEventListener('hardwareBackPress', fn)
  return () => sub.remove()
}
