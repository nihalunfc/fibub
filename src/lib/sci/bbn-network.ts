// Big Bang nucleosynthesis in plain TypeScript (no DOM): the neutron-proton weak rates from the Fermi theory with Pauli blocking and the free-neutron lifetime,
// the radiation-dominated expansion with electron-positron annihilation (entropy conserved in the photon-electron plasma, neutrinos decoupled), and a
// nuclear network of 8 species (n, p, 2H, 3H, 3He, 4He, 7Li, 7Be) with 29 thermonuclear reactions and their reverses (REACLIB, see bbn-network-rates.ts).
// The stiff rate equations are integrated with a second-order linearly implicit (Rosenbrock) method on a grid uniform in ln T.
// Units: temperatures in MeV and T9 (10^9 K), time in s, abundances as number per baryon (Y_i) or mass fractions (X_i = A_i Y_i).
import { REACTIONS } from './bbn-network-rates.ts';

export const SPECIES = ['n', 'p', '2H', '3H', '3He', '4He', '7Li', '7Be'] as const;
export const SPECIES_LATEX = ['n', 'p', '²H (D)', '³H', '³He', '⁴He', '⁷Li', '⁷Be'];
const A_MASS = [1, 1, 2, 3, 3, 4, 7, 7];
const KEY = ['n', 'p', 'd', 't', 'he3', 'he4', 'li7', 'be7'];
const ME = 0.51099895, DELTA_NP = 1.29333236, QQ = DELTA_NP / ME, KB_MEV = 8.617333262e-11, G_MEV = 6.70883e-45, MEV_TO_PER_S = 1.5192674e21;
const T9_HI = 30, T9_LO = 0.01, HBARC_MEV_FM = 197.3269804, M_U_G = 1.66053907e-24, G_INF = 5.5;

/** Parameters of a run. */
export type BBNInput = {
  /** Baryon-to-photon ratio in units of 1e-10 (about 6.1 for Planck). */
  eta10: number;
  /** Effective number of neutrino species (3.044 standard; extra species add energy density but are not allowed to change the electron-neutrino weak rates). */
  neff: number;
  /** Free-neutron lifetime in s (PDG average 878.4 s). */
  taun: number;
  /** Multipliers on rate groups, e.g. { dpg: 1.05 } for d(p,g)3He (forward and reverse together). */
  scale?: Record<string, number>;
  /** Number of integration steps (default 6000). */
  n?: number;
};
export const STANDARD_BBN: BBNInput = { eta10: 6.12, neff: 3.044, taun: 878.4 };
/** Planck-era conversion eta10 = 273.9 Omega_b h^2 (Fields, Olive, Yeh and Young 2020). */
export const etaFromObh2 = (ombh2: number) => 273.9 * ombh2;
export const obh2FromEta = (eta10: number) => eta10 / 273.9;

export function bbnProblem(p: BBNInput): string | null {
  if (![p.eta10, p.neff, p.taun].every(Number.isFinite)) return 'Every parameter needs a number.';
  if (!(p.eta10 >= 0.05 && p.eta10 <= 100)) return 'The baryon-to-photon ratio η10 must be between 0.05 and 100 (Planck: about 6.1).';
  if (!(p.neff >= 0.5 && p.neff <= 10)) return 'N_eff must be between 0.5 and 10 (the standard value is 3.044).';
  if (!(p.taun >= 600 && p.taun <= 1200)) return 'The neutron lifetime must be between 600 and 1200 s (measured: about 878 s).';
  for (const [k, v] of Object.entries(p.scale ?? {})) if (!(v > 0 && v < 1000)) return `The rate multiplier for ${k} must be a positive number.`;
  return null;
}

