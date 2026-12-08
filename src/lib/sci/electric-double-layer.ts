// #T2214 Electric double layer: pure maths, no DOM. SI units inside (m, V, C/m², F/m², J); concentrations in mol/L.
// Debye length, nonlinear Poisson-Boltzmann profile for any mixture of ions (first integral + RK4), Grahame equation,
// Gouy-Chapman-Stern capacitance, Debye-Hückel activity coefficients (limiting, extended, Davies), DLVO energy between
// plates or spheres with the critical coagulation concentration (Schulze-Hardy), and zeta potential to mobility
// (Smoluchowski, Hückel, Henry with Ohshima's formula).

export const E = 1.602176634e-19, KB = 1.380649e-23, NA = 6.02214076e23, EPS0 = 8.8541878188e-12;
export type Ion = { z: number; c: number }; // valence, mol/L

export const ionicStrength = (ions: Ion[]) => 0.5 * ions.reduce((s, i) => s + i.c * i.z * i.z, 0);
/** Number density (1/m³) from mol/L. */
export const nOf = (c: number) => c * 1000 * NA;
/** Inverse Debye length κ (1/m). */
export function kappa(ions: Ion[], T: number, epsR: number): number {
  return Math.sqrt((E * E * ions.reduce((s, i) => s + nOf(i.c) * i.z * i.z, 0)) / (EPS0 * epsR * KB * T));
}
/** Bjerrum length e²/(4π ε kT) (m): the distance at which two unit charges interact with energy kT. */
export const bjerrum = (T: number, epsR: number) => (E * E) / (4 * Math.PI * EPS0 * epsR * KB * T);
export const debyeLength = (ions: Ion[], T: number, epsR: number) => 1 / kappa(ions, T, epsR);
/** Electroneutral salt from cation/anion valences and the salt concentration. */
export function salt(zp: number, zm: number, c: number): Ion[] { return [{ z: zp, c: c * Math.abs(zm) }, { z: -Math.abs(zm), c: c * zp }]; }

/** Field squared (V²/m²) at potential psi from the PB first integral: (dψ/dx)² = (2kT/ε) Σ n_i (e^(−z_i eψ/kT) − 1). */
export function fieldSq(ions: Ion[], T: number, epsR: number, psi: number): number {
  const y = (E * psi) / (KB * T);
  return Math.max(0, ((2 * KB * T) / (EPS0 * epsR)) * ions.reduce((s, i) => s + nOf(i.c) * Math.expm1(-i.z * y), 0));
}
/** Grahame equation: diffuse-layer charge (C/m²) for diffuse potential psi (V). */
export const grahame = (ions: Ion[], T: number, epsR: number, psi: number) => Math.sign(psi) * EPS0 * epsR * Math.sqrt(fieldSq(ions, T, epsR, psi));
/** Closed form for a z:z electrolyte: σ = sqrt(8 ε kT n) sinh(z e ψ / 2kT). */
export const grahameZZ = (z: number, c: number, T: number, epsR: number, psi: number) => Math.sqrt(8 * EPS0 * epsR * KB * T * nOf(c)) * Math.sinh((z * E * psi) / (2 * KB * T));
/** Diffuse-layer differential capacitance dσ/dψ (F/m²). */
export function diffuseCap(ions: Ion[], T: number, epsR: number, psi: number): number {
  const h = Math.max(1e-7, Math.abs(psi) * 1e-5);
  if (Math.abs(psi) < 1e-6) return EPS0 * epsR * kappa(ions, T, epsR);
  return (grahame(ions, T, epsR, psi + h) - grahame(ions, T, epsR, psi - h)) / (2 * h);
}
function bisect(f: (x: number) => number, a: number, b: number): number {
  let fa = f(a); for (let k = 0; k < 200; k++) { const m = (a + b) / 2, fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; if (Math.abs(b - a) < 1e-15) break; } return (a + b) / 2;
}
/** Diffuse potential that carries charge sigma (C/m²). */
export function psiFromSigma(ions: Ion[], T: number, epsR: number, sigma: number): number {
  if (sigma === 0) return 0;
  let hi = 0.05; while (Math.abs(grahame(ions, T, epsR, Math.sign(sigma) * hi)) < Math.abs(sigma) && hi < 5) hi *= 2;
  return Math.sign(sigma) * bisect((p) => Math.abs(grahame(ions, T, epsR, Math.sign(sigma) * p)) - Math.abs(sigma), 0, hi);
}

