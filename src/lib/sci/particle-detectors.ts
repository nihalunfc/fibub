// Particle detector formulas from the PDG review "Passage of particles through matter" and "Particle detectors" (pure maths, no DOM):
// radiation length, critical energy, Moliere radius, Highland multiple scattering, Cherenkov angle and yield, transition radiation,
// shower depth and calorimeter resolution, tracker momentum resolution (least-squares fit with measurement error and multiple
// scattering, with Gluckstern's closed form for comparison) and time-of-flight separation. Energy loss dE/dx is not here:
// the stopping-power tool does that. Units: MeV, GeV, cm, g/cm^3 as stated in each function.
export const ALPHA = 1 / 137.035999084, HBARC_EVCM = 1.973269804e-5; // hbar c in eV cm
export const ME = 0.51099895; // MeV
export const ALPHA_OVER_HBARC = ALPHA / HBARC_EVCM; // per eV per cm, about 370

export const ELEMENTS: Record<string, { Z: number; A: number }> = {
  H: { Z: 1, A: 1.008 }, He: { Z: 2, A: 4.0026 }, Li: { Z: 3, A: 6.94 }, Be: { Z: 4, A: 9.0122 }, B: { Z: 5, A: 10.81 }, C: { Z: 6, A: 12.011 }, N: { Z: 7, A: 14.007 }, O: { Z: 8, A: 15.999 }, F: { Z: 9, A: 18.998 }, Ne: { Z: 10, A: 20.18 },
  Na: { Z: 11, A: 22.99 }, Mg: { Z: 12, A: 24.305 }, Al: { Z: 13, A: 26.982 }, Si: { Z: 14, A: 28.085 }, P: { Z: 15, A: 30.974 }, S: { Z: 16, A: 32.06 }, Cl: { Z: 17, A: 35.45 }, Ar: { Z: 18, A: 39.948 }, K: { Z: 19, A: 39.098 }, Ca: { Z: 20, A: 40.078 },
  Ti: { Z: 22, A: 47.867 }, Fe: { Z: 26, A: 55.845 }, Ni: { Z: 28, A: 58.693 }, Cu: { Z: 29, A: 63.546 }, Zn: { Z: 30, A: 65.38 }, Ga: { Z: 31, A: 69.723 }, Ge: { Z: 32, A: 72.63 }, Kr: { Z: 36, A: 83.798 }, Y: { Z: 39, A: 88.906 }, Zr: { Z: 40, A: 91.224 },
  Mo: { Z: 42, A: 95.95 }, Ag: { Z: 47, A: 107.87 }, Sn: { Z: 50, A: 118.71 }, I: { Z: 53, A: 126.9 }, Xe: { Z: 54, A: 131.29 }, Cs: { Z: 55, A: 132.91 }, Ba: { Z: 56, A: 137.33 }, Ce: { Z: 58, A: 140.12 }, Gd: { Z: 64, A: 157.25 }, Lu: { Z: 71, A: 174.97 },
  Cr: { Z: 24, A: 51.996 }, Mn: { Z: 25, A: 54.938 }, W: { Z: 74, A: 183.84 }, Pt: { Z: 78, A: 195.08 }, Au: { Z: 79, A: 196.97 }, Tl: { Z: 81, A: 204.38 }, Pb: { Z: 82, A: 207.2 }, Bi: { Z: 83, A: 208.98 }, U: { Z: 92, A: 238.03 },
};

/** Parse a chemical formula such as PbWO4 or Bi4Ge3O12 into element counts. */
export function parseFormula(s: string): Record<string, number> {
  const out: Record<string, number> = {}, re = /([A-Z][a-z]?)(\d*\.?\d*)/g; let pos = 0, m: RegExpExecArray | null;
  const t = s.replace(/\s+/g, '');
  if (!t) throw new Error('Type a formula such as PbWO4, or choose a material.');
  while ((m = re.exec(t))) {
    if (m.index !== pos) break;
    if (!ELEMENTS[m[1]]) throw new Error(`Unknown element "${m[1]}" (the table has ${Object.keys(ELEMENTS).length} common elements).`);
    const n = m[2] === '' ? 1 : Number(m[2]); if (!(n > 0)) throw new Error(`Bad count after ${m[1]}.`);
    out[m[1]] = (out[m[1]] ?? 0) + n; pos = re.lastIndex;
  }
  if (pos !== t.length) throw new Error('Could not read the formula: use element symbols with counts, like Bi4Ge3O12.');
  return out;
}

