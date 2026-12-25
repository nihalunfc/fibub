// Classical nucleation theory (CNT): critical cluster, barrier, Zeldovich factor and rate for a vapour,
// a melt and a solution; heterogeneous contact-angle factor; waiting time; JMAK (Avrami) kinetics with a fit;
// Ostwald ripening (Lifshitz-Slyozov-Wagner). SI units unless a name says otherwise.
// Sources: Becker and Doring 1935; Zeldovich 1943; Turnbull and Fisher 1949, J. Chem. Phys. 17, 71; Turnbull 1950;
// Kashchiev, Nucleation: Basic Theory with Applications (2000); Avrami 1939-41; Lifshitz and Slyozov 1961; Wagner 1961.
export const KB = 1.380649e-23, NA = 6.02214076e23, H = 6.62607015e-34, R = KB * NA;

export type Mode = 'vapour' | 'melt' | 'solution';
export type Input = {
  mode: Mode; T: number;
  gamma: number;      // interfacial energy, J/m^2
  vm: number;         // volume of one molecule (atom) in the new phase, m^3
  S?: number;         // supersaturation ratio (vapour, solution)
  psat?: number;      // saturation vapour pressure, Pa (vapour)
  mass?: number;      // molecular mass, kg (vapour)
  Tm?: number; dHf?: number;  // melting point K, enthalpy of fusion per molecule J (melt)
  Ed?: number;        // attachment (diffusion) barrier, J per molecule (melt, solution)
  c0?: number;        // number density of solute molecules, m^-3 (solution)
  theta?: number;     // contact angle in degrees (0 = homogeneous = 180)
};
export type Result = { dmu: number; rStar: number; nStar: number; dG: number; dGkT: number; Z: number; fStar: number; N1: number; J: number; f: number; dGhet: number; nHet: number; Jhet: number };

export const hetFactor = (thetaDeg: number) => { const c = Math.cos((thetaDeg * Math.PI) / 180); return ((2 + c) * (1 - c) ** 2) / 4; };

export function validate(p: Input): string | null {
  if (!(p.T > 0)) return 'Type a temperature above 0 K.';
  if (!(p.gamma > 0)) return 'The interfacial energy must be above 0.';
  if (!(p.vm > 0)) return 'The molecular volume must be above 0.';
  if (p.mode === 'vapour') { if (!(p.S! > 1)) return 'The vapour must be supersaturated: S above 1.'; if (!(p.psat! > 0)) return 'Type a saturation vapour pressure above 0.'; if (!(p.mass! > 0)) return 'Type a molecular mass above 0.'; }
  if (p.mode === 'solution') { if (!(p.S! > 1)) return 'The solution must be supersaturated: S above 1.'; if (!(p.c0! > 0)) return 'Type a solute number density above 0.'; }
  if (p.mode === 'melt') { if (!(p.Tm! > 0) || !(p.dHf! > 0)) return 'Type a melting point and an enthalpy of fusion above 0.'; if (!(p.T < p.Tm!)) return 'The temperature must be below the melting point (undercooled).'; }
  if (p.theta !== undefined && !(p.theta > 0 && p.theta <= 180)) return 'The contact angle must be above 0 and at most 180 degrees.';
  return null;
}

export function nucleate(p: Input): Result {
  const kT = KB * p.T;
  // driving force per molecule
  let dmu: number;
  if (p.mode === 'melt') dmu = (p.dHf! * (p.Tm! - p.T)) / p.Tm!; // Turnbull: dG = dHf dT / Tm
  else dmu = kT * Math.log(p.S!);
  const rStar = (2 * p.gamma * p.vm) / dmu, nStar = (4 / 3) * Math.PI * rStar ** 3 / p.vm;
  const dG = (4 / 3) * Math.PI * p.gamma * rStar * rStar, Z = Math.sqrt(dG / (3 * Math.PI * kT)) / nStar;
  let fStar: number, N1: number; const area = 4 * Math.PI * rStar * rStar;
  if (p.mode === 'vapour') { N1 = (p.S! * p.psat!) / kT; fStar = (area * p.S! * p.psat!) / Math.sqrt(2 * Math.PI * p.mass! * kT); } // molecules hitting the cluster per second
  else { const a = Math.cbrt(p.vm); N1 = p.mode === 'melt' ? 1 / p.vm : p.c0!; fStar = (area / (a * a)) * (kT / H) * Math.exp(-(p.Ed ?? 0) / kT); } // surface sites times attachment frequency
  const J = Z * fStar * N1 * Math.exp(-dG / kT);
  const f = p.theta === undefined ? 1 : hetFactor(p.theta), dGhet = f * dG;
  return { dmu, rStar, nStar, dG, dGkT: dG / kT, Z, fStar, N1, J, f, dGhet, nHet: f * nStar, Jhet: Z * fStar * N1 * Math.exp(-dGhet / kT) };
}
/** Free energy of a spherical cluster of radius r (J): surface minus bulk. */
export const dGofR = (r: number, gamma: number, dmu: number, vm: number) => 4 * Math.PI * r * r * gamma - (4 / 3) * Math.PI * r ** 3 * (dmu / vm);

