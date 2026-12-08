// #T1747 Radiation processes: photon spectra from a distribution of relativistic electrons or protons. Plain TypeScript,
// no DOM, cgs units (energies in erg unless a name says eV). Particle energies are total energies for electrons and
// kinetic energies for protons.
//
// Synchrotron: Rybicki and Lightman (1979) eq. 6.17 with the exact kernel F(x) = x int_x^inf K_5/3, averaged over an
// isotropic pitch-angle distribution, plus the self-absorption coefficient of R&L eq. 6.50 for a uniform sphere
// (Gould 1979). Inverse Compton: the isotropic Klein-Nishina kernel of Blumenthal and Gould (1970, Rev. Mod. Phys. 42, 237).
// Bremsstrahlung: Blumenthal and Gould (1970) eq. 3.2 for unscreened electron-ion and electron-electron collisions.
// Pion decay: Kelner, Aharonian and Bugayov (2006, Phys. Rev. D 74, 034018) above 100 GeV and the delta-function
// approximation of Aharonian and Atoyan (2000, A&A 362, 937) below.
export const E_CH = 4.803204712570263e-10, ME = 9.1093837015e-28, C = 2.99792458e10, H = 6.62607015e-27, KB = 1.380649e-16, EV = 1.602176634e-12;
export const MEC2 = ME * C * C, SIGMA_T = 6.6524587321e-25, R0 = 2.8179403262e-13, ALPHA_F = 1 / 137.035999084, MPC2 = 1.50327761598e-3, MPIC2 = 2.1625e-4 /* pi0 */;
export const SIGMA_SB = 5.670374419e-5, ARAD = 7.5657233e-15, PC = 3.0856775814913673e18;

// ------------------------------------------------------------------ particle distributions

export type Shape = 'pl' | 'cut' | 'bpl' | 'logpar';
export interface Dist {
  shape: Shape; index: number;
  /** 'cut': exponential cutoff energy; 'bpl': break energy (erg). */
  Ec?: number; index2?: number; curv?: number;
  Emin: number; Emax: number;
  /** total energy of the particles between Emin and Emax, erg */
  W: number;
}
export interface Grid { E: Float64Array; N: Float64Array; dlnE: number }
export function shapeOf(d: Dist, E: number): number {
  const GEV = 1.602176634e-3, e0 = d.Ec ?? GEV;
  switch (d.shape) {
    case 'pl': return (E / GEV) ** -d.index;
    case 'cut': return (E / GEV) ** -d.index * Math.exp(-E / d.Ec!);
    case 'bpl': return E < d.Ec! ? (E / d.Ec!) ** -d.index : (E / d.Ec!) ** -(d.index2 ?? d.index + 1);
    case 'logpar': return (E / e0) ** -(d.index + (d.curv ?? 0) * Math.log10(E / e0));
  }
}
/** dN/dE on a log grid, scaled so that the energy between Emin and Emax is W. */
export function distGrid(d: Dist, perDecade = 14): Grid {
  const n = Math.max(8, Math.ceil(Math.log10(d.Emax / d.Emin) * perDecade) + 1), dln = Math.log(d.Emax / d.Emin) / (n - 1);
  const E = new Float64Array(n), N = new Float64Array(n);
  let w = 0;
  for (let i = 0; i < n; i++) { E[i] = d.Emin * Math.exp(i * dln); N[i] = shapeOf(d, E[i]); const f = N[i] * E[i] * E[i]; w += f * dln * (i === 0 || i === n - 1 ? 0.5 : 1); }
  const k = d.W / w;
  for (let i = 0; i < n; i++) N[i] *= k;
  return { E, N, dlnE: dln };
}
/** Number of particles in each grid bin (trapezoid weights in ln E). */
export const binWeights = (g: Grid) => Float64Array.from(g.E, (E, i) => g.N[i] * E * g.dlnE * (i === 0 || i === g.E.length - 1 ? 0.5 : 1));

// ------------------------------------------------------------------ synchrotron

