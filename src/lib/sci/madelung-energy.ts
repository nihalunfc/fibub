// Madelung energy: Ewald summation of the Coulomb energy of any periodic array of point charges (Ewald 1921; the
// formulation of de Leeuw, Perram and Smith 1980), the Madelung constants that follow from it, the Born-Lande and
// Born-Mayer lattice energies, the Kapustinskii equation and the Born-Haber cycle. Plain TypeScript, no DOM.
import { erfc } from './special-functions.ts';

export type V3 = [number, number, number];
export type Cell = { a: number; b: number; c: number; alpha: number; beta: number; gamma: number };
export type Site = { label: string; q: number; frac: V3 };
export type Structure = { cell: Cell; sites: Site[] };

/** e^2 / (4 pi eps0) in eV Angstrom (CODATA 2018). */
export const KE_EV_A = 14.399645352;
/** 1 eV per formula unit in kJ/mol. */
export const EV_TO_KJMOL = 96.48533212;

const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** Lattice vectors (rows) with a along x and b in the xy plane. Angles in degrees. Returns null for an impossible cell. */
export function cellVectors(c: Cell): [V3, V3, V3] | null {
  const r = Math.PI / 180, ca = Math.cos(c.alpha * r), cb = Math.cos(c.beta * r), cg = Math.cos(c.gamma * r), sg = Math.sin(c.gamma * r);
  if (!(c.a > 0 && c.b > 0 && c.c > 0) || !(sg > 1e-9)) return null;
  const cy = (ca - cb * cg) / sg, cz2 = 1 - cb * cb - cy * cy;
  if (!(cz2 > 1e-12)) return null;
  return [[c.a, 0, 0], [c.b * cg, c.b * sg, 0], [c.c * cb, c.c * cy, c.c * Math.sqrt(cz2)]];
}
export const cellVolume = (v: [V3, V3, V3]) => Math.abs(dot(v[0], cross(v[1], v[2])));
export const cartesian = (v: [V3, V3, V3], f: V3): V3 => [0, 1, 2].map((k) => f[0] * v[0][k] + f[1] * v[1][k] + f[2] * v[2][k]) as V3;

export type EwaldResult = {
  /** energy of the cell in e^2 / Angstrom (Gaussian units) */
  energy: number; eV: number;
  /** electrostatic potential at each site in e / Angstrom (volts = this x 14.3996) */
  potentials: number[];
  alpha: number; realCut: number; recipCut: number; nReal: number; nRecip: number;
  netCharge: number; volume: number;
  parts: { real: number; recip: number; self: number; background: number };
};

/** Ewald sum. `alpha` is the splitting parameter (1/Angstrom); default balances the real and reciprocal sums.
 *  `tol` sets the size of the first neglected terms (relative to the unit charge). */
