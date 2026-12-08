// Tree-level QED cross sections, unpolarised, in natural units (GeV^-2). Pure maths, no DOM.
// e+e- -> f f-bar (pure photon exchange), Bhabha, Moller (massless electrons), Compton (Klein-Nishina, lab frame),
// Mott scattering off a point nucleus, and e+e- -> two photons (Dirac, any energy).
// References: Peskin and Schroeder (1995) chapters 5 (Problems 5.2, 5.3), Halzen and Martin (1984) chapter 6,
// Klein and Nishina (1929) Z. Phys. 52, 853, Mott (1929) Proc. R. Soc. A 124, 425, Dirac (1930) Proc. Camb. Phil. Soc. 26, 361.

export const ALPHA = 1 / 137.035999084;
export const M_E = 0.51099895e-3;      // GeV
export const M_MU = 0.1056583755;      // GeV
export const M_TAU = 1.77686;          // GeV
export const GEV2_TO_NB = 0.3893793721e6;  // 1 GeV^-2 = 0.3893793721 mb = 3.893793721e5 nb
export const GEV2_TO_BARN = 0.3893793721e-3;
export const RE_GEV = ALPHA / M_E;      // classical electron radius in GeV^-1

export type Proc = 'mumu' | 'bhabha' | 'moller' | 'compton' | 'mott' | 'annih';
export interface Params {
  /** Energy in GeV: sqrt(s) for e+e- processes and Moller; photon energy for Compton; electron kinetic energy for Mott; positron kinetic energy (electron at rest) for annihilation. */
  E: number;
  /** Final-state fermion mass in GeV, charge in units of e, colours (e+e- -> f f-bar). */
  mf: number; Q: number; Nc: number;
  /** Nuclear charge (Mott). */
  Z: number;
  /** Largest |cos theta| used for totals of processes with a forward peak (Bhabha, Moller, Mott uses theta_min). */
  cmax: number;
  /** Smallest angle in degrees for the Mott total. */
  thetaMin: number;
}
export const DEFAULTS: Params = { E: 10, mf: M_MU, Q: 1, Nc: 1, Z: 79, cmax: 0.9, thetaMin: 5 };

const s2 = (E: number) => E * E;
/** e+e- -> f f-bar: threshold and speed of the final fermion. */
export const betaF = (s: number, mf: number) => (s > 4 * mf * mf ? Math.sqrt(1 - (4 * mf * mf) / s) : 0);