// ---------- radiation length
const LRAD: Record<number, [number, number]> = { 1: [5.31, 6.144], 2: [4.79, 5.621], 3: [4.74, 5.805], 4: [4.71, 5.924] };
/** Coulomb correction f(Z) of Davies, Bethe and Maximon. */
export function coulombCorrection(Z: number): number { const a2 = (ALPHA * Z) ** 2; return a2 * (1 / (1 + a2) + 0.20206 - 0.0369 * a2 + 0.0083 * a2 * a2 - 0.002 * a2 ** 3); }
/** Radiation length of an element in g/cm^2 from Tsai's formula (PDG eq. for 1/X0). */
export function radLengthElement(Z: number, A: number): number {
  const [lr, lp] = LRAD[Z] ?? [Math.log(184.15 * Z ** (-1 / 3)), Math.log(1194 * Z ** (-2 / 3))];
  const NA = 6.02214076e23, re = 2.8179403262e-13; // cm
  const inv = 4 * ALPHA * re * re * NA / A * (Z * Z * (lr - coulombCorrection(Z)) + Z * lp);
  return 1 / inv;
}
/** PDG's simple fit X0 = 716.4 A / (Z (Z + 1) ln(287 / sqrt Z)) g/cm^2 (good to a few per cent for Z above 4). */
export const radLengthApprox = (Z: number, A: number) => 716.4 * A / (Z * (Z + 1) * Math.log(287 / Math.sqrt(Z)));

export type Material = { formula: string; density: number; gas?: boolean };
export type MatInfo = { name: string; frac: Record<string, number>; Zeff: number; Aeff: number; zOverA: number; X0g: number; X0cm: number; density: number; Ec: number; RM: number; RMcm: number; lambdaI: number };
export const MATERIALS: { id: string; name: string; formula: string; density: number; gas?: boolean }[] = [
  { id: 'pbwo4', name: 'PbWO4 crystal', formula: 'PbWO4', density: 8.28 }, { id: 'csi', name: 'CsI', formula: 'CsI', density: 4.51 }, { id: 'nai', name: 'NaI', formula: 'NaI', density: 3.67 }, { id: 'bgo', name: 'BGO', formula: 'Bi4Ge3O12', density: 7.13 },
  { id: 'pb', name: 'Lead', formula: 'Pb', density: 11.35 }, { id: 'w', name: 'Tungsten', formula: 'W', density: 19.3 }, { id: 'fe', name: 'Iron', formula: 'Fe', density: 7.874 }, { id: 'cu', name: 'Copper', formula: 'Cu', density: 8.96 }, { id: 'al', name: 'Aluminium', formula: 'Al', density: 2.699 },
  { id: 'si', name: 'Silicon', formula: 'Si', density: 2.329 }, { id: 'c', name: 'Carbon (graphite)', formula: 'C', density: 2.0 }, { id: 'be', name: 'Beryllium', formula: 'Be', density: 1.848 }, { id: 'lar', name: 'Liquid argon', formula: 'Ar', density: 1.396 },
  { id: 'water', name: 'Water', formula: 'H2O', density: 1.0 }, { id: 'ps', name: 'Polystyrene scintillator', formula: 'C8H8', density: 1.06 }, { id: 'air', name: 'Air (N2 + O2, no argon)', formula: 'N1.56O0.42', density: 0.001205, gas: true },
];
// ---------- alloys: composition by mass fraction -> atoms and ideal-mixture density, all computed from the elements (no typed alloy numbers except the nominal recipe)
/** density of the pure element in g/cm^3 near 20 C (used only for the ideal-mixture alloy density) */
export const ELEMENT_DENSITY: Record<string, number> = { Al: 2.699, Mg: 1.738, Si: 2.329, Cu: 8.96, Zn: 7.14, Fe: 7.874, Cr: 7.19, Ni: 8.908, Mn: 7.21, Sn: 7.31, Pb: 11.35 };
/** Turn mass fractions (any positive scale; they are normalised) into a per-atom formula the parser reads, e.g. { Cu: 0.7, Zn: 0.3 } -> 'Cu0.011014Zn0.0045884'. */
export function alloyFormula(massFractions: Record<string, number>): string {
  const tot = Object.values(massFractions).reduce((a, b) => a + b, 0); if (!(tot > 0)) throw new Error('An alloy needs mass fractions above 0.');
  return Object.entries(massFractions).map(([e, w]) => { if (!ELEMENTS[e]) throw new Error(`Unknown element "${e}".`); return `${e}${+(w / tot / ELEMENTS[e].A).toPrecision(7)}`; }).join('');
}
/** Ideal-mixture density (g/cm^3): 1 / sum(w_i / rho_i) over the elements. Real alloys are usually a few per cent denser, so type a datasheet value if you have one. */
export function alloyDensity(massFractions: Record<string, number>): number {
  const tot = Object.values(massFractions).reduce((a, b) => a + b, 0); let inv = 0;
  for (const [e, w] of Object.entries(massFractions)) { const r = ELEMENT_DENSITY[e]; if (!r) throw new Error(`No elemental density for ${e}.`); inv += w / tot / r; }
  return 1 / inv;
}
export type AlloyPreset = { id: string; name: string; massFractions: Record<string, number>; note: string };
/** Nominal compositions (mass fractions, the balance is the first element) of alloys that detector papers use; Z/A, X0 and density follow from the elements. */
export const ALLOY_PRESETS: AlloyPreset[] = [
  { id: 'brass', name: 'Brass (70 Cu / 30 Zn)', massFractions: { Cu: 70, Zn: 30 }, note: 'cartridge brass, nominal' },
  { id: 'ss304', name: 'Stainless steel 304', massFractions: { Fe: 69.5, Cr: 19, Ni: 9.5, Mn: 2 }, note: 'nominal, carbon and trace elements left out' },
  { id: 'al6061', name: 'Aluminium 6061', massFractions: { Al: 97.92, Mg: 1, Si: 0.6, Cu: 0.28, Cr: 0.2 }, note: 'nominal mid-range composition' },
  { id: 'solder', name: 'Lead-tin solder (40 Pb / 60 Sn)', massFractions: { Sn: 60, Pb: 40 }, note: '60/40 solder, nominal' },
];
/** The alloy presets as ordinary material entries (formula and density computed), with the composition text for display. */
export const ALLOY_MATERIALS = ALLOY_PRESETS.map((a) => ({ id: a.id, name: a.name, formula: alloyFormula(a.massFractions), density: +alloyDensity(a.massFractions).toPrecision(4), composition: Object.entries(a.massFractions).map(([e, w]) => `${e} ${w} %`).join(', ') + ' by mass (' + a.note + ')' }));

