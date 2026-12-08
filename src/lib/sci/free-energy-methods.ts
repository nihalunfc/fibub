// Free energy methods on model potentials with Langevin dynamics (reduced units, mass 1, k_B = 1 unless kT is changed).
// Pure TypeScript, no DOM. Umbrella sampling + WHAM, thermodynamic integration, FEP, BAR, Jarzynski/Crooks, well-tempered metadynamics.
import { parse, compile } from './expr.ts';

export function rng(seed: number) {
  let a = (seed >>> 0) || 1;
  const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let spare: number | null = null;
  const g = () => { if (spare !== null) { const s = spare; spare = null; return s; } let x = 0, y = 0, r = 0; do { x = 2 * u() - 1; y = 2 * u() - 1; r = x * x + y * y; } while (r >= 1 || r === 0); const f = Math.sqrt(-2 * Math.log(r) / r); spare = y * f; return x * f; };
  return { u, g };
}
export type Rng = ReturnType<typeof rng>;

/** A potential of the sampled coordinate(s). `dim` 2 has a hidden second coordinate y; the collective variable is always x. */
export type Potential = { id: string; name: string; dim: 1 | 2; U: (x: number, y?: number) => number; grad: (x: number, y?: number) => [number, number]; pmf: (x: number) => number; xmin: number; xmax: number };

export function doubleWell(h: number, tilt = 0): Potential {
  const U1 = (x: number) => h * (x * x - 1) ** 2 + tilt * x;
  return { id: 'dw', name: 'double well', dim: 1, U: (x) => U1(x), grad: (x) => [4 * h * x * (x * x - 1) + tilt, 0], pmf: U1, xmin: -2, xmax: 2 };
}
/** 2D: double well in x plus a hidden coordinate y that is pulled along with x (stiff spring y = a x). The exact PMF along x is the 1D double well. */
export function doubleWell2D(h: number, ky: number, a: number): Potential {
  const U1 = (x: number) => h * (x * x - 1) ** 2;
  return { id: 'dw2', name: 'double well with a hidden coordinate', dim: 2, U: (x, y = 0) => U1(x) + 0.5 * ky * (y - a * x) ** 2, grad: (x, y = 0) => [4 * h * x * (x * x - 1) - ky * a * (y - a * x), ky * (y - a * x)], pmf: U1, xmin: -2, xmax: 2 };
}
export function harmonic(k: number, x0 = 0, off = 0): Potential {
  const U1 = (x: number) => 0.5 * k * (x - x0) ** 2 + off;
  return { id: 'harm', name: 'harmonic well', dim: 1, U: U1, grad: (x) => [k * (x - x0), 0], pmf: U1, xmin: x0 - 4 / Math.sqrt(k), xmax: x0 + 4 / Math.sqrt(k) };
}
/** U(x) from a typed formula; the force is a central difference. */
export function typedPotential(src: string, xmin: number, xmax: number): Potential {
  const f = compile(parse(src), ['x']);
  const U1 = (x: number) => f([x]);
  const t = U1(0.1234); if (!Number.isFinite(t)) throw new Error('The formula gives no number at x = 0.1234. Use x as the variable.');
  const e = 1e-5;
  return { id: 'typed', name: 'typed U(x)', dim: 1, U: U1, grad: (x) => [(U1(x + e) - U1(x - e)) / (2 * e), 0], pmf: U1, xmin, xmax };
}

/** Boltzmann-weighted grid in x: exact PMF F(x) = U(x) up to a constant for these potentials, and Z. */
export function gridZ(f: (x: number) => number, xmin: number, xmax: number, kT: number, n = 20001) {
  const h = (xmax - xmin) / (n - 1); let s = 0; const vals = new Float64Array(n);
  let m = Infinity; for (let i = 0; i < n; i++) { vals[i] = f(xmin + i * h); if (vals[i] < m) m = vals[i]; }
  for (let i = 0; i < n; i++) { const w = Math.exp(-(vals[i] - m) / kT); s += (i === 0 || i === n - 1 ? 0.5 : 1) * w; }
  return { logZ: Math.log(s * h) - m / kT, min: m };
}
/** Exact free energy difference F_B - F_A between two 1D potentials. */
export function exactDeltaF(UA: (x: number) => number, UB: (x: number) => number, xmin: number, xmax: number, kT: number) {
  return -kT * (gridZ(UB, xmin, xmax, kT).logZ - gridZ(UA, xmin, xmax, kT).logZ);
}

