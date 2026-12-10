// Checks src/live/format.ts against toLocaleString (V8 Intl, what the web shows) on fixed and random values.
// Run: node scripts/check-format.mts
import { groupFixed } from '../src/live/format.ts'
let bad = 0
let n = 0
const check = (x: number, min: number, max: number) => {
  n++
  const want = x.toLocaleString('en-US', { minimumFractionDigits: min, maximumFractionDigits: max })
  const got = groupFixed(x, min, max)
  if (want !== got && !(Object.is(x, -0))) {
    bad++
    if (bad <= 15) console.log('DIFF', x, min, max, JSON.stringify(want), JSON.stringify(got))
  }
}
const specials = [0, 1, -1, 0.5, 1.005, 2.675, 1.45, 999.995, 1000, 1234.5678, -1234.5678, 0.0001, -0.0001, 123456789.987654, 61.86, 50720, 0.10104, 1e15, 9.999, 0.125, 0.375, 2.5, 3.5, -2.5]
for (const x of specials) for (let d = 0; d <= 6; d++) { check(x, d, d); check(x, 0, d); check(x, 2, Math.max(2, d)) }
for (let i = 0; i < 200000; i++) {
  const mag = Math.pow(10, Math.floor(Math.random() * 12) - 5)
  const x = (Math.random() - 0.3) * mag
  const d = Math.floor(Math.random() * 7)
  check(x, d, d)
  if (i % 3 === 0) check(x, Math.min(d, 2), Math.max(d, 4))
  // values on a rounding edge
  const e = Math.round(x * Math.pow(10, d + 1)) / Math.pow(10, d + 1)
  check(e, d, d)
}
console.log(`checked ${n}, differences ${bad}`)
if (bad) process.exit(1)
