// Creates burner keys for the live gates, if missing: .gates/owner.local.json, .gates/agent.local.json and
// .gates/fee-payer.local.json (64-byte Solana keypair JSON arrays, gitignored by *.local*). Never overwrites a
// file and never prints a secret: only the public addresses, as lines to paste into .env for dry runs.
//
// These are burner wallets for gates G2 to G7: fund the owner with at most 20 USDC plus a little SOL, the fee
// payer with a little SOL. The real product's owner is the user's Solflare wallet and the agent is a Privy
// server wallet (G6 tests Privy separately).
//
// Usage: npm run gate:keys
import { generateKeyPairSync } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { getBase58Decoder } from '@solana/kit';
import { REPO_ROOT } from './lib/gate.mjs';

const dir = join(REPO_ROOT, '.gates');
mkdirSync(dir, { recursive: true });
const b58 = getBase58Decoder();

for (const [name, env] of [['owner', 'OWNER'], ['agent', 'AGENT'], ['fee-payer', 'FEE_PAYER']]) {
  const file = join(dir, `${name}.local.json`);
  let pub;
  if (existsSync(file)) {
    let bytes;
    try {
      bytes = Uint8Array.from(JSON.parse(readFileSync(file, 'utf8')));
    } catch {
      // Never let a JSON parse error echo part of the file: it holds key bytes.
      console.error(`.gates/${name}.local.json is not a valid keypair file; move it away and run again`);
      process.exitCode = 1;
      continue;
    }
    if (bytes.length !== 64) {
      bytes.fill(0);
      console.error(`.gates/${name}.local.json is not a 64-byte keypair; move it away and run again`);
      process.exitCode = 1;
      continue;
    }
    pub = bytes.slice(32, 64); // the public half only
    bytes.fill(0);
  } else {
    const { privateKey, publicKey } = generateKeyPairSync('ed25519');
    const seed = Buffer.from(privateKey.export({ format: 'jwk' }).d, 'base64url');
    pub = Buffer.from(publicKey.export({ format: 'jwk' }).x, 'base64url');
    writeFileSync(file, JSON.stringify([...seed, ...pub]), { mode: 0o600 });
    seed.fill(0);
  }
  console.log(`GATE_${env}_ADDRESS=${b58.decode(pub)}`);
}
console.error('\nKey files are in .gates/ (never commit, never share). Paste the lines above into .env for dry runs.');