export type Langevin = { kT: number; gamma: number; dt: number };
/** BAOAB Langevin step (Leimkuhler and Matthews 2013) with an extra force on x. Returns nothing: state in s = [x, y, vx, vy]. */
export function makeStepper(P: Potential, L: Langevin, R: Rng, extra?: (x: number) => number) {
  const c1 = Math.exp(-L.gamma * L.dt), c2 = Math.sqrt((1 - c1 * c1) * L.kT), h = L.dt / 2, d = P.dim;
  const force = (s: number[]) => { const g = P.grad(s[0], s[1]); return [-g[0] + (extra ? extra(s[0]) : 0), -g[1]]; };
  return (s: number[], nsteps: number) => {
    let f = force(s);
    for (let i = 0; i < nsteps; i++) {
      s[2] += h * f[0]; if (d === 2) s[3] += h * f[1];
      s[0] += h * s[2]; if (d === 2) s[1] += h * s[3];
      s[2] = c1 * s[2] + c2 * R.g(); if (d === 2) s[3] = c1 * s[3] + c2 * R.g();
      s[0] += h * s[2]; if (d === 2) s[1] += h * s[3];
      f = force(s);
      s[2] += h * f[0]; if (d === 2) s[3] += h * f[1];
    }
  };
}

/** Draw x from exp(-f(x)/kT) on [xmin, xmax] by inverting the tabulated cumulative distribution. */
export function equilibriumSampler(f: (x: number) => number, xmin: number, xmax: number, kT: number, n = 4001) {
  const h = (xmax - xmin) / (n - 1), cdf = new Float64Array(n); let m = Infinity;
  for (let i = 0; i < n; i++) m = Math.min(m, f(xmin + i * h));
  let s = 0; for (let i = 0; i < n; i++) { s += Math.exp(-(f(xmin + i * h) - m) / kT); cdf[i] = s; }
  for (let i = 0; i < n; i++) cdf[i] /= s;
  return (u: number) => { let lo = 0, hi = n - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cdf[mid] < u) lo = mid; else hi = mid; } return xmin + (lo + (u - cdf[lo]) / Math.max(1e-300, cdf[hi] - cdf[lo])) * h; };
}

function startState(P: Potential, kT: number, R: Rng, f?: (x: number) => number): number[] {
  const g = f ?? ((x: number) => P.pmf(x));
  const x = equilibriumSampler(g, P.xmin, P.xmax, kT)(R.u());
  return [x, P.dim === 2 ? 0 : 0, Math.sqrt(kT) * R.g(), P.dim === 2 ? Math.sqrt(kT) * R.g() : 0];
}

// ---------------------------------------------------------------- umbrella sampling and WHAM
export type Window = { center: number; k: number; samples: number[] };
export function umbrellaWindow(P: Potential, L: Langevin, center: number, k: number, steps: number, every: number, seed: number, equil = 0.2): Window {
  const R = rng(seed), bias = (x: number) => -k * (x - center);
  const st = makeStepper(P, L, R, bias);
  const s = startState(P, L.kT, R, (x) => P.pmf(x) + 0.5 * k * (x - center) ** 2);
  if (P.dim === 2) s[1] = 0;
  const eq = Math.round(steps * equil); st(s, eq);
  const n = Math.floor((steps - eq) / every), samples: number[] = [];
  for (let i = 0; i < n; i++) { st(s, every); samples.push(s[0]); }
  return { center, k, samples };
}