const FX_LO = 1e-9, FX_HI = 80, FX_N = 600;
let FTAB: Float64Array | null = null, GTAB: Float64Array | null = null;
/** F(x) = x int_x^inf K_5/3(t) dt = x int_0^inf cosh(5u/3) exp(-x cosh u) / cosh u du (trapezoid: spectrally accurate here). */
export function synF(x: number): number {
  if (!(x > 0)) return 0;
  if (x > 700) return 0;
  const du = 0.01; let s = 0.5 * Math.exp(-x); // the u = 0 term has weight 1/2
  for (let k = 1; k < 4000; k++) {
    const u = k * du, cu = Math.cosh(u), a = x * cu;
    if (a > 745) break;
    s += Math.cosh(5 * u / 3) * Math.exp(-a) / cu;
  }
  return x * s * du;
}
function tables() {
  if (FTAB) return;
  FTAB = new Float64Array(FX_N); GTAB = new Float64Array(FX_N);
  for (let i = 0; i < FX_N; i++) FTAB[i] = synF(FX_LO * Math.pow(FX_HI / FX_LO, i / (FX_N - 1)));
  // angle-averaged kernel G(x) = (1/2) int_0^pi sin^2(a) F(x / sin a) da, by 64-point Gauss-Legendre on [0, pi/2] doubled
  const { x, w } = gaussLegendre(64);
  for (let i = 0; i < FX_N; i++) {
    const X = FX_LO * Math.pow(FX_HI / FX_LO, i / (FX_N - 1)); let s = 0;
    for (let k = 0; k < x.length; k++) { const a = (x[k] + 1) * Math.PI / 4, sa = Math.sin(a); s += w[k] * sa * sa * fAt(X / sa); }
    GTAB[i] = s * Math.PI / 4; // (1/2)*2*(pi/4)
  }
}
function lerpLog(tab: Float64Array, x: number): number {
  if (x >= FX_HI) return 0;
  const t = Math.log(x / FX_LO) / Math.log(FX_HI / FX_LO) * (FX_N - 1);
  if (t <= 0) return tab[0] * Math.pow(x / FX_LO, 1 / 3);
  const i = Math.floor(t), f = t - i, a = tab[i], b = tab[Math.min(i + 1, FX_N - 1)];
  return a > 0 && b > 0 ? Math.exp(Math.log(a) * (1 - f) + Math.log(b) * f) : a * (1 - f) + b * f;
}
const fAt = (x: number) => lerpLog(FTAB!, x);
export const synG = (x: number) => { tables(); return lerpLog(GTAB!, x); };
export const synFtab = (x: number) => { tables(); return fAt(x); };
function gaussLegendre(n: number) {
  const x: number[] = [], w: number[] = [];
  for (let i = 0; i < n; i++) {
    let z = Math.cos(Math.PI * (i + 0.75) / (n + 0.5)), pp = 1;
    for (let it = 0; it < 100; it++) { let p1 = 1, p2 = 0; for (let j = 0; j < n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j + 1) * z * p2 - j * p3) / (j + 1); } pp = n * (z * p1 - p2) / (z * z - 1); const dz = p1 / pp; z -= dz; if (Math.abs(dz) < 1e-15) break; }
    x.push(z); w.push(2 / ((1 - z * z) * pp * pp));
  }
  return { x, w };
}
/** Cyclotron-based frequency scale: nu_c(gamma) = 3 e B gamma^2 / (4 pi m c) for 90 degree pitch angle. */
export const nuCrit = (gamma: number, B: number) => 3 * E_CH * B * gamma * gamma / (4 * Math.PI * ME * C);

