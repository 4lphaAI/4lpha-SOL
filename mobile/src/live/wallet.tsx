// The user's own wallet through Mobile Wallet Adapter (Seeker wallet, Solflare, Phantom or Fake Wallet
// on the emulator). Sign-in signs a Sign In With Solana message: it connects and proves the address in
// one wallet prompt and moves nothing. No transaction is signed here (owner-signed orders are a
// full-chain item, CLAUDE.md). The prototype's class logic reaches the hook through a small bridge.

import {
  AccountRole,
  address,
  appendTransactionMessageInstruction,
  blockhash,
  compileTransaction,
  compressTransactionMessageUsingAddressLookupTables,
  createTransactionMessage,
  getAddressDecoder,
  getCompiledTransactionMessageDecoder,
  getTransactionDecoder,
  getTransactionEncoder,
  pipe,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
} from '@solana/kit'
import { type MobileWallet, SolanaMobileWalletAdapterProtocolErrorCode, transact } from '@solana-mobile/mobile-wallet-adapter-protocol'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { type AppIdentity, createSolanaMainnet, MobileWalletProvider, useMobileWallet } from '@wallet-ui/react-native-kit'
import React, { type ReactNode, useEffect } from 'react'
import { AppState, Linking, Platform } from 'react-native'

import { signInText, walletChangeReasons } from './owner/client'
import { decodeOwnerMessage, readComputeBudget } from './owner/message'
import { type OwnerPhase, phaseEnabled, SIGNING_OFF_TEXT } from './owner/switches'

// The wallet shows these while it asks the user; the real site, not a placeholder (a placeholder can
// read as phishing). The icon resolves against the uri.
const identity: AppIdentity = { name: '4LPHA', uri: 'https://sol.4lpha.tech', icon: 'icon.png' }
// Phoenix is mainnet only. Sign-in needs no RPC; the public endpoint is only the provider's default.
const cluster = createSolanaMainnet({ url: 'https://api.mainnet-beta.solana.com' })
const queryClient = new QueryClient()

type Wallet = ReturnType<typeof useMobileWallet>
let wallet: Wallet | null = null
const listeners = new Set<(address: string | null) => void>()
let lastAddress: string | null = null

function WalletBridge() {
  const w = useMobileWallet()
  useEffect(() => {
    wallet = w
    const address = w.account ? String(w.account.address) : null
    if (address !== lastAddress) {
      lastAddress = address
      listeners.forEach((l) => l(address))
    }
  }, [w])
  return null
}

export function WalletProvider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <MobileWalletProvider cluster={cluster} identity={identity}>
        <WalletBridge />
        {children}
      </MobileWalletProvider>
    </QueryClientProvider>
  )
}

/** Calls back with the authorized address when it changes (restored after a restart, or cleared). */
export function onWalletAddress(fn: (address: string | null) => void): () => void {
  listeners.add(fn)
  if (lastAddress) fn(lastAddress)
  return () => {
    listeners.delete(fn)
  }
}

export function shortAddress(a: string): string {
  return a.length > 10 ? a.slice(0, 4) + '…' + a.slice(-4) : a
}

function isCanceled(error: unknown): boolean {
  const code = error !== null && typeof error === 'object' && 'code' in error ? String((error as { code: unknown }).code) : ''
  const message = error instanceof Error ? error.message : ''
  return code === 'ERROR_ASSOCIATION_CANCELLED' || message.includes('CancellationException') || message.includes('Local association cancelled by user')
}

function noAnswer(error: unknown): boolean {
  // the native module rejects with the reason as the code or inside the message
  const code = error !== null && typeof error === 'object' && 'code' in error ? String((error as { code: unknown }).code) : ''
  const text = code + ' ' + (error instanceof Error ? error.message : '')
  return text.includes('Timed out waiting for local association') || text.includes('Scenario closed while connecting')
}

function errorText(error: unknown): string {
  if (error instanceof Error && error.message) return error.message
  if (error && typeof error === 'object' && 'message' in error) return String((error as { message: unknown }).message)
  if (typeof error === 'string' && error.trim()) return error
  return 'Unknown error occurred'
}

