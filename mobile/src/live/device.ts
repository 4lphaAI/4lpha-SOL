// Phone hooks the design prototype has no notion of: the Android hardware Back key, and opening a web page.

import { BackHandler, Linking } from 'react-native'

/** Calls fn on each hardware Back press; fn returns true when it handled the press (false lets Android leave the app). */
export function onHardwareBack(fn: () => boolean): () => void {
  const sub = BackHandler.addEventListener('hardwareBackPress', fn)
  return () => sub.remove()
}

/** Opens a page of the 4lpha website in the phone's browser (the Account page's Terms of use and Privacy policy). */
export function openLink(url: string): void {
  if (!/^https:\/\/sol\.4lpha\.tech\//.test(url)) return
  void Linking.openURL(url).catch(() => {})
}
