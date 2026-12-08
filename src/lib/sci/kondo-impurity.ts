// Kondo impurity: Hartree-Fock local moments of the Anderson model, Haldane's Kondo temperature, Schrieffer-Wolff exchange, slave-boson
// mean field for U = infinity, the resistivity minimum, and exact diagonalisation of an Anderson impurity on a short Wilson chain.
// Plain TypeScript, no DOM. Units: energies in any one unit (say meV or eV), hbar = k_B = 1. Gamma = pi rho V^2 (the hybridisation half-width).
import { lowest, toDense, symEig, type CSR } from './spin-chains.ts';

// ---------------------------------------------------------------- Hartree-Fock (Anderson 1961)
export type HF = { nUp: number; nDn: number; nd: number; moment: number; magnetic: boolean; iterations: number };
/** Self-consistent n_s = 1/2 - (1/pi) atan((eps_d + U n_-s - mu)/Gamma) for a wide flat band, mu = 0. Starts from a polarised guess, so a magnetic solution is found when it exists. */
export function hartreeFock(epsd: number, U: number, G: number): HF {
  const f = (n: number) => 0.5 - Math.atan((epsd + U * n) / G) / Math.PI;
  let a = 0.95, b = 0.05, it = 0;
  for (; it < 20000; it++) { const a2 = f(b), b2 = f(a), d = Math.max(Math.abs(a2 - a), Math.abs(b2 - b)); a = 0.7 * a + 0.3 * a2; b = 0.7 * b + 0.3 * b2; if (d < 1e-13) break; }
  const m = Math.abs(a - b) / 2;
  if (m < 1e-7) { let n = 0.5; for (let i = 0; i < 5000; i++) n = 0.5 * n + 0.5 * f(n); return { nUp: n, nDn: n, nd: 2 * n, moment: 0, magnetic: false, iterations: it }; }
  return { nUp: Math.max(a, b), nDn: Math.min(a, b), nd: a + b, moment: m, magnetic: true, iterations: it };
}
/** Anderson's phase boundary in closed form. The moment appears when U times the density of states at the Fermi level reaches 1, i.e. a^2 + Gamma^2 = U Gamma / pi with a = eps_d + U n.
 *  With x = U / (pi Gamma): a = sqrt(x - 1) Gamma, n = 1/2 - atan(a/Gamma)/pi and y = eps_d / U = a/(pi x Gamma) - n. For a given y this returns x (null outside -1 < y < 0). */
export function hfBoundary(y: number): number | null {
  if (!(y > -1 && y < 0)) return null;
  const yOf = (a: number) => a / (Math.PI * (1 + a * a)) - 0.5 + Math.atan(a) / Math.PI; // Gamma = 1, x = 1 + a^2
  let lo = -1e6, hi = 1e6; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (yOf(m) < y) lo = m; else hi = m; }
  const a = (lo + hi) / 2; return 1 + a * a;
}

// ---------------------------------------------------------------- Kondo scales
/** Schrieffer-Wolff exchange rho J (H = J S.s with s = (1/2) c+ sigma c) = (2 Gamma / pi) U / (|eps_d| (eps_d + U)); needs eps_d < 0 < eps_d + U. */
export function rhoJ(epsd: number, U: number, G: number): number | null {
  if (!(epsd < 0 && epsd + U > 0)) return null;
  return ((2 * G) / Math.PI) * U / (-epsd * (epsd + U));
}
/** Haldane's T_K = sqrt(U Gamma / 2) exp(pi eps_d (eps_d + U) / (2 Gamma U)); the alternative prefactor 0.2 sqrt(2 Gamma U) is also returned. */
export function haldaneTK(epsd: number, U: number, G: number): { haldane: number; alt: number; exponent: number } | null {
  if (!(epsd < 0 && epsd + U > 0 && G > 0 && U > 0)) return null;
  const ex = (Math.PI * epsd * (epsd + U)) / (2 * G * U), e = Math.exp(ex);
  return { haldane: Math.sqrt((U * G) / 2) * e, alt: 0.2 * Math.sqrt(2 * G * U) * e, exponent: ex };
}
/** Poor man's scaling (Anderson 1970): T_K = D exp(-1 / (rho J)). */
export const scalingTK = (D: number, rj: number) => D * Math.exp(-1 / rj);