function nonce(): string {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'
  let s = ''
  for (let i = 0; i < 16; i++) s += abc[Math.floor(Math.random() * abc.length)]
  return s
}

export type SignInResult = { address: string; canceled?: undefined; error?: undefined } | { canceled: true; address?: undefined; error?: undefined } | { error: string; address?: undefined; canceled?: undefined }

/**
 * Connects the wallet and signs the sign-in message in one prompt. The nonce is made on the phone:
 * nothing on a server trusts this signature yet; verifying it with the plane (a session for the
 * user's own account) is the next step.
 */
export async function walletSignIn(): Promise<SignInResult> {
  if (!wallet) return { error: 'The wallet connection is not ready yet.' }
  const now = new Date()
  try {
    const out = await wallet.signIn({
      domain: 'sol.4lpha.tech',
      statement: 'Sign in to 4lpha SOL. This signs a message and moves no funds.',
      uri: 'https://sol.4lpha.tech',
      version: '1',
      chainId: wallet.chain,
      nonce: nonce(),
      issuedAt: now.toISOString(),
      expirationTime: new Date(now.getTime() + 10 * 60_000).toISOString(),
    })
    return { address: String(out.account.address) }
  } catch (e) {
    if (isCanceled(e)) return { canceled: true }
    return { error: errorText(e) }
  }
}

/**
 * The owner's signer, shared by the real wallet and Demo Mode (whose signer lives in ./demo).
 * signMessage signs bytes as the owner (sign-in messages); signTransaction signs a plane-built,
 * serialized transaction (wire bytes in, wire bytes out with the owner's signature).
 */
export interface OwnerSigner {
  kind: 'wallet' | 'demo'
  address: string
  /**
   * Signs the exact message bytes; resolves with the 64-byte signature. `guard` runs inside the wallet session right
   * before the wallet is asked and throws to stop (the caller's re-check of wallet, review round and deadline).
   */
  signMessage(message: Uint8Array, phase?: OwnerPhase, guard?: () => void): Promise<Uint8Array>
  /** Signs a plane-built serialized transaction without sending it; resolves with the raw signed wire. `guard` as above. */
  signTransaction(wire: Uint8Array, phase?: OwnerPhase, guard?: () => void): Promise<Uint8Array>
}

/**
 * The signed-in wallet as an OwnerSigner, or null when no wallet is authorized. Each call names the
 * phase of the flow that asks (docs/specs/mobile-owner-signing.md section 1) and refuses while that
 * phase's switch is off: owner signing is a full-chain item (CLAUDE.md) and stays off until audited.
 */
export function walletSigner(): OwnerSigner | null {
  const w = wallet
  const address = w?.account ? String(w.account.address) : null
  if (!w || !address) return null
  return {
    kind: 'wallet',
    address,
    signMessage: async (message, phase, guard) => {
      if (!phase || !phaseEnabled(phase)) throw new Error(SIGNING_OFF_TEXT)
      return mwaSignMessage(address, message, guard)
    },
    signTransaction: async (wire, phase, guard) => {
      if (!phase || !phaseEnabled(phase)) throw new Error(SIGNING_OFF_TEXT)
      return mwaSignTransaction(address, wire, guard)
    },
  }
}

// ---------- Mobile Wallet Adapter, protocol level (sign only) ----------
// The kit's own signTransactions decodes the signed wire into a Transaction; the owner checks need the
// exact bytes the wallet returned (spec section 5), so these call the protocol inside transact(),
// re-authorizing with the kit's stored token, and never sign-and-send.

const b64 = (bytes: Uint8Array) => {
  let s = ''
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]!)
  return btoa(s)
}
const unb64 = (s: string) => {
  const bin = atob(s)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}
const sameBytes = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((v, i) => v === b[i])

// A wallet may answer authorize with a new token; the kit's store still holds the one it issued, so the newest
// token seen here is used while the store's is unchanged.
let rotated: { from: string; to: string } | null = null

