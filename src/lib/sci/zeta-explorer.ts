// Riemann zeta function: values anywhere in the plane (Euler-Maclaurin), Hardy Z(t), zeros on the critical line,
// Gram points, the explicit formula for the Chebyshev function psi(x), and partial sums of the Dirichlet series.
// Pure maths, no DOM. Complex numbers are [re, im].
export type Cx = [number, number];
const cmul = (a: Cx, b: Cx): Cx => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a: Cx, b: Cx): Cx => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const cexp = (a: Cx): Cx => { const e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; };
const clog = (a: Cx): Cx => [Math.log(Math.hypot(a[0], a[1])), Math.atan2(a[1], a[0])];
const cadd = (a: Cx, b: Cx): Cx => [a[0] + b[0], a[1] + b[1]];

// B_2k / (2k)! for k = 1..12
const BERN: number[] = [1 / 6, -1 / 30, 1 / 42, -1 / 30, 5 / 66, -691 / 2730, 7 / 6, -3617 / 510, 43867 / 798, -174611 / 330, 854513 / 138, -236364091 / 2730];
const EM: number[] = (() => { let f = 1; return BERN.map((b, i) => { const k = 2 * (i + 1); f *= (k - 1) * k; return b / f; }); })();

/** zeta(s) for any s except 1 (Euler-Maclaurin summation, about 12 digits for |Im s| below a few hundred). */
export function zeta(s: Cx): Cx {
  if (s[0] === 1 && s[1] === 0) return [Infinity, 0];
  if (!Number.isFinite(s[0]) || !Number.isFinite(s[1])) return [NaN, NaN];
  if (s[0] < 0 && Math.abs(s[1]) < 250) {
    // functional equation: zeta(s) = 2^s pi^(s-1) sin(pi s / 2) Gamma(1-s) zeta(1-s)
    const a = (Math.PI * s[0]) / 2, b = (Math.PI * s[1]) / 2;
    const sn: Cx = [Math.sin(a) * Math.cosh(b), Math.cos(a) * Math.sinh(b)];
    const g = cexp(lgamma([1 - s[0], -s[1]])), A = cexp([s[0] * Math.LN2 + (s[0] - 1) * Math.log(Math.PI), s[1] * Math.LN2 + s[1] * Math.log(Math.PI)]);
    return cmul(cmul(cmul(A, sn), g), zeta([1 - s[0], -s[1]]));
  }
  const N = Math.max(30, Math.ceil(Math.hypot(s[0], s[1]) / 2) + 24);
  let sr = 0, si = 0;
  for (let n = 1; n < N; n++) {
    const l = Math.log(n), m = Math.exp(-s[0] * l), a = -s[1] * l;
    sr += m * Math.cos(a); si += m * Math.sin(a);
  }
  const lN = Math.log(N), NmS = cexp([-s[0] * lN, -s[1] * lN]);
  // N^(1-s)/(s-1) + N^-s/2
  const t1 = cdiv(cmul(NmS, [N, 0]), [s[0] - 1, s[1]]);
  sr += t1[0] + NmS[0] / 2; si += t1[1] + NmS[1] / 2;
  // sum B2k/(2k)! * s(s+1)...(s+2k-2) * N^(-s-2k+1)
  let poly: Cx = [s[0], s[1]], pw: Cx = cmul(NmS, [1 / N, 0]);
  for (let k = 1; k <= EM.length; k++) {
    const term = cmul(poly, pw);
    sr += EM[k - 1] * term[0]; si += EM[k - 1] * term[1];
    poly = cmul(cmul(poly, [s[0] + 2 * k - 1, s[1]]), [s[0] + 2 * k, s[1]]);
    pw = cmul(pw, [1 / (N * N), 0]);
  }
  return [sr, si];
}

