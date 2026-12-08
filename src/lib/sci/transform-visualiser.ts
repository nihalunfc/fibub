// Pure maths for the Transform visualiser (#T1327): polynomial roots, Laplace inversion by partial
// fractions (repeated poles included), z-transform responses, Hilbert (FFT), Mellin (log substitution)
// and the Radon transform of ellipses with filtered back-projection. No DOM.

export type C = [number, number];
export const cadd = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
export const csub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]];
export const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export const cdiv = (a: C, b: C): C => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
export const cabs = (a: C) => Math.hypot(a[0], a[1]);
export const cexp = (a: C): C => { const e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; };

/** Value of a polynomial (coefficients highest power first, real) at a complex point. */
export function polyEval(co: ArrayLike<number>, z: C): C {
  let r: C = [0, 0];
  for (let i = 0; i < co.length; i++) r = cadd(cmul(r, z), [co[i], 0]);
  return r;
}
const cpolyEval = (co: C[], z: C): C => { let r: C = [0, 0]; for (const c of co) r = cadd(cmul(r, z), c); return r; };

/** Remove leading zeros (highest powers) of a coefficient list. */
export function trimPoly(co: number[]): number[] {
  let i = 0; const scale = Math.max(0, ...co.map(Math.abs));
  while (i < co.length - 1 && Math.abs(co[i]) <= scale * 1e-14) i++;
  return co.slice(i);
}

/** Order of a coefficient list: 'highest-first' is [a_n, ..., a_1, a_0] (a_n s^n + ... + a_0, the default); 'lowest-first' is [a_0, a_1, ..., a_n]. */
export type CoefOrder = 'highest-first' | 'lowest-first';
/** Put a coefficient list into the library's own order (highest power first). The list is copied, never changed. */
export const toHighestFirst = (c: ArrayLike<number>, order: CoefOrder = 'highest-first'): number[] => (order === 'lowest-first' ? Array.from(c).reverse() : Array.from(c));
/**
 * All complex roots of a real polynomial: zeros at 0 are split off, the rest by Durand-Kerner.
 * `order` says how `coIn` is written: 'highest-first' (the default, so existing calls do not change): [a_n, ..., a_0], or 'lowest-first': [a_0, ..., a_n].
 * Papers print both; a reversed vector gives the reciprocal roots (1/z), a confident wrong answer, so name the order when it is not highest-first.
 */
export function polyRoots(coIn: number[], order: CoefOrder = 'highest-first'): C[] {
  if (order !== 'highest-first' && order !== 'lowest-first') throw new Error(`polyRoots: order must be 'highest-first' or 'lowest-first', got ${String(order)}`);
  let co = trimPoly(toHighestFirst(coIn, order));
  if (co.length < 2 || co.every((c) => c === 0)) return [];
  const roots: C[] = [];
  while (co.length > 1 && co[co.length - 1] === 0) { roots.push([0, 0]); co = co.slice(0, -1); }
  const n = co.length - 1;
  if (n === 0) return roots;
  const lead = co[0], mon = co.map((c) => c / lead);
  if (n === 1) { roots.push([-mon[1], 0]); return roots; }
  // Cauchy bound for the starting circle
  const R = 1 + Math.max(...mon.slice(1).map(Math.abs));
  const z: C[] = []; for (let k = 0; k < n; k++) { const a = (2 * Math.PI * k) / n + 0.4; z.push([R * 0.5 * Math.cos(a), R * 0.5 * Math.sin(a)]); }
  for (let it = 0; it < 500; it++) {
    let worst = 0;
    for (let i = 0; i < n; i++) {
      let den: C = [1, 0];
      for (let j = 0; j < n; j++) if (j !== i) den = cmul(den, csub(z[i], z[j]));
      if (den[0] === 0 && den[1] === 0) den = [1e-12, 0];
      const d = cdiv(polyEval(mon, z[i]), den);
      z[i] = csub(z[i], d); worst = Math.max(worst, cabs(d));
    }
    if (worst < 1e-15 * R) break;
  }
  // polish with a few Newton steps on the original polynomial (helps simple roots)
  const dco = mon.slice(0, -1).map((c, i) => c * (n - i));
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const d = polyEval(dco, z[i]); if (cabs(d) > 1e-9) z[i] = csub(z[i], cdiv(polyEval(mon, z[i]), d)); }
  for (const r of z) roots.push(Math.abs(r[1]) < 1e-9 * Math.max(1, Math.abs(r[0])) ? [r[0], 0] : r);
  return roots;
}

