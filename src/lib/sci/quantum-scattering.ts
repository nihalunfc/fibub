// Quantum scattering from a central potential: radial Schrödinger equation by Numerov, phase shifts by matching to
// spherical Bessel functions, cross sections from the partial-wave sum, scattering length and effective range,
// resonances (Breit-Wigner), bound states and Levinson's theorem, and the Born approximation. No DOM; checked in Node.
// Units: the equation is u'' = [l(l+1)/r² + V(r)/h2m − k²] u with h2m = ħ²/(2μ) (in energy × length²), E = h2m k².
import { parse, compile, variables } from './expr.ts';

export type Kind = 'well' | 'yukawa' | 'gauss' | 'lj' | 'hard' | 'ws' | 'typed';
export type PotSpec = { kind: Kind; V0: number; a: number; d: number; formula?: string };
export type Pot = { spec: PotSpec; V: (r: number) => number; hard: boolean; r0: number; Rcut: number; Reff: number; Vmin: number; error?: string };

export const KINDS: { id: Kind; name: string; note: string }[] = [
  { id: 'well', name: 'Square well or barrier', note: 'V = V0 for r < a, 0 outside (V0 < 0 is a well)' },
  { id: 'yukawa', name: 'Yukawa', note: 'V = V0 exp(−r/a) / (r/a)' },
  { id: 'gauss', name: 'Gaussian', note: 'V = V0 exp(−(r/a)²)' },
  { id: 'lj', name: 'Lennard-Jones', note: 'V = 4 V0 [(a/r)¹² − (a/r)⁶] (V0 = ε, a = σ)' },
  { id: 'hard', name: 'Hard sphere', note: 'V = ∞ for r < a, 0 outside' },
  { id: 'ws', name: 'Woods-Saxon', note: 'V = V0 / (1 + exp((r − a)/d))' },
  { id: 'typed', name: 'My own formula', note: 'V(r) from a formula in r (parameters V0, a, d available)' },
];

export function makePot(s: PotSpec): Pot {
  let V: (r: number) => number, hard = false, r0 = 0, err: string | undefined;
  const { V0, a, d } = s;
  switch (s.kind) {
    case 'well': V = (r) => (Math.abs(r - a) < 1e-9 * a ? V0 / 2 : r < a ? V0 : 0); break;
    case 'yukawa': V = (r) => (V0 * a * Math.exp(-r / a)) / r; break;
    case 'gauss': V = (r) => V0 * Math.exp(-((r / a) ** 2)); break;
    case 'lj': V = (r) => { const x = Math.pow(a / r, 6); return 4 * V0 * (x * x - x); }; r0 = 0.45 * a; break;
    case 'hard': V = () => 0; hard = true; r0 = a; break;
    case 'ws': V = (r) => V0 / (1 + Math.exp((r - a) / d)); break;
    default: {
      V = () => 0;
      try {
        const ast = parse(s.formula ?? '0'), vars = variables(ast), bad = vars.filter((v) => !['r', 'V0', 'a', 'd'].includes(v));
        if (bad.length) throw new Error(`unknown name ${bad[0]}; use r, V0, a and d`);
        const f = compile(ast, ['r', 'V0', 'a', 'd']); V = (r) => f([r, V0, a, d]);
      } catch (e) { err = (e as Error).message; }
    }
  }
  const sc = s.kind === 'typed' ? Math.max(1e-9, Math.abs(a)) : Math.abs(a);
  // reference size and range: where |V| falls below 1e-10 (Rcut) and 1e-4 (Reff) of its maximum, searching outwards
  let vmax = 0, vmin = 0; const lo = s.kind === 'hard' ? 0 : Math.max(r0, 0.02 * sc);
  for (let i = 0; i <= 400; i++) { const r = lo + (4 * sc * i) / 400, v = V(r); if (Number.isFinite(v)) { vmax = Math.max(vmax, Math.abs(v)); vmin = Math.min(vmin, v); } }
  let Rcut = hard ? s.a : 4 * sc, Reff = hard ? s.a : 4 * sc;
  if (vmax > 0 && !hard) {
    let rc = -1, re = -1;
    let vref = 0; for (const f of [1, 1.12, 1.5, 2]) { const v = Math.abs(V(f * sc)); if (Number.isFinite(v)) vref = Math.max(vref, v); }
    if (!(vref > 0)) vref = vmax;
    for (let r = Math.max(lo, 0.1 * sc); r < 300 * sc; r *= 1.04) { const v = Math.abs(V(r)); if (!(v > 1e-4 * vref) && re < 0 && r > sc) re = r; if (!(v > 1e-10 * vmax)) { rc = r; break; } }
    Rcut = rc > 0 ? rc : 300 * sc; Reff = re > 0 ? re : Rcut;
    if (s.kind === 'well') { Rcut = a; Reff = a; }
  }
  return { spec: s, V, hard, r0, Rcut, Reff, Vmin: vmin, error: err };
}