export function ewald(st: Structure, opts: { alpha?: number; tol?: number } = {}): EwaldResult {
  const v = cellVectors(st.cell);
  if (!v) throw new Error('The cell is not a real parallelepiped: check the lengths and angles.');
  const N = st.sites.length, V = cellVolume(v);
  const tol = opts.tol ?? 1e-14;
  const alpha = opts.alpha ?? Math.sqrt(Math.PI) * Math.pow(N / (V * V), 1 / 6);
  const s = Math.sqrt(-Math.log(tol));
  const rc = s / alpha, kc = 2 * alpha * s;
  const q = st.sites.map((x) => x.q), pos = st.sites.map((x) => cartesian(v, x.frac));
  const Q = q.reduce((a, b) => a + b, 0);
  // reciprocal lattice (with the 2 pi)
  const T = 2 * Math.PI / V;
  const bv: [V3, V3, V3] = [cross(v[1], v[2]), cross(v[2], v[0]), cross(v[0], v[1])].map((c) => [c[0] * T, c[1] * T, c[2] * T] as V3) as [V3, V3, V3];
  const len = (a: V3) => Math.sqrt(dot(a, a));
  // real space: n_i up to rc |b_i| / (2 pi) + 1
  const nr = bv.map((b) => Math.ceil((rc * len(b)) / (2 * Math.PI)) + 1);
  const phiReal = new Float64Array(N);
  let nReal = 0;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const dx = pos[i][0] - pos[j][0], dy = pos[i][1] - pos[j][1], dz = pos[i][2] - pos[j][2];
    let sum = 0;
    for (let a = -nr[0]; a <= nr[0]; a++) for (let b = -nr[1]; b <= nr[1]; b++) for (let c = -nr[2]; c <= nr[2]; c++) {
      if (i === j && a === 0 && b === 0 && c === 0) continue;
      const x = dx + a * v[0][0] + b * v[1][0] + c * v[2][0], y = dy + a * v[0][1] + b * v[1][1] + c * v[2][1], z = dz + a * v[0][2] + b * v[1][2] + c * v[2][2];
      const r = Math.sqrt(x * x + y * y + z * z);
      if (r > rc) continue;
      sum += erfc(alpha * r) / r; nReal++;
    }
    phiReal[i] += q[j] * sum;
  }
  // reciprocal space: h_i up to kc |a_i| / (2 pi)
  const nk = v.map((a) => Math.ceil((kc * len(a)) / (2 * Math.PI)));
  const phiRecip = new Float64Array(N);
  let nRecip = 0;
  const c4 = 4 * alpha * alpha, pref = (4 * Math.PI) / V;
  const cs = new Float64Array(N), sn = new Float64Array(N);
  for (let h = -nk[0]; h <= nk[0]; h++) for (let k = -nk[1]; k <= nk[1]; k++) for (let l = -nk[2]; l <= nk[2]; l++) {
    if (h === 0 && k === 0 && l === 0) continue;
    const kx = h * bv[0][0] + k * bv[1][0] + l * bv[2][0], ky = h * bv[0][1] + k * bv[1][1] + l * bv[2][1], kz = h * bv[0][2] + k * bv[1][2] + l * bv[2][2];
    const k2 = kx * kx + ky * ky + kz * kz;
    if (k2 > kc * kc) continue;
    const w = Math.exp(-k2 / c4) / k2;
    let Sr = 0, Si = 0;
    for (let j = 0; j < N; j++) { const ph = kx * pos[j][0] + ky * pos[j][1] + kz * pos[j][2]; cs[j] = Math.cos(ph); sn[j] = Math.sin(ph); Sr += q[j] * cs[j]; Si += q[j] * sn[j]; }
    // Re[ S e^{-i k.r_i} ] = Sr cos + Si sin
    for (let i = 0; i < N; i++) phiRecip[i] += pref * w * (Sr * cs[i] + Si * sn[i]);
    nRecip++;
  }
  const self = (-2 * alpha) / Math.sqrt(Math.PI), bg = (-Math.PI * Q) / (V * alpha * alpha);
  const potentials = Array.from({ length: N }, (_, i) => phiReal[i] + phiRecip[i] + self * q[i] + bg);
  let eReal = 0, eRecip = 0, eSelf = 0;
  for (let i = 0; i < N; i++) { eReal += 0.5 * q[i] * phiReal[i]; eRecip += 0.5 * q[i] * phiRecip[i]; eSelf += 0.5 * q[i] * self * q[i]; }
  const eBg = (-Math.PI * Q * Q) / (2 * V * alpha * alpha);
  const energy = eReal + eRecip + eSelf + eBg;
  return { energy, eV: energy * KE_EV_A, potentials, alpha, realCut: rc, recipCut: kc, nReal, nRecip, netCharge: Q, volume: V, parts: { real: eReal, recip: eRecip, self: eSelf, background: eBg } };
}

