// Stellar nuclear burning: Gamow window, non-resonant rates from S-factors, rates from the JINA REACLIB library (published fits),
// temperature sensitivity, pp chains, CN cycle equilibrium, triple alpha, and the energy generation rate.
// Constants: CODATA 2022 (as in scipy.constants). Rate fits: REACLIB (Cyburt et al. 2010, ApJS 189, 240; reaclib.jinaweb.org), labels in each entry.

export const C = {
  alpha: 7.2973525643e-3, uMeV: 931.49410372, kBkeV: 8.617333262e-8, NA: 6.02214076e23, keV: 1.602176634e-9, ug: 1.66053906892e-24,
  hbar: 1.054571817e-27, c: 2.99792458e10,
};
export const kT = (T9: number) => (C.kBkeV * T9 * 1e9); // keV

// ------------------------------------------------------------ Gamow window
export type Gamow = { EG: number; E0: number; Delta: number; tau: number; kT: number; nu: number; Emax: number; peak: number };
/** Gamow energy E_G = 2 mu c^2 (pi alpha Z1 Z2)^2 (keV), peak E0 = (E_G (kT)^2 / 4)^(1/3), 1/e full width Delta = 4 sqrt(E0 kT / 3). A1, A2 are mass numbers (atomic mass units). */
export function gamow(Z1: number, A1: number, Z2: number, A2: number, T9: number): Gamow {
  const mu = (A1 * A2) / (A1 + A2), EG = 2 * mu * C.uMeV * 1e3 * (Math.PI * C.alpha * Z1 * Z2) ** 2, t = kT(T9);
  const E0 = Math.cbrt((EG * t * t) / 4), tau = (3 * E0) / t;
  return { EG, E0, Delta: 4 * Math.sqrt((E0 * t) / 3), tau, kT: t, nu: (tau - 2) / 3, Emax: E0 + 10 * t, peak: Math.exp(-tau) };
}
/** Gamow window integrand exp(-E/kT - sqrt(E_G/E)) at energy E (keV), the product of the Maxwell tail and the tunnelling probability. */
export const gamowIntegrand = (g: Gamow, E: number) => Math.exp(-E / g.kT - Math.sqrt(g.EG / E));

// ------------------------------------------------------------ rate from an S-factor
export type SFactor = { S0: number; S1: number; S2: number }; // keV b, b, b/keV: S(E) = S0 + S1 E + S2 E^2/2
/** Non-resonant thermonuclear rate N_A<sigma v> (cm^3 mol^-1 s^-1) from S(E) = S0 + S1 E + (1/2) S2 E^2 by numerical integration of the Gamow integrand. */
export function rateFromS(s: SFactor, Z1: number, A1: number, Z2: number, A2: number, T9: number): number {
  const g = gamow(Z1, A1, Z2, A2, T9), mu = ((A1 * A2) / (A1 + A2)) * C.ug;
  const lo = g.E0 / 60, hi = g.E0 + 14 * g.kT + 8 * g.Delta, n = 8000, h = (hi - lo) / n;
  let sum = 0;
  for (let i = 0; i <= n; i++) { const E = lo + i * h, w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2; sum += w * (s.S0 + s.S1 * E + 0.5 * s.S2 * E * E) * gamowIntegrand(g, E); }
  const integral = (sum * h) / 3; // keV b keV
  // <sigma v> = sqrt(8 / (pi mu)) (kT)^(-3/2) int S exp(...) dE in cgs; convert keV to erg and barn to cm^2
  const cgs = Math.sqrt(8 / (Math.PI * mu)) * (g.kT * C.keV) ** -1.5 * integral * C.keV * C.keV * 1e-24;
  return C.NA * cgs;
}
/** Preset S-factors, Adelberger et al. (2011), Rev. Mod. Phys. 83, 195 (Solar Fusion II), Table I. S(0) in keV b, S' in b, S'' in b/keV. */
export const S_PRESETS: { id: string; name: string; Z1: number; A1: number; Z2: number; A2: number; s: SFactor; src: string }[] = [
  { id: 'pp', name: 'p + p → d + e⁺ + ν', Z1: 1, A1: 1, Z2: 1, A2: 1, s: { S0: 4.01e-22, S1: 4.49e-24, S2: 0 }, src: 'Solar Fusion II' },
  { id: 'he3he3', name: '³He + ³He → ⁴He + 2p', Z1: 2, A1: 3, Z2: 2, A2: 3, s: { S0: 5.21e3, S1: -4.9, S2: 2.2e-2 }, src: 'Solar Fusion II' },
  { id: 'he3he4', name: '³He + ⁴He → ⁷Be + γ', Z1: 2, A1: 3, Z2: 2, A2: 4, s: { S0: 0.56, S1: -3.6e-4, S2: 0.151e-6 }, src: 'Solar Fusion II' },
  { id: 'be7p', name: '⁷Be + p → ⁸B + γ', Z1: 4, A1: 7, Z2: 1, A2: 1, s: { S0: 2.08e-2, S1: -3.1e-5, S2: 2.3e-7 }, src: 'Solar Fusion II' },
  { id: 'n14p', name: '¹⁴N + p → ¹⁵O + γ', Z1: 7, A1: 14, Z2: 1, A2: 1, s: { S0: 1.66, S1: -3.3e-3, S2: 4.4e-5 }, src: 'Solar Fusion II' },
];