// ------------------------------------------------------------------ spherical Bessel functions
/** j_l(x), n_l(x) (n_0 = −cos x / x). Series for x below l + 1 (no cancellation problem there), upward recurrence above. */
export function sphBessel(l: number, x: number): { j: number; n: number } {
  let n0 = -Math.cos(x) / x, n1 = -Math.cos(x) / (x * x) - Math.sin(x) / x, n = l === 0 ? n0 : n1;
  for (let k = 1; k < l; k++) { const nk = ((2 * k + 1) / x) * n1 - n0; n0 = n1; n1 = nk; n = nk; }
  let j: number;
  if (x < l + 2) {
    let term = 1; for (let k = 1; k <= 2 * l + 1; k += 2) term *= x / k; // x^l / (2l+1)!!
    // careful: x^l/(2l+1)!! = prod_{i=1..l} x/(2i+1)
    term = 1; for (let i = 1; i <= l; i++) term *= x / (2 * i + 1);
    let sum = 1, t = 1; for (let k = 1; k < 80; k++) { t *= -(x * x) / (2 * k * (2 * l + 2 * k + 1)); sum += t; if (Math.abs(t) < 1e-17 * Math.abs(sum)) break; }
    j = term * sum;
  } else {
    let j0 = Math.sin(x) / x, j1 = Math.sin(x) / (x * x) - Math.cos(x) / x; j = l === 0 ? j0 : j1;
    for (let k = 1; k < l; k++) { const jk = ((2 * k + 1) / x) * j1 - j0; j0 = j1; j1 = jk; j = jk; }
  }
  return { j, n };
}
/** j_l'(x) and n_l'(x) with respect to x. */
export function sphBesselD(l: number, x: number): { jp: number; np: number } {
  const a = sphBessel(l, x);
  if (l === 0) { const b = sphBessel(1, x); return { jp: -b.j, np: -b.n }; }
  const b = sphBessel(l - 1, x);
  return { jp: b.j - ((l + 1) / x) * a.j, np: b.n - ((l + 1) / x) * a.n };
}

// ------------------------------------------------------------------ radial integration and phase shifts
export type Radial = { tan: number; delta: number; r1: number; r2: number; steps: number };

/** Step size: fine enough for the wave length and the potential's scale. */
function stepFor(pot: Pot, k: number, span: number, kin = k): number {
  const lam = kin > 0 ? (2 * Math.PI) / kin : Infinity, sc = Math.max(1e-9, Math.abs(pot.spec.a) || 1);
  return Math.min(sc / 120, lam / 50, pot.spec.kind === 'ws' || pot.spec.kind === 'typed' ? Math.abs(pot.spec.d || sc) / 40 : Infinity, span / 40);
}

/** Matching radii: the potential has died away at r1; r2 lies further out. */
export function matchRadii(pot: Pot, k: number, user?: number): [number, number] {
  const R = user && user > 0 ? user : pot.Rcut, dr = Math.min(Math.max(Math.PI / (2 * k), 0.25 * R), 3 * R);
  return [R, R + dr];
}

