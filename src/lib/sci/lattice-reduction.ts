// Lattice reduction with exact integer arithmetic (BigInt): integral LLL (Cohen, A Course in Computational Algebraic
// Number Theory, Algorithm 2.6.7), Gram-Schmidt, BKZ with Schnorr-Euchner enumeration, shortest and closest vectors,
// Babai's nearest plane, integer relations (also minimal polynomials) and the Coster et al. knapsack lattice.
// Pure TypeScript, no DOM. Basis vectors are the ROWS of a matrix.
export type Mat = bigint[][];

export const abs = (a: bigint) => (a < 0n ? -a : a);
export const dot = (a: bigint[], b: bigint[]) => { let s = 0n; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
export function floorDiv(a: bigint, b: bigint): bigint { if (b < 0n) { a = -a; b = -b; } const q = a / b; return a % b !== 0n && a < 0n ? q - 1n : q; }
/** round(a / b) with ties going up, b != 0. */
export const roundDiv = (a: bigint, b: bigint) => { if (b < 0n) { a = -a; b = -b; } return floorDiv(2n * a + b, 2n * b); };
const bitLen = (a: bigint) => (a === 0n ? 0 : abs(a).toString(2).length);
/** a / b as a float even when both are far beyond the double range. */
export function ratio(a: bigint, b: bigint): number {
  const s = Math.max(bitLen(a), bitLen(b)) - 900;
  if (s > 0) { a >>= BigInt(s); b >>= BigInt(s); if (b === 0n) return a === 0n ? 0 : Infinity * Number(a > 0n ? 1 : -1); }
  return Number(a) / Number(b);
}
export const toNum = (a: bigint) => ratio(a, 1n);
const identity = (n: number): Mat => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1n : 0n)));
const clone = (B: Mat): Mat => B.map((r) => r.slice());

export function check(B: Mat) {
  if (!B.length || !B[0].length) throw new Error('Enter at least one row of whole numbers.');
  const m = B[0].length;
  if (B.some((r) => r.length !== m)) throw new Error('Every row must have the same number of entries.');
  if (B.length > m) throw new Error(`There are ${B.length} rows but only ${m} columns, so the rows cannot be independent.`);
}

/** Integer Gram-Schmidt data: d[i] = det of the first i Gram matrix (d[0] = 1), L[i][j] = d_j * mu_ij (1-based, j < i). */
export function gsoInt(b: Mat) {
  const n = b.length, d: bigint[] = new Array(n + 1).fill(0n), L: bigint[][] = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0n));
  d[0] = 1n;
  for (let k = 1; k <= n; k++) {
    for (let j = 1; j <= k; j++) {
      let u = dot(b[k - 1], b[j - 1]);
      for (let i = 1; i < j; i++) u = (d[i] * u - L[k][i] * L[j][i]) / d[i - 1];
      if (j < k) L[k][j] = u; else { d[k] = u; if (u === 0n) throw new Error('The rows are linearly dependent (one is a combination of the others), so they are not a lattice basis.'); }
    }
  }
  return { d, L };
}
/** Floating Gram-Schmidt: mu[i][j] (j < i) and the squared lengths of the orthogonalised vectors. */
export function gso(b: Mat) {
  const n = b.length, { d, L } = gsoInt(b);
  const mu = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (j < i ? ratio(L[i + 1][j + 1], d[j + 1]) : i === j ? 1 : 0)));
  const bstar2 = Array.from({ length: n }, (_, i) => ratio(d[i + 1], d[i]));
  return { mu, bstar2, d, L };
}

