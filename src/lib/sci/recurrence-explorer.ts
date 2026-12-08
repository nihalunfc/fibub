// Pure maths for the Recurrence explorer (#T1328): linear recurrences with characteristic roots, closed forms
// (Binet and its repeated-root versions), generating functions, exact integer terms, periods mod m, and the
// Arnold cat map. No DOM.
import { polyRoots, clusterRoots, cmul, cadd, csub, cdiv, cabs, trimPoly, type C } from './transform-visualiser.ts';

/** Terms of a_n = c1 a_(n-1) + ... + ck a_(n-k) + f, starting from init = [a0 .. a(k-1)], in doubles. */
export function terms(c: number[], init: number[], f: number, n: number): number[] {
  const a = init.slice(0, c.length);
  while (a.length < n) { let s = f; for (let i = 0; i < c.length; i++) s += c[i] * a[a.length - 1 - i]; a.push(s); }
  return a.slice(0, n);
}
/** The same with exact integers (BigInt). */
export function bigTerms(c: bigint[], init: bigint[], f: bigint, n: number): bigint[] {
  const a = init.slice(0, c.length);
  while (a.length < n) { let s = f; for (let i = 0; i < c.length; i++) s += c[i] * a[a.length - 1 - i]; a.push(s); }
  return a.slice(0, n);
}
/** Homogeneous form of an inhomogeneous recurrence (constant f): difference the equation once. Returns order k+1 data. */
export function homogeneous(c: number[], init: number[], f: number): { c: number[]; init: number[] } {
  if (f === 0) return { c, init: init.slice(0, c.length) };
  const k = c.length, cc = new Array(k + 1).fill(0);
  for (let i = 1; i <= k + 1; i++) cc[i - 1] = (i <= k ? c[i - 1] : 0) + (i === 1 ? 1 : 0) - (i >= 2 ? c[i - 2] : 0);
  return { c: cc, init: terms(c, init, f, k + 1) };
}
/** Characteristic polynomial x^k − c1 x^(k−1) − … − ck, highest power first. A zero coefficient comes out as 0, never as negative zero (-0). */
export const charPoly = (c: number[]) => [1, ...c.map((v) => (v === 0 ? 0 : -v))];

