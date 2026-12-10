// Fails when the app's copy of the web's owner-transaction checks differs from the web (docs/specs/mobile-owner-signing.md
// section 3). The checks run on the phone before the wallet is asked; a fix on the web must reach the app too.
// Run: node scripts/check-owner-port.mjs (from mobile/).
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const MOBILE = join(dirname(fileURLToPath(import.meta.url)), '..')
const WEB = join(MOBILE, '..', 'web')
const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n')
let failed = 0

// Whole files, byte for byte (their relative imports are the same in both places).
for (const f of ['message.ts', 'template.ts', 'swap.ts', 'flow.ts', 'types.ts']) {
  const a = read(join(MOBILE, 'src/live/owner', f))
  const b = read(join(WEB, 'lib/agent', f))
  if (a !== b) {
    failed++
    console.error(`differs: mobile/src/live/owner/${f} vs web/lib/agent/${f}`)
  }
}

// client.ts: each copied block must appear in the web file it came from.
const client = read(join(MOBILE, 'src/live/owner/client.ts'))
const blocks = [
  ['lib/manual/client.ts', "const LIGHTHOUSE = '", '/** Unsigned messages only'],
  ['lib/agent/client.ts', '/** What the server check needs', '/**\n * Asks the wallet to sign without sending'],
  ['lib/agent/client.ts', '/** The byte-for-byte comparison after the wallet', null],
  ['lib/manual/client.ts', 'export function signInText(', 'export async function walletLogin('],
  ['lib/manual/client.ts', 'export function equalBytes(', 'const b64 = '],
  ['lib/agent/phoenixSession.ts', "/** Phoenix's login message:", 'export interface PhoenixSessionApi'],
]
for (const [file, start, end] of blocks) {
  const web = read(join(WEB, file))
  const i = web.indexOf(start)
  const j = end === null ? web.length : web.indexOf(end, i)
  if (i < 0 || j < 0) {
    failed++
    console.error(`web anchor missing in web/${file}: ${start.slice(0, 50)}`)
    continue
  }
  const block = web.slice(i, j).trimEnd()
  if (!client.includes(block)) {
    failed++
    console.error(`client.ts block differs from web/${file}: ${start.slice(0, 50)}`)
  }
}

if (failed) {
  console.error(`owner port check: ${failed} difference(s)`)
  process.exit(1)
}
console.log(`owner port check: 5 files and ${blocks.length} client blocks match the web`)