/** Properties of a material from its formula (by atoms) and density in g/cm^3. gas picks the gas version of the critical energy. */
export function material(m: Material): MatInfo {
  const atoms = parseFormula(m.formula); if (!(m.density > 0)) throw new Error('Type a density above 0 g/cm3.');
  let mass = 0; for (const [e, n] of Object.entries(atoms)) mass += n * ELEMENTS[e].A;
  const frac: Record<string, number> = {}; let inv = 0, zOverA = 0, Zeff = 0, aEff = 0, lamInv = 0;
  for (const [e, n] of Object.entries(atoms)) { const w = n * ELEMENTS[e].A / mass; frac[e] = w; inv += w / radLengthElement(ELEMENTS[e].Z, ELEMENTS[e].A); zOverA += w * ELEMENTS[e].Z / ELEMENTS[e].A; Zeff += w * ELEMENTS[e].Z; aEff += w * ELEMENTS[e].A; lamInv += w / (35 * ELEMENTS[e].A ** (1 / 3)); }
  const X0g = 1 / inv, Ec = m.gas ? 710 / (Zeff + 0.92) : 610 / (Zeff + 1.24), RM = 21.2 * (X0g / Ec); // R_M in g/cm^2
  return { name: m.formula, frac, Zeff, Aeff: aEff, zOverA, X0g, X0cm: X0g / m.density, density: m.density, Ec, RM, RMcm: RM / m.density, lambdaI: 1 / lamInv / m.density };
}