export type Closed = {
  poles: { z: C; m: number }[]; coef: C[][]; rho: number; conditionOk: boolean;
  /** The floating-point closed form: honest, but a fitted sum of powers of irrational roots, so an integer term can come out as 58424.99999999994. */
  at: (n: number) => number;
  /** True when every recurrence coefficient and starting value is a whole number, so every term is a whole number. */
  integer: boolean;
  /**
   * The same term rounded to the nearest whole number, for integer sequences only (`integer` true). It rounds only when `at(n)` is within 1e-6 (relative, at least 1e-6 absolute)
   * of that integer and the integer is below 2^53; otherwise, and for non-integer sequences, it returns `at(n)` unchanged, so a bad fit is never hidden.
   */
  atRounded: (n: number) => number;
};
/** Closed form a_n = Σ_j (A_j0 + A_j1 n + …) r_j^n, constants from a_0 … a_(k−1) by solving a small complex linear system. */
export function closedForm(c: number[], init: number[]): Closed | null {
  const k = c.length; if (!k || init.length < k) return null;
  // trailing zero coefficients are roots at 0: they only affect the first few terms, handled by the basis below
  const roots = clusterRoots(polyRoots(charPoly(c)));
  const basis: { j: number; m: number }[] = []; roots.forEach((r, j) => { for (let m = 0; m < r.m; m++) basis.push({ j, m }); });
  const ph = (j: number, m: number, n: number): C => {
    const r = roots[j].z; let p: C;
    if (r[0] === 0 && r[1] === 0) p = n === 0 ? [1, 0] : [0, 0]; else { const mod = Math.hypot(r[0], r[1]), ang = Math.atan2(r[1], r[0]); p = [Math.pow(mod, n) * Math.cos(n * ang), Math.pow(mod, n) * Math.sin(n * ang)]; }
    const w = m === 0 ? 1 : Math.pow(n, m); return [p[0] * w, p[1] * w];
  };
  const K = basis.length;
  const M: C[][] = Array.from({ length: K }, (_, n) => [...basis.map((b) => ph(b.j, b.m, n)), [init[n], 0] as C]);
  for (let col = 0; col < K; col++) {
    let piv = col; for (let r = col + 1; r < K; r++) if (cabs(M[r][col]) > cabs(M[piv][col])) piv = r;
    if (cabs(M[piv][col]) < 1e-14) return null;
    [M[col], M[piv]] = [M[piv], M[col]];
    for (let r = 0; r < K; r++) if (r !== col) { const f = cdiv(M[r][col], M[col][col]); for (let cc = col; cc <= K; cc++) M[r][cc] = csub(M[r][cc], cmul(f, M[col][cc])); }
  }
  const sol = M.map((row, i) => cdiv(row[K], row[i]));
  const coef: C[][] = roots.map(() => []); basis.forEach((b, i) => (coef[b.j][b.m] = sol[i]));
  const at = (n: number) => { let s = 0, sc = 0; basis.forEach((b, i) => { const p = ph(b.j, b.m, n); const t = sol[i][0] * p[0] - sol[i][1] * p[1]; s += t; sc += Math.abs(t); }); return Math.abs(s) < 1e-11 * sc ? 0 : s; };
  const rho = Math.max(0, ...roots.map((r) => cabs(r.z)));
  const check = terms(c, init, 0, 14); let ok = true; for (let n = 0; n < 14; n++) { const e = Math.abs(at(n) - check[n]); if (e > 1e-6 * Math.max(1, Math.abs(check[n]))) ok = false; }
  const integer = c.every(Number.isInteger) && init.slice(0, k).every(Number.isInteger);
  const atRounded = (n: number) => { const v = at(n); if (!integer) return v; const r = Math.round(v); return Math.abs(r) < 2 ** 53 && Math.abs(v - r) <= 1e-6 * Math.max(1, Math.abs(r)) ? r + 0 : v; };
  return { poles: roots, coef, rho, at, conditionOk: ok, integer, atRounded };
}
const g5 = (x: number) => String(+x.toPrecision(5));
/** Readable closed form. Conjugate pairs become cosines. */
export function closedText(cf: Closed): string {
  const out: string[] = []; const used = new Set<number>();
  cf.poles.forEach((p, j) => {
    if (used.has(j)) return; used.add(j);
    const r = p.z, simple = p.m === 1, im = Math.abs(r[1]) > 1e-9;
    const base = im ? `${g5(cabs(r))}^n` : `(${g5(r[0])})^n`;
    const rr = !im && Math.abs(r[0] - 1) < 1e-9 ? '' : im ? base : r[0] < 0 ? base : `${g5(r[0])}^n`;
    if (!im) {
      const poly = cf.coef[j].map((a, m) => ({ a: a[0], m })).filter((t) => Math.abs(t.a) > 1e-10).map((t) => `${g5(t.a)}${t.m ? '·n' + (t.m > 1 ? '^' + t.m : '') : ''}`);
      if (!poly.length) return; const co = poly.length > 1 ? `(${poly.join(' + ').replace(/\+ -/g, '− ')})` : poly[0];
      out.push(rr ? `${co}·${rr}` : co); return;
    }
    const jj = cf.poles.findIndex((q, i) => i !== j && !used.has(i) && q.m === p.m && Math.abs(q.z[0] - r[0]) < 1e-6 && Math.abs(q.z[1] + r[1]) < 1e-6); if (jj >= 0) used.add(jj);
    const th = Math.abs(Math.atan2(r[1], r[0])), s = r[1] > 0 ? 1 : -1;
    const poly = cf.coef[j].map((a, m) => { const mag = 2 * cabs(a), ph = s * Math.atan2(a[1], a[0]); return mag < 1e-10 ? '' : `${g5(mag)}${m ? '·n' + (m > 1 ? '^' + m : '') : ''}·cos(${g5(th)}n ${ph < 0 ? '−' : '+'} ${g5(Math.abs(ph))})`; }).filter(Boolean);
    if (poly.length) out.push(`${base}·(${poly.join(' + ')})`.replace(/^\(/, ''));
  });
  return out.length ? out.join('  +  ') : '0';
}
/** Generating function Σ a_n x^n = P(x)/Q(x) as coefficient arrays (lowest power first). */
export function generatingFunction(c: number[], init: number[]): { P: number[]; Q: number[] } {
  const k = c.length, Q = [1, ...c.map((v) => -v)];
  const P: number[] = [];
  for (let i = 0; i < k; i++) { let s = init[i]; for (let j = 1; j <= i; j++) s -= c[j - 1] * init[i - j]; P.push(s); }
  while (P.length > 1 && P[P.length - 1] === 0) P.pop();
  return { P, Q };
}
/** Power-series expansion of P/Q to n terms (checks the generating function). */
export function seriesOf(P: number[], Q: number[], n: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < n; i++) { let s = i < P.length ? P[i] : 0; for (let j = 1; j < Q.length && j <= i; j++) s -= Q[j] * out[i - j]; out.push(s / Q[0]); }
  return out;
}
/** Period of the sequence a_n mod m (BigInt-free: coefficients and starts are integers). Returns {pre, period} for eventually periodic sequences. */
export function periodMod(c: number[], init: number[], f: number, m: number, limit = 200000): { pre: number; period: number } | null {
  const k = c.length, md = (x: number) => ((x % m) + m) % m;
  let st = init.slice(0, k).map(md); const seen = new Map<string, number>(); let i = 0;
  while (i < limit) {
    const key = st.join(','); if (seen.has(key)) { const pre = seen.get(key)!; return { pre, period: i - pre }; }
    seen.set(key, i);
    let s = f; for (let j = 0; j < k; j++) s += c[j] * st[k - 1 - j]; st = [...st.slice(1), md(s)]; i++;
  }
  return null;
}
/** Pisano period: Fibonacci numbers mod m. */
export const pisano = (m: number) => (m <= 1 ? 1 : periodMod([1, 1], [0, 1], 0, m)!.period);