// ---------------------------------------------------------------- structure analysis
export type Species = { label: string; q: number; count: number; potential: number; nearest: number };
export type Analysis = {
  ewald: EwaldResult; check: EwaldResult;
  species: Species[];
  /** formula units per cell (greatest common divisor of the species counts) */
  Z: number; formula: string;
  /** shortest distance between ions of opposite charge, Angstrom */
  r0: number; r0Pair: [string, string];
  /** energy per formula unit, eV */
  eFu: number;
  /** charge product |z+ z-| from the most charged cation and anion */
  zz: number; zPlus: number; zMinus: number;
  /** number of ions per formula unit (Kapustinskii's nu) */
  nu: number;
  /** Madelung constants: energy per formula unit as -M e^2 |z+ z-| / (4 pi eps0 r0) */
  M: number;
  /** the same with the cell edge a in place of r0 */
  Ma: number;
  /** energy per formula unit in e^2/r0 units without the charge product */
  Mraw: number;
  alphaDiff: number;
  warnings: string[];
};

export function parseSites(text: string): { sites: Site[]; error: string } {
  const sites: Site[] = [];
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i].replace(/#.*/, '').trim();
    if (!ln) continue;
    const p = ln.split(/[\s,;]+/);
    if (p.length < 5) return { sites, error: `Line ${i + 1}: write the name, the charge and x y z, for example "Na 1 0 0 0".` };
    const nums = p.slice(1, 5).map((s) => Number(s.replace('−', '-').replace(/\/.*/, (m) => '')));
    // fractions like 1/3 or 2/3 are allowed
    const val = (s: string) => { s = s.replace('−', '-'); if (s.includes('/')) { const [a, b] = s.split('/').map(Number); return a / b; } return Number(s); };
    const q = val(p[1]), f = [val(p[2]), val(p[3]), val(p[4])];
    void nums;
    if (![q, ...f].every(Number.isFinite)) return { sites, error: `Line ${i + 1}: the charge and the three fractional coordinates must be numbers (1/3 is fine).` };
    sites.push({ label: p[0], q, frac: f as V3 });
  }
  if (sites.length < 2) return { sites, error: 'Give at least two ions.' };
  if (sites.length > 400) return { sites, error: 'At most 400 ions in the cell.' };
  return { sites, error: '' };
}