/** Numerov: y'' = −g y on r_n = base + n h. yPrev = y(n0−1), yCur = y(n0); returns y at n = iCap, at n = N and at N−1 (rescaled together). */
function numerov(g: (r: number) => number, base: number, h: number, n0: number, yPrev: number, yCur: number, N: number, iCap: number): { uCap: number; uEnd: number; uBeforeEnd: number } {
  const c = (h * h) / 12; let um = yPrev, u = yCur, gm = g(base + (n0 - 1) * h), g0 = g(base + n0 * h);
  let cap = iCap === n0 - 1 ? um : iCap === n0 ? u : NaN;
  for (let n = n0; n < N; n++) {
    const gp = g(base + (n + 1) * h), un = (2 * u * (1 - 5 * c * g0) - um * (1 + c * gm)) / (1 + c * gp);
    um = u; u = un; gm = g0; g0 = gp;
    if (n + 1 === iCap) cap = u;
    if (Math.abs(u) > 1e100) { u *= 1e-100; um *= 1e-100; if (!Number.isNaN(cap)) cap *= 1e-100; }
  }
  return { uCap: cap, uEnd: u, uBeforeEnd: um };
}

/** Start values for the regular solution: series r^(l+1) (1 + α r²) at r = h, 2h for a smooth V, or a tiny growing exponential when the start is classically forbidden. */
function startValues(pot: Pot, h2m: number, E: number, l: number, h: number): { n0: number; yPrev: number; yCur: number } {
  const ll = l * (l + 1), g1 = E / h2m - pot.V(h) / h2m - ll / (h * h);
  if (pot.spec.kind === 'typed' && g1 < -ll / (h * h) - 1e-9 && pot.V(h) / h2m > E / h2m) return { n0: 1, yPrev: 1e-200, yCur: 1e-200 * Math.exp(Math.sqrt(-g1) * h) };
  // Frobenius series u = r^(l+1) (1 + a1 r + a2 r²) for V ≈ c/r + V1 near the origin (c = 0 for a smooth potential)
  const eps = h * 1e-3, c = pot.V(eps) * eps, V1 = pot.V(h) - c / h, ch = c / h2m;
  const a1 = ch / (2 * l + 2), a2 = (ch * a1 + V1 / h2m - E / h2m) / (2 * (2 * l + 3));
  const f = (r: number) => Math.pow(r, l + 1) * (1 + a1 * r + a2 * r * r);
  return { n0: 2, yPrev: f(h), yCur: f(2 * h) };
}

export function radialSolve(pot: Pot, h2m: number, k: number, l: number, matchR?: number): Radial {
  const [r1w, r2] = matchRadii(pot, k, matchR), ll = l * (l + 1), k2 = k * k, E = h2m * k2;
  const kind = pot.spec.kind, a = pot.spec.a;
  const gf = kind === 'well' && a > 0 ? (r: number) => k2 - (r < a * (1 - 1e-9) ? pot.spec.V0 / h2m : 0) - ll / (r * r) : (r: number) => k2 - pot.V(r) / h2m - ll / (r * r);
  let base = 0, n0 = 1, yPrev = 0, yCur = 0, h = 1, N = 100;
  const layout = (b: number) => { base = b; const span = r2 - b; N = Math.min(400000, Math.max(100, Math.ceil(span / stepFor(pot, k, span)))); h = span / N; };
  if (kind === 'hard') { layout(a); yPrev = 0; yCur = h; }
  else if (kind === 'lj') { layout(pot.r0); yPrev = 1e-200; yCur = 1e-200 * Math.exp(Math.sqrt(Math.max(0, -gf(base))) * h); }
  else if (kind === 'well' && a > 0) {
    // interior (constant V0) on a grid that ends exactly at r = a, then the free region: no step crosses the jump
    const Kin = Math.sqrt(Math.abs(k2 - pot.spec.V0 / h2m)), ni = Math.max(150, Math.ceil(a / stepFor(pot, k, a, Kin))), hi = a / ni;
    const gin = k2 - pot.spec.V0 / h2m - ll / (a * a), dgin = (2 * ll) / (a * a * a), st = startValues(pot, h2m, E, l, hi);
    const inner = numerov((r) => k2 - pot.spec.V0 / h2m - ll / (r * r), 0, hi, st.n0, st.yPrev, st.yCur, ni, -1), u0 = inner.uEnd, um1 = inner.uBeforeEnd;
    // u(a−hi) = u − hi u' + hi²/2 u'' − hi³/6 u''' with u'' = −gin u and u''' = −gin u' − g' u: solve for u'
    let d = (u0 - um1) / hi;
    for (let it = 0; it < 6; it++) { const u2 = -gin * u0, u3 = -gin * d - dgin * u0; d = (u0 - um1) / hi + (hi / 2) * u2 - ((hi * hi) / 6) * u3; }
    layout(a);
    const gA = k2 - ll / (a * a), u2o = -gA * u0, u3o = -gA * d - dgin * u0;
    yPrev = u0; yCur = u0 + h * d + ((h * h) / 2) * u2o + ((h ** 3) / 6) * u3o;
  } else { layout(0); const st = startValues(pot, h2m, E, l, h); n0 = st.n0; yPrev = st.yPrev; yCur = st.yCur; }
  const iCap = Math.max(n0, Math.round((r1w - base) / h)), rr1 = base + iCap * h, rr2 = base + N * h;
  const { uCap, uEnd } = numerov(gf, base, h, n0, yPrev, yCur, N, iCap);
  const K = (rr1 * uEnd) / (rr2 * uCap), a1 = sphBessel(l, k * rr1), a2 = sphBessel(l, k * rr2);
  const tan = (K * a1.j - a2.j) / (K * a1.n - a2.n);
  return { tan, delta: Math.atan(tan), r1: rr1, r2: rr2, steps: N };
}