// A wallet session opened right after the previous one closed failed to connect on the emulator ("Scenario closed
// while connecting", 2026-12-10); sessions here keep a short gap.
let lastSessionEnd = 0
const SESSION_GAP_MS = 1500

// The wallet opens in front of this app, and Android cuts a background app's network (its sockets were destroyed on
// the API 36 emulator, 2026-12-10, so the sign-in request that followed the wallet's answer failed). Requests that
// follow a wallet session wait until this app is in front again, then a moment longer.
const FOREGROUND_WAIT_MS = 15_000
const FOREGROUND_SETTLE_MS = 500

async function untilForeground(): Promise<void> {
  if (AppState.currentState !== 'active') {
    await new Promise<void>((resolve) => {
      let timer: ReturnType<typeof setTimeout> | undefined
      const sub = AppState.addEventListener('change', (s) => {
        if (s === 'active') done()
      })
      function done() {
        clearTimeout(timer)
        sub.remove()
        resolve()
      }
      timer = setTimeout(done, FOREGROUND_WAIT_MS)
    })
  }
  await new Promise((r) => setTimeout(r, FOREGROUND_SETTLE_MS))
}

/** Opens the wallet, re-authorizes the stored session and requires the owner's account in it, still selected. */
async function withOwner<T>(owner: string, run: (mw: MobileWallet, account: string) => Promise<T>): Promise<T> {
  const w = wallet
  const stored = w?.store.$authToken.get()
  if (!w || !stored) throw new Error('Connect your wallet again.')
  const token = rotated && rotated.from === stored ? rotated.to : stored
  const wait = lastSessionEnd + SESSION_GAP_MS - Date.now()
  if (wait > 0) await new Promise((r) => setTimeout(r, wait))
  try {
    return await withOwnerSession(owner, token, stored, run)
  } catch (e) {
    // The wallet closed before it answered, or the user declined there (MWA -3, ERROR_NOT_SIGNED): nothing was signed.
    if (isCanceled(e)) throw new Error('The wallet was closed before it signed. Nothing was sent. If it keeps closing, open the wallet app once, then try again.')
    // The wallet never answered: Android 17's Battery Saver cut this app's loopback connection to Phantom (2026-12-14, spec revision 5)
    if (noAnswer(e)) throw new Error('The wallet did not answer. Nothing was sent. If Battery Saver is on, turn it off, then try again.')
    if (Number((e as { code?: unknown } | null)?.code) === SolanaMobileWalletAdapterProtocolErrorCode.ERROR_NOT_SIGNED)
      throw new Error('You declined in the wallet. Nothing was sent.')
    throw e
  } finally {
    await untilForeground()
    lastSessionEnd = Date.now()
  }
}

async function withOwnerSession<T>(owner: string, token: string, stored: string, run: (mw: MobileWallet, account: string) => Promise<T>): Promise<T> {
  return transact(async (mw) => {
    // MWA code -1, ERROR_AUTHORIZATION_FAILED: the wallet refused the stored token, or the user declined.
    const refused = (e: unknown) => Number((e as { code?: unknown } | null)?.code) === SolanaMobileWalletAdapterProtocolErrorCode.ERROR_AUTHORIZATION_FAILED
    let auth: Awaited<ReturnType<MobileWallet['authorize']>>
    try {
      auth = await mw.authorize({ identity, chain: 'solana:mainnet', auth_token: token })
    } catch (e) {
      if (!refused(e)) throw e
      // A wallet may refuse the stored token (Phantom did on 2026-12-10; Fake Wallet keeps no sessions between runs).
      // As the wallet kit does, ask for a fresh authorization in the same session; the owner checks below still apply.
      try {
        auth = await mw.authorize({ identity, chain: 'solana:mainnet' })
      } catch (e2) {
        if (refused(e2)) throw new Error('The wallet did not accept this session. Disconnect and connect your wallet again.')
        throw e2
      }
    }
    const account = auth.accounts.find((a) => getAddressDecoder().decode(unb64(a.address)) === owner)
    const selected = wallet?.account ? String(wallet.account.address) : null
    if (!account || selected !== owner) throw new Error('The wallet or request changed. Nothing was sent.')
    // kept only once the owner checks pass, so a fresh authorization for another account is never reused
    if (auth.auth_token && auth.auth_token !== token) rotated = { from: stored, to: auth.auth_token }
    return run(mw, account.address)
  })
}