/** Group roots that are nearly equal (repeated roots show up as a tight cluster of numerical roots). */
export function clusterRoots(rs: C[], tol = 2e-4): { z: C; m: number }[] {
  const out: { z: C; m: number }[] = [], used = new Array(rs.length).fill(false);
  for (let i = 0; i < rs.length; i++) {
    if (used[i]) continue;
    const grp = [rs[i]]; used[i] = true;
    for (let j = i + 1; j < rs.length; j++) if (!used[j] && cabs(csub(rs[i], rs[j])) < tol * Math.max(1, cabs(rs[i]))) { grp.push(rs[j]); used[j] = true; }
    const z: C = [grp.reduce((s, g) => s + g[0], 0) / grp.length, grp.reduce((s, g) => s + g[1], 0) / grp.length];
    if (Math.abs(z[1]) < 1e-7 * Math.max(1, Math.abs(z[0]))) z[1] = 0;
    out.push({ z, m: grp.length });
  }
  return out;
}

/** Polynomial long division (real, highest first): returns quotient and remainder. */
export function polyDiv(num: number[], den: number[]): { q: number[]; r: number[] } {
  const d = trimPoly(den), r = trimPoly(num).slice();
  if (r.length < d.length) return { q: [0], r };
  const q: number[] = [];
  for (let i = 0; i <= r.length - d.length; i++) { const c = r[i] / d[0]; q.push(c); for (let j = 0; j < d.length; j++) r[i + j] -= c * d[j]; }
  const rem = r.slice(r.length - d.length + 1);
  return { q, r: rem.length ? rem : [0] };
}

/** Coefficients (complex, highest first) of Π (s − z_i)^m_i over clusters. */
function expandRoots(cl: { z: C; m: number }[]): C[] {
  let p: C[] = [[1, 0]];
  for (const { z, m } of cl) for (let k = 0; k < m; k++) {
    const nxt: C[] = new Array(p.length + 1).fill(0).map(() => [0, 0] as C);
    for (let i = 0; i < p.length; i++) { nxt[i] = cadd(nxt[i], p[i]); nxt[i + 1] = csub(nxt[i + 1], cmul(p[i], z)); }
    p = nxt;
  }
  return p;
}
/** Taylor coefficients c_k = P^(k)(a)/k! of a complex polynomial (highest first) at a, k = 0..count−1. */
function taylorAt(co: C[], a: C, count: number): C[] {
  let cur = co.slice(); const out: C[] = [];
  for (let k = 0; k < count; k++) {
    if (!cur.length) { out.push([0, 0]); continue; }
    // synthetic division by (s − a): remainder is the value
    const q: C[] = []; let acc: C = [0, 0];
    for (const c of cur) { acc = cadd(cmul(acc, a), c); q.push(acc); }
    out.push(q.pop()!); cur = q;
  }
  return out;
}

export type Term = { p: C; r: number; A: C }; // A / (s − p)^r  ->  A t^(r−1)/(r−1)! e^(pt)
export type Inverse = {
  poles: { z: C; m: number }[]; zeros: C[]; terms: Term[]; proper: boolean; strictlyProper: boolean;
  direct: number[]; // polynomial part for an improper F(s) (impulses and their derivatives)
  gain: number; at: (t: number) => number;
};

