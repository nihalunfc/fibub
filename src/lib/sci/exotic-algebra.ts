// Pure maths for Tropical and p-adic (#T1330): tropical (max-plus / min-plus) polynomials in one and two
// variables with exact corner loci, and p-adic valuations, norms, digit expansions and Hensel lifting. No DOM.

// ---------- Tropical arithmetic ----------
export type Mode = 'max' | 'min';
export const tadd = (a: number, b: number, m: Mode = 'max') => (m === 'max' ? Math.max(a, b) : Math.min(a, b));
export const tmul = (a: number, b: number) => a + b;

/** Tropical polynomial in one variable: p(x) = ⊕ c_i ⊗ x^i = max_i (c_i + i·x) (or min). c_i = null means the term is absent. */
export function tropEval(c: (number | null)[], x: number, m: Mode = 'max'): number {
  let best = m === 'max' ? -Infinity : Infinity;
  c.forEach((ci, i) => { if (ci == null) return; const v = ci + i * x; best = m === 'max' ? Math.max(best, v) : Math.min(best, v); });
  return best;
}
export type TropRoot = { x: number; mult: number; from: number; to: number };
/** Roots (corners, where two terms tie for the top) with multiplicities: the slopes of the upper hull of the points (i, c_i). */
export function tropRoots(c: (number | null)[], m: Mode = 'max'): { roots: TropRoot[]; hull: number[] } {
  const sgn = m === 'max' ? 1 : -1;
  const pts = c.map((v, i) => (v == null ? null : ([i, sgn * v] as [number, number]))).filter(Boolean) as [number, number][];
  if (pts.length < 2) return { roots: [], hull: pts.map((p) => p[0]) };
  // upper hull by monotone chain
  const hull: [number, number][] = [];
  for (const p of pts) { while (hull.length >= 2) { const [a, b] = [hull[hull.length - 2], hull[hull.length - 1]]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= 0) hull.pop(); else break; } hull.push(p); }
  const roots: TropRoot[] = [];
  for (let k = 0; k + 1 < hull.length; k++) { const [i, ci] = hull[k], [j, cj] = hull[k + 1]; roots.push({ x: sgn * ((ci - cj) / (j - i)), mult: j - i, from: i, to: j }); }
  roots.sort((a, b) => a.x - b.x);
  return { roots, hull: hull.map((h) => h[0]) };
}

