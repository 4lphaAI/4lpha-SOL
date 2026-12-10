// Secret check before a chat message leaves the phone (CLAUDE.md: a pasted seed phrase or private key is
// not read, not stored, not sent, and the user is told to move their funds). A port of the web's
// web/lib/copilot/scrub-core.ts and scrub-client.ts, with the same word list, patterns and warning.
// The phone has no ed25519 check, so every 64-byte value counts as a key, as the web does when the
// browser cannot run Ed25519: losing a pasted signature is cheaper than sending a key.

import { wordlist } from '@scure/bip39/wordlists/english'

const BIP39 = new Set(wordlist)
const MNEMONIC_MIN = 12
const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
const B58_MAP = new Map([...B58].map((c, i) => [c, i]))

export const REDACTED = '[removed: secret]'

/** The web chat's warning (web/lib/copilot/scrub-client.ts), word for word. */
export const SECRET_WARNING =
  'That looked like a seed phrase, private key or API key. It was removed and not sent. If it was a real seed phrase or private key, move your funds to a new wallet now. Sigma never needs it.'

function base58Decode(s: string): Uint8Array | null {
  let n = 0n
  for (const c of s) {
    const v = B58_MAP.get(c)
    if (v === undefined) return null
    n = n * 58n + BigInt(v)
  }
  const bytes: number[] = []
  while (n > 0n) {
    bytes.unshift(Number(n & 0xffn))
    n >>= 8n
  }
  for (const c of s) {
    if (c !== '1') break
    bytes.unshift(0)
  }
  return Uint8Array.from(bytes)
}

const JSON_KEYPAIR = /\[\s*\d{1,3}(?:\s*,\s*\d{1,3}){63}\s*\]/g
const B58_LONG = /\b[1-9A-HJ-NP-Za-km-z]{80,90}\b/g
// Between two words of a pasted phrase: spaces, newlines, commas, semicolons, list numbers, dashes,
// pipes, slashes, brackets, quotes and bullets. An apostrophe alone joins a contraction.
const SEPARATOR = /^[\s,;.:|/\\()[\]{}#\d"'`*•·-]+$/
const APOSTROPHE_ONLY = /^['’]$/

function scrubKeypairs(text: string, found: string[]): string {
  text = text.replace(JSON_KEYPAIR, (m) => {
    const nums = m.slice(1, -1).split(',').map((x) => Number(x.trim()))
    if (nums.some((n) => n > 255)) return m
    found.push('secret_key')
    return REDACTED
  })
  return text.replace(B58_LONG, (m) => {
    const bytes = base58Decode(m)
    if (!bytes || bytes.length !== 64) return m
    found.push('secret_key')
    return REDACTED
  })
}

function scrubMnemonics(text: string, found: string[]): string {
  const words = [...text.matchAll(/[A-Za-z]+/g)].map((m) => ({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length, w: m[0].toLowerCase() }))
  const spans: [number, number][] = []
  let i = 0
  while (i < words.length) {
    if (!BIP39.has(words[i].w)) {
      i++
      continue
    }
    let j = i
    while (j + 1 < words.length && BIP39.has(words[j + 1].w)) {
      const gap = text.slice(words[j].end, words[j + 1].start)
      if (!SEPARATOR.test(gap) || APOSTROPHE_ONLY.test(gap)) break
      j++
    }
    if (j - i + 1 >= MNEMONIC_MIN) {
      spans.push([words[i].start, words[j].end])
      found.push('mnemonic')
    }
    i = j + 1
  }
  if (!spans.length) return text
  let out = ''
  let at = 0
  for (const [s, e] of spans) {
    out += text.slice(at, s) + REDACTED
    at = e
  }
  return out + text.slice(at)
}

function scrubApiKeys(text: string, found: string[]): string {
  const patterns = [
    /\b(?:sk|pk|rk)-[A-Za-z0-9_-]{16,}\b/g,
    /\b(?:sk|bk|pk|rk|key|api|token|secret)_[A-Za-z0-9_-]{16,}\b/gi,
    /\b(?:api[_-]?key|secret|token|bearer)\s*[:=]\s*["']?[A-Za-z0-9_\-+/=.]{16,}["']?/gi,
    /\b(?:0x)?[a-f0-9]{64,}\b/gi,
  ]
  for (const re of patterns) {
    text = text.replace(re, () => {
      found.push('api_key')
      return REDACTED
    })
  }
  return text
}

export type Scrubbed = { text: string; found: boolean; sendable: boolean }

/**
 * The message with every secret replaced. `sendable` is false when nothing but the secret was typed;
 * otherwise the cleaned text may go to the server, as on the web.
 */
export function scrubMessage(input: string): Scrubbed {
  const found: string[] = []
  let text = scrubKeypairs(input, found)
  text = scrubMnemonics(text, found)
  text = scrubApiKeys(text, found)
  const rest = text.split(REDACTED).join('').replace(/[\s!-/:-@[-`{-~•·’]/g, '')
  return { text, found: found.length > 0, sendable: found.length === 0 || rest.length > 0 }
}