// ---------- Gauss-Legendre ----------
const glCache = new Map<number, { x: number[]; w: number[] }>();
function gl(n: number) {
  let r = glCache.get(n); if (r) return r;
  const x: number[] = [], w: number[] = [];
  for (let i = 0; i < n; i++) {
    let z = Math.cos(Math.PI * (i + 0.75) / (n + 0.5)), pp = 0;
    for (let it = 0; it < 100; it++) { let p1 = 1, p2 = 0; for (let j = 0; j < n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j + 1) * z * p2 - j * p3) / (j + 1); } pp = n * (z * p1 - p2) / (z * z - 1); const dz = p1 / pp; z -= dz; if (Math.abs(dz) < 1e-15) break; }
    x.push(z); w.push(2 / ((1 - z * z) * pp * pp));
  }
  r = { x, w }; glCache.set(n, r); return r;
}
/** Integral of f over [a, b] with an n-point Gauss-Legendre rule. */
function quad(f: (x: number) => number, a: number, b: number, n = 64): number {
  if (!(b > a)) return 0; const { x, w } = gl(n), m = 0.5 * (a + b), h = 0.5 * (b - a); let s = 0;
  for (let i = 0; i < n; i++) s += w[i] * f(m + h * x[i]);
  return s * h;
}
const ALPHA = 1 / 137.035999;
/** Coulomb (Fermi) factor for an electron (sign = +1) or positron (sign = -1) of total energy e in electron masses: x / (1 - exp(-x)), x = 2 pi alpha sign / beta. */
export const coulomb = (e: number, sign: 1 | -1) => { const b = Math.sqrt(Math.max(e * e - 1, 0)) / e, x = 2 * Math.PI * ALPHA * sign / Math.max(b, 1e-9); return Math.abs(x) < 1e-8 ? 1 : x / (1 - Math.exp(-x)); };
const fermi = (e: number, th: number) => { const v = e / th; return v > 700 ? 0 : 1 / (1 + Math.exp(v)); };

// ---------- thermodynamics of the photon-electron plasma ----------
/** Energy density, pressure of e+ e- (4 states) in MeV^4 at temperature T (MeV). */
function eePlasma(T: number): { rho: number; P: number } {
  const th = ME / T, n = 96, { x, w } = gl(n), top = 45; let r = 0, p = 0;
  for (let i = 0; i < n; i++) { const xx = 0.5 * top * (x[i] + 1), E = Math.sqrt(xx * xx + th * th), f = E > 700 ? 0 : 1 / (Math.exp(E) + 1); r += w[i] * xx * xx * E * f; p += w[i] * xx ** 4 / E * f; }
  const c = 4 / (2 * Math.PI * Math.PI) * 0.5 * top * Math.pow(T, 4);
  return { rho: c * r, P: c * p / 3 };
}

// ---------- the tables that depend only on temperature ----------
export type Table = {
  N: number; T9: Float64Array; T: Float64Array; Tnu: Float64Array; u: Float64Array; g: Float64Array;
  rhoPlasma: Float64Array; // photons + e+e- in MeV^4
  nGammaCm3: Float64Array; // photon number density per cm^3
  weakNP: Float64Array; weakPN: Float64Array; // unscaled by the lifetime: rate = this / (tau_n lambda0), in 1/s
  nuc: Float64Array[]; // lambda(T9) for each reaction
  lambda0: number;
};
const tables = new Map<number, Table>();
const lamNuc = (sets: number[][], T9: number) => { const t = Math.min(Math.max(T9, 0.005), 14), c1 = 1 / t, c2 = Math.pow(t, -1 / 3), c3 = Math.pow(t, 1 / 3), c4 = t, c5 = Math.pow(t, 5 / 3), c6 = Math.log(t); let s = 0; for (const a of sets) s += Math.exp(a[0] + a[1] * c1 + a[2] * c2 + a[3] * c3 + a[4] * c4 + a[5] * c5 + a[6] * c6); return s; };

/** Rates of n -> p and p -> n per unit 1/(tau_n lambda_0), from the Fermi theory with blocking factors; T and Tnu in MeV. */
export function weakRates(T: number, Tnu: number): { np: number; pn: number } {
  const th = T / ME, tv = Tnu / ME, q = QQ, fe = (e: number) => fermi(e, th), fn = (e: number) => fermi(e, tv), pe = (e: number) => Math.sqrt(Math.max(e * e - 1, 0));
  const span = Math.max(40 * th, 40 * tv, 5), n = 96;
  // n -> p: n e+ -> p nubar, n nu -> p e-, n -> p e- nubar
  const a1 = quad((e) => e * pe(e) * (e + q) ** 2 * fe(e) * (1 - fn(e + q)) * coulomb(e, -1), 1, 1 + 40 * th + 2, n);
  const a2 = quad((e) => e * pe(e) * (e - q) ** 2 * fn(e - q) * (1 - fe(e)) * coulomb(e, 1), q, q + 40 * tv + 2, n);
  const a3 = quad((e) => e * pe(e) * (q - e) ** 2 * (1 - fe(e)) * (1 - fn(q - e)) * coulomb(e, 1), 1, q, n);
  // p -> n: p e- -> n nu, p nubar -> n e+, p e- nubar -> n
  const b1 = quad((e) => e * pe(e) * (e - q) ** 2 * fe(e) * (1 - fn(e - q)) * coulomb(e, 1), q, q + 40 * th + 2, n);
  const b2 = quad((e) => e * pe(e) * (e + q) ** 2 * fn(e + q) * (1 - fe(e)) * coulomb(e, -1), 1, 1 + 40 * tv + 2, n);
  const b3 = quad((e) => e * pe(e) * (q - e) ** 2 * fe(e) * fn(q - e) * coulomb(e, 1), 1, q, n);
  void span; return { np: a1 + a2 + a3, pn: b1 + b2 + b3 };
}
/** The zero-temperature integral lambda_0 = integral from 1 to q of e sqrt(e^2 - 1) (q - e)^2 de (about 1.636), so that the free decay rate is 1 / tau_n. */
export const lambda0 = () => quad((e) => e * Math.sqrt(e * e - 1) * (QQ - e) ** 2 * coulomb(e, 1), 1, QQ, 128);