// ---------------------------------------------------------------- slave bosons (Read-Newns), U = infinity, degeneracy N
export type SB = { epsF: number; width: number; TK: number; nf: number; r2: number; phi: number; D: number };
/** Mean-field U = infinity Anderson model: resonance at eps_f = |xi| cos(phi), width Delta~ = |xi| sin(phi) = Gamma r^2, nf = N phi / pi, r^2 = 1 - nf, |xi| = D exp(-pi (|eps_d| + eps_f)/(N Gamma)). */
export function slaveBoson(epsd: number, G: number, D: number, N = 2): SB | null {
  if (!(epsd < 0 && G > 0 && D > 0 && N >= 1)) return null;
  const xi = (phi: number) => (G * (1 - (N * phi) / Math.PI)) / Math.sin(phi);
  const res = (phi: number) => { const x = xi(phi); return Math.log(D / x) - (Math.PI * (-epsd + x * Math.cos(phi))) / (N * G); };
  let lo = 1e-9, hi = Math.PI / N - 1e-9; const flo = res(lo), fhi = res(hi);
  if (!(flo * fhi < 0)) return null; // no Kondo solution inside the band (level too shallow, or too wide a hybridisation)
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (res(m) * flo > 0) lo = m; else hi = m; }
  const phi = (lo + hi) / 2, x = xi(phi), nf = (N * phi) / Math.PI;
  return { epsF: x * Math.cos(phi), width: x * Math.sin(phi), TK: x, nf, r2: 1 - nf, phi, D };
}
/** Spectral function of the f level in the mean-field theory (per spin): r^2-weighted Lorentzian... here the f-level spectral density (1/pi) Delta~ / ((w - eps_f)^2 + Delta~^2). */
export const sbSpectrum = (s: SB, w: number) => (s.width / Math.PI) / ((w - s.epsF) ** 2 + s.width ** 2);

// ---------------------------------------------------------------- resistivity
/** Hamann (1967) interpolation for the impurity resistivity of spin S: (rhoM/2) [1 - ln(T/TK) / sqrt(ln^2(T/TK) + pi^2 S (S+1))]. */
export function hamann(T: number, TK: number, rhoM: number, S = 0.5): number {
  const l = Math.log(T / TK); return (rhoM / 2) * (1 - l / Math.sqrt(l * l + Math.PI * Math.PI * S * (S + 1)));
}
export type ResParams = { rho0: number; rhoM: number; TK: number; a: number; S: number };
export const resistivity = (T: number, p: ResParams) => p.rho0 + p.a * (T / p.TK) ** 5 + hamann(T, p.TK, p.rhoM, p.S);
/** Temperature of the resistivity minimum (the lowest minimum on a log grid, refined), or null if resistivity only rises. */
export function resistivityMinimum(p: ResParams): { T: number; rho: number } | null {
  const lo = p.TK * 1e-3, hi = p.TK * 1e3, n = 800; let best = -1, bv = Infinity;
  const ts = Array.from({ length: n + 1 }, (_, i) => lo * Math.pow(hi / lo, i / n)), rs = ts.map((t) => resistivity(t, p));
  rs.forEach((r, i) => { if (r < bv) { bv = r; best = i; } });
  if (best <= 0 || best >= n) return null;
  let a = ts[best - 1], b = ts[best + 1]; for (let i = 0; i < 80; i++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if (resistivity(m1, p) < resistivity(m2, p)) b = m2; else a = m1; }
  const T = (a + b) / 2; return { T, rho: resistivity(T, p) };
}

