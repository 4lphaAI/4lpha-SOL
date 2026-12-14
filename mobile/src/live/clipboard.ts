// Copies text to the phone's clipboard with React Native core's Clipboard module (still shipped in core and in this
// build; its JS wrapper is deprecated, so the native module is read directly). Display helpers only: an address copied
// for the user to paste elsewhere, never a secret.

import { TurboModuleRegistry, type TurboModule } from 'react-native'

interface ClipboardSpec extends TurboModule {
  setString(text: string): void
}

/** True when the text reached the clipboard. */
export function copyText(text: string): boolean {
  try {
    const m = TurboModuleRegistry.get<ClipboardSpec>('Clipboard')
    if (!m || typeof m.setString !== 'function' || !text) return false
    m.setString(text)
    return true
  } catch {
    return false
  }
}
