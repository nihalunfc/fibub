// Bond price and yield to maturity for a bond bought on a coupon date (accrued interest left out).
export type Bond = { face: number; couponPct: number; years: number; freq: number };

export function priceFromYield(b: Bond, ytmPct: number): number {
  const n = Math.round(b.years * b.freq);
  const y = ytmPct / 100 / b.freq;
  const c = (b.face * b.couponPct) / 100 / b.freq;
  if (n <= 0) return NaN;
  if (b.couponPct === 0) return b.face / Math.pow(1 + y, n);
  if (y === 0) return c * n + b.face;
  return (c * (1 - Math.pow(1 + y, -n))) / y + b.face / Math.pow(1 + y, n);
}

// Yield to maturity (yearly, in %) by bisection: price falls as yield rises.
export function ytmFromPrice(b: Bond, price: number): number {
  if (!(price > 0)) return NaN;
  let lo = -0.99 * b.freq, hi = 10 * b.freq;
  const f = (yy: number) => priceFromYield(b, yy * 100) - price;
  // bounds in terms of yearly yield (decimal)
  lo = -0.5; hi = 5;
  if (f(lo) < 0 || f(hi) > 0) return NaN;
  for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
  return ((lo + hi) / 2) * 100;
}

export const currentYield = (b: Bond, price: number) => ((b.face * b.couponPct) / 100 / price) * 100;

// Macaulay duration in years and modified duration.
export function duration(b: Bond, ytmPct: number): { macaulay: number; modified: number } {
  const n = Math.round(b.years * b.freq), y = ytmPct / 100 / b.freq, c = (b.face * b.couponPct) / 100 / b.freq;
  let pv = 0, w = 0;
  for (let k = 1; k <= n; k++) { const cf = c + (k === n ? b.face : 0), d = cf / Math.pow(1 + y, k); pv += d; w += (k / b.freq) * d; }
  const mac = w / pv;
  return { macaulay: mac, modified: mac / (1 + y) };
}
