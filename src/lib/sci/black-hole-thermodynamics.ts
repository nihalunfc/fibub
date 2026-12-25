// #T2215 Black hole thermodynamics: pure maths, no DOM. SI units.
// Kerr-Newman horizons, Hawking temperature, Bekenstein-Hawking entropy, heat capacity (numerical, fixed J and Q),
// first law and Smarr checks, evaporation power and lifetime (blackbody estimate, or Page's massless-particle
// greybody coefficient), the primordial black hole mass that evaporates in a given time, Unruh and de Sitter temperatures.

export const HBAR = 6.62607015e-34 / (2 * Math.PI), C = 299792458, G = 6.6743e-11, KB = 1.380649e-23, EPS0 = 8.8541878188e-12;
/** IAU 2015 nominal solar mass parameter GM_sun = 1.3271244e20 m³/s², divided by G. */
export const MSUN = 1.3271244e20 / G;
export const YEAR = 365.25 * 86400;
export const MPC = 3.0856775814913673e22;
export const LP2 = (HBAR * G) / C ** 3; // Planck length squared

export type KN = {
  M: number; aStar: number; qStar: number; extremal: boolean;
  rPlus: number; rMinus: number; area: number; T: number; S: number; bits: number;
  J: number; Q: number; Omega: number; Phi: number; kappaSurf: number;
};
/** Kerr-Newman black hole of mass M (kg), spin a* = cJ/(GM²) and charge q* = Q/(M sqrt(4π ε0 G)), with a*² + q*² ≤ 1. */
export function kerrNewman(M: number, aStar = 0, qStar = 0): KN {
  const s2 = aStar * aStar + qStar * qStar;
  if (!(M > 0) || s2 > 1 + 1e-12) throw new Error('Need M > 0 and a*² + q*² ≤ 1 (beyond that there is no horizon: a naked singularity).');
  const m = (G * M) / (C * C), a = aStar * m, root = m * Math.sqrt(Math.max(0, 1 - s2));
  const rPlus = m + root, rMinus = m - root, R2 = rPlus * rPlus + a * a;
  const J = (aStar * G * M * M) / C, Q = qStar * M * Math.sqrt(4 * Math.PI * EPS0 * G);
  const area = 4 * Math.PI * R2, kappaSurf = (C * C * (rPlus - rMinus)) / (2 * R2); // surface gravity, m/s²
  const T = (HBAR * kappaSurf) / (2 * Math.PI * C * KB);
  const S = (KB * area) / (4 * LP2);
  const Omega = (a * C) / R2, Phi = (Q * rPlus) / (4 * Math.PI * EPS0 * R2);
  return { M, aStar, qStar, extremal: s2 >= 1 - 1e-12, rPlus, rMinus, area, T, S, bits: S / (KB * Math.LN2), J, Q, Omega, Phi, kappaSurf };
}
/** Schwarzschild closed forms. */
export const hawkingT = (M: number) => (HBAR * C ** 3) / (8 * Math.PI * G * M * KB);
export const bhEntropy = (M: number) => (4 * Math.PI * G * M * M * KB) / (HBAR * C);
export const heatCapSchw = (M: number) => (-8 * Math.PI * G * M * M * KB) / (HBAR * C);
export const massForT = (T: number) => (HBAR * C ** 3) / (8 * Math.PI * G * KB * T);

/** Kerr-Newman with fixed J and Q (SI) as the mass changes: returns the KN state, or null if M is below extremality. */
function knFixed(M: number, J: number, Q: number): KN | null {
  const aStar = (J * C) / (G * M * M), qStar = Q / (M * Math.sqrt(4 * Math.PI * EPS0 * G));
  if (aStar * aStar + qStar * qStar > 1) return null;
  return kerrNewman(M, aStar, qStar);
}
/** Heat capacity C = c² dM/dT at fixed J and Q (J/K), by central differences. */
export function heatCapacity(M: number, aStar: number, qStar: number): number {
  const b = kerrNewman(M, aStar, qStar), h = M * 1e-6, up = knFixed(M + h, b.J, b.Q), dn = knFixed(M - h, b.J, b.Q);
  if (!up || !dn) return NaN;
  return (C * C * 2 * h) / (up.T - dn.T);
}
/** First-law check: T dS + Ω dJ + Φ dQ against c² dM for small changes (returns the relative mismatch). */
export function firstLawCheck(M: number, aStar: number, qStar: number, eps = 1e-5): number {
  const b = kerrNewman(M, aStar, qStar), Jsc = (G * M * M) / C, Qsc = M * Math.sqrt(4 * Math.PI * EPS0 * G);
  // a small step that lowers a* and q* a little, so it stays inside the extremal bound
  const M2 = M * (1 + eps), J2 = b.J + 0.3 * eps * Jsc * (aStar > 0.5 ? 0 : 1), Q2 = b.Q + 0.3 * eps * Qsc * (qStar > 0.5 ? 0 : 1);
  const n = knFixed(M2, J2, Q2), mid = knFixed((M + M2) / 2, (b.J + J2) / 2, (b.Q + Q2) / 2); if (!n || !mid) return NaN;
  const lhs = C * C * (M2 - M), rhs = mid.T * (n.S - b.S) + mid.Omega * (J2 - b.J) + mid.Phi * (Q2 - b.Q);
  return Math.abs(lhs - rhs) / Math.abs(lhs);
}
/** Smarr formula: M c² = 2 T S + 2 Ω J + Φ Q (returns the relative mismatch). */
export function smarrCheck(k: KN): number { return Math.abs(2 * k.T * k.S + 2 * k.Omega * k.J + k.Phi * k.Q - k.M * C * C) / (k.M * C * C); }

// ---------------------------------------------------------------- evaporation
/** Emission models: dM/dt = −α ħ c⁴ / (G² M²) (α dimensionless, as in Planck units). */
export const ALPHA_BLACKBODY = 1 / (15360 * Math.PI); // photons only, Stefan-Boltzmann on the horizon area
/** Page's massless-particle result (1976) as quoted by Bambeck and Hiscock (2005, arXiv:gr-qc/0506050): α = 4.091e-5 n + 3.755e-5,
 * n = number of massless two-component neutrino modes; the constant is photons plus gravitons. */
export const alphaPage = (nNu: number) => 4.091e-5 * nNu + 3.755e-5;
export const powerOf = (M: number, alpha: number) => (alpha * HBAR * C ** 6) / (G * G * M * M);
export const lifetime = (M: number, alpha: number) => (G * G * M ** 3) / (3 * alpha * HBAR * C ** 4);
export const massEvaporatingIn = (t: number, alpha: number) => Math.cbrt((3 * alpha * HBAR * C ** 4 * t) / (G * G));
/** Mass left after time t of a hole that started with M0 (0 once evaporated). */
export const massAfter = (M0: number, t: number, alpha: number) => { const x = M0 ** 3 - (3 * alpha * HBAR * C ** 4 * t) / (G * G); return x > 0 ? Math.cbrt(x) : 0; };

// ---------------------------------------------------------------- Unruh and de Sitter
export const unruhT = (a: number) => (HBAR * a) / (2 * Math.PI * C * KB);
export const unruhAccel = (T: number) => (2 * Math.PI * C * KB * T) / HBAR;
/** Hubble rate (1/s) from km/s/Mpc. */
export const hubbleSI = (H0: number) => (H0 * 1000) / MPC;
export const deSitterT = (H: number) => (HBAR * H) / (2 * Math.PI * KB);
export const deSitterEntropy = (H: number) => (Math.PI * C ** 5 * KB) / (HBAR * G * H * H);
export const deSitterRadius = (H: number) => C / H;