export function analyse(st: Structure): Analysis {
  const v = cellVectors(st.cell);
  if (!v) throw new Error('The cell is not a real parallelepiped: check the lengths and angles.');
  const e = ewald(st);
  const chk = ewald(st, { alpha: e.alpha * 1.35, tol: 1e-13 });
  const warnings: string[] = [];
  // overlaps and nearest neighbours (search the neighbouring cells)
  const pos = st.sites.map((s) => cartesian(v, s.frac));
  const N = st.sites.length;
  const near = new Array(N).fill(Infinity);
  let r0 = Infinity, pair: [string, string] = ['', ''], rmin = Infinity;
  const nmax = [0, 1, 2].map((k) => { const b = cross(v[(k + 1) % 3], v[(k + 2) % 3]); const h = cellVolume(v) / Math.sqrt(dot(b, b)); return Math.ceil(6 / h) + 1; });
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let a = -nmax[0]; a <= nmax[0]; a++) for (let b = -nmax[1]; b <= nmax[1]; b++) for (let c = -nmax[2]; c <= nmax[2]; c++) {
    if (i === j && !a && !b && !c) continue;
    const x = pos[j][0] - pos[i][0] + a * v[0][0] + b * v[1][0] + c * v[2][0], y = pos[j][1] - pos[i][1] + a * v[0][1] + b * v[1][1] + c * v[2][1], z = pos[j][2] - pos[i][2] + a * v[0][2] + b * v[1][2] + c * v[2][2];
    const r = Math.sqrt(x * x + y * y + z * z);
    if (r < 1e-6) { rmin = 0; continue; }
    if (r < near[i]) near[i] = r;
    if (r < rmin) rmin = r;
    if (st.sites[i].q * st.sites[j].q < 0 && r < r0) { r0 = r; pair = [st.sites[i].label, st.sites[j].label]; }
  }
  if (rmin < 0.3) warnings.push('Two ions sit on top of each other (closer than 0.3 Angstrom). The sum is meaningless: check the coordinates.');
  // species
  const map = new Map<string, Species & { sum: number }>();
  st.sites.forEach((s, i) => {
    const key = s.label + '|' + s.q;
    const m = map.get(key) ?? { label: s.label, q: s.q, count: 0, potential: 0, nearest: Infinity, sum: 0 };
    m.count++; m.sum += e.potentials[i]; m.nearest = Math.min(m.nearest, near[i]); map.set(key, m);
  });
  const species: Species[] = [...map.values()].map((m) => ({ label: m.label, q: m.q, count: m.count, potential: m.sum / m.count, nearest: m.nearest }));
  const Z = species.map((s) => s.count).reduce((a, b) => gcd(a, b), 0) || 1;
  const formula = [...species].sort((x, y) => y.q - x.q).map((s) => s.label + (s.count / Z === 1 ? '' : String(s.count / Z))).join('');
  const eFu = e.eV / Z;
  const pos_ = species.filter((s) => s.q > 0).map((s) => s.q), neg = species.filter((s) => s.q < 0).map((s) => -s.q);
  const zPlus = pos_.length ? Math.max(...pos_) : 0, zMinus = neg.length ? Math.max(...neg) : 0;
  const zz = zPlus * zMinus;
  const nu = species.reduce((a, s) => a + s.count, 0) / Z;
  if (Math.abs(e.netCharge) > 1e-9) warnings.push(`The cell has a net charge of ${+e.netCharge.toFixed(6)} e. A uniform neutralising background is added, so the energy is not a lattice energy.`);
  if (!Number.isFinite(r0)) warnings.push('There is no pair of ions with opposite charges, so there is no Madelung constant.');
  const Mraw = Number.isFinite(r0) ? (-eFu * r0) / KE_EV_A : NaN;
  const M = zz > 0 ? Mraw / zz : NaN;
  const Ma = zz > 0 ? (-eFu * st.cell.a) / KE_EV_A / zz : NaN;
  return { ewald: e, check: chk, species, Z, formula, r0, r0Pair: pair, eFu, zz, zPlus, zMinus, nu, M, Ma, Mraw, alphaDiff: Math.abs(e.energy - chk.energy), warnings };
}

// ---------------------------------------------------------------- lattice energy models
/** Born exponent n from the noble-gas core of each ion: He 5, Ne 7, Ar 9, Kr 10, Xe 12 (Pauling), averaged over the ions. */
export const BORN_N: Record<string, number> = { He: 5, Ne: 7, Ar: 9, Kr: 10, Xe: 12 };

/** Electrostatic lattice energy per mole of formula units (kJ/mol, negative = bound) from the Ewald energy per formula unit (eV). */
export const electrostaticKJ = (eFu: number) => eFu * EV_TO_KJMOL;
/** Born-Lande: U = U_el (1 - 1/n). */
export const bornLande = (uEl: number, n: number) => uEl * (1 - 1 / n);
/** Born-Mayer: U = U_el (1 - rho / r0), rho about 0.345 Angstrom. */
export const bornMayer = (uEl: number, r0: number, rho = 0.345) => uEl * (1 - rho / r0);
/** Kapustinskii (1956): U = K nu |z+ z-| / (r+ + r-) (1 - d / (r+ + r-)), K = 1.2025e-4 J m / mol, d = 3.45e-11 m. Radii in Angstrom, result in kJ/mol (negative). */
export function kapustinskii(nu: number, zPlus: number, zMinus: number, rSum: number): number {
  const K = 1.2025e-4, d = 3.45e-11, r = rSum * 1e-10;
  return -((K * nu * zPlus * zMinus) / r) * (1 - d / r) / 1000;
}
/** The Born-Landé exponent for two ions given the noble gas cores, e.g. ['Ne','Ar'] gives 8. Returns NaN for an unknown core. */
export const bornExponent = (cores: string[]) => { const v = cores.map((c) => BORN_N[c]); return v.every(Number.isFinite) ? v.reduce((a, b) => a + b, 0) / v.length : NaN; };