// ---------- Tropical curves in the plane ----------
export type Term = { c: number; i: number; j: number };
export type Seg = { a: [number, number]; b: [number, number]; k: number; l: number; weight: number };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** Exact corner locus of p(x, y) = max_k (c_k + i_k x + j_k y) inside the box [−R, R]²: for each pair of terms the part of their tie line where both are at least as large as every other term. */
export function tropCurve(terms: Term[], R: number, m: Mode = 'max'): Seg[] {
  const sg = m === 'max' ? 1 : -1, T = terms.map((t) => ({ c: sg * t.c, i: sg * t.i, j: sg * t.j }));
  const segs: Seg[] = [], eps = 1e-9;
  for (let k = 0; k < T.length; k++) for (let l = k + 1; l < T.length; l++) {
    const A = T[k].i - T[l].i, B = T[k].j - T[l].j, C = T[k].c - T[l].c; // tie line: A x + B y + C = 0
    if (!A && !B) continue;
    // parametrise: point P0 + s·D, D along the line
    const n2 = A * A + B * B, P0: [number, number] = [(-A * C) / n2, (-B * C) / n2], D: [number, number] = [-B, A];
    let lo = -Infinity, hi = Infinity;
    const clip = (u: number, v: number) => { // require u + v·s >= -eps
      if (Math.abs(v) < 1e-14) return Math.abs(u) <= eps || u >= 0;
      const s = -u / v; if (v > 0) lo = Math.max(lo, s); else hi = Math.min(hi, s); return true;
    };
    let ok = true;
    for (let q = 0; q < T.length && ok; q++) {
      if (q === k || q === l) continue;
      // value_k − value_q >= 0 along the line
      const ai = T[k].i - T[q].i, bj = T[k].j - T[q].j, cc = T[k].c - T[q].c;
      ok = clip(ai * P0[0] + bj * P0[1] + cc, ai * D[0] + bj * D[1]);
    }
    if (!ok) continue;
    // box
    for (const [axis, off] of [[0, R], [0, -R], [1, R], [1, -R]] as [number, number][]) {
      const sign = off > 0 ? -1 : 1; // x <= R  ->  R - x >= 0 ; x >= -R -> x + R >= 0
      ok = clip(sign * P0[axis] + (off > 0 ? R : R), sign * D[axis]);
      if (!ok) break;
    }
    if (!ok || !(hi - lo > 1e-12)) continue;
    const a: [number, number] = [P0[0] + lo * D[0], P0[1] + lo * D[1]], b: [number, number] = [P0[0] + hi * D[0], P0[1] + hi * D[1]];
    segs.push({ a, b, k, l, weight: gcd(Math.round(terms[k].i - terms[l].i), Math.round(terms[k].j - terms[l].j)) });
  }
  return segs;
}
/** Sum of the weights of the pieces that reach the box edge: for a full degree-d curve this is 3d (tropical Bézout for a line). */
export function unboundedWeight(segs: Seg[], R: number): number {
  const edge = (p: [number, number]) => Math.abs(Math.abs(p[0]) - R) < 1e-6 || Math.abs(Math.abs(p[1]) - R) < 1e-6;
  let w = 0; for (const s of segs) { if (edge(s.a)) w += s.weight; if (edge(s.b)) w += s.weight; } return w;
}
/** Value of the polynomial at (x, y) and the index of the winning term. */
export function tropEval2(terms: Term[], x: number, y: number, m: Mode = 'max'): { v: number; k: number } {
  let best = m === 'max' ? -Infinity : Infinity, k = -1;
  terms.forEach((t, q) => { const v = t.c + t.i * x + t.j * y; if (m === 'max' ? v > best : v < best) { best = v; k = q; } });
  return { v: best, k };
}