// ---------------------------------------------------------------- exact diagonalisation: impurity + Wilson chain
/** Wilson's chain hoppings for a flat band of half-width D: t_n, n = 0..count-1 (between bath sites n and n+1). */
export function wilsonHoppings(D: number, Lam: number, count: number): number[] {
  return Array.from({ length: count }, (_, n) => D * (1 + 1 / Lam) * (1 - Lam ** (-n - 1)) / (2 * Math.sqrt(1 - Lam ** (-2 * n - 1)) * Math.sqrt(1 - Lam ** (-2 * n - 3))) * Lam ** (-n / 2));
}
export type Chain = { n: number; eps: number[]; t: number[]; U: number }; // site 0 is the impurity, t[i] couples site i and i+1
export const MAX_SITES = 10, MAX_DENSE_SITES = 6;
export function makeChain(epsd: number, U: number, G: number, D: number, Lam: number, nBath: number): Chain {
  const t0 = Math.sqrt((2 * G * D) / Math.PI);
  return { n: nBath + 1, eps: [epsd, ...new Array(nBath).fill(0)], t: [t0, ...wilsonHoppings(D, Lam, Math.max(0, nBath - 1))], U };
}
export function validateChain(epsd: number, U: number, G: number, D: number, Lam: number, nBath: number): string {
  if (![epsd, U, G, D, Lam].every(Number.isFinite)) return 'Type a number in every box.';
  if (U < 0) return 'U must be 0 or more.'; if (G <= 0) return 'Gamma must be above 0.'; if (D <= 0) return 'The bandwidth D must be above 0.';
  if (Lam <= 1) return 'The discretisation Lambda must be above 1 (2 to 3 is usual).';
  if (!Number.isInteger(nBath) || nBath < 1) return 'Use at least 1 bath site.';
  if (nBath + 1 > MAX_SITES) return `Impurity plus bath is limited to ${MAX_SITES} sites in the browser.`;
  return '';
}
const pop = (x: number) => { let c = 0; while (x) { x &= x - 1; c++; } return c; };
const masks = (n: number, k: number) => { const out: number[] = []; for (let x = 0; x < 1 << n; x++) if (pop(x) === k) out.push(x); return out; };
export type Sector = { nu: number; nd: number; up: number[]; dn: number[]; dim: number };
export const sector = (n: number, nu: number, nd: number): Sector => { const up = masks(n, nu), dn = masks(n, nd); return { nu, nd, up, dn, dim: up.length * dn.length }; };
/** Sparse Hamiltonian in the sector (nu up, nd down). h is a field on the whole system (Zeeman h*(nu-nd)/2), mu a chemical potential. */
export function chainH(c: Chain, sec: Sector, mu = 0): CSR {
  const { up, dn } = sec, n = c.n, Dd = dn.length, dim = sec.dim, upIdx = new Map(up.map((m, i) => [m, i])), dnIdx = new Map(dn.map((m, i) => [m, i]));
  const diag = new Float64Array(dim), ptr = new Int32Array(dim + 1), cols: number[] = [], vals: number[] = [];
  for (let a = 0; a < up.length; a++) for (let b = 0; b < Dd; b++) {
    const r = a * Dd + b, mu_ = up[a], md = dn[b];
    let d = 0; for (let i = 0; i < n; i++) d += (c.eps[i] - mu) * (((mu_ >> i) & 1) + ((md >> i) & 1));
    d += c.U * (mu_ & md & 1);
    diag[r] = d;
    for (let i = 0; i < n - 1; i++) {
      const bit = (1 << i) | (1 << (i + 1)), tt = c.t[i];
      if (tt === 0) continue;
      const xu = mu_ & bit; if (xu === 1 << i || xu === 1 << (i + 1)) { cols.push(upIdx.get(mu_ ^ bit)! * Dd + b); vals.push(tt); }
      const xd = md & bit; if (xd === 1 << i || xd === 1 << (i + 1)) { cols.push(a * Dd + dnIdx.get(md ^ bit)!); vals.push(tt); }
    }
    ptr[r + 1] = cols.length;
  }
  let norm = 0; for (let r = 0; r < dim; r++) { let s = Math.abs(diag[r]); for (let k = ptr[r]; k < ptr[r + 1]; k++) s += Math.abs(vals[k]); norm = Math.max(norm, s); }
  return { n: dim, diag, ptr, col: Int32Array.from(cols), val: Float64Array.from(vals), norm };
}
export type EDResult = { E0: number; nd: number; double: number; momentSq: number; szCorr: number[]; sz1: number; gapS: number | null; dim: number; singlet: boolean; Eper: number; converged: boolean };
/** Ground state with N_e = number of sites (half filling) and Sz = 0 or 1/2, the lowest Sz+1 level for the spin gap, impurity occupation, double occupancy and Sz-Sz correlations from the impurity. */
export function groundState(c: Chain, seed = 1): EDResult {
  const n = c.n, nu = Math.ceil(n / 2), nd = Math.floor(n / 2), sec = sector(n, nu, nd), H = chainH(c, sec), low = lowest(H, 1, true, seed, 500), psi = low.vectors![0], Dd = sec.dn.length;
  let nimp = 0, dbl = 0; const cor = new Float64Array(n);
  for (let a = 0; a < sec.up.length; a++) for (let b = 0; b < Dd; b++) {
    const w = psi[a * Dd + b] ** 2, mu_ = sec.up[a], md = sec.dn[b];
    nimp += w * ((mu_ & 1) + (md & 1)); dbl += w * (mu_ & md & 1);
    const s0 = ((mu_ & 1) - (md & 1)) / 2;
    for (let j = 0; j < n; j++) cor[j] += w * s0 * ((((mu_ >> j) & 1) - ((md >> j) & 1)) / 2);
  }
  let gapS: number | null = null;
  if (nd >= 1) { const s2 = sector(n, nu + 1, nd - 1), l2 = lowest(chainH(c, s2), 1, false, seed, 500); gapS = l2.values[0] - low.values[0]; }
  const E0 = low.values[0];
  return { E0, nd: nimp, double: dbl, momentSq: 0.75 * (nimp - 2 * dbl), szCorr: Array.from(cor), sz1: cor[1] ?? 0, gapS, dim: sec.dim, singlet: gapS !== null && gapS > 1e-6 && nu === nd, Eper: E0 / n, converged: low.converged };
}
export type Thermo = { T: number[]; chiImp: number[]; sImp: number[]; TchiImp: number[] };
/** Full-spectrum thermodynamics (grand canonical, mu = 0): chi_imp and S_imp are this chain minus the same chain with the impurity switched to eps_d = 0, U = 0 (so the parity of the chain length drops out). chi = <Sz^2>/T. */
export function thermo(c: Chain, Ts: number[]): Thermo {
  if (c.n > MAX_DENSE_SITES) throw new Error(`The temperature curve needs a full spectrum: use ${MAX_DENSE_SITES - 1} bath sites or fewer.`);
  const bath: Chain = { ...c, eps: [0, ...c.eps.slice(1)], U: 0 }; // reference: the same chain with the impurity made non-interacting and put at the Fermi level
  const spec = (ch: Chain) => { const lv: { E: number; sz: number }[] = []; for (let nu = 0; nu <= ch.n; nu++) for (let nd = 0; nd <= ch.n; nd++) { const s = sector(ch.n, nu, nd); if (!s.dim) continue; const Hh = chainH(ch, s), ev = symEig(toDense(Hh), Hh.n, false).values; for (const e of ev) lv.push({ E: e, sz: (nu - nd) / 2 }); } return lv; };
  const calc = (lv: { E: number; sz: number }[], T: number) => { let e0 = Infinity; for (const l of lv) e0 = Math.min(e0, l.E); let Z = 0, E = 0, S2 = 0; for (const l of lv) { const w = Math.exp(-(l.E - e0) / T); Z += w; E += w * (l.E - e0); S2 += w * l.sz * l.sz; } return { chi: S2 / Z / T, S: Math.log(Z) + E / Z / T }; };
  const A = spec(c), B = spec(bath), chiImp: number[] = [], sImp: number[] = [];
  for (const T of Ts) { const a = calc(A, T), b = calc(B, T); chiImp.push(a.chi - b.chi); sImp.push(a.S - b.S); }
  return { T: Ts, chiImp, sImp, TchiImp: chiImp.map((x, i) => x * Ts[i]) };
}

