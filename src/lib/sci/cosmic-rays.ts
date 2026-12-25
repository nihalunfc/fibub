// Cosmic rays (#T2014): leaky-box and diffusion-halo propagation (secondary/primary B/C, radioactive 10Be/9Be), force-field solar modulation,
// Hillas criterion, energy-loss times (electrons: synchrotron + inverse Compton; protons: pp, photopion on the CMB), thresholds (GZK, pair production). Pure maths, no DOM.
// Methods: leaky box and slab/halo grammage (Jones 1979; Maurin et al. 2001, ApJ 555, 585); force field (Gleeson and Axford 1968, ApJ 154, 1011);
// Hillas (1984) Ann. Rev. Astron. Astrophys. 22, 425; photopion loss rate in the top-hat Delta approximation as in Anchordoqui and Montaruli-style lecture notes (arXiv:0902.3012).
export const C = 2.99792458e10; // cm/s
export const C_SI = 299792458;
export const MP_GEV = 0.93827208816; // proton mass, GeV (CODATA 2018)
export const MU_GEV = 0.93149410242; // atomic mass unit, GeV
export const ME_GEV = 0.51099895e-3;
export const MP_G = 1.67262192369e-24; // g
export const ME_G = 9.1093837015e-28;
export const SIGMA_T = 6.6524587321e-25; // cm^2
export const PC_M = 3.0856775814913673e16, PC_CM = PC_M * 100, KPC_CM = PC_CM * 1e3, MPC_CM = PC_CM * 1e6;
export const YR_S = 3.15576e7, MYR_S = YR_S * 1e6;
export const EV_ERG = 1.602176634e-12;
export const K_B_EV = 8.617333262e-5; // eV/K
export const HBARC_EV_CM = 1.973269804e-5; // eV cm
export const T_CMB = 2.7255; // K (Fixsen 2009)
export const A_RAD = 7.565733e-15; // erg cm^-3 K^-4

/** Mass number to mass in GeV (nuclear mass ~ A atomic mass units; fine for rigidity and energy per nucleon work). */
export const massGeV = (A: number) => (A === 1 ? MP_GEV : A * MU_GEV);

export interface Species { Z: number; A: number; name: string }
export const SPECIES: Species[] = [
  { Z: 1, A: 1, name: 'proton' }, { Z: 2, A: 4, name: 'helium-4' }, { Z: 6, A: 12, name: 'carbon-12' }, { Z: 8, A: 16, name: 'oxygen-16' }, { Z: 26, A: 56, name: 'iron-56' }, { Z: 5, A: 11, name: 'boron-11' },
];

/** Rigidity R (GV) to kinetic energy per nucleon (GeV/n): p c = Z R. */
export function tknFromRigidity(R: number, Z: number, A: number) { const p = Z * R, M = massGeV(A); return (Math.sqrt(p * p + M * M) - M) / A; }
/** Kinetic energy per nucleon to rigidity (GV). */
export function rigidityFromTkn(T: number, Z: number, A: number) { const M = massGeV(A), E = M + T * A; return Math.sqrt(E * E - M * M) / Z; }
export function betaFromRigidity(R: number, Z: number, A: number) { const p = Z * R, M = massGeV(A); return p / Math.sqrt(p * p + M * M); }

// ------------------------------------------------------------------ propagation
export const sigmaInel = (A: number) => 45 * A ** (2 / 3); // mb: the 45 A^(2/3) mb rule used for the critical grammage in arXiv:2502.15115
export interface Prop {
  mode: 'box' | 'halo';
  X0: number; R0: number; delta: number;       // box: escape grammage X0 (g/cm2) at R0 (GV), X = X0 (R/R0)^-delta above R0, X0 below
  D0: number; L: number; h: number; n: number; // halo: D0 (kpc2/Myr) at R0, halo half-height L (kpc), disc half-thickness h (kpc), disc gas density n (1/cm3)
  nBox: number;                                // box: mean gas density (1/cm3), only needed for the radioactive clock
  OC: number;                                  // source O/C
  sCB: number; sOB: number;                    // spallation cross sections to B, mb
  ratio10: number;                             // 10Be/9Be production-cross-section ratio
  tHalf: number;                               // 10Be half-life, Myr
}
export const DEFAULT_PROP: Prop = { mode: 'box', X0: 10, R0: 4, delta: 0.5, D0: 0.03, L: 4, h: 0.1, n: 1, nBox: 0.5, OC: 1, sCB: 71, sOB: 37, ratio10: 0.8, tHalf: 1.387 };
const MB = 1e-27;

