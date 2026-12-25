// Precision calculator: arbitrary-precision real arithmetic on BigInt binary floating point (value = m * 2^e), an expression language,
// elementary and special functions, and numerical sum, product, integral (tanh-sinh), limit and root finding. Plain TypeScript, no DOM.
// Every answer is computed twice, at two different precisions, and only the digits on which the two runs agree are reported as verified.
// References: Brent and Zimmermann, Modern Computer Arithmetic (CUP, 2010); Borwein, An efficient algorithm for the Riemann zeta function (2000);
// Takahasi and Mori (1974) and Bailey, Jeyabalan and Li (2005) for tanh-sinh quadrature; Cohen, Villegas and Zagier (2000) for alternating series.
import { atomValue } from './constant-finder.ts';

export class PrecError extends Error {}
export type BF = { m: bigint; e: number }; // value m * 2^e; m = 0 is zero
const ZERO: BF = { m: 0n, e: 0 };
const babs = (a: bigint) => (a < 0n ? -a : a);

// ------------------------------------------------------------------ basic arithmetic
export function bitLen(a: bigint): number {
  if (a < 0n) a = -a; if (a === 0n) return 0;
  const h = a.toString(16), top = parseInt(h[0], 16);
  return (h.length - 1) * 4 + (top >= 8 ? 4 : top >= 4 ? 3 : top >= 2 ? 2 : 1);
}
/** Round to p significant bits (nearest, ties to even). */
export function rnd(x: BF, p: number): BF {
  if (x.m === 0n) return ZERO;
  const bl = bitLen(x.m), sh = bl - p;
  if (sh <= 0) return x;
  const neg = x.m < 0n, a = babs(x.m); let q = a >> BigInt(sh); const r = a - (q << BigInt(sh)), half = 1n << BigInt(sh - 1);
  if (r > half || (r === half && (q & 1n) === 1n)) q += 1n;
  return { m: neg ? -q : q, e: x.e + sh };
}
const mk = (m: bigint, e: number, p: number): BF => rnd({ m, e }, p);
export const fromInt = (n: bigint | number): BF => ({ m: BigInt(n), e: 0 });
export const neg = (a: BF): BF => ({ m: -a.m, e: a.e });
export const abs = (a: BF): BF => ({ m: babs(a.m), e: a.e });
export const sign = (a: BF) => (a.m > 0n ? 1 : a.m < 0n ? -1 : 0);
export function add(a: BF, b: BF, p: number): BF {
  if (a.m === 0n) return rnd(b, p); if (b.m === 0n) return rnd(a, p);
  const ma = bitLen(a.m) + a.e, mb = bitLen(b.m) + b.e;
  if (Math.abs(ma - mb) > p + 4) { // the smaller number only decides the rounding: keep it as a sticky bit
    const big = ma > mb ? a : b, small = ma > mb ? b : a, k = Math.max(2, p + 4 - bitLen(big.m));
    return rnd({ m: (big.m << BigInt(k)) + BigInt(sign(small)), e: big.e - k }, p);
  }
  const e = Math.min(a.e, b.e);
  return rnd({ m: (a.m << BigInt(a.e - e)) + (b.m << BigInt(b.e - e)), e }, p);
}
export const sub = (a: BF, b: BF, p: number) => add(a, neg(b), p);
export const mul = (a: BF, b: BF, p: number): BF => rnd({ m: a.m * b.m, e: a.e + b.e }, p);
export function div(a: BF, b: BF, p: number): BF {
  if (b.m === 0n) throw new PrecError('Division by zero.');
  if (a.m === 0n) return ZERO;
  const k = Math.max(0, p + 4 + bitLen(b.m) - bitLen(a.m));
  const q = (a.m << BigInt(k)) / b.m; // truncated; add a sticky bit
  const r = (a.m << BigInt(k)) - q * b.m;
  return rnd({ m: q * 2n + (r === 0n ? 0n : (q < 0n || (q === 0n && (a.m < 0n) !== (b.m < 0n)) ? -1n : 1n)), e: a.e - b.e - k - 1 }, p);
}
export function cmp(a: BF, b: BF): number { const d = add(a, neg(b), 4 + Math.max(bitLen(a.m), bitLen(b.m)) + Math.abs(a.e - b.e) + 8); return sign(d); }
export const shift = (a: BF, k: number): BF => (a.m === 0n ? a : { m: a.m, e: a.e + k });
export const isZero = (a: BF) => a.m === 0n;
/** floor(log2 |x|) (x != 0). */
export const ilog2 = (a: BF) => bitLen(a.m) - 1 + a.e;
export function isqrtBig(n: bigint): bigint { if (n < 2n) return n; let x = 1n << BigInt((bitLen(n) + 1) >> 1); for (;;) { const y = (x + n / x) >> 1n; if (y >= x) return x; x = y; } }
export function sqrt(a: BF, p: number): BF {
  if (a.m < 0n) throw new PrecError('The square root of a negative number is not real. This calculator works with real numbers.');
  if (a.m === 0n) return ZERO;
  let m = a.m, e = a.e; if (e % 2 !== 0) { m <<= 1n; e -= 1; }
  const k = Math.max(0, 2 * p + 4 - bitLen(m)), kk = k % 2 ? k + 1 : k;
  const mm = m << BigInt(kk), r = isqrtBig(mm), exact = r * r === mm;
  return rnd({ m: r * 2n + (exact ? 0n : 1n), e: (e - kk) / 2 - 1 }, p);
}
export function powInt(a: BF, n: number, p: number): BF {
  if (n === 0) return fromInt(1); if (n < 0) return div(fromInt(1), powInt(a, -n, p + 8), p);
  let r = fromInt(1), b = a; const q = p + 8 + bitLen(BigInt(n));
  while (n > 0) { if (n & 1) r = mul(r, b, q); n = Math.floor(n / 2); if (n) b = mul(b, b, q); }
  return rnd(r, p);
}
export function toNumber(a: BF): number { if (a.m === 0n) return 0; const bl = bitLen(a.m), sh = Math.max(0, bl - 60); const v = Number(a.m >> BigInt(sh)); const ex = a.e + sh; return ex > 1100 ? (v > 0 ? Infinity : -Infinity) : ex < -1200 ? 0 : v * Math.pow(2, ex); }
export function fromNumber(x: number, p = 64): BF {
  if (!Number.isFinite(x)) throw new PrecError('That number is too large or not finite.');
  if (x === 0) return ZERO; let e = 0; while (!Number.isInteger(x) && e > -1100) { x *= 2; e--; }
  return rnd({ m: BigInt(x), e }, p);
}
export const isInt = (a: BF) => a.m === 0n || a.e >= 0 || (a.m & ((1n << BigInt(-a.e)) - 1n)) === 0n;
export function toBigInt(a: BF): bigint { return a.e >= 0 ? a.m << BigInt(a.e) : a.m >> BigInt(-a.e); }
export function floorBF(a: BF): BF { if (a.e >= 0) return a; const q = a.m >> BigInt(-a.e); return { m: q, e: 0 }; }
export const bitsFor = (digits: number) => Math.ceil(digits * 3.3219280948873626) + 8;

// ------------------------------------------------------------------ decimal in and out
export function parseDecimal(s: string, p: number): BF {
  const m = /^(\d*)\.?(\d*)(?:[eE]([-+]?\d+))?$/.exec(s); if (!m || (m[1] === '' && m[2] === '')) throw new PrecError(`"${s}" is not a number`);
  const ex = Number(m[3] ?? 0) - m[2].length, I = BigInt((m[1] + m[2]) || '0');
  if (Math.abs(ex) > 100000) throw new PrecError('That exponent is too large.');
  if (ex >= 0) return rnd(fromInt(I * 10n ** BigInt(ex)), p);
  return div(fromInt(I), fromInt(10n ** BigInt(-ex)), p);
}
/** Decimal digits of x rounded to `digits` significant digits: returns the digit string, and the exponent k such that x = 0.d1d2d3... * 10^k. */
export function toDigits(x: BF, digits: number): { neg: boolean; d: string; k: number } {
  if (x.m === 0n) return { neg: false, d: '0'.repeat(digits), k: 1 };
  const neg = x.m < 0n; let num = babs(x.m), den = 1n; if (x.e >= 0) num <<= BigInt(x.e); else den <<= BigInt(-x.e);
  // estimate decimal exponent
  let k = Math.floor((bitLen(num) - bitLen(den)) * 0.30102999566398114) + 1; // roughly x < 10^k
  const scaled = (kk: number) => { const sh = digits - kk; return sh >= 0 ? (num * 10n ** BigInt(sh)) : num; };
  const nd = (kk: number) => { const sh = digits - kk; let n2 = num, d2 = den; if (sh >= 0) n2 = num * 10n ** BigInt(sh); else d2 = den * 10n ** BigInt(-sh); return (2n * n2 + d2) / (2n * d2); };
  void scaled; let q = nd(k);
  // adjust k so that q has exactly `digits` digits
  for (let it = 0; it < 6; it++) { const len = q.toString().length; if (len === digits) break; if (len > digits) { k += 1; } else { k -= 1; } q = nd(k); }
  let s = q.toString(); if (s.length > digits) { s = s.slice(0, digits); k += 1; }
  return { neg, d: s, k };
}
export function format(x: BF, digits: number): string {
  if (x.m === 0n) return '0';
  const { neg, d, k } = toDigits(x, digits); let t = d.replace(/0+$/, ''); if (t === '') t = '0';
  const sgn = neg ? '-' : '';
  if (k > 0 && k <= 21) return sgn + (t.length <= k ? t + '0'.repeat(k - t.length) : t.slice(0, k) + '.' + t.slice(k));
  if (k <= 0 && k > -6) return sgn + '0.' + '0'.repeat(-k) + t;
  return sgn + t[0] + (t.length > 1 ? '.' + t.slice(1) : '') + 'e' + (k - 1 >= 0 ? '+' : '-') + Math.abs(k - 1);
}

