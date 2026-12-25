// Lattice thermal conductivity from the phonon Boltzmann equation in the relaxation-time approximation
// (single-mode relaxation time, with Callaway's correction for normal processes). Isotropic branches with a
// Debye (linear) or Born-von Karman (sine) dispersion, Umklapp + isotope + boundary + normal scattering combined by
// Matthiessen's rule. Plain TypeScript, no DOM.
// Method: Callaway 1959 Phys. Rev. 113, 1046; Holland 1963 Phys. Rev. 132, 2461; Klemens 1955 Proc. R. Soc. A 68, 1113 (isotopes, Umklapp);
// Casimir 1938 Physica 5, 495 and Ziman 1960 (boundary); Tamura 1983 Phys. Rev. B 27, 858 (isotope strength Gamma);
// Morelli, Heremans and Slack 2002 Phys. Rev. B 66, 195304 (Umklapp form B w^2 T exp(-theta/3T)).
export const KB = 1.380649e-23; // J/K (2019 SI)
export const HBAR = 1.054571817e-34; // J s (2019 SI)

export type Branch = { name: string; v: number; g: number };
export type Disp = 'debye' | 'bvk';
export type Params = {
  branches: Branch[];
  /** atoms per cubic metre */
  n: number;
  disp: Disp;
  /** Umklapp: rate = BU w^2 T exp(-thetaU / (aU T)) */
  BU: number; thetaU: number; aU: number;
  /** isotope: rate = Aiso w^4 */
  Aiso: number;
  /** normal processes: rate = BN w^2 T^3 (0 = none, which is the single-mode relaxation-time limit) */
  BN: number;
  /** boundary scattering length in metres (Infinity = bulk), and specularity p in [0,1) */
  L: number; p: number;
};

export const PRESET_SI: Params = {
  branches: [{ name: 'LA', v: 8430, g: 1 }, { name: 'TA', v: 5840, g: 2 }],
  n: 4.996e28, disp: 'bvk', BU: 0, thetaU: 645, aU: 3, Aiso: 0, BN: 0, L: Infinity, p: 0,
};

/** Atoms per cubic metre of a cubic crystal: N atoms in a cube of side a (angstrom). */
export const densityFromCell = (aAng: number, atomsPerCell: number) => atomsPerCell / (aAng * 1e-10) ** 3;
/** Debye wave vector (6 pi^2 n)^(1/3). */
export const qDebye = (n: number) => Math.cbrt(6 * Math.PI * Math.PI * n);

/** Mass-disorder strength Gamma = sum f_i (1 - m_i / mbar)^2 for isotope fractions f and masses m (Tamura 1983). */
export function gammaIsotopes(iso: { f: number; m: number }[]): { gamma: number; mbar: number } {
  const F = iso.reduce((s, x) => s + x.f, 0), mbar = iso.reduce((s, x) => s + x.f * x.m, 0) / F;
  return { gamma: iso.reduce((s, x) => s + (x.f / F) * (1 - x.m / mbar) ** 2, 0), mbar };
}
/** Isotope scattering rate coefficient A = Gamma V0 / (4 pi vbar^3) with V0 = 1/n and 3/vbar^3 = sum g/v^3. */
export function isotopeA(gamma: number, n: number, branches: Branch[]): number {
  const gs = branches.reduce((s, b) => s + b.g, 0), inv3 = branches.reduce((s, b) => s + b.g / b.v ** 3, 0) / gs;
  return (gamma / n / (4 * Math.PI)) * inv3;
}
/** Casimir length (m) for common shapes; sizes in metres. */
export function casimirLength(shape: 'bulk' | 'cylinder' | 'square' | 'film', a: number, b?: number): number {
  if (shape === 'bulk') return Infinity;
  if (shape === 'square') return 1.12 * Math.sqrt(a * (b ?? a));
  return a; // cylinder: its diameter; film: its thickness
}