// ------------------------------------------------------------ REACLIB fits
export type Set7 = [number, number, number, number, number, number, number];
export type Reaction = { id: string; name: string; label: string; kind: 'cap' | 'weak' | 'ec' | 'triple'; Z1: number; A1: number; Z2: number; A2: number; Q: number; sets: Set7[]; unit: string; note?: string };
/** REACLIB sum of sets: exp(a0 + a1/T9 + a2 T9^-1/3 + a3 T9^1/3 + a4 T9 + a5 T9^5/3 + a6 ln T9). */
export function reaclib(sets: Set7[], T9: number): number {
  let r = 0; const t13 = Math.cbrt(T9);
  for (const a of sets) r += Math.exp(a[0] + a[1] / T9 + a[2] / t13 + a[3] * t13 + a[4] * T9 + a[5] * T9 * t13 * t13 + a[6] * Math.log(T9));
  return r;
}
// Coefficients as printed on reaclib.jinaweb.org (fetched 2026-12-08), Q in MeV from the same pages (includes neutrino energy and annihilation for weak decays).
export const REACTIONS: Reaction[] = [
  { id: 'pp', name: 'p(p,e⁺ν)d', label: 'bet+', kind: 'cap', Z1: 1, A1: 1, Z2: 1, A2: 1, Q: 1.44206, unit: 'cm³ mol⁻¹ s⁻¹', sets: [[-3.478630e+01, 0, -3.511930e+00, 3.100860e+00, -1.983140e-01, 1.262510e-02, -1.025170e+00]] },
  { id: 'dpg', name: 'd(p,γ)³He', label: 'il16', kind: 'cap', Z1: 1, A1: 2, Z2: 1, A2: 1, Q: 5.49348, unit: 'cm³ mol⁻¹ s⁻¹', sets: [[6.732230e+00, -4.379150e-04, -3.583620e+00, 2.882830e+00, -1.186750e-01, -4.208940e-16, -6.131680e-01]] },
  { id: 'he3he3', name: '³He(³He,2p)⁴He', label: 'nacr', kind: 'cap', Z1: 2, A1: 3, Z2: 2, A2: 3, Q: 12.859, unit: 'cm³ mol⁻¹ s⁻¹', sets: [[2.477880e+01, 0, -1.227700e+01, -1.036990e-01, -6.499670e-02, 1.681910e-02, -6.666670e-01]] },
  { id: 'he3he4', name: '³He(α,γ)⁷Be', label: 'cd08', kind: 'cap', Z1: 2, A1: 3, Z2: 2, A2: 4, Q: 1.5861, unit: 'cm³ mol⁻¹ s⁻¹', sets: [[1.560990e+01, 0, -1.282710e+01, -3.082250e-02, -6.546850e-01, 8.963310e-02, -6.666670e-01], [1.770750e+01, 0, -1.282710e+01, -3.812600e+00, 9.422850e-02, -3.010180e-03, 1.333330e+00]] },
  { id: 'be7e', name: '⁷Be(e⁻,ν)⁷Li', label: 'ec', kind: 'ec', Z1: 4, A1: 7, Z2: -1, A2: 0, Q: 0.863, unit: 'cm³ mol⁻¹ s⁻¹ (times ρ Yₑ)', sets: [[-2.383280e+01, 0, 0, 3.020330e+00, -7.421320e-02, -7.923860e-03, -6.501130e-01]], note: 'Electron capture: the rate per electron, multiplied by ρ Yₑ here.' },
  { id: 'li7p', name: '⁷Li(p,α)⁴He', label: 'de04', kind: 'cap', Z1: 3, A1: 7, Z2: 1, A2: 1, Q: 17.347, unit: 'cm³ mol⁻¹ s⁻¹', sets: [[2.044380e+01, 0, -8.472700e+00, 2.979340e-01, 5.823350e-02, -4.133830e-03, -6.666670e-01], [2.189990e+01, -2.615270e+01, 0, 0, 0, 0, -1.5], [1.195760e+01, 0, -8.472700e+00, 4.179430e-01, 5.345650e+00, -4.868400e+00, -6.666670e-01], [1.425380e+01, -4.478000e+00, 0, 0, 0, 0, -1.5]] },
  { id: 'be7p', name: '⁷Be(p,γ)⁸B', label: 'nacr', kind: 'cap', Z1: 4, A1: 7, Z2: 1, A2: 1, Q: 0.137, unit: 'cm³ mol⁻¹ s⁻¹', sets: [[1.253150e+01, 0, -1.026400e+01, -2.034720e-01, 1.210830e-01, -7.000630e-03, -6.666670e-01], [7.733990e+00, -7.345000e+00, 0, 0, 0, 0, -1.5]] },
  { id: 'c12p', name: '¹²C(p,γ)¹³N', label: 'ls09', kind: 'cap', Z1: 6, A1: 12, Z2: 1, A2: 1, Q: 1.943, unit: 'cm³ mol⁻¹ s⁻¹', sets: [[1.714820e+01, 0, -1.369200e+01, -2.308810e-01, 4.443620e+00, -3.158980e+00, -6.666670e-01], [1.754280e+01, -3.778490e+00, -5.107350e+00, -2.241110e+00, 1.488830e-01, 0, -1.5]] },
  { id: 'n13b', name: '¹³N(β⁺ν)¹³C', label: 'wc12', kind: 'weak', Z1: 7, A1: 13, Z2: 0, A2: 0, Q: 2.22, unit: 's⁻¹', sets: [[-6.760100e+00, 0, 0, 0, 0, 0, 0]] },
  { id: 'c13p', name: '¹³C(p,γ)¹⁴N', label: 'sk23', kind: 'cap', Z1: 6, A1: 13, Z2: 1, A2: 1, Q: 7.55056, unit: 'cm³ mol⁻¹ s⁻¹', sets: [[-2.098528e+01, -2.261144e-01, 0, 0, 0, 0, -4.462781e-18], [-2.760783e+01, -1.589440e-01, 0, 0, 0, 0, -3.049369e-03], [1.348584e+01, -5.683106e+00, 0, 0, 0, 0, -1.435096e+00], [2.239062e+01, -6.904590e-02, -7.677782e+00, -8.975774e+00, 3.796255e-03, 7.997089e-03, 4.569925e+00]] },
  { id: 'n14p', name: '¹⁴N(p,γ)¹⁵O', label: 'im05', kind: 'cap', Z1: 7, A1: 14, Z2: 1, A2: 1, Q: 7.2968, unit: 'cm³ mol⁻¹ s⁻¹', sets: [[1.701000e+01, 0, -1.519300e+01, -1.619540e-01, -7.521230e+00, -9.875650e-01, -6.666670e-01], [2.011690e+01, 0, -1.519300e+01, -4.639750e+00, 9.734580e+00, -9.550510e+00, 3.333330e-01], [7.654440e+00, -2.998000e+00, 0, 0, 0, 0, -1.5], [6.735780e+00, -4.891000e+00, 0, 0, 0, 0, 6.820000e-02]] },
  { id: 'o15b', name: '¹⁵O(β⁺ν)¹⁵N', label: 'wc12', kind: 'weak', Z1: 8, A1: 15, Z2: 0, A2: 0, Q: 2.7536, unit: 's⁻¹', sets: [[-5.170530e+00, 0, 0, 0, 0, 0, 0]] },
  { id: 'n15pa', name: '¹⁵N(p,α)¹²C', label: 'nacr', kind: 'cap', Z1: 7, A1: 15, Z2: 1, A2: 1, Q: 4.966, unit: 'cm³ mol⁻¹ s⁻¹', sets: [[2.747640e+01, 0, -1.525300e+01, 1.593180e+00, 2.447900e+00, -2.197080e+00, -6.666670e-01], [-4.873470e+00, -2.021170e+00, 0, 3.084970e+01, -8.504330e+00, -1.544260e+00, -1.5], [2.089720e+01, -7.406000e+00, 0, 0, 0, 0, -1.5], [-6.575220e+00, -1.163800e+00, 0, 2.271050e+01, -2.907070e+00, 2.057540e-01, -1.5]] },
  { id: '3a', name: '³⁴He(αα,γ)¹²C (triple alpha)', label: 'fy05', kind: 'triple', Z1: 2, A1: 4, Z2: 2, A2: 4, Q: 7.275, unit: 'cm⁶ mol⁻² s⁻¹', sets: [[-9.710520e-01, 0, -3.706000e+01, 2.934930e+01, -1.155070e+02, -1.000000e+01, -1.333330e+00], [-1.178840e+01, -1.024460e+00, -2.357000e+01, 2.048860e+01, -1.298820e+01, -2.000000e+01, -2.166670e+00], [-2.435050e+01, -4.126560e+00, -1.349000e+01, 2.142590e+01, -1.347690e+00, 8.798160e-02, -1.316530e+01]] },
  { id: 'c12a', name: '¹²C(α,γ)¹⁶O', label: 'db17', kind: 'cap', Z1: 6, A1: 12, Z2: 2, A2: 4, Q: 7.1619, unit: 'cm³ mol⁻¹ s⁻¹', sets: [[3.540693e+01, -1.240647e-01, -2.250882e+01, -2.823399e+01, 3.613470e+00, -3.072793e-01, 8.166459e+00], [1.609393e+02, -4.994798e+00, 3.444558e+01, -2.201059e+02, 9.731782e+00, -2.523325e-01, 9.353129e+01]] },
];
REACTIONS.find((r) => r.id === '3a')!.name = '³α → ¹²C (triple alpha)';
export const reaction = (id: string) => REACTIONS.find((r) => r.id === id)!;
export const rate = (id: string, T9: number) => reaclib(reaction(id).sets, T9);
/** Local temperature sensitivity nu = d ln rate / d ln T, from the fit by a centred difference in ln T. */
export function nuOf(f: (T9: number) => number, T9: number): number { const e = 1e-3, a = f(T9 * (1 + e)), b = f(T9 * (1 - e)); return Math.log(a / b) / Math.log((1 + e) / (1 - e)); }