// ---------- particles
export const PARTICLES: { id: string; name: string; mass: number; z: number }[] = [
  { id: 'e', name: 'electron', mass: ME, z: 1 }, { id: 'mu', name: 'muon', mass: 105.6583755, z: 1 }, { id: 'pi', name: 'pion', mass: 139.57039, z: 1 }, { id: 'K', name: 'kaon', mass: 493.677, z: 1 }, { id: 'p', name: 'proton', mass: 938.27208816, z: 1 }, { id: 'd', name: 'deuteron', mass: 1875.61294, z: 1 }, { id: 'a', name: 'alpha', mass: 3727.3794, z: 2 },
];
/** beta and gamma from momentum p and mass m (same units). */
export const betaGamma = (p: number, m: number) => { const bg = p / m; return { beta: bg / Math.sqrt(1 + bg * bg), gamma: Math.sqrt(1 + bg * bg), bg }; };

// ---------- multiple scattering
/** Highland width of the projected scattering angle (rad) for a particle of momentum p (MeV/c), charge z, through x/X0 radiation lengths. */
export function highland(p: number, beta: number, z: number, xOverX0: number): number {
  if (!(xOverX0 > 0)) return 0;
  return 13.6 / (beta * p) * Math.abs(z) * Math.sqrt(xOverX0) * (1 + 0.038 * Math.log(xOverX0 * z * z / (beta * beta)));
}
export type MS = { theta0: number; theta0Space: number; yRms: number; valid: boolean };
export function multipleScattering(p: number, mass: number, z: number, x: number, X0: number): MS {
  if (!(p > 0) || !(x >= 0) || !(X0 > 0)) throw new Error('Use a momentum above 0 and a thickness of 0 or more.');
  const { beta } = betaGamma(p, mass), r = x / X0, th = highland(p, beta, z, r);
  return { theta0: th, theta0Space: th * Math.SQRT2, yRms: x * th / Math.sqrt(3), valid: r > 1e-3 && r < 100 };
}

// ---------- Cherenkov
export const RADIATORS: { id: string; name: string; n: number }[] = [
  { id: 'water', name: 'Water', n: 1.333 }, { id: 'silica', name: 'Fused silica / quartz', n: 1.458 }, { id: 'aerogel', name: 'Silica aerogel', n: 1.03 }, { id: 'c4f10', name: 'C4F10 gas', n: 1.0014 }, { id: 'air', name: 'Air', n: 1.000293 }, { id: 'acrylic', name: 'Acrylic (PMMA)', n: 1.49 },
];
export type Cherenkov = { beta: number; above: boolean; thetaC: number | null; thetaMax: number; pThreshold: number; gammaThreshold: number; dNdx: number; N: number };
/** Cherenkov light of a particle (momentum p, mass m in the same units, charge z) in a radiator of index n and length L (cm), photon energy window dE (eV), detection efficiency eff. */
export function cherenkov(p: number, m: number, z: number, n: number, L: number, dE: number, eff: number): Cherenkov {
  if (!(n > 1)) throw new Error('The refractive index must be above 1 for Cherenkov light.');
  if (!(p > 0) || !(m > 0)) throw new Error('Use a momentum and a mass above 0.');
  const { beta } = betaGamma(p, m), above = n * beta > 1, thetaMax = Math.acos(1 / n), pThreshold = m / Math.sqrt(n * n - 1), gammaThreshold = n / Math.sqrt(n * n - 1);
  const thetaC = above ? Math.acos(1 / (n * beta)) : null, sin2 = thetaC === null ? 0 : Math.sin(thetaC) ** 2, dNdx = ALPHA_OVER_HBARC * z * z * sin2 * dE * eff;
  return { beta, above, thetaC, thetaMax, pThreshold, gammaThreshold, dNdx, N: dNdx * L };
}

// ---------- transition radiation
/** Plasma energy hbar omega_p in eV for density rho (g/cm^3) and Z/A: 28.816 eV sqrt(rho Z/A). */
export const plasmaEnergy = (rho: number, zOverA: number) => 28.816 * Math.sqrt(rho * zOverA);
export type TR = { hwp: number; gamma: number; energyPerInterface: number; meanPhotonEnergy: number; photons: number; aboveThreshold: boolean };
/** Transition radiation at one interface (vacuum to a foil, PDG): total energy alpha z^2 gamma hwp / 3 and photons above hw0 (eV). */
export function transitionRadiation(gamma: number, z: number, hwp: number, hw0: number): TR {
  if (!(hwp > 0) || !(hw0 > 0)) throw new Error('Use a plasma energy and a photon-energy threshold above 0.');
  const g = gamma * hwp, W = ALPHA * z * z * g / 3, ok = hw0 < g;
  const photons = ok ? ALPHA * z * z / Math.PI * ((Math.log(g / hw0) - 1) ** 2 + Math.PI ** 2 / 12) : 0;
  return { hwp, gamma, energyPerInterface: W, meanPhotonEnergy: photons > 0 ? Math.min(W / photons, g / 4) : 0, photons, aboveThreshold: gamma > 1.5 };
}