export function validate(P: Params): string {
  if (!P.branches.length) return 'Add at least one phonon branch.';
  for (const b of P.branches) { if (!(b.v > 0) || !Number.isFinite(b.v)) return `Branch ${b.name}: the sound speed must be a number above 0.`; if (!(b.g >= 1) || !Number.isFinite(b.g)) return `Branch ${b.name}: the number of branches must be 1 or more.`; }
  if (!(P.n > 0) || !Number.isFinite(P.n)) return 'The atom density must be a number above 0.';
  if (!(P.thetaU > 0) || !(P.aU > 0)) return 'The Umklapp temperature and its divisor must be above 0.';
  if (![P.BU, P.Aiso, P.BN].every((x) => Number.isFinite(x) && x >= 0)) return 'Scattering strengths must be numbers, 0 or more.';
  if (!(P.L > 0)) return 'The boundary length must be above 0 (or leave the sample bulk).';
  if (!(P.p >= 0 && P.p < 1)) return 'The specularity p must be from 0 (rough) to just below 1 (mirror).';
  return '';
}

type Grid = { q: number; w: number; v: number; dq3: number; x: (T: number) => number };
const NS = 1601, S0 = Math.log(1e-7);
function grid(P: Params, b: Branch): Grid[] {
  const qm = qDebye(P.n), out: Grid[] = [];
  const wm = P.disp === 'bvk' ? (2 / Math.PI) * b.v * qm : b.v * qm;
  for (let i = 0; i < NS; i++) {
    const s = S0 * (1 - i / (NS - 1)), q = qm * Math.exp(s);
    const w = P.disp === 'bvk' ? wm * Math.sin((Math.PI * q) / (2 * qm)) : b.v * q;
    const v = P.disp === 'bvk' ? b.v * Math.cos((Math.PI * q) / (2 * qm)) : b.v;
    // Simpson weight in s of q^3 ds
    const wt = (i === 0 || i === NS - 1 ? 1 : i % 2 ? 4 : 2) * (-S0 / (NS - 1)) / 3;
    out.push({ q, w, v, dq3: q ** 3 * wt, x: (T: number) => (HBAR * w) / (KB * T) });
  }
  return out;
}
const key = (P: Params) => JSON.stringify([P.branches, P.n, P.disp]);
let lastKey = '', lastGrid: Grid[][] = [];
function grids(P: Params): Grid[][] { const k = key(P); if (k !== lastKey) { lastKey = k; lastGrid = P.branches.map((b) => grid(P, b)); } return lastGrid; }

/** k_B x^2 e^x / (e^x - 1)^2, the heat capacity of one mode, stable for large x. */
export function cMode(x: number): number {
  if (x > 700) return 0;
  if (x < 1e-4) return KB * (1 - (x * x) / 12);
  const e = Math.exp(-x); return (KB * x * x * e) / ((1 - e) * (1 - e));
}

export type Rates = { U: number; I: number; B: number; N: number; R: number };
export function rates(P: Params, w: number, v: number, T: number): Rates {
  const U = P.BU * w * w * T * Math.exp(-P.thetaU / (P.aU * T)), I = P.Aiso * w ** 4;
  const B = Number.isFinite(P.L) ? ((v / P.L) * (1 - P.p)) / (1 + P.p) : 0, N = P.BN * w * w * T ** 3;
  return { U, I, B, N, R: U + I + B };
}

export type Result = { kappa: number; k1: number; k2: number; perBranch: { name: string; kappa: number }[]; theta: number };
export function kappa(P: Params, T: number): Result {
  const G = grids(P); let N = 0, D = 0, k1 = 0; const pb: { name: string; kappa: number }[] = [];
  P.branches.forEach((b, s) => {
    let ks = 0;
    for (const m of G[s]) {
      const r = rates(P, m.w, m.v, T), tot = r.R + r.N; if (!(tot > 0)) continue;
      const tc = 1 / tot, C = cMode(m.x(T));
      ks += b.g * C * m.v * m.v * tc * m.dq3;
      if (r.N > 0) { const a = C / (HBAR * m.w); N += b.g * a * m.q * m.v * (r.N / tot) * m.dq3; D += b.g * m.q * m.q * (T / m.w) * a * ((r.N * r.R) / tot) * m.dq3; }
    }
    ks /= 6 * Math.PI * Math.PI; k1 += ks; pb.push({ name: b.name, kappa: ks });
  });
  const k2 = N > 0 && D > 0 ? (HBAR * T * N * N) / (6 * Math.PI * Math.PI * D) : 0;
  return { kappa: k1 + k2, k1, k2, perBranch: pb, theta: debyeTemperature(P) };
}
/** Average sound speed, 3 / vbar^3 = sum over branches of g / v^3 (the usual Debye average of one longitudinal and two transverse speeds). */
export function averageSpeed(branches: Branch[]): number {
  const gs = branches.reduce((s, b) => s + b.g, 0), inv3 = branches.reduce((s, b) => s + b.g / b.v ** 3, 0) / gs;
  return Math.cbrt(1 / inv3);
}
/** Debye temperature from the average sound speed: theta = hbar vbar qD / kB. */
export function debyeTemperature(P: Params): number {
  return (HBAR * qDebye(P.n) * averageSpeed(P.branches)) / KB;
}
export const kappaCurve = (P: Params, Ts: number[]) => Ts.map((T) => kappa(P, T).kappa);