// ------------------------------------------------------------ screening (weak, Salpeter 1954)
/** Weak-screening exponent H = Z1 Z2 zeta sqrt(4 pi N_A rho) e^3 / (kT)^(3/2), zeta^2 = sum (Z^2 + Z) X / A; the rate is multiplied by exp(H). Valid for H below about 0.1-0.3. */
export function screenH(Z1: number, Z2: number, rho: number, T9: number, zeta: number): number {
  const e2 = C.alpha * C.hbar * C.c, e3 = e2 ** 1.5, kt = kT(T9) * C.keV;
  return (Z1 * Z2 * zeta * Math.sqrt(4 * Math.PI * C.NA * rho) * e3) / kt ** 1.5;
}
export type Comp = { X: number; Y: number; XCN: number };
/** zeta of a composition: hydrogen (Z = 1, A = 1), helium (Z = 2, A = 4), and C+N treated as Z = 6.5, A = 13.5 (the remainder as fully ionised heavier material is ignored). */
export function zetaOf(c: Comp): number { return Math.sqrt(2 * c.X + (6 / 4) * c.Y + ((6.5 ** 2 + 6.5) / 13.5) * c.XCN); }

// ------------------------------------------------------------ pp chains
export type PP = { Yp: number; Y3: number; Y4: number; rpp: number; r33: number; r34: number; fI: number; fII: number; fIII: number; Rpp: number; R33: number; R34: number; lamE: number; lamP: number; eps: number; epsGross: number; fNu: number; tauP: number };
const FNU = { I: 0.02, II: 0.04, III: 0.283 }; // fraction of each branch's energy carried off by neutrinos (Wikipedia, Proton-proton chain, 2026-12-08)
export const Q_HE4 = 26.73; // MeV released by 4 p -> 4He (Wikipedia, Proton-proton chain)
/** Steady-state pp chain: the 3He abundance balances its production (one per p+p) against 3He+3He and 3He+4He; energy generation per gram. */
export function ppChain(rho: number, T9: number, c: Comp, screen = true): PP {
  const z = zetaOf(c), f = (Z1: number, Z2: number) => (screen ? Math.exp(screenH(Z1, Z2, rho, T9, z)) : 1);
  const Yp = c.X, Y4 = c.Y / 4, Rpp = rate('pp', T9) * f(1, 1), R33 = rate('he3he3', T9) * f(2, 2), R34 = rate('he3he4', T9) * f(2, 2);
  const rpp = 0.5 * rho * Yp * Yp * Rpp; // mol g^-1 s^-1 of p+p reactions (each makes one 3He through fast deuterium burning)
  const a = rho * R33, b = rho * Y4 * R34;
  const Y3 = rpp > 0 ? (a > 0 ? (-b + Math.sqrt(b * b + 4 * a * rpp)) / (2 * a) : rpp / Math.max(b, 1e-300)) : 0;
  const r33 = 0.5 * rho * Y3 * Y3 * R33, r34 = rho * Y3 * Y4 * R34;
  const Ye = (1 + c.X) / 2, lamE = rho * Ye * rate('be7e', T9), lamP = rho * Yp * rate('be7p', T9) * f(4, 1);
  const fe = lamE / (lamE + lamP || 1), tot = r33 + r34 || 1;
  const nI = r33 / tot, nII = (r34 / tot) * fe, nIII = (r34 / tot) * (1 - fe);
  // 4He made per second: r33 (branch I) + r34 (branches II and III); energy per He4 is 26.73 MeV less neutrinos
  const He = r33 + r34, qNet = Q_HE4 * (nI * (1 - FNU.I) + nII * (1 - FNU.II) + nIII * (1 - FNU.III)), q = Q_HE4;
  const perMole = C.NA * 1.602176634e-6; // erg per mole of reactions releasing 1 MeV; all rates here are per gram of gas
  const eps = He * qNet * perMole, epsGross = He * q * perMole;
  return { Yp, Y3, Y4, rpp, r33, r34, fI: nI, fII: nII, fIII: nIII, Rpp, R33, R34, lamE, lamP, eps, epsGross, fNu: 1 - eps / (epsGross || 1), tauP: 1 / (rho * Yp * Rpp || 1e-300) };
}