export type LLLResult = { basis: Mat; U: Mat; swaps: number; iterations: number };
/** Integral LLL. delta = [p, q] means delta = p / q (default 99/100; use [3, 4] for the original paper's value). */
export function lll(B0: Mat, delta: [bigint, bigint] = [99n, 100n], wantU = true): LLLResult {
  check(B0);
  const n = B0.length, b = clone(B0), U = wantU ? identity(n) : [], [p, q] = delta;
  const d: bigint[] = new Array(n + 2).fill(0n), L: bigint[][] = Array.from({ length: n + 2 }, () => new Array(n + 2).fill(0n));
  const R = (r: number) => b[r - 1];
  let swaps = 0, iterations = 0;
  d[0] = 1n; d[1] = dot(R(1), R(1));
  if (d[1] === 0n) throw new Error('The rows are linearly dependent (one is zero or a combination of the others), so they are not a lattice basis.');
  const red = (k: number, l: number) => {
    if (2n * abs(L[k][l]) <= d[l]) return;
    const t = roundDiv(L[k][l], d[l]);
    for (let c = 0; c < b[0].length; c++) R(k)[c] -= t * R(l)[c];
    if (wantU) for (let c = 0; c < n; c++) U[k - 1][c] -= t * U[l - 1][c];
    L[k][l] -= t * d[l];
    for (let i = 1; i < l; i++) L[k][i] -= t * L[l][i];
  };
  const swap = (k: number) => {
    [b[k - 1], b[k - 2]] = [b[k - 2], b[k - 1]];
    if (wantU) [U[k - 1], U[k - 2]] = [U[k - 2], U[k - 1]];
    for (let j = 1; j <= k - 2; j++) [L[k][j], L[k - 1][j]] = [L[k - 1][j], L[k][j]];
    const lam = L[k][k - 1], Bn = (d[k - 2] * d[k] + lam * lam) / d[k - 1];
    return { lam, Bn };
  };
  let k = 2, kmax = 1;
  while (k <= n) {
    iterations++;
    if (k > kmax) {
      kmax = k;
      for (let j = 1; j <= k; j++) {
        let u = dot(R(k), R(j));
        for (let i = 1; i < j; i++) u = (d[i] * u - L[k][i] * L[j][i]) / d[i - 1];
        if (j < k) L[k][j] = u; else { d[k] = u; if (u === 0n) throw new Error('The rows are linearly dependent (one is a combination of the others), so they are not a lattice basis.'); }
      }
    }
    red(k, k - 1);
    if (q * d[k] * d[k - 2] < p * d[k - 1] * d[k - 1] - q * L[k][k - 1] * L[k][k - 1]) {
      const { lam, Bn } = swap(k); swaps++;
      for (let i = k + 1; i <= kmax; i++) {
        const t = L[i][k];
        L[i][k] = (d[k] * L[i][k - 1] - lam * t) / d[k - 1];
        L[i][k - 1] = (Bn * t + lam * L[i][k]) / d[k];
      }
      d[k - 1] = Bn;
      k = Math.max(2, k - 1);
    } else {
      for (let l = k - 2; l >= 1; l--) red(k, l);
      k++;
    }
  }
  return { basis: b, U, swaps, iterations };
}

export const norm2 = (v: bigint[]) => dot(v, v);
/** Square root of a big integer, rounded down. */
export function isqrt(n: bigint): bigint {
  if (n < 0n) throw new Error('negative');
  if (n < 2n) return n;
  let x = 1n << BigInt((bitLen(n) + 1) >> 1);
  for (;;) { const y = (x + n / x) >> 1n; if (y >= x) return x; x = y; }
}
export const normFloat = (v: bigint[]) => Math.sqrt(toNum(norm2(v)));

export type Quality = { lengths: number[]; gsNorms: number[]; log2Vol: number; hermite: number; rootHermite: number; defect: number; first: number; lovasz: boolean };
/** Numbers that say how reduced a basis is. */
export function quality(b: Mat, delta = 0.99): Quality {
  const { mu, bstar2 } = gso(b), n = b.length;
  const gsNorms = bstar2.map((x) => Math.sqrt(x));
  const lengths = b.map(normFloat);
  const log2Vol = bstar2.reduce((s, x) => s + Math.log2(x) / 2, 0);
  const first = lengths[0], hermite = Math.pow(2, Math.log2(first) - log2Vol / n);
  const defect = Math.exp(lengths.reduce((s, l) => s + Math.log(l), 0) - bstar2.reduce((s, x) => s + Math.log(x) / 2, 0));
  let lovasz = true;
  for (let i = 1; i < n; i++) if (bstar2[i] < (delta - mu[i][i - 1] ** 2) * bstar2[i - 1] * (1 - 1e-9)) lovasz = false;
  for (let i = 1; i < n; i++) for (let j = 0; j < i; j++) if (Math.abs(mu[i][j]) > 0.5 + 1e-9) lovasz = false;
  return { lengths, gsNorms, log2Vol, hermite, rootHermite: Math.pow(hermite, 1 / n), defect, first, lovasz };
}