/** Find BU so that kappa(T0) equals the target; returns null when the target is out of reach. */
export function fitBU(P: Params, T0: number, target: number): number | null {
  const f = (B: number) => kappa({ ...P, BU: B }, T0).kappa - target;
  let lo = 1e-30, hi = 1e-10;
  if (f(lo) < 0) return null;
  while (f(hi) > 0 && hi < 1e5) hi *= 10;
  if (f(hi) > 0) return null;
  for (let i = 0; i < 80; i++) { const mid = Math.sqrt(lo * hi); if (f(mid) > 0) lo = mid; else hi = mid; }
  return Math.sqrt(lo * hi);
}

export type Accum = { mfp: number[]; cum: number[]; total: number; mfp50: number; mfp80: number };
/** Cumulative conductivity against mean free path Lambda = v tau (bulk, boundary scattering left out). Uses the relaxation-time part. */
export function accumulation(P: Params, T: number, nbin = 120): Accum {
  const G = grids(P), bulk = { ...P, L: Infinity }; const items: { l: number; k: number }[] = [];
  P.branches.forEach((b, s) => { for (const m of G[s]) { const r = rates(bulk, m.w, m.v, T), tot = r.R + r.N; if (!(tot > 0)) continue; items.push({ l: m.v / tot, k: (b.g * cMode(m.x(T)) * m.v * m.v * m.dq3) / tot / (6 * Math.PI * Math.PI) }); } });
  items.sort((a, b) => a.l - b.l); const total = items.reduce((s, i) => s + i.k, 0);
  const lmin = Math.max(items[0].l, 1e-12), lmax = items[items.length - 1].l, mfp: number[] = [], cum: number[] = [];
  let acc = 0, j = 0;
  for (let i = 0; i < nbin; i++) { const l = lmin * Math.pow(lmax / lmin, i / (nbin - 1)); while (j < items.length && items[j].l <= l) acc += items[j++].k; mfp.push(l); cum.push(acc); }
  const at = (f: number) => { let a = 0; for (const it of items) { a += it.k; if (a >= f * total) return it.l; } return lmax; };
  return { mfp, cum, total, mfp50: at(0.5), mfp80: at(0.8) };
}
/** Spectral conductivity d kappa / d omega on a grid of frequencies (sum over branches), for a figure. */
export function spectral(P: Params, T: number, nbin = 120): { w: number[]; k: number[] } {
  const G = grids(P); const wmax = Math.max(...G.map((g) => g[g.length - 1].w)), w: number[] = [], k = new Array(nbin).fill(0);
  for (let i = 0; i < nbin; i++) w.push(((i + 0.5) / nbin) * wmax);
  P.branches.forEach((b, s) => { for (const m of G[s]) { const r = rates(P, m.w, m.v, T), tot = r.R + r.N; if (!(tot > 0)) continue; const idx = Math.min(nbin - 1, Math.floor((m.w / wmax) * nbin)); k[idx] += (b.g * cMode(m.x(T)) * m.v * m.v * m.dq3) / tot / (6 * Math.PI * Math.PI); } });
  return { w, k: k.map((x) => x / (wmax / nbin)) };
}

