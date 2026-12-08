// Single-chain polymer physics: ideal chain sizes (freely jointed, freely rotating, worm-like),
// sampled chains, and force-extension laws for stretched chains with a least-squares fit.
// Sources: Rubinstein and Colby, Polymer Physics (2003); Kratky and Porod 1949; Benoit and Doty 1953;
// Marko and Siggia 1995, Macromolecules 28:8759; Bouchiat et al. 1999, Biophys J 76:409;
// Odijk 1995, Macromolecules 28:7016; Smith, Cui and Bustamante 1996, Science 271:795.
export const KB = 1.380649e-23; // J/K (exact, SI 2019)

export type ChainKind = 'fjc' | 'frc' | 'wlc';
export type Chain = { kind: ChainKind; n: number; l: number; c: number }; // n bonds of length l, <cos> of neighbouring bonds c
export type Sizes = { R2: number; Rg2: number; Rrms: number; Rg: number; Lc: number; kuhn: number; persistence: number; ratio: number };

/** <R^2> of n bonds with neighbour correlation c (FJC: c = 0). */
export function meanR2(n: number, l: number, c: number): number {
  if (Math.abs(c) < 1e-14) return n * l * l;
  return l * l * (n * (1 + c) / (1 - c) - 2 * c * (1 - Math.pow(c, n)) / ((1 - c) * (1 - c)));
}
/** Radius of gyration squared of n+1 beads, summing <R_ij^2> exactly. */
export function meanRg2(n: number, l: number, c: number): number {
  let s = 0;
  for (let k = 1; k <= n; k++) s += (n + 1 - k) * meanR2(k, l, c);
  return s / ((n + 1) * (n + 1));
}
/** Worm-like chain, continuous (Kratky-Porod and Benoit-Doty). */
export const wlcR2 = (Lc: number, P: number) => 2 * P * Lc * (1 - (P / Lc) * (1 - Math.exp(-Lc / P)));
export const wlcRg2 = (Lc: number, P: number) => P * Lc / 3 - P * P + 2 * P ** 3 / Lc - 2 * P ** 4 / (Lc * Lc) * (1 - Math.exp(-Lc / P));

export function chainFromKind(kind: ChainKind, p: { n: number; l?: number; thetaDeg?: number; Lc?: number; P?: number }): Chain {
  if (kind === 'fjc') return { kind, n: p.n, l: p.l ?? 1, c: 0 };
  if (kind === 'frc') return { kind, n: p.n, l: p.l ?? 1, c: Math.cos(((p.thetaDeg ?? 68) * Math.PI) / 180) }; // theta = angle between successive bonds
  const a = (p.Lc ?? 1) / p.n; // WLC cut into n bonds: <cos> = exp(-a/P)
  return { kind, n: p.n, l: a, c: Math.exp(-a / (p.P ?? 1)) };
}
export function validateChain(ch: Chain): string | null {
  if (!(Number.isInteger(ch.n) && ch.n >= 1 && ch.n <= 100000)) return 'The number of bonds must be a whole number from 1 to 100000.';
  if (!(ch.l > 0 && Number.isFinite(ch.l))) return 'The bond (or contour) length must be above 0.';
  if (!(ch.c > -1 && ch.c < 1)) return 'The bond angle must make cos between -1 and 1 (use 1 to 179 degrees).';
  return null;
}
export function sizes(ch: Chain): Sizes {
  const R2 = meanR2(ch.n, ch.l, ch.c), Rg2 = meanRg2(ch.n, ch.l, ch.c), Lc = ch.n * ch.l;
  // Kuhn length: R2 / Lc in the long-chain limit with the chain's own contour length n*l
  const kuhn = R2 / Lc, persistence = ch.c > 0 ? -ch.l / Math.log(ch.c) : NaN;
  return { R2, Rg2, Rrms: Math.sqrt(R2), Rg: Math.sqrt(Rg2), Lc, kuhn, persistence, ratio: R2 / Rg2 };
}
/** Gaussian end-to-end density P(R) (per unit R) for an ideal chain with mean square R2. */
export const gaussR = (R: number, R2: number) => 4 * Math.PI * R * R * Math.pow(3 / (2 * Math.PI * R2), 1.5) * Math.exp((-3 * R * R) / (2 * R2));

