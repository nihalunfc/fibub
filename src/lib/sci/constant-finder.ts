// Constant finder: an inverse symbolic calculator. Type a decimal and find what it is.
// Arbitrary-precision fixed point with BigInt (no dependency), famous constants computed to the digits you need,
// PSLQ (Ferguson and Bailey) and LLL integer-relation searches, algebraic-number detection, continued fractions.
// Plain TypeScript, no DOM. Checked against mpmath in tests/research2/constant-finder.mjs.

export class CfError extends Error {}
export type Fx = bigint; // value * 10^W, with W given by the caller

// ---------- fixed-point helpers ----------
const P10 = (n: number): bigint => 10n ** BigInt(Math.max(0, n));
const babs = (a: bigint) => (a < 0n ? -a : a);
export function isqrt(n: bigint): bigint {
  if (n < 0n) throw new CfError('Square root of a negative number.');
  if (n < 2n) return n;
  let x = 1n << BigInt((n.toString(2).length + 1) >> 1);
  for (;;) { const y = (x + n / x) >> 1n; if (y >= x) return x; x = y; }
}
const rdiv = (a: bigint, b: bigint): bigint => { // round(a/b), b != 0
  if (b < 0n) { a = -a; b = -b; }
  return a >= 0n ? (2n * a + b) / (2n * b) : -((-2n * a + b) / (2n * b));
};
export const log10Big = (a: bigint): number => { a = babs(a); if (a === 0n) return -Infinity; const s = a.toString(); const k = Math.min(15, s.length); return Math.log10(Number(s.slice(0, k))) + (s.length - k); };

// ---------- constants ----------
function atanInv(n: bigint, W: number, hyper = false): Fx { // atan(1/n) or atanh(1/n)
  const S = P10(W), n2 = n * n;
  let t = S / n, sum = t, k = 1n;
  for (;;) { t /= n2; if (t === 0n) break; k += 2n; const term = t / k; sum += hyper || ((k >> 1n) & 1n) === 0n ? term : -term; }
  return sum;
}
const piRaw = (W: number) => 16n * atanInv(5n, W) - 4n * atanInv(239n, W);
function expFx(x: Fx, W: number): Fx { // e^x for moderate |x|, extra guard digits inside
  const g = W + 12, S = P10(g); x *= P10(12);
  let r = 0; while (babs(x) > S / 8n) { x /= 2n; r++; }
  let term = S, sum = S;
  for (let k = 1n; ; k++) { term = (term * x) / S / k; if (term === 0n) break; sum += term; }
  for (let i = 0; i < r; i++) sum = (sum * sum) / S;
  return sum / P10(12);
}
function lnFx(y: Fx, W: number): Fx { // ln y by Newton on exp
  if (y <= 0n) throw new CfError('Logarithm of a non-positive number.');
  const S = P10(W);
  const f = Number(y * 1000000n / S) / 1e6; // ok for moderate y
  let z = BigInt(Math.round(Math.log(f) * 1e15)) * (S / 10n ** 15n || 1n);
  if (W < 15) z = BigInt(Math.round(Math.log(f) * Number(S)));
  const iters = Math.ceil(Math.log2(Math.max(2, W / 12))) + 2;
  for (let i = 0; i < iters; i++) { const e = expFx(z, W); z += (2n * (y - e) * S) / (y + e); }
  return z;
}
const sqrtFx = (a: Fx, W: number): Fx => isqrt(a * P10(W));
const sqrtInt = (n: number, W: number): Fx => isqrt(BigInt(n) * P10(2 * W));
const ln2Raw = (W: number) => 2n * atanInv(3n, W, true);
function lnInt(n: number, W: number): Fx {
  const l2 = ln2Raw(W);
  switch (n) {
    case 2: return l2;
    case 3: return l2 + 2n * atanInv(5n, W, true);
    case 5: return 2n * l2 + 2n * atanInv(9n, W, true);
    case 7: return 3n * l2 - 2n * atanInv(15n, W, true);
    case 10: return l2 + lnInt(5, W);
    default: return lnFx(BigInt(n) * P10(W), W);
  }
}
function eulerGamma(W: number): Fx { // Brent and McMillan (1980), algorithm B3
  const g = W + 25, S = P10(g);
  const n = Math.ceil((g * Math.LN10) / 4) + 2, N = BigInt(n), n2 = N * N;
  let A = -lnFx(N * S, g), B = S, U = A, V = B;
  for (let k = 1n; ; k++) {
    B = (B * n2) / (k * k);
    A = ((A * n2) / k + B) / k;
    U += A; V += B;
    if (k > BigInt(n) && B === 0n && A === 0n) break;
    if (k > BigInt(8 * n + 100)) break;
  }
  return ((U * S) / V) / P10(25);
}
function zetaOdd(s: number, W: number): Fx { // Borwein's algorithm (2000) for eta(s), then zeta = eta / (1 - 2^(1-s))
  const g = W + 12, S = P10(g), n = Math.ceil(1.31 * g) + 6, N = BigInt(n);
  const d: bigint[] = []; let t = 1n, acc = 0n;
  for (let i = 0; i <= n; i++) {
    acc += t; d.push(N * acc);
    t = (t * 4n * (N + BigInt(i)) * (N - BigInt(i))) / (BigInt(2 * i + 1) * BigInt(2 * i + 2));
  }
  // t_i should be exact integers; d_k = n * sum_{i<=k} t_i  (t_0 = 1)
  const dn = d[n];
  let sum = 0n;
  for (let k = 0; k < n; k++) { const q = ((d[k] - dn) * S) / (BigInt(k + 1) ** BigInt(s)); sum += k % 2 ? -q : q; }
  const eta = -sum / dn;
  const den = S - (S >> BigInt(s - 1)); // 1 - 2^(1-s)
  return ((eta * S) / den) / P10(12);
}
function catalan(W: number): Fx {
  const g = W + 10, S = P10(g);
  const pi = piRaw(g), s3 = sqrtInt(3, g);
  const L = lnFx(2n * S + s3, g);
  let t = S, sum = S;
  for (let n = 0n; ; n++) { t = (t * (2n * n + 1n) * (n + 1n)) / (2n * (2n * n + 3n) ** 2n); if (t === 0n) break; sum += t; }
  return ((pi * L) / (8n * S) + (3n * sum) / 8n) / P10(10);
}