// complex log-gamma (Stirling after shifting the argument right)
function lgamma(z: Cx): Cx {
  let sh: Cx = [0, 0], w: Cx = [z[0], z[1]];
  for (let k = 0; k < 12; k++) { sh = cadd(sh, clog(w)); w = [w[0] + 1, w[1]]; }
  const lw = clog(w), iw = cdiv([1, 0], w), iw2 = cmul(iw, iw);
  let ser: Cx = [0, 0], p = iw;
  for (const c of [1 / 12, -1 / 360, 1 / 1260, -1 / 1680, 1 / 1188]) { ser = cadd(ser, [c * p[0], c * p[1]]); p = cmul(p, iw2); }
  const main = cadd(cmul(cadd(w, [-0.5, 0]), lw), [-w[0] + 0.5 * Math.log(2 * Math.PI), -w[1]]);
  const r = cadd(main, ser);
  return [r[0] - sh[0], r[1] - sh[1]];
}
/** Riemann-Siegel theta function. */
export function theta(t: number): number { return lgamma([0.25, t / 2])[1] - (t / 2) * Math.log(Math.PI); }
/** Hardy's Z function: real, with the same absolute value as zeta(1/2+it). */
export function hardyZ(t: number): number {
  const z = zeta([0.5, t]), th = theta(t), c = Math.cos(th), s = Math.sin(th);
  return z[0] * c - z[1] * s;
}
/** All sign changes of Z(t) in [a, b], refined to about 1e-11. */
export function zeros(a: number, b: number, step = 0.04): number[] {
  const out: number[] = [];
  let t0 = a, z0 = hardyZ(a);
  for (let t = a + step; t <= b + step * 0.5; t += step) {
    const z1 = hardyZ(t);
    if (z0 === 0 || z0 * z1 < 0) {
      let lo = t0, hi = t, fl = z0;
      for (let i = 0; i < 60 && hi - lo > 1e-11; i++) { const m = (lo + hi) / 2, fm = hardyZ(m); if (fl * fm <= 0) hi = m; else { lo = m; fl = fm; } }
      const r = (lo + hi) / 2; if (r <= b) out.push(r);
    }
    t0 = t; z0 = z1;
  }
  return out;
}
/** Gram point g_n: theta(g_n) = n*pi (n >= -1, the branch where theta is increasing). */
export function gramPoint(n: number): number {
  let lo = 7, hi = 7 + 2 * Math.PI * (n + 3) + 10;
  while (theta(hi) < n * Math.PI) hi *= 1.5;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (theta(m) < n * Math.PI) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
/** Does Gram's law hold at g_n, that is (-1)^n Z(g_n) > 0 ? */
export function gramLawHolds(n: number): boolean { return (n % 2 === 0 ? 1 : -1) * hardyZ(gramPoint(n)) > 0; }
/** Number of zeros up to height T from the Riemann-von Mangoldt formula (with the 1/pi arg term from theta, excluding S(T)). */
export const zeroCountApprox = (T: number) => theta(T) / Math.PI + 1;

/** Chebyshev psi(x) = sum of log p over prime powers p^k <= x. Exact staircase. */
export function psi(x: number): number {
  let s = 0; const n = Math.floor(x);
  const sieve = new Uint8Array(n + 1);
  for (let p = 2; p <= n; p++) {
    if (sieve[p]) continue;
    for (let m = p * p; m <= n; m += p) sieve[m] = 1;
    for (let q = p; q <= x; q *= p) s += Math.log(p);
  }
  return s;
}
/** Explicit formula: psi(x) ~ x - sum_{rho} x^rho/rho - ln(2 pi) - (1/2) ln(1 - x^-2), using the first zeros (and their conjugates). */
export function psiExplicit(x: number, gammas: number[]): number {
  let s = x - Math.log(2 * Math.PI) - 0.5 * Math.log(1 - 1 / (x * x));
  const lx = Math.log(x), sx = Math.sqrt(x);
  for (const g of gammas) {
    // x^rho / rho with rho = 1/2 + i g, plus conjugate = 2 Re
    const a = g * lx, d = 0.25 + g * g;
    const re = (sx * (0.5 * Math.cos(a) + g * Math.sin(a))) / d;
    s -= 2 * re;
  }
  return s;
}
/** Partial sums S_N = sum_{n<=N} n^-s, returned at every step up to Nmax (re and im). */
export function partialSums(s: Cx, Nmax: number): { re: Float64Array; im: Float64Array } {
  const re = new Float64Array(Nmax), im = new Float64Array(Nmax);
  let a = 0, b = 0;
  for (let n = 1; n <= Nmax; n++) { const l = Math.log(n), m = Math.exp(-s[0] * l); a += m * Math.cos(-s[1] * l); b += m * Math.sin(-s[1] * l); re[n - 1] = a; im[n - 1] = b; }
  return { re, im };
}
/** Dirichlet eta partial sums (alternating), which converge for Re s > 0: eta(s) = (1 - 2^(1-s)) zeta(s). */
export function etaPartial(s: Cx, Nmax: number): { re: Float64Array; im: Float64Array } {
  const re = new Float64Array(Nmax), im = new Float64Array(Nmax);
  let a = 0, b = 0;
  for (let n = 1; n <= Nmax; n++) { const l = Math.log(n), m = Math.exp(-s[0] * l) * (n % 2 ? 1 : -1); a += m * Math.cos(-s[1] * l); b += m * Math.sin(-s[1] * l); re[n - 1] = a; im[n - 1] = b; }
  return { re, im };
}
export function etaFromZeta(s: Cx): Cx { const z = zeta(s); const f = cexp([(1 - s[0]) * Math.LN2, -s[1] * Math.LN2]); return cmul([1 - f[0], -f[1]], z); }
export const EULER_GAMMA = 0.5772156649015329;
export const KNOWN_ZEROS = [14.134725141734693, 21.022039638771555, 25.010857580145688, 30.424876125859513, 32.935061587739189, 37.586178158825671, 40.918719012147495, 43.327073280914999, 48.005150881167159, 49.773832477672302];