export type Shape = 'bulk' | 'cylinder' | 'square' | 'film';
export type Preset = {
  id: string; name: string; note: string;
  branches: string; aAng: number; perCell: number; disp: Disp; BU: number; thetaU: number; aU: number;
  isotopes: string; BN: number; shape: Shape; sizeNm: number; p: number; Tmin: number; Tmax: number; T0: number;
};
const SI_ISO = '27.9769265 0.92223\n28.9764947 0.04685\n29.9737702 0.03092';
const GE_ISO = '69.92425 0.2057\n71.92208 0.2745\n72.92346 0.0775\n73.92118 0.3650\n75.92140 0.0773';
/** Illustrative parameter sets. Umklapp strengths were fitted with fitBU so that kappa(300 K) of the sample equals the room-temperature value quoted in the guide. */
export const PRESETS: Preset[] = [
  { id: 'si-rod', name: 'Silicon, 5 mm rod', note: 'Natural silicon, sound speeds from the elastic constants, isotope disorder from natural abundances, Umklapp strength fitted so that kappa(300 K) = 148 W/m/K. Below about 100 K the result depends on the sample size, as in experiments.', branches: 'LA 8430 1\nTA 5840 2', aAng: 5.431, perCell: 8, disp: 'bvk', BU: 2.365436186504909e-19, thetaU: 645, aU: 3, isotopes: SI_ISO, BN: 0, shape: 'cylinder', sizeNm: 5e6, p: 0, Tmin: 10, Tmax: 800, T0: 300 },
  { id: 'si-wire', name: 'Silicon nanowire, 100 nm', note: 'The same silicon with diffuse (rough) surfaces on a 100 nm wire: boundary scattering cuts kappa to about a third of bulk at room temperature.', branches: 'LA 8430 1\nTA 5840 2', aAng: 5.431, perCell: 8, disp: 'bvk', BU: 2.365436186504909e-19, thetaU: 645, aU: 3, isotopes: SI_ISO, BN: 0, shape: 'cylinder', sizeNm: 100, p: 0, Tmin: 10, Tmax: 800, T0: 300 },
  { id: 'si-film', name: 'Silicon film, 50 nm (in plane)', note: 'The same silicon as a 50 nm film, with the Casimir length set to the thickness. This is the simple Matthiessen picture; it is less exact than a full thin-film solution.', branches: 'LA 8430 1\nTA 5840 2', aAng: 5.431, perCell: 8, disp: 'bvk', BU: 2.365436186504909e-19, thetaU: 645, aU: 3, isotopes: SI_ISO, BN: 0, shape: 'film', sizeNm: 50, p: 0, Tmin: 10, Tmax: 800, T0: 300 },
  { id: 'si-callaway', name: 'Silicon with normal processes (Callaway)', note: 'Adds normal (momentum-conserving) scattering with an illustrative strength; Callaway\'s correction term gives back part of the conductivity they take away. Umklapp strength refitted to 148 W/m/K at 300 K.', branches: 'LA 8430 1\nTA 5840 2', aAng: 5.431, perCell: 8, disp: 'bvk', BU: 1.9220951305791385e-19, thetaU: 645, aU: 3, isotopes: SI_ISO, BN: 3e-25, shape: 'cylinder', sizeNm: 5e6, p: 0, Tmin: 10, Tmax: 800, T0: 300 },
  { id: 'ge-rod', name: 'Germanium, 5 mm rod', note: 'Natural germanium with Umklapp strength fitted so that kappa(300 K) = 60 W/m/K.', branches: 'LA 4865 1\nTA 3566 2', aAng: 5.658, perCell: 8, disp: 'bvk', BU: 4.155370979543385e-19, thetaU: 374, aU: 3, isotopes: GE_ISO, BN: 0, shape: 'cylinder', sizeNm: 5e6, p: 0, Tmin: 10, Tmax: 600, T0: 300 },
  { id: 'debye', name: 'Textbook Debye solid', note: 'One sound speed for all three branches, linear dispersion, no isotopes: the model of Callaway\'s first paper. The numbers are round illustrative values.', branches: 'acoustic 5000 3', aAng: 5.0, perCell: 4, disp: 'debye', BU: 3e-19, thetaU: 400, aU: 3, isotopes: '', BN: 0, shape: 'cylinder', sizeNm: 1e6, p: 0, Tmin: 5, Tmax: 600, T0: 100 },
];