export type Atom = { id: string; label: string; ascii: string; fn: (W: number) => Fx; blurb: string };
const S10 = (W: number) => P10(W);
export const ATOMS: Atom[] = [
  { id: 'pi', label: 'π', ascii: 'pi', fn: (W) => piRaw(W), blurb: 'Archimedes constant, circumference over diameter' },
  { id: 'pi2', label: 'π²', ascii: 'pi^2', fn: (W) => { const g = W + 5, p = piRaw(g); return (p * p / P10(g)) / P10(5); }, blurb: 'π squared (ζ(2) = π²/6)' },
  { id: 'pi3', label: 'π³', ascii: 'pi^3', fn: (W) => { const g = W + 5, p = piRaw(g); return (((p * p) / P10(g)) * p / P10(g)) / P10(5); }, blurb: 'π cubed' },
  { id: 'invpi', label: '1/π', ascii: '1/pi', fn: (W) => { const g = W + 5; return (P10(2 * g) / piRaw(g)) / P10(5); }, blurb: 'one over π' },
  { id: 'e', label: 'e', ascii: 'e', fn: (W) => expFx(S10(W), W), blurb: 'Euler number, base of natural logarithms' },
  { id: 'gamma', label: 'γ', ascii: 'gamma', fn: (W) => eulerGamma(W), blurb: 'Euler-Mascheroni constant' },
  { id: 'ln2', label: 'ln 2', ascii: 'ln2', fn: (W) => ln2Raw(W), blurb: 'natural logarithm of 2' },
  { id: 'ln3', label: 'ln 3', ascii: 'ln3', fn: (W) => lnInt(3, W), blurb: 'natural logarithm of 3' },
  { id: 'ln5', label: 'ln 5', ascii: 'ln5', fn: (W) => lnInt(5, W), blurb: 'natural logarithm of 5' },
  { id: 'lnpi', label: 'ln π', ascii: 'ln(pi)', fn: (W) => { const g = W + 5; return lnFx(piRaw(g), g) / P10(5); }, blurb: 'natural logarithm of π' },
  { id: 'sqrt2', label: '√2', ascii: 'sqrt(2)', fn: (W) => sqrtInt(2, W), blurb: 'square root of 2' },
  { id: 'sqrt3', label: '√3', ascii: 'sqrt(3)', fn: (W) => sqrtInt(3, W), blurb: 'square root of 3' },
  { id: 'sqrt5', label: '√5', ascii: 'sqrt(5)', fn: (W) => sqrtInt(5, W), blurb: 'square root of 5 (golden ratio = (1+√5)/2)' },
  { id: 'sqrt6', label: '√6', ascii: 'sqrt(6)', fn: (W) => sqrtInt(6, W), blurb: 'square root of 6' },
  { id: 'sqrt7', label: '√7', ascii: 'sqrt(7)', fn: (W) => sqrtInt(7, W), blurb: 'square root of 7' },
  { id: 'zeta3', label: 'ζ(3)', ascii: 'zeta(3)', fn: (W) => zetaOdd(3, W), blurb: "Apéry's constant" },
  { id: 'zeta5', label: 'ζ(5)', ascii: 'zeta(5)', fn: (W) => zetaOdd(5, W), blurb: 'zeta function at 5' },
  { id: 'zeta7', label: 'ζ(7)', ascii: 'zeta(7)', fn: (W) => zetaOdd(7, W), blurb: 'zeta function at 7' },
  { id: 'catalan', label: 'G', ascii: 'catalan', fn: (W) => catalan(W), blurb: "Catalan's constant" },
];
export const ATOM_BY_ID: Record<string, Atom> = Object.fromEntries(ATOMS.map((a) => [a.id, a]));
const ALIASES: Record<string, string> = { 'π': 'pi', 'pi': 'pi', 'pi^2': 'pi2', 'π²': 'pi2', 'pi2': 'pi2', 'pi^3': 'pi3', 'π³': 'pi3', '1/pi': 'invpi', '1/π': 'invpi', 'e': 'e', 'γ': 'gamma', 'gamma': 'gamma', 'euler': 'gamma', 'ln2': 'ln2', 'log2': 'ln2', 'ln(2)': 'ln2', 'ln3': 'ln3', 'ln(3)': 'ln3', 'ln5': 'ln5', 'ln(5)': 'ln5', 'ln(pi)': 'lnpi', 'lnpi': 'lnpi', 'sqrt2': 'sqrt2', 'sqrt(2)': 'sqrt2', '√2': 'sqrt2', 'sqrt3': 'sqrt3', 'sqrt(3)': 'sqrt3', '√3': 'sqrt3', 'sqrt5': 'sqrt5', 'sqrt(5)': 'sqrt5', '√5': 'sqrt5', 'sqrt6': 'sqrt6', 'sqrt(6)': 'sqrt6', 'sqrt7': 'sqrt7', 'sqrt(7)': 'sqrt7', 'zeta3': 'zeta3', 'zeta(3)': 'zeta3', 'ζ(3)': 'zeta3', 'apery': 'zeta3', 'zeta5': 'zeta5', 'zeta(5)': 'zeta5', 'ζ(5)': 'zeta5', 'zeta7': 'zeta7', 'zeta(7)': 'zeta7', 'ζ(7)': 'zeta7', 'catalan': 'catalan', 'g': 'catalan' };
export const atomFromName = (s: string): Atom | null => ATOM_BY_ID[ALIASES[s.trim().toLowerCase()] ?? ''] ?? null;

const cache = new Map<string, Fx>();
export function atomValue(id: string, W: number): Fx { // a constant to W digits, cached; computed with guard digits
  const k = id + ':' + W; const c = cache.get(k); if (c !== undefined) return c;
  const v = ATOM_BY_ID[id].fn(W + 6) / P10(6); cache.set(k, v); return v;
}
export function goldenRatio(W: number): Fx { return (P10(W) + sqrtInt(5, W)) / 2n; }
/** pi/4 = 4 atan(1/5) - atan(1/239) pieces, for checks and examples. */
export const atanOverN = (n: number, W: number) => atanInv(BigInt(n), W);
/** BBP-type sum S_j = sum_k 16^-k / (8k+j), for checks and examples. */
export function bbpSum(j: number, W: number): Fx {
  const S = P10(W); let t = S, sum = 0n;
  for (let k = 0n; t > 0n; k++) { sum += t / (8n * k + BigInt(j)); t /= 16n; }
  return sum;
}