/** Weighted histogram analysis (Kumar et al. 1992). Returns the PMF on bin centres (minimum 0) and the window free energies. */
export function wham(wins: Window[], kT: number, xmin: number, xmax: number, nbins = 100, tol = 1e-9, maxIter = 100000) {
  const h = (xmax - xmin) / nbins, xc = Array.from({ length: nbins }, (_, b) => xmin + (b + 0.5) * h), M = wins.length;
  const counts = wins.map((w) => { const c = new Float64Array(nbins); for (const x of w.samples) { const b = Math.floor((x - xmin) / h); if (b >= 0 && b < nbins) c[b]++; } return c; });
  const N = counts.map((c) => c.reduce((a, b) => a + b, 0));
  const tot = new Float64Array(nbins); counts.forEach((c) => c.forEach((v, b) => { tot[b] += v; }));
  const wb = wins.map((w) => xc.map((x) => 0.5 * w.k * (x - w.center) ** 2 / kT)); // bias in kT
  const f = new Float64Array(M); let iter = 0, P = new Float64Array(nbins), converged = false;
  for (; iter < maxIter; iter++) {
    for (let b = 0; b < nbins; b++) { let d = 0; for (let j = 0; j < M; j++) d += N[j] * Math.exp(f[j] - wb[j][b]); P[b] = d > 0 ? tot[b] / d : 0; }
    let md = 0; const nf = new Float64Array(M);
    for (let i = 0; i < M; i++) { let s = 0; for (let b = 0; b < nbins; b++) s += P[b] * Math.exp(-wb[i][b]); nf[i] = -Math.log(s); }
    const shift = nf[0]; for (let i = 0; i < M; i++) { nf[i] -= shift; md = Math.max(md, Math.abs(nf[i] - f[i])); }
    f.set(nf); if (md < tol) { converged = true; iter++; break; }
  }
  for (let b = 0; b < nbins; b++) { let d = 0; for (let j = 0; j < M; j++) d += N[j] * Math.exp(f[j] - wb[j][b]); P[b] = d > 0 ? tot[b] / d : 0; }
  let mn = Infinity; const F = xc.map((_, b) => (P[b] > 0 ? -kT * Math.log(P[b]) : NaN)); F.forEach((v) => { if (Number.isFinite(v) && v < mn) mn = v; });
  return { x: xc, F: F.map((v) => v - mn), f: Array.from(f).map((v) => v * kT), iterations: iter, converged, counts: tot };
}

/** Shift an estimate so it matches the exact curve on average over the region where the exact curve is below `cutoff` (kT). */
export function compareToExact(x: number[], F: number[], exact: (x: number) => number, kT: number, cutoff = 8) {
  const ex = x.map(exact); const m = Math.min(...ex.filter(Number.isFinite)); let n = 0, s = 0;
  const ok = x.map((_, i) => Number.isFinite(F[i]) && Number.isFinite(ex[i]) && ex[i] - m < cutoff * kT);
  ok.forEach((o, i) => { if (o) { s += ex[i] - F[i]; n++; } });
  const shift = n ? s / n : 0; let se = 0; ok.forEach((o, i) => { if (o) se += (F[i] + shift - ex[i]) ** 2; });
  return { shift, rms: n ? Math.sqrt(se / n) : NaN, n, exactShifted: ex.map((v) => v - m) };
}

/** Free energy difference between two basins from a PMF: F(B) - F(A) with Boltzmann integrals over x < split (A) and x >= split (B). */
export function basinDifference(x: number[], F: number[], kT: number, split: number) {
  let zA = 0, zB = 0; x.forEach((xi, i) => { if (!Number.isFinite(F[i])) return; const w = Math.exp(-F[i] / kT); if (xi < split) zA += w; else zB += w; });
  return -kT * Math.log(zB / zA);
}
export function barrierHeight(x: number[], F: number[], from: number, to: number) {
  let lo = Infinity, hi = -Infinity; x.forEach((xi, i) => { if (!Number.isFinite(F[i])) return; if (xi >= from && xi <= to) hi = Math.max(hi, F[i]); });
  x.forEach((xi, i) => { if (Number.isFinite(F[i]) && xi < from) lo = Math.min(lo, F[i]); });
  return hi - lo;
}