async function mwaSignTransaction(owner: string, wire: Uint8Array, guard?: () => void): Promise<Uint8Array> {
  return withOwner(owner, async (mw) => {
    const caps = await mw.getCapabilities()
    // MWA 2: sign-only is an optional feature; MWA 1 wallets list no features and must offer it.
    const features = (caps as { features?: readonly string[] }).features
    if (Array.isArray(features) && !features.includes('solana:signTransactions')) throw new Error('This wallet cannot sign without sending. Nothing was sent.')
    const versions = (caps as { supported_transaction_versions?: readonly unknown[] }).supported_transaction_versions
    if (Array.isArray(versions) && !versions.includes(0)) throw new Error('This wallet cannot sign this transaction. Nothing was sent.')
    guard?.()
    const out = await mw.signTransactions({ payloads: [b64(wire)] })
    if (!out || !Array.isArray(out.signed_payloads) || out.signed_payloads.length !== 1) throw new Error('The wallet returned no signed transaction.')
    return unb64(out.signed_payloads[0]!)
  })
}

async function mwaSignMessage(owner: string, message: Uint8Array, guard?: () => void): Promise<Uint8Array> {
  return withOwner(owner, async (mw, account) => {
    guard?.()
    const out = await mw.signMessages({ addresses: [account], payloads: [b64(message)] })
    const signed = out && Array.isArray(out.signed_payloads) && out.signed_payloads.length === 1 ? unb64(out.signed_payloads[0]!) : null
    // The protocol returns the message with the signature appended; some wallets return the 64-byte signature alone
    // (Phantom did on 2026-12-10, and the Solana Mobile wallet adapter reads the last 64 bytes for that reason). Either
    // way the plane verifies the signature against this exact message before it accepts the sign-in.
    const appended = !!signed && signed.length === message.length + 64 && sameBytes(signed.subarray(0, message.length), message)
    const alone = !!signed && signed.length === 64
    if (__DEV__ && !appended && !alone) console.log(`[mwa] message payload refused: length=${signed ? signed.length : 'none'} message=${message.length}`)
    if (!signed || (!appended && !alone)) throw new Error('Wallet message changed.')
    return signed.slice(signed.length - 64)
  })
}

// ---------- development only: the Fake Wallet spike (spec section 9, steps 2 and 3) ----------
// Opened with mobile://?spike=mwa on a development build. Builds local transactions whose fee payer is
// the connected wallet, has the wallet sign them (never sent: the blockhash is a placeholder), and logs
// whether the raw signed wire keeps the message bytes and carries exactly one signature.
async function devRecentBlockhash(): Promise<{ blockhash: string; lastValidBlockHeight: bigint } | null> {
  try {
    const res = await fetch('https://api.mainnet-beta.solana.com', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getLatestBlockhash', params: [{ commitment: 'confirmed' }] }),
    })
    const v = ((await res.json()) as { result?: { value?: { blockhash?: unknown; lastValidBlockHeight?: unknown } } }).result?.value
    return v && typeof v.blockhash === 'string' && typeof v.lastValidBlockHeight === 'number' ? { blockhash: v.blockhash, lastValidBlockHeight: BigInt(v.lastValidBlockHeight) } : null
  } catch {
    return null
  }
}