// ------------------------------------------------------------ CN cycle
export type CN = { lam: { c12: number; c13: number; n14: number; n15: number }; Y: { c12: number; c13: number; n14: number; n15: number }; ratio1213: number; ratio1415: number; flux: number; eps: number; epsGross: number; tauCycle: number; AEff: number; XCNO: { c12: number; c13: number; n14: number; n15: number } };
const Q_CNO_NU = 1.7; // MeV per cycle carried off by neutrinos (Wikipedia, CNO cycle)
/** CN-cycle equilibrium: nuclei are in proportion to 1/lambda (lambda = rho Yp N_A<sigma v>); the cycle flux is Y_total / sum(1/lambda). The beta decays (13N, 15O) are taken as instantaneous. */
export function cnCycle(rho: number, T9: number, c: Comp, screen = true): CN {
  const z = zetaOf(c), f = (Z: number) => (screen ? Math.exp(screenH(Z, 1, rho, T9, z)) : 1), Yp = c.X;
  const lam = { c12: rho * Yp * rate('c12p', T9) * f(6), c13: rho * Yp * rate('c13p', T9) * f(6), n14: rho * Yp * rate('n14p', T9) * f(7), n15: rho * Yp * rate('n15pa', T9) * f(7) };
  const inv = { c12: 1 / lam.c12, c13: 1 / lam.c13, n14: 1 / lam.n14, n15: 1 / lam.n15 }, S = inv.c12 + inv.c13 + inv.n14 + inv.n15;
  const A = { c12: 12, c13: 13, n14: 14, n15: 15 }, p = { c12: inv.c12 / S, c13: inv.c13 / S, n14: inv.n14 / S, n15: inv.n15 / S };
  const AEff = A.c12 * p.c12 + A.c13 * p.c13 + A.n14 * p.n14 + A.n15 * p.n15, Ytot = c.XCN / AEff;
  const Y = { c12: Ytot * p.c12, c13: Ytot * p.c13, n14: Ytot * p.n14, n15: Ytot * p.n15 }, flux = Ytot / S; // mol g^-1 s^-1
  const perMole = C.NA * 1.602176634e-6;
  return { lam, Y, ratio1213: Y.c12 / Y.c13, ratio1415: Y.n14 / Y.n15, flux, epsGross: flux * Q_HE4 * perMole, eps: flux * (Q_HE4 - Q_CNO_NU) * perMole, tauCycle: S, AEff, XCNO: { c12: Y.c12 * 12, c13: Y.c13 * 13, n14: Y.n14 * 14, n15: Y.n15 * 15 } };
}