export function mumuDiff(s: number, c: number, mf: number, Q = 1, Nc = 1) {
  const b = betaF(s, mf); if (b === 0) return 0;
  return (Nc * Q * Q * ALPHA * ALPHA) / (4 * s) * b * (1 + c * c + (1 - b * b) * (1 - c * c));
}
export function mumuTotal(s: number, mf: number, Q = 1, Nc = 1) { const b = betaF(s, mf); return b === 0 ? 0 : Nc * Q * Q * (4 * Math.PI * ALPHA * ALPHA) / (3 * s) * b * (3 - b * b) / 2; }
export function bhabhaDiff(s: number, c: number) {
  const t = -s * (1 - c) / 2, u = -s * (1 + c) / 2;
  return (ALPHA * ALPHA) / (2 * s) * (u * u * (1 / s + 1 / t) ** 2 + (t / s) ** 2 + (s / t) ** 2);
}
export function mollerDiff(s: number, c: number) {
  const t = -s * (1 - c) / 2, u = -s * (1 + c) / 2;
  return (ALPHA * ALPHA) / (2 * s) * ((s * s + u * u) / (t * t) + (2 * s * s) / (t * u) + (s * s + t * t) / (u * u));
}
/** Klein-Nishina in the lab frame. x = E/m. Returns the photon energy ratio w'/w too. */
export function comptonRatio(x: number, c: number) { return 1 / (1 + x * (1 - c)); }
export function comptonDiff(E: number, c: number) {
  const x = E / M_E, r = comptonRatio(x, c);
  return (ALPHA * ALPHA) / (2 * M_E * M_E) * r * r * (r + 1 / r - (1 - c * c));
}
export function comptonTotal(E: number) {
  const x = E / M_E, re2 = RE_GEV * RE_GEV;
  if (x < 1e-3) return (8 * Math.PI / 3) * re2 * (1 - 2 * x + 5.2 * x * x);
  const l = Math.log(1 + 2 * x);
  return 2 * Math.PI * re2 * ((1 + x) / (x * x) * (2 * (1 + x) / (1 + 2 * x) - l / x) + l / (2 * x) - (1 + 3 * x) / ((1 + 2 * x) ** 2));
}
export const thomson = (8 * Math.PI / 3) * RE_GEV * RE_GEV;
/** Mott: electron of kinetic energy T on a point nucleus of charge Z (no recoil, no finite size). */
export function mottMomentum(T: number) { return Math.sqrt(T * (T + 2 * M_E)); }
export function mottDiff(T: number, theta: number, Z: number) {
  const p = mottMomentum(T), b = p / (T + M_E), sn = Math.sin(theta / 2), sn2 = sn * sn;
  return ((Z * ALPHA) ** 2 * (1 - b * b * sn2)) / (4 * p * p * b * b * sn2 * sn2);
}
export function rutherfordDiff(T: number, theta: number, Z: number) {
  const p = mottMomentum(T), b = p / (T + M_E), sn2 = Math.sin(theta / 2) ** 2;
  return ((Z * ALPHA) ** 2) / (4 * p * p * b * b * sn2 * sn2);
}
export function mottTotalAbove(T: number, thetaMin: number, Z: number) {
  const p = mottMomentum(T), b = p / (T + M_E), xm = Math.sin(thetaMin / 2) ** 2;
  return (Math.PI * (Z * ALPHA) ** 2 / (p * p * b * b)) * (1 / xm - 1 - b * b * Math.log(1 / xm));
}
/** e+e- -> gamma gamma in the centre-of-mass frame (per unit solid angle; the two photons are identical). s = 4 E_cm^2. */
export function annihDiff(s: number, c: number) {
  const m = M_E; if (s <= 4 * m * m) return 0;
  const E = Math.sqrt(s) / 2, p = Math.sqrt(E * E - m * m), b = p / E, A1 = E * E * (1 - b * c), A2 = E * E * (1 + b * c);
  const e4 = (4 * Math.PI * ALPHA) ** 2, k = 1 / A1 + 1 / A2;
  const M2 = 2 * e4 * (A2 / A1 + A1 / A2 + 2 * m * m * k - m ** 4 * k * k);
  return M2 / (64 * Math.PI * Math.PI * s) / b;
}
/** Dirac's total cross section for e+e- -> 2 photons, gamma = lab Lorentz factor of the positron (electron at rest). */
export function annihTotalDirac(gamma: number) {
  if (gamma <= 1 + 1e-12) return Infinity;
  const g2 = gamma * gamma - 1, r = Math.sqrt(g2);
  return (Math.PI * RE_GEV * RE_GEV / (gamma + 1)) * (((gamma * gamma + 4 * gamma + 1) / g2) * Math.log(gamma + r) - (gamma + 3) / r);
}
export const sFromGamma = (gamma: number) => 2 * M_E * M_E * (gamma + 1);
export const gammaFromT = (T: number) => 1 + T / M_E;

/** Gauss-Legendre 24-point integration of f over [a, b]. */
const GLX = [0.0640568928626056, 0.1911188674736163, 0.3150426796961634, 0.4337935076260451, 0.5454214713888396, 0.6480936519369755, 0.7401241915785544, 0.8200019859739029, 0.8864155270044011, 0.9382745520027328, 0.9747285559713095, 0.9951872199970213];
const GLW = [0.1279381953467522, 0.1258374563468283, 0.1216704729278034, 0.1155056680537256, 0.1074442701159656, 0.0976186521041139, 0.0861901615319533, 0.0733464814110803, 0.0592985849154368, 0.0442774388174198, 0.0285313886289337, 0.0123412297999872];
export function integrate(f: (x: number) => number, a: number, b: number, panels = 8) {
  let s = 0; const h = (b - a) / panels;
  for (let k = 0; k < panels; k++) { const m = a + (k + 0.5) * h, r = h / 2; for (let i = 0; i < 12; i++) s += GLW[i] * r * (f(m + r * GLX[i]) + f(m - r * GLX[i])); }
  return s;
}