// ---- enumeration (Schnorr and Euchner 1994), in floating point on the Gram-Schmidt data ----
export type EnumResult = { x: number[]; dist2: number; nodes: number; complete: boolean };
/** Find integer x minimising sum_i (x_i + sum_{j>i} mu[j][i] x_j - t_i)^2 * bstar2[i] below R2 (the zero vector excluded when t is 0 and skipZero). */
export function enumerate(mu: number[][], bstar2: number[], R2: number, t: number[] | null, skipZero: boolean, maxNodes = 4_000_000): EnumResult | null {
  const n = bstar2.length, x = new Array(n).fill(0);
  let best: number[] | null = null, bestD = R2, nodes = 0, complete = true;
  const rec = (i: number, partial: number) => {
    if (nodes > maxNodes) { complete = false; return; }
    nodes++;
    let c = t ? t[i] : 0;
    for (let j = i + 1; j < n; j++) c -= x[j] * mu[j][i];
    const c0 = Math.round(c), sgn = c >= c0 ? 1 : -1;
    // zig-zag outward from the centre, nearest first: c0, c0 + s, c0 - s, c0 + 2s, ...
    for (let k = 0; ; k++) {
      const xi = k === 0 ? c0 : k % 2 === 1 ? c0 + sgn * ((k + 1) >> 1) : c0 - sgn * (k >> 1);
      const diff = xi - c, cost = partial + diff * diff * bstar2[i];
      if (cost >= bestD) break;
      x[i] = xi;
      if (i === 0) {
        if (!(skipZero && x.every((v) => v === 0))) { best = x.slice(); bestD = cost; }
      } else rec(i - 1, cost);
      x[i] = 0;
      if (!complete) return;
    }
  };
  rec(n - 1, 0);
  return best ? { x: best, dist2: bestD, nodes, complete } : null;
}
const combine = (b: Mat, x: number[]) => { const v = new Array(b[0].length).fill(0n); x.forEach((c, i) => { if (c !== 0) { const cb = BigInt(c); for (let k = 0; k < v.length; k++) v[k] += cb * b[i][k]; } }); return v; };

/** The exact shortest nonzero vector (floating-point enumeration after LLL, checked exactly). Rows must be independent. */
export function shortestVector(B: Mat) {
  const { basis } = lll(B, [99n, 100n], false), { mu, bstar2 } = gso(basis);
  const r = enumerate(mu, bstar2, bstar2[0] * 1.0000001 * 1 + 1e-9, null, true);
  const first = basis[0];
  let v = first, nodes = 0, complete = true;
  if (r) { nodes = r.nodes; complete = r.complete; const w = combine(basis, r.x); if (norm2(w) < norm2(v)) v = w; }
  return { vector: v, norm2: norm2(v), basis, nodes, complete };
}