export type Stern = { psi0: number; psiD: number; sigma: number; cH: number; cD: number; cTot: number };
/** Gouy-Chapman-Stern: given the surface potential psi0 (mode 'psi') or the surface charge (mode 'sigma'), and C_H (F/m², Infinity = no Stern layer). */
export function stern(ions: Ion[], T: number, epsR: number, cH: number, mode: 'psi' | 'sigma', value: number): Stern {
  let psiD: number, sigma: number, psi0: number;
  if (mode === 'sigma') { sigma = value; psiD = psiFromSigma(ions, T, epsR, sigma); psi0 = psiD + (Number.isFinite(cH) ? sigma / cH : 0); }
  else {
    psi0 = value;
    if (!Number.isFinite(cH) || psi0 === 0) psiD = psi0;
    else psiD = Math.sign(psi0) * bisect((p) => p + grahame(ions, T, epsR, Math.sign(psi0) * p) * Math.sign(psi0) / cH - Math.abs(psi0), 0, Math.abs(psi0));
    sigma = grahame(ions, T, epsR, psiD);
  }
  const cD = diffuseCap(ions, T, epsR, psiD), cTot = Number.isFinite(cH) ? 1 / (1 / cH + 1 / cD) : cD;
  return { psi0, psiD, sigma, cH, cD, cTot };
}

/** Nonlinear PB potential profile ψ(x) from the outer Helmholtz plane (x = 0, ψ = psiD), RK4 on dψ/dx = −sign(ψ)|E(ψ)|. */
export function profile(ions: Ion[], T: number, epsR: number, psiD: number, xMax: number, n = 400): { x: number[]; psi: number[] } {
  const s = Math.sign(psiD), F = (p: number) => (p * s <= 0 ? 0 : -s * Math.sqrt(fieldSq(ions, T, epsR, p)));
  const x = [0], psi = [psiD], h = xMax / n; let p = psiD;
  for (let k = 1; k <= n; k++) {
    // a few RK4 substeps per output point keep the steep start accurate
    for (let j = 0; j < 8; j++) { const hh = h / 8, k1 = F(p), k2 = F(p + (hh / 2) * k1), k3 = F(p + (hh / 2) * k2), k4 = F(p + hh * k3); p += (hh / 6) * (k1 + 2 * k2 + 2 * k3 + k4); if (p * s < 0) p = 0; }
    x.push(k * h); psi.push(p);
  }
  return { x, psi };
}
/** Gouy-Chapman closed form for z:z: tanh(zy/4) = tanh(zy0/4) e^(−κx). */
export const gouyChapmanZZ = (z: number, T: number, psi0: number, kap: number, x: number) => ((4 * KB * T) / (z * E)) * Math.atanh(Math.tanh((z * E * psi0) / (4 * KB * T)) * Math.exp(-kap * x));
/** Local concentration of each ion (mol/L) at potential psi: Boltzmann factor. */
export const localConc = (ions: Ion[], T: number, psi: number) => ions.map((i) => i.c * Math.exp((-i.z * E * psi) / (KB * T)));

// ---------------------------------------------------------------- activity coefficients
/** Debye-Hückel A (log10, per sqrt(mol/L)) and B (1/Å per sqrt(mol/L)) from T and the solvent permittivity. */
export function dhAB(T: number, epsR: number): { A: number; B: number } {
  const eps = EPS0 * epsR, k1 = Math.sqrt((2000 * NA * E * E) / (eps * KB * T)); // κ = k1 sqrt(I)
  return { A: (E * E * k1) / (8 * Math.PI * eps * KB * T * Math.LN10), B: k1 * 1e-10 };
}
export type DH = 'limiting' | 'extended' | 'davies';
/** log10 of the activity coefficient for |z| (single ion) or |z+ z−| (mean), ion size a in Å for the extended law. */
export function logGamma(kind: DH, zz: number, I: number, T: number, epsR: number, aA = 4): number {
  const { A, B } = dhAB(T, epsR), s = Math.sqrt(I);
  if (kind === 'limiting') return -A * zz * s;
  if (kind === 'extended') return (-A * zz * s) / (1 + B * aA * s);
  return -A * zz * (s / (1 + s) - 0.3 * I);
}