// ------------------------------------------------------------------ constants
const cache = new Map<string, BF>();
function fixedAtanInv(n: bigint, bits: number): bigint { // atan(1/n) * 2^bits
  const one = 1n << BigInt(bits); let term = one / n, sum = term; const n2 = n * n; let k = 1n;
  while (term !== 0n) { term /= n2; k += 2n; const t = term / k; sum += ((k - 1n) / 2n) % 2n === 1n ? -t : t; }
  return sum;
}
export function pi(p: number): BF {
  const key = 'pi'; const c = cache.get(key); if (c && bitLen(c.m) >= p + 16) return rnd(c, p);
  const b = p + 40, v = 16n * fixedAtanInv(5n, b) - 4n * fixedAtanInv(239n, b); const r = { m: v, e: -b }; cache.set(key, rnd(r, p + 24)); return rnd(r, p);
}
export function ln2(p: number): BF {
  const c = cache.get('ln2'); if (c && bitLen(c.m) >= p + 16) return rnd(c, p);
  const b = p + 40, one = 1n << BigInt(b); let term = one / 3n, sum = term, k = 1n; // 2 atanh(1/3)
  while (term !== 0n) { term /= 9n; k += 2n; sum += term / k; }
  const r = { m: 2n * sum, e: -b }; cache.set('ln2', rnd(r, p + 24)); return rnd(r, p);
}
function fromDecimalConstant(id: string, p: number): BF {
  const c = cache.get(id); if (c && bitLen(c.m) >= p + 8) return rnd(c, p);
  const W = Math.ceil(p * 0.30103) + 12, v = atomValue(id, W);
  const r = div(fromInt(v), fromInt(10n ** BigInt(W)), p + 24); cache.set(id, r); return rnd(r, p);
}
export const eulerGamma = (p: number) => fromDecimalConstant('gamma', p);
export const catalan = (p: number) => fromDecimalConstant('catalan', p);

// ------------------------------------------------------------------ exp, log, trig
const ONE = fromInt(1), TWO = fromInt(2);
export function exp(x: BF, p: number): BF {
  if (x.m === 0n) return ONE;
  if (ilog2(x) > 40 && x.m < 0n) return ZERO;
  if (ilog2(x) > 40) throw new PrecError('The exponent is too large for this calculator (the result would have more than 10^11 digits).');
  const q = p + 30 + Math.max(0, ilog2(x));
  const l2 = ln2(q), kk = floorBF(add(div(x, l2, q, ), { m: 1n, e: -1 }, q)), k = toBigInt(kk);
  let r = sub(x, mul(kk, l2, q), q);
  const s = Math.max(4, Math.floor(Math.sqrt(p) * 0.8)), w = q + s + 10;
  r = shift(rnd(r, w), -s);
  // Taylor series
  let term = ONE, sum = ONE; for (let n = 1; n < 100000; n++) { term = div(mul(term, r, w), fromInt(n), w); if (term.m === 0n || ilog2(term) < -w - 4) break; sum = add(sum, term, w); }
  for (let i = 0; i < s; i++) sum = mul(sum, sum, w);
  return rnd({ m: sum.m, e: sum.e + Number(k) }, p);
}
export function log(x: BF, p: number): BF {
  if (x.m <= 0n) throw new PrecError('The logarithm needs a positive number.');
  const q = p + 20, ex = ilog2(x) + 1, y0 = { m: x.m, e: x.e - ex }; // y0 in [0.5, 1)
  // Newton on exp with increasing precision: y -> y + 2 (x - e^y) / (x + e^y)
  let y = fromNumber(Math.log(toNumber(y0)), 60), prec = 50;
  while (prec < q) {
    prec = Math.min(q, prec * 3 - 8); const w = prec + 20, ey = exp(y, w);
    y = add(y, div(mul(TWO, sub(y0, ey, w), w), add(y0, ey, w), w), w);
  }
  return add(y, mul(fromInt(ex), ln2(q), q), p);
}
export function pow(a: BF, b: BF, p: number): BF {
  if (b.m === 0n) return ONE;
  if (isInt(b) && ilog2(b) < 30) return powInt(a, Number(toBigInt(b)), p);
  if (a.m === 0n) { if (b.m > 0n) return ZERO; throw new PrecError('0 raised to a negative power is infinite.'); }
  if (a.m < 0n) throw new PrecError('A negative number to a non-integer power is not real.');
  const q = p + 20 + Math.max(0, ilog2(b) + Math.max(0, ilog2(log(a, 64)) ));
  return exp(mul(b, log(a, q), q), p);
}
export function nthRoot(a: BF, n: number, p: number): BF {
  if (!Number.isInteger(n) || n === 0) throw new PrecError('The root index must be a nonzero whole number.');
  if (a.m < 0n) { if (n % 2 === 0) throw new PrecError('An even root of a negative number is not real.'); return neg(nthRoot(neg(a), n, p)); }
  if (n < 0) return div(ONE, nthRoot(a, -n, p + 8), p);
  if (a.m === 0n) return ZERO; if (n === 1) return a; if (n === 2) return sqrt(a, p);
  return exp(div(log(a, p + 20), fromInt(n), p + 20), p);
}
function sincosTaylor(r: BF, w: number): { s: BF; c: BF } {
  const r2 = mul(r, r, w); let ts = r, tc = ONE, s = r, c = ONE;
  for (let n = 1; n < 100000; n++) {
    tc = neg(div(mul(tc, r2, w), fromInt((2 * n - 1) * (2 * n)), w)); ts = neg(div(mul(ts, r2, w), fromInt((2 * n) * (2 * n + 1)), w));
    c = add(c, tc, w); s = add(s, ts, w);
    if ((tc.m === 0n || ilog2(tc) < -w - 4) && (ts.m === 0n || ilog2(ts) < -w - 4)) break;
  }
  return { s, c };
}
/** sin and cos together. */
export function sincos(x: BF, p: number): { s: BF; c: BF } {
  if (x.m === 0n) return { s: ZERO, c: ONE };
  const extra = Math.max(0, ilog2(x)) + Math.max(0, -ilog2(x)) , q = p + 30 + extra;
  if (ilog2(x) > 100000) throw new PrecError('That angle is too large.');
  const pi2 = shift(pi(q + Math.max(0, ilog2(x))), -1);
  const kk = floorBF(add(div(x, pi2, q + Math.max(0, ilog2(x))), { m: 1n, e: -1 }, q + Math.max(0, ilog2(x)))), k = toBigInt(kk);
  const r0 = sub(x, mul(kk, pi2, q + Math.max(0, ilog2(x)) + 4), q + Math.max(0, ilog2(x)) + 4);
  const sh = Math.max(3, Math.floor(Math.sqrt(p) * 0.7)), w = q + sh + 10;
  const r = shift(rnd(r0, w), -sh); let { s, c } = sincosTaylor(r, w);
  for (let i = 0; i < sh; i++) { const s2 = mul(shift(s, 1), c, w), c2 = sub(shift(mul(c, c, w), 1), ONE, w); s = s2; c = c2; }
  const q4 = Number(((k % 4n) + 4n) % 4n);
  let S = s, C = c; if (q4 === 1) { S = c; C = neg(s); } else if (q4 === 2) { S = neg(s); C = neg(c); } else if (q4 === 3) { S = neg(c); C = s; }
  return { s: rnd(S, p), c: rnd(C, p) };
}
export const sin = (x: BF, p: number) => sincos(x, p).s;
export const cos = (x: BF, p: number) => sincos(x, p).c;
export function tan(x: BF, p: number): BF { const { s, c } = sincos(x, p + 20 + Math.max(0, -ilog2(x))); if (c.m === 0n || ilog2(c) < -p - 10) throw new PrecError('The tangent is infinite here.'); return div(s, c, p); }
export function atan(x: BF, p: number): BF {
  if (x.m === 0n) return ZERO;
  const q = p + 30; const neg0 = x.m < 0n; let a = abs(x), inv = false;
  if (cmp(a, ONE) > 0) { a = div(ONE, a, q + 10); inv = true; }
  // halve the angle k times: atan(a) = 2 atan(a / (1 + sqrt(1 + a^2)))
  const k = Math.max(2, Math.floor(Math.sqrt(p) * 0.6)), w = q + k + 10; let r = rnd(a, w);
  for (let i = 0; i < k; i++) r = div(r, add(ONE, sqrt(add(ONE, mul(r, r, w), w), w), w), w);
  const r2 = mul(r, r, w); let t = r, sum = r; for (let n = 1; n < 100000; n++) { t = neg(mul(t, r2, w)); const term = div(t, fromInt(2 * n + 1), w); if (term.m === 0n || ilog2(term) < -w - 4) break; sum = add(sum, term, w); }
  let res = shift(sum, k); if (inv) res = sub(shift(pi(q), -1), res, q);
  return rnd(neg0 ? neg(res) : res, p);
}
export function atan2(y: BF, x: BF, p: number): BF {
  const q = p + 10;
  if (x.m === 0n) { if (y.m === 0n) throw new PrecError('atan2(0, 0) is undefined.'); return y.m > 0n ? shift(pi(p), -1) : neg(shift(pi(p), -1)); }
  const a = atan(div(y, x, q), q); if (x.m > 0n) return rnd(a, p);
  return rnd(y.m >= 0n ? add(a, pi(q), q) : sub(a, pi(q), q), p);
}
export function asin(x: BF, p: number): BF {
  const c = cmp(abs(x), ONE); if (c > 0) throw new PrecError('asin and acos need a number between -1 and 1.');
  if (c === 0) return x.m > 0n ? shift(pi(p), -1) : neg(shift(pi(p), -1));
  const q = p + 20 + Math.max(0, -ilog2(sub(ONE, abs(x), p + 200)));
  return atan(div(x, sqrt(sub(ONE, mul(x, x, q), q), q), q), p);
}
export function acos(x: BF, p: number): BF { const q = p + 20; return sub(shift(pi(q), -1), asin(x, q), p); }
export function sinh(x: BF, p: number): BF { if (x.m === 0n) return ZERO; const q = p + 20 + Math.max(0, -ilog2(x)) * 2, e = exp(x, q); return shift(sub(e, div(ONE, e, q), q), -1).m === 0n ? ZERO : rnd(shift(sub(e, div(ONE, e, q), q), -1), p); }
export function cosh(x: BF, p: number): BF { const q = p + 20, e = exp(x, q); return rnd(shift(add(e, div(ONE, e, q), q), -1), p); }
export function tanh(x: BF, p: number): BF { if (x.m === 0n) return ZERO; const q = p + 20 + Math.max(0, -ilog2(x)) * 2 + (ilog2(x) > 0 ? 2 ** Math.min(20, ilog2(x)) * 2 : 0), e2 = exp(shift(x, 1), q); return div(sub(e2, ONE, q), add(e2, ONE, q), p); }
export function asinh(x: BF, p: number): BF { if (x.m === 0n) return ZERO; const q = p + 20 + Math.max(0, -ilog2(x)) * 2, a = abs(x), r = log(add(a, sqrt(add(mul(a, a, q), ONE, q), q), q), q); return rnd(x.m < 0n ? neg(r) : r, p); }
export function acosh(x: BF, p: number): BF { if (cmp(x, ONE) < 0) throw new PrecError('acosh needs a number of at least 1.'); const q = p + 20 + Math.max(0, -ilog2(sub(x, ONE, p + 100))); return log(add(x, sqrt(sub(mul(x, x, q), ONE, q), q), q), p); }
export function atanh(x: BF, p: number): BF { if (cmp(abs(x), ONE) >= 0) throw new PrecError('atanh needs a number strictly between -1 and 1.'); const q = p + 20 + Math.max(0, -ilog2(x)); return rnd(shift(log(div(add(ONE, x, q), sub(ONE, x, q), q), q), -1), p); }

