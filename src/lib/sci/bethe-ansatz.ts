// Bethe ansatz: exactly solvable 1D models. Plain TypeScript, no DOM.
//  - Lieb-Liniger Bose gas (Lieb and Liniger 1963): ground state from the Lieb equation, units hbar = 2m = 1, H = -sum d^2 + 2c sum delta.
//  - Yang-Gaudin spin-1/2 fermions (Yang 1967, Gaudin 1967), balanced ground state, repulsive and attractive, same units.
//  - XXZ chain on a ring, H = J sum [SxSx + SySy + Delta (SzSz - 1/4)]: M magnons by the Bethe equations (real rapidities), exact diagonalisation to compare.
import { symEig } from './spin-chains.ts';

// ---------------------------------------------------------------- numerics
const cache = new Map<number, { x: Float64Array; w: Float64Array }>();
/** Gauss-Legendre nodes and weights on [-1, 1]. */
export function gaussLegendre(n: number) {
  const hit = cache.get(n); if (hit) return hit;
  const x = new Float64Array(n), w = new Float64Array(n);
  for (let i = 0; i < Math.ceil(n / 2); i++) {
    let z = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5)), pp = 1;
    for (let it = 0; it < 100; it++) {
      let p1 = 1, p2 = 0; for (let j = 1; j <= n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; }
      pp = (n * (z * p1 - p2)) / (z * z - 1); const dz = p1 / pp; z -= dz; if (Math.abs(dz) < 1e-15) break;
    }
    x[i] = -z; x[n - 1 - i] = z; w[i] = w[n - 1 - i] = 2 / ((1 - z * z) * pp * pp);
  }
  const r = { x, w }; cache.set(n, r); return r;
}
/** Solve A x = b (dense, partial pivoting). A is n x n row-major and is overwritten. */
export function solveLinear(A: Float64Array, b: Float64Array, n: number): Float64Array {
  for (let c = 0; c < n; c++) {
    let p = c, m = Math.abs(A[c * n + c]); for (let r = c + 1; r < n; r++) if (Math.abs(A[r * n + c]) > m) { m = Math.abs(A[r * n + c]); p = r; }
    if (m < 1e-300) throw new Error('singular matrix');
    if (p !== c) { for (let k = 0; k < n; k++) { const t = A[c * n + k]; A[c * n + k] = A[p * n + k]; A[p * n + k] = t; } const t = b[c]; b[c] = b[p]; b[p] = t; }
    for (let r = c + 1; r < n; r++) { const f = A[r * n + c] / A[c * n + c]; if (f === 0) continue; for (let k = c; k < n; k++) A[r * n + k] -= f * A[c * n + k]; b[r] -= f * b[c]; }
  }
  const x = new Float64Array(n);
  for (let r = n - 1; r >= 0; r--) { let s = b[r]; for (let k = r + 1; k < n; k++) s -= A[r * n + k] * x[k]; x[r] = s / A[r * n + r]; }
  return x;
}
/** Solve rho(x) = s0 + sign * int_{-a}^{a} K(x - y) rho(y) dy on Gauss-Legendre nodes (Nystrom). Returns nodes, weights and rho. */
function nystrom(a: number, m: number, K: (d: number) => number, s0: number, sign: number) {
  const { x: u, w: wu } = gaussLegendre(m), x = Float64Array.from(u, (v) => v * a), w = Float64Array.from(wu, (v) => v * a);
  const A = new Float64Array(m * m), b = new Float64Array(m).fill(s0);
  for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) A[i * m + j] = (i === j ? 1 : 0) - sign * K(x[i] - x[j]) * w[j];
  return { x, w, rho: solveLinear(A, b, m) };
}
/** rho at any point from the Nystrom solution. */
export function interp(x: Float64Array, w: Float64Array, rho: Float64Array, K: (d: number) => number, s0: number, sign: number, at: number) {
  let s = s0; for (let j = 0; j < x.length; j++) s += sign * K(at - x[j]) * w[j] * rho[j]; return s;
}