/** Babai's nearest plane algorithm on the given basis (exact rational arithmetic). t has whole-number entries. */
export function babai(b: Mat, t: bigint[]) {
  const n = b.length, { d, L } = gsoInt(b);
  const w = t.slice(), coef: bigint[] = new Array(n).fill(0n);
  // mu_{n,j} = <w, bstar_j> / <bstar_j, bstar_j>; keep w as an integer vector scaled by nothing: use  <w, bstar_j> via integers.
  // <w, bstar_j> = <w, b_j> - sum_{i<j} mu_{j,i} <w, bstar_i>, with mu_{j,i} = L[j][i] / d[i]. Work with e_j = d_j * <w, bstar_j> / d_{j}... below in rationals.
  for (let k = n; k >= 1; k--) {
    // coefficient of w along bstar_k as a rational p/qd
    // numerator: g_k = <w, b_k> - sum_{i<k} (L[k][i] / d[i]) * g_i  with g_i = <w, bstar_i> (rational); store as [num, den]
    // To stay exact we recompute g_i from the current w using fractions.
    const g: [bigint, bigint][] = [];
    for (let j = 1; j <= k; j++) {
      let num = dot(w, b[j - 1]), den = 1n;
      for (let i = 1; i < j; i++) {
        // subtract L[j][i]/d[i] * g_i
        const [gn, gd] = g[i - 1];
        const sn = L[j][i] * gn, sd = d[i] * gd;
        num = num * sd - sn * den; den = den * sd;
        const gg = gcd(abs(num), den); if (gg > 1n) { num /= gg; den /= gg; }
      }
      g.push([num, den]);
    }
    // c = g_k / <bstar_k, bstar_k>, <bstar_k,bstar_k> = d[k]/d[k-1]
    const [gn, gd] = g[k - 1];
    const c = roundDiv(gn * d[k - 1], gd * d[k]);
    coef[k - 1] = c;
    if (c !== 0n) for (let m = 0; m < w.length; m++) w[m] -= c * b[k - 1][m];
  }
  const v = t.map((ti, i) => ti - w[i]);
  return { vector: v, coef, error: w, dist2: norm2(w) };
}
const gcd = (a: bigint, b: bigint): bigint => { while (b) [a, b] = [b, a % b]; return a; };
/** Babai's simple rounding: round the coordinates of t in the (reduced) basis. */
export function babaiRound(b: Mat, t: bigint[]) {
  // coordinates c solve c B = t; use Gram: c = t B^T (B B^T)^-1 -- solve with fraction-free elimination on the Gram matrix.
  const n = b.length, G = b.map((r) => b.map((s) => dot(r, s))), rhs = b.map((r) => dot(t, r));
  const sol = solveRational(G, rhs), coef = sol.map(([a, d]) => roundDiv(a, d));
  const v = combine(b, coef.map(Number)), w = t.map((ti, i) => ti - v[i]);
  void n;
  return { vector: v, coef, error: w, dist2: norm2(w) };
}
function solveRational(A: bigint[][], y: bigint[]): [bigint, bigint][] {
  const n = A.length, M: [bigint, bigint][][] = A.map((r, i) => [...r.map((v) => [v, 1n] as [bigint, bigint]), [y[i], 1n] as [bigint, bigint]]);
  const sub = (a: [bigint, bigint], b: [bigint, bigint]): [bigint, bigint] => norm([a[0] * b[1] - b[0] * a[1], a[1] * b[1]]);
  const mul = (a: [bigint, bigint], b: [bigint, bigint]): [bigint, bigint] => norm([a[0] * b[0], a[1] * b[1]]);
  const div = (a: [bigint, bigint], b: [bigint, bigint]): [bigint, bigint] => norm([a[0] * b[1], a[1] * b[0]]);
  function norm(a: [bigint, bigint]): [bigint, bigint] { let [p, q] = a; if (q < 0n) { p = -p; q = -q; } const g = gcd(abs(p), q); return g > 1n ? [p / g, q / g] : [p, q]; }
  for (let c = 0; c < n; c++) {
    let piv = c; while (piv < n && M[piv][c][0] === 0n) piv++;
    if (piv === n) throw new Error('singular');
    [M[c], M[piv]] = [M[piv], M[c]];
    for (let r = 0; r < n; r++) if (r !== c && M[r][c][0] !== 0n) { const f = div(M[r][c], M[c][c]); for (let k = c; k <= n; k++) M[r][k] = sub(M[r][k], mul(f, M[c][k])); }
  }
  return M.map((r, i) => div(r[n], r[i]));
}