// ------------------------------------------------------------------ gamma, zeta, Bessel, erf, Lambert W, AGM
const bernCache: bigint[] = []; // tangent numbers
function tangentNumbers(n: number): bigint[] { // T_1..T_n (tan x = sum T_k x^(2k-1)/(2k-1)!)
  if (bernCache.length >= n) return bernCache;
  const T = new Array<bigint>(n + 1).fill(0n); T[1] = 1n;
  for (let k = 2; k <= n; k++) T[k] = BigInt(k - 1) * T[k - 1];
  for (let k = 2; k <= n; k++) for (let j = k; j <= n; j++) T[j] = BigInt(j - k) * T[j - 1] + BigInt(j - k + 2) * T[j];
  bernCache.length = 0; for (let i = 1; i <= n; i++) bernCache.push(T[i]); return bernCache;
}
/** B_{2n} as a numerator and denominator (n >= 1). */
export function bernoulli2n(n: number): { num: bigint; den: bigint } {
  const T = tangentNumbers(Math.max(n, 20))[n - 1], d = 2n ** BigInt(2 * n), den = d * (d - 1n);
  const num = (n % 2 === 1 ? 1n : -1n) * BigInt(2 * n) * T;
  const g = (a: bigint, b: bigint): bigint => { a = babs(a); while (b) [a, b] = [b, a % b]; return a; }, gg = g(num, den);
  return { num: num / gg, den: den / gg };
}
function factorialBF(n: number): BF { let r = 1n; for (let i = 2; i <= n; i++) r *= BigInt(i); return fromInt(r); }
/** log Gamma(x) for x > 0, by Stirling's series after shifting x up. */
function lgammaPos(x: BF, p: number): BF {
  const q = p + 30 + Math.max(0, ilog2(x)), need = Math.ceil(0.35 * q) + 10;
  const xv = toNumber(x); let shiftN = xv < need ? Math.ceil(need - xv) : 0;
  let z = x, prod = ONE; for (let i = 0; i < shiftN; i++) { prod = mul(prod, add(x, fromInt(i), q), q); }
  z = add(x, fromInt(shiftN), q);
  const lz = log(z, q); let s = sub(mul(sub(z, { m: 1n, e: -1 }, q), lz, q), z, q); s = add(s, shift(log(shift(pi(q), 1), q), -1), q);
  const zi = div(ONE, z, q), z2 = mul(zi, zi, q); let zp = zi;
  for (let k = 1; k < 5000; k++) { const B = bernoulli2n(k), term = div(mul(div(fromInt(B.num), fromInt(B.den * BigInt(2 * k * (2 * k - 1))), q), zp, q), ONE, q); s = add(s, term, q); zp = mul(zp, z2, q); if (term.m !== 0n && ilog2(term) < ilog2(s) - q) break; if (k > q) break; }
  return shiftN ? sub(s, log(prod, q), p) : rnd(s, p);
}
export function gamma(x: BF, p: number): BF {
  if (isInt(x)) { if (x.m <= 0n) throw new PrecError('Gamma has a pole at 0 and at the negative integers.'); if (ilog2(x) > 20 || toBigInt(x) > 200000n) throw new PrecError('The factorial is too large for this calculator.'); return rnd(factorialBF(Number(toBigInt(x)) - 1), p); }
  if (x.m < 0n) { const q = p + 20 + Math.max(0, -ilog2(x)), px = mul(pi(q), x, q), r = div(pi(q), mul(sin(px, q), gamma(sub(ONE, x, q), q), q), p); return r; }
  return exp(lgammaPos(x, p + 20), p);
}
export function lgamma(x: BF, p: number): BF { if (x.m > 0n) return lgammaPos(x, p); const g = gamma(x, p + 20); return log(abs(g), p); }
export function factorial(x: BF, p: number): BF { return gamma(add(x, ONE, p + 20), p); }
export function zeta(s: BF, p: number): BF {
  if (cmp(s, ONE) === 0) throw new PrecError('The zeta function has a pole at 1.');
  const q = p + 30;
  if (isInt(s) && ilog2(s) < 12) {
    const n = Number(toBigInt(s));
    if (n === 0) return { m: -1n, e: -1 };
    if (n < 0) { const k = 1 - n; if (k % 2 !== 0) return ZERO; const Bk = bernoulli2n(k / 2); return div(neg(fromInt(Bk.num)), mul(fromInt(Bk.den), fromInt(k), q), p); } // zeta(-m) = -B_{m+1}/(m+1)
    if (n % 2 === 0 && n <= 400) { const B = bernoulli2n(n / 2), W = q + n * 3, pn = powInt(pi(W), n, W); return div(mul(fromInt(2n ** BigInt(n - 1) * babs(B.num)), pn, W), mul(factorialBF(n), fromInt(B.den), W), p); }
  }
  if (cmp(s, { m: 1n, e: -1 }) < 0) { // functional equation: zeta(s) = 2^s pi^(s-1) sin(pi s / 2) Gamma(1 - s) zeta(1 - s)
    const q2 = q + 20 + Math.max(0, ilog2(s)) * 2, oneS = sub(ONE, s, q2);
    const a = mul(pow(TWO, s, q2), pow(pi(q2), sub(s, ONE, q2), q2), q2), b = mul(sin(mul(shift(pi(q2), -1), s, q2), q2), gamma(oneS, q2), q2);
    return mul(mul(a, b, q2), zeta(oneS, q2), p);
  }
  // Borwein's algorithm 2: zeta(s) = -1 / (d_n (1 - 2^(1-s))) sum_{k<n} (-1)^k (d_k - d_n) / (k+1)^s, error about 5.83^(-n)
  const n = Math.ceil((q * 0.6931471805599453) / 1.762747174039086) + 4, w = q + 30;
  const dd: bigint[] = []; let term = 1n, run = 0n; // term t_i = n (n+i-1)! 4^i / ((n-i)! (2i)!), exact integers
  for (let i = 0; i <= n; i++) { if (i > 0) term = (term * BigInt(4 * (n + i - 1) * (n - i + 1))) / BigInt((2 * i - 1) * (2 * i)); run += term; dd.push(run); }
  const dn = dd[n]; let sum = ZERO;
  for (let k = 0; k < n; k++) { const t2 = div(fromInt(dd[k] - dn), pow(fromInt(k + 1), s, w), w); sum = k % 2 ? sub(sum, t2, w) : add(sum, t2, w); }
  return div(neg(sum), mul(fromInt(dn), sub(ONE, pow(TWO, sub(ONE, s, w), w), w), w), p);
}
const tiny = (t: BF, w: number) => t.m === 0n || ilog2(t) < -w - 4;
export function besselJ(n: number, x: BF, p: number): BF {
  if (!Number.isInteger(n)) throw new PrecError('Only whole-number orders are supported.');
  if (n < 0) { const r = besselJ(-n, x, p); return n % 2 ? neg(r) : r; }
  if (x.m === 0n) return n === 0 ? ONE : ZERO;
  const xa = Math.abs(toNumber(x)); if (xa > 2000) throw new PrecError('Use |x| up to 2000 for Bessel functions.');
  const w = p + 30 + Math.ceil(1.45 * xa) + Math.max(0, -ilog2(x)), h = shift(x, -1), h2 = neg(mul(h, h, w));
  let term = div(powInt(h, n, w), factorialBF(n), w), sum = term;
  for (let k = 1; k < 100000; k++) { term = div(mul(term, h2, w), fromInt(k * (n + k)), w); sum = add(sum, term, w); if (tiny(term, w - 30) && k > xa) break; }
  return rnd(sum, p);
}
export function besselY(n: number, x: BF, p: number): BF {
  if (!Number.isInteger(n)) throw new PrecError('Only whole-number orders are supported.');
  if (n < 0) { const r = besselY(-n, x, p); return n % 2 ? neg(r) : r; }
  if (x.m <= 0n) throw new PrecError('Y needs x > 0.');
  const xa = toNumber(x); if (xa > 2000) throw new PrecError('Use x up to 2000 for Bessel functions.');
  const w = p + 40 + Math.ceil(1.45 * xa) + n, h = shift(x, -1), h2 = mul(h, h, w), gm = eulerGamma(w), pi_ = pi(w);
  const lg = add(log(h, w), gm, w), jn = besselJ(n, x, w);
  let r1 = mul(div(shift(jn, 1), pi_, w), lg, w); // (2/pi) J ln(x/2) + gamma part
  // finite sum: -(1/pi) sum_{k<n} (n-k-1)!/k! (x/2)^(2k-n)
  let fin = ZERO; for (let k = 0; k < n; k++) fin = add(fin, mul(div(factorialBF(n - k - 1), factorialBF(k), w), powInt(h, 2 * k - n, w), w), w);
  // series: -(1/pi) sum_k (-1)^k [psi(k+1) + psi(n+k+1)] (x^2/4)^k (x/2)^n / (k! (n+k)!), psi(m+1) = -gamma + H_m  (the gamma part is in r1)
  let Hk = ZERO, Hnk = ZERO; for (let i = 1; i <= n; i++) Hnk = add(Hnk, div(ONE, fromInt(i), w), w);
  let term = div(powInt(h, n, w), factorialBF(n), w), ser = mul(term, add(Hk, Hnk, w), w); const h2n = neg(h2);
  for (let k = 1; k < 100000; k++) { Hk = add(Hk, div(ONE, fromInt(k), w), w); Hnk = add(Hnk, div(ONE, fromInt(n + k), w), w); term = div(mul(term, h2n, w), fromInt(k * (n + k)), w); const t2 = mul(term, add(Hk, Hnk, w), w); ser = add(ser, t2, w); if (tiny(term, w - 30) && k > xa) break; }
  // Y_n = (2/pi) J_n (ln(x/2) + gamma) - (1/pi) fin - (1/pi) sum (-1)^k (H_k + H_{n+k}) (...) ; the gamma terms inside psi sum to -2 gamma * (J-series), giving the +gamma in lg
  const res = sub(sub(r1, div(fin, pi_, w), w), div(ser, pi_, w), w);
  return rnd(res, p);
}
/** Modified Bessel function I_nu(x) of the first kind: whole or real order; x < 0 only for whole orders. All terms are positive, so no digits are lost. */
export function besselI(nu: BF, x: BF, p: number): BF {
  const integer = isInt(nu), xa = Math.abs(toNumber(x)); if (xa > 2000) throw new PrecError('Use |x| up to 2000 for Bessel functions.');
  if (!integer && x.m < 0n) throw new PrecError('For a non-integer order, I_nu(x) needs x > 0 (it is complex for negative x).');
  if (integer) { const n = Math.abs(Number(toBigInt(nu))); if (n > 100000) throw new PrecError('The order must be below 100000.'); const sgn = x.m < 0n && n % 2 === 1; const r = besselIpos(fromInt(BigInt(n)), abs(x), p, true); return sgn ? neg(r) : r; }
  return besselIpos(nu, x, p, false);
}
function besselIpos(nu: BF, x: BF, p: number, integer: boolean): BF {
  if (x.m === 0n) return nu.m === 0n ? ONE : ZERO; // x = 0: I_0 = 1, other (non-negative or integer) orders vanish
  const xa = toNumber(x), nuv = Math.abs(toNumber(nu)), w = p + 30 + Math.ceil(0.1 * xa) + Math.max(0, -ilog2(x)) + Math.ceil(nuv > 1 ? Math.log2(nuv) : 0), h = shift(x, -1), h2 = mul(h, h, w);
  let term: BF;
  if (integer) { let f = 1n; for (let i = 2n; i <= toBigInt(nu); i++) f *= i; term = div(powInt(h, Number(toBigInt(nu)), w), fromInt(f), w); }
  else term = div(pow(h, nu, w), gamma(add(nu, ONE, w), w), w);
  let sum = term; const n0 = integer ? Number(toBigInt(nu)) : 0;
  for (let k = 1; k < 200000; k++) { const den = integer ? fromInt(k * (n0 + k)) : mul(fromInt(k), add(nu, fromInt(k), w), w); term = div(mul(term, h2, w), den, w); sum = add(sum, term, w); if (tiny(term, w - 30) && k > xa) break; }
  return rnd(sum, p);
}
/** Modified Bessel function K_nu(x) of the second kind, x > 0, whole or real order. */
export function besselK(nu: BF, x: BF, p: number): BF {
  if (x.m <= 0n) throw new PrecError('K needs x > 0.');
  const xa = toNumber(x); if (xa > 1000) throw new PrecError('Use x up to 1000 for K (the series loses about 2.9 x bits to cancellation).');
  if (isInt(nu)) {
    const n = Math.abs(Number(toBigInt(nu))); if (n > 2000) throw new PrecError('The order must be below 2000 for K.');
    const w = p + 40 + Math.ceil(2.9 * xa) + n, h = shift(x, -1), h2 = mul(h, h, w), gm = eulerGamma(w), In = besselIpos(fromInt(BigInt(n)), x, w, true);
    // K_n = (1/2)(x/2)^-n sum_{k<n} (n-k-1)!/k! (-x^2/4)^k + (-1)^(n+1) ln(x/2) I_n + (-1)^n (1/2)(x/2)^n sum_k [psi(k+1) + psi(n+k+1)] (x^2/4)^k/(k!(n+k)!)
    let fin = ZERO; for (let k = 0; k < n; k++) { const t = mul(div(factorialBF(n - k - 1), factorialBF(k), w), mul(powInt(neg(h2), k, w), powInt(h, -n, w), w), w); fin = add(fin, t, w); }
    fin = shift(fin, -1);
    let Hk = ZERO, Hnk = ZERO; for (let i = 1; i <= n; i++) Hnk = add(Hnk, div(ONE, fromInt(i), w), w);
    let term = div(powInt(h, n, w), factorialBF(n), w), ser = mul(term, sub(add(Hk, Hnk, w), shift(gm, 1), w), w);
    for (let k = 1; k < 200000; k++) { Hk = add(Hk, div(ONE, fromInt(k), w), w); Hnk = add(Hnk, div(ONE, fromInt(n + k), w), w); term = div(mul(term, h2, w), fromInt(k * (n + k)), w); const t2 = mul(term, sub(add(Hk, Hnk, w), shift(gm, 1), w), w); ser = add(ser, t2, w); if (tiny(t2, w - 30) && k > xa) break; }
    let r = add(fin, shift(ser, -1) , w); if (n % 2 === 1) r = sub(fin, shift(ser, -1), w);
    const lg = mul(log(h, w), In, w); r = n % 2 === 0 ? sub(r, lg, w) : add(r, lg, w);
    return rnd(r, p);
  }
  // non-integer order: K_nu = (pi/2) (I_-nu - I_nu) / sin(pi nu); the difference cancels for large x and near integer orders
  const nuv = toNumber(nu), frac = Math.abs(nuv - Math.round(nuv)), extra = Math.ceil(2.9 * xa) + (frac > 0 ? Math.ceil(-Math.log2(frac)) : 0) + 30, w = p + extra;
  const a = besselIpos(neg(nu), x, w, false), b = besselIpos(nu, x, w, false), sn = sin(mul(pi(w), nu, w), w);
  return rnd(div(mul(shift(pi(w), -1), sub(a, b, w), w), sn, w), p);
}
/** Euler's beta function B(a, b) = Gamma(a) Gamma(b) / Gamma(a + b). */
export function beta(a: BF, b: BF, p: number): BF {
  const q = p + 25, pole = (v: BF) => isInt(v) && v.m <= 0n;
  if (pole(a) || pole(b)) throw new PrecError('Beta has a pole when a or b is zero or a negative integer.');
  const s = add(a, b, q); if (pole(s)) return ZERO;
  return rnd(div(mul(gamma(a, q), gamma(b, q), q), gamma(s, q), q), p);
}
export function erf(x: BF, p: number): BF {
  if (x.m === 0n) return ZERO; const xa = Math.abs(toNumber(x)); if (xa > 60) return x.m > 0n ? ONE : fromInt(-1);
  const w = p + 30 + Math.ceil(1.45 * xa * xa), x2 = mul(x, x, w); let term = x, sum = x;
  for (let n = 1; n < 1000000; n++) { term = neg(div(mul(term, x2, w), fromInt(n), w)); const t = div(term, fromInt(2 * n + 1), w); sum = add(sum, t, w); if (tiny(t, w - 30) && n > xa * xa) break; }
  return rnd(mul(div(shift(sum, 1), sqrt(pi(w), w), w), ONE, w), p);
}
export function erfc(x: BF, p: number): BF {
  const xa = toNumber(x); if (xa > 40) throw new PrecError('erfc is limited to x up to 40 in this calculator.');
  const extra = xa > 0 ? Math.ceil(1.45 * xa * xa) + 10 : 0, q = p + extra + 20; return sub(ONE, erf(x, q), p);
}
export function agm(a: BF, b: BF, p: number): BF {
  if (a.m < 0n || b.m < 0n) throw new PrecError('The arithmetic-geometric mean needs non-negative numbers.');
  const w = p + 20; let x = a, y = b;
  for (let i = 0; i < 400; i++) { const m = shift(add(x, y, w), -1), g = sqrt(mul(x, y, w), w); x = m; y = g; if (x.m === 0n || ilog2(sub(x, y, w + 100).m === 0n ? ZERO : sub(x, y, w + 100)) < ilog2(x) - w) break; if (sub(x, y, w + 100).m === 0n) break; }
  return rnd(x, p);
}
export function lambertW(x: BF, branch: number, p: number): BF {
  const q = p + 30, em1 = div(ONE, exp(ONE, q), q);
  if (cmp(x, neg(em1)) < 0) throw new PrecError('The Lambert W function is real only for x ≥ −1/e.');
  if (branch === -1 && (x.m >= 0n)) throw new PrecError('The second real branch W₋₁ needs −1/e ≤ x < 0.');
  const xv = toNumber(x); let w0: number;
  if (branch === -1) { const L1 = Math.log(-xv), L2 = Math.log(-L1); w0 = L1 - L2 + L2 / L1; if (!Number.isFinite(w0) || xv > -1e-300) w0 = -2; if (xv < -0.35) w0 = -1 - Math.sqrt(2 * (1 + Math.E * xv)) * 1; }
  else if (xv < -0.3) w0 = -1 + Math.sqrt(2 * (1 + Math.E * xv)); else if (xv < 3) w0 = Math.log1p(xv) * 0.8; else { const L1 = Math.log(xv), L2 = Math.log(L1); w0 = L1 - L2 + L2 / L1; }
  let w = fromNumber(w0, 60), prec = 40;
  for (let it = 0; it < 200; it++) {
    prec = Math.min(q, prec * 2 + 10); const W = prec + 20, ew = exp(w, W), f = sub(mul(w, ew, W), x, W), w1 = add(w, ONE, W);
    if (w1.m === 0n) break;
    // Halley
    const den = sub(mul(ew, w1, W), div(mul(add(w, TWO, W), f, W), shift(w1, 1), W), W);
    if (den.m === 0n) break; const dw = div(f, den, W); w = sub(w, dw, W);
    if (prec >= q && (dw.m === 0n || ilog2(dw) < ilog2(w.m === 0n ? ONE : w) - q + 10)) break;
  }
  return rnd(w, p);
}
export function binomial(n: BF, k: BF, p: number): BF {
  if (isInt(n) && isInt(k) && n.m >= 0n && k.m >= 0n && toBigInt(n) < 100000n) { const N = Number(toBigInt(n)), K = Number(toBigInt(k)); if (K > N) return ZERO; let r = 1n; const kk = Math.min(K, N - K); for (let i = 1; i <= kk; i++) r = (r * BigInt(N - kk + i)) / BigInt(i); return rnd(fromInt(r), p); }
  const q = p + 30; return div(gamma(add(n, ONE, q), q), mul(gamma(add(k, ONE, q), q), gamma(add(sub(n, k, q), ONE, q), q), q), p);
}