export interface Result { diff: (c: number) => number; total: number; totalNote: string; name: string; unitsNote: string; x: 'cos' | 'theta'; kinematics: string[]; peakNote: string; valid: string }
/** Everything the page shows for one process. */
export function evaluate(proc: Proc, p: Params): Result {
  const E = p.E;
  if (proc === 'mumu') {
    const s = s2(E), b = betaF(s, p.mf);
    return { name: 'e+ e- to f+ f-', diff: (c) => mumuDiff(s, c, p.mf, p.Q, p.Nc), total: mumuTotal(s, p.mf, p.Q, p.Nc), totalNote: b === 0 ? 'Below threshold: sqrt(s) must exceed 2 m of the final fermion.' : 'All angles, photon exchange only (no Z boson).', unitsNote: 'dσ/dΩ in the centre-of-mass frame', x: 'cos', valid: E > 60 ? 'Above about 60 GeV the Z boson dominates: this photon-only formula no longer describes real data.' : '',
      kinematics: [`s = ${s.toPrecision(5)} GeV²`, `final speed β = ${b.toFixed(5)}`], peakNote: 'The 1 + cos²θ shape: twice as many particles go along the beam as sideways, equal forwards and backwards.' };
  }
  if (proc === 'bhabha') {
    const s = s2(E), cm = p.cmax;
    return { name: 'e+ e- to e+ e- (Bhabha)', diff: (c) => bhabhaDiff(s, c), total: integrate((c) => bhabhaDiff(s, c), -cm, cm) * 2 * Math.PI, totalNote: `Integrated over |cos θ| ≤ ${cm} (the cross section is infinite at 0 degrees).`, unitsNote: 'dσ/dΩ in the centre-of-mass frame', x: 'cos',
      valid: E < 0.01 ? 'Electron mass is ignored: use √s well above 1 MeV.' : E > 60 ? 'Above about 60 GeV Z exchange matters.' : '', kinematics: [`s = ${s.toPrecision(5)} GeV²`], peakNote: 'The sharp forward peak is the t-channel photon, like Rutherford scattering.' };
  }
  if (proc === 'moller') {
    const s = s2(E), cm = p.cmax;
    return { name: 'e- e- to e- e- (Møller)', diff: (c) => mollerDiff(s, c), total: integrate((c) => mollerDiff(s, c), -cm, cm) * Math.PI, totalNote: `Integrated over |cos θ| ≤ ${cm}, halved because the two electrons are identical.`, unitsNote: 'dσ/dΩ in the centre-of-mass frame (a detector sees both electrons, so θ and 180° − θ are the same event)', x: 'cos',
      valid: E < 0.01 ? 'Electron mass is ignored: use √s well above 1 MeV.' : '', kinematics: [`s = ${s.toPrecision(5)} GeV²`], peakNote: 'Symmetric about 90°: forward and backward peaks are the same event.' };
  }
  if (proc === 'compton') {
    const x = E / M_E, wp = (c: number) => E * comptonRatio(x, c);
    return { name: 'Compton scattering (Klein-Nishina)', diff: (c) => comptonDiff(E, c), total: comptonTotal(E), totalNote: 'Total over all angles, per electron at rest. Thomson limit at low energy.', unitsNote: 'dσ/dΩ in the lab frame, electron initially at rest, unpolarised', x: 'cos',
      valid: x > 1e4 ? 'At very high energy (above a few GeV) other effects begin to matter.' : '', kinematics: [`x = E/mₑc² = ${x.toPrecision(5)}`, `photon scattered through 180° has ${(wp(-1) * 1e6).toPrecision(5)} keV`], peakNote: x < 0.05 ? 'At low energy the pattern is the Thomson 1 + cos²θ: equal forwards and backwards.' : 'At higher energy photons mostly go forwards, and the loss of energy in the collision reduces the cross section.' };
  }
  if (proc === 'mott') {
    const th = p.thetaMin * Math.PI / 180, mo = mottMomentum(E), b = mo / (E + M_E);
    return { name: 'Mott scattering', diff: (c) => mottDiff(E, Math.acos(Math.max(-1, Math.min(1, c))), p.Z), total: mottTotalAbove(E, th, p.Z), totalNote: `Total for scattering angles above ${p.thetaMin}° (it diverges at small angles).`, unitsNote: 'dσ/dΩ in the lab frame for a point nucleus without recoil', x: 'theta',
      valid: E > 50 ? 'Above a few hundred MeV nuclear recoil and the finite nuclear size reduce the real cross section strongly.' : '', kinematics: [`momentum p = ${(mo * 1e3).toPrecision(5)} MeV/c`, `speed β = ${b.toFixed(5)}`], peakNote: 'Mott differs from Rutherford by the factor 1 − β² sin²(θ/2): the electron\'s spin suppresses backward scattering.' };
  }
  // annihilation
  const gam = gammaFromT(E), s = sFromGamma(gam);
  return { name: 'e+ e- to γ γ', diff: (c) => annihDiff(s, c), total: annihTotalDirac(gam), totalNote: 'Total (Dirac), positron of this kinetic energy on an electron at rest, two photons.', unitsNote: 'dσ/dΩ in the centre-of-mass frame; the two photons are identical so θ and 180° − θ are the same event', x: 'cos',
    valid: '', kinematics: [`√s = ${(Math.sqrt(s) * 1e3).toPrecision(5)} MeV`, `positron Lorentz factor γ = ${gam.toPrecision(5)}`], peakNote: 'Photons come out back to back, peaked along the beam direction at high energy.' };
}
