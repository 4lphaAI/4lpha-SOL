export function amount(n: number | null | undefined, signed = false) {
  if (n == null || !Number.isFinite(n)) return '--';
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: n !== 0 && Math.abs(n) < 0.01 ? 6 : 2,
    signDisplay: signed ? 'exceptZero' : 'auto' });
}
export const tone = (n: number | null | undefined) => n == null || !n ? undefined : n > 0 ? 'var(--profit)' : 'var(--loss)';
export const money = (n: number | null | undefined, signed = false) => n == null ? '--' : amount(n, signed) + ' USDC';
/** A percent with two decimals; a tiny non-zero value reads "<0.01" (with its sign) instead of six decimals. */
export function percent(n: number | null | undefined) {
  if (n == null || !Number.isFinite(n)) return '--';
  if (n !== 0 && Math.abs(n) < 0.01) return (n < 0 ? '-' : '+') + '<0.01';
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'exceptZero' });
}
/** Chart axis labels: one number of decimals for every gridline, picked from the gap between them. */
export function axisDecimals(step: number) {
  if (!Number.isFinite(step) || step <= 0) return 2;
  return Math.min(6, Math.max(2, Math.ceil(-Math.log10(step)) + 1));
}
export const axisLabel = (n: number, decimals: number) =>
  n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals, signDisplay: 'exceptZero' });