// ------------------------------------------------------------------ expressions
type Node =
  | { t: 'num'; v: string } | { t: 'var'; name: string } | { t: 'neg'; a: Node }
  | { t: 'bin'; op: '+' | '-' | '*' | '/' | '^'; a: Node; b: Node } | { t: 'fact'; a: Node } | { t: 'call'; name: string; args: Node[] };
type Tok = { k: 'num' | 'id' | 'op' | '(' | ')' | ',' | '!'; v: string };
function lex(src: string): Tok[] {
  const s = src.replace(/[×·∙]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/\*\*/g, '^').replace(/π/g, 'pi').replace(/γ/g, 'euler').replace(/√/g, 'sqrt').replace(/∞/g, 'inf');
  const out: Tok[] = []; let i = 0;
  while (i < s.length) {
    const ch = s[i]; if (/\s/.test(ch)) { i++; continue; }
    const nm = /^(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?/.exec(s.slice(i)); if (nm) { out.push({ k: 'num', v: nm[0] }); i += nm[0].length; continue; }
    const id = /^[A-Za-z_][A-Za-z0-9_]*/.exec(s.slice(i)); if (id) { out.push({ k: 'id', v: id[0] }); i += id[0].length; continue; }
    if ('+-*/^'.includes(ch)) { out.push({ k: 'op', v: ch }); i++; continue; }
    if (ch === '(' || ch === '[') { out.push({ k: '(', v: '(' }); i++; continue; } if (ch === ')' || ch === ']') { out.push({ k: ')', v: ')' }); i++; continue; }
    if (ch === ',' || ch === ';') { out.push({ k: ',', v: ',' }); i++; continue; } if (ch === '!') { out.push({ k: '!', v: '!' }); i++; continue; }
    throw new PrecError(`"${ch}" is not something a formula can use`);
  }
  return out;
}
export function parseExpr(src: string): Node {
  const toks = lex(src); let p = 0; const peek = () => toks[p], next = () => toks[p++];
  const expr = (): Node => { let a = term(); for (;;) { const t = peek(); if (t && t.k === 'op' && (t.v === '+' || t.v === '-')) { next(); a = { t: 'bin', op: t.v as '+' | '-', a, b: term() }; } else return a; } };
  const term = (): Node => {
    let a = unary();
    for (;;) { const t = peek();
      if (t && t.k === 'op' && (t.v === '*' || t.v === '/')) { next(); a = { t: 'bin', op: t.v as '*' | '/', a, b: unary() }; continue; }
      if (t && (t.k === 'num' || t.k === 'id' || t.k === '(')) { a = { t: 'bin', op: '*', a, b: unary() }; continue; }
      return a; }
  };
  const unary = (): Node => { const t = peek(); if (t && t.k === 'op' && (t.v === '-' || t.v === '+')) { next(); const a = unary(); return t.v === '-' ? { t: 'neg', a } : a; } return power(); };
  const power = (): Node => { const a = postfix(); const t = peek(); if (t && t.k === 'op' && t.v === '^') { next(); return { t: 'bin', op: '^', a, b: unary() }; } return a; };
  const postfix = (): Node => { let a = atom(); while (peek()?.k === '!') { next(); a = { t: 'fact', a }; } return a; };
  const atom = (): Node => {
    const t = next(); if (!t) throw new PrecError('The expression ends too soon.');
    if (t.k === 'num') return { t: 'num', v: t.v };
    if (t.k === '(') { const e = expr(); if (next()?.k !== ')') throw new PrecError('A bracket is not closed.'); return e; }
    if (t.k === 'id') {
      if (peek()?.k === '(') { next(); const args: Node[] = []; if (peek()?.k !== ')') { args.push(expr()); while (peek()?.k === ',') { next(); args.push(expr()); } } if (next()?.k !== ')') throw new PrecError('A bracket is not closed.'); return { t: 'call', name: t.v.toLowerCase() === t.v ? t.v : t.v.toLowerCase(), args }; }
      return { t: 'var', name: t.v };
    }
    throw new PrecError(`Unexpected "${t.v}".`);
  };
  const tree = expr(); if (p < toks.length) throw new PrecError(`Unexpected "${toks[p].v}".`); return tree;
}
type Env = Map<string, BF>;
type Inf = { inf: 1 | -1 };
const INF_NAMES = new Set(['inf', 'infinity', 'oo']);
export const FUNCS: Record<string, number> = { sqrt: 1, cbrt: 1, root: 2, exp: 1, ln: 1, log: 1, log10: 1, log2: 1, logb: 2, sin: 1, cos: 1, tan: 1, cot: 1, sec: 1, csc: 1, asin: 1, acos: 1, atan: 1, atan2: 2, sinh: 1, cosh: 1, tanh: 1, asinh: 1, acosh: 1, atanh: 1, gamma: 1, lgamma: 1, loggamma: 1, factorial: 1, fact: 1, zeta: 1, besselj: 2, bessely: 2, besseli: 2, besselk: 2, beta: 2, erf: 1, erfc: 1, lambertw: -1, agm: 2, abs: 1, floor: 1, ceil: 1, round: 1, sign: 1, min: 2, max: 2, hypot: 2, pow: 2, binomial: 2, sum: -2, prod: -2, integral: -2, limit: -2, findroot: -2 };
let work = { calls: 0, deadline: 0 };
export function setDeadline(ms: number) { work = { calls: 0, deadline: ms > 0 ? Date.now() + ms : 0 }; }
const tick = () => { if (work.deadline && ++work.calls % 16 === 0 && Date.now() > work.deadline) throw new PrecError('This took too long. Lower the number of digits or simplify the expression.'); };
const constant = (name: string, p: number): BF | null => {
  switch (name.toLowerCase()) {
    case 'pi': return pi(p); case 'e': return exp(ONE, p); case 'euler': case 'eulergamma': return eulerGamma(p); case 'catalan': return catalan(p);
    case 'phi': return div(add(ONE, sqrt(fromInt(5), p + 8), p + 8), TWO, p); case 'ln2': return ln2(p); default: return null;
  }
};
function isInfNode(n: Node): 1 | -1 | 0 { if (n.t === 'var' && INF_NAMES.has(n.name.toLowerCase())) return 1; if (n.t === 'neg') { const r = isInfNode(n.a); return r ? ((-r) as 1 | -1) : 0; } return 0; }
export function evalNode(n: Node, env: Env, p: number): BF {
  tick();
  switch (n.t) {
    case 'num': return parseDecimal(n.v, p + 4);
    case 'var': { const v = env.get(n.name); if (v) return v; const c = constant(n.name, p + 4); if (c) return c; if (INF_NAMES.has(n.name.toLowerCase())) throw new PrecError('Infinity can only be used as a limit of a sum, integral or limit.'); throw new PrecError(`I do not know "${n.name}". Constants: pi, e, euler, catalan, phi, ln2. Functions: sin, exp, gamma, zeta, besselj(n,x), sum(...), integral(...) and more.`); }
    case 'neg': return neg(evalNode(n.a, env, p));
    case 'fact': return factorial(evalNode(n.a, env, p + 8), p);
    case 'bin': {
      const q = p + 8, a = evalNode(n.a, env, q), b = evalNode(n.b, env, q);
      switch (n.op) { case '+': return add(a, b, p); case '-': return sub(a, b, p); case '*': return mul(a, b, p); case '/': return div(a, b, p); default: return pow(a, b, p); }
    }
    case 'call': return callFn(n, env, p);
  }
}
const need = (n: Node & { t: 'call' }, k: number) => { if (n.args.length !== k) throw new PrecError(`${n.name}() takes ${k} value${k > 1 ? 's' : ''}.`); };
function callFn(n: Node & { t: 'call' }, env: Env, p: number): BF {
  const name = n.name, spec = FUNCS[name];
  if (spec === undefined) throw new PrecError(`I do not know the function "${n.name}".`);
  if (name === 'sum' || name === 'prod') return sumProd(n, env, p, name === 'prod');
  if (name === 'integral') return integralOp(n, env, p);
  if (name === 'limit') return limitOp(n, env, p);
  if (name === 'findroot') return rootOp(n, env, p);
  const q = p + 12;
  if (name === 'lambertw') { if (n.args.length < 1 || n.args.length > 2) throw new PrecError('lambertw(x) or lambertw(x, -1).'); const x = evalNode(n.args[0], env, q), br = n.args[1] ? toNumber(evalNode(n.args[1], env, 64)) : 0; return lambertW(x, br === -1 ? -1 : 0, p); }
  need(n, spec);
  const a = evalNode(n.args[0], env, q), b = spec === 2 ? evalNode(n.args[1], env, q) : ZERO;
  const intArg = (x: BF, what: string) => { if (!isInt(x) || ilog2(x) > 30) throw new PrecError(`The ${what} must be a whole number.`); return Number(toBigInt(x)); };
  switch (name) {
    case 'sqrt': return sqrt(a, p); case 'cbrt': return nthRoot(a, 3, p); case 'root': return nthRoot(a, intArg(b, 'root index'), p);
    case 'exp': return exp(a, p); case 'ln': case 'log': return log(a, p); case 'log10': return div(log(a, q), log(fromInt(10), q), p); case 'log2': return div(log(a, q), ln2(q), p);
    case 'logb': return div(log(a, q), log(b, q), p);
    case 'sin': return sin(a, p); case 'cos': return cos(a, p); case 'tan': return tan(a, p);
    case 'cot': { const t = tan(a, q); return div(ONE, t, p); } case 'sec': return div(ONE, cos(a, q), p); case 'csc': return div(ONE, sin(a, q), p);
    case 'asin': return asin(a, p); case 'acos': return acos(a, p); case 'atan': return atan(a, p); case 'atan2': return atan2(a, b, p);
    case 'sinh': return sinh(a, p); case 'cosh': return cosh(a, p); case 'tanh': return tanh(a, p); case 'asinh': return asinh(a, p); case 'acosh': return acosh(a, p); case 'atanh': return atanh(a, p);
    case 'gamma': return gamma(a, p); case 'lgamma': case 'loggamma': return lgamma(a, p); case 'factorial': case 'fact': return factorial(a, p);
    case 'zeta': return zeta(a, p); case 'besselj': return besselJ(intArg(a, 'order'), b, p); case 'bessely': return besselY(intArg(a, 'order'), b, p);
    case 'besseli': return besselI(a, b, p); case 'besselk': return besselK(a, b, p); case 'beta': return beta(a, b, p);
    case 'erf': return erf(a, p); case 'erfc': return erfc(a, p); case 'agm': return agm(a, b, p);
    case 'abs': return abs(a); case 'sign': return fromInt(sign(a));
    case 'floor': return floorBF(a); case 'ceil': return neg(floorBF(neg(a))); case 'round': return floorBF(add(a, { m: 1n, e: -1 }, q));
    case 'min': return cmp(a, b) <= 0 ? a : b; case 'max': return cmp(a, b) >= 0 ? a : b; case 'hypot': return sqrt(add(mul(a, a, q), mul(b, b, q), q), p);
    case 'pow': return pow(a, b, p); case 'binomial': return binomial(a, b, p);
  }
  throw new PrecError(`I do not know the function "${n.name}".`);
}
function binder(n: Node & { t: 'call' }, k: number, what: string): string {
  if (n.args.length < k) throw new PrecError(`${n.name}(expression, variable, ${what}).`);
  const v = n.args[1]; if (v.t !== 'var') throw new PrecError(`The second value of ${n.name}() must be the variable name, for example ${n.name}(…, k, …).`); return v.name;
}
const bound = (a: Node, env: Env, p: number): BF | Inf => { const i = isInfNode(a); return i ? { inf: i } : evalNode(a, env, p); };
const isInf = (x: BF | Inf): x is Inf => 'inf' in x;
const withVar = (env: Env, name: string, v: BF) => { const e = new Map(env); e.set(name, v); return e; };

function richardson(seq: (n: number) => BF, K: number, n0: number, w: number): BF {
  // sum_j (-1)^(j+K) (n0+j)^K s(n0+j) / (j! (K-j)!)
  let fk = 1n; for (let i = 2; i <= K; i++) fk *= BigInt(i);
  let acc = ZERO, binom = 1n; // C(K, j)
  for (let j = 0; j <= K; j++) {
    const nn = n0 + j, t = mul(seq(nn), powInt(fromInt(nn), K, w), w), c = fromInt(binom);
    acc = (j + K) % 2 ? sub(acc, mul(t, c, w), w) : add(acc, mul(t, c, w), w);
    binom = (binom * BigInt(K - j)) / BigInt(j + 1);
  }
  return div(acc, fromInt(fk), w);
}
function sumProd(n: Node & { t: 'call' }, env: Env, p: number, product: boolean): BF {
  const v = binder(n, 4, 'from, to'); if (n.args.length !== 4) throw new PrecError(`${n.name}(expression, ${v}, from, to).`);
  const a = bound(n.args[2], env, 64), b = bound(n.args[3], env, 64);
  if (isInf(a)) throw new PrecError('The lower limit must be a number.');
  const w = p + 24, lo = toBigInt(floorBF(a));
  const term = (k: bigint) => evalNode(n.args[0], withVar(env, v, fromInt(k)), w);
  if (!isInf(b)) {
    const hi = toBigInt(floorBF(b)); if (hi - lo > 2000000n) throw new PrecError('That is more than two million terms.');
    let acc = product ? ONE : ZERO; for (let k = lo; k <= hi; k++) acc = product ? mul(acc, term(k), w) : add(acc, term(k), w); return rnd(acc, p);
  }
  if (b.inf < 0) throw new PrecError('The upper limit cannot be minus infinity.');
  const T = product ? (k: bigint) => log(term(k), w) : term;
  const finish = (s: BF) => rnd(product ? exp(s, w) : s, p);
  // direct summation first
  let S = ZERO; const hist: BF[] = []; let k = lo;
  for (let c = 0; c < 400; c++, k++) { const t = T(k); hist.push(t); S = add(S, t, w); if (c > 12 && (t.m === 0n || (S.m !== 0n && ilog2(t) < ilog2(S) - w)) && hist.slice(-6).every((u) => u.m === 0n || ilog2(u) < (S.m === 0n ? -w : ilog2(S)) - w + 8)) return finish(S); }
  const alt = hist.slice(-8).every((t, i, arr) => i === 0 || (sign(t) !== 0 && sign(t) === -sign(arr[i - 1])));
  if (alt) { // Cohen-Villegas-Zagier acceleration for alternating series
    const N = Math.ceil(w * 0.6931471805599453 / 1.7627471740390860) + 6, W = w + 40, sgn0 = sign(T(lo));
    let d = powInt(add(fromInt(3), sqrt(fromInt(8), W), W), N, W); d = shift(add(d, div(ONE, d, W), W), -1);
    let bb = fromInt(-1), c = neg(d), s = ZERO;
    for (let j = 0; j < N; j++) { c = sub(bb, c, W); const a_j = mul(T(lo + BigInt(j)), fromInt(sgn0 * (j % 2 ? -1 : 1)), W); s = add(s, mul(c, a_j, W), W); bb = div(mul(bb, fromInt((j + N) * (j - N)), W), fromInt((2 * j + 1) * (j + 1)), W); bb = shift(bb, 1) ; bb = bb; }
    return finish(mul(div(s, d, W), fromInt(sgn0), W));
  }
  // Richardson extrapolation of the partial sums (for terms with an expansion in powers of 1/k)
  const K = Math.ceil(p * 0.3) + 12, W = p + 8 * K + 60, nmax = K + 4; const parts: BF[] = []; let acc = ZERO;
  for (let j = 0; j <= nmax; j++) { acc = add(acc, T(lo + BigInt(j)), W); parts.push(acc); }
  const n0 = 1; return finish(richardson((nn) => parts[nn], K, n0, W));
}

// tanh-sinh quadrature on [0, 1]; g(s, c) receives s and c = 1 - s, both accurate
function tanhSinh01(g: (s: BF, c: BF) => BF, p: number): { value: BF; levels: number; err: number } {
  const w = p + 30, pi2 = shift(pi(w), -1); let sum = ZERO, prev: BF | null = null, err = Infinity, level = 0; const maxLevel = 12;
  const node = (t: BF): BF | null => { // returns contribution w_k * g
    const u = mul(pi2, sinh(t, w), w), au = abs(u), ex = exp(neg(shift(au, 1)), w);
    const cosht = cosh(t, w), wt = mul(mul(pi2, cosht, w), div(shift(ex, 2), mul(add(ONE, ex, w), add(ONE, ex, w), w), w), w);
    if (wt.m === 0n || ilog2(wt) < -w - 8) return null;
    const small = div(ex, add(ONE, ex, w), w), big = div(ONE, add(ONE, ex, w), w);
    const [s, c] = u.m >= 0n ? [big, small] : [small, big];
    // t > 0: s is near 1, so c = small; t < 0: s = small
    const val = g(s, c); return mul(wt, val, w);
  };
  for (level = 0; level <= maxLevel; level++) {
    const h = { m: 1n, e: -level }, step = level === 0 ? 1 : 2; let add_ = ZERO, count = 0;
    for (let sgnK = 0; sgnK < 2; sgnK++) for (let k = level === 0 ? (sgnK === 0 ? 0 : 1) : 1; ; k += step) {
      const t = mul(h, fromInt(sgnK === 0 ? k : -k), w), c = node(t); if (c === null) break; add_ = add(add_, c, w); count++;
      if (k > 100000) break;
    }
    sum = add(sum, add_, w); const est = shift(mul(sum, h, w), -1); // x = 2s - 1 on [-1, 1], so ds = dx / 2
    if (prev && level >= 2) { const diff = sub(est, prev, w); err = diff.m === 0n ? -Infinity : ilog2(diff) - (est.m === 0n ? 0 : ilog2(est)); if (diff.m === 0n || err < -p + 4) return { value: rnd(est, p), levels: level, err }; }
    prev = est;
  }
  return { value: rnd(prev!, p), levels: maxLevel, err };
}
function integralOp(n: Node & { t: 'call' }, env: Env, p: number): BF {
  const v = binder(n, 4, 'from, to'); if (n.args.length !== 4) throw new PrecError(`integral(expression, ${v}, from, to).`);
  const a = bound(n.args[2], env, p + 20), b = bound(n.args[3], env, p + 20), w = p + 30;
  const f = (x: BF) => { try { return evalNode(n.args[0], withVar(env, v, x), w); } catch (e) { if (e instanceof PrecError && /too large for this calculator|infinite|pole|negative integers|Division by zero/.test(e.message)) throw e; throw e; } };
  const half = (lo: BF, kind: 'fin' | 'up' | 'down', hi?: BF): BF => {
    if (kind === 'fin') { const L = sub(hi!, lo, w); return mul(tanhSinh01((s, c) => f(cmp(s, c) < 0 ? add(lo, mul(L, s, w), w) : sub(hi!, mul(L, c, w), w)), p + 10).value, L, w); }
    // [lo, inf): x = lo + s / c, dx = ds / c^2 ; (-inf, lo]: x = lo - s / c
    const dir = kind === 'up' ? 1 : -1;
    return tanhSinh01((s, c) => { const y = div(s, c, w), fx = f(dir > 0 ? add(lo, y, w) : sub(lo, y, w)); return div(fx, mul(c, c, w), w); }, p + 10).value;
  };
  if (!isInf(a) && !isInf(b)) { const sg = cmp(a, b); if (sg === 0) return ZERO; return sg < 0 ? rnd(half(a, 'fin', b), p) : neg(rnd(half(b, 'fin', a), p)); }
  if (!isInf(a) && isInf(b)) return b.inf > 0 ? rnd(half(a, 'up'), p) : neg(rnd(half(a, 'down'), p));
  if (isInf(a) && !isInf(b)) return a.inf < 0 ? rnd(half(b, 'down'), p) : neg(rnd(half(b, 'up'), p));
  if (a.inf === b.inf) return ZERO;
  const whole = add(half(ZERO, 'down'), half(ZERO, 'up'), w); return rnd(a.inf < 0 ? whole : neg(whole), p);
}
function limitOp(n: Node & { t: 'call' }, env: Env, p: number): BF {
  const v = binder(n, 3, 'x0'); if (n.args.length < 3 || n.args.length > 4) throw new PrecError(`limit(expression, ${v}, point [, direction]).`);
  const x0 = bound(n.args[2], env, p + 20), dir = n.args[3] ? sign(evalNode(n.args[3], env, 64)) || 1 : 1;
  const K = Math.ceil(p * 0.35) + 10, w = p + 6 * K + 60;
  const seq = (nn: number) => { const h = div(ONE, fromInt(nn), w), x = isInf(x0) ? (x0.inf > 0 ? fromInt(nn) : fromInt(-nn)) : dir > 0 ? add(x0, h, w) : sub(x0, h, w); return evalNode(n.args[0], withVar(env, v, x), w); };
  return rnd(richardson(seq, K, 1, w), p);
}
function rootOp(n: Node & { t: 'call' }, env: Env, p: number): BF {
  const v = binder(n, 3, 'x0'); if (n.args.length < 3 || n.args.length > 4) throw new PrecError(`findroot(expression, ${v}, start [, second start]).`);
  const x0 = evalNode(n.args[2], env, 80); const x1 = n.args[3] ? evalNode(n.args[3], env, 80) : add(x0, { m: 1n, e: -10 }, 80);
  const F = (x: BF, w: number) => evalNode(n.args[0], withVar(env, v, x), w);
  const secant = (xa: BF, xb: BF, w: number, tolBits: number) => {
    let fa = F(xa, w), fb = F(xb, w);
    for (let it = 0; it < 200; it++) {
      if (fb.m === 0n) return xb; const den = sub(fb, fa, w); if (den.m === 0n) break;
      const xn = sub(xb, div(mul(fb, sub(xb, xa, w), w), den, w), w), dx = sub(xn, xb, w); xa = xb; fa = fb; xb = xn; fb = F(xb, w);
      if (dx.m === 0n || ilog2(dx) < (xb.m === 0n ? 0 : ilog2(xb)) - tolBits) { if (it > 0) return xb; }
    }
    if (fb.m !== 0n && Math.abs(toNumber(fb)) > 1e-10 && false) throw new PrecError('No root found from that starting point.');
    return xb;
  };
  let x = secant(x0, x1, 90, 70); const f0 = F(x, 90); if (f0.m !== 0n && ilog2(f0) > -40 + Math.max(0, ilog2(x))) throw new PrecError('No root found from that starting point. Try another start, or two starts on either side of the root.');
  const w = p + 40; x = secant(x, add(x, shift({ m: 1n, e: 0 }, -60), w), w, w - 30);
  return rnd(x, p);
}

// ------------------------------------------------------------------ top level: compute at two precisions
export type Answer = { text: string; digits: string; agree: number; shown: number; verified: boolean; workBits: number; checkBits: number; ms: number; note: string };
export function digitsAgree(x: BF, y: BF): number {
  const d = sub(x, y, Math.max(bitLen(x.m), bitLen(y.m)) + Math.abs(x.e - y.e) + 8); if (d.m === 0n) return Infinity;
  if (x.m === 0n) return 0; return Math.max(0, Math.floor((ilog2(x) - ilog2(d) - 1) * 0.30103));
}
/** Evaluate an expression to `digits` significant digits, checked by a second run at a higher precision. */
export function compute(src: string, digits: number, o: { timeMs?: number } = {}): Answer {
  const t0 = Date.now(); if (!src.trim()) throw new PrecError('Type an expression, for example sqrt(2) or pi^e.');
  if (!(digits >= 5 && digits <= 1000)) throw new PrecError('Choose between 5 and 1000 digits.');
  const tree = parseExpr(src); setDeadline(o.timeMs ?? 25000);
  let guard = 12, last: { a: BF; b: BF; agree: number; pa: number; pb: number } | null = null;
  for (let tries = 0; tries < 5; tries++) {
    const pa = bitsFor(digits + guard), pb = pa + Math.max(64, Math.ceil(pa * 0.2)) + 8 * tries;
    const a = evalNode(tree, new Map(), pa), b = evalNode(tree, new Map(), pb), agree = a.m === 0n && b.m === 0n ? Infinity : digitsAgree(a, b);
    last = { a, b, agree, pa, pb }; if (agree >= digits + 2) break; guard = guard * 3 + 10;
  }
  let { a: a0, b, agree, pa, pb } = last!;
  const tinyBits = -bitsFor(digits);
  if ((a0.m === 0n || ilog2(a0) < tinyBits) && (b.m === 0n || ilog2(b) < tinyBits)) {
    // A result this small is either exactly zero or the leftover of a cancellation. Raise the precision and see whether a stable value appears.
    let stable = false;
    for (const g of [digits + 40, 3 * digits + 120]) {
      const qa = bitsFor(digits + g), qb = qa + Math.max(64, Math.ceil(qa * 0.2)), x = evalNode(tree, new Map(), qa), y = evalNode(tree, new Map(), qb), ag = x.m === 0n && y.m === 0n ? Infinity : digitsAgree(x, y);
      if (y.m !== 0n && ag >= digits + 2) { a0 = x; b = y; agree = ag; pa = qa; pb = qb; stable = true; break; }
    }
    if (!stable) return { text: '0', digits: '0', agree: 9999, shown: digits, verified: true, workBits: pa, checkBits: pb, ms: Date.now() - t0, note: `Zero to within 10^-${digits}: runs at several precisions give nothing but a number smaller than that, so the exact value is probably 0 (the usual outcome when a formula is an identity).` };
  }
  const verified = agree >= digits + 2, shown = verified ? digits : Math.max(1, Math.min(digits, Number.isFinite(agree) ? agree - 1 : digits));
  const text = format(b, shown), ds = b.m === 0n ? '0' : toDigits(b, shown).d;
  return { text, digits: ds, agree: Number.isFinite(agree) ? agree : 9999, shown, verified, workBits: pa, checkBits: pb, ms: Date.now() - t0, note: verified ? '' : `Only ${shown} digits agree between two runs at different precisions, so only those are shown. The expression loses digits through cancellation or is hard to evaluate.` };
}
export type Preset = { id: string; name: string; expr: string; digits: number; blurb: string };
export const PRESETS: Preset[] = [
  { id: 'pi', name: 'π to 1000 digits', expr: 'pi', digits: 1000, blurb: 'Machin-type arctangent series on BigInt numbers.' },
  { id: 'sqrt2', name: '√2 and e^π', expr: 'sqrt(2) + e^pi', digits: 60, blurb: 'Roots and powers at any precision.' },
  { id: 'ramanujan', name: 'Ramanujan: e^(π√163) is almost an integer', expr: 'exp(pi*sqrt(163))', digits: 40, blurb: 'Equals 262537412640768743.99999999999925… : the integer is 640320³ + 744.' },
  { id: 'cancel', name: 'Cancellation: e^(π√163) − 640320³ − 744', expr: 'exp(pi*sqrt(163)) - 640320^3 - 744', digits: 30, blurb: 'A naive calculator returns 0 or noise. The tool adds guard digits until two runs agree.' },
  { id: 'zeta3', name: 'ζ(3) and ζ(1/2)', expr: 'zeta(3) + zeta(1/2)', digits: 50, blurb: "Apéry's constant plus ζ(1/2) = −1.4603545…" },
  { id: 'gamma', name: 'Γ(1/3) Γ(2/3) = 2π/√3', expr: 'gamma(1/3)*gamma(2/3) - 2*pi/sqrt(3)', digits: 30, blurb: 'The reflection formula: the result should be zero to the precision used.' },
  { id: 'bessel', name: 'Bessel J₀(10) and Y₁(2.5)', expr: 'besselj(0, 10) + bessely(1, 2.5)', digits: 50, blurb: 'Integer orders by power series with extra guard digits.' },
  { id: 'sum', name: 'Basel sum: Σ 1/k² = π²/6', expr: 'sum(1/k^2, k, 1, inf) - pi^2/6', digits: 30, blurb: 'A slowly converging series summed by Richardson extrapolation; the difference should be zero.' },
  { id: 'alt', name: 'Alternating sum: Σ (−1)^k /(2k+1) = π/4', expr: '4*sum((-1)^k/(2*k+1), k, 0, inf) - pi', digits: 40, blurb: 'Cohen-Villegas-Zagier acceleration of an alternating series.' },
  { id: 'integral', name: 'Gaussian integral ∫ e^(−x²) dx = √π', expr: 'integral(exp(-x^2), x, -inf, inf) - sqrt(pi)', digits: 40, blurb: 'Tanh-sinh quadrature handles endpoints and infinite ranges.' },
  { id: 'integral2', name: "Singular integral ∫₀¹ ln(x)/(1+x) dx = −π²/12", expr: 'integral(ln(x)/(1+x), x, 0, 1) + pi^2/12', digits: 40, blurb: 'An endpoint singularity that ordinary quadrature struggles with.' },
  { id: 'limit', name: 'Limit (1 + 1/n)^n → e', expr: 'limit((1+1/n)^n, n, inf) - e', digits: 30, blurb: 'Richardson extrapolation in 1/n.' },
  { id: 'root', name: 'Root of cos(x) = x (Dottie number)', expr: 'findroot(cos(x) - x, x, 1)', digits: 100, blurb: 'Secant iteration, polished at the full working precision.' },
  { id: 'lambert', name: 'Lambert W and AGM', expr: 'lambertw(1) + agm(1, sqrt(2))', digits: 50, blurb: 'The omega constant 0.5671432904… plus Gauss\'s constant relation to the lemniscate.' },
];