/** Smallest S (vapour, solution) or undercooling (melt, as T) at which the rate reaches Jtarget (per m^3 per s). */
export function threshold(p: Input, Jtarget: number): number | null {
  const melt = p.mode === 'melt';
  let lo = melt ? 1e-3 : 1 + 1e-9, hi = melt ? p.Tm! * (1 - 1e-9) : 1e4; // melt: temperature; the rate rises as T falls
  const at = (v: number) => nucleate(melt ? { ...p, T: v } : { ...p, S: v }).J;
  if (melt) { // the rate is not monotonic in T once attachment slows down, so walk down from the melting point and refine the first crossing
    const Tm = p.Tm!; let prev = Tm * (1 - 1e-6);
    for (let i = 1; i <= 4000; i++) { const T = Tm * (1 - i / 4000 * 0.9999); if (at(T) >= Jtarget) { let a = T, b2 = prev; for (let k = 0; k < 100; k++) { const m = (a + b2) / 2; (at(m) >= Jtarget ? (a = m) : (b2 = m)); } return (a + b2) / 2; } prev = T; }
    return null;
  }
  if (at(hi) < Jtarget) return null; if (at(lo) >= Jtarget) return lo;
  for (let i = 0; i < 300; i++) { const m = Math.sqrt(lo * hi); (at(m) >= Jtarget ? (hi = m) : (lo = m)); }
  return Math.sqrt(lo * hi);
}
/** Mean waiting time for the first nucleus in volume V (m^3), and the chance by time t. */
export const waitingTime = (J: number, V: number) => 1 / (J * V);
export const chanceBy = (J: number, V: number, t: number) => 1 - Math.exp(-J * V * t);
/** Turnbull's rule gamma = alpha dHf_per_molecule / (a^2 ) with a^2 = (N_A V_m^2)^(1/3)... in per-molecule form: gamma = alpha dHf / vm^(2/3). */
export const turnbullGamma = (alpha: number, dHfMolecule: number, vm: number) => (alpha * dHfMolecule) / Math.pow(vm, 2 / 3);