/** Power per unit frequency from an electron of energy E (erg), pitch-angle averaged: erg/s/Hz. */
export function synPower(nu: number, E: number, B: number): number {
  const g = E / MEC2; return (Math.sqrt(3) * E_CH ** 3 * B / MEC2) * synG(nu / nuCrit(g, B));
}
/** L_nu (erg/s/Hz) of a population of electrons; also the absorption coefficient (1/cm) for a source of the given volume. */
export function synchrotron(g: Grid, B: number, nu: number[], volume = 0): { Lnu: Float64Array; alpha: Float64Array } {
  tables();
  const w = binWeights(g), n = g.E.length, Lnu = new Float64Array(nu.length), alpha = new Float64Array(nu.length);
  // derivative of the density per unit energy n(E) = N / V, for the absorption integral: E^2 d/dE(n/E^2) = n' - 2 n/E
  const dN = new Float64Array(n);
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); dN[i] = (Math.log(g.N[b]) - Math.log(g.N[a])) / (Math.log(g.E[b]) - Math.log(g.E[a])); }
  nu.forEach((v, k) => {
    let s = 0, ab = 0;
    for (let i = 0; i < n; i++) {
      const gam = g.E[i] / MEC2, x = v / nuCrit(gam, B); if (x > FX_HI) continue;
      const P = (Math.sqrt(3) * E_CH ** 3 * B / MEC2) * lerpLog(GTAB!, x);
      s += w[i] * P;
      // self-absorption (R&L 6.50): alpha = -(c^2 / 8 pi nu^2) int P E^2 d/dE(n/E^2) dE, with E^2 d/dE(n/E^2) = (n/E)(dln n/dln E - 2)
      if (volume > 0) ab += -(C * C / (8 * Math.PI * v * v)) * (g.N[i] / volume) * (dN[i] - 2) * P * g.dlnE * (i === 0 || i === n - 1 ? 0.5 : 1);
    }
    Lnu[k] = s; alpha[k] = ab;
  });
  return { Lnu, alpha };
}
/** Factor by which self-absorption reduces the emission of a uniform sphere of radius R (Gould 1979); tau is the central optical depth 2 alpha R. */
export function sphereEscape(tau: number): number {
  if (!(tau > 1e-4)) return 1 - 3 * Math.max(tau, 0) / 8;
  return (3 / tau) * (0.5 + Math.exp(-tau) / tau - (1 - Math.exp(-tau)) / (tau * tau));
}

// ------------------------------------------------------------------ photon fields and inverse Compton

export interface Field { eps: Float64Array; n: Float64Array } // eps = h nu / (m c^2), n = photons per cm^3 per unit eps
export function blackbodyField(T: number, scale = 1, n = 120): Field {
  const lo = 1e-4 * KB * T / MEC2, hi = 40 * KB * T / MEC2, eps = new Float64Array(n), d = new Float64Array(n);
  for (let i = 0; i < n; i++) { const e = lo * Math.pow(hi / lo, i / (n - 1)); eps[i] = e; d[i] = scale * 8 * Math.PI * (ME * C / H) ** 3 * e * e / Math.expm1(e * MEC2 / (KB * T)); }
  return { eps, n: d };
}
export function energyDensity(f: Field): number {
  let u = 0; for (let i = 1; i < f.eps.length; i++) u += 0.5 * (f.n[i] * f.eps[i] * f.eps[i] + f.n[i - 1] * f.eps[i - 1] * f.eps[i - 1]) * Math.log(f.eps[i] / f.eps[i - 1]);
  return u * MEC2;
}
/** Photon field inside a uniform sphere from its own synchrotron L_nu (erg/s/Hz at frequencies nu): u_nu = 9 L_nu / (16 pi R^2 c). */
export function selfField(nu: number[], Lnu: ArrayLike<number>, R: number): Field {
  const eps = Float64Array.from(nu, (v) => H * v / MEC2), n = new Float64Array(nu.length);
  nu.forEach((v, i) => { const u = 9 * Lnu[i] / (16 * Math.PI * R * R * C); n[i] = (u / (H * v)) * (MEC2 / H); });
  return { eps, n };
}
const kn = (q: number, G: number) => 2 * q * Math.log(q) + (1 + 2 * q) * (1 - q) + 0.5 * (G * q) ** 2 / (1 + G * q) * (1 - q);
/** nu L_nu (erg/s) at scattered photon energies E1 (in m c^2) from electrons g scattering the isotropic field f. */
export function inverseCompton(g: Grid, f: Field, E1: ArrayLike<number>): Float64Array {
  const w = binWeights(g), n = g.E.length, m = f.eps.length, out = new Float64Array(E1.length);
  const dle = Math.log(f.eps[m - 1] / f.eps[0]) / (m - 1);
  E1.forEach((e1, k) => {
    let s = 0;
    for (let i = 0; i < n; i++) {
      const gam = g.E[i] / MEC2; if (!(gam > 1) || e1 >= gam) continue;
      let acc = 0;
      for (let j = 0; j < m; j++) {
        const e = f.eps[j], G = 4 * e * gam, q = e1 / (G * (gam - e1));
        if (q > 1 || q < 1 / (4 * gam * gam)) continue;
        acc += f.n[j] * kn(q, G) * (j === 0 || j === m - 1 ? 0.5 : 1);
      }
      s += w[i] * (2 * Math.PI * R0 * R0 * C / (gam * gam)) * acc * dle;
    }
    out[k] = MEC2 * e1 * e1 * s;
  });
  return out;
}