// ---------------------------------------------------------------- Lieb-Liniger
export type LL = { gamma: number; lambda: number; e: number; x: Float64Array; w: Float64Array; g: Float64Array; q0: number };
const nodesFor = (lam: number) => (lam < 0.05 ? 220 : lam < 0.15 ? 150 : lam < 0.5 ? 100 : 64);
/** Lieb's equation at lambda = c / q0:  g(x) - (lambda/pi) int_{-1}^{1} g(y) / (lambda^2 + (x - y)^2) dy = 1 / (2 pi). */
export function liebLambda(lambda: number, m = nodesFor(lambda)): LL {
  const K = (d: number) => lambda / Math.PI / (lambda * lambda + d * d);
  const { x, w, rho: g } = nystrom(1, m, K, 1 / (2 * Math.PI), 1);
  let I0 = 0, I2 = 0; for (let j = 0; j < m; j++) { I0 += w[j] * g[j]; I2 += w[j] * g[j] * x[j] * x[j]; }
  const gamma = lambda / I0;
  return { gamma, lambda, e: (gamma / lambda) ** 3 * I2, x, w, g, q0: 1 };
}
/** Ground state at coupling gamma = c / n (bisection on log lambda). */
export function liebLiniger(gamma: number, m?: number): LL {
  if (!(gamma > 0) || !Number.isFinite(gamma)) throw new Error('gamma must be a positive number');
  let lo = Math.log(1e-4), hi = Math.log(1e5);
  for (let it = 0; it < 70; it++) { const mid = (lo + hi) / 2, g = liebLambda(Math.exp(mid), m).gamma; if (g < gamma) lo = mid; else hi = mid; if (Math.abs(hi - lo) < 1e-12) break; }
  return liebLambda(Math.exp((lo + hi) / 2), m);
}
/** e(gamma) = E / (N n^2) in units hbar^2/2m, the Tonks limit pi^2/3 and the Bogoliubov series. */
export const tonksE = (gamma: number) => (Math.PI ** 2 / 3) * (gamma / (gamma + 2)) ** 2;
export const bogoliubovE = (g: number) => g - (4 / (3 * Math.PI)) * g ** 1.5 + (1 / 6 - 1 / Math.PI ** 2) * g * g;
/** Physical quantities at density n and interaction c (hbar = 2m = 1): energy density, chemical potential, sound velocity, from e(gamma). */
export function llPhysical(n: number, c: number) {
  const f = (nn: number) => nn ** 3 * liebLiniger(c / nn).e, h = n * 1e-3;
  const E = f(n), mu = (f(n + h) - f(n - h)) / (2 * h), mu2 = (f(n + h) - 2 * f(n) + f(n - h)) / (h * h);
  return { energyPerLength: E, energyPerParticle: E / n, mu, soundVelocity: Math.sqrt(Math.max(0, 2 * n * mu2)) };
}
/** rho(k) of the ground state on a grid of k/q0 in [-1, 1] (in units of 1/q0 per length), plus the density n = int rho dk. */
export function llDistribution(s: LL, points = 121) {
  const K = (d: number) => s.lambda / Math.PI / (s.lambda * s.lambda + d * d), k: number[] = [], r: number[] = [];
  for (let i = 0; i < points; i++) { const x = -1 + (2 * i) / (points - 1); k.push(x); r.push(interp(s.x, s.w, s.g, K, 1 / (2 * Math.PI), 1, x)); }
  return { x: k, g: r };
}