// ---------- p-adic numbers ----------
const big = (n: number | bigint) => (typeof n === 'bigint' ? n : BigInt(n));
/** p-adic valuation of a non-zero integer (Infinity for 0). */
export function vp(n: number | bigint, p: number): number {
  let x = big(n); if (x === 0n) return Infinity; const P = BigInt(p); let v = 0; if (x < 0n) x = -x;
  while (x % P === 0n) { x /= P; v++; } return v;
}
/** Valuation of the rational a/b. */
export const vpRat = (a: number | bigint, b: number | bigint, p: number) => vp(a, p) - vp(b, p);
/** |a/b|_p as a numerator/denominator pair (p^−v). */
export function normP(a: number | bigint, b: number | bigint, p: number): { num: bigint; den: bigint } {
  const v = vpRat(a, b, p); if (!Number.isFinite(v)) return { num: 0n, den: 1n }; const P = BigInt(p);
  return v >= 0 ? { num: 1n, den: P ** BigInt(v) } : { num: P ** BigInt(-v), den: 1n };
}
export const isPrime = (n: number) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
export function primeFactors(n: bigint): number[] { const out: number[] = []; let x = n < 0n ? -n : n; for (let d = 2n; d * d <= x && d < 10_000_000n; d++) { if (x % d === 0n) { out.push(Number(d)); while (x % d === 0n) x /= d; } } if (x > 1n) out.push(Number(x)); return out; }
const mod = (a: bigint, m: bigint) => ((a % m) + m) % m;
function inverseMod(a: bigint, m: bigint): bigint { let [r0, r1, s0, s1] = [mod(a, m), m, 1n, 0n]; while (r1 !== 0n) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; } return mod(s0, m); }
export type PAdic = { v: number; digits: number[]; p: number };
/** p-adic expansion of the rational a/b: x = p^v (d0 + d1 p + d2 p² + …) with d0 ≠ 0, N digits. Zero returns v = Infinity. */
export function padic(a: number | bigint, b: number | bigint, p: number, N: number): PAdic {
  let A = big(a), B = big(b); if (B === 0n) throw new Error('division by zero'); if (A === 0n) return { v: Infinity, digits: new Array(N).fill(0), p };
  const P = BigInt(p), va = vp(A, p), vb = vp(B, p); A /= P ** BigInt(va); B /= P ** BigInt(vb);
  const M = P ** BigInt(N), u = mod(A * inverseMod(B, M), M); const digits: number[] = []; let t = u;
  for (let i = 0; i < N; i++) { digits.push(Number(t % P)); t /= P; }
  return { v: va - vb, digits, p };
}
/** Smallest eventual period of a digit list (tail of at least 3 repeats), or null. */
export function digitPeriod(d: number[]): { pre: number; period: number } | null {
  const n = d.length;
  for (let per = 1; per <= Math.floor(n / 3); per++) for (let pre = 0; pre + 3 * per <= n; pre++) {
    let ok = true; for (let i = pre; i + per < n; i++) if (d[i] !== d[i + per]) { ok = false; break; }
    if (ok) return { pre, period: per };
  }
  return null;
}
/** Value of the first N digits as an integer: Σ d_i p^i. */
export function digitsToInt(d: number[], p: number): bigint { let s = 0n, w = 1n; for (const x of d) { s += BigInt(x) * w; w *= BigInt(p); } return s; }
/** Solutions of f(x) ≡ 0 mod p^N (integer coefficients, highest power first), found by lifting solution by solution from mod p. Returns residues mod p^N (as digit arrays) and whether the search was cut off. */
export function henselRoots(coef: number[], p: number, N: number, cap = 400): { roots: bigint[]; cut: boolean } {
  const P = BigInt(p), cs = coef.map(BigInt), ev = (x: bigint, m: bigint) => { let r = 0n; for (const c of cs) r = (r * x + c) % m; return mod(r, m); };
  let level: bigint[] = []; for (let r = 0n; r < P; r++) if (ev(r, P) === 0n) level.push(r);
  let cut = false, pk = P;
  for (let k = 1; k < N; k++) {
    const next: bigint[] = [], pk1 = pk * P;
    for (const r of level) for (let t = 0n; t < P; t++) { const c = r + t * pk; if (ev(c, pk1) === 0n) { next.push(c); if (next.length >= cap) { cut = true; break; } } }
    level = next; pk = pk1; if (cut) break;
    if (!level.length) break;
  }
  return { roots: level, cut };
}
/** Product formula check: |x|_∞ · Π_p |x|_p = 1 for a non-zero rational. Returns the factors and the exact product as a fraction. */
export function productFormula(a: bigint, b: bigint): { primes: { p: number; v: number; norm: string }[]; abs: string; product: { num: bigint; den: bigint } } {
  const primes = [...new Set([...primeFactors(a), ...primeFactors(b)])].sort((x, y) => x - y);
  let num = a < 0n ? -a : a, den = b < 0n ? -b : b; const g = (function gc(x: bigint, y: bigint): bigint { return y ? gc(y, x % y) : x; })(num, den); num /= g; den /= g;
  let pn = num, pd = den; const out: { p: number; v: number; norm: string }[] = [];
  for (const p of primes) { const v = vpRat(a, b, p), n = normP(a, b, p); out.push({ p, v, norm: n.den === 1n ? String(n.num) : `1/${n.den}` }); pn *= n.num; pd *= n.den; }
  return { primes: out, abs: den === 1n ? String(num) : `${num}/${den}`, product: { num: pn, den: pd } };
}
/** Monna map: send a p-adic integer's digits to the real number Σ d_i p^(−i−1) in [0, 1). */
export const monna = (d: number[], p: number) => { let s = 0, w = 1 / p; for (const x of d) { s += x * w; w /= p; } return s; };
/** The p-adic digits of a non-negative integer n (least significant first), padded to k digits. */
export const intDigits = (n: number, p: number, k: number) => { const o: number[] = []; for (let i = 0; i < k; i++) { o.push(n % p); n = Math.floor(n / p); } return o; };