export const phaseShift = (pot: Pot, h2m: number, k: number, l: number, matchR?: number) => radialSolve(pot, h2m, k, l, matchR).delta;

// ------------------------------------------------------------------ cross sections
export const kOfE = (E: number, h2m: number) => Math.sqrt(E / h2m);
/** Highest partial wave worth summing at wave number k. */
export const autoLmax = (pot: Pot, k: number) => Math.max(2, Math.min(40, Math.ceil(k * pot.Reff) + 4));

export function partialSigmas(deltas: number[], k: number): number[] { return deltas.map((d, l) => (4 * Math.PI * (2 * l + 1) * Math.sin(d) ** 2) / (k * k)); }
export const totalSigma = (deltas: number[], k: number) => partialSigmas(deltas, k).reduce((a, b) => a + b, 0);

/** Legendre polynomials P_0..P_lmax at x. */
export function legendre(lmax: number, x: number): number[] { const p = [1, x]; for (let l = 1; l < lmax; l++) p[l + 1] = ((2 * l + 1) * x * p[l] - l * p[l - 1]) / (l + 1); return p.slice(0, lmax + 1); }
/** f(θ) = (1/k) Σ (2l+1) e^{iδ} sin δ P_l(cos θ). */
export function amplitude(deltas: number[], k: number, theta: number): { re: number; im: number } {
  const P = legendre(deltas.length - 1, Math.cos(theta)); let re = 0, im = 0;
  deltas.forEach((d, l) => { const s = Math.sin(d), w = ((2 * l + 1) * P[l] * s) / k; re += w * Math.cos(d); im += w * s; });
  return { re, im };
}
export const dcs = (deltas: number[], k: number, theta: number) => { const f = amplitude(deltas, k, theta); return f.re * f.re + f.im * f.im; };
/** Integral of dσ/dΩ over the sphere, a check on the optical theorem route. */
export function sigmaFromDcs(deltas: number[], k: number, n = 2000): number { let s = 0; for (let i = 0; i < n; i++) { const th = ((i + 0.5) * Math.PI) / n; s += dcs(deltas, k, th) * Math.sin(th); } return (2 * Math.PI * s * Math.PI) / n; }
/** σ_tot = (4π/k) Im f(0) (optical theorem). */
export const sigmaOptical = (deltas: number[], k: number) => (4 * Math.PI / k) * amplitude(deltas, k, 0).im;

// ------------------------------------------------------------------ low-energy parameters
/** s-wave scattering length and effective range from k cot δ0 = −1/a + r_e k²/2 at a few small k. */
export function lowEnergy(pot: Pot, h2m: number, matchR?: number): { a: number; re: number; kmax: number } {
  const R = Math.max(pot.Reff, 1e-9), ks = [0.004, 0.008, 0.012, 0.016, 0.02].map((x) => x / R);
  const x: number[] = [], y: number[] = [];
  for (const k of ks) { const r = radialSolve(pot, h2m, k, 0, matchR); x.push(k * k); y.push(k / r.tan); }
  const n = x.length, sx = x.reduce((a, b) => a + b, 0), sy = y.reduce((a, b) => a + b, 0), sxx = x.reduce((a, b) => a + b * b, 0), sxy = x.reduce((a, b, i) => a + b * y[i], 0);
  const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx), icpt = (sy - slope * sx) / n;
  return { a: -1 / icpt, re: 2 * slope, kmax: ks[ks.length - 1] };
}