// ---- JMAK
export type Jmak = { n: number; K: number; thalf: number };
export const jmakX = (t: number, n: number, K: number) => 1 - Math.exp(-K * Math.pow(t, n));
/** Avrami parameters from nucleation rate J (per m^d per s) or site number N, growth rate u (m/s) and dimension d. */
export function jmakFromGrowth(d: 1 | 2 | 3, u: number, rate: { J?: number; N?: number }): Jmak {
  let n: number, K: number;
  if (rate.J !== undefined) { n = d + 1; K = d === 1 ? rate.J * u : d === 2 ? (Math.PI * rate.J * u * u) / 3 : (Math.PI * rate.J * u ** 3) / 3; }
  else { n = d; K = d === 1 ? 2 * rate.N! * u : d === 2 ? Math.PI * rate.N! * u * u : ((4 * Math.PI) / 3) * rate.N! * u ** 3; }
  return { n, K, thalf: Math.pow(Math.LN2 / K, 1 / n) };
}
/** Avrami plot fit: ln(-ln(1-X)) against ln t, for points with 0 < X < 1 (a straight line of slope n). */
export function fitAvrami(t: number[], X: number[]): (Jmak & { sn: number; r2: number; used: number; rms: number }) | null {
  const x: number[] = [], y: number[] = [];
  t.forEach((ti, i) => { if (ti > 0 && X[i] > 0 && X[i] < 1) { x.push(Math.log(ti)); y.push(Math.log(-Math.log(1 - X[i]))); } });
  const m = x.length; if (m < 3) return null;
  const mx = x.reduce((a, b) => a + b, 0) / m, my = y.reduce((a, b) => a + b, 0) / m; let sxx = 0, sxy = 0, syy = 0;
  for (let i = 0; i < m; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); syy += (y[i] - my) ** 2; }
  if (sxx <= 0) return null; const n = sxy / sxx, b = my - n * mx; let ss = 0; for (let i = 0; i < m; i++) ss += (y[i] - b - n * x[i]) ** 2;
  const K = Math.exp(b), r2 = syy > 0 ? 1 - ss / syy : 1;
  let rms = 0, c = 0; t.forEach((ti, i) => { if (ti > 0) { rms += (jmakX(ti, n, K) - X[i]) ** 2; c++; } });
  return { n, K, thalf: Math.pow(Math.LN2 / K, 1 / n), sn: m > 2 ? Math.sqrt(ss / (m - 2) / sxx) : NaN, r2, used: m, rms: Math.sqrt(rms / c) };
}
// ---- Ostwald ripening (diffusion controlled LSW)
/** Rate constant K in <r>^3 - <r0>^3 = K t (m^3/s). gamma J/m^2, D m^2/s, cinf mol/m^3, Vm m^3/mol. */
export const lswRate = (gamma: number, D: number, cinf: number, Vm: number, T: number) => (8 * gamma * D * cinf * Vm * Vm) / (9 * R * T);
export const lswRadius = (r0: number, K: number, t: number) => Math.cbrt(r0 ** 3 + K * t);
export const gibbsThomson = (gamma: number, Vm: number, T: number) => (2 * gamma * Vm) / (R * T); // capillary length, m

export type Preset = { id: string; name: string; M: number; rho: number; mode: Mode; T: number; gamma: number; vm: number; S?: number; psat?: number; mass?: number; Tm?: number; dHf?: number; Ed?: number; c0?: number; theta: number; note: string };
export const PRESETS: Preset[] = [
  { id: 'water-vapour', name: 'Water droplets from vapour, 20 °C', M: 18.015, rho: 998.2, mode: 'vapour', T: 293.15, gamma: 0.0728, vm: 18.015e-3 / NA / 998.2, S: 4, psat: 2339, mass: 18.015e-3 / NA, theta: 180, note: 'Surface tension 72.8 mN/m, saturation pressure 2.339 kPa and density 998 kg/m3 at 20 °C. Cloud-chamber experiments see droplets near S = 3.5 to 4.5; the model gives one drop per cm3 per second at S = 3.3.' },
  { id: 'ice', name: 'Ice from supercooled water', M: 18.015, rho: 917, mode: 'melt', T: 235, gamma: 0.03, vm: 18.015e-3 / NA / 917, Tm: 273.15, dHf: 6010, Ed: 0, theta: 180, note: 'Enthalpy of fusion 6.01 kJ/mol. The ice-water interfacial energy is uncertain (published values run from about 0.02 to 0.035 J/m2), so 0.030 is a typical pick. Pure water freezes by itself near 235 K.' },
  { id: 'copper', name: 'Liquid copper', M: 63.546, rho: 8020, mode: 'melt', T: 1141, gamma: 0.1778, vm: 63.546e-3 / NA / 8020, Tm: 1357.77, dHf: 13260, Ed: 0, theta: 180, note: 'Melting point 1357.77 K, heat of fusion 13.26 kJ/mol, liquid density 8.02 g/cm3. The interfacial energy comes from Turnbull\'s rule with alpha = 0.45. Droplet experiments reach undercoolings near 0.18 Tm; the model gives one nucleus per cm3 per second at 216 K below the melting point.' },
  { id: 'solution', name: 'Crystals from solution (illustrative)', M: 100, rho: 1660.5, mode: 'solution', T: 298.15, gamma: 0.01, vm: 1e-28, S: 3, c0: 1e27, Ed: 0, theta: 180, note: 'An invented small-molecule example: molecular volume 0.1 nm3, 10 mJ/m2, 1.7 mol/L solute. Replace with your compound.' },
];
