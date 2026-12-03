// Scrubs secrets from user text before it reaches the LLM or a log (COPILOT-UI.md, "Limits and scrubbing").
// Precise on purpose: normal input, addresses and signatures survive.
import { createPrivateKey, createPublicKey } from "node:crypto";
import { wordlist } from "@scure/bip39/wordlists/english.js";

const BIP39 = new Set(wordlist);
const MNEMONIC_LENGTHS = [24, 21, 18, 15, 12];
const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const B58_MAP = new Map([...B58].map((c, i) => [c, i]));

export const REDACTED = "[removed: secret]";

export type ScrubResult = { text: string; found: Array<"mnemonic" | "secret_key" | "api_key"> };

export function base58Decode(s: string): Uint8Array | null {
  let n = 0n;
  for (const c of s) {
    const v = B58_MAP.get(c);
    if (v === undefined) return null;
    n = n * 58n + BigInt(v);
  }
  const bytes: number[] = [];
  while (n > 0n) {
    bytes.unshift(Number(n & 0xffn));
    n >>= 8n;
  }
  for (const c of s) {
    if (c !== "1") break;
    bytes.unshift(0);
  }
  return Uint8Array.from(bytes);
}

const PKCS8_ED25519_PREFIX = Buffer.from("302e020100300506032b657004220420", "hex");

/** True when 64 bytes are an ed25519 keypair: the last 32 bytes are the public key of the first 32. */
export function isSolanaKeypair(bytes: Uint8Array): boolean {
  if (bytes.length !== 64) return false;
  try {
    const priv = createPrivateKey({
      key: Buffer.concat([PKCS8_ED25519_PREFIX, Buffer.from(bytes.subarray(0, 32))]),
      format: "der",
      type: "pkcs8",
    });
    const spki = createPublicKey(priv).export({ format: "der", type: "spki" });
    const pub = spki.subarray(spki.length - 32);
    return Buffer.compare(pub, Buffer.from(bytes.subarray(32))) === 0;
  } catch {
    return false;
  }
}

function scrubMnemonics(text: string, found: ScrubResult["found"]): string {
  const tokens = text.split(/(\s+)/);
  const words: Array<{ idx: number; w: string }> = [];
  tokens.forEach((t, idx) => {
    if (!/^\s*$/.test(t)) words.push({ idx, w: t.toLowerCase().replace(/[.,;:!?"'()]/g, "") });
  });
  const kill = new Set<number>();
  let i = 0;
  while (i < words.length) {
    let run = 0;
    while (i + run < words.length && BIP39.has(words[i + run]!.w)) run++;
    const len = MNEMONIC_LENGTHS.find((l) => run >= l);
    if (len) {
      for (let k = 0; k < run; k++) kill.add(words[i + k]!.idx);
      found.push("mnemonic");
      i += run;
    } else {
      i += Math.max(run, 1);
    }
  }
  if (!kill.size) return text;
  let out = "";
  let inKill = false;
  tokens.forEach((t, idx) => {
    if (kill.has(idx)) {
      if (!inKill) out += REDACTED;
      inKill = true;
    } else if (inKill && /^\s+$/.test(t) && kill.has(idx + 1)) {
      // whitespace inside a killed run
    } else {
      inKill = false;
      out += t;
    }
  });
  return out;
}

function scrubKeypairs(text: string, found: ScrubResult["found"]): string {
  // JSON byte arrays, as in a Solana CLI keypair file.
  text = text.replace(/\[\s*\d{1,3}(?:\s*,\s*\d{1,3}){63}\s*\]/g, (m) => {
    const nums = m.slice(1, -1).split(",").map((x) => Number(x.trim()));
    if (nums.some((n) => n > 255)) return m;
    if (!isSolanaKeypair(Uint8Array.from(nums))) return m;
    found.push("secret_key");
    return REDACTED;
  });
  // Base58 strings long enough to hold 64 bytes (addresses are 32 bytes, about 44 characters).
  return text.replace(/\b[1-9A-HJ-NP-Za-km-z]{80,90}\b/g, (m) => {
    const bytes = base58Decode(m);
    if (!bytes || !isSolanaKeypair(bytes)) return m;
    found.push("secret_key");
    return REDACTED;
  });
}

function scrubApiKeys(text: string, found: ScrubResult["found"]): string {
  const patterns = [
    /\b(?:sk|pk|rk)-[A-Za-z0-9_-]{16,}\b/g,
    /\b(?:sk|bk|pk|rk|key|api|token|secret)_[A-Za-z0-9_-]{16,}\b/gi,
    /\b(?:api[_-]?key|secret|token|bearer)\s*[:=]\s*["']?[A-Za-z0-9_\-+/=.]{16,}["']?/gi,
    /\b(?:0x)?[a-f0-9]{64,}\b/gi,
  ];
  for (const re of patterns) {
    text = text.replace(re, () => {
      found.push("api_key");
      return REDACTED;
    });
  }
  return text;
}

export function scrub(input: string): ScrubResult {
  const found: ScrubResult["found"] = [];
  let text = scrubKeypairs(input, found);
  text = scrubMnemonics(text, found);
  text = scrubApiKeys(text, found);
  return { text, found };
}