// ---------------------------------------------------------------- Yang-Gaudin
function psi(re: number, im: number): [number, number] { // complex digamma
  let sr = 0, si = 0;
  while (re < 12) { const d = re * re + im * im; sr -= re / d; si += im / d; re += 1; }
  const d = re * re + im * im, lr = 0.5 * Math.log(d), li = Math.atan2(im, re), ir = re / d, ii = -im / d; // 1/z
  let r = lr - 0.5 * ir, i = li - 0.5 * ii;
  const B = [1 / 6, -1 / 30, 1 / 42, -1 / 30, 5 / 66, -691 / 2730]; let pr = 1, pi = 0; const z2r = ir * ir - ii * ii, z2i = 2 * ir * ii;
  for (let k = 0; k < B.length; k++) { const t = pr * z2r - pi * z2i; pi = pr * z2i + pi * z2r; pr = t; r -= (B[k] / (2 * (k + 1))) * pr; i -= (B[k] / (2 * (k + 1))) * pi; }
  return [r + sr, i + si];
}
/** Repulsive Yang-Gaudin kernel for c = 1: K(x) = (1/pi) int_0^inf cos(w x) / (1 + e^w) dw = (1/2pi) Re[psi(1 + i x/2) - psi((1 + i x)/2)]. */
export function ygKernel(x: number) { const a = psi(1, x / 2), b = psi(0.5, x / 2); return (a[0] - b[0]) / (2 * Math.PI); }
export type YG = { gamma: number; n: number; e: number; eNoBinding: number; Q: number; x: Float64Array; w: Float64Array; f: Float64Array; kind: 'repulsive' | 'attractive' };
export function ygAt(Q: number, kind: 'repulsive' | 'attractive'): YG {
  const m = Math.min(260, Math.max(48, Math.round(30 + 7 * Q)));
  if (kind === 'repulsive') {
    const { x, w, rho } = nystrom(Q, m, ygKernel, 1 / (2 * Math.PI), 1);
    let n = 0, E = 0; for (let j = 0; j < m; j++) { n += w[j] * rho[j]; E += w[j] * rho[j] * x[j] * x[j]; }
    return { gamma: 1 / n, n, e: E / n ** 3, eNoBinding: E / n ** 3, Q, x, w, f: rho, kind };
  }
  const K = (d: number) => 1 / Math.PI / (1 + d * d);
  const { x, w, rho } = nystrom(Q, m, K, 1 / Math.PI, -1);
  let np = 0, E = 0; for (let j = 0; j < m; j++) { np += w[j] * rho[j]; E += w[j] * rho[j] * 2 * x[j] * x[j]; }
  const n = 2 * np, Et = E - n / 4; // c = 1: pair binding -c^2/2 per pair, n/2 pairs
  return { gamma: 1 / n, n, e: Et / n ** 3, eNoBinding: E / n ** 3, Q, x, w, f: rho, kind };
}
/** Balanced ground state at gamma = |c| / n (bisection on the Fermi point Q, c = 1). */
export function yangGaudin(gamma: number, kind: 'repulsive' | 'attractive'): YG {
  if (!(gamma > 0) || !Number.isFinite(gamma)) throw new Error('gamma must be a positive number');
  let lo = Math.log(1e-4), hi = Math.log(60);
  if (ygAt(Math.exp(lo), kind).gamma < gamma) throw new Error('gamma too large for this solver');
  if (ygAt(Math.exp(hi), kind).gamma > gamma) throw new Error('gamma too small (below about 0.04) for this solver');
  for (let it = 0; it < 60; it++) { const mid = (lo + hi) / 2; if (ygAt(Math.exp(mid), kind).gamma > gamma) lo = mid; else hi = mid; if (hi - lo < 1e-11) break; }
  return ygAt(Math.exp((lo + hi) / 2), kind);
}