// ------------------------------------------------------------ helium burning
export type He = { Ya: number; r3a: number; eps3a: number; lamC: number; rC12: number; epsC: number; tauAlpha: number; ratioCO: number };
/** Triple alpha with 12C(alpha,gamma)16O: rates per gram, energy generation of each and the lifetime of 4He against triple alpha. */
export function heBurn(rho: number, T9: number, c: Comp, screen = true): He {
  const Ya = c.Y / 4, perMole = C.NA * 1.602176634e-6, R3 = rate('3a', T9), Rc = rate('c12a', T9);
  void screen;
  const r3a = (rho * rho * Ya ** 3 * R3) / 6; // mol g^-1 s^-1: (1/3!) rho^2 Y^3 N_A^2<sigma v>
  const lamC = rho * Ya * Rc; // 12C destruction per nucleus
  return { Ya, r3a, eps3a: r3a * 7.275 * perMole, lamC, rC12: 0, epsC: 0, tauAlpha: Ya / (3 * r3a || 1e-300), ratioCO: (r3a / 1) };
}
export const H_BURN_MEV_PER_G = (Q: number) => (Q * C.NA * 1.602176634e-6) / 4; // erg per gram of hydrogen burned

/** Temperature (K) at which the CN cycle makes as much energy as the pp chains, for the given density and composition (NaN if there is none in 5 to 60 MK). */
export function ppCnoCrossover(rho: number, c: Comp, screen = true): number {
  const g = (T6: number) => cnCycle(rho, T6 / 1e3, c, screen).eps - ppChain(rho, T6 / 1e3, c, screen).eps;
  let lo = 5, hi = 60; if (g(lo) > 0 || !(g(hi) > 0)) return NaN;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (g(m) < 0) lo = m; else hi = m; }
  return ((lo + hi) / 2) * 1e6;
}
