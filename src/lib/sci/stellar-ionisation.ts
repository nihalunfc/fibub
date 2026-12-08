// Saha-Boltzmann ionisation and excitation for stellar atmospheres, plain TypeScript (no DOM).
// Partition functions: Barklem and Collet (2016, A&A 588, A96) Table 8 at 500 to 10000 K (13 of their 42 temperatures; ln U is interpolated
// linearly in ln T, and above 10000 K extended along the last slope, which is flagged on the page). Ionisation energies: NIST Atomic Spectra
// Database (January 2022 release). Solar photospheric abundances log eps (H = 12): Asplund et al. (2021, A&A 653, A141). Effective temperatures
// for spectral types: Pecaut and Mamajek (2013, ApJS 208, 9), the dwarf sequence as kept at pas.rochester.edu/~emamajek. cgs units.
const K_B = 1.380649e-16, H_P = 6.62607015e-27, M_E = 9.1093837015e-28, EV = 1.602176634e-12;
export const TGRID = [500, 700, 1000, 1500, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000];
type El = { chi: [number, number]; eps: number; U: number[][] };
export const ELEMENTS: Record<string, El> = {
  H: { chi: [13.5984, 0.0000], eps: 12.0, U: [[2,2,2,2,2,2,2,2,2,2,2,2,2.0002], [1,1,1,1,1,1,1,1,1,1,1,1,1], [1,1,1,1,1,1,1,1,1,1,1,1,1]] },
  He: { chi: [24.5874, 54.4178], eps: 10.914, U: [[1,1,1,1,1,1,1,1,1,1,1,1,1], [2,2,2,2,2,2,2,2,2,2,2,2,2], [1,1,1,1,1,1,1,1,1,1,1,1,1]] },
  C: { chi: [11.2603, 24.3832], eps: 8.46, U: [[8.2748,8.4739,8.6274,8.7496,8.8144,8.9112,9.0333,9.1924,9.3777,9.5777,9.7847,9.9952,10.209], [5.3328,5.5112,5.6512,5.764,5.8216,5.8802,5.9098,5.9277,5.94,5.9499,5.9599,5.9721,5.9885], [1,1,1,1,1,1,1,1,1,1.0002,1.0007,1.0021,1.0048]] },
  N: { chi: [14.5341, 29.6013], eps: 7.83, U: [[4,4,4,4,4,4.001,4.0101,4.0411,4.1055,4.2082,4.3486,4.5224,4.7241], [7.0396,7.5357,7.9394,8.2736,8.4478,8.63,8.7384,8.8346,8.9383,9.0538,9.1798,9.3137,9.453], [4.4218,4.7951,5.1124,5.3839,5.5284,5.6791,5.7568,5.8042,5.8362,5.8593,5.8769,5.8913,5.9041]] },
  O: { chi: [13.6181, 35.1211], eps: 8.69, U: [[7.4231,7.7942,8.1106,8.3819,8.5266,8.6801,8.7722,8.8553,8.947,9.0511,9.1664,9.2898,9.4186], [4,4,4,4,4,4,4.0007,4.0045,4.0165,4.0419,4.0846,4.1468,4.2289], [5.2382,6.0424,6.7679,7.4191,7.7771,8.1591,8.3624,8.4969,8.6045,8.7038,8.8027,8.9044,9.0096]] },
  Na: { chi: [5.1391, 47.2864], eps: 6.22, U: [[2,2,2,2,2,2.0018,2.0149,2.0645,2.2161,2.6018,3.4098,4.8453,7.0896], [1,1,1,1,1,1,1,1,1,1,1,1,1], [4.0392,4.1206,4.2801,4.5393,4.7484,5.0386,5.2234,5.3498,5.4412,5.5103,5.5643,5.6075,5.643]] },
  Mg: { chi: [7.6462, 15.0353], eps: 7.55, U: [[1,1,1,1,1,1.0003,1.0034,1.0168,1.0492,1.11,1.2128,1.3799,1.6443], [2,2,2,2,2,2,2,2.0002,2.0011,2.0039,2.0098,2.02,2.0357], [1,1,1,1,1,1,1,1,1,1,1,1,1]] },
  Al: { chi: [5.9858, 18.8285], eps: 6.43, U: [[4.8976,5.1772,5.4044,5.5924,5.6902,5.7908,5.8427,5.8797,5.9258,6.0146,6.1933,6.5189,7.0501], [1,1,1,1,1,1,1,1.0002,1.0011,1.0041,1.0106,1.0226,1.0414], [2,2,2,2,2,2,2,2,2,2.0001,2.0004,2.0011,2.0026]] },
  Si: { chi: [8.1517, 16.3458], eps: 7.51, U: [[6.034,6.7211,7.3125,7.8347,8.1505,8.6282,9.0552,9.4521,9.8177,10.159,10.499,10.877,11.357], [3.7504,4.2166,4.646,5.0368,5.2533,5.4853,5.6074,5.6828,5.7342,5.7726,5.8044,5.8345,5.8667], [1,1,1,1,1,1,1,1,1,1.0002,1.0007,1.0019,1.0044]] },
  S: { chi: [10.3600, 23.3379], eps: 7.12, U: [[6.1519,6.6369,7.1351,7.6295,7.9247,8.3002,8.5959,8.8768,9.1504,9.4139,9.6653,9.9054,10.139], [4,4,4,4,4.0002,4.008,4.0484,4.1437,4.2994,4.5091,4.762,5.0466,5.3526], [2.7252,3.5262,4.4604,5.5018,6.1676,6.9749,7.4852,7.8801,8.2199,8.5263,8.8079,9.0686,9.3111]] },
  K: { chi: [4.3407, 31.6250], eps: 5.07, U: [[2,2,2,2,2.0005,2.0122,2.067,2.2259,2.6104,3.3978,4.7735,6.8852,9.821], [1,1,1,1,1,1,1,1,1,1,1,1,1], [4.0039,4.0233,4.0887,4.2507,4.4213,4.7081,4.9179,5.0726,5.19,5.2816,5.3549,5.4148,5.4647]] },
  Ca: { chi: [6.1132, 11.8717], eps: 6.3, U: [[1,1,1,1,1.0002,1.007,1.0499,1.1717,1.4181,1.8573,2.6037,3.8195,5.6958], [2,2,2,2,2.0005,2.0141,2.0735,2.199,2.3895,2.6334,2.9171,3.229,3.5603], [1,1,1,1,1,1,1,1,1,1,1,1,1]] },
  Ti: { chi: [6.8281, 13.5755], eps: 4.97, U: [[12.247,13.998,15.641,17.22,18.341,20.82,24.4,29.439,36.153,44.724,55.323,68.108,83.204], [17.279,21.523,26.668,32.879,37.339,44.026,49.789,55.415,61.054,66.708,72.368,78.036,83.725], [11.797,13.58,15.281,16.878,17.795,18.912,19.77,20.611,21.475,22.351,23.225,24.085,24.925]] },
  Cr: { chi: [6.7665, 16.4863], eps: 5.62, U: [[7,7,7.0003,7.0143,7.0962,7.6543,8.7617,10.391,12.668,15.828,20.138,25.849,33.179], [6,6,6,6.0002,6.0045,6.0875,6.4119,7.109,8.2642,9.9402,12.184,15.026,18.483], [10.685,13.19,15.705,18.173,19.615,21.233,22.213,23.104,24.162,25.491,27.111,29.001,31.126]] },
  Fe: { chi: [7.9025, 16.1992], eps: 7.46, U: [[12.068,13.772,15.746,17.944,19.456,21.955,24.613,27.794,31.741,36.679,42.827,50.41,59.663], [14.033,16.389,19.607,24.267,28.169,34.315,39.153,43.418,47.563,51.865,56.478,61.479,66.902], [11.849,13.514,15.477,17.669,19.065,20.72,21.696,22.451,23.224,24.145,25.272,26.622,28.188]] },
  Sr: { chi: [5.6949, 11.0303], eps: 2.83, U: [[1,1,1,1,1.0003,1.0106,1.0722,1.2394,1.5644,2.1147,2.9882,4.3079,6.203], [2,2,2,2,2.0002,2.0086,2.0512,2.1503,2.3112,2.5269,2.787,3.0811,3.4019], [1,1,1,1,1,1,1,1,1,1,1,1,1]] },
  Ba: { chi: [5.2117, 10.0038], eps: 2.27, U: [[1,1,1,1.0021,1.0203,1.2106,1.7154,2.5783,3.8584,5.6944,8.29,11.866,16.612], [2,2.0002,2.0053,2.0633,2.2214,2.7814,3.4754,4.1696,4.8189,5.4157,5.9657,6.4799,6.972], [1,1,1,1,1,1,1,1,1,1,1,1,1]] },
};
export const NAMES: Record<string, string> = { H: 'Hydrogen', He: 'Helium', C: 'Carbon', N: 'Nitrogen', O: 'Oxygen', Na: 'Sodium', Mg: 'Magnesium', Al: 'Aluminium', Si: 'Silicon', S: 'Sulphur', K: 'Potassium', Ca: 'Calcium', Ti: 'Titanium', Cr: 'Chromium', Fe: 'Iron', Sr: 'Strontium', Ba: 'Barium' };
export const ROMAN = ['I', 'II', 'III'];

