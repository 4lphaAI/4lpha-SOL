// Fail-closed switches for signing with the owner's own wallet (docs/specs/mobile-owner-signing.md section 1).
// Phase A: plane sign-in for live use, account setup, deposit, withdrawal, manual orders, closes and cancels.
// Phase B: agent start, withdraw, swaps, the Phoenix session message, pause, resume and stop (revision 4).
// Each flips to true in a commit of its own. Phase B and B2: on from 1.0.3 by operator ruling 2026-12-14 (spec revision 5).
export const OWNER_PHASE_A = true
export const OWNER_PHASE_B = true

/**
 * B2 (spec revision 4, B.1 and B.9): Arbitrage and Smart Switch, which add the Phoenix session message and the
 * owner-signed swaps. On from 1.0.3 by operator ruling 2026-12-14 (spec revision 5).
 */
export const OWNER_PHASE_B2 = true

/**
 * The strategies a signed-in wallet may hire and control live while Phase B is on (spec revision 4, B.1); any other
 * strategy keeps going to Demo Mode. B1: Grid and Futures DCA (no Phoenix session message, no owner swaps); B2 adds
 * Arbitrage (neutral-carry) and Smart Switch (regime).
 */
export const PHASE_B_STRATEGIES: readonly string[] = OWNER_PHASE_B2
  ? ['grid', 'futures-dca', 'neutral-carry', 'regime']
  : ['grid', 'futures-dca']

export type OwnerPhase = 'A' | 'B'

export function phaseEnabled(phase: OwnerPhase): boolean {
  return phase === 'A' ? OWNER_PHASE_A : phase === 'B' ? OWNER_PHASE_B : false
}

/** Phase B for this strategy: both switches on (Phase B needs Phase A's live session) and the strategy listed. */
export function phaseBStrategy(strategyId: unknown): boolean {
  return (
    phaseEnabled('A') && phaseEnabled('B') && typeof strategyId === 'string' && PHASE_B_STRATEGIES.includes(strategyId)
  )
}

export const SIGNING_OFF_TEXT = 'Signing with your wallet is not enabled in this build.'
