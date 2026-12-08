// Continued fractions: expansions (rational, decimal, square root, constants), convergents, Stern-Brocot / Farey, Gauss map, Khinchin and Levy constants.
// Plain TypeScript with BigInt, no DOM.

export type Frac = { p: bigint; q: bigint };
const babs = (x: bigint) => (x < 0n ? -x : x);
export const bgcd = (a: bigint, b: bigint): bigint => { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a; };
const floorDiv = (a: bigint, b: bigint) => { let q = a / b; if ((a % b !== 0n) && ((a < 0n) !== (b < 0n))) q -= 1n; return q; };

/** Continued fraction [a0; a1, a2, ...] of p/q (q != 0) by Euclid's algorithm; the last term is > 1 unless the number is an integer. */
export function cfRational(p: bigint, q: bigint, maxTerms = 10000): bigint[] {
  if (q === 0n) throw new Error('zero denominator');
  if (q < 0n) { p = -p; q = -q; }
  const out: bigint[] = [];
  while (q !== 0n && out.length < maxTerms) { const a = floorDiv(p, q); out.push(a); [p, q] = [q, p - a * q]; }
  return out;
}
/** The other (equal-valued) form of a finite expansion: [.., a_n] = [.., a_n - 1, 1]. */
export function altForm(t: bigint[]): bigint[] {
  if (t.length === 0) return t;
  const last = t[t.length - 1];
  if (last > 1n) return [...t.slice(0, -1), last - 1n, 1n];
  if (last === 1n && t.length > 1) return [...t.slice(0, -2), t[t.length - 2] + 1n];
  return t;
}
export function evalCF(t: bigint[]): Frac {
  if (!t.length) return { p: 0n, q: 1n };
  let num = t[t.length - 1], den = 1n;
  for (let i = t.length - 2; i >= 0; i--) { [num, den] = [t[i] * num + den, num]; }
  const g = bgcd(num, den) || 1n;
  return { p: num / g, q: den / g };
}
export type Convergent = { k: number; a: bigint; p: bigint; q: bigint };
/** Convergents h_k/k_k: h_k = a_k h_{k-1} + h_{k-2}, same for the denominators. */
export function convergents(t: bigint[]): Convergent[] {
  const out: Convergent[] = [];
  let h1 = 1n, h2 = 0n, k1 = 0n, k2 = 1n;
  t.forEach((a, k) => { const h = a * h1 + h2, kk = a * k1 + k2; out.push({ k, a, p: h, q: kk }); [h2, h1] = [h1, h]; [k2, k1] = [k1, kk]; });
  return out;
}
/** Semiconvergents (intermediate fractions) between convergent k-1 and k+1: (h_{k-1}*m + h_{k-2}) / ... for m = 1..a_k. */
export function semiconvergents(t: bigint[], k: number): Frac[] {
  const c = convergents(t);
  if (k < 1 || k >= c.length) return [];
  const prev = c[k - 1], prev2 = k >= 2 ? c[k - 2] : { p: 1n, q: 0n };
  const out: Frac[] = [];
  for (let m = 1n; m <= t[k]; m++) out.push({ p: m * prev.p + prev2.p, q: m * prev.q + prev2.q });
  return out;
}

// ---------- exact decimals ----------
/** Parse "3.14159", "-2.5e-3", "22/7" or "7" into an exact fraction. Throws on anything else. */
export function parseNumber(s: string): Frac {
  s = s.trim().replace(/\s+/g, '').replace(',', '.');
  if (!s) throw new Error('empty');
  const fr = /^([+-]?\d+)\/([+-]?\d+)$/.exec(s);
  if (fr) { const q = BigInt(fr[2]); if (q === 0n) throw new Error('zero denominator'); return reduce({ p: BigInt(fr[1]), q }); }
  const m = /^([+-]?)(\d*)\.?(\d*)(?:[eE]([+-]?\d+))?$/.exec(s);
  if (!m || (m[2] === '' && m[3] === '')) throw new Error('not a number');
  let p = BigInt((m[2] || '0') + (m[3] || '')), q = 10n ** BigInt((m[3] || '').length);
  const e = m[4] ? parseInt(m[4], 10) : 0;
  if (Math.abs(e) > 2000) throw new Error('exponent too large');
  if (e >= 0) p *= 10n ** BigInt(e); else q *= 10n ** BigInt(-e);
  if (m[1] === '-') p = -p;
  return reduce({ p, q });
}
const reduce = (f: Frac): Frac => { const g = bgcd(f.p, f.q) || 1n; let { p, q } = f; if (q < 0n) { p = -p; q = -q; } return { p: p / g, q: q / g }; };