// ---------------------------------------------------------------- alchemical: TI, FEP, BAR
export type AlchemicalPair = { UA: (x: number) => number; UB: (x: number) => number; xmin: number; xmax: number; name: string };
export function alchemicalPair(kind: 'harmonic' | 'shift' | 'tilt' | 'typed', o: { kA?: number; kB?: number; shift?: number; offset?: number; h?: number; tilt?: number; srcA?: string; srcB?: string }): AlchemicalPair {
  if (kind === 'harmonic') { const a = o.kA ?? 1, b = o.kB ?? 2, w = 5 / Math.sqrt(Math.min(a, b)); return { UA: (x) => 0.5 * a * x * x, UB: (x) => 0.5 * b * x * x, xmin: -w, xmax: w, name: `harmonic well, k ${a} to ${b}` }; }
  if (kind === 'shift') { const d = o.shift ?? 1, off = o.offset ?? 0; return { UA: (x) => 0.5 * x * x, UB: (x) => 0.5 * (x - d) ** 2 + off, xmin: Math.min(0, d) - 6, xmax: Math.max(0, d) + 6, name: `harmonic well moved by ${d}` }; }
  if (kind === 'tilt') { const h = o.h ?? 4, t = o.tilt ?? 1; return { UA: (x) => h * (x * x - 1) ** 2, UB: (x) => h * (x * x - 1) ** 2 + t * x, xmin: -2.5, xmax: 2.5, name: `double well tilted by ${t} x` }; }
  const fa = compile(parse(o.srcA ?? '0.5*x^2'), ['x']), fb = compile(parse(o.srcB ?? '0.5*x^2 + 1'), ['x']);
  if (!Number.isFinite(fa([0.37])) || !Number.isFinite(fb([0.37]))) throw new Error('A formula gives no number at x = 0.37. Use x as the variable.');
  return { UA: (x) => fa([x]), UB: (x) => fb([x]), xmin: -5, xmax: 5, name: 'typed potentials' };
}

export type LambdaRun = { lambda: number; dUdl: number[]; fwd: number[]; bwd: number[] };
export function lambdaWindow(pair: AlchemicalPair, lambdas: number[], i: number, L: Langevin, steps: number, every: number, seed: number): LambdaRun {
  const lam = lambdas[i], U = (x: number, l: number) => (1 - l) * pair.UA(x) + l * pair.UB(x);
  const P: Potential = { id: 'alch', name: pair.name, dim: 1, U: (x) => U(x, lam), grad: (x) => { const e = 1e-5; return [(U(x + e, lam) - U(x - e, lam)) / (2 * e), 0]; }, pmf: (x) => U(x, lam), xmin: pair.xmin, xmax: pair.xmax };
  const R = rng(seed), st = makeStepper(P, L, R), s = startState(P, L.kT, R);
  st(s, Math.round(steps * 0.2));
  const n = Math.floor(steps * 0.8 / every), dUdl: number[] = [], fwd: number[] = [], bwd: number[] = [];
  const up = i < lambdas.length - 1 ? lambdas[i + 1] : NaN, dn = i > 0 ? lambdas[i - 1] : NaN;
  for (let j = 0; j < n; j++) {
    st(s, every); const x = s[0], u0 = U(x, lam);
    dUdl.push(pair.UB(x) - pair.UA(x)); fwd.push(Number.isNaN(up) ? NaN : U(x, up) - u0); bwd.push(Number.isNaN(dn) ? NaN : U(x, dn) - u0);
  }
  return { lambda: lam, dUdl, fwd, bwd };
}

const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
/** Standard error of a mean of correlated samples by block averaging (about 10 blocks). */
export function blockSE(a: number[], nb = 10) { const m = Math.floor(a.length / nb); if (m < 2) return NaN; const b = Array.from({ length: nb }, (_, i) => mean(a.slice(i * m, (i + 1) * m))), mb = mean(b); return Math.sqrt(b.reduce((s, v) => s + (v - mb) ** 2, 0) / (nb - 1) / nb); }
const lse = (a: number[]) => { const m = Math.max(...a); return m + Math.log(a.reduce((s, v) => s + Math.exp(v - m), 0)); };

/** Solve Bennett's equation for DeltaF from forward values wF (work or U_B - U_A in A) and reverse values wR (work or U_A - U_B in B). */
export function bar(wF: number[], wR: number[], kT: number) {
  const nF = wF.length, nR = wR.length; if (!nF || !nR) return NaN;
  const lr = Math.log(nF / nR);
  const g = (df: number) => { let a = 0, b = 0; for (const w of wF) a += 1 / (1 + Math.exp(Math.min(700, lr + (w - df) / kT))); for (const w of wR) b += 1 / (1 + Math.exp(Math.min(700, -lr + (w + df) / kT))); return a - b; };
  let lo = -1e3, hi = 1e3; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (g(m) > 0) hi = m; else lo = m; }
  return (lo + hi) / 2;
}
export function zwanzig(dU: number[], kT: number) { return -kT * (lse(dU.map((v) => -v / kT)) - Math.log(dU.length)); }