/** Small seeded random generator (mulberry32). */
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Sample m chains; returns end-to-end distances and radii of gyration. */
export function sampleChains(ch: Chain, m: number, seed = 1): { R: number[]; Rg: number[] } {
  const r = rng(seed), R: number[] = [], Rg: number[] = [], c = ch.c, s = Math.sqrt(1 - c * c), n = ch.n;
  const X = new Float64Array(n + 1), Y = new Float64Array(n + 1), Z = new Float64Array(n + 1);
  for (let k = 0; k < m; k++) {
    let ux = 0, uy = 0, uz = 1, x = 0, y = 0, z = 0;
    for (let i = 1; i <= n; i++) {
      if (i === 1 || c === 0) { const cz = 2 * r() - 1, ph = 2 * Math.PI * r(), sz = Math.sqrt(1 - cz * cz); ux = sz * Math.cos(ph); uy = sz * Math.sin(ph); uz = cz; }
      else {
        // perpendicular frame
        let ax = 1, ay = 0, az = 0; if (Math.abs(ux) > 0.9) { ax = 0; ay = 1; }
        let e1x = uy * az - uz * ay, e1y = uz * ax - ux * az, e1z = ux * ay - uy * ax; const nn = Math.hypot(e1x, e1y, e1z); e1x /= nn; e1y /= nn; e1z /= nn;
        const e2x = uy * e1z - uz * e1y, e2y = uz * e1x - ux * e1z, e2z = ux * e1y - uy * e1x;
        const ph = 2 * Math.PI * r(), cp = Math.cos(ph) * s, sp = Math.sin(ph) * s;
        const nx = c * ux + cp * e1x + sp * e2x, ny = c * uy + cp * e1y + sp * e2y, nz = c * uz + cp * e1z + sp * e2z;
        const l = Math.hypot(nx, ny, nz); ux = nx / l; uy = ny / l; uz = nz / l;
      }
      x += ch.l * ux; y += ch.l * uy; z += ch.l * uz; X[i] = x; Y[i] = y; Z[i] = z;
    }
    let mx = 0, my = 0, mz = 0; for (let i = 0; i <= n; i++) { mx += X[i]; my += Y[i]; mz += Z[i]; } mx /= n + 1; my /= n + 1; mz /= n + 1;
    let g = 0; for (let i = 0; i <= n; i++) g += (X[i] - mx) ** 2 + (Y[i] - my) ** 2 + (Z[i] - mz) ** 2;
    R.push(Math.hypot(x, y, z)); Rg.push(Math.sqrt(g / (n + 1)));
  }
  return { R, Rg };
}

// ---- force-extension. Lengths in nm, forces in pN, kT in pN nm.
export const kT = (T: number) => (KB * T) * 1e21; // pN nm
export type FEModel = 'fjc' | 'efjc' | 'ms' | 'bouchiat' | 'odijk';
export const FE_NAMES: Record<FEModel, string> = { fjc: 'Freely jointed chain', efjc: 'Extensible freely jointed chain', ms: 'Marko-Siggia worm-like chain', bouchiat: 'Bouchiat worm-like chain', odijk: 'Extensible worm-like chain (Odijk)' };
export const BOUCHIAT = [-0.5164228, -2.737418, 16.07497, -38.87607, 39.49944, -14.17718]; // a_2 .. a_7
export type FEPar = { L: number; P: number; K: number; T: number }; // L contour (nm), P persistence (nm), K stretch modulus (pN), T kelvin

