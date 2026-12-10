// Fast en-US number text. On Android, Hermes runs toLocaleString and Intl through Java, which made
// each screen refresh spend most of its time formatting numbers. groupFixed returns the same text as
// x.toLocaleString('en-US', { minimumFractionDigits: minDp, maximumFractionDigits: maxDp }) for numbers
// below 1e21: like Intl it rounds the shortest decimal form of the number half away from zero
// (1.005 -> 1.01, where toFixed gives 1.00). NaN and Infinity come back as 'NaN', 'Infinity' and
// '-Infinity', which the screens turn into --.

// abs >= 0; the digits of abs rounded to dp places, without grouping
function fixedShortest(abs: number, dp: number): string {
  let s = String(abs)
  const e = s.indexOf('e')
  if (e >= 0) {
    const exp = Number(s.slice(e + 1))
    if (exp > 0) return abs.toFixed(dp)
    // below 1e-6 String gives 5e-7: write it out as 0.0000005
    s = '0.' + '0'.repeat(-exp - 1) + s.slice(0, e).replace('.', '')
  }
  const dot = s.indexOf('.')
  const ip = dot < 0 ? s : s.slice(0, dot)
  const fp = dot < 0 ? '' : s.slice(dot + 1)
  if (fp.length <= dp) return dp ? ip + '.' + fp.padEnd(dp, '0') : ip
  const d = (ip + fp.slice(0, dp)).split('')
  if (fp.charCodeAt(dp) >= 53) {
    let i = d.length - 1
    for (; i >= 0; i--) {
      if (d[i] !== '9') {
        d[i] = String.fromCharCode(d[i].charCodeAt(0) + 1)
        break
      }
      d[i] = '0'
    }
    if (i < 0) d.unshift('1')
  }
  const intLen = d.length - dp
  return dp ? d.slice(0, intLen).join('') + '.' + d.slice(intLen).join('') : d.join('')
}

export function groupFixed(x: number, minDp: number, maxDp: number): string {
  if (!Number.isFinite(x)) return String(x)
  const s = fixedShortest(Math.abs(x), maxDp)
  const dot = s.indexOf('.')
  const int = dot < 0 ? s : s.slice(0, dot)
  let frac = dot < 0 ? '' : s.slice(dot + 1)
  while (frac.length > minDp && frac.endsWith('0')) frac = frac.slice(0, -1)
  return (x < 0 ? '-' : '') + int.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (frac ? '.' + frac : '')
}