export function alchemicalAnalysis(runs: LambdaRun[], kT: number) {
  const l = runs.map((r) => r.lambda), g = runs.map((r) => mean(r.dUdl)), ge = runs.map((r) => blockSE(r.dUdl));
  let ti = 0, tiErr2 = 0; for (let i = 0; i < l.length - 1; i++) { const w = l[i + 1] - l[i]; ti += 0.5 * w * (g[i] + g[i + 1]); tiErr2 += (0.5 * w) ** 2 * ((ge[i] || 0) ** 2 + (ge[i + 1] || 0) ** 2); }
  let simpson = NaN; if (l.length % 2 === 1 && l.length >= 3) { simpson = 0; for (let i = 0; i < l.length - 2; i += 2) simpson += ((l[i + 2] - l[i]) / 6) * (g[i] + 4 * g[i + 1] + g[i + 2]); }
  let fep = 0, fepR = 0, barSum = 0; const barSteps: number[] = [];
  for (let i = 0; i < runs.length - 1; i++) {
    fep += zwanzig(runs[i].fwd, kT); fepR -= zwanzig(runs[i + 1].bwd, kT);
    const b = bar(runs[i].fwd, runs[i + 1].bwd.map((v) => v), kT); barSteps.push(b); barSum += b;
  }
  return { lambda: l, dUdl: g, dUdlErr: ge, ti, tiErr: Math.sqrt(tiErr2), simpson, fep, fepReverse: fepR, bar: barSum, barSteps };
}

// ---------------------------------------------------------------- pulling: Jarzynski and Crooks
export type PullCfg = { P: Potential; L: Langevin; kTrap: number; a: number; b: number; steps: number };
/** Exact free energy change of moving a harmonic trap from a to b over the 1D potential. */
export function pullExactDeltaF(P: Potential, kTrap: number, a: number, b: number, kT: number) {
  const f = (l: number) => (x: number) => P.pmf(x) + 0.5 * kTrap * (x - l) ** 2;
  return -kT * (gridZ(f(b), P.xmin - 3, P.xmax + 3, kT).logZ - gridZ(f(a), P.xmin - 3, P.xmax + 3, kT).logZ);
}
/** One pulling run from equilibrium at the start position; reverse = pull from b back to a. Returns the work. */
export function pullWork(c: PullCfg, reverse: boolean, seed: number) {
  const R = rng(seed), from = reverse ? c.b : c.a, to = reverse ? c.a : c.b, kt = c.kTrap;
  let lam = from; const st = makeStepper(c.P, c.L, R, (x) => -kt * (x - lam));
  const s = startState(c.P, c.L.kT, R, (x) => c.P.pmf(x) + 0.5 * kt * (x - from) ** 2);
  const dl = (to - from) / c.steps; let W = 0;
  for (let i = 0; i < c.steps; i++) { st(s, 1); const dW = -kt * (s[0] - lam) * dl; W += dW; lam += dl; }
  return W;
}
export function jarzynski(w: number[], kT: number) { return zwanzig(w, kT); }
/** Second-order cumulant estimate: mean(W) - var(W) / (2 kT). */
export function cumulant(w: number[], kT: number) { const m = mean(w), v = w.reduce((s, x) => s + (x - m) ** 2, 0) / (w.length - 1); return m - v / (2 * kT); }
export function bootstrap(fn: () => number, n = 100) { const v: number[] = []; for (let i = 0; i < n; i++) v.push(fn()); const m = mean(v); return Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1)); }
export function resampleSE(w: number[], f: (a: number[]) => number, seed = 7, n = 100) { const R = rng(seed); return bootstrap(() => f(w.map(() => w[Math.floor(R.u() * w.length)])), n); }
/** Crossing point of the forward work density and minus the reverse work density, from Gaussian fits (Crooks 1999): the work where P_F(W) = P_R(-W). */
export function crooksCrossing(wF: number[], wR: number[]) {
  const nr = wR.map((v) => -v), mF = mean(wF), mR = mean(nr), sF = Math.sqrt(wF.reduce((s, x) => s + (x - mF) ** 2, 0) / (wF.length - 1)), sR = Math.sqrt(nr.reduce((s, x) => s + (x - mR) ** 2, 0) / (nr.length - 1));
  // solve log N(W; mF, sF) = log N(W; mR, sR) for the root between the means
  const lg = (w: number) => -Math.log(sF) - 0.5 * ((w - mF) / sF) ** 2 + Math.log(sR) + 0.5 * ((w - mR) / sR) ** 2;
  let lo = Math.min(mF, mR), hi = Math.max(mF, mR); if (lg(lo) * lg(hi) > 0) return (mF + mR) / 2;
  for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (lg(lo) * lg(m) <= 0) hi = m; else lo = m; }
  return (lo + hi) / 2;
}
/** Parse numbers from pasted text (any separators, one or more columns: the first number on each line is used unless `all`). */
export function parseNumbers(text: string): number[] { return text.split(/[\s,;]+/).map((t) => parseFloat(t)).filter((v) => Number.isFinite(v)); }