/** Partition function U of an element's stage (0 = neutral, 1 = singly ionised, 2 = doubly) at temperature T (K). */
export function partition(el: string, stage: number, T: number): number {
  const u = ELEMENTS[el].U[stage], n = TGRID.length, lt = Math.log(T);
  if (T <= TGRID[0]) return u[0];
  if (T >= TGRID[n - 1]) {
    const s = Math.max(0, (Math.log(u[n - 1]) - Math.log(u[n - 2])) / (Math.log(TGRID[n - 1]) - Math.log(TGRID[n - 2])));
    return u[n - 1] * Math.exp(s * (lt - Math.log(TGRID[n - 1])));
  }
  let i = 0; while (TGRID[i + 1] < T) i++;
  const f = (lt - Math.log(TGRID[i])) / (Math.log(TGRID[i + 1]) - Math.log(TGRID[i]));
  return Math.exp(Math.log(u[i]) + f * (Math.log(u[i + 1]) - Math.log(u[i])));
}
export const beyondTable = (T: number) => T > TGRID[TGRID.length - 1];

const thermal = (T: number) => Math.pow(2 * Math.PI * M_E * K_B * T / (H_P * H_P), 1.5);
/** Saha ratio N(stage+1)/N(stage) for electron pressure Pe in dyn/cm^2 (n_e = Pe / kT). */
export function sahaRatio(el: string, stage: number, T: number, Pe: number): number {
  const chi = ELEMENTS[el].chi[stage]; if (!(chi > 0)) return 0;
  const lg = Math.log(2 * partition(el, stage + 1, T) / partition(el, stage, T)) + Math.log(thermal(T) * K_B * T / Pe) - chi * EV / (K_B * T);
  return Math.exp(Math.max(-700, Math.min(700, lg)));
}
/** Fractions in the neutral, singly and doubly ionised stages (sum 1). */
export function stages(el: string, T: number, Pe: number): [number, number, number] {
  const r1 = sahaRatio(el, 0, T, Pe), r2 = ELEMENTS[el].chi[1] > 0 ? sahaRatio(el, 1, T, Pe) : 0;
  const lg = Math.log(r1) + Math.log(r2);
  if (r2 > 0 && lg > 600) return [0, 0, 1];
  const w = 1 + r1 + r1 * r2; return [1 / w, r1 / w, r1 * r2 / w];
}
/** Number of free electrons per atom of this element. */
export const electronsPerAtom = (f: number[]) => f[1] + 2 * f[2];