/** Inverse Laplace transform of N(s)/D(s) (real coefficients, highest power first unless `order` says 'lowest-first') by partial fractions. */
export function laplaceInverse(numIn: number[], denIn: number[], order: CoefOrder = 'highest-first'): Inverse {
  const den = trimPoly(toHighestFirst(denIn, order)), num = trimPoly(toHighestFirst(numIn, order));
  const lead = den[0];
  const zeros = polyRoots(num), gain = num[0] / lead;
  const { q, r } = polyDiv(num, den);
  const direct = q.length === 1 && q[0] === 0 ? [] : q.map((c) => c);
  const poles = clusterRoots(polyRoots(den));
  const dmon = den.map((c) => c / lead), rem = r.map((c) => c / lead);
  const terms: Term[] = [];
  const remC: C[] = rem.map((c) => [c, 0] as C);
  for (let i = 0; i < poles.length; i++) {
    const { z: p, m } = poles[i];
    const others = poles.filter((_, j) => j !== i);
    const dt = expandRoots(others);
    const nT = taylorAt(remC, p, m), dT = taylorAt(dt, p, m);
    const g: C[] = [];
    for (let k = 0; k < m; k++) {
      let s = nT[k];
      for (let j = 1; j <= k; j++) s = csub(s, cmul(dT[j], g[k - j]));
      g.push(cdiv(s, dT[0]));
    }
    for (let rr = 1; rr <= m; rr++) terms.push({ p, r: rr, A: g[m - rr] });
  }
  void dmon;
  const fact = (n: number) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
  const at = (t: number): number => {
    if (t < 0) return 0;
    let s = 0;
    for (const { p, r: rr, A } of terms) { const e = cexp([p[0] * t, p[1] * t]); const w = Math.pow(t, rr - 1) / fact(rr - 1); s += w * (A[0] * e[0] - A[1] * e[1]); }
    return s;
  };
  return { poles, zeros, terms, proper: direct.length === 0 || direct.length === 1, strictlyProper: direct.length === 0, direct, gain, at };
}

const g4 = (x: number) => String(+Math.abs(x).toPrecision(4));
const g4t = (x: number) => (g4(x) === '1' ? '' : g4(x)) + 't';
/** Plain-text f(t) built from the partial fractions (conjugate pairs combined into cosines). */
export function laplaceFormula(inv: Inverse): string {
  const parts: { sign: number; body: string }[] = [];
  inv.direct.slice().reverse().forEach((c, k) => { if (Math.abs(c) > 1e-9) parts.push({ sign: c < 0 ? -1 : 1, body: `${Math.abs(c) === 1 ? '' : g4(c) + '·'}δ${k ? '^(' + k + ')' : ''}(t)` }); });
  const fact = (n: number) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
  const used = new Set<number>();
  inv.terms.forEach((T, i) => {
    if (used.has(i)) return;
    used.add(i);
    const pw = T.r > 1 ? `t${T.r > 2 ? '^' + (T.r - 1) : ''}${T.r > 2 ? '/' + fact(T.r - 1) : ''}` : '';
    const sigma = T.p[0], w = Math.abs(T.p[1]);
    const ex = Math.abs(sigma) < 1e-9 ? '' : `e^(${sigma < 0 ? '−' : ''}${g4t(sigma)})`;
    const join = (...xs: string[]) => xs.filter(Boolean).join('·');
    if (w < 1e-9) {
      const A = T.A[0]; if (Math.abs(A) < 1e-9) return;
      const coef = Math.abs(A) === 1 && (pw || ex) ? '' : g4(A);
      parts.push({ sign: A < 0 ? -1 : 1, body: join(coef, pw, ex) || '1' }); return;
    }
    const j = inv.terms.findIndex((U, k) => k !== i && !used.has(k) && U.r === T.r && Math.abs(U.p[0] - T.p[0]) < 1e-6 && Math.abs(U.p[1] + T.p[1]) < 1e-6);
    if (j >= 0) used.add(j);
    const mag = (j >= 0 ? 2 : 1) * cabs(T.A); if (mag < 1e-9) return;
    const ph = Math.atan2(T.A[1], T.A[0]) * (T.p[1] > 0 ? 1 : -1);
    const arg = `${g4t(w)}${Math.abs(ph) < 1e-9 ? '' : (ph < 0 ? ' − ' : ' + ') + g4(ph)}`;
    parts.push({ sign: 1, body: join(Math.abs(mag - 1) < 1e-9 ? '' : g4(mag), pw, ex, `cos(${arg})`) });
  });
  if (!parts.length) return '0';
  return parts.map((p, i) => (i === 0 ? (p.sign < 0 ? '−' : '') : p.sign < 0 ? ' − ' : ' + ') + p.body).join('');
}