async function devOwnerSpike() {
  if (!__DEV__) return
  // Emulator only: the spike skips the phase switches, so it must never ask a funded wallet on a phone to sign.
  const c = (Platform.constants ?? {}) as { Fingerprint?: string; Model?: string }
  const emulator = /generic|emulator|sdk_gphone/i.test(String(c.Fingerprint ?? '') + ' ' + String(c.Model ?? ''))
  if (Platform.OS !== 'android' || !emulator) return console.log('[spike] refused: emulator only')
  const owner = wallet?.account ? String(wallet.account.address) : null
  if (!owner) return console.log('[spike] no wallet connected')
  const payer = address(owner)
  const other = address('So11111111111111111111111111111111111111112')
  const transfer = { programAddress: address('11111111111111111111111111111111'), accounts: [{ address: payer, role: AccountRole.WRITABLE_SIGNER }, { address: other, role: AccountRole.WRITABLE }], data: Uint8Array.from([2, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0]) }
  const base = pipe(
    createTransactionMessage({ version: 0 }),
    (m) => setTransactionMessageFeePayer(payer, m),
    (m) => setTransactionMessageLifetimeUsingBlockhash({ blockhash: blockhash('11111111111111111111111111111111'), lastValidBlockHeight: 0n }, m),
    (m) => appendTransactionMessageInstruction(transfer, m),
  )
  const withAlt = compressTransactionMessageUsingAddressLookupTables(base, { [address('AddressLookupTab1e1111111111111111111111111')]: [other] })
  // Plane-built owner transactions carry both compute budget instructions and never a lookup table: this case shows
  // whether a wallet leaves those alone (Phantom added its own to the plain case on 2026-12-10).
  const budgetProgram = address('ComputeBudget111111111111111111111111111111')
  const withBudget = pipe(
    createTransactionMessage({ version: 0 }),
    (m) => setTransactionMessageFeePayer(payer, m),
    (m) => setTransactionMessageLifetimeUsingBlockhash({ blockhash: blockhash('11111111111111111111111111111111'), lastValidBlockHeight: 0n }, m),
    (m) => appendTransactionMessageInstruction({ programAddress: budgetProgram, data: Uint8Array.from([2, 0x40, 0x0d, 0x03, 0x00]) }, m),
    (m) => appendTransactionMessageInstruction({ programAddress: budgetProgram, data: Uint8Array.from([3, 0x10, 0x27, 0, 0, 0, 0, 0, 0]) }, m),
    (m) => appendTransactionMessageInstruction(transfer, m),
  )
  for (const [name, msg] of [['v0 with compute budget', withBudget], ['plain v0', base]] as const) {
    // a new wallet session right after the previous one closes can fail to connect: leave a moment between them
    await new Promise((r) => setTimeout(r, 1500))
    try {
      // A real wallet simulates before it signs, and adds its guard instructions only to a transaction that simulates:
      // a recent blockhash makes the transaction look real. It is still only signed, never sent.
      const recent = await devRecentBlockhash()
      const dated = recent ? setTransactionMessageLifetimeUsingBlockhash({ blockhash: blockhash(recent.blockhash), lastValidBlockHeight: recent.lastValidBlockHeight }, msg) : msg
      const wire = Uint8Array.from(getTransactionEncoder().encode(compileTransaction(dated)))
      const signed = await mwaSignTransaction(owner, wire)
      const a = getTransactionDecoder().decode(wire)
      const b = getTransactionDecoder().decode(signed)
      const keys = Object.keys(b.signatures)
      const same = sameBytes(Uint8Array.from(a.messageBytes), Uint8Array.from(b.messageBytes))
      console.log(`[spike] ${name}: blockhash=${recent ? 'recent' : 'placeholder'} sameMessage=${same} signatures=${keys.length} ownerSigned=${!!b.signatures[payer]} rawLen=${signed.length}/${wire.length}`)
      if (!same) {
        const m = getCompiledTransactionMessageDecoder().decode(Uint8Array.from(b.messageBytes))
        const ixs = 'instructions' in m ? m.instructions : []
        const programs = ixs.map((ix) => String(m.staticAccounts[ix.programAddressIndex] ?? 'lookup'))
        console.log(`[spike] ${name}: changed ${walletChangeReasons(a.messageBytes, b.messageBytes).join(', ') || 'bytes only'}; version=${String(m.version)} instructions=${ixs.length} programs=${programs.join(' ')}`)
      }
    } catch (e) {
      console.log(`[spike] ${name}: error ${errorText(e)}`)
    }
  }
  await new Promise((r) => setTimeout(r, 1500))
  try {
    const msg = new TextEncoder().encode('4lpha spike message, not a sign-in')
    const sig = await mwaSignMessage(owner, msg)
    console.log(`[spike] message: signatureLen=${sig.length}`)
  } catch (e) {
    console.log(`[spike] message: error ${errorText(e)}`)
  }
  // The ported web checks on Hermes (spec section 9, step 1): expected results written next to each case.
  const check = (name: string, ok: boolean) => console.log(`[spike] hermes ${name}: ${ok ? 'ok' : 'FAIL'}`)
  const throwsWith = (fn: () => unknown, text: string) => {
    try {
      fn()
      return false
    } catch (e) {
      return errorText(e).includes(text)
    }
  }
  try {
    const plain = compileTransaction(base)
    const d = decodeOwnerMessage(Uint8Array.from(plain.messageBytes))
    check('decode v0', d.feePayer === owner && d.instructions.length === 1 && d.lookupTables === 0)
    check('refuse lookup tables', throwsWith(() => decodeOwnerMessage(Uint8Array.from(compileTransaction(withAlt).messageBytes)), 'address lookup tables are not allowed'))
    const cb = address('ComputeBudget111111111111111111111111111111')
    const budget = pipe(
      base,
      (m) => appendTransactionMessageInstruction({ programAddress: cb, data: Uint8Array.from([2, 0x40, 0x0d, 0x03, 0x00]) }, m),
      (m) => appendTransactionMessageInstruction({ programAddress: cb, data: Uint8Array.from([3, 0x88, 0x13, 0, 0, 0, 0, 0, 0]) }, m),
    )
    const ins = decodeOwnerMessage(Uint8Array.from(compileTransaction(budget).messageBytes)).instructions
    const r = readComputeBudget([ins[1]!, ins[2]!])
    check('compute budget (getBigUint64)', r.unitLimit === 200_000 && r.unitPrice === 5000n)
    const now = new Date()
    const msgLines = (host: string) =>
      [host + ' wants you to sign in with your Solana account:', owner, '', 'Sign in to 4lpha SOL. This message authorizes no transactions.', '', 'URI: https://' + host, 'Version: 1', 'Chain ID: mainnet', 'Nonce: ' + '0123456789abcdef0123456789abcdef', 'Issued At: ' + now.toISOString(), 'Expiration Time: ' + new Date(now.getTime() + 600_000).toISOString()].join('\n')
    check('sign-in text', signInText(msgLines('sol.4lpha.tech'), owner, 'sol.4lpha.tech') && !signInText(msgLines('evil.example'), owner, 'sol.4lpha.tech'))
    const changed = pipe(base, (m) => appendTransactionMessageInstruction({ programAddress: address('L2TExMFKdjpN9kozasaurPirfHy9P8sbXoAN1qA3S95'), data: Uint8Array.from([1]) }, m))
    const reasons = walletChangeReasons(compileTransaction(base).messageBytes, compileTransaction(changed).messageBytes)
    check('wallet change reasons', reasons.length === 1 && reasons[0] === 'Lighthouse')
  } catch (e) {
    console.log(`[spike] hermes checks: error ${errorText(e)}`)
  }
}
if (__DEV__) {
  const onUrl = (url: string | null | undefined) => {
    if (url && url.includes('spike=mwa')) setTimeout(() => void devOwnerSpike(), 1500)
  }
  Linking.getInitialURL().then(onUrl).catch(() => {})
  Linking.addEventListener('url', ({ url }) => onUrl(url))
}

export async function walletSignOut(): Promise<void> {
  try {
    await wallet?.disconnect()
  } catch {
    // already disconnected, or the wallet app is gone: the app forgets the address either way
  }
}