/** Closest lattice vector to t: exact (enumeration, floating bound) after a Babai start. */
export function closestVector(B: Mat, t: bigint[]) {
  const { basis } = lll(B, [99n, 100n], false), { mu, bstar2 } = gso(basis), n = basis.length;
  const bab = babai(basis, t), rnd = babaiRound(basis, t);
  // target coordinates along the orthogonalised basis, in floats: t_i = <t, bstar_i> / |bstar_i|^2, via Gram-Schmidt on floats
  const bf = basis.map((r) => r.map(toNum)), tf = t.map(toNum), bs: number[][] = [];
  for (let i = 0; i < n; i++) { const v = bf[i].slice(); for (let j = 0; j < i; j++) { const m = dotF(bf[i], bs[j]) / dotF(bs[j], bs[j]); for (let k = 0; k < v.length; k++) v[k] -= m * bs[j][k]; } bs.push(v); }
  const tc = bs.map((s) => dotF(tf, s) / dotF(s, s));
  const r = enumerate(mu, bstar2, Number(bab.dist2) * 1.0000001 + 1e-9, tc, false);
  let best = bab.vector, bestD = bab.dist2, nodes = 0, complete = true;
  if (r) { nodes = r.nodes; complete = r.complete; const v = combine(basis, r.x), w = t.map((ti, i) => ti - v[i]), dd = norm2(w); if (dd < bestD) { best = v; bestD = dd; } }
  return { babai: bab, rounding: rnd, exact: { vector: best, error: t.map((ti, i) => ti - best[i]), dist2: bestD, nodes, complete }, basis };
}
const dotF = (a: number[], b: number[]) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };

export type BKZResult = { basis: Mat; tours: number; insertions: number; history: number[]; converged: boolean };
/** BKZ with block size beta (Schnorr and Euchner 1994): enumerate the shortest vector of each projected block, insert it, re-run LLL. */
export function bkz(B0: Mat, beta: number, maxTours = 8, delta: [bigint, bigint] = [99n, 100n]): BKZResult {
  let b = lll(B0, delta, false).basis;
  const n = b.length; beta = Math.max(2, Math.min(beta, n));
  let insertions = 0, tours = 0, converged = false; const history: number[] = [normFloat(b[0])];
  for (; tours < maxTours; tours++) {
    let changed = false;
    for (let k = 0; k < n - 1; k++) {
      const h = Math.min(k + beta, n), { mu, bstar2 } = gso(b);
      const sub = mu.slice(k, h).map((r) => r.slice(k, h)), bs = bstar2.slice(k, h);
      const r = enumerate(sub, bs, bs[0] * (1 - 1e-7), null, true);
      if (!r) continue;
      const c = r.x.map((v) => BigInt(v)), rows = b.slice(k, h).map((x) => x.slice());
      // Euclid on the coefficients so that the new vector becomes one basis row
      let skip = false;
      for (;;) {
        const nz = c.map((v, i) => [abs(v), i] as [bigint, number]).filter(([v]) => v !== 0n).sort((a, z) => (a[0] < z[0] ? -1 : a[0] > z[0] ? 1 : 0));
        if (nz.length === 1) { const i = nz[0][1]; if (abs(c[i]) !== 1n) { skip = true; break; } if (c[i] < 0n) rows[i] = rows[i].map((v) => -v); const row = rows.splice(i, 1)[0]; rows.unshift(row); break; }
        const [, i] = nz[0];
        for (let m = 1; m < nz.length; m++) { const j = nz[m][1], qd = c[j] / c[i]; c[j] -= qd * c[i]; for (let z = 0; z < rows[i].length; z++) rows[i][z] += qd * rows[j][z]; }
        // b_i' = b_i + qd b_j keeps v = c_i b_i' + (c_j - qd c_i) b_j
        // (rows[i] was updated for every j at once: valid because each j only changes its own coefficient)
      }
      if (skip) continue;
      const nb = [...b.slice(0, k), ...rows, ...b.slice(h)];
      b = lll(nb, delta, false).basis; insertions++; changed = true;
    }
    history.push(normFloat(b[0]));
    if (!changed) { converged = true; break; }
  }
  return { basis: b, tours: tours + (converged ? 1 : 0), insertions, history, converged };
}

