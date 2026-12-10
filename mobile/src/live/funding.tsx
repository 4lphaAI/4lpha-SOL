// Deposit and withdraw for a signed-in wallet (Phase A of docs/specs/mobile-owner-signing.md), as the web's
// FundingPanel and WithdrawPanel: the plane's status read, the user's amount, the account setup when the Phoenix
// account is not open yet, then the checked, wallet-signed operation (./owner.ts). The prototype has no funding
// screen, so this sheet is drawn here, with the web's words. It opens only while OWNER_PHASE_A is on.

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

import { accountRefresh } from './account'
import {
  canDeposit,
  canSetup,
  canWithdraw,
  endReview,
  ensureLiveSession,
  type FundingStatus,
  liveDeposit,
  liveFundingStatus,
  liveResultText,
  liveSetup,
  liveWithdraw,
  liveWithdrawalStatus,
  microFromText,
  newReview,
  openLiveOperation,
  type WithdrawalStatus,
} from './owner'
import { phaseEnabled } from './owner/switches'
import { walletSigner } from './wallet'

type Open = { kind: 'deposit' | 'withdraw'; owner: string; key: number }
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

/** Opens the deposit or withdrawal sheet for the signed-in wallet (refused while Phase A is off). */
export function openFunding(kind: 'deposit' | 'withdraw', owner: string): boolean {
  if (!phaseEnabled('A')) return false
  set({ kind, owner, key: Date.now() })
  return true
}

const usdcText = (micro: string) => {
  const n = BigInt(micro)
  const cents = (n + 5_000n) / 10_000n
  return (cents / 100n).toString() + '.' + String(cents % 100n).padStart(2, '0')
}
const errText = (e: unknown) => (e instanceof Error && e.message ? e.message : 'Funding unavailable.')
/** The exact amount, never rounded up (Max fills the plane's own figure). */
const exactText = (micro: string) => {
  const n = BigInt(micro)
  const frac = String(n % 1_000_000n).padStart(6, '0').replace(/0+$/, '')
  return (n / 1_000_000n).toString() + (frac ? '.' + frac : '')
}

