import { generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import { REDACTED, scrub } from "@/lib/scrub";

const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
function b58(bytes: Uint8Array): string {
  let n = 0n;
  for (const b of bytes) n = (n << 8n) | BigInt(b);
  let s = "";
  while (n > 0n) {
    s = B58[Number(n % 58n)] + s;
    n /= 58n;
  }
  for (const b of bytes) {
    if (b !== 0) break;
    s = "1" + s;
  }
  return s;
}

// A throwaway keypair generated for the test: never a real wallet.
function testKeypair(): Uint8Array {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const seed = privateKey.export({ format: "der", type: "pkcs8" }).subarray(-32);
  const pub = publicKey.export({ format: "der", type: "spki" }).subarray(-32);
  return Uint8Array.from([...seed, ...pub]);
}

describe("scrub", () => {
  it("removes a 12-word BIP39 mnemonic and keeps the rest", () => {
    const r = scrub("my words are abandon ability able about above absent absorb abstract absurd abuse access accident, thanks!");
    expect(r.found).toContain("mnemonic");
    expect(r.text).toContain(REDACTED);
    expect(r.text).not.toContain("abandon");
    expect(r.text).toContain("thanks!");
  });

  it("keeps ordinary English that happens to use BIP39 words", () => {
    const t = "I want to deposit about 100 USDC and keep a small buffer";
    expect(scrub(t).text).toBe(t);
  });

  it("removes a base58 Solana secret key", () => {
    const r = scrub(`key ${b58(testKeypair())} please`);
    expect(r.found).toContain("secret_key");
    expect(r.text).toBe(`key ${REDACTED} please`);
  });

  it("removes a JSON byte-array keypair", () => {
    const r = scrub(`[${[...testKeypair()].join(",")}]`);
    expect(r.text).toBe(REDACTED);
  });

  it("keeps a 64-byte signature that is not a keypair", () => {
    const sig = b58(Uint8Array.from({ length: 64 }, (_, i) => (i * 37 + 11) % 256));
    expect(scrub(`tx ${sig}`).text).toBe(`tx ${sig}`);
  });

  it("keeps a 32-byte address", () => {
    const addr = "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU";
    expect(scrub(`my wallet is ${addr}`).text).toBe(`my wallet is ${addr}`);
  });

  it("removes API-key-shaped strings", () => {
    const fake = "bk_" + "x".repeat(24);
    const r = scrub(`use ${fake} and sk-${"a".repeat(30)}`);
    expect(r.text).toBe(`use ${REDACTED} and ${REDACTED}`);
  });
});