// ---------------------------------------------------------------- metadynamics
export type MetaCfg = { P: Potential; L: Langevin; w0: number; sigma: number; stride: number; steps: number; gamma: number; /** 0 = standard metadynamics */ nGrid?: number };
export function metadynamics(c: MetaCfg, seed: number, snapshots = 10) {
  const R = rng(seed), n = c.nGrid ?? 400, xmin = c.P.xmin, xmax = c.P.xmax, h = (xmax - xmin) / (n - 1), wt = c.gamma > 1;
  const V = new Float64Array(n), dV = new Float64Array(n), kT = c.L.kT;
  const interp = (arr: Float64Array, x: number) => { const t = (x - xmin) / h; if (t <= 0) return arr[0]; if (t >= n - 1) return arr[n - 1]; const i = Math.floor(t), f = t - i; return arr[i] * (1 - f) + arr[i + 1] * f; };
  const st = makeStepper(c.P, c.L, R, (x) => -interp(dV, x));
  const s = startState(c.P, kT, R); const nHills = Math.floor(c.steps / c.stride), hills: number[][] = []; const snaps: { t: number; F: number[]; V: number[] }[] = [];
  const kernel = (x: number, cx: number) => { const d = (x - cx) / c.sigma; return Math.exp(-0.5 * d * d); };
  const est = () => { const f = wt ? -c.gamma / (c.gamma - 1) : -1; return Array.from(V).map((v) => f * v); };
  for (let k = 0; k < nHills; k++) {
    st(s, c.stride); if (s[0] < xmin) s[0] = 2 * xmin - s[0]; if (s[0] > xmax) s[0] = 2 * xmax - s[0];
    const cx = s[0], w = wt ? c.w0 * Math.exp(-interp(V, cx) / (kT * (c.gamma - 1))) : c.w0; hills.push([k * c.stride, cx, w]);
    const lo = Math.max(0, Math.floor((cx - 5 * c.sigma - xmin) / h)), hi = Math.min(n - 1, Math.ceil((cx + 5 * c.sigma - xmin) / h));
    for (let i = lo; i <= hi; i++) { const x = xmin + i * h, g = w * kernel(x, cx); V[i] += g; dV[i] += -g * (x - cx) / (c.sigma * c.sigma); }
    if (snapshots && (k + 1) % Math.max(1, Math.floor(nHills / snapshots)) === 0) snaps.push({ t: (k + 1) * c.stride, F: est(), V: Array.from(V) });
  }
  const x = Array.from({ length: n }, (_, i) => xmin + i * h), F = est(), m = Math.min(...F);
  return { x, F: F.map((v) => v - m), V: Array.from(V), hills, snapshots: snaps.map((q) => ({ t: q.t, F: q.F })), final: s[0] };
}

/** Time-resolved check: how well F(x) matches the exact curve at each snapshot. */
export function metaConvergence(res: ReturnType<typeof metadynamics>, exact: (x: number) => number, kT: number) {
  return res.snapshots.map((q) => ({ t: q.t, rms: compareToExact(res.x, q.F, exact, kT).rms }));
}