// ---------- calorimeter
export type Shower = { tmax: number; L98: number; L98cm: number; transverse95cm: number };
/** Longitudinal shower maximum (in X0), 98% containment depth and 95% transverse radius (2 R_M). */
export function shower(E: number, mat: MatInfo, kind: 'e' | 'gamma'): Shower {
  if (!(E > 0)) throw new Error('Use an energy above 0.');
  const y = (E * 1000) / mat.Ec; if (y <= 1) throw new Error(`Below the critical energy (${mat.Ec.toFixed(1)} MeV) there is no shower to speak of.`);
  const tmax = Math.log(y) + (kind === 'e' ? -0.5 : 0.5), L98 = tmax + 0.08 * mat.Zeff + 9.6;
  return { tmax, L98, L98cm: L98 * mat.X0cm, transverse95cm: 2 * mat.RMcm };
}
/** sigma_E / E = a / sqrt(E) + b + c / E added in quadrature; E in GeV, a in sqrt(GeV) units, c in GeV. */
export const calResolution = (E: number, a: number, b: number, c: number) => Math.sqrt((a * a) / E + b * b + (c / E) ** 2);
/** Stochastic term from photoelectron statistics: a = sqrt(1/Y) with Y photoelectrons per GeV, times an excess noise factor F. */
export const stochasticFromPhotoelectrons = (Y: number, F = 1) => Math.sqrt(F / Y);
/**
 * THE PHOTON-STATISTICS FLOOR of the stochastic term, a_floor in sqrt(GeV) (multiply by 100 for per cent times sqrt(GeV)): the Poisson noise of the detected
 * photoelectrons alone, sigma_E / E = a_floor / sqrt(E) with E in GeV. No real calorimeter can have a smaller stochastic term than this for its light yield.
 * Single channel: a_floor = sqrt(1 / Y) (Y photoelectrons per GeV; excessNoise F multiplies the variance).
 * Dual readout: pass the Cherenkov light yield Y_C (photoelectrons per GeV) and the dual-readout chi = (1 - (h/e)_S) / (1 - (h/e)_C); the event energy is
 * E = (S - chi C) / (1 - chi), so a_floor = sqrt(F / Y_S + chi^2 F / Y_C) / |1 - chi| (S and C photoelectron counts independent and Poisson).
 * With Y_C omitted or 0 it is the single-channel value; chi is then ignored.
 */
export function photonStatisticsFloor(Y_S: number, Y_C = 0, chi = 0, excessNoise = 1): number {
  if (!(Y_S > 0)) throw new Error('Photoelectrons per GeV must be above 0.');
  if (!(Y_C > 0)) return Math.sqrt(excessNoise / Y_S);
  if (chi === 1) throw new Error('chi = 1 cannot be inverted (the two channels respond identically).');
  return Math.sqrt(excessNoise / Y_S + (chi * chi * excessNoise) / Y_C) / Math.abs(1 - chi);
}
/** Same as photonStatisticsFloor(Y_S, Y_C, chi): the dual-readout combined stochastic term in sqrt(GeV). */
export const combinedStochastic = (Y_S: number, Y_C: number, chi: number, excessNoise = 1) => photonStatisticsFloor(Y_S, Y_C, chi, excessNoise);
/** Noise amplification of the dual-readout combination over a single channel that sees all the light (Y_S + Y_C photoelectrons per GeV): a_floor / sqrt(1 / (Y_S + Y_C)). */
export const dualReadoutAmplification = (Y_S: number, Y_C: number, chi: number) => photonStatisticsFloor(Y_S, Y_C, chi) * Math.sqrt(Y_S + Y_C);