/** Number abundances relative to hydrogen (solar, or scaled by metallicity [M/H]: all elements heavier than helium). */
export function abundances(metal = 0): Record<string, number> {
  const a: Record<string, number> = {}; for (const e of Object.keys(ELEMENTS)) a[e] = Math.pow(10, ELEMENTS[e].eps - 12 + (e === 'H' || e === 'He' ? 0 : metal)); return a;
}
/** Electron pressure from the total gas pressure Pg (dyn/cm^2), all 17 elements, by bisection on log Pe. Returns {Pe, iterations}. */
export function solvePe(T: number, Pg: number, metal = 0): number {
  const ab = abundances(metal), els = Object.keys(ab);
  // Pg = Pe + P_atoms+ions with N_atoms = sum ab * N_H ; n_e = sum ab * (electrons per atom) * N_H
  const resid = (lpe: number) => {
    const Pe = Math.exp(lpe); let ne = 0, nat = 0; for (const e of els) { const f = stages(e, T, Pe); ne += ab[e] * electronsPerAtom(f); nat += ab[e]; }
    // unknown N_H: Pe = N_H kT ne, Pg = Pe + N_H kT nat => Pg = Pe (1 + nat / ne)
    return Math.log(Pe * (1 + nat / Math.max(ne, 1e-300))) - Math.log(Pg);
  };
  let lo = Math.log(Pg * 1e-14), hi = Math.log(Pg);
  for (let i = 0; i < 100; i++) { const m = 0.5 * (lo + hi); if (resid(m) > 0) hi = m; else lo = m; }
  return Math.exp(0.5 * (lo + hi));
}