function FundingSheet({ open, onClose }: { open: Open; onClose: () => void }) {
  const deposit = open.kind === 'deposit'
  const [fund, setFund] = useState<FundingStatus | null>(null)
  const [wd, setWd] = useState<WithdrawalStatus | null>(null)
  const [amount, setAmount] = useState('')
  const [busy, setBusy] = useState(false)
  const [step, setStep] = useState('')
  const [notice, setNotice] = useState('')
  const [done, setDone] = useState(false)
  const alive = useRef(true)
  const isCurrent = () => alive.current && walletSigner()?.address === open.owner

  const load = async () => {
    setNotice('')
    try {
      await ensureLiveSession(walletSigner(), isCurrent)
      if (await openLiveOperation(open.owner)) setNotice('Waiting for your other transaction to finish.')
      if (deposit) setFund(await liveFundingStatus(open.owner))
      else setWd(await liveWithdrawalStatus(open.owner))
    } catch (e) {
      if (alive.current) setNotice(errText(e))
    }
  }
  useEffect(() => {
    alive.current = true
    // the first status read when the sheet opens (its setState calls run after the awaits)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
    return () => {
      alive.current = false
      endReview()
    }
    // load once per opened sheet
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const micro = microFromText(amount)
  const setupNeeded = deposit && !!fund && !fund.activated
  const ready = deposit ? (setupNeeded ? canSetup(fund) : canDeposit(fund, micro)) : canWithdraw(wd, micro)
  const hint = deposit
    ? fund && !fund.enabled
      ? 'Manual funding is disabled.'
      : fund?.manualLocked
        ? 'Manual funding is locked on this account.'
        : fund && fund.activated && micro && BigInt(micro) > BigInt(fund.walletUsdcMicro)
          ? 'Insufficient wallet USDC.'
          : setupNeeded && fund && !fund.canSponsor
            ? 'Sponsored opening is unavailable.'
            : ''
    : wd && !wd.enabled
      ? 'Manual withdrawals are disabled.'
      : wd?.reason
        ? wd.reason
        : wd && micro && BigInt(micro) > BigInt(wd.availableMicro)
          ? 'Amount exceeds withdrawable USDC.'
          : ''

  const submit = async () => {
    if (!ready || busy) return
    setBusy(true)
    setNotice('')
    const rid = newReview()
    try {
      if (setupNeeded) {
        setStep('Waiting for Phoenix…')
        await liveSetup(walletSigner(), isCurrent)
        await load()
        return
      }
      setStep(deposit ? 'Checking deposit…' : 'Checking withdrawal…')
      const op = deposit
        ? await liveDeposit(walletSigner(), rid, isCurrent, amount, fund!, false)
        : await liveWithdraw(walletSigner(), rid, isCurrent, amount, wd!)
      void accountRefresh()
      if (!alive.current) return
      if (op?.status === 'confirmed') setDone(true)
      setNotice(liveResultText(op))
    } catch (e) {
      if (alive.current) setNotice(errText(e))
    } finally {
      if (alive.current) {
        setBusy(false)
        setStep('')
      }
    }
  }

  const balance = deposit ? (fund ? usdcText(fund.walletUsdcMicro) + ' USDC' : '--') : wd ? usdcText(wd.availableMicro) + ' USDC' : '--'
  // Max: the wallet's USDC for a deposit, the withdrawable USDC for a withdrawal (both as the plane reported them)
  const maxRaw = deposit ? fund?.walletUsdcMicro : wd?.availableMicro
  const maxMicro = maxRaw && /^\d+$/.test(maxRaw) && BigInt(maxRaw) > 0n ? maxRaw : null
  return (
    <View style={styles.sheet}>
      <View style={styles.head}>
        <Text style={styles.title}>{deposit ? (setupNeeded ? 'Setup Phoenix Account' : 'Deposit') : 'Withdraw USDC'}</Text>
        <Pressable onPress={onClose} hitSlop={10}>
          <Text style={styles.close}>{done ? 'Done' : 'Close'}</Text>
        </Pressable>
      </View>
      {setupNeeded ? (
        <Text style={styles.mut}>Sign a message to set up your account. 4lpha pays the fee.</Text>
      ) : (
        <>
          <View style={styles.row}>
            <Text style={styles.mut}>{deposit ? 'Available' : 'Withdrawable'}</Text>
            <Text style={styles.val}>{balance}</Text>
          </View>
          <Text style={styles.lbl}>Amount</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              value={amount}
              onChangeText={(t) => {
                endReview()
                setAmount(t.replace(/[^0-9.]/g, ''))
              }}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor="#5D6873"
              editable={!busy && !done}
            />
            <Pressable
              style={[styles.max, (!maxMicro || busy || done) && { opacity: 0.5 }]}
              disabled={!maxMicro || busy || done}
              onPress={() => {
                if (!maxMicro) return
                endReview()
                setAmount(exactText(maxMicro))
              }}
              accessibilityLabel={deposit ? 'Deposit all wallet USDC' : 'Withdraw all withdrawable USDC'}
            >
              <Text style={styles.maxText}>Max</Text>
            </Pressable>
          </View>
          {deposit ? <Text style={styles.small}>Your wallet pays the Solana fee and any token-account rent.</Text> : null}
          {!deposit && wd ? <Text style={styles.small}>{'Phoenix fee up to ' + usdcText(wd.feeMicro) + ' USDC'}</Text> : null}
        </>
      )}
      {hint || notice || step ? <Text style={styles.mut}>{step || notice || hint}</Text> : null}
      {!done ? (
        <Pressable style={[styles.btn, (!ready || busy) && { opacity: 0.5 }]} onPress={() => void submit()} disabled={!ready || busy}>
          <Text style={styles.btnText}>{setupNeeded ? 'Sign setup request' : deposit ? 'Submit Deposit' : 'Withdraw'}</Text>
        </Pressable>
      ) : null}
    </View>
  )
}

/** Mounted once at the root, beside the share sheet. */
export function FundingHost() {
  const open = useSyncExternalStore(subscribe, () => current)
  if (!open) return null
  const close = () => set(null)
  return (
    <Modal transparent animationType="fade" statusBarTranslucent onRequestClose={close}>
      <Pressable style={styles.scrim} onPress={close}>
        <Pressable onPress={() => {}}>
          <FundingSheet key={open.key} open={open} onClose={close} />
        </Pressable>
      </Pressable>
    </Modal>
  )
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,.55)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#262D34', borderTopWidth: 1, borderColor: 'rgba(255,255,255,.12)', borderTopLeftRadius: 10, borderTopRightRadius: 10, padding: 16, paddingBottom: 28, gap: 12 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: '#F6F8F9', fontSize: 17, fontWeight: '600' },
  close: { color: '#A3ADB6', fontSize: 15, fontWeight: '500' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  mut: { color: '#A3ADB6', fontSize: 14 },
  small: { color: '#A3ADB6', fontSize: 12 },
  val: { color: '#F6F8F9', fontSize: 14, fontWeight: '600' },
  lbl: { color: '#A3ADB6', fontSize: 12 },
  input: { backgroundColor: '#1F252B', borderWidth: 1, borderColor: 'rgba(255,255,255,.12)', borderRadius: 10, color: '#F6F8F9', fontSize: 18, paddingHorizontal: 12, height: 48 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  max: { height: 48, minWidth: 64, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,.12)', backgroundColor: '#1F252B', alignItems: 'center', justifyContent: 'center' },
  maxText: { color: '#86DC57', fontSize: 15, fontWeight: '600' },
  btn: { height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: '#86DC57' },
  btnText: { color: '#10200A', fontSize: 16, fontWeight: '600' },
})