// ------------------------------------------------------------------ scans and resonances
export type Scan = { E: number[]; k: number[]; delta: number[][]; sigma: number[]; partial: number[][]; lmax: number };
/** δ_l(E) (unwrapped from the high-energy end, where δ → 0) and σ(E). Energies must be ascending. */
export function scan(pot: Pot, h2m: number, E: number[], lmaxShow: number, matchR?: number): Scan {
  const ks = E.map((e) => kOfE(e, h2m)), delta: number[][] = Array.from({ length: lmaxShow + 1 }, () => new Array(E.length).fill(0)), sigma = new Array(E.length).fill(0), partial: number[][] = Array.from({ length: lmaxShow + 1 }, () => new Array(E.length).fill(0));
  const prev = new Array(lmaxShow + 1).fill(NaN);
  for (let i = E.length - 1; i >= 0; i--) {
    const k = ks[i], lm = Math.max(lmaxShow, autoLmax(pot, k)); let tot = 0;
    for (let l = 0; l <= lm; l++) {
      let d = phaseShift(pot, h2m, k, l, matchR);
      if (l <= lmaxShow) { if (!Number.isNaN(prev[l])) { while (d - prev[l] > Math.PI / 2) d -= Math.PI; while (d - prev[l] < -Math.PI / 2) d += Math.PI; } prev[l] = d; delta[l][i] = d; }
      const s = (4 * Math.PI * (2 * l + 1) * Math.sin(d) ** 2) / (k * k); tot += s; if (l <= lmaxShow) partial[l][i] = s;
    }
    sigma[i] = tot;
  }
  return { E, k: ks, delta, sigma, partial, lmax: lmaxShow };
}

export type Resonance = { l: number; E: number; width: number; peak: number };
/** Resonances: places where the unwrapped δ_l rises through an odd multiple of π/2 steeply (width from 2/(dδ/dE)). */
export function findResonances(sc: Scan, maxWidthRatio = 0.5): Resonance[] {
  const out: Resonance[] = [];
  sc.delta.forEach((d, l) => {
    for (let i = 1; i < d.length; i++) {
      const a = d[i - 1] / Math.PI - 0.5, b = d[i] / Math.PI - 0.5;
      if (Math.floor(a) !== Math.floor(b) && b > a) {
        const t = (Math.ceil(a) - a) / (b - a), Er = sc.E[i - 1] + t * (sc.E[i] - sc.E[i - 1]);
        const lo = Math.max(0, i - 2), hi = Math.min(d.length - 1, i + 1), slope = (d[hi] - d[lo]) / (sc.E[hi] - sc.E[lo]);
        if (slope > 0) { const w = 2 / slope; if (w < maxWidthRatio * Er * 4) { const kr = sc.k[i - 1] + t * (sc.k[i] - sc.k[i - 1]); out.push({ l, E: Er, width: w, peak: (4 * Math.PI * (2 * l + 1)) / (kr * kr) }); } }
      }
    }
  });
  return out;
}
/** Breit-Wigner partial cross section (4π/k²)(2l+1) (Γ/2)² / ((E−E_r)² + (Γ/2)²). */
export const breitWigner = (E: number, Er: number, G: number, l: number, h2m: number) => (4 * Math.PI * (2 * l + 1) * (G / 2) ** 2) / (((E - Er) ** 2 + (G / 2) ** 2) * (E / h2m));