// ---------- square roots (periodic) ----------
export const isqrt = (n: bigint): bigint => {
  if (n < 2n) return n;
  let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2)); // never below the root
  for (;;) { const y = (x + n / x) >> 1n; if (y >= x) break; x = y; }
  return x;
};
export type SqrtCF = { a0: bigint; period: bigint[]; square: boolean };
/** sqrt(n) = [a0; (a1 ... ar)] with the repeating block; n a positive integer. */
export function cfSqrt(n: bigint): SqrtCF {
  const a0 = isqrt(n);
  if (a0 * a0 === n) return { a0, period: [], square: true };
  const period: bigint[] = [];
  let m = 0n, d = 1n, a = a0;
  do { m = d * a - m; d = (n - m * m) / d; a = (a0 + m) / d; period.push(a); } while (a !== 2n * a0);
  return { a0, period, square: false };
}
/** First `len` terms of sqrt(n). */
export function sqrtTerms(n: bigint, len: number): bigint[] {
  const s = cfSqrt(n);
  const out = [s.a0];
  for (let i = 0; i < len - 1 && s.period.length; i++) out.push(s.period[i % s.period.length]);
  return out;
}
/** Smallest solution (x, y) of Pell's equation x^2 - n y^2 = 1 from the convergents of sqrt(n); null for squares. */
export function pell(n: bigint): { x: bigint; y: bigint } | null {
  const s = cfSqrt(n);
  if (s.square) return null;
  const r = s.period.length, terms = sqrtTerms(n, 2 * r + 2);
  const c = convergents(terms);
  const idx = r % 2 === 0 ? r - 1 : 2 * r - 1;
  return { x: c[idx].p, y: c[idx].q };
}

// ---------- constants to many digits (fixed-point BigInt) ----------
/** floor(x * 10^digits) for a named constant, computed (not typed in), so every digit shown is real. */
export function constantScaled(name: string, digits: number): bigint {
  const g = 12, S = 10n ** BigInt(digits + g); // guard digits
  const atanInv = (n: bigint): bigint => { // atan(1/n) * S
    let term = S / n, sum = term, k = 1n; const n2 = n * n;
    for (;;) { term /= n2; k += 2n; const t = term / k; if (t === 0n) break; sum += (k / 2n) % 2n === 0n ? t : -t; }
    return sum;
  };
  const nthRoot = (v: bigint, n: number): bigint => { // floor(v^(1/n)) by Newton
    let x = 1n << BigInt(Math.ceil(v.toString(2).length / n) + 1);
    const N = BigInt(n);
    for (;;) { const y = ((N - 1n) * x + v / x ** (N - 1n)) / N; if (y >= x) break; x = y; }
    while (x ** N > v) x -= 1n;
    return x;
  };
  let r: bigint;
  switch (name) {
    case 'pi': r = 16n * atanInv(5n) - 4n * atanInv(239n); break;
    case 'e': { let term = S, sum = S, k = 1n; while (term > 0n) { term /= k; sum += term; k += 1n; } r = sum; break; }
    case 'phi': r = (S + isqrt(5n * S * S)) / 2n; break;
    case 'sqrt2': r = isqrt(2n * S * S); break;
    case 'sqrt3': r = isqrt(3n * S * S); break;
    case 'sqrt5': r = isqrt(5n * S * S); break;
    case 'cbrt2': r = nthRoot(2n * S ** 3n, 3); break;
    case 'ln2': { let sum = 0n, pw = S; for (let k = 1n; pw > 0n || k < 3n; k++) { pw /= 2n; if (pw === 0n) break; sum += pw / k; } r = sum; break; }
    default: throw new Error('unknown constant');
  }
  return r / 10n ** BigInt(g);
}
export const CONSTANTS: { id: string; label: string }[] = [
  { id: 'pi', label: 'pi' }, { id: 'e', label: 'e' }, { id: 'phi', label: 'golden ratio' }, { id: 'sqrt2', label: 'sqrt 2' },
  { id: 'sqrt3', label: 'sqrt 3' }, { id: 'sqrt5', label: 'sqrt 5' }, { id: 'cbrt2', label: 'cube root of 2' }, { id: 'ln2', label: 'ln 2' },
];
/** Expansion of a constant, keeping only terms the digits can vouch for (denominator squared stays below 10^(digits-3)). */
export function constantTerms(name: string, digits = 120): { terms: bigint[]; digits: number } {
  const s = constantScaled(name, digits), all = cfRational(s, 10n ** BigInt(digits));
  const c = convergents(all), lim = 10n ** BigInt(Math.max(1, digits - 4));
  let keep = all.length;
  for (let i = 0; i < c.length; i++) if (c[i].q * c[i].q > lim) { keep = i; break; }
  return { terms: all.slice(0, Math.max(1, keep)), digits };
}