// ---------- tracker (Gluckstern)
export type Tracker = { N: number; L: number; sigma: number; B: number; pT: number; mass: number; xOverX0: number };
/** Gluckstern's closed form for the measurement term, sigma(pT)/pT = sigma pT / (0.3 B L^2) sqrt(720 / (N + 4)) (sigma and L in m, B in T, pT in GeV; valid for N of about 10 or more). */
export const glucksternMeasurement = (t: { N: number; L: number; sigma: number; B: number; pT: number }) => (t.sigma * t.pT) / (0.299792458 * t.B * t.L * t.L) * Math.sqrt(720 / (t.N + 4));
/** Solve A x = b for a small dense system by Gaussian elimination with partial pivoting (A is overwritten). */
function solve(A: Float64Array[], b: Float64Array): Float64Array {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    const d = A[i][i]; for (let r = i + 1; r < n; r++) { const f = A[r][i] / d; if (f !== 0) { for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; } }
  }
  const x = new Float64Array(n); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; } return x;
}
/** Relative resolution of the curvature, hence of pT, from a weighted least-squares parabola fit through N equally spaced planes with Gaussian measurement error and a scatterer of xOverX0 radiation lengths in total (split equally over the planes). Returns the measurement and multiple-scattering parts and the full value. */
export function trackerResolution(t: Tracker): { total: number; measurement: number; scattering: number } {
  const { N, L, sigma, B, pT, mass, xOverX0 } = t;
  if (!(N >= 3) || !Number.isInteger(N)) throw new Error('Use a whole number of at least 3 measurement planes.');
  if (!(L > 0) || !(sigma > 0) || !(B > 0) || !(pT > 0)) throw new Error('Length, hit resolution, field and momentum must all be above 0.');
  const s: number[] = Array.from({ length: N }, (_, i) => (L * i) / (N - 1));
  const p = pT * 1000, { beta } = betaGamma(p, mass), th2 = xOverX0 > 0 ? (13.6 / (beta * p)) ** 2 * (xOverX0 / N) * (1 + 0.038 * Math.log(xOverX0 / (beta * beta))) ** 2 : 0; // Highland width for the whole thickness, shared out equally over the N planes
  const var3 = (withMS: boolean) => {
    // normal equations M = A^T C^-1 A for the columns [1, s, s^2/2]; C = sigma^2 I + MS part, inverted by solving C x = columns
    const C: Float64Array[] = []; for (let i = 0; i < N; i++) { const row = new Float64Array(N); for (let k = 0; k < N; k++) { let v = i === k ? sigma * sigma : 0; if (withMS) for (let j = 0; j < Math.min(i, k); j++) v += th2 * (s[i] - s[j]) * (s[k] - s[j]); row[k] = v; } C.push(row); }
    const cols = [0, 1, 2].map((q) => Float64Array.from(s, (x) => (q === 0 ? 1 : q === 1 ? x : x * x / 2)));
    const Ci = cols.map((c) => solve(C.map((r) => Float64Array.from(r)), Float64Array.from(c)));
    const M: Float64Array[] = [0, 1, 2].map((a) => Float64Array.from([0, 1, 2].map((b) => { let v = 0; for (let i = 0; i < N; i++) v += cols[a][i] * Ci[b][i]; return v; })));
    // covariance = M^-1; the element for the curvature (index 2) is the third component of M^-1 e2
    const e = Float64Array.from([0, 0, 1]); return solve(M, e)[2];
  };
  const kappa = 0.299792458 * B / pT, v1 = var3(false), v2 = xOverX0 > 0 ? var3(true) : v1;
  const meas = Math.sqrt(v1) / kappa, tot = Math.sqrt(v2) / kappa;
  return { total: tot, measurement: meas, scattering: Math.sqrt(Math.max(0, tot * tot - meas * meas)) };
}

// ---------- time of flight
/** Time difference (ns) between two species over a flight path L (m) at momentum p (GeV/c): (L/c)(1/beta1 - 1/beta2). */
export function tofDifference(p: number, m1: number, m2: number, L: number): number {
  const b1 = betaGamma(p * 1000, m1).beta, b2 = betaGamma(p * 1000, m2).beta, c = 0.299792458; // m per ns
  return (L / c) * (1 / b1 - 1 / b2);
}
/** Momentum (GeV/c) up to which two species are separated by n sigma, found by bisection; null if never. */
export function tofReach(m1: number, m2: number, L: number, sigmaT: number, nSigma: number): number | null {
  const f = (p: number) => Math.abs(tofDifference(p, m1, m2, L)) / sigmaT - nSigma;
  if (f(0.05) < 0) return null; let lo = 0.05, hi = 500; if (f(hi) > 0) return hi;
  for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (f(mid) > 0) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
