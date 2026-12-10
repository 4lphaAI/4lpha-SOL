// Fail-closed switches for signing with the owner's own wallet (docs/specs/mobile-owner-signing.md section 1).
// Phase A: plane sign-in for live use, account setup, deposit, withdrawal, manual orders, closes and cancels.
// Phase B: agent start, withdraw, swaps, the Phoenix session message, pause, resume and stop.
// Each flips to true only after its phase's independent audit has passed, in a commit of its own.
export const OWNER_PHASE_A = true
export const OWNER_PHASE_B = false

export type OwnerPhase = 'A' | 'B'

export function phaseEnabled(phase: OwnerPhase): boolean {
  return phase === 'A' ? OWNER_PHASE_A : phase === 'B' ? OWNER_PHASE_B : false
}

export const SIGNING_OFF_TEXT = 'Signing with your wallet is not enabled in this build.'