// ---------- approximation quality ----------
const big2num = (p: bigint, q: bigint): number => {
  const sh = Math.max(0, p.toString(2).length - 1000, q.toString(2).length - 1000);
  return Number(p >> BigInt(sh)) / Number(q >> BigInt(sh));
};
/** |x - p/q| as a number, x exact fraction. */
export function approxError(x: Frac, p: bigint, q: bigint): number {
  const num = babs(x.p * q - p * x.q), den = x.q * q;
  return big2num(num, den);
}
/** Is p/q within 1/(2 q^2) of x? Then (Legendre) it is a convergent.
 *  |x.p/x.q - p/q| = |x.p q - p x.q| / (x.q q) < 1/(2 q^2)  <=>  2 q |x.p q - p x.q| < x.q. */
export const legendre = (x: Frac, p: bigint, q: bigint) => 2n * q * babs(x.p * q - p * x.q) < x.q;
export type ApproxKind = 'convergent' | 'semiconvergent';
/**
 * Best rational approximation of x with denominator at most Q (second kind: no p'/q' with q' <= Q is closer).
 *
 * The true best approximation is sometimes a SEMICONVERGENT (an intermediate fraction (m p_k + p_{k-1}) / (m q_k + q_{k-1}) between two convergents),
 * not a convergent. The result says which it is in `kind`: 'convergent' or 'semiconvergent'. Example: for pi with Q = 100 the best is 311/99, a semiconvergent;
 * the last convergent with denominator at most 100 is 22/7. With `convergentsOnly: true` only convergents are considered (the largest convergent with q <= Q),
 * which is what some textbooks mean by "best approximation"; then `kind` is always 'convergent' and the result may be worse than the true best.
 */
export function bestApprox(x: Frac, Q: bigint, opts: { convergentsOnly?: boolean } = {}): Frac & { kind: ApproxKind } {
  const t = cfRational(x.p, x.q), c = convergents(t);
  let best = c[0];
  for (const cv of c) { if (cv.q <= Q) best = cv; else break; }
  // check the semiconvergent after the last allowed convergent
  const k = c.indexOf(best);
  let cand: Frac = { p: best.p, q: best.q }, kind: ApproxKind = 'convergent';
  if (!opts.convergentsOnly && k + 1 < c.length) {
    const prev = k >= 1 ? c[k - 1] : { p: 1n, q: 0n };
    const m = (Q - prev.q) / best.q; // largest m with m*q_k + q_{k-1} <= Q
    if (m >= 1n) { const sp = { p: m * best.p + prev.p, q: m * best.q + prev.q }; if (sp.q <= Q && approxError(x, sp.p, sp.q) < approxError(x, cand.p, cand.q)) { cand = sp; kind = 'semiconvergent'; } }
  }
  return { p: cand.p, q: cand.q, kind };
}