export type Preset = { id: string; name: string; epsd: number; U: number; G: number; D: number; Lam: number; nBath: number; note: string };
export const PRESETS: Preset[] = [
  { id: 'sym', name: 'Symmetric Anderson impurity (Kondo regime)', epsd: -0.5, U: 1, G: 0.1, D: 5, Lam: 2, nBath: 5, note: 'eps_d = -U/2 with U = 10 Gamma: a stable local moment, Kondo temperature far below U.' },
  { id: 'weak', name: 'Weak interaction: no local moment', epsd: -0.5, U: 0.2, G: 0.3, D: 5, Lam: 2, nBath: 5, note: 'U below pi Gamma: Hartree-Fock has no moment and the level is just a resonance.' },
  { id: 'asym', name: 'Asymmetric level (mixed valence side)', epsd: -0.2, U: 1, G: 0.15, D: 5, Lam: 2, nBath: 5, note: 'The level sits closer to the Fermi energy: charge fluctuates and T_K grows.' },
  { id: 'big', name: 'Larger chain (ground state only, 10 sites)', epsd: -0.5, U: 1, G: 0.1, D: 5, Lam: 2, nBath: 9, note: 'Ten sites: ground-state quantities by Lanczos; the temperature curve needs 5 bath sites or fewer.' },
];