export type Atmos = {
  T: number; Pe: number; fH: [number, number, number]; fHe: [number, number, number]; fCa: [number, number, number];
  /** Fraction of all hydrogen in n = 2 (Boltzmann with g = 8, neutral part only). */ n2: number;
  /** Fraction of all hydrogen in n = 1. */ n1: number;
  /** N(Ca II ground) / N(H n = 2) */ caHratio: number;
};
const EPS_H = 13.598434599702, E2 = EPS_H * 0.75;
/** Hydrogen n = 2 fraction (of all hydrogen) and Ca II / H n = 2 population ratio at T and Pe. */
export function atmosphere(T: number, Pe: number, metal = 0): Atmos {
  const fH = stages('H', T, Pe), fHe = stages('He', T, Pe), fCa = stages('Ca', T, Pe), UH = partition('H', 0, T);
  const n2 = fH[0] * 8 * Math.exp(-E2 * EV / (K_B * T)) / UH, n1 = fH[0] * 2 / UH;
  const nCaH = Math.pow(10, ELEMENTS.Ca.eps - 12 + metal), caGround = nCaH * fCa[1] * 2 / partition('Ca', 1, T);
  return { T, Pe, fH, fHe, fCa, n2, n1, caHratio: n2 > 0 ? caGround / n2 : Infinity };
}
/** Excited-state population of a level relative to the stage total (Boltzmann): g / U exp(-E / kT). */
export const boltzmann = (el: string, stage: number, T: number, g: number, E_eV: number) => g / partition(el, stage, T) * Math.exp(-E_eV * EV / (K_B * T));

/** Temperature of the maximum of a function on a log grid, refined with a parabola in log T. */
export function peakT(f: (T: number) => number, lo = 3000, hi = 30000, n = 400): { T: number; v: number } {
  let bi = 0, bv = -Infinity; const g: number[] = [];
  for (let i = 0; i <= n; i++) { const T = lo * Math.pow(hi / lo, i / n); g.push(f(T)); if (g[i] > bv) { bv = g[i]; bi = i; } }
  if (bi === 0 || bi === n) return { T: lo * Math.pow(hi / lo, bi / n), v: bv };
  const a = g[bi - 1], b = g[bi], c = g[bi + 1], d = a - 2 * b + c, off = d !== 0 ? 0.5 * (a - c) / d : 0;
  return { T: lo * Math.pow(hi / lo, (bi + off) / n), v: b - 0.25 * (a - c) * off };
}
/** Temperature at which a stage fraction function crosses 1/2 (bisection on log T). */
export function halfT(f: (T: number) => number, lo = 2000, hi = 80000): number {
  let a = Math.log(lo), b = Math.log(hi); const fa = f(lo) - 0.5;
  for (let i = 0; i < 60; i++) { const m = 0.5 * (a + b), v = f(Math.exp(m)) - 0.5; if ((v > 0) === (fa > 0)) a = m; else b = m; }
  return Math.exp(0.5 * (a + b));
}

/** Dwarf-sequence spectral types and effective temperatures, Pecaut and Mamajek (2013). */
export const SPT: [string, number][] = [['O3', 44900], ['O5', 41400], ['O9', 33300], ['B0', 31400], ['B2', 20600], ['B5', 15700], ['B8', 12300], ['A0', 9700], ['A2', 8800], ['A5', 8100], ['A7', 7760], ['F0', 7220], ['F2', 6820], ['F5', 6550], ['F8', 6180], ['G0', 5930], ['G2', 5770], ['G5', 5660], ['G8', 5480], ['K0', 5270], ['K2', 5100], ['K5', 4440], ['M0', 3850], ['M2', 3560], ['M4', 3210]];
/** Nearest listed spectral type (main sequence) for an effective temperature. */
export function spectralType(T: number): string {
  if (T > SPT[0][1] * 1.05) return 'hotter than O3'; if (T < SPT[SPT.length - 1][1] * 0.93) return 'cooler than M4';
  let best = SPT[0], bd = Infinity; for (const s of SPT) { const d = Math.abs(Math.log(T / s[1])); if (d < bd) { bd = d; best = s; } } return best[0] + 'V';
}