// ------------------------------------------------------------------ bremsstrahlung

/** nu L_nu (erg/s) at photon energies k (erg) for electrons in gas of density nGas (hydrogen nuclei per cm^3); he = true adds 10 % helium. */
export function bremsstrahlung(g: Grid, nGas: number, k: ArrayLike<number>, he = false): Float64Array {
  const w = binWeights(g), n = g.E.length, out = new Float64Array(k.length), zz = 2 + (he ? 0.1 * 6 : 0);
  Array.from(k).forEach((kk, j) => {
    let s = 0;
    for (let i = 0; i < n; i++) {
      const E0 = g.E[i], E = E0 - kk; if (!(E > MEC2)) continue;
      const phi = (1 + (E / E0) ** 2 - (2 / 3) * E / E0) * (Math.log(2 * E0 * E / (MEC2 * kk)) - 0.5);
      if (phi > 0) s += w[i] * 4 * ALPHA_F * R0 * R0 / kk * phi;
    }
    out[j] = kk * kk * C * nGas * zz * s;
  });
  return out;
}

// ------------------------------------------------------------------ pion decay (proton-proton)

const MB = 1e-27, E_TH = 1.2179 * 1.602176634e-3; // erg, total-energy threshold of p p -> p p pi0
/** KAB06 gamma-ray spectrum per interaction: F(x, E_p) with x = E_gamma / E_p; Ep in TeV. */
export function kabF(x: number, EpTeV: number): number {
  if (!(x > 1e-3 && x < 1)) return 0;
  const L = Math.log(EpTeV), B = 1.3 + 0.14 * L + 0.011 * L * L, beta = 1 / (1.79 + 0.11 * L + 0.008 * L * L), k = 1 / (0.801 + 0.049 * L + 0.014 * L * L);
  const xb = Math.pow(x, beta), lx = Math.log(x);
  const A = (1 - xb) / (1 + k * xb * (1 - xb));
  const v = B * lx / x * A ** 4 * (1 / lx - 4 * beta * xb / (1 - xb) - 4 * k * beta * xb * (1 - 2 * xb) / (1 + k * xb * (1 - xb)));
  return v > 0 ? v : 0;
}
/** Inelastic pp cross section in cm^2 (KAB06 above 0.1 TeV, 30 (0.95 + 0.06 ln T/GeV) mb below), with a threshold factor. */
export function sigmaPP(Tp: number): number {
  const Ep = Tp + MPC2, th = (1 - (E_TH / Ep) ** 4) ** 2;
  if (!(Ep > E_TH)) return 0;
  const L = Math.log(Ep / (1.602176634)); // Ep in erg; 1 TeV = 1.602176634 erg
  if (Ep >= 0.1 * 1.602176634) return (34.3 + 1.88 * L + 0.25 * L * L) * MB * th;
  return 30 * (0.95 + 0.06 * Math.log(Math.max(Tp / 1.602176634e-3, 1))) * MB * th;
}
export const KPI = 0.17;
/** nu L_nu (erg/s) at photon energies E (erg) from protons g (kinetic energies) hitting gas of nGas hydrogen atoms per cm^3. */
export function pionDecay(g: Grid, nGas: number, E: ArrayLike<number>, nuclear = 1): Float64Array {
  const w = binWeights(g), n = g.E.length, out = new Float64Array(E.length), TeV = 1.602176634;
  Array.from(E).forEach((Eg, k) => {
    let s = 0;
    for (let i = 0; i < n; i++) {
      const Tp = g.E[i], Ep = Tp + MPC2; if (Ep < E_TH) continue;
      const sig = sigmaPP(Tp); let ker = 0;
      if (Ep >= 0.1 * TeV) ker = kabF(Eg / Ep, Ep / TeV) / Ep;
      else {
        const Epi = MPIC2 + KPI * Tp, pp = Math.sqrt(Math.max(0, Epi * Epi - MPIC2 * MPIC2)), lo = 0.5 * (Epi - pp), hi = 0.5 * (Epi + pp);
        if (pp > 0 && Eg >= lo && Eg <= hi) ker = 2 / (hi - lo);
      }
      s += w[i] * sig * ker;
    }
    out[k] = Eg * Eg * C * nGas * nuclear * s;
  });
  return out;
}