/** Diffusion coefficient D(R) in cm^2/s from D0 (kpc^2/Myr): D0 beta (R/R0)^delta above R0 and D0 beta below (flat in rigidity). */
export function diffusionCoeff(P: Prop, R: number, beta: number) { const d0 = (P.D0 * KPC_CM * KPC_CM) / MYR_S; return d0 * beta * (R >= P.R0 ? (R / P.R0) ** P.delta : 1); }
/** Escape grammage X (g/cm2). Box: X0 (R/R0)^-delta. Halo: X = n m_p v h L / D (thin disc, vanishing density at the halo edge). */
export function grammage(P: Prop, R: number, Z = 6, A = 12): number {
  const b = betaFromRigidity(R, Z, A);
  if (P.mode === 'box') return P.X0 * (R >= P.R0 ? (R / P.R0) ** -P.delta : 1);
  return (P.n * MP_G * b * C * P.h * KPC_CM * P.L * KPC_CM) / diffusionCoeff(P, R, b);
}
/** Secondary-to-primary ratio B/C at rigidity R. Primary destruction cancels except through the O/C ratio at the detector. */
export function boronToCarbon(P: Prop, R: number): number {
  const X = grammage(P, R), m = MP_G, inv = 1 / X, sC = sigmaInel(12) * MB / m, sO = sigmaInel(16) * MB / m, sB = sigmaInel(11) * MB / m;
  const oc = P.OC * (inv + sC) / (inv + sO);
  return ((P.sCB * MB) / m + oc * (P.sOB * MB) / m) / (inv + sB);
}
/** 10Be/9Be at rigidity R (both at the same rigidity per charge; Z = 4 so the speed matches). Box: with decay at the Lorentz-dilated rate; halo: the disc-integrated flux with decay in the halo. */
export function beRatio(P: Prop, R: number): { ratio: number; gamma: number; X: number } {
  const Z = 4, A9 = 9, b = betaFromRigidity(R, Z, A9), p = Z * R, M = massGeV(A9), gam = Math.sqrt(p * p + M * M) / M, tau0 = (P.tHalf * MYR_S) / Math.LN2, gDec = 1 / (gam * tau0);
  const s9 = (sigmaInel(9) * MB), s10 = (sigmaInel(10) * MB);
  if (P.mode === 'box') {
    const X = grammage(P, R, Z, A9), rho = P.nBox * MP_G, v = b * C;       // 1/tau_esc = rho v / X, destruction rho v sigma / m
    const k = rho * v, e = k / X, d9 = (k * s9) / MP_G, d10 = (k * s10) / MP_G;
    return { ratio: P.ratio10 * (e + d9) / (e + d10 + gDec), gamma: gam, X };
  }
  const D = diffusionCoeff(P, R, b), h = P.h * KPC_CM, L = P.L * KPC_CM, v = b * C, G9 = P.n * v * s9, G10 = P.n * v * s10, kap = Math.sqrt(gDec / D), kl = kap * L;
  const halo9 = D / (h * L), halo10 = kl < 1e-8 ? halo9 : (D * kap / h) / Math.tanh(kl);
  return { ratio: P.ratio10 * (G9 + halo9) / (G10 + halo10), gamma: gam, X: grammage(P, R, Z, A9) };
}