// ------------------------------------------------------------------ bound states and Levinson's theorem
function nodesAt(pot: Pot, h2m: number, l: number, E: number): number {
  const kap = Math.sqrt(Math.max(1e-30, -E / h2m)), R = Math.min(Math.max(pot.Rcut, 1e-9) + 14 / kap, 400 * Math.max(1e-9, Math.abs(pot.spec.a) || 1));
  const base = pot.hard ? pot.r0 : pot.spec.kind === 'lj' ? pot.r0 : 0, wl = pot.spec.kind === 'well', step = (Math.min(Math.abs(pot.spec.a) || 1, 1e9) / (wl ? 400 : 150)), Nn = Math.min(400000, Math.max(400, Math.ceil((R - base) / step))), hh = wl ? step : (R - base) / Nn, c = (hh * hh) / 12, ll = l * (l + 1);
  const g = (n: number) => { const r = base + n * hh; return -E / h2m * -1 * 0 + (E / h2m - pot.V(r) / h2m - ll / (r * r)); };
  let um: number, u: number, n0: number;
  if (pot.hard || pot.spec.kind === 'lj') { um = 1e-200; u = um * Math.exp(Math.sqrt(Math.max(0, -g(0))) * hh) || 2e-200; n0 = 1; if (pot.hard) { um = 0; u = hh; } }
  else { const al = (pot.V(hh) / h2m - E / h2m) / (2 * (2 * l + 3)); um = Math.pow(hh, l + 1) * (1 + al * hh * hh); u = Math.pow(2 * hh, l + 1) * (1 + 4 * al * hh * hh); n0 = 2; }
  // for the smooth start the grid origin is at r = 0: positions (1, 2); otherwise (0, 1)
  let gm = g(n0 - 1), g0 = g(n0), count = 0, prev = u;
  for (let n = n0; n < Nn; n++) {
    const gp = g(n + 1), un = (2 * u * (1 - 5 * c * g0) - um * (1 + c * gm)) / (1 + c * gp);
    um = u; u = un; gm = g0; g0 = gp;
    if (u * prev < 0) count++;
    if (u !== 0) prev = u;
    if (Math.abs(u) > 1e100) { u *= 1e-100; um *= 1e-100; prev *= 1e-100; }
  }
  return count;
}
/** Bound-state energies (E < 0) for angular momentum l, lowest first, found by bisection on the node count (Sturm oscillation theorem). */
export function boundStates(pot: Pot, h2m: number, l: number, maxN = 12): number[] {
  if (pot.hard && Math.abs(pot.Vmin) < 1e-300) return [];
  const Eup = -1e-9 * Math.max(1e-12, Math.abs(pot.Vmin) || h2m), total = nodesAt(pot, h2m, l, Eup), out: number[] = [];
  if (total === 0) return out;
  const Elow = pot.Vmin - 1e-9 * Math.abs(pot.Vmin) - 1e-12;
  for (let j = 0; j < Math.min(total, maxN); j++) {
    let a = Elow, b = Eup; // nodes(a) <= j, nodes(b) >= j + 1
    for (let it = 0; it < 70; it++) { const m = (a + b) / 2; if (nodesAt(pot, h2m, l, m) >= j + 1) b = m; else a = m; }
    out.push((a + b) / 2);
  }
  return out;
}
/** Levinson's theorem: the number of bound states for each l and the low-energy phase shift δ_l(0)/π taken continuously from high energy. */
export function levinson(pot: Pot, h2m: number, lmax: number, Ehi: number, Elo: number, matchR?: number): { l: number; bound: number; deltaOverPi: number }[] {
  const E: number[] = []; const n = 60; for (let i = 0; i < n; i++) E.push(Elo * Math.pow(Ehi / Elo, i / (n - 1)));
  const sc = scan(pot, h2m, E, lmax, matchR);
  return sc.delta.map((d, l) => ({ l, bound: nodesAt(pot, h2m, l, -1e-9 * Math.max(1e-12, Math.abs(pot.Vmin) || h2m)), deltaOverPi: d[0] / Math.PI }));
}