export function buildTable(N = 6000): Table {
  const hit = tables.get(N); if (hit) return hit;
  const T9 = new Float64Array(N + 1), T = new Float64Array(N + 1), Tnu = new Float64Array(N + 1), u = new Float64Array(N + 1), g = new Float64Array(N + 1), rho = new Float64Array(N + 1), ng = new Float64Array(N + 1);
  const wnp = new Float64Array(N + 1), wpn = new Float64Array(N + 1), nuc = REACTIONS.map(() => new Float64Array(N + 1));
  for (let i = 0; i <= N; i++) {
    T9[i] = T9_HI * Math.pow(T9_LO / T9_HI, i / N); T[i] = T9[i] * 1e9 * KB_MEV;
    const e = eePlasma(T[i]), rg = Math.PI ** 2 / 15 * Math.pow(T[i], 4), s = (4 / 3 * rg + e.rho + e.P) / T[i];
    g[i] = s / (2 * Math.PI ** 2 / 45 * Math.pow(T[i], 3)); Tnu[i] = T[i] * Math.cbrt(g[i] / G_INF); u[i] = -Math.log(T[i]) - Math.log(g[i]) / 3; rho[i] = rg + e.rho;
    ng[i] = 2 * 1.2020569031595942 / (Math.PI ** 2) * Math.pow(T[i] / HBARC_MEV_FM, 3) * 1e39;
    const w = weakRates(T[i], Tnu[i]); wnp[i] = w.np; wpn[i] = w.pn;
    REACTIONS.forEach((r, j) => { nuc[j][i] = lamNuc(r.sets, T9[i]); });
  }
  const t: Table = { N, T9, T, Tnu, u, g, rhoPlasma: rho, nGammaCm3: ng, weakNP: wnp, weakPN: wpn, nuc, lambda0: lambda0() };
  tables.set(N, t); return t;
}

/** Expansion rate in 1/s at grid point i. */
export const hubble = (tb: Table, i: number, neff: number) => {
  const rhoNu = neff * 7 / 8 * Math.PI ** 2 / 15 * Math.pow(tb.Tnu[i], 4);
  return Math.sqrt(8 * Math.PI * G_MEV / 3 * (tb.rhoPlasma[i] + rhoNu)) * MEV_TO_PER_S;
};

// ---------- the network ----------
type Rx = { re: number[]; d: [number, number][]; k: Float64Array; dk?: Float64Array };
export type BBNResult = {
  p: BBNInput; T9: number[]; t: number[]; Y: number[][]; X: number[][];
  Yp: number; DH: number; He3H: number; Li7H: number; Li7only: number; Be7only: number; XD: number;
  /** n/p ratio when T9 falls through 1 (weak freeze-out is over), and the temperature, time and n/p where 4He first reaches 1% by mass. */
  npAtT9of1: number; T9nuc: number; tNuc: number; npAtNuc: number;
};
function luFactor(A: Float64Array, n: number, piv: Int32Array) {
  for (let c = 0; c < n; c++) {
    let p = c, m = Math.abs(A[c * n + c]); for (let r = c + 1; r < n; r++) { const v = Math.abs(A[r * n + c]); if (v > m) { m = v; p = r; } }
    piv[c] = p; if (p !== c) for (let j = 0; j < n; j++) { const t = A[c * n + j]; A[c * n + j] = A[p * n + j]; A[p * n + j] = t; }
    for (let r = c + 1; r < n; r++) { const f = A[r * n + c] / A[c * n + c]; A[r * n + c] = f; for (let j = c + 1; j < n; j++) A[r * n + j] -= f * A[c * n + j]; }
  }
}
/** Solve with the factors from luFactor (row swaps are applied to b step by step). */
function luSolve2(A: Float64Array, n: number, piv: Int32Array, b: Float64Array) {
  for (let c = 0; c < n; c++) { const p = piv[c]; if (p !== c) { const t = b[c]; b[c] = b[p]; b[p] = t; } for (let r = c + 1; r < n; r++) b[r] -= A[r * n + c] * b[c]; }
  for (let i = n - 1; i >= 0; i--) { for (let j = i + 1; j < n; j++) b[i] -= A[i * n + j] * b[j]; b[i] /= A[i * n + i]; }
}