// ------------------------------------------------------------------ solar modulation (force field)
/** Force-field approximation: the flux at Earth for kinetic energy per nucleon T, given the interstellar flux function Jis(T) (per nucleon) and the potential phi (MV). */
export function forceField(Jis: (T: number) => number, T: number, phiMV: number, Z: number, A: number, mass = MU_GEV): number {
  const f = (Z / A) * (phiMV / 1000); // GeV per nucleon
  return Jis(T + f) * (T * (T + 2 * mass)) / ((T + f) * (T + f + 2 * mass));
}
/** Interstellar power law in rigidity turned into a function of T: J = R^-gamma dR/dT (per nucleon), normalised to 1 at 10 GV. */
export function powerLawJis(gamma: number, Z: number, A: number) {
  return (T: number) => { const R = rigidityFromTkn(T, Z, A), h = Math.max(T * 1e-5, 1e-9), dRdT = (rigidityFromTkn(T + h, Z, A) - rigidityFromTkn(Math.max(T - h, 1e-9), Z, A)) / (T + h - Math.max(T - h, 1e-9)); return (R / 10) ** -gamma * dRdT; };
}

// ------------------------------------------------------------------ Hillas and thresholds
/** Hillas maximum energy (eV): E = Z e beta B R c, B in microgauss, R in parsec. 1 microgauss = 1e-10 T. */
export const hillasEmax = (Z: number, beta: number, B_uG: number, R_pc: number) => Z * beta * C_SI * (B_uG * 1e-10) * (R_pc * PC_M);
/** Size R (pc) needed to reach energy E (eV) for charge Z in field B (microgauss): the Larmor radius of the particle, R = E / (Z beta c B). */
export const hillasSize = (E: number, Z: number, beta: number, B_uG: number) => E / (Z * beta * C_SI * B_uG * 1e-10 * PC_M);
/** Larmor radius r = p / (Z e B) in parsec, with the energy E (eV) ultra-relativistic (pc = E). */
export const larmorPc = (E: number, Z: number, B_uG: number) => hillasSize(E, Z, 1, B_uG);
/** Proton energy (eV) at which a head-on collision with a photon of energy eps (eV) reaches the nucleon-frame energy epsPrime (eV): E = epsPrime m_p c^2 / (2 eps). */
export const thresholdEnergy = (epsPrimeEV: number, epsEV: number, mEV = MP_GEV * 1e9) => (epsPrimeEV * mEV) / (2 * epsEV);
/** Photopion threshold in the nucleon frame, m_pi (1 + m_pi / (2 m_p)), in eV, with m_pi the neutral-pion mass (134.9768 MeV). */
export const PION_THRESHOLD_EV = (() => { const m = 134.9768e6, mp = MP_GEV * 1e9; return m * (1 + m / (2 * mp)); })();
/** Delta resonance photon energy in the nucleon frame, (m_Delta^2 - m_p^2) / (2 m_p), with m_Delta = 1232 MeV. */
export const DELTA_EV = (() => { const md = 1232e6, mp = MP_GEV * 1e9; return (md * md - mp * mp) / (2 * mp); })();
/** Pair-production threshold in the nucleon frame, 2 m_e c^2 (1 + m_e / m_p). */
export const PAIR_THRESHOLD_EV = 2 * ME_GEV * 1e9 * (1 + ME_GEV / MP_GEV);
/** Mean CMB photon energy 2.701 kT (eV). */
export const meanCmbEV = (T = T_CMB) => 2.701178 * K_B_EV * T;

