// RG flows: running couplings (QCD alpha_s to four loops with quark thresholds, QED alpha, one-loop gauge coupling unification in the Standard Model and a
// supersymmetric extension), the flow of any one-coupling beta function with its fixed points and stability, the epsilon expansion of the O(n) model,
// and real-space renormalisation-group maps (decimation, Migdal-Kadanoff, Niemeijer-van Leeuwen, percolation cells). Plain TypeScript, no DOM.
// Method: Gross and Wilczek (1973), Politzer (1973); van Ritbergen, Vermaseren and Larin (1997), Physics Letters B 400, 379 (four-loop beta);
// Wilson and Fisher (1972); Wilson and Kogut (1974), Physics Reports 12, 75; Niemeijer and van Leeuwen (1973); Reynolds, Klein and Stanley (1977);
// Kadanoff (1976); Georgi, Quinn and Weinberg (1974).
import { parse, compile, variables } from './expr.ts';

const ZETA3 = 1.2020569031595942;
// ---------------------------------------------------------------- QCD
/** Coefficients b0 ... b3 of d a / d ln mu^2 = -sum b_i a^(i+2), a = alpha_s / (4 pi), for nf active flavours (MS-bar). */
export function qcdBeta(nf: number): number[] {
  return [
    11 - (2 * nf) / 3,
    102 - (38 * nf) / 3,
    2857 / 2 - (5033 * nf) / 18 + (325 * nf * nf) / 54,
    149753 / 6 + 3564 * ZETA3 - (1078361 / 162 + (6508 * ZETA3) / 27) * nf + (50065 / 162 + (6472 * ZETA3) / 81) * nf * nf + (1093 / 729) * nf ** 3,
  ];
}
export type Thresholds = { mc: number; mb: number; mt: number };
export const DEFAULT_TH: Thresholds = { mc: 1.27, mb: 4.18, mt: 172.5 };
export const nfAt = (mu: number, th: Thresholds) => 3 + (mu >= th.mc ? 1 : 0) + (mu >= th.mb ? 1 : 0) + (mu >= th.mt ? 1 : 0);
/** One RK4 integration of da/dt for a fixed nf and loop order from t0 to t1 (t = ln mu^2). */
function stepQcd(a: number, t0: number, t1: number, nf: number, loops: number): number {
  const b = qcdBeta(nf), f = (x: number) => { let s = 0, p = x * x; for (let i = 0; i < loops; i++) { s += b[i] * p; p *= x; } return -s; };
  const n = Math.max(2, Math.ceil(Math.abs(t1 - t0) / 0.02)), h = (t1 - t0) / n;
  for (let i = 0; i < n; i++) { const k1 = f(a), k2 = f(a + (h * k1) / 2), k3 = f(a + (h * k2) / 2), k4 = f(a + h * k3); a += (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6; if (!Number.isFinite(a) || a > 5) return NaN; }
  return a;
}
/** Decoupling of one heavy quark h (MS-bar mass m_h) when going from nl+1 to nl flavours at the scale mu, Chetyrkin, Kniehl and Steinhauser (1997), Nucl. Phys. B 510, 61:
 *  alpha^(nl) = zeta2 * alpha^(nl+1), zeta2 = 1 - (a/6) L + a^2 (11/72 - (11/24) L + L^2/36), a = alpha^(nl+1)/pi, L = ln(mu^2 / m_h^2).
 *  loops = 1 keeps the logarithm only (so nothing happens at mu = m_h), loops = 2 adds the a^2 terms (11/72 at mu = m_h), loops = 0 is no matching (continuous). */
export function decouplingRatio(aHeavy: number, L: number, loops: number): number {
  const a = aHeavy / Math.PI; let z = 1;
  if (loops >= 1) z += -(a / 6) * L;
  if (loops >= 2) z += a * a * (11 / 72 - (11 / 24) * L + (L * L) / 36);
  return z;
}
/** alpha_s(mu) from alpha_s(mu0), by loops (1 to 4) with the number of flavours changing at the quark masses.
 *  opts.nf fixes the number of active flavours for the whole run (no thresholds, so the beta coefficients are those of that nf);
 *  opts.match is the decoupling order at each threshold (0 = alpha_s continuous, 1 or 2 = see decouplingRatio) and opts.k puts the matching scale at k * m_h (default 1). */
export type RunOpts = { nf?: number; match?: number; k?: number };
export function runAlphaS(alpha0: number, mu0: number, mu: number, loops: number, th: Thresholds = DEFAULT_TH, opts: RunOpts = {}): number {
  if (opts.nf !== undefined) return 4 * Math.PI * stepQcd(alpha0 / (4 * Math.PI), Math.log(mu0 * mu0), Math.log(mu * mu), opts.nf, loops);
  const match = opts.match ?? 0, k = match > 0 ? opts.k ?? 1 : 1, heavy = [{ m: th.mc, s: th.mc * k }, { m: th.mb, s: th.mb * k }, { m: th.mt, s: th.mt * k }];
  const up = mu > mu0, marks = heavy.filter((h) => (up ? h.s > mu0 && h.s < mu : h.s < mu0 && h.s > mu)).sort((x, y) => (up ? x.s - y.s : y.s - x.s));
  const nfIn = (r: number) => 3 + heavy.filter((h) => r >= h.s).length;
  let a = alpha0 / (4 * Math.PI), mcur = mu0;
  for (const h of [...marks, { m: 0, s: mu }]) {
    const nf = nfIn(Math.sqrt(mcur * h.s));
    a = stepQcd(a, Math.log(mcur * mcur), Math.log(h.s * h.s), nf, loops);
    if (!Number.isFinite(a)) return NaN;
    mcur = h.s;
    if (h.m > 0 && match > 0) { // convert between nf and nf - 1 flavours at the threshold
      const L = Math.log((h.s * h.s) / (h.m * h.m)), al = 4 * Math.PI * a;
      if (!up) a = (al * decouplingRatio(al, L, match)) / (4 * Math.PI);
      else { let x = al; for (let it = 0; it < 60; it++) x = al / decouplingRatio(x, L, match); a = x / (4 * Math.PI); }
    }
  }
  return 4 * Math.PI * a;
}
/** The scale (GeV) below which alpha_s exceeds 1, searched between 0.2 GeV and the start, or NaN. */
export function scaleAlphaOne(alpha0: number, mu0: number, loops: number, th: Thresholds = DEFAULT_TH, opts: RunOpts = {}): number {
  let lo = 0.2, hi = mu0; const f = (m: number) => runAlphaS(alpha0, mu0, m, loops, th, opts);
  const fl = f(lo); if (Number.isFinite(fl) && fl < 1) return NaN;
  for (let i = 0; i < 60; i++) { const m = Math.sqrt(lo * hi), v = f(m); if (!Number.isFinite(v) || v > 1) lo = m; else hi = m; }
  return Math.sqrt(lo * hi);
}
/** Exact one-loop solution at fixed nf. */
export const alphaSOneLoop = (alpha0: number, mu0: number, mu: number, nf: number) => alpha0 / (1 + ((qcdBeta(nf)[0] * alpha0) / (4 * Math.PI)) * Math.log((mu * mu) / (mu0 * mu0)));

// ---------------------------------------------------------------- QED
export const ALPHA0 = 1 / 137.035999084;
export type Fermion = { name: string; m: number; Q: number; Nc: number };
export const LEPTONS: Fermion[] = [{ name: 'e', m: 0.51099895e-3, Q: -1, Nc: 1 }, { name: 'μ', m: 0.1056583755, Q: -1, Nc: 1 }, { name: 'τ', m: 1.77686, Q: -1, Nc: 1 }];
/** Quarks with effective (constituent-like) masses that mimic the measured hadronic vacuum polarisation: a rough stand-in only. */
export const QUARKS: Fermion[] = [{ name: 'u', m: 0.062, Q: 2 / 3, Nc: 3 }, { name: 'd', m: 0.083, Q: -1 / 3, Nc: 3 }, { name: 's', m: 0.215, Q: -1 / 3, Nc: 3 }, { name: 'c', m: 1.5, Q: 2 / 3, Nc: 3 }, { name: 'b', m: 4.5, Q: -1 / 3, Nc: 3 }, { name: 't', m: 172.5, Q: 2 / 3, Nc: 3 }];
/** One-loop leading-logarithm 1/alpha(mu): 1/alpha(0) - (2/(3 pi)) sum N_c Q^2 ln(mu/m) over fermions lighter than mu. */
export function invAlphaQED(mu: number, fermions: Fermion[], alpha0 = ALPHA0): number {
  let s = 0; for (const f of fermions) if (mu > f.m) s += f.Nc * f.Q * f.Q * Math.log(mu / f.m);
  return 1 / alpha0 - (2 / (3 * Math.PI)) * s;
}
/** Landau pole of one-loop QED with the fermions that exist at scale mu0: the scale where 1/alpha reaches zero. */
export function landauPoleQED(mu0: number, fermions: Fermion[], alpha0 = ALPHA0): number {
  const act = fermions.filter((f) => mu0 > f.m); const b = (2 / (3 * Math.PI)) * act.reduce((s, f) => s + f.Nc * f.Q * f.Q, 0);
  return b > 0 ? mu0 * Math.exp(invAlphaQED(mu0, fermions, alpha0) / b) : NaN;
}

// ---------------------------------------------------------------- gauge coupling unification (one loop)
export type Gauge = { inv: number[]; labels: string[] };
export const B_SM = [41 / 10, -19 / 6, -7], B_MSSM = [33 / 5, 1, -3];
/** 1/alpha_i(MZ) for U(1) (GUT normalised), SU(2) and SU(3) from 1/alpha_em, sin^2 theta_W and alpha_s at MZ. */
export const gaugeAtMZ = (invAlphaEm: number, s2w: number, alphaS: number) => [(3 / 5) * (1 - s2w) * invAlphaEm, s2w * invAlphaEm, 1 / alphaS];
/** One-loop 1/alpha_i at scale mu (GeV) in the Standard Model, or with the MSSM slopes above mSusy. */
export function gaugeRun(inv0: number[], MZ: number, mu: number, mSusy: number | null): number[] {
  return inv0.map((v, i) => {
    const b0 = B_SM[i];
    if (mSusy === null || mu <= mSusy) return v - (b0 / (2 * Math.PI)) * Math.log(mu / MZ);
    return v - (b0 / (2 * Math.PI)) * Math.log(mSusy / MZ) - (B_MSSM[i] / (2 * Math.PI)) * Math.log(mu / mSusy);
  });
}
/** Scale (GeV) where 1/alpha_i = 1/alpha_j, searched for between MZ and 1e20 GeV, or NaN if they do not meet. */
export function crossing(inv0: number[], MZ: number, i: number, j: number, mSusy: number | null): number {
  const f = (L: number) => { const g = gaugeRun(inv0, MZ, Math.exp(L), mSusy); return g[i] - g[j]; };
  let lo = Math.log(MZ), hi = Math.log(1e20); const flo = f(lo), fhi = f(hi);
  if (flo * fhi > 0) return NaN;
  for (let k = 0; k < 100; k++) { const m = (lo + hi) / 2; if (f(m) * flo > 0) lo = m; else hi = m; }
  return Math.exp((lo + hi) / 2);
}

// ---------------------------------------------------------------- one-coupling beta functions
export type BetaFn = { f: (g: number) => number; error: string; params: string[] };
/** Compile beta(g) from a formula in g and named parameters given as "name = value" separated by commas or new lines. */
export function compileBeta(formula: string, paramText: string): BetaFn {
  const vals: Record<string, number> = {};
  for (const part of paramText.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean)) {
    const m = /^([A-Za-z_][\w]*)\s*=\s*(.+)$/.exec(part);
    if (!m) return { f: () => NaN, error: `Parameters: write name = value (for example "eps = 1, n = 1"), not "${part}".`, params: [] };
    try { const v = compile(parse(m[2]), [])([]); if (!Number.isFinite(v)) throw new Error('not a number'); vals[m[1]] = v; } catch { return { f: () => NaN, error: `Parameter ${m[1]}: "${m[2]}" is not a number.`, params: [] }; }
  }
  try {
    const node = parse(formula), vs = variables(node), names = ['g', ...Object.keys(vals)];
    const unknown = vs.filter((v) => !names.includes(v) && !['pi', 'e'].includes(v));
    if (unknown.length) return { f: () => NaN, error: `The formula uses ${unknown.join(', ')}, which has no value: give "${unknown[0]} = ..." in the parameters box (the coupling is called g).`, params: [] };
    const fn = compile(node, names), pv = Object.values(vals);
    return { f: (g: number) => fn([g, ...pv]), error: '', params: Object.keys(vals) };
  } catch (e) { return { f: () => NaN, error: `Formula: ${(e as Error).message}`, params: [] }; }
}
export type FixedPoint = { g: number; slope: number; kind: string; meaning: string };
/** Zeros of beta on [lo, hi] (scan then bisection), with the slope there. dg/d ln mu = beta, so slope > 0 means the point attracts in the infrared. */
export function fixedPoints(beta: (g: number) => number, lo: number, hi: number): FixedPoint[] {
  const N = 4000, out: FixedPoint[] = [];
  const xs = Array.from({ length: N + 1 }, (_, i) => lo + ((hi - lo) * i) / N), ys = xs.map(beta);
  const add = (g: number) => {
    if (Math.abs(g) < (hi - lo) * 1e-9) g = 0;
    if (out.some((p) => Math.abs(p.g - g) < (hi - lo) * 1e-7)) return;
    const h = Math.max(1e-6 * Math.max(1, Math.abs(g)), (hi - lo) * 1e-7), sl = (beta(g + h) - beta(g - h)) / (2 * h);
    const tiny = Math.abs(sl) < 1e-6 * Math.max(1, Math.abs(g));
    out.push({ g, slope: sl, kind: tiny ? 'marginal' : sl > 0 ? 'IR-stable' : 'UV-stable', meaning: tiny ? 'the slope vanishes: the flow is marginal (slow, logarithmic)' : sl > 0 ? 'the coupling flows to this value towards long distances (low energy): the theory at large scales sits here' : 'the coupling flows to this value in the ultraviolet (asymptotic safety or freedom)' });
  };
  for (let i = 0; i < N; i++) {
    const a = ys[i], b = ys[i + 1];
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    if (a === 0) { add(xs[i]); continue; }
    if (a * b < 0) { let l = xs[i], h = xs[i + 1], fl = a; for (let k = 0; k < 80; k++) { const m = (l + h) / 2, fm = beta(m); if (fm * fl > 0) { l = m; fl = fm; } else h = m; } add((l + h) / 2); }
  }
  if (ys[N] === 0) add(xs[N]);
  return out.sort((x, y) => x.g - y.g);
}
/** Integrate dg/d ell = beta(g) from g0 over ell = ln(mu/mu0) in [0, ell1] (negative ell1 flows to the infrared). Stops if g runs away. */
export function integrateFlow(beta: (g: number) => number, g0: number, ell1: number, steps = 800, cap = 1e6): { ell: number[]; g: number[]; blowUp: number | null } {
  const ell: number[] = [0], g: number[] = [g0], h = ell1 / steps; let x = g0, blow: number | null = null;
  for (let i = 0; i < steps; i++) {
    const k1 = beta(x), k2 = beta(x + (h * k1) / 2), k3 = beta(x + (h * k2) / 2), k4 = beta(x + h * k3);
    const nx = x + (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6;
    if (!Number.isFinite(nx) || Math.abs(nx) > cap) { blow = (i + 1) * h; break; }
    x = nx; ell.push((i + 1) * h); g.push(x);
  }
  return { ell, g, blowUp: blow };
}

// ---------------------------------------------------------------- epsilon expansion of the O(n) phi^4 model
/** Exponents to second order in eps = 4 - d: eta, 1/nu, nu (two ways), gamma, and the two-loop fixed point of beta(u) = -eps u + (n+8)/6 u^2 - (3n+14)/12 u^3. */
export function epsExpansion(n: number, eps: number) {
  const N8 = n + 8, uStar1 = (6 * eps) / N8;
  // two-loop fixed point: the positive root of -eps + (n+8)/6 u - (3n+14)/12 u^2 = 0
  const A = (3 * n + 14) / 12, Bq = N8 / 6, disc = Bq * Bq - 4 * A * eps;
  const uStar2 = disc >= 0 ? (Bq - Math.sqrt(disc)) / (2 * A) : NaN;
  const eta = ((n + 2) * eps * eps) / (2 * N8 * N8);
  const invNu = 2 - ((n + 2) / N8) * eps - ((n + 2) * (13 * n + 44) * eps * eps) / (2 * N8 ** 3);
  const nuSeries = 0.5 + ((n + 2) / (4 * N8)) * eps + ((n + 2) * (n * n + 23 * n + 60) * eps * eps) / (8 * N8 ** 3);
  const nuFromInv = 1 / invNu;
  const gamma = nuSeries * (2 - eta), d = 4 - eps, beta = (nuSeries * (d - 2 + eta)) / 2, delta = (d + 2 - eta) / (d - 2 + eta), alpha = 2 - d * nuSeries;
  return { uStar1, uStar2, eta, invNu, nuFromInv, nuSeries, gamma, beta, delta, alpha, d };
}

// ---------------------------------------------------------------- real-space renormalisation
export type Scheme = { id: string; name: string; var: string; b: number; map: (x: number) => number; hi: number; exactC: number; exactNu: number; exactNote: string; note: string; params?: boolean };
const tanhPow = (K: number, b: number) => { const t = Math.tanh(K); return Math.atanh(Math.min(0.999999999999, Math.pow(t, b))); };
export const mkMK = (d: number, b: number): Scheme => ({
  id: 'mk', name: `Migdal-Kadanoff, Ising, d = ${d}, scale factor b = ${b}`, var: 'K = J / kT', b, hi: 3, params: true,
  map: (K) => tanhPow(Math.pow(b, d - 1) * K, b),
  exactC: d === 2 ? Math.log(1 + Math.SQRT2) / 2 : d === 3 ? 0.2216544 : NaN, exactNu: d === 2 ? 1 : d === 3 ? 0.62997 : NaN, exactNote: d === 2 ? 'exact (Onsager): Kc = ln(1 + sqrt 2) / 2 = 0.44069, nu = 1' : d === 3 ? 'best known values for the cubic lattice: Kc about 0.22165 and nu about 0.630 (Monte Carlo and bootstrap)' : '',
  note: 'Move the bonds so that each is strengthened by b^(d-1), then sum over every b-th spin along a chain: tanh K\' = tanh^b (b^(d-1) K). Exact in one dimension (no transition); an approximation in higher d.',
});
export const SCHEMES: Scheme[] = [
  { id: '1d', name: 'Ising chain: decimation by 2 (exact)', var: 'K = J / kT', b: 2, hi: 3, map: (K) => tanhPow(K, 2), exactC: NaN, exactNu: NaN, exactNote: 'no transition at any finite temperature (Ising 1925); the flow runs from any K to the fixed point K = 0', note: 'Sum over every second spin of the chain: tanh K\' = tanh^2 K. The only fixed points are K = 0 (high temperature, stable) and K = infinity (zero temperature, unstable).' },
  mkMK(2, 2),
  { id: 'nvl', name: 'Triangular-lattice Ising: Niemeijer-van Leeuwen cells of 3 spins', var: 'K = J / kT', b: Math.sqrt(3), hi: 2, map: (K) => 2 * K * ((Math.exp(3 * K) + Math.exp(-K)) / (Math.exp(3 * K) + 3 * Math.exp(-K))) ** 2, exactC: Math.log(3) / 4, exactNu: 1, exactNote: 'exact (Houtappel; Onsager): Kc = ln 3 / 4 = 0.27465, nu = 1', note: 'Block three spins into one (majority rule), then the block coupling to first order in the cumulant expansion: K\' = 2K [(e^3K + e^-K) / (e^3K + 3 e^-K)]^2. Length scale b = sqrt 3.' },
  { id: 'perc-tri', name: 'Site percolation, triangular lattice: cells of 3 sites', var: 'p', b: Math.sqrt(3), hi: 1, map: (p) => 3 * p * p - 2 * p ** 3, exactC: 0.5, exactNu: 4 / 3, exactNote: 'exact: pc = 1/2, nu = 4/3', note: 'A cell of three sites is occupied if at least two are: p\' = 3p^2 - 2p^3 (Reynolds, Klein and Stanley). Length scale b = sqrt 3.' },
  { id: 'perc-sq', name: 'Bond percolation, square lattice: cells of 5 bonds', var: 'p', b: 2, hi: 1, map: (p) => 2 * p ** 5 - 5 * p ** 4 + 2 * p ** 3 + 2 * p * p, exactC: 0.5, exactNu: 4 / 3, exactNote: 'exact: pc = 1/2, nu = 4/3', note: 'A 2 x 2 cell (the Wheatstone bridge of 5 bonds) conducts with probability p\' = 2p^5 - 5p^4 + 2p^3 + 2p^2. Length scale b = 2.' },
];
export type RsFixed = { x: number; lambda: number; stable: boolean; label: string };
/** All fixed points of the map x' = R(x) on (0, hi] with the eigenvalue lambda = R'(x*). */
export function rsFixed(s: Scheme): RsFixed[] {
  const out: RsFixed[] = [], N = 6000, f = (x: number) => s.map(x) - x;
  // x = 0 (infinite temperature, or no occupied sites) is always a fixed point of these maps
  { const d = 1e-6, lam = (s.map(d) - s.map(0)) / d; out.push({ x: 0, lambda: lam, stable: Math.abs(lam) < 1, label: Math.abs(lam) < 1 ? 'stable fixed point' : 'critical point (unstable: one relevant direction)' }); }
  const xs = Array.from({ length: N + 1 }, (_, i) => 1e-9 + (s.hi * i) / N);
  for (let i = 0; i < N; i++) {
    const a = f(xs[i]), b = f(xs[i + 1]);
    if (!Number.isFinite(a) || !Number.isFinite(b) || a * b > 0) continue;
    let l = xs[i], h = xs[i + 1], fl = a; for (let k = 0; k < 90; k++) { const m = (l + h) / 2, fm = f(m); if (fm * fl > 0) { l = m; fl = fm; } else h = m; }
    const x = (l + h) / 2, d = Math.max(1e-6, x * 1e-6), lam = (s.map(x + d) - s.map(x - d)) / (2 * d);
    out.push({ x, lambda: lam, stable: Math.abs(lam) < 1, label: lam > 1 ? 'critical point (unstable: one relevant direction)' : 'stable fixed point' });
  }
  return out;
}
export const nuOf = (s: Scheme, lambda: number) => (lambda > 1 ? Math.log(s.b) / Math.log(lambda) : NaN);
/** n steps of the map from x0. */
export function iterate(s: Scheme, x0: number, n: number): number[] { const out = [x0]; for (let i = 0; i < n; i++) out.push(s.map(out[i])); return out; }