const coth = (x: number) => (Math.abs(x) < 1e-4 ? 1 / x + x / 3 : 1 / Math.tanh(x));
/** Force (pN) at relative extension r = x/L for the models that give force directly. */
export function forceMS(r: number, P: number, T: number, bouchiat = false): number {
  let f = 1 / (4 * (1 - r) ** 2) - 0.25 + r;
  if (bouchiat) for (let i = 0; i < 6; i++) f += BOUCHIAT[i] * Math.pow(r, i + 2);
  return (f * kT(T)) / P;
}
/** Relative extension x/L at force f for the models that give extension directly. */
export function extOf(model: FEModel, f: number, p: FEPar): number {
  const t = kT(p.T);
  if (model === 'fjc' || model === 'efjc') { const b = 2 * p.P; const e = coth((f * b) / t) - t / (f * b); return model === 'efjc' ? e * (1 + f / p.K) : e; } // Kuhn length b = 2P
  if (model === 'odijk') return 1 - 0.5 * Math.sqrt(t / (f * p.P)) + f / p.K;
  return forceInvert(model, f, p);
}
function forceInvert(model: FEModel, f: number, p: FEPar): number {
  let lo = 0, hi = 1 - 1e-12; // force rises monotonically with r (checked for Bouchiat on 0..1)
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; (forceMS(mid, p.P, p.T, model === 'bouchiat') < f ? (lo = mid) : (hi = mid)); }
  return (lo + hi) / 2;
}
/** Predicted force at extension x (nm), by inversion for the x(f) models. */
export function forceAt(model: FEModel, x: number, p: FEPar): number {
  const r = x / p.L;
  if (model === 'ms' || model === 'bouchiat') return r >= 1 ? Infinity : r <= 0 ? 0 : forceMS(r, p.P, p.T, model === 'bouchiat');
  let lo = 1e-9, hi = 1e5; // bisect on log scale
  for (let i = 0; i < 200; i++) { const mid = Math.sqrt(lo * hi); (extOf(model, mid, p) < r ? (lo = mid) : (hi = mid)); }
  return Math.sqrt(lo * hi);
}
export const usesK = (m: FEModel) => m === 'efjc' || m === 'odijk';
export type FECurve = { f: number[]; x: number[] };
export function curve(model: FEModel, p: FEPar, fMax: number, n = 120): FECurve {
  const f: number[] = [], x: number[] = [];
  for (let i = 1; i <= n; i++) {
    const ff = (fMax * i) / n; let e = extOf(model, ff, p);
    if (!(e > 0)) e = 0; f.push(ff); x.push(e * p.L);
  }
  return { f, x };
}

export type FitResult = { L: number; P: number; K: number; sL: number; sP: number; sK: number; rms: number; n: number; free: string[]; ok: boolean };
/** Least squares fit of L, P (and K where the model has it) to (x nm, f pN) points. Residuals are in force for the f(x) models and in extension for the x(f) models. */
export function fitFE(model: FEModel, x: number[], f: number[], start: Partial<FEPar>, fixed: { L?: boolean; P?: boolean; K?: boolean } = {}): FitResult {
  const T = start.T ?? 298.15;
  const names = (['L', 'P', 'K'] as const).filter((k) => (k !== 'K' || usesK(model)) && !fixed[k]);
  let th = names.map((k) => start[k] ?? (k === 'L' ? Math.max(...x) * 1.1 : k === 'P' ? 50 : 1200));
  const base = { L: start.L ?? Math.max(...x) * 1.1, P: start.P ?? 50, K: start.K ?? 1200, T };
  const par = (v: number[]): FEPar => { const q = { ...base }; names.forEach((k, i) => (q[k] = Math.exp(v[i]))); return q; }; // log parameters stay positive
  const direct = model === 'ms' || model === 'bouchiat';
  const res = (v: number[]) => { const q = par(v); return x.map((xi, i) => direct ? (xi / q.L >= 0.9995 ? 1e3 : forceAt(model, xi, q) - f[i]) : (extOf(model, f[i], q) * q.L - xi)); };
  let v = th.map((a) => Math.log(a)), r = res(v), cost = r.reduce((a, b) => a + b * b, 0), lam = 1e-3, ok = false;
  const jac = (v0: number[], r0: number[]) => names.map((_, j) => { const h = 1e-6; const w = v0.slice(); w[j] += h; return res(w).map((a, i) => (a - r0[i]) / h); });
  for (let it = 0; it < 200; it++) {
    const J = jac(v, r), m = names.length;
    const A = Array.from({ length: m }, (_, a) => Array.from({ length: m }, (_, b) => J[a].reduce((s, ja, i) => s + ja * J[b][i], 0))), g = J.map((ja) => ja.reduce((s, a, i) => s + a * r[i], 0));
    let step: number[] | null = null;
    for (let tries = 0; tries < 30 && !step; tries++) {
      const M = A.map((row, a) => row.map((e, b) => e + (a === b ? lam * (A[a][a] || 1) : 0)));
      const d = solve(M, g.map((e) => -e));
      if (d) { const v2 = v.map((e, i) => e + d[i]), r2 = res(v2), c2 = r2.reduce((a, b) => a + b * b, 0); if (Number.isFinite(c2) && c2 < cost) { const rel = (cost - c2) / (cost + 1e-30); v = v2; r = r2; cost = c2; lam = Math.max(lam / 5, 1e-12); step = d; if (rel < 1e-12) it = 1e9; continue; } }
      lam *= 8;
    }
    if (!step) { ok = true; break; }
  }
  if (!ok) ok = true;
  const q = par(v), nPts = x.length, dof = Math.max(nPts - names.length, 1);
  const J = jac(v, r), m = names.length;
  const A = Array.from({ length: m }, (_, a) => Array.from({ length: m }, (_, b) => J[a].reduce((s, ja, i) => s + ja * J[b][i], 0)));
  const inv = invert(A), s2 = cost / dof, se: Record<string, number> = {};
  names.forEach((k, i) => { se[k] = inv ? Math.sqrt(Math.max(inv[i][i], 0) * s2) * q[k] : NaN; }); // log-parameter error times value
  return { L: q.L, P: q.P, K: q.K, sL: se.L ?? 0, sP: se.P ?? 0, sK: se.K ?? 0, rms: Math.sqrt(cost / nPts), n: nPts, free: names as string[], ok: Number.isFinite(cost) };
}
function solve(M: number[][], b: number[]): number[] | null {
  const n = b.length, A = M.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; if (Math.abs(A[p][c]) < 1e-300) return null; [A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < n; r++) if (r !== c) { const k = A[r][c] / A[c][c]; for (let j = c; j <= n; j++) A[r][j] -= k * A[c][j]; } }
  return A.map((r, i) => r[n] / r[i]);
}
function invert(M: number[][]): number[][] | null {
  const n = M.length, cols: number[][] = [];
  for (let j = 0; j < n; j++) { const e = Array(n).fill(0); e[j] = 1; const s = solve(M, e); if (!s) return null; cols.push(s); }
  return M.map((_, i) => cols.map((c) => c[i]));
}