// ------------------------------------------------------------------ energy loss times
export interface Fields { B_uG: number; Urad_eV: number }
/** Energy-loss time (years) of an electron or positron of energy E (eV): synchrotron plus Thomson inverse Compton, t = 3 m c / (4 sigma_T (U_B + U_rad) gamma). Valid while gamma * eps << m c^2 (Thomson). */
export function electronLossYears(E_eV: number, f: Fields) {
  const gamma = E_eV / (ME_GEV * 1e9), UB = ((f.B_uG * 1e-6) ** 2) / (8 * Math.PI) / EV_ERG, U = UB + f.Urad_eV; // eV/cm3
  const dEdt = (4 / 3) * SIGMA_T * C * gamma * gamma * U * EV_ERG; // erg/s
  const t = (gamma * ME_GEV * 1e9 * EV_ERG) / dEdt; return { years: t / YR_S, UB, gamma, kn: gamma * 2.7 * K_B_EV * T_CMB / (ME_GEV * 1e9) };
}
/** CMB energy density in eV/cm3: a T^4. */
export const cmbEnergyDensityEV = (T = T_CMB) => (A_RAD * T ** 4) / EV_ERG;
/** Proton-proton energy-loss time (years) 1 / (n sigma kappa c) with sigma (mb) and inelasticity kappa. */
export const ppLossYears = (n: number, sigmaMb: number, kappa: number) => 1 / (n * sigmaMb * MB * kappa * C) / YR_S;
export interface PhotoPion { sigmaMb: number; epsPeak: number; delta: number; kappa: number } // eV for epsPeak, delta
export const DEFAULT_PIONS: PhotoPion = { sigmaMb: 0.5, epsPeak: 340e6, delta: 100e6, kappa: 0.2 };
/** Photon number density per eV per cm3 of a blackbody at T. */
export const planckNumberDensity = (eps: number, T: number) => { const x = eps / (K_B_EV * T); return x > 700 ? 0 : (eps * eps) / (Math.PI * Math.PI * HBARC_EV_CM ** 3) / Math.expm1(x); };
/** Loss rate (1/s) of a proton of energy E (eV) by photopion production on the CMB at z = 0, top-hat Delta cross section (Eq. 2 of the lecture notes): R = 1/(2 Gamma^2) int dn/de / e^2 int_0^{2 Gamma e} e' sigma K de'. */
export function pionLossRate(E_eV: number, p: PhotoPion = DEFAULT_PIONS, T = T_CMB): number {
  const G = E_eV / (MP_GEV * 1e9), lo = p.epsPeak - p.delta, hi = p.epsPeak + p.delta, sigma = p.sigmaMb * MB, K = p.kappa;
  const eMin = lo / (2 * G), eMax = Math.min(60 * K_B_EV * T, 1e3);
  if (eMin >= eMax) return 0;
  const N = 4000, a = Math.log(eMin), b = Math.log(eMax), h = (b - a) / N; let s = 0;
  for (let i = 0; i <= N; i++) {
    const e = Math.exp(a + i * h), up = Math.min(2 * G * e, hi), inner = (sigma * K * (up * up - lo * lo)) / 2; // eV^2 cm^2
    const g = ((planckNumberDensity(e, T) / (e * e)) * inner * e) / (2 * G * G); // times e for d ln e; eV^-1 cm^-3 eV^-2 eV^2 cm^2 * eV / eV...
    s += g * (i === 0 || i === N ? 0.5 : 1);
  }
  return (s * h * C); // cm^-3 cm^2 cm/s
}
/** Photopion loss length of a proton in Mpc (c / R). Infinity below threshold. */
export const pionLossLengthMpc = (E_eV: number, p: PhotoPion = DEFAULT_PIONS) => { const r = pionLossRate(E_eV, p); return r > 0 ? (C / r) / MPC_CM : Infinity; };
/** Hubble (adiabatic) loss time, 1 / H0, in years, for H0 in km/s/Mpc. */
export const hubbleYears = (H0: number) => (MPC_CM / 1e5 / H0) / YR_S;
/** Cosmic-ray all-particle spectral index from the feature energies in the PDG review: 2.7 below the knee, 3.0 to the second knee, 3.3 to the ankle, 2.5 above it. */
export const SPECTRUM = { knee: 5e15, secondKnee: 1e17, ankle: 5e18, suppression: 5e19, idx: [2.7, 3.0, 3.3, 2.5] };