// ------------------------------------------------------------------ the whole spectrum

export interface Params {
  el?: Dist; pr?: Dist;
  B: number;                // gauss
  R: number;                // blob radius, cm (SSC and self-absorption)
  delta: number; z: number; // Doppler factor and redshift
  D: number;                // luminosity distance, cm (0: report luminosities only)
  syn: boolean; ssa: boolean;
  cmb: boolean; bbT: number; bbU: number; ssc: boolean; // inverse Compton targets (bbU in erg/cm^3, 0 = off)
  brems: boolean; pion: boolean;
  nGas: number; he: boolean; nuclear: number;
  eMin: number; eMax: number; perDecade: number;        // photon energy range in eV
}
export interface Component { name: string; nuLnu: Float64Array }
export interface Result { eV: number[]; comps: Component[]; total: Float64Array; el?: Grid; pr?: Grid; synThick?: Float64Array; tauSSA?: Float64Array }
/** nu L_nu in the source frame (erg/s) for each requested process; energies in eV in the source frame. */
export function sed(p: Params): Result {
  const nPts = Math.max(8, Math.round(Math.log10(p.eMax / p.eMin) * p.perDecade) + 1);
  const eV = Array.from({ length: nPts }, (_, i) => p.eMin * Math.pow(p.eMax / p.eMin, i / (nPts - 1)));
  const E = eV.map((e) => e * EV), nu = E.map((e) => e / H), comps: Component[] = [];
  const el = p.el ? distGrid(p.el, 14) : undefined, pr = p.pr ? distGrid(p.pr, 14) : undefined;
  let synL: Float64Array | undefined, tau: Float64Array | undefined;
  if (el && (p.syn || p.ssc)) {
    const V = (4 / 3) * Math.PI * p.R ** 3, s = synchrotron(el, p.B, nu, p.ssa && p.R > 0 ? V : 0);
    synL = Float64Array.from(s.Lnu);
    if (p.ssa && p.R > 0) { tau = Float64Array.from(s.alpha, (a) => 2 * a * p.R); synL = Float64Array.from(synL, (l, i) => l * sphereEscape(tau![i])); }
    if (p.syn) comps.push({ name: 'Synchrotron', nuLnu: Float64Array.from(synL, (l, i) => l * nu[i]) });
  }
  if (el) {
    const e1 = E.map((e) => e / MEC2), add = (name: string, f: Field) => comps.push({ name, nuLnu: inverseCompton(el, f, e1) });
    if (p.cmb) add('Inverse Compton: CMB', blackbodyField(2.725 * (1 + p.z)));
    if (p.bbU > 0 && p.bbT > 0) { const f0 = blackbodyField(p.bbT); add(`Inverse Compton: ${p.bbT} K photons`, blackbodyField(p.bbT, p.bbU / energyDensity(f0))); }
    if (p.ssc && synL && p.R > 0) add('Synchrotron self-Compton', selfField(nu, synL, p.R));
    if (p.brems && p.nGas > 0) comps.push({ name: 'Bremsstrahlung', nuLnu: bremsstrahlung(el, p.nGas, E, p.he) });
  }
  if (pr && p.pion && p.nGas > 0) comps.push({ name: 'Pion decay', nuLnu: pionDecay(pr, p.nGas, E, p.nuclear) });
  const total = new Float64Array(nPts); comps.forEach((c) => c.nuLnu.forEach((v, i) => { total[i] += v; }));
  return { eV, comps, total, el, pr, tauSSA: tau };
}