/** Run the network from T9 = 30 to T9 = 0.01. */
export function runBBN(inp: BBNInput): BBNResult {
  const N = inp.n ?? 6000, tb = buildTable(N), K = 1 / (inp.taun * tb.lambda0), scale = inp.scale ?? {}, nS = 8;
  // reactions: weak first, then the thermonuclear ones
  const rx: { re: number[]; d: [number, number][]; kv: Float64Array }[] = [];
  const kn = new Float64Array(N + 1), kp = new Float64Array(N + 1); for (let i = 0; i <= N; i++) { kn[i] = tb.weakNP[i] * K; kp[i] = tb.weakPN[i] * K; }
  rx.push({ re: [0], d: [[0, -1], [1, 1]], kv: kn }, { re: [1], d: [[1, -1], [0, 1]], kv: kp });
  const rho = new Float64Array(N + 1); for (let i = 0; i <= N; i++) rho[i] = inp.eta10 * 1e-10 * tb.nGammaCm3[i] * tb.g[i] / 2 * M_U_G;
  REACTIONS.forEach((r, j) => {
    const re = r.re.map((s) => KEY.indexOf(s)), pr = r.pr.map((s) => KEY.indexOf(s)), sc = scale[r.g] ?? 1, kv = new Float64Array(N + 1);
    for (let i = 0; i <= N; i++) kv[i] = tb.nuc[j][i] * sc * (re.length === 2 ? rho[i] : 1);
    const dd = new Map<number, number>(); re.forEach((s) => dd.set(s, (dd.get(s) ?? 0) - 1)); pr.forEach((s) => dd.set(s, (dd.get(s) ?? 0) + 1));
    rx.push({ re, d: [...dd.entries()].filter(([, v]) => v !== 0) as [number, number][], kv });
  });
  const nR = rx.length;
  const rate = (r: { re: number[] }, Y: Float64Array) => (r.re.length === 1 ? Y[r.re[0]] : r.re[0] === r.re[1] ? 0.5 * Y[r.re[0]] * Y[r.re[0]] : Y[r.re[0]] * Y[r.re[1]]);
  const F = (Y: Float64Array, kget: (j: number) => number, out: Float64Array) => { out.fill(0); for (let j = 0; j < nR; j++) { const r = rx[j], v = kget(j) * rate(r, Y); if (v !== 0) for (const [s, c] of r.d) out[s] += c * v; } };
  const Jac = (Y: Float64Array, i: number, J: Float64Array) => {
    J.fill(0);
    for (let j = 0; j < nR; j++) {
      const r = rx[j], k = r.kv[i]; if (k === 0) continue; const ds: [number, number][] = r.re.length === 1 ? [[r.re[0], 1]] : r.re[0] === r.re[1] ? [[r.re[0], Y[r.re[0]]]] : [[r.re[0], Y[r.re[1]]], [r.re[1], Y[r.re[0]]]];
      for (const [sp, dv] of ds) for (const [s, c] of r.d) J[s * nS + sp] += c * k * dv;
    }
  };
  // time and expansion
  const H = new Float64Array(N + 1), t = new Float64Array(N + 1); for (let i = 0; i <= N; i++) H[i] = hubble(tb, i, inp.neff);
  t[0] = 1 / (2 * H[0]); for (let i = 1; i <= N; i++) t[i] = t[i - 1] + 0.5 * (tb.u[i] - tb.u[i - 1]) * (1 / H[i] + 1 / H[i - 1]);
  // integrate in u = ln a (u increases as T falls); the derivative per u is F / H
  const Y = new Float64Array(nS), Tm = tb.T[0], xn = 1 / (1 + Math.exp(DELTA_NP / Tm)); Y[0] = xn; Y[1] = 1 - xn;
  const hist: Float64Array[] = [Float64Array.from(Y)];
  const gam = 1 + 1 / Math.SQRT2, J = new Float64Array(nS * nS), Am = new Float64Array(nS * nS), piv = new Int32Array(nS);
  const f0 = new Float64Array(nS), fu = new Float64Array(nS), f1 = new Float64Array(nS), k1 = new Float64Array(nS), k2 = new Float64Array(nS), Yt = new Float64Array(nS), b = new Float64Array(nS);
  for (let i = 0; i < N; i++) {
    const h = tb.u[i + 1] - tb.u[i];
    F(Y, (j) => rx[j].kv[i] / H[i], f0); Jac(Y, i, J); for (let a = 0; a < nS * nS; a++) J[a] /= H[i];
    // explicit u-dependence of the rates (their slope across the step), including the change of 1/H
    F(Y, (j) => (rx[j].kv[i + 1] / H[i + 1] - rx[j].kv[i] / H[i]) / h, fu);
    for (let a = 0; a < nS; a++) for (let c = 0; c < nS; c++) Am[a * nS + c] = (a === c ? 1 : 0) - gam * h * J[a * nS + c];
    luFactor(Am, nS, piv);
    for (let a = 0; a < nS; a++) b[a] = f0[a] + gam * h * fu[a]; luSolve2(Am, nS, piv, b); k1.set(b);
    for (let a = 0; a < nS; a++) Yt[a] = Y[a] + h * k1[a];
    F(Yt, (j) => rx[j].kv[i + 1] / H[i + 1], f1);
    for (let a = 0; a < nS; a++) b[a] = f1[a] - 2 * k1[a] - gam * h * fu[a]; luSolve2(Am, nS, piv, b); k2.set(b);
    for (let a = 0; a < nS; a++) { Y[a] = Math.max(0, Y[a] + 1.5 * h * k1[a] + 0.5 * h * k2[a]); }
    hist.push(Float64Array.from(Y));
  }
  const Yc = SPECIES.map((_, s) => hist.map((y) => y[s])), Xc = Yc.map((row, s) => row.map((v) => v * A_MASS[s]));
  const last = N, Yp1 = Yc[1][last], Ypf = Yc[1][last] > 0 ? Yc[1][last] : 1;
  let iT1 = 0; for (let i = 0; i <= N; i++) if (tb.T9[i] <= 1) { iT1 = i; break; }
  let inuc = N; for (let i = 0; i <= N; i++) if (Xc[5][i] >= 0.01) { inuc = i; break; }
  void Yp1;
  return {
    p: inp, T9: Array.from(tb.T9), t: Array.from(t), Y: Yc, X: Xc,
    Yp: 4 * Yc[5][last], DH: Yc[2][last] / Ypf, He3H: (Yc[4][last] + Yc[3][last]) / Ypf, Li7H: (Yc[6][last] + Yc[7][last]) / Ypf, Li7only: Yc[6][last] / Ypf, Be7only: Yc[7][last] / Ypf, XD: Xc[2][last],
    npAtT9of1: Yc[0][iT1] / Yc[1][iT1], T9nuc: tb.T9[inuc], tNuc: t[inuc], npAtNuc: Yc[0][inuc] / Yc[1][inuc],
  };
}