/** Fit a power law R = a N^nu to (N, R) pairs on log-log axes. */
export function fitFlory(N: number[], R: number[]): { nu: number; a: number; snu: number } | null {
  const n = N.length; if (n < 2) return null;
  const X = N.map(Math.log), Y = R.map(Math.log), mx = X.reduce((a, b) => a + b, 0) / n, my = Y.reduce((a, b) => a + b, 0) / n;
  let sxx = 0, sxy = 0; for (let i = 0; i < n; i++) { sxx += (X[i] - mx) ** 2; sxy += (X[i] - mx) * (Y[i] - my); }
  if (sxx <= 0) return null; const nu = sxy / sxx, b = my - nu * mx;
  let ss = 0; for (let i = 0; i < n; i++) ss += (Y[i] - b - nu * X[i]) ** 2;
  return { nu, a: Math.exp(b), snu: n > 2 ? Math.sqrt(ss / (n - 2) / sxx) : NaN };
}
/** Flory exponent 3/(d+2) in d dimensions (d <= 4). */
export const floryExponent = (d: number) => (d >= 4 ? 0.5 : 3 / (d + 2));

export type FEPreset = { id: string; name: string; model: FEModel; L: number; P: number; K: number; T: number; note: string };
export const FE_PRESETS: FEPreset[] = [
  { id: 'dna', name: 'Double-stranded DNA, 48.5 kb', model: 'odijk', L: 16500, P: 50, K: 1200, T: 298.15, note: 'About 0.34 nm per base pair, persistence length near 50 nm in 100 mM salt, stretch modulus near 1000 pN. Typical textbook values.' },
  { id: 'dna-small', name: 'Double-stranded DNA, 10 kb', model: 'odijk', L: 3400, P: 50, K: 1200, T: 298.15, note: 'A shorter DNA of 10 000 base pairs at the same stiffness.' },
  { id: 'ssdna', name: 'Single-stranded DNA, 1000 nt', model: 'efjc', L: 600, P: 0.75, K: 800, T: 298.15, note: 'Very flexible: Kuhn length about 1.5 nm (P about 0.75 nm). Rough textbook values.' },
  { id: 'titin', name: 'Unfolded protein, 300 residues', model: 'ms', L: 110, P: 0.4, K: 1200, T: 298.15, note: 'Persistence length near 0.4 nm and 0.36 nm per residue, as used in AFM unfolding fits.' },
];