/** Shannon (1976) ionic radii, six-fold coordination, Angstrom: for the Kapustinskii quick-fill. */
export const SHANNON6: Record<string, number> = { 'Li+': 0.76, 'Na+': 1.02, 'K+': 1.38, 'Rb+': 1.52, 'Cs+': 1.67, 'Mg2+': 0.72, 'Ca2+': 1.0, 'Sr2+': 1.18, 'Ba2+': 1.35, 'Zn2+': 0.74, 'Al3+': 0.535, 'Ti4+': 0.605, 'F-': 1.33, 'Cl-': 1.81, 'Br-': 1.96, 'I-': 2.2, 'O2-': 1.4, 'S2-': 1.84 };

export type BornHaber = { dHf: number; sub: number; ionisation: number; atomisation: number; affinity: number };
/** Lattice enthalpy (kJ/mol, negative, gaseous ions to solid) that closes the cycle: dHf = sub + atomisation + ionisation + affinity + lattice. */
export const latticeFromCycle = (b: BornHaber) => b.dHf - (b.sub + b.atomisation + b.ionisation + b.affinity);
/** Formation enthalpy predicted from a computed lattice energy. */
export const formationFromLattice = (b: Omit<BornHaber, 'dHf'>, lattice: number) => b.sub + b.atomisation + b.ionisation + b.affinity + lattice;