/** Evaluate N(s)/D(s) at a complex point. */
export function rationalAt(num: number[], den: number[], s: C): C { return cdiv(polyEval(num, s), polyEval(den, s)); }

/** Numerical Laplace integral ∫0^T f(t) e^(−s t) dt (Simpson), for cross-checks. */
export function laplaceNumeric(f: (t: number) => number, s: C, T = 60, n = 24000): C {
  const h = T / n; let re = 0, im = 0;
  for (let i = 0; i <= n; i++) {
    const t = i * h, w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2, v = f(t), e = cexp([-s[0] * t, -s[1] * t]);
    re += w * v * e[0]; im += w * v * e[1];
  }
  return [(re * h) / 3, (im * h) / 3];
}

// ---------- z-transform ----------
export type ZSys = { b: number[]; a: number[]; zeros: C[]; poles: C[]; stable: boolean; maxPole: number };
/** H(z) = (b0 + b1 z^-1 + ...)/(a0 + a1 z^-1 + ...). Poles and zeros in the z-plane (including those at 0). */
export function zSystem(b: number[], a: number[]): ZSys {
  const M = Math.max(a.length, b.length);
  const toZ = (c: number[]) => { const o = new Array(M).fill(0); c.forEach((v, k) => (o[k] = v)); return o; }; // coefficient of z^(M-1-k)
  const zeros = polyRoots(toZ(b)), poles = polyRoots(toZ(a));
  const maxPole = poles.length ? Math.max(...poles.map(cabs)) : 0;
  return { b, a, zeros, poles, stable: maxPole < 1 - 1e-9, maxPole };
}
/** H(e^{jω}) */
export function zFreq(b: number[], a: number[], w: number): C {
  const ev = (c: number[]): C => { let re = 0, im = 0; c.forEach((v, k) => { re += v * Math.cos(w * k); im -= v * Math.sin(w * k); }); return [re, im]; };
  return cdiv(ev(b), ev(a));
}
/** Impulse response by running the difference equation a0 y[n] = Σ b_k x[n−k] − Σ_{k≥1} a_k y[n−k]. */
export function zImpulse(b: number[], a: number[], n: number): number[] {
  const y: number[] = [];
  for (let i = 0; i < n; i++) {
    let s = i < b.length ? b[i] : 0;
    for (let k = 1; k < a.length; k++) if (i - k >= 0) s -= a[k] * y[i - k];
    y.push(s / a[0]);
    if (!Number.isFinite(y[i]) || Math.abs(y[i]) > 1e150) y[i] = y[i] > 0 ? 1e150 : -1e150;
  }
  return y;
}