// ---- fixed-point constants and integer relations ----
const pow10 = (n: number) => 10n ** BigInt(n);
/** atanh(1/m) times 10^G, for an integer m > 1. */
function atanhInv(m: bigint, G: number): bigint {
  const one = pow10(G); let term = one / m, s = term; const m2 = m * m;
  for (let k = 3n; term !== 0n; k += 2n) { term /= m2; s += term / k; }
  return s;
}
function atanInv(m: bigint, G: number): bigint {
  const one = pow10(G); let term = one / m, s = term; const m2 = m * m; let sign = -1n;
  for (let k = 3n; term !== 0n; k += 2n) { term /= m2; s += (sign * term) / k; sign = -sign; }
  return s;
}
const piFixed = (G: number) => 16n * atanInv(5n, G) - 4n * atanInv(239n, G);
const ln2Fixed = (G: number) => 2n * atanhInv(3n, G);
function eFixed(G: number) { const one = pow10(G); let t = one, s = one; for (let k = 1n; t !== 0n; k++) { t /= k; s += t; } return s; }
function lnFixed(N: bigint, G: number): bigint {
  if (N < 1n) throw new Error('ln needs a whole number of at least 1');
  const one = pow10(G); let s = 0n, m = N;
  while (m >= 2n) { m /= 2n; s++; }
  const l2 = ln2Fixed(G); let res = BigInt(s) * l2;
  // N / 2^s in [1, 2): ln = 2 atanh((x-1)/(x+1)), computed as a series in z = (N - 2^s) / (N + 2^s)
  const pw = 1n << s, z = ((N - pw) * one) / (N + pw);
  if (z !== 0n) { let term = z, sum = z; const z2 = (z * z) / one; for (let k = 3n; term !== 0n; k += 2n) { term = (term * z2) / one; sum += term / k; } res += 2n * sum; }
  return res;
}
function irootFixed(N: bigint, k: number, G: number): bigint {
  const target = N * pow10(G * k); let lo = 0n, hi = 1n; while (hi ** BigInt(k) <= target) hi <<= 1n;
  while (lo < hi - 1n) { const mid = (lo + hi) >> 1n; if (mid ** BigInt(k) <= target) lo = mid; else hi = mid; }
  return lo;
}
function zeta3Fixed(G: number): bigint {
  // zeta(3) = 5/2 * sum_{n>=1} (-1)^(n-1) / (n^3 C(2n,n))
  const one = pow10(G); let s = 0n, c = 1n; // c = C(2n, n)
  for (let n = 1n; ; n++) {
    c = (c * (2n * n) * (2n * n - 1n)) / (n * n);
    const t = one / (n * n * n * c); if (t === 0n) break;
    s += n % 2n === 1n ? t : -t;
  }
  return (5n * s) / 2n;
}
/** Parse a number like 3.14159, pi, e, phi, sqrt(2), cbrt(5), root(7,3), ln(3), zeta(3) into round(value * 10^digits). */
function fixedAtom(text: string, digits: number): bigint {
  const G = digits + 30, s = text.trim().toLowerCase().replace(/\s+/g, '');
  let v: bigint, m: RegExpMatchArray | null;
  const fin = (x: bigint) => roundDiv(x, pow10(30));
  if ((m = s.match(/^([+-]?)(\d*)\.?(\d*)(?:e([+-]?\d+))?$/)) && (m[2] || m[3]) && !/^[+-]?e/.test(s)) {
    let int = BigInt((m[2] || '0') + (m[3] || '')), ex = (m[4] ? Number(m[4]) : 0) - (m[3] || '').length + digits;
    if (Math.abs(ex) > 5000) throw new Error(`The exponent in "${text}" is too large.`);
    v = ex >= 0 ? int * pow10(ex) : roundDiv(int, pow10(-ex));
    return m[1] === '-' ? -v : v;
  }
  const neg = s.startsWith('-'), t = s.replace(/^[+-]/, '');
  if (t === 'pi') v = fin(piFixed(G));
  else if (t === 'e') v = fin(eFixed(G));
  else if (t === 'phi') v = fin((pow10(G) + irootFixed(5n, 2, G)) / 2n);
  else if ((m = t.match(/^sqrt\((\d+)\)$/))) v = fin(irootFixed(BigInt(m[1]), 2, G));
  else if ((m = t.match(/^cbrt\((\d+)\)$/))) v = fin(irootFixed(BigInt(m[1]), 3, G));
  else if ((m = t.match(/^root\((\d+),(\d+)\)$/)) && Number(m[2]) >= 2 && Number(m[2]) <= 60) v = fin(irootFixed(BigInt(m[1]), Number(m[2]), G));
  else if ((m = t.match(/^ln\((\d+)\)$/))) v = fin(lnFixed(BigInt(m[1]), G));
  else if (t === 'zeta(3)') v = fin(zeta3Fixed(G));
  else throw new Error(`I do not know "${text}". Use a decimal like 1.41421356, or pi, e, phi, sqrt(2), cbrt(5), root(7,3), ln(3), zeta(3).`);
  return neg ? -v : v;
}