// ---------- Stern-Brocot and Farey ----------
/** Path of L/R moves from 1/1 to p/q in the Stern-Brocot tree (p, q > 0). */
export function sternBrocotPath(p: bigint, q: bigint): string {
  let s = '';
  while (p !== q) { if (p > q) { s += 'R'; p -= q; } else { s += 'L'; q -= p; } if (s.length > 100000) break; }
  return s;
}
/** Run lengths of the path equal the continued fraction: R^a0 L^a1 R^a2 ... (last run one shorter). */
export function pathRuns(path: string): number[] {
  const out: number[] = [];
  let i = 0;
  while (i < path.length) { let j = i; while (j < path.length && path[j] === path[i]) j++; out.push(j - i); i = j; }
  return out;
}
/** Farey sequence F_n between 0 and 1 as [num, den] pairs. */
export function farey(n: number): [number, number][] {
  const out: [number, number][] = [[0, 1]];
  let a = 0, b = 1, c = 1, d = n;
  while (c <= n) { const k = Math.floor((n + b) / d); [a, b, c, d] = [c, d, k * c - a, k * d - b]; out.push([a, b]); if (a === 1 && b === 1) break; }
  return out;
}
export const eulerPhi = (n: number) => { let r = n; for (let p = 2; p * p <= n; p++) if (n % p === 0) { while (n % p === 0) n /= p; r -= r / p; } if (n > 1) r -= r / n; return r; };
export const mediant = (a: [number, number], b: [number, number]): [number, number] => [a[0] + b[0], a[1] + b[1]];
/** Rows of the Stern-Brocot tree to the given depth: each row is the new fractions between 0/1 and 1/0 in left-to-right order. */
export function sternBrocotRows(depth: number): [number, number][][] {
  let seq: [number, number][] = [[0, 1], [1, 0]];
  const rows: [number, number][][] = [];
  for (let d = 0; d < depth; d++) {
    const next: [number, number][] = [], fresh: [number, number][] = [];
    for (let i = 0; i + 1 < seq.length; i++) { next.push(seq[i]); const m = mediant(seq[i], seq[i + 1]); next.push(m); fresh.push(m); }
    next.push(seq[seq.length - 1]); seq = next; rows.push(fresh);
  }
  return rows;
}

// ---------- Gauss map and statistics ----------
/** Gauss map G(x) = 1/x - floor(1/x) on (0,1]. */
export const gauss = (x: number) => { if (x === 0) return 0; const y = 1 / x; return y - Math.floor(y); };
/** Gauss-Kuzmin probability that a partial quotient equals m: log2(1 + 1/(m(m+2))). */
export const gaussKuzmin = (m: number) => Math.log2(1 + 1 / (m * (m + 2)));
export const gaussDensity = (x: number) => 1 / (Math.LN2 * (1 + x));
export const KHINCHIN = 2.6854520010653064;
export const LEVY = Math.exp((Math.PI * Math.PI) / (12 * Math.LN2));
/** Khinchin's constant from its product, sum over r of log2(r) ln(1 + 1/(r(r+2))), with an integral estimate for the tail. */
export function khinchinSeries(R = 1e6): number {
  let s = 0;
  for (let r = 1; r <= R; r++) s += Math.log2(r) * Math.log1p(1 / (r * (r + 2)));
  const tail = (Math.log(R + 0.5) + 1) / ((R + 0.5) * Math.LN2); // integral of log2 r / r^2
  return Math.exp(s + tail);
}
/** Geometric mean of a_1..a_n (a_0 is left out): tends to Khinchin's constant for almost every number. */
export function geometricMean(t: bigint[]): number {
  const a = t.slice(1); if (!a.length) return NaN;
  let s = 0; for (const x of a) s += Math.log(Number(x));
  return Math.exp(s / a.length);
}
/** q_n^(1/n): tends to Levy's constant e^(pi^2/(12 ln 2)) = 3.2758... for almost every number. */
export function levyEstimate(t: bigint[]): number {
  const c = convergents(t), n = c.length - 1; if (n < 1) return NaN;
  const q = c[n].q; // ln of a big integer
  const s = q.toString(), ln = Math.log(Number(s.slice(0, 15))) + (s.length - Math.min(15, s.length)) * Math.LN10;
  return Math.exp(ln / n);
}
export function histogram(t: bigint[], upto = 10): { counts: number[]; other: number; total: number } {
  const counts = new Array(upto).fill(0); let other = 0, total = 0;
  for (const a of t.slice(1)) { total++; const v = Number(a); if (v >= 1 && v <= upto) counts[v - 1]++; else other++; }
  return { counts, other, total };
}
/** Deterministic pseudo-random exact decimals for the statistics panel. */
export function randomDecimal(seed: number, digits: number): Frac {
  let s = seed >>> 0 || 1; let str = '';
  for (let i = 0; i < digits; i++) { s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) >>> 0; s = (s ^ (s >>> 13)) >>> 0; str += String(s % 10); }
  return { p: BigInt(str || '0'), q: 10n ** BigInt(digits) };
}
export const fmtTerms = (t: bigint[], max = 40): string => {
  if (!t.length) return '[]';
  const shown = t.slice(0, max).map(String);
  return `[${shown[0]}${shown.length > 1 ? '; ' + shown.slice(1).join(', ') : ''}${t.length > max ? ', ...' : ''}]`;
};