// ---------------------------------------------------------------- XXZ chain
// H = J sum_i [SxSx + SySy + Delta (SzSz - 1/4)] on a ring of N sites, M down spins (magnons) on the ferromagnetic state (E = 0).
// A magnon has e^{ik} = sinh(l + i g/2) / sinh(l - i g/2) with Delta = cos g (|Delta| < 1), sin and Delta = cosh g (Delta > 1), or
// (l + i/2)/(l - i/2) (Delta = 1). In every case k = pi - theta_1(l) and the Bethe equations read
//   N theta_1(l_j) = 2 pi I_j + sum_{m != j} theta_2(l_j - l_m),   E = J sum_j (cos k_j - Delta),
// with theta_n(l) = 2 atan(cot(n g / 2) tanh l), 2 atan(coth(n g / 2) tan l) or 2 atan(2 l / n) (Takahashi 1999).
type Reg = 'xxz' | 'ising' | 'iso';
const th = (n: number, g: number, l: number, reg: Reg) => (reg === 'iso' ? 2 * Math.atan((2 * l) / n) : reg === 'xxz' ? 2 * Math.atan(Math.tanh(l) / Math.tan((n * g) / 2)) : 2 * Math.atan(Math.tan(l - Math.PI * Math.round(l / Math.PI)) / Math.tanh((n * g) / 2)) + 2 * Math.PI * Math.round(l / Math.PI));
const dth = (n: number, g: number, l: number, reg: Reg) => {
  if (reg === 'iso') { const a = n / 2; return (2 * a) / (a * a + l * l); }
  if (reg === 'xxz') { const c = 1 / Math.tan((n * g) / 2), t = Math.tanh(l); return (2 * c * (1 - t * t)) / (1 + c * c * t * t); }
  const c = 1 / Math.tanh((n * g) / 2), t = Math.tan(l); return (2 * c * (1 + t * t)) / (1 + c * c * t * t);
};
export function regime(delta: number): { reg: Reg; g: number } {
  if (Math.abs(delta - 1) < 1e-12) return { reg: 'iso', g: 0 };
  if (delta > 1) return { reg: 'ising', g: Math.acosh(delta) };
  if (delta > -1) return { reg: 'xxz', g: Math.acos(delta) };
  throw new Error('Delta must be greater than -1. Below -1 is the ferromagnetic side: flip the signs of J and Delta.');
}
export type BetheState = { I: number[]; lambda: number[]; k: number[]; E: number; K: number; residual: number };
/** One Bethe state with the quantum numbers I (integers when N - M is odd, half-odd when it is even) and real rapidities; null if Newton does not converge. */
export function betheState(N: number, delta: number, I: number[], J = 1, guess?: number[]): BetheState | null {
  for (const mode of guess ? [3] : [0, 1, 2]) { const r = betheSolve(N, delta, I, J, mode, guess); if (r) return r; }
  return null;
}
function betheSolve(N: number, delta: number, I: number[], J: number, mode: number, guess?: number[]): BetheState | null {
  const { reg, g } = regime(delta), M = I.length;
  const Imax = Math.max(...I.map(Math.abs), 1e-9), cap = reg === 'xxz' ? 0.97 * (Math.PI - g) : Math.PI * 0.97;
  const squeeze = (2 * Math.PI * Imax) / N > cap ? cap / ((2 * Math.PI * Imax) / N) : 1; // the free equation has no solution: spread the guesses over the allowed range
  let l = I.map((i, jj) => {
    if (mode === 3) return guess![jj];
    if (mode === 1 && reg !== 'ising') { // thermodynamic density 1 / (2 g cosh(pi l / g)) of the ground state, filled from the middle
      const order = [...I].sort((a, b) => a - b).indexOf(i), f = (Math.PI * (order + 0.5)) / N; return ((reg === 'iso' ? 1 : g) / Math.PI) * Math.log(Math.tan(Math.min(Math.max(f, 1e-9), Math.PI / 2 - 1e-9)));
    }
    if (mode === 2 && reg === 'ising') return (Math.PI * i) / (M + 1);
    const t = (Math.PI * i * squeeze) / N;
    if (reg === 'iso') return Math.tan(Math.min(Math.max(t, -1.5), 1.5)) / 2;
    if (reg === 'xxz') return Math.atanh(Math.max(-0.999, Math.min(0.999, Math.tan(t) * Math.tan(g / 2))));
    return Math.atan(Math.tan(t) * Math.tanh(g / 2));
  });
  if (l.some((v) => !Number.isFinite(v))) return null;
  const F = (v: number[]) => v.map((x, j) => { let s = N * th(1, g, x, reg) - 2 * Math.PI * I[j]; for (let q = 0; q < M; q++) if (q !== j) s -= th(2, g, x - v[q], reg); return s; });
  let res = Infinity;
  for (let it = 0; it < 100; it++) {
    const f = F(l); res = Math.max(...f.map(Math.abs)); if (res < 1e-10) break;
    const Jm = new Float64Array(M * M);
    for (let j = 0; j < M; j++) { Jm[j * M + j] = N * dth(1, g, l[j], reg); for (let q = 0; q < M; q++) if (q !== j) { const d = dth(2, g, l[j] - l[q], reg); Jm[j * M + j] -= d; Jm[j * M + q] += d; } }
    let dx: Float64Array; try { dx = solveLinear(Jm, Float64Array.from(f), M); } catch { return null; }
    let step = 1, ok = false; for (let tries = 0; tries < 30; tries++) { const nl = l.map((v, j) => v - step * dx[j]); if (nl.every(Number.isFinite) && Math.max(...F(nl).map(Math.abs)) < res) { l = nl; ok = true; break; } step /= 2; }
    if (!ok) { if (res < 1e-8) break; return null; }
  }
  if (res > 1e-8) return null;
  if (M > 1) { const s = [...l].sort((a, b) => a - b); for (let j = 1; j < M; j++) if (s[j] - s[j - 1] < 1e-9) return null; }
  const k = l.map((x) => Math.PI - th(1, g, x, reg));
  const E = J * k.reduce((s, q) => s + Math.cos(q) - delta, 0), Kt = k.reduce((s, q) => s + q, 0);
  return { I: I.slice(), lambda: l, k, E, K: (((Kt % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)), residual: res };
}
/** Quantum numbers of the lowest state of M magnons: -(M-1)/2 ... (M-1)/2 (shifted by 1/2 on an odd ring, where the lowest state carries momentum). */
export const groundI = (M: number, N = 0) => Array.from({ length: M }, (_, j) => j - (M - 1) / 2 + (N % 2 === 1 ? 0.5 : 0));
/** E0 / (J N) of the M = N/2 ground state (N even), plus the thermodynamic limit estimated from N and 2N. */
export function xxzGround(N: number, delta: number) {
  let s = betheState(N, delta, groundI(N / 2));
  if (!s && delta > 1) { // gapped side: walk up from the isotropic point, each step starting from the last solution
    const I = groundI(N / 2), eta = Math.acosh(delta); let cur = betheState(N, 1, I), prev = 0.0;
    if (cur) { let g = cur.lambda.map((x) => x * 0.05); for (let k = 1; k <= 40 && cur; k++) { const e = 0.05 + ((eta - 0.05) * k) / 40, d = Math.cosh(e); cur = betheState(N, d, I, 1, g); if (cur) g = cur.lambda; prev = e; } s = cur; }
    void prev;
  }
  if (!s) throw new Error('The Bethe equations did not converge for these numbers.');
  return { state: s, perSite: s.E / N, perSiteSS: s.E / N + delta / 4 };
}
export function xxzLimit(N: number, delta: number) {
  const a = xxzGround(N, delta).perSite, b = xxzGround(2 * N, delta).perSite;
  return (4 * b - a) / 3; // finite-size error ~ 1/N^2 for a critical chain
}
/** Yang and Yang (1966) / Takahashi: e = E0 / (J N) + ... for Delta = cos g in [-1, 1): the S.S convention value Delta/4 - (sin g / 2) int sinh((pi - g) x) / (sinh(pi x) cosh(g x)) dx. */
export function yangYangSS(delta: number): number {
  if (delta >= 1) return 0.25 - Math.LN2; const g = Math.acos(Math.max(-1, delta));
  const f = (x: number) => (x < 1e-9 ? (Math.PI - g) / (Math.PI) : Math.sinh((Math.PI - g) * x) / (Math.sinh(Math.PI * x) * Math.cosh(g * x)));
  const X = Math.min(80, 25 / Math.max(g, 0.05)), P = 8, { x, w } = gaussLegendre(60); let s = 0;
  for (let p = 0; p < P; p++) { const a = (X * p) / P, h = X / P; for (let i = 0; i < 60; i++) s += w[i] * (h / 2) * f(a + (x[i] + 1) * (h / 2)); }
  return delta / 4 - (Math.sin(g) / 2) * 2 * s;
}

/** Every real-rapidity Bethe state with M <= 3 magnons: all sets of distinct I in the allowed window. */
export function enumerateStates(N: number, M: number, delta: number, J = 1): BetheState[] {
  const half = (N - M) % 2 === 0, lim = Math.floor(N / 2), vals: number[] = [];
  for (let i = -lim - 1; i <= lim + 1; i++) { const v = half ? i + 0.5 : i; if (Math.abs(v) < N / 2) vals.push(v); }
  const out: BetheState[] = [], pick: number[] = [];
  const rec = (start: number) => { if (pick.length === M) { const s = betheState(N, delta, pick, J); if (s) out.push(s); return; } for (let i = start; i < vals.length; i++) { pick.push(vals[i]); rec(i + 1); pick.pop(); } };
  rec(0); return out.sort((a, b) => a.E - b.E);
}
/** All energies of H in the sector with M down spins, by dense exact diagonalisation (the sector must have at most maxDim states). */
export function xxzED(N: number, M: number, delta: number, J = 1, maxDim = 700): number[] {
  const states: number[] = []; for (let s = 0; s < 1 << N; s++) { let c = 0, t = s; while (t) { c += t & 1; t >>= 1; } if (c === M) states.push(s); }
  const d = states.length; if (d > maxDim) throw new Error(`The sector has ${d} states, more than the ${maxDim} this page diagonalises.`);
  const idx = new Map<number, number>(); states.forEach((s, i) => idx.set(s, i));
  const H = new Float64Array(d * d);
  states.forEach((s, a) => {
    for (let i = 0; i < N; i++) { const j = (i + 1) % N, bi = (s >> i) & 1, bj = (s >> j) & 1;
      if (bi === bj) H[a * d + a] += J * delta * (0.25 - 0.25); else { H[a * d + a] += J * delta * (-0.25 - 0.25); const t = s ^ (1 << i) ^ (1 << j); H[a * d + idx.get(t)!] += J / 2; } }
  });
  return Array.from(symEig(H, d, false).values).sort((x, y) => x - y);
}