// ---------- Arnold's cat map ----------
/** Smallest n ≥ 1 with [[2,1],[1,1]]^n ≡ I (mod N): the period of the N×N image. */
export function catPeriod(N: number): number {
  if (N <= 1) return 1;
  let a = 1, b = 0, c = 0, d = 1, n = 0; // current matrix
  do { const na = (2 * a + c) % N, nb = (2 * b + d) % N, nc = (a + c) % N, nd = (b + d) % N; a = na; b = nb; c = nc; d = nd; n++; } while (!(a === 1 && b === 0 && c === 0 && d === 1) && n < 4 * N + 8);
  return n;
}
/** Apply the cat map t times to an N×N grid (row-major, values any array). */
export function catIterate<T>(img: ArrayLike<T>, N: number, t: number): T[] {
  // matrix power by repeated squaring mod N
  let a = 1, b = 0, c = 0, d = 1, pa = 2, pb = 1, pc = 1, pd = 1, e = t;
  const mul = (x: number[], y: number[]) => [(x[0] * y[0] + x[1] * y[2]) % N, (x[0] * y[1] + x[1] * y[3]) % N, (x[2] * y[0] + x[3] * y[2]) % N, (x[2] * y[1] + x[3] * y[3]) % N];
  let R = [a, b, c, d], B = [pa % N, pb % N, pc % N, pd % N];
  while (e > 0) { if (e & 1) R = mul(R, B); B = mul(B, B); e = Math.floor(e / 2); }
  const out = new Array<T>(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const nx = (R[0] * x + R[1] * y) % N, ny = (R[2] * x + R[3] * y) % N; out[ny * N + nx] = img[y * N + x]; }
  return out;
}