// ---------------------------------------------------------------- presets
const fcc: V3[] = [[0, 0, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sites = (label: string, q: number, pts: V3[]): Site[] => pts.map((frac) => ({ label, q, frac }));
const cub = (a: number): Cell => ({ a, b: a, c: a, alpha: 90, beta: 90, gamma: 90 });
const rock = (m: string, qm: number, x: string, a: number): Structure => ({ cell: cub(a), sites: [...sites(m, qm, fcc), ...sites(x, -qm, fcc.map((p) => add(p, [0.5, 0, 0])))] });
const u = 0.3053;
export type Preset = {
  id: string; name: string; note: string; structure: Structure; born: number; rho?: number;
  radii?: [number, number]; cycle?: BornHaber; ref?: string;
};
export const PRESETS: Preset[] = [
  { id: 'nacl', name: 'Rock salt, NaCl', note: 'The textbook case: M = 1.7476 relative to the Na-Cl distance.', structure: rock('Na', 1, 'Cl', 5.64), born: 8, radii: [1.02, 1.81], cycle: { dHf: -411.2, sub: 107.5, ionisation: 495.8, atomisation: 121.7, affinity: -348.6 } },
  { id: 'kcl', name: 'Rock salt, KCl', note: 'Same structure as NaCl with bigger ions.', structure: rock('K', 1, 'Cl', 6.293), born: 9, radii: [1.38, 1.81], cycle: { dHf: -436.7, sub: 89, ionisation: 418.8, atomisation: 121.7, affinity: -348.6 } },
  { id: 'mgo', name: 'Rock salt, MgO', note: 'Charges of 2+ and 2-: four times the pull of NaCl at a similar spacing.', structure: rock('Mg', 2, 'O', 4.212), born: 7, radii: [0.72, 1.4], cycle: { dHf: -601.6, sub: 147.7, ionisation: 2188.4, atomisation: 249.2, affinity: 657 } },
  { id: 'cscl', name: 'Caesium chloride, CsCl', note: 'Body-centred cubic with eight neighbours each: M = 1.7627.', structure: { cell: cub(4.123), sites: [{ label: 'Cs', q: 1, frac: [0, 0, 0] }, { label: 'Cl', q: -1, frac: [0.5, 0.5, 0.5] }] }, born: 10.5, radii: [1.67, 1.81] },
  { id: 'zns', name: 'Zinc blende, ZnS', note: 'Diamond-like, four neighbours: M = 1.6381.', structure: { cell: cub(5.4093), sites: [...sites('Zn', 2, fcc), ...sites('S', -2, fcc.map((p) => add(p, [0.25, 0.25, 0.25])))] }, born: 9, radii: [0.74, 1.84] },
  { id: 'wurtzite', name: 'Wurtzite, ZnS', note: 'Hexagonal cousin of zinc blende, nearly the same energy (M = 1.6413 for the ideal shape).', structure: { cell: { a: 3.8227, b: 3.8227, c: 6.2607, alpha: 90, beta: 90, gamma: 120 }, sites: [{ label: 'Zn', q: 2, frac: [1 / 3, 2 / 3, 0] }, { label: 'Zn', q: 2, frac: [2 / 3, 1 / 3, 0.5] }, { label: 'S', q: -2, frac: [1 / 3, 2 / 3, 0.3748] }, { label: 'S', q: -2, frac: [2 / 3, 1 / 3, 0.8748] }] }, born: 9 },
  { id: 'caf2', name: 'Fluorite, CaF2', note: 'Ca2+ on a face-centred cube, F- in all eight tetrahedral holes.', structure: { cell: cub(5.463), sites: [...sites('Ca', 2, fcc), ...sites('F', -1, fcc.flatMap((p) => [add(p, [0.25, 0.25, 0.25]), add(p, [0.75, 0.75, 0.75])]))] }, born: 8, radii: [1.0, 1.33], cycle: { dHf: -1219.6, sub: 177.8, ionisation: 1735.2, atomisation: 158.8, affinity: -656 } },
  { id: 'li2o', name: 'Antifluorite, Li2O', note: 'Fluorite turned inside out: the anion makes the face-centred cube.', structure: { cell: cub(4.619), sites: [...sites('O', -2, fcc), ...sites('Li', 1, fcc.flatMap((p) => [add(p, [0.25, 0.25, 0.25]), add(p, [0.75, 0.75, 0.75])]))] }, born: 7, radii: [0.76, 1.4] },
  { id: 'rutile', name: 'Rutile, TiO2', note: 'Tetragonal, with one free coordinate u (0.3053). Madelung constants of low-symmetry crystals depend on the convention, so compare energies, not M.', structure: { cell: { a: 4.5937, b: 4.5937, c: 2.9587, alpha: 90, beta: 90, gamma: 90 }, sites: [{ label: 'Ti', q: 4, frac: [0, 0, 0] }, { label: 'Ti', q: 4, frac: [0.5, 0.5, 0.5] }, { label: 'O', q: -2, frac: [u, u, 0] }, { label: 'O', q: -2, frac: [-u, -u, 0] }, { label: 'O', q: -2, frac: [0.5 + u, 0.5 - u, 0.5] }, { label: 'O', q: -2, frac: [0.5 - u, 0.5 + u, 0.5] }] }, born: 8, radii: [0.605, 1.4] },
  { id: 'srtio3', name: 'Perovskite, SrTiO3', note: 'Cubic perovskite with Sr2+ at the corner, Ti4+ in the middle and O2- on the face centres.', structure: { cell: cub(3.905), sites: [{ label: 'Sr', q: 2, frac: [0, 0, 0] }, { label: 'Ti', q: 4, frac: [0.5, 0.5, 0.5] }, ...sites('O', -2, [[0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]])] }, born: 8 },
  { id: 'own', name: 'Your own structure', note: 'Type the cell and the ions yourself.', structure: { cell: cub(4), sites: [{ label: 'M', q: 1, frac: [0, 0, 0] }, { label: 'X', q: -1, frac: [0.5, 0.5, 0.5] }] }, born: 8 },
];

export const sitesToText = (s: Site[]) => s.map((x) => `${x.label} ${x.q} ${x.frac.map((f) => +f.toFixed(6)).join(' ')}`).join('\n');