// ---------- parsing ----------
export type Dec = { neg: boolean; N: bigint; f: number; digits: number; text: string };
export function parseDecimal(s: string): Dec {
  const raw = s.trim().replace(/[\s_,']/g, '').replace(/…|\.\.\.$/g, '').replace('−', '-');
  const m = /^([+-])?(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(raw);
  if (!m || (!m[2] && !m[3])) throw new CfError('Type a decimal number such as 1.6449340668482264365 (digits, one point, optional e-notation).');
  const ip = m[2] || '0', fp = m[3] || '', ex = m[4] ? parseInt(m[4], 10) : 0;
  let f = fp.length - ex, N = BigInt(ip + fp);
  if (f < 0) { N *= P10(-f); f = 0; }
  const sig = (ip + fp).replace(/^0+/, '');
  const digits = Math.max(1, sig.length - (ex > 0 ? 0 : 0));
  if (N === 0n) throw new CfError('The number is zero, so there is nothing to identify.');
  if (f > 1200 || digits > 1200) throw new CfError('That is more than 1200 digits. Use up to about 300.');
  return { neg: m[1] === '-', N, f, digits, text: raw };
}

// ---------- LLL (integral version, Cohen Algorithm 2.6.7) ----------
export function lll(rows: bigint[][]): bigint[][] {
  const n = rows.length; if (n < 2) return rows.map((r) => r.slice());
  const b = rows.map((r) => r.slice());
  const dot = (u: bigint[], v: bigint[]) => { let s = 0n; for (let i = 0; i < u.length; i++) s += u[i] * v[i]; return s; };
  const d: bigint[] = new Array(n + 1).fill(0n), lam: bigint[][] = Array.from({ length: n }, () => new Array(n).fill(0n));
  d[0] = 1n; d[1] = dot(b[0], b[0]);
  let k = 1, kmax = 0; // zero-based: rows 0..n-1, d index = row+1
  const red = (kk: number, l: number) => {
    if (babs(2n * lam[kk][l]) > d[l + 1]) {
      const q = rdiv(lam[kk][l], d[l + 1]);
      for (let i = 0; i < b[kk].length; i++) b[kk][i] -= q * b[l][i];
      lam[kk][l] -= q * d[l + 1];
      for (let i = 0; i < l; i++) lam[kk][i] -= q * lam[l][i];
    }
  };
  let guard = 0;
  while (k < n) {
    if (k > kmax) {
      kmax = k;
      for (let j = 0; j <= k; j++) {
        let u = dot(b[k], b[j]);
        for (let i = 0; i < j; i++) u = (d[i + 1] * u - lam[k][i] * lam[j][i]) / d[i];
        if (j < k) lam[k][j] = u; else d[k + 1] = u;
      }
      if (d[k + 1] === 0n) throw new CfError('The search vectors are linearly dependent.');
    }
    red(k, k - 1);
    if (4n * d[k + 1] * d[k - 1] < 3n * d[k] * d[k] - 4n * lam[k][k - 1] * lam[k][k - 1]) {
      // swap k and k-1
      [b[k], b[k - 1]] = [b[k - 1], b[k]];
      for (let j = 0; j < k - 1; j++) [lam[k][j], lam[k - 1][j]] = [lam[k - 1][j], lam[k][j]];
      const L = lam[k][k - 1], B = (d[k - 1] * d[k + 1] + L * L) / d[k];
      for (let i = k + 1; i <= kmax; i++) {
        const t = lam[i][k];
        lam[i][k] = (d[k + 1] * lam[i][k - 1] - L * t) / d[k];
        lam[i][k - 1] = (B * t + L * lam[i][k]) / d[k + 1];
      }
      d[k] = B;
      k = Math.max(1, k - 1);
    } else {
      for (let l = k - 2; l >= 0; l--) red(k, l);
      k++;
    }
    if (++guard > 200000) throw new CfError('The lattice reduction took too long.');
  }
  return b;
}

// ---------- integer relation search ----------
export type Basis = { label: string; v: Fx; u: Fx }; // v: value * 10^W; u: how much the basis element moves when x moves by 1 (value * 10^W)
export type Relation = { coef: bigint[]; method: 'PSLQ' | 'LLL'; residualLog10: number };

function verify(coef: bigint[], basis: Basis[], W: number, delta: bigint): { ok: boolean; res: bigint } {
  // |sum a_i v_i| must be within what the rounding of x allows: delta * sum |a_i| u_i, plus tiny slack for the constants
  let s = 0n, tol = 0n, slack = 0n;
  for (let i = 0; i < coef.length; i++) { s += coef[i] * basis[i].v; tol += babs(coef[i]) * basis[i].u; slack += babs(coef[i]); }
  const allowed = (delta * tol) / P10(W) + slack * 4n + 1n; // delta is scaled by 10^W too
  return { ok: babs(s) <= allowed, res: babs(s) };
}

/** PSLQ in fixed point. Returns a relation (not yet verified) or null. */
export function pslq(xs: Fx[], W: number, eps: bigint, maxNorm: bigint, maxIter = 6000): bigint[] | null {
  const n = xs.length, S = P10(W);
  if (n < 2) return null;
  const mul = (a: bigint, b: bigint) => (a * b) / S, div = (a: bigint, b: bigint) => (a * S) / b;
  const rd = (a: bigint, b: bigint) => rdiv(a, b);
  let x = xs.slice(), s: bigint[] = new Array(n).fill(0n);
  let tail = 0n; for (let k = n - 1; k >= 0; k--) { tail += x[k] * x[k]; s[k] = isqrt(tail); }
  if (s[0] === 0n) return null;
  const t0 = s[0]; x = x.map((v) => div(v, t0)); s = s.map((v) => div(v, t0));
  const A: bigint[][] = [], B: bigint[][] = [], H: bigint[][] = [];
  for (let i = 0; i < n; i++) { A.push(new Array(n).fill(0n)); B.push(new Array(n).fill(0n)); A[i][i] = 1n; B[i][i] = 1n; H.push(new Array(n - 1).fill(0n)); }
  for (let j = 0; j < n - 1; j++) {
    H[j][j] = s[j + 1] === 0n && s[j] === 0n ? 0n : div(s[j + 1], s[j]);
    for (let i = j + 1; i < n; i++) H[i][j] = s[j] === 0n || s[j + 1] === 0n ? 0n : -div(mul(x[i], x[j]), mul(s[j], s[j + 1]));
  }
  const reduceH = (startI: number, m: number) => {
    for (let i = startI; i < n; i++) {
      for (let j = Math.min(i - 1, m < 0 ? i - 1 : m + 1); j >= 0; j--) {
        if (H[j][j] === 0n) continue;
        const t = rd(H[i][j], H[j][j]);
        if (t === 0n) continue;
        x[j] += t * x[i];
        for (let k = 0; k <= j; k++) H[i][k] -= t * H[j][k];
        for (let k = 0; k < n; k++) { A[i][k] -= t * A[j][k]; B[k][j] += t * B[k][i]; }
      }
    }
  };
  reduceH(1, -1);
  // gamma = sqrt(4/3): compare gamma^i |H_ii| using floats of the log
  const lg = Math.log(Math.sqrt(4 / 3));
  for (let it = 0; it < maxIter; it++) {
    let best = -Infinity, m = 0;
    for (let i = 0; i < n - 1; i++) { const h = babs(H[i][i]); if (h === 0n) continue; const v = lg * (i + 1) + Math.log(Number(h > 10n ** 300n ? h / 10n ** 280n : h)) - (h > 10n ** 300n ? 280 * Math.LN10 : 0); if (v > best) { best = v; m = i; } }
    // swap m, m+1
    [x[m], x[m + 1]] = [x[m + 1], x[m]];
    [A[m], A[m + 1]] = [A[m + 1], A[m]];
    [H[m], H[m + 1]] = [H[m + 1], H[m]];
    for (let k = 0; k < n; k++) [B[k][m], B[k][m + 1]] = [B[k][m + 1], B[k][m]];
    if (m <= n - 3) {
      const a = H[m][m], b = H[m][m + 1];
      const t0 = isqrt(a * a + b * b) ; // scaled by S
      if (t0 !== 0n) {
        const t1 = div(a, t0), t2 = div(b, t0);
        for (let i = m; i < n; i++) {
          const t3 = H[i][m], t4 = H[i][m + 1];
          H[i][m] = mul(t1, t3) + mul(t2, t4);
          H[i][m + 1] = -mul(t2, t3) + mul(t1, t4);
        }
      }
    }
    reduceH(m, m);
    // termination
    let mn = babs(x[0]), mj = 0; for (let j = 1; j < n; j++) if (babs(x[j]) < mn) { mn = babs(x[j]); mj = j; }
    if (mn < eps) { return B.map((row) => row[mj]); }
    let maxH = 0n; for (let i = 0; i < n - 1; i++) if (babs(H[i][i]) > maxH) maxH = babs(H[i][i]);
    if (maxH === 0n || maxH * maxNorm < S) return null; // no relation with norm below maxNorm
  }
  return null;
}

/** LLL integer relation: lattice rows (e_i | round(K x_i)). */
export function lllRelation(xs: Fx[], W: number, digits: number): bigint[] | null {
  const n = xs.length, shift = W - digits;
  const K = shift >= 0 ? xs.map((v) => rdiv(v, P10(shift))) : xs.map((v) => v * P10(-shift));
  const rows = K.map((k, i) => { const r = new Array(n + 1).fill(0n); r[i] = 1n; r[n] = k; return r; });
  const red = lll(rows);
  for (const r of red) if (r.slice(0, n).some((c) => c !== 0n)) return r.slice(0, n);
  return null;
}
const gcdB = (a: bigint, b: bigint): bigint => { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a; };
export function normaliseRel(c: bigint[]): bigint[] {
  let g = 0n; for (const v of c) g = gcdB(g, v); if (g > 1n) c = c.map((v) => v / g);
  const first = c.find((v) => v !== 0n); if (first !== undefined && first < 0n) c = c.map((v) => -v);
  return c;
}
/** digits "used" by the coefficients of a relation */
export const usedDigits = (c: bigint[]): number => c.reduce((s, v) => s + (v === 0n ? 0 : log10Big(babs(v) + 1n)), 0);

/** Try to find a relation among the basis elements, with PSLQ and then (optionally) LLL. Honest about the digits. */
export function findRelation(basis: Basis[], W: number, f: number, opts: { method?: 'pslq' | 'lll' | 'both'; maxDigitsFrac?: number } = {}): Relation | null {
  const n = basis.length, delta = P10(W) / P10(f) + 1n; // one unit in the last place (pasted digits are often cut, not rounded), scaled by 10^W
  const method = opts.method ?? 'pslq';
  const bound = Math.max(1, Math.floor(((f - 5) / n)));
  const eps = P10(W - Math.max(1, f - 2));
  const check = (coef: bigint[] | null, m: 'PSLQ' | 'LLL'): Relation | null => {
    if (!coef) return null; const c = normaliseRel(coef);
    if (c.every((v) => v === 0n)) return null;
    const v = verify(c, basis, W, delta);
    if (!v.ok) return null;
    if (usedDigits(c) > f - 3) return null;
    return { coef: c, method: m, residualLog10: v.res === 0n ? -W : log10Big(v.res) - W };
  };
  let r: Relation | null = null;
  if (method !== 'lll') r = check(pslq(basis.map((b) => b.v), W, eps, P10(bound + 2)), 'PSLQ');
  if (!r && method !== 'pslq') r = check(lllRelation(basis.map((b) => b.v), W, f), 'LLL');
  return r;
}

// ---------- continued fractions ----------
export type CfResult = { terms: bigint[]; convergents: { p: bigint; q: bigint; errLog10: number; usedDigits: number }[]; note: string; period?: number[]; };
export function continuedFraction(d: Dec, maxTerms = 60): CfResult {
  let num = d.neg ? -d.N : d.N, den = P10(d.f);
  const terms: bigint[] = [], conv: CfResult['convergents'] = [];
  let p0 = 1n, q0 = 0n, p1 = 0n, q1 = 1n; // p_{-1}, q_{-1}; p_{-2}...
  const limit = Math.floor(d.f / 2) - 1; // convergents with q^2 beyond the data are noise
  // errors measured against the typed value
  for (let i = 0; i < maxTerms && den !== 0n; i++) {
    let a = num / den; if (num % den < 0n) a -= 1n; // floor
    const r = num - a * den;
    const p = a * p0 + p1, q = a * q0 + q1;
    p1 = p0; q1 = q0; p0 = p; q0 = q; terms.push(a);
    const err = babs(p * P10(d.f) - (d.neg ? -d.N : d.N) * q); // |p/q - x| * q * 10^f
    const errLog10 = err === 0n ? -d.f - log10Big(q) : log10Big(err) - d.f - log10Big(q);
    conv.push({ p, q, errLog10, usedDigits: log10Big(babs(p) + 1n) + log10Big(q) });
    if (log10Big(q) > limit && i > 2) break;
    if (r === 0n) break;
    num = den; den = r;
  }
  // period detection on the reliable terms
  const reliable = terms.slice(1, conv.length - 1); let period: number[] | undefined;
  for (let L = 1; L <= 12 && reliable.length >= 2 * L + 2; L++) {
    const tail = reliable.slice(reliable.length - 2 * L).map(Number), a = tail.slice(0, L), b = tail.slice(L);
    if (a.every((v, i) => v === b[i])) {
      // make sure the whole tail from some start is periodic
      let ok = true; for (let i = reliable.length - 1; i >= Math.max(0, reliable.length - 3 * L) && i - L >= 0; i--) if (reliable[i] !== reliable[i - L]) { ok = false; break; }
      if (ok) { period = a; break; }
    }
  }
  let note = '';
  const rt = terms.slice(0, conv.length);
  if (period && rt.length > 6) note = `The partial quotients repeat with period ${period.length} (${period.join(', ')}). A repeating continued fraction means a quadratic irrational (a number like (a+√b)/c).`;
  else if (rt.length >= 8 && rt[0] === 2n && rt[1] === 1n && rt[2] === 2n && rt[3] === 1n && rt[4] === 1n && rt[5] === 4n && rt[6] === 1n && rt[7] === 1n) note = 'The pattern 2; 1, 2, 1, 1, 4, 1, 1, 6, ... is the continued fraction of e.';
  else if (rt.length < 60 && conv.length && conv[conv.length - 1].errLog10 < -d.f + 1 && den === 0n) note = 'The expansion terminates: the number is rational.';
  const big = rt.slice(1).findIndex((v) => v > 1000n);
  if (!note && big >= 0) note = `A very large partial quotient (${rt[big + 1]}) appears after ${big + 1} terms, so the convergent just before it is unusually close: a hint of a simple rational or a near-rational.`;
  return { terms, convergents: conv, note, period };
}

// ---------- the identification report ----------
export type Candidate = {
  kind: 'rational' | 'algebraic' | 'linear' | 'power' | 'user';
  formula: string;      // human readable, e.g. "x = π²/6"
  relation?: string;    // e.g. "6·x − 1·π² = 0"
  coef?: string[];      // coefficients of the relation
  labels?: string[];
  method: string;
  used: number;         // digits used by the coefficients
  explained: number;    // digits of the input the formula reproduces
  tries: number;        // how many bases were searched (look-elsewhere)
  surprise: number;     // explained - used - log10(tries): how many digits of luck it would take
  verdict: 'strong' | 'plausible' | 'weak';
  extra?: string;
};
export type Report = {
  input: { text: string; digits: number; f: number };
  candidates: Candidate[];
  cf: CfResult | null;
  rationals: { p: string; q: string; errDigits: number; used: number; note: string }[];
  algebraic: { degree: number; poly: string; coefs: string[]; root: string; found: boolean; maxDegree: number; note: string } | null;
  notes: string[];
  tries: number;
  ms: number;
};

const sup = (k: number) => String(k).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
function polyString(coefs: bigint[], v = 'x'): string { // coefs[i] multiplies x^i
  const parts: string[] = [];
  for (let k = coefs.length - 1; k >= 0; k--) {
    const c = coefs[k]; if (c === 0n) continue;
    const a = babs(c), mono = k === 0 ? '' : k === 1 ? v : v + sup(k);
    const body = k === 0 ? a.toString() : a === 1n ? mono : a.toString() + mono;
    parts.push((parts.length ? (c < 0n ? ' − ' : ' + ') : c < 0n ? '−' : '') + body);
  }
  return parts.join('') || '0';
}
export { polyString };
const bigStr = (n: bigint) => n.toString();

function formulaFrom(coef: bigint[], labels: string[], xi = 0): string {
  // solve a_x x + sum a_i b_i = 0 for x
  const ax = coef[xi]; if (ax === 0n) return '';
  const g = babs(ax); const num: string[] = [];
  let first = true;
  for (let i = 0; i < coef.length; i++) {
    if (i === xi || coef[i] === 0n) continue;
    const c = -coef[i] * (ax < 0n ? -1n : 1n); // coefficient over |ax|
    const a = babs(c), neg = c < 0n;
    const lab = labels[i];
    const body = labels[i] === '1' ? a.toString() : a === 1n ? lab : (/^[\d.]+$/.test(lab) ? '' : '') + a.toString() + '·' + lab;
    num.push((first ? (neg ? '−' : '') : neg ? ' − ' : ' + ') + body); first = false;
  }
  if (!num.length) return '0';
  const numer = num.join('');
  if (g === 1n) return numer;
  return (num.length > 1 ? '(' + numer + ')' : numer) + '/' + g.toString();
}

export type FinderOptions = { maxDegree?: number; atoms?: string[]; budgetMs?: number; onProgress?: (msg: string) => void; deep?: boolean };

function mkBasisX(x: Fx, W: number) { return { label: 'x', v: x, u: P10(W) } as Basis; }

export function identify(text: string, o: FinderOptions = {}): Report {
  const t0 = Date.now();
  const d = parseDecimal(text);
  const f = d.f, D = d.digits;
  if (D < 8) throw new CfError('Type at least 8 digits. With fewer, almost any formula fits by chance and the answer would mean nothing.');
  const W = f + 14, S = P10(W);
  const x = (d.neg ? -d.N : d.N) * P10(W - f);
  const notes: string[] = [];
  const cands: Candidate[] = [];
  let tries = 0;
  const addCand = (c: Omit<Candidate, 'surprise' | 'verdict' | 'tries'>, nTries: number) => {
    const surprise = c.explained - c.used - Math.log10(Math.max(1, nTries));
    cands.push({ ...c, tries: nTries, surprise, verdict: surprise >= 10 ? 'strong' : surprise >= 6 ? 'plausible' : 'weak' });
  };
  const maxDeg = Math.min(o.maxDegree ?? 8, 10);
  const prog = (s: string) => o.onProgress?.(s);
  const over = () => o.budgetMs !== undefined && Date.now() - t0 > o.budgetMs;

  // 1. continued fraction and rationals
  const cf = continuedFraction(d);
  const rationals = cf.convergents.slice(0, 12).map((c) => ({ p: bigStr(c.p), q: bigStr(c.q), errDigits: Math.max(0, -c.errLog10), used: c.usedDigits, note: '' }));
  const rat = cf.convergents.find((c) => c.errLog10 <= -(f - 1) && c.usedDigits < f - 3);
  if (rat) {
    const label = rat.q === 1n ? rat.p.toString() : `${rat.p}/${rat.q}`;
    addCand({ kind: 'rational', formula: `x = ${label}`, method: 'continued fraction', used: rat.usedDigits, explained: f }, 1);
  }

  // 2. algebraic numbers by PSLQ over 1, x, x^2, ...
  let alg: Report['algebraic'] = { degree: 0, poly: '', coefs: [], root: '', found: false, maxDegree: maxDeg, note: '' };
  for (let n = 2; n <= maxDeg; n++) {
    if (over()) { alg.note = 'Stopped early (time limit).'; break; }
    prog(`Algebraic search, degree ${n}`);
    const basis: Basis[] = []; let pw = S;
    const xs: bigint[] = [];
    for (let k = 0; k <= n; k++) { xs.push(pw); pw = (pw * x) / S; }
    for (let k = 0; k <= n; k++) basis.push({ label: k === 0 ? '1' : k === 1 ? 'x' : 'x' + sup(k), v: xs[k], u: k === 0 ? 0n : BigInt(k) * (k === 1 ? S : xs[k - 1]) });
    if (log10Big(xs[n]) - W > 40) break;
    const rel = findRelation(basis, W, f, { method: 'pslq' });
    tries++;
    if (rel) {
      const c = rel.coef; // coef[k] multiplies x^k
      const used = usedDigits(c);
      alg = { degree: n, poly: polyString(c), coefs: c.map(bigStr), root: '', found: true, maxDegree: maxDeg, note: '' };
      const explained = f;
      if (n === 2 && c[2] !== 0n) {
        const disc = c[1] * c[1] - 4n * c[2] * c[0];
        alg.note = disc < 0n ? 'The quadratic has no real root, so this cannot be the real number you typed.' : `A quadratic irrational (discriminant ${disc}).`;
      } else alg.note = `The smallest degree that works is ${n}, so this polynomial is irreducible over the rationals (any factor of lower degree would have been found first).`;
      if (n >= 2) addCand({ kind: 'algebraic', formula: `x is a root of ${polyString(c)} = 0`, relation: polyString(c) + ' = 0', coef: c.map(bigStr), labels: basis.map((b) => b.label), method: 'PSLQ, degree ' + n, used, explained }, Math.max(1, n - 1));
      break;
    }
  }
  if (!alg.found) alg.note = alg.note || `No integer polynomial of degree up to ${maxDeg} with small coefficients fits ${f} digits. With ${f} digits, a degree-${maxDeg} polynomial can only be found if its coefficients are about ${Math.max(0, Math.floor((f - 5) / (maxDeg + 1)))} digits or fewer.`;

  // 3. linear combinations with famous constants
  const atoms = (o.atoms ?? ATOMS.map((a) => a.id)).filter((id) => ATOM_BY_ID[id]);
  const vals: Record<string, Fx> = {};
  for (const id of atoms) { if (over()) break; prog(`Computing ${ATOM_BY_ID[id].label}`); vals[id] = atomValue(id, W); }
  const xB = mkBasisX(x, W), oneB: Basis = { label: '1', v: S, u: 0n };
  const mkAtomB = (id: string): Basis => ({ label: ATOM_BY_ID[id].label, v: vals[id], u: 0n });
  const found = new Set<string>();
  const rank = (id: string) => atoms.indexOf(id);
  const keepIfNew = (rel: Relation, bases: Basis[], kind: Candidate['kind'], nTries: number, note?: string) => {
    if (rel.coef[0] === 0n) return false; // does not involve x
    const key = rel.coef.map(String).join(',') + '|' + bases.map((b) => b.label).join(',');
    if (found.has(key)) return false; found.add(key);
    const labels = bases.map((b) => b.label);
    const fm = formulaFrom(rel.coef, labels);
    const rs = rel.coef.map((c, i) => (c === 0n ? '' : (c < 0n ? ' − ' : ' + ') + (babs(c) === 1n ? '' : babs(c).toString() + '·') + labels[i])).join('').replace(/^ \+ /, '').replace(/^ − /, '−');
    addCand({ kind, formula: 'x = ' + fm, relation: rs + ' = 0', coef: rel.coef.map(bigStr), labels, method: rel.method, used: usedDigits(rel.coef), explained: Math.min(f, Math.max(0, Math.round(-rel.residualLog10))), extra: note }, nTries);
    return true;
  };
  const singles: [string, Relation | null][] = [];
  const nSingle = atoms.length, nPair = (atoms.length * (atoms.length - 1)) / 2;
  const totalTries = nSingle + nPair + 8;
  for (const id of atoms) {
    if (over()) { notes.push('Stopped the constant search early (time limit).'); break; }
    const bases = [xB, oneB, mkAtomB(id)]; tries++;
    const rel = findRelation(bases, W, f, { method: 'pslq' });
    singles.push([id, rel]);
    if (rel) keepIfNew({ ...rel, residualLog10: rel.residualLog10 }, bases, 'linear', totalTries);
  }
  prog('Searching pairs of constants');
  outer: for (let i = 0; i < atoms.length; i++) for (let j = i + 1; j < atoms.length; j++) {
    if (over()) { notes.push('Stopped the pair search early (time limit).'); break outer; }
    if (singles[i][1] && singles[i][1]!.coef[0] !== 0n && cands.some((c) => c.verdict === 'strong' && c.kind === 'linear' && c.used < 6)) break outer;
    const bases = [xB, oneB, mkAtomB(atoms[i]), mkAtomB(atoms[j])]; tries++;
    const rel = findRelation(bases, W, f, { method: 'pslq' });
    if (rel && rel.coef.slice(2).every((c) => c !== 0n) || (rel && rel.coef[0] !== 0n && rel.coef.slice(1).filter((c) => c !== 0n).length >= 2)) keepIfNew(rel, bases, 'linear', totalTries);
  }
  // 3b. ratios of two linear forms: x = (a + b c) / (d + e c) for one constant c (basis 1, c, x, x c). Catches 1/(2G), 6/zeta(3), 6e/(2e - 3).
  if (!cands.some((c) => c.verdict === 'strong') && !over()) {
    prog('Searching ratios of linear forms');
    const lin = (a: bigint, b: bigint, lab: string) => { const p: string[] = []; if (a !== 0n) p.push(a.toString()); if (b !== 0n) p.push((p.length ? (b < 0n ? ' − ' : ' + ') : b < 0n ? '−' : '') + (babs(b) === 1n ? '' : babs(b).toString() + '·') + lab); else if (!p.length) p.push('0'); if (a < 0n && p.length > 1) { /* sign of the leading term stays as written */ } return p.join(''); };
    for (const id of atoms) {
      if (over()) { notes.push('Stopped the ratio search early (time limit).'); break; }
      const cv = vals[id], lab = ATOM_BY_ID[id].label, bases: Basis[] = [xB, oneB, mkAtomB(id), { label: 'x·' + lab, v: (x * cv) / S, u: cv }]; tries++;
      const rel = findRelation(bases, W, f, { method: 'pslq' });
      if (!rel || rel.coef[3] === 0n || (rel.coef[1] === 0n && rel.coef[2] === 0n)) continue;
      const c = rel.coef, sg = (c[0] !== 0n ? c[0] : c[3]) < 0n ? -1n : 1n; // x = -(c1 + c2 k) / (c0 + c3 k)
      const num = lin(-c[1] * sg, -c[2] * sg, lab), den = lin(c[0] * sg, c[3] * sg, lab);
      const key = 'mob|' + id + '|' + c.map(String).join(','); if (found.has(key)) continue; found.add(key);
      const wrap = (t: string) => (/[ ·]/.test(t) ? `(${t})` : t);
      addCand({ kind: 'linear', formula: `x = ${wrap(num)} / ${wrap(den)}`, relation: `${c[0]}·x + ${c[1]} + ${c[2]}·${lab} + ${c[3]}·x·${lab} = 0`, coef: c.map(bigStr), labels: bases.map((b) => b.label), method: 'PSLQ, ratio of linear forms', used: usedDigits(c), explained: Math.min(f, Math.max(0, Math.round(-rel.residualLog10))), extra: 'A ratio of two linear forms in one constant.' }, totalTries + nSingle);
    }
  }
  // 4. products of powers: ln|x| = sum a_i ln p_i
  if (x > 0n && !over()) {
    prog('Searching products of powers');
    const lx = lnFx(x, W), logs: [string, Fx][] = [['ln 2', lnInt(2, W)], ['ln 3', lnInt(3, W)], ['ln 5', lnInt(5, W)], ['ln 7', lnInt(7, W)], ['ln π', atomValue('lnpi', W)], ['1', S]];
    // x itself moves ln x by 1/x
    const bases: Basis[] = [{ label: 'ln x', v: lx, u: (S * S) / x }, ...logs.map(([l, v]) => ({ label: l, v, u: 0n }))];
    tries++;
    const rel = findRelation(bases, W, f, { method: 'pslq' });
    if (rel && rel.coef[0] !== 0n) {
      const ax = babs(rel.coef[0]), sgn = rel.coef[0] < 0n ? -1n : 1n;
      const names = ['2', '3', '5', '7', 'π', 'e'];
      const parts: { nm: string; ex: string; neg: boolean }[] = [];
      for (let i = 1; i < rel.coef.length; i++) {
        if (rel.coef[i] === 0n) continue;
        const e = -rel.coef[i] * sgn, ee = babs(e), g = gcdB(ee, ax);
        const pn = ee / g, pd = ax / g;
        parts.push({ nm: names[i - 1], ex: pd === 1n ? (pn === 1n ? '' : '^' + pn) : '^(' + pn + '/' + pd + ')', neg: e < 0n });
      }
      const num = parts.filter((p) => !p.neg).map((p) => p.nm + p.ex).join('·') || '1', den = parts.filter((p) => p.neg).map((p) => p.nm + p.ex).join('·');
      addCand({ kind: 'power', formula: 'x = ' + num + (den ? ' / ' + (parts.filter((p) => p.neg).length > 1 ? '(' + den + ')' : den) : ''), relation: 'ln x as a combination of ln 2, ln 3, ln 5, ln 7, ln π, 1 (1 stands for ln e)', coef: rel.coef.map(bigStr), labels: bases.map((b) => b.label), method: rel.method, used: usedDigits(rel.coef), explained: f }, 3);
    }
  }
  // cleanup: remove candidates that merely restate a lower-degree rational/algebraic find, sort by complexity
  const hasRat = cands.some((c) => c.kind === 'rational' && c.verdict !== 'weak');
  const kr: Record<string, number> = { rational: 0, linear: 1, power: 2, algebraic: 3, user: 4 };
  const vr = (c: Candidate) => (c.verdict === 'strong' ? 0 : c.verdict === 'plausible' ? 1 : 2);
  cands.sort((a, b) => vr(a) - vr(b) || (vr(a) === 0 ? a.used - b.used + (kr[a.kind] - kr[b.kind]) * 0.5 : b.surprise - a.surprise));
  if (hasRat) for (let i = cands.length - 1; i >= 0; i--) if (cands[i].kind === 'power' || (cands[i].kind === 'algebraic' && cands[i].coef!.length <= 3)) cands.splice(i, 1);
  const seen = new Set<string>(); const final = cands.filter((c) => { if (seen.has(c.formula)) return false; seen.add(c.formula); return true; });
  if (!final.length) notes.push('Nothing simple fits. That is an honest answer: either the number is not a small combination of the constants tried, or too few digits were typed for a longer formula to be told from chance.');
  if (D < 20) notes.push(`With only ${D} digits, a formula whose coefficients use ${Math.round(D / 2)} digits or more would be a coincidence. Type more digits to search deeper.`);
  return { input: { text: d.text, digits: D, f }, candidates: final, cf, rationals, algebraic: alg, notes, tries, ms: Date.now() - t0 };
}

// ---------- user basis ----------
export type UserBasisResult = { found: boolean; labels: string[]; coef: string[]; formula: string; relation: string; method: string; used: number; explained: number; surprise: number; verdict: string; agree?: string; note: string };
export function parseBasis(src: string, W: number): { label: string; v: Fx }[] {
  const out: { label: string; v: Fx }[] = [];
  const items = src.split(/[\n;]+|,(?![^(]*\))/).map((s) => s.trim()).filter(Boolean);
  for (const it of items) {
    const eq = /^(.+?)\s*=\s*([-+0-9.eE]+)$/.exec(it);
    if (eq) { const dd = parseDecimal(eq[2]); out.push({ label: eq[1].trim(), v: (dd.neg ? -dd.N : dd.N) * P10(W - dd.f) }); continue; }
    const at = atomFromName(it);
    if (at) { out.push({ label: at.label, v: atomValue(at.id, W) }); continue; }
    if (/^(phi|golden)$/i.test(it)) { out.push({ label: 'φ', v: goldenRatio(W) }); continue; }
    try { const dd = parseDecimal(it); out.push({ label: dd.text, v: (dd.neg ? -dd.N : dd.N) * P10(W - dd.f) }); } catch { throw new CfError(`I do not know "${it}". Use a name such as pi, e, gamma, ln2, sqrt(2), zeta(3), catalan, or write name = decimal.`); }
  }
  return out;
}
export function searchUserBasis(text: string, basisSrc: string, includeOne: boolean, method: 'pslq' | 'lll' | 'both'): UserBasisResult {
  const d = parseDecimal(text); const f = d.f, W = f + 14, S = P10(W);
  if (d.digits < 8) throw new CfError('Type at least 8 digits.');
  const x = (d.neg ? -d.N : d.N) * P10(W - f);
  const user = parseBasis(basisSrc, W);
  if (!user.length) throw new CfError('Add at least one constant to the basis.');
  if (user.length > 12) throw new CfError('Use at most 12 basis constants.');
  const bases: Basis[] = [mkBasisX(x, W)]; if (includeOne) bases.push({ label: '1', v: S, u: 0n });
  for (const b of user) bases.push({ label: b.label, v: b.v, u: 0n });
  let rel = findRelation(bases, W, f, { method: method === 'both' ? 'pslq' : method });
  let other: Relation | null = null;
  if (method === 'both') other = findRelation(bases, W, f, { method: 'lll' });
  if (!rel && other) rel = other;
  if (!rel || rel.coef[0] === 0n) {
    return { found: false, labels: bases.map((b) => b.label), coef: [], formula: '', relation: '', method: '', used: 0, explained: 0, surprise: 0, verdict: 'none', note: `No integer relation with coefficients small enough for ${f} digits (about ${Math.max(0, Math.floor((f - 5) / bases.length))} digits per coefficient). Either x is not in the span of this basis, or the coefficients are too large to tell from chance.` };
  }
  const labels = bases.map((b) => b.label), used = usedDigits(rel.coef), tries = 1;
  const surprise = f - used - Math.log10(tries);
  const rs = rel.coef.map((c, i) => (c === 0n ? '' : (c < 0n ? ' − ' : ' + ') + (babs(c) === 1n ? '' : babs(c).toString() + '·') + labels[i])).join('').replace(/^ \+ /, '').replace(/^ − /, '−');
  let agree: string | undefined;
  if (method === 'both') agree = other && normaliseRel(other.coef).join() === rel.coef.join() ? 'PSLQ and LLL found the same relation.' : other ? 'PSLQ and LLL found different relations (both verified).' : 'LLL did not find a verified relation.';
  return { found: true, labels, coef: rel.coef.map(bigStr), formula: 'x = ' + formulaFrom(rel.coef, labels), relation: rs + ' = 0', method: rel.method, used, explained: f, surprise, verdict: surprise >= 10 ? 'strong' : surprise >= 6 ? 'plausible' : 'weak', agree, note: '' };
}

// ---------- helpers for the page ----------
/** a constant (or expression made of one atom) printed to `digits` digits */
export function constantDigits(id: string, digits: number): string {
  const W = digits + 6; let v = id === 'phi' ? goldenRatio(W) : atomValue(id, W);
  v = v / P10(6); // digits decimals
  return fxToString(v, digits);
}
export function fxToString(v: bigint, W: number): string {
  const neg = v < 0n; let s = babs(v).toString().padStart(W + 1, '0');
  const ip = s.slice(0, s.length - W), fp = s.slice(s.length - W);
  return (neg ? '-' : '') + ip + (W ? '.' + fp : '');
}
/** print a verified candidate's value to n digits, so the user can compare it with their input */
export function evalRelationValue(coef: bigint[], bases: Fx[], W: number): string {
  // x = -(sum_{i>0} a_i b_i)/a_0
  let s = 0n; for (let i = 1; i < coef.length; i++) s += coef[i] * bases[i];
  return fxToString(rdiv(-s, coef[0]), W);
}
export function atomsValues(ids: string[], W: number): Fx[] { return ids.map((i) => atomValue(i, W)); }

// ---------- example numbers for the page ----------
export type Preset = { id: string; name: string; blurb: string; basis?: string };
export const CF_PRESETS: Preset[] = [
  { id: 'zeta2', name: 'ζ(2) = 1.6449…', blurb: 'The sum 1 + 1/4 + 1/9 + …, typed as digits. The answer is π²/6, found by pairing x with π².' },
  { id: 'cbrt2', name: '1 + the cube root of 2', blurb: 'An algebraic number: its smallest polynomial is x³ − 3x² + 3x − 3.' },
  { id: 'phi', name: 'Golden ratio', blurb: 'A quadratic irrational: x² − x − 1 = 0, and (1 + √5)/2 in closed form. Its continued fraction is all 1s.' },
  { id: 'pisqrt2', name: 'π√2 (a product)', blurb: 'Not a sum of constants, but a product of powers: ln x = ln π + ½ ln 2.' },
  { id: 'pim3', name: 'π − 3', blurb: 'A rational shift of a famous constant.' },
  { id: 'e', name: 'e (continued fraction)', blurb: 'No formula in the list is simpler than e itself, but the continued fraction shows the famous pattern 2; 1, 2, 1, 1, 4, …' },
  { id: 'mix', name: '3G − 2 ln 2 + γ/5', blurb: 'Three constants at once: too big for the automatic search, found with your own basis (Catalan, ln 2, γ).', basis: 'catalan, ln2, gamma' },
  { id: 'random', name: 'Random digits', blurb: 'Digits with no pattern. The honest answer is "nothing found".' },
];
function cbrtFx(a: Fx, W: number): Fx { // cube root of a fixed-point number
  const S = P10(W); let c = BigInt(Math.round(Math.cbrt(Number(a * 1000000n / S) / 1e6) * 1e15)) * (S / 10n ** 15n || 1n);
  if (W < 15) c = BigInt(Math.round(Math.cbrt(Number(a) / Number(S)) * Number(S)));
  for (let i = 0; i < 60; i++) { const f = (c * c * c) / (S * S) - a, fp = (3n * c * c) / S; if (fp === 0n) break; const dc = (f * S) / fp; c -= dc; if (dc === 0n) break; }
  return c;
}
export function presetDigits(id: string, D = 60): string {
  const W = D + 12, S = P10(W), cut = (v: Fx) => fxToString(v / P10(12), D);
  switch (id) {
    case 'zeta2': return cut(atomValue('pi2', W) / 6n);
    case 'cbrt2': return cut(cbrtFx(2n * S, W) + S);
    case 'phi': return cut(goldenRatio(W));
    case 'pisqrt2': return cut((atomValue('pi', W) * sqrtInt(2, W)) / S);
    case 'pim3': return cut(atomValue('pi', W) - 3n * S);
    case 'e': return cut(atomValue('e', W));
    case 'mix': return cut(3n * atomValue('catalan', W) - 2n * atomValue('ln2', W) + atomValue('gamma', W) / 5n);
    case 'random': { let seed = 20261207, s = '0.'; for (let i = 0; i < D; i++) { seed = (seed * 1103515245 + 12345) % 2147483648; s += String(Math.floor(seed / 65536) % 10); } return s.slice(0, -1) + '7'; }
    default: throw new CfError('Unknown example.');
  }
}