/** A sum of terms like 3*sqrt(2) - ln(5)/2 + 0.25, each a number from fixedAtom times or divided by whole numbers. */
export const fixedValue = (text: string, digits: number): bigint => roundDiv(fixedSum(text, digits + 12), pow10(12));
function fixedSum(text: string, digits: number): bigint {
  const src = text.replace(/\s+/g, '');
  if (!src) throw new Error('Enter a number.');
  const terms: string[] = []; let depth = 0, cur = '';
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === '(') depth++; if (ch === ')') depth--;
    const expo = /^[+-]?[\d.]+e$/i.test(cur);
    if (depth === 0 && (ch === '+' || ch === '-') && i > 0 && !expo && !/[*/(,]/.test(src[i - 1])) { terms.push(cur); cur = ch; } else cur += ch;
  }
  terms.push(cur);
  let total = 0n;
  for (const term of terms) {
    const neg = term.startsWith('-'), body = term.replace(/^[+-]/, '');
    const parts = body.split(/([*/])(?![^(]*\))/); let atom: string | null = null, mul = 1n, div = 1n, pending = '*';
    for (const part of parts) {
      if (part === '*' || part === '/') { pending = part; continue; }
      if (/^\d+$/.test(part) && (atom !== null || pending === '/' || parts.length > 1)) { if (pending === '*') mul *= BigInt(part); else div *= BigInt(part); continue; }
      if (atom !== null || pending === '/') throw new Error(`I can only multiply or divide by whole numbers here, not "${part}".`);
      atom = part;
    }
    const v = atom === null ? BigInt(1) * pow10(digits) : fixedAtom(atom, digits);
    const val = roundDiv(v * mul, div);
    total += neg ? -val : val;
  }
  return total;
}

export type RelationResult = { coefficients: bigint[]; residual: number; norm: number; found: boolean; threshold: number; basis: Mat; digits: number; text: string };
/** Find small integers m with m_1 x_1 + ... + m_n x_n = 0, where x_i are given scaled by 10^digits (LLL on the matrix [I | x]). */
export function integerRelation(X: bigint[], digits: number): RelationResult {
  const n = X.length; if (n < 2) throw new Error('Give at least two numbers.');
  if (X.every((x) => x === 0n)) throw new Error('All the numbers are zero.');
  const B: Mat = X.map((x, i) => [...Array.from({ length: n }, (_, j) => (i === j ? 1n : 0n)), x]);
  const { basis } = lll(B, [99n, 100n], false);
  const row = basis[0]; let m = row.slice(0, n); for (const v of m) { if (v !== 0n) { if (v < 0n) m = m.map((u) => -u); break; } }
  const D = 10 ** Math.min(digits, 300), res = Math.abs(toNum(dot(m, X))) / D;
  const sum = m.reduce((s, v) => s + Math.abs(toNum(v)), 0), maxm = Math.max(...m.map((v) => Math.abs(toNum(v)))), thr = sum / D;
  // real relation: the residual is only rounding noise (at most half a unit in the last place per term) and the
  // coefficients are far smaller than the 10^(digits/n) a random lattice would give
  const found = m.some((v) => v !== 0n) && res <= thr + 1e-300 && maxm < 10 ** (digits / n) / 10;
  return { coefficients: m, residual: res, norm: Math.sqrt(toNum(norm2(m))), found, threshold: thr, basis, digits, text: relationText(m) };
}
const relationText = (m: bigint[]) => m.map((v, i) => (v === 0n ? '' : `${v < 0n ? '-' : '+'} ${abs(v) === 1n ? '' : abs(v) + '*'}x${i + 1}`)).filter(Boolean).join(' ').replace(/^\+ /, '') + ' = 0';
/** Minimal-polynomial search: a relation among 1, x, x^2, ..., x^degree. Returns coefficients from the constant term upward. */
export function minimalPolynomial(x: string, degree: number, digits: number): RelationResult {
  if (degree < 1 || degree > 30) throw new Error('Choose a degree from 1 to 30.');
  const G = digits + 30 + degree * 4, v = fixedValue(x, G), one = pow10(G), pw: bigint[] = [one];
  for (let k = 1; k <= degree; k++) pw.push(roundDiv(pw[k - 1] * v, one));
  const X = pw.map((p) => roundDiv(p, pow10(G - digits)));
  const r = integerRelation(X, digits);
  r.text = polyText(r.coefficients);
  return r;
}
export function polyText(c: bigint[]): string {
  const terms: string[] = [];
  for (let k = c.length - 1; k >= 0; k--) { const a = c[k]; if (a === 0n) continue; const aa = abs(a), body = k === 0 ? String(aa) : (aa === 1n ? '' : aa + '*') + 'x' + (k > 1 ? '^' + k : ''); terms.push((a < 0n ? '- ' : terms.length ? '+ ' : '') + body); }
  return (terms.join(' ').replace(/^- /, '-') || '0') + ' = 0';
}