// ---------------------------------------------------------------- DLVO (symmetric z:z, weak overlap, constant potential)
export type Geo = 'plates' | 'spheres';
export type DLVO = { z: number; c: number; T: number; epsR: number; psi0: number; A: number; R: number; geo: Geo };
const Gam = (p: DLVO) => Math.tanh((p.z * E * p.psi0) / (4 * KB * p.T));
export const kappaZZ = (p: DLVO) => kappa([{ z: p.z, c: p.c }, { z: -p.z, c: p.c }], p.T, p.epsR);
/** Interaction energy at separation D (m): J/m² for plates, J for two equal spheres of radius R (Derjaguin). */
export function dlvoParts(p: DLVO, D: number): { dl: number; vdw: number; total: number } {
  const k = kappaZZ(p), n = nOf(p.c), g = Gam(p);
  const dl = p.geo === 'plates' ? ((64 * n * KB * p.T * g * g) / k) * Math.exp(-k * D) : ((64 * Math.PI * KB * p.T * p.R * n * g * g) / (k * k)) * Math.exp(-k * D);
  const vdw = p.geo === 'plates' ? -p.A / (12 * Math.PI * D * D) : (-p.A * p.R) / (12 * D);
  return { dl, vdw, total: dl + vdw };
}
/** Barrier (max) and secondary minimum, in the units of dlvoParts, on a log grid from 0.2 nm. */
export function dlvoFeatures(p: DLVO): { barrier: number; dBarrier: number; secMin: number; dSecMin: number } {
  const k = kappaZZ(p), lo = 2e-10, hi = Math.max(30 / k, 50e-9), N = 1500;
  let barrier = -Infinity, dBarrier = NaN, secMin = 0, dSecMin = NaN;
  const D = Array.from({ length: N }, (_, i) => lo * (hi / lo) ** (i / (N - 1))), W = D.map((d) => dlvoParts(p, d).total);
  for (let i = 1; i < N - 1; i++) {
    if (W[i] > W[i - 1] && W[i] >= W[i + 1] && W[i] > barrier) { barrier = W[i]; dBarrier = D[i]; }
    if (W[i] < W[i - 1] && W[i] <= W[i + 1] && Number.isFinite(dBarrier) && D[i] > dBarrier && W[i] < secMin) { secMin = W[i]; dSecMin = D[i]; }
  }
  if (!Number.isFinite(barrier)) barrier = NaN;
  return { barrier, dBarrier, secMin, dSecMin };
}
/** Critical coagulation concentration (mol/L) where the barrier just vanishes (W = 0 and W' = 0). Plates: κD = 2; spheres: κD = 1. */
export function ccc(z: number, T: number, epsR: number, psi0: number, A: number, geo: Geo): number {
  const eps = EPS0 * epsR, kT = KB * T, g = Math.tanh((z * E * psi0) / (4 * kT));
  const k = geo === 'plates' ? (1536 * Math.PI * eps * kT * kT * g * g) / (Math.E * Math.E * A * z * z * E * E) : (384 * Math.PI * eps * kT * kT * g * g) / (Math.E * A * z * z * E * E);
  const n = (eps * kT * k * k) / (2 * z * z * E * E);
  return n / (1000 * NA);
}

// ---------------------------------------------------------------- electrophoresis
/** Ohshima's (1994) closed form for Henry's function: f = 1 + 1 / (2 (1 + δ)³), δ = 2.5 / (κa (1 + 2 e^(−κa))). Runs from 1 (Hückel) to 1.5 (Smoluchowski). */
export const henryF = (ka: number) => { const d = 2.5 / (ka * (1 + 2 * Math.exp(-ka))); return 1 + 1 / (2 * (1 + d) ** 3); };
/** Electrophoretic mobility (m²/(V s)) = (2 ε ζ / 3 η) f, with f = 1.5 (Smoluchowski), 1 (Hückel) or Henry's f(κa). */
export function mobility(zeta: number, epsR: number, eta: number, f: number): number { return ((2 * EPS0 * epsR * zeta) / (3 * eta)) * f; }
export const zetaFromMobility = (mu: number, epsR: number, eta: number, f: number) => (3 * eta * mu) / (2 * EPS0 * epsR * f);