// ---------- FFT, Hilbert ----------
export function fft(re: Float64Array, im: Float64Array, inverse = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((inverse ? 2 : -2) * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = i + k + len / 2, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
  if (inverse) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
/** Hilbert transform of a real signal whose length is a power of two (FFT: multiply by −i·sign(frequency)). */
export function hilbert(x: ArrayLike<number>): Float64Array {
  const n = x.length, re = new Float64Array(n), im = new Float64Array(n);
  for (let i = 0; i < n; i++) re[i] = x[i];
  fft(re, im);
  for (let k = 0; k < n; k++) {
    // multiply by −i for positive frequencies, +i for negative ones, 0 at 0 and Nyquist
    const m = k === 0 || k === n / 2 ? 0 : k < n / 2 ? 1 : -1, a = re[k], b = im[k];
    re[k] = m * b; im[k] = -m * a;
  }
  fft(re, im, true);
  return re;
}

// ---------- Mellin ----------
/** Mellin transform ∫0^∞ x^(s−1) f(x) dx for real s via x = e^u (trapezoid rule, exponentially accurate for smooth decaying integrands). */
export function mellinReal(f: (x: number) => number, s: number, U = 60, h = 0.01): { value: number; converges: boolean; edge: number } {
  let sum = 0; const n = Math.round((2 * U) / h);
  let eL = 0, eR = 0, mx = 0;
  for (let i = 0; i <= n; i++) {
    const u = -U + i * h, v = Math.exp(s * u) * f(Math.exp(u));
    if (!Number.isFinite(v)) return { value: NaN, converges: false, edge: Infinity };
    sum += v * (i === 0 || i === n ? 0.5 : 1); mx = Math.max(mx, Math.abs(v));
    if (i < 100) eL = Math.max(eL, Math.abs(v)); if (i > n - 100) eR = Math.max(eR, Math.abs(v));
  }
  const edge = Math.max(eL, eR);
  return { value: sum * h, converges: edge < 1e-6 * Math.max(mx, 1e-300) + 1e-12, edge };
}

// ---------- Radon transform of ellipses ----------
export type Ellipse = { a: number; b: number; x0: number; y0: number; phi: number; rho: number };
/** Modified Shepp-Logan phantom (Toft 1996). Image domain [−1,1]². phi in degrees as in the table. */
export const SHEPP_LOGAN: Ellipse[] = [
  { rho: 1.0, a: 0.69, b: 0.92, x0: 0, y0: 0, phi: 0 },
  { rho: -0.8, a: 0.6624, b: 0.874, x0: 0, y0: -0.0184, phi: 0 },
  { rho: -0.2, a: 0.11, b: 0.31, x0: 0.22, y0: 0, phi: -18 },
  { rho: -0.2, a: 0.16, b: 0.41, x0: -0.22, y0: 0, phi: 18 },
  { rho: 0.1, a: 0.21, b: 0.25, x0: 0, y0: 0.35, phi: 0 },
  { rho: 0.1, a: 0.046, b: 0.046, x0: 0, y0: 0.1, phi: 0 },
  { rho: 0.1, a: 0.046, b: 0.046, x0: 0, y0: -0.1, phi: 0 },
  { rho: 0.1, a: 0.046, b: 0.023, x0: -0.08, y0: -0.605, phi: 0 },
  { rho: 0.1, a: 0.023, b: 0.023, x0: 0, y0: -0.606, phi: 0 },
  { rho: 0.1, a: 0.023, b: 0.046, x0: 0.06, y0: -0.605, phi: 0 },
];
/** Exact line integral of an ellipse (uniform density rho) along the line x cosθ + y sinθ = s. */
export function radonEllipse(e: Ellipse, theta: number, s: number): number {
  const ph = (e.phi * Math.PI) / 180, g = theta - ph;
  const a2 = e.a * e.a * Math.cos(g) ** 2 + e.b * e.b * Math.sin(g) ** 2;
  const sp = s - (e.x0 * Math.cos(theta) + e.y0 * Math.sin(theta));
  if (sp * sp >= a2) return 0;
  return (e.rho * 2 * e.a * e.b * Math.sqrt(a2 - sp * sp)) / a2;
}
export const radon = (es: Ellipse[], theta: number, s: number) => es.reduce((t, e) => t + radonEllipse(e, theta, s), 0);
/** Value of the phantom at (x, y). */
export function phantomAt(es: Ellipse[], x: number, y: number): number {
  let v = 0;
  for (const e of es) {
    const ph = (e.phi * Math.PI) / 180, c = Math.cos(ph), s = Math.sin(ph), dx = x - e.x0, dy = y - e.y0;
    const u = (dx * c + dy * s) / e.a, w = (-dx * s + dy * c) / e.b;
    if (u * u + w * w <= 1) v += e.rho;
  }
  return v;
}
/** Sinogram: rows = angles over [0, span), columns = detector positions in [−1, 1]. */
export function sinogram(es: Ellipse[], nAng: number, nDet: number, span = Math.PI): Float64Array {
  const out = new Float64Array(nAng * nDet);
  for (let k = 0; k < nAng; k++) { const th = (k * span) / nAng; for (let j = 0; j < nDet; j++) out[k * nDet + j] = radon(es, th, -1 + ((j + 0.5) * 2) / nDet); }
  return out;
}
/** Small deterministic random numbers (mulberry32) and a normal sampler. */
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function addNoise(sino: Float64Array, sd: number, seed = 7) {
  const r = rng(seed); for (let i = 0; i < sino.length; i++) { const u = Math.max(1e-12, r()), v = r(); sino[i] += sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
}
export type RampFilter = 'none' | 'ramlak' | 'shepplogan' | 'hann';
/** Reconstruct an N×N image on [−1,1]² from a sinogram. 'none' is plain (blurry) back-projection. */
export function backproject(sino: Float64Array, nAng: number, nDet: number, N: number, filter: RampFilter, span = Math.PI): Float64Array {
  const tau = 2 / nDet, img = new Float64Array(N * N);
  // filter kernel in space
  const kern = new Float64Array(2 * nDet - 1), c0 = nDet - 1;
  for (let n = -(nDet - 1); n <= nDet - 1; n++) {
    let h: number;
    if (filter === 'shepplogan') h = -2 / (Math.PI * Math.PI * tau * tau * (4 * n * n - 1));
    else if (n === 0) h = 1 / (4 * tau * tau);
    else h = n % 2 === 0 ? 0 : -1 / (Math.PI * Math.PI * n * n * tau * tau);
    if (filter === 'hann') { const wv = 0.5 * (1 + Math.cos((Math.PI * n) / nDet)); h *= wv; }
    kern[c0 + n] = h;
  }
  const q = new Float64Array(nDet);
  const cosT = new Float64Array(nAng), sinT = new Float64Array(nAng);
  for (let k = 0; k < nAng; k++) { cosT[k] = Math.cos((k * span) / nAng); sinT[k] = Math.sin((k * span) / nAng); }
  for (let k = 0; k < nAng; k++) {
    if (filter === 'none') for (let j = 0; j < nDet; j++) q[j] = sino[k * nDet + j];
    else for (let i = 0; i < nDet; i++) { let s = 0; for (let j = 0; j < nDet; j++) s += sino[k * nDet + j] * kern[c0 + i - j]; q[i] = s * tau; }
    for (let iy = 0; iy < N; iy++) {
      const y = 1 - ((iy + 0.5) * 2) / N;
      for (let ix = 0; ix < N; ix++) {
        const x = -1 + ((ix + 0.5) * 2) / N, t = x * cosT[k] + y * sinT[k];
        const f = ((t + 1) / 2) * nDet - 0.5, j0 = Math.floor(f);
        if (j0 < -1 || j0 >= nDet) continue;
        const w = f - j0, a = j0 >= 0 ? q[j0] : 0, b = j0 + 1 < nDet ? q[j0 + 1] : 0;
        img[iy * N + ix] += a * (1 - w) + b * w;
      }
    }
  }
  const scale = span / nAng; for (let i = 0; i < img.length; i++) img[i] *= scale;
  if (filter === 'none') { /* plain back-projection of the unfiltered data is not scaled to the density; leave as is */ }
  return img;
}

/** Fourier transform of a real signal sampled at spacing d, at frequency k (cycles per unit), by direct summation. */
export function ftAt(vals: ArrayLike<number>, d: number, x0: number, k: number): C {
  let re = 0, im = 0;
  for (let i = 0; i < vals.length; i++) { const x = x0 + i * d, a = -2 * Math.PI * k * x; re += vals[i] * Math.cos(a); im += vals[i] * Math.sin(a); }
  return [re * d, im * d];
}