/** The n/p ratio in weak equilibrium, exp(-Q/T). */
export const npEquilibrium = (T9: number) => Math.exp(-DELTA_NP / (T9 * 1e9 * KB_MEV));
/** Neutron mass fraction that survives to the start of nucleosynthesis and ends up in 4He: the textbook estimate Yp = 2 (n/p) / (1 + n/p). */
export const yHeFromNp = (np: number) => 2 * np / (1 + np);
/** Free neutron decays: fraction left after t seconds. */
export const neutronSurvival = (t: number, taun: number) => Math.exp(-t / taun);

/** Rate groups the user can scale (names used in `scale`). */
export const RATE_GROUPS: { id: string; label: string }[] = [
  { id: 'npdg', label: 'n(p,γ)²H' }, { id: 'dpg', label: '²H(p,γ)³He' }, { id: 'ddn', label: '²H(d,n)³He' }, { id: 'ddp', label: '²H(d,p)³H' },
  { id: 'tdn', label: '³H(d,n)⁴He' }, { id: 'he3dp', label: '³He(d,p)⁴He' }, { id: 'he3np', label: '³He(n,p)³H' }, { id: 'he3ag', label: '³He(α,γ)⁷Be' },
  { id: 'tag', label: '³H(α,γ)⁷Li' }, { id: 'be7np', label: '⁷Be(n,p)⁷Li' }, { id: 'li7pa', label: '⁷Li(p,α)⁴He' },
];