// ------------------------------------------------------------------ Born approximation
/** First Born amplitude f_B(q) = −(1/(h2m q)) ∫ r V(r) sin(qr) dr (real), with q = 2k sin(θ/2). */
export function bornAmplitude(pot: Pot, h2m: number, q: number): number {
  const R = pot.hard ? NaN : Math.max(pot.Rcut, 1e-9);
  if (!Number.isFinite(R)) return NaN;
  const lo = pot.spec.kind === 'lj' ? pot.r0 : 0, n = 6000, h = (R - lo) / n; let s = 0;
  for (let i = 0; i < n; i++) { const r = lo + (i + 0.5) * h, v = pot.V(r); s += r * v * (q === 0 ? r : Math.sin(q * r)) / (q === 0 ? 1 : 1); }
  return q === 0 ? (-1 / h2m) * s * h : (-1 / (h2m * q)) * s * h;
}
export function bornDcs(pot: Pot, h2m: number, k: number, theta: number): number { const f = bornAmplitude(pot, h2m, 2 * k * Math.sin(theta / 2)); return f * f; }
/** Born phase shift δ_l ≈ −(k/h2m) ∫ V(r) r² j_l(kr)² dr. */
export function bornDelta(pot: Pot, h2m: number, k: number, l: number): number {
  const R = Math.max(pot.Rcut, 1e-9), lo = pot.spec.kind === 'lj' ? pot.r0 : 0, n = 6000, h = (R - lo) / n; let s = 0;
  for (let i = 0; i < n; i++) { const r = lo + (i + 0.5) * h, j = sphBessel(l, k * r).j; s += pot.V(r) * r * r * j * j; }
  return (-k / h2m) * s * h;
}
export function bornSigma(pot: Pot, h2m: number, k: number, n = 400): number { let s = 0; for (let i = 0; i < n; i++) { const th = ((i + 0.5) * Math.PI) / n; s += bornDcs(pot, h2m, k, th) * Math.sin(th); } return (2 * Math.PI * s * Math.PI) / n; }

// ------------------------------------------------------------------ analytic references (for checks and for the page)
export const hardSphereTan = (l: number, ka: number) => { const b = sphBessel(l, ka); return b.j / b.n; };
/** Modified spherical Bessel i_l(x) and its derivative (series). */
function sphModified(l: number, x: number): { i: number; ip: number } {
  const f = (L: number) => { let pre = 1; for (let m = 1; m <= L; m++) pre *= x / (2 * m + 1); let sum = 1, t = 1; for (let k = 1; k < 200; k++) { t *= (x * x) / (2 * k * (2 * L + 2 * k + 1)); sum += t; if (t < 1e-17 * sum) break; } return pre * sum; };
  const il = f(l); return { i: il, ip: l === 0 ? f(1) : f(l - 1) - ((l + 1) / x) * il };
}
/** Square well/barrier of depth V0 (negative = attractive) and radius a: tan δ_l from continuity of the logarithmic derivative of u at r = a (works above and below the barrier top). */
export function squareWellTan(l: number, k: number, a: number, V0: number, h2m: number): number {
  const K2 = k * k - V0 / h2m, x = k * a;
  let L: number; // u'/u inside at r = a
  if (K2 >= 0) { const K = Math.sqrt(K2), X = K * a, b = sphBessel(l, X), d = sphBesselD(l, X); L = (K * (b.j + X * d.jp)) / (X * b.j); }
  else { const kp = Math.sqrt(-K2), X = kp * a, m = sphModified(l, X); L = (kp * (m.i + X * m.ip)) / (X * m.i); }
  const b = sphBessel(l, x), d = sphBesselD(l, x), jh = x * b.j, nh = x * b.n, jhp = b.j + x * d.jp, nhp = b.n + x * d.np; // Riccati-Bessel and derivatives in x
  return (k * jhp - L * jh) / (k * nhp - L * nh);
}
export const yukawaBorn = (q: number, V0: number, a: number, h2m: number) => (-V0 * a) / (h2m * (q * q + 1 / (a * a)));

export type Units = 'reduced' | 'atomic' | 'nuclear';
export function h2mOf(u: Units, mu: number): number { return u === 'reduced' ? 1 : u === 'atomic' ? 1 / (2 * mu) : 20.7355 / mu; }
export const UNIT_TEXT: Record<Units, { E: string; L: string; sigma: string }> = { reduced: { E: 'ħ²/(2μa²)', L: 'a', sigma: 'a²' }, atomic: { E: 'hartree', L: 'bohr', sigma: 'bohr²' }, nuclear: { E: 'MeV', L: 'fm', sigma: 'fm²' } };