// ---- knapsack (subset sum) by the lattice of Coster, LaMacchia, Odlyzko and Schnorr (1991) ----
export type KnapsackResult = { solution: number[] | null; basisSize: number; density: number; reducedRows: number; sum: bigint; nodes: number };
export function knapsack(a: bigint[], s: bigint, blockSize = 0): KnapsackResult {
  const n = a.length; if (n < 2) throw new Error('Give at least two weights.');
  if (a.some((v) => v <= 0n)) throw new Error('The weights must be positive whole numbers.');
  const N = isqrt(BigInt(n)) + 1n, maxBits = Math.max(...a.map((v) => bitLen(v)));
  const B: Mat = [];
  for (let i = 0; i < n; i++) B.push([...Array.from({ length: n }, (_, j) => (i === j ? 2n : 0n)), N * a[i]]);
  B.push([...new Array(n).fill(1n), N * s]);
  const red = blockSize > 2 ? bkz(B, blockSize, 6).basis : lll(B, [99n, 100n], false).basis;
  let solution: number[] | null = null;
  for (const r of red) {
    if (r[n] !== 0n) continue;
    if (!r.slice(0, n).every((v) => v === 1n || v === -1n)) continue;
    for (const sg of [1n, -1n]) {
      const x = r.slice(0, n).map((v) => Number((1n - sg * v) / 2n)); // 2 x_i - 1 = -v  or  v
      let sum = 0n; x.forEach((xi, i) => { if (xi) sum += a[i]; });
      if (sum === s && x.every((v) => v === 0 || v === 1)) { solution = x; break; }
    }
    if (solution) break;
  }
  let sum = 0n; if (solution) solution.forEach((xi, i) => { if (xi) sum += a[i]; });
  return { solution, basisSize: n + 1, density: n / maxBits, reducedRows: red.length, sum, nodes: 0 };
}
/** A small seeded random generator (mulberry32) so examples repeat. */
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function randomKnapsack(n: number, bits: number, seed: number) {
  const r = rng(seed), a: bigint[] = [];
  for (let i = 0; i < n; i++) { let v = 0n; for (let k = 0; k < bits; k += 24) v = (v << 24n) + BigInt(Math.floor(r() * 16777216)); a.push((v % (1n << BigInt(bits))) + 1n); }
  const x = a.map(() => (r() < 0.5 ? 1 : 0)); if (x.every((v) => !v)) x[0] = 1;
  let s = 0n; x.forEach((xi, i) => { if (xi) s += a[i]; });
  return { a, s, x };
}
/** Parse a matrix of whole numbers: rows on lines, entries split by spaces, commas, semicolons or tabs. */
export function parseMatrix(text: string): Mat {
  const rows = text.split(/\r?\n/).map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean).map((l) => l.replace(/^\[|\]$/g, '').split(/[\s,;|]+/).filter(Boolean));
  if (!rows.length) throw new Error('Enter the basis, one vector per line.');
  return rows.map((r, i) => r.map((c) => { if (!/^[+-]?\d+$/.test(c)) throw new Error(`Row ${i + 1}: "${c}" is not a whole number.`); return BigInt(c); }));
}
export const fmtVec = (v: bigint[]) => '(' + v.join(', ') + ')';
