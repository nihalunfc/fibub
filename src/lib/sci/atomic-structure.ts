// Atomic structure in a central field: self-consistent radial Kohn-Sham / Hartree-Fock-Slater (X-alpha) calculations for spherical atoms and
// positive ions (Z up to 36), with Slater's screening rules and first ionisation energies. Plain TypeScript, no DOM. Hartree atomic units
// (energies in Ha = 27.2114 eV, lengths in bohr). Method: the radial equation in x = ln r on a uniform grid (Herman and Skillman 1963 use the
// same variable), second-order finite differences solved by Sturm-sequence bisection and inverse iteration, Slater's X-alpha exchange
// (Slater 1951; alpha = 2/3 is the Kohn-Sham/Dirac value) or LDA with VWN correlation (Vosko, Wilk and Nusair 1980), optional Latter (1955) tail.

export const HA_EV = 27.211386245988;
export const SYMBOLS = ['', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr'];
export const NAMES = ['', 'hydrogen', 'helium', 'lithium', 'beryllium', 'boron', 'carbon', 'nitrogen', 'oxygen', 'fluorine', 'neon', 'sodium', 'magnesium', 'aluminium', 'silicon', 'phosphorus', 'sulfur', 'chlorine', 'argon', 'potassium', 'calcium', 'scandium', 'titanium', 'vanadium', 'chromium', 'manganese', 'iron', 'cobalt', 'nickel', 'copper', 'zinc', 'gallium', 'germanium', 'arsenic', 'selenium', 'bromine', 'krypton'];
/** First ionisation energies in eV (NIST Atomic Spectra Database), Z = 1 to 36. */
export const IE_EXP = [NaN, 13.5984, 24.5874, 5.3917, 9.3227, 8.2980, 11.2603, 14.5341, 13.6181, 17.4228, 21.5645, 5.1391, 7.6462, 5.9858, 8.1517, 10.4867, 10.3600, 12.9676, 15.7596, 4.3407, 6.1132, 6.5615, 6.8281, 6.7462, 6.7665, 7.4340, 7.9025, 7.8810, 7.6398, 7.7264, 9.3942, 5.9993, 7.8994, 9.7886, 9.7524, 11.8138, 13.9996];

// ---------- electron configurations ----------
export type Shell = { n: number; l: number; f: number };
const LET = 'spdf';
const MADELUNG: [number, number][] = [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [4, 0], [3, 2], [4, 1], [5, 0], [4, 2], [5, 1]];
const cap = (l: number) => 2 * (2 * l + 1);
/** Ground-state configuration of the neutral atom of atomic number Z by the Madelung rule, with the Cr and Cu exceptions. */
export function neutralConfig(Z: number): Shell[] {
  let left = Z; const out: Shell[] = [];
  for (const [n, l] of MADELUNG) { if (left <= 0) break; const f = Math.min(cap(l), left); out.push({ n, l, f }); left -= f; }
  const get = (n: number, l: number) => out.find((s) => s.n === n && s.l === l);
  if (Z === 24 || Z === 29) { const s4 = get(4, 0)!, d3 = get(3, 2)!; s4.f -= 1; d3.f += 1; }
  return out.sort((a, b) => a.n - b.n || a.l - b.l);
}
/** Configuration of the cation with charge q (0 or more): electrons leave the highest n first, then the highest l. */
export function ionConfig(Z: number, q: number): Shell[] {
  const c = neutralConfig(Z).map((s) => ({ ...s })); let rem = q;
  while (rem > 0) {
    const live = c.filter((s) => s.f > 0); if (!live.length) break;
    live.sort((a, b) => b.n - a.n || b.l - a.l); const s = live[0]; const take = Math.min(s.f, rem); s.f -= take; rem -= take;
  }
  return c.filter((s) => s.f > 0).sort((a, b) => a.n - b.n || a.l - b.l);
}
export const configString = (c: Shell[]) => c.map((s) => `${s.n}${LET[s.l]}${s.f % 1 ? +s.f.toFixed(3) : s.f}`).join(' ');
/** Parse "1s2 2s2 2p6" or "[Ne] 3s2 3p4" (the bracket may hold He, Ne, Ar, Kr). Returns a message on bad input. */
export function parseConfig(text: string): Shell[] | string {
  const core: Record<string, number> = { He: 2, Ne: 10, Ar: 18, Kr: 36 }; const out: Shell[] = [];
  let t = text.trim(); const m = t.match(/^\[(He|Ne|Ar|Kr)\]/);
  if (m) { out.push(...neutralConfig(core[m[1]])); t = t.slice(m[0].length); }
  for (const tok of t.split(/\s+/).filter(Boolean)) {
    const k = tok.match(/^([1-6])([spdf])(\d{1,2})$/);
    if (!k) return `"${tok}" is not a subshell like 3d6 (a number from 1 to 6, one of s p d f, and the electrons in it).`;
    const n = +k[1], l = LET.indexOf(k[2]), f = +k[3];
    if (l >= n) return `There is no ${n}${k[2]} subshell (l must be below n).`;
    if (f > cap(l) || f < 1) return `${tok}: a ${k[2]} subshell holds at most ${cap(l)} electrons.`;
    if (out.some((s) => s.n === n && s.l === l)) return `${n}${k[2]} is listed twice.`;
    out.push({ n, l, f });
  }
  if (!out.length) return 'Type a configuration like 1s2 2s2 2p6.';
  return out.sort((a, b) => a.n - b.n || a.l - b.l);
}
export const electronCount = (c: Shell[]) => c.reduce((s, x) => s + x.f, 0);

// ---------- exchange and correlation ----------
export type Func = { kind: 'xa'; alpha: number } | { kind: 'lda' };
const VWN = { A: 0.0310907, x0: -0.10498, b: 3.72744, c: 12.9352 };
/** VWN (fit V of Vosko, Wilk and Nusair 1980) correlation energy per electron, Ha, for the Wigner-Seitz radius rs (non-spin-polarised). */
export function epsCVWN(rs: number): number {
  const { A, x0, b, c } = VWN, x = Math.sqrt(rs), X = x * x + b * x + c, X0 = x0 * x0 + b * x0 + c, Q = Math.sqrt(4 * c - b * b);
  const at = Math.atan(Q / (2 * x + b));
  return A * (Math.log((x * x) / X) + ((2 * b) / Q) * at - ((b * x0) / X0) * (Math.log(((x - x0) * (x - x0)) / X) + ((2 * (b + 2 * x0)) / Q) * at));
}
const CX = Math.pow(3 / Math.PI, 1 / 3);
/** Exchange(-correlation) energy per volume and potential at electron density rho (per bohr^3). */
export function xc(f: Func, rho: number): { e: number; v: number } {
  if (!(rho > 1e-30)) return { e: 0, v: 0 };
  const a = f.kind === 'xa' ? f.alpha : 2 / 3, ex = -(9 * a / 8) * CX * Math.pow(rho, 4 / 3), vx = -(3 * a / 2) * CX * Math.cbrt(rho);
  if (f.kind === 'xa') return { e: ex, v: vx };
  const rs = Math.cbrt(3 / (4 * Math.PI * rho)), ec = epsCVWN(rs), h = 1e-5 * rs, dec = (epsCVWN(rs + h) - epsCVWN(rs - h)) / (2 * h);
  return { e: ex + rho * ec, v: vx + ec - (rs / 3) * dec };
}

// ---------- radial solver ----------
export type Grid = { n: number; h: number; x: Float64Array; r: Float64Array };
export function makeGrid(Z: number, h = 0.008, rMax = 60): Grid {
  const rMin = 1e-6 / Math.max(Z, 1), n = Math.round(Math.log(rMax / rMin) / h) + 1, x = new Float64Array(n), r = new Float64Array(n), x0 = Math.log(rMin);
  for (let i = 0; i < n; i++) { x[i] = x0 + i * h; r[i] = Math.exp(x[i]); }
  return { n, h, x, r };
}
/** The k-th (0-based) lowest eigenvalue of the radial problem for angular momentum l in potential V(r), and its eigenvector z (normalised so that sum z^2 h = 1). */
export function radialState(g: Grid, V: Float64Array, l: number, k: number, Zlo: number): { e: number; z: Float64Array } | null {
  const { n, h, r } = g, a = new Float64Array(n), b = new Float64Array(n - 1), h2 = h * h, ll = ((l + 0.5) ** 2) / 2;
  for (let i = 0; i < n; i++) a[i] = (1 / h2 + ll + r[i] * r[i] * V[i]) / (r[i] * r[i]);
  for (let i = 0; i < n - 1; i++) b[i] = -1 / (2 * h2 * r[i] * r[i + 1]);
  const count = (lam: number) => { let c = 0, q = a[0] - lam; if (q < 0) c++; for (let i = 1; i < n; i++) { if (q === 0) q = 1e-300; q = a[i] - lam - (b[i - 1] * b[i - 1]) / q; if (q < 0) c++; } return c; };
  let lo = -0.7 * Zlo * Zlo - 3 * Zlo - 10, hi = 0.5;
  for (let t = 0; t < 8 && count(lo) > 0; t++) lo *= 2;
  if (count(hi) <= k) return null;
  for (let it = 0; it < 200 && hi - lo > 1e-13 * Math.max(1, Math.abs(lo)); it++) { const mid = (lo + hi) / 2; if (count(mid) > k) hi = mid; else lo = mid; }
  const e = (lo + hi) / 2, shift = e + 1e-9 * Math.max(1, Math.abs(e));
  // inverse iteration on (A - shift I), tridiagonal elimination
  let z = new Float64Array(n).fill(1); const cp = new Float64Array(n), dp = new Float64Array(n);
  for (let iter = 0; iter < 4; iter++) {
    let m = a[0] - shift; if (m === 0) m = 1e-30; cp[0] = b[0] / m; dp[0] = z[0] / m;
    for (let i = 1; i < n; i++) { m = a[i] - shift - b[i - 1] * cp[i - 1]; if (Math.abs(m) < 1e-300) m = 1e-300; cp[i] = i < n - 1 ? b[i] / m : 0; dp[i] = (z[i] - b[i - 1] * dp[i - 1]) / m; }
    const nz = new Float64Array(n); nz[n - 1] = dp[n - 1]; for (let i = n - 2; i >= 0; i--) nz[i] = dp[i] - cp[i] * nz[i + 1];
    let s = 0; for (let i = 0; i < n; i++) s += nz[i] * nz[i] * h; const sc = 1 / Math.sqrt(s); for (let i = 0; i < n; i++) nz[i] *= sc; z = nz;
  }
  // sign: positive at its first large lobe near the origin
  let big = 0; for (let i = 0; i < n; i++) if (Math.abs(z[i]) > Math.abs(z[big])) big = i; void big;
  let first = 0; for (let i = 0; i < n; i++) if (Math.abs(z[i]) > 1e-3 * Math.abs(z[big])) { first = i; break; }
  if (z[first] < 0) for (let i = 0; i < n; i++) z[i] = -z[i];
  return { e, z };
}

export type Orbital = { n: number; l: number; f: number; e: number; z: Float64Array; rMean: number; rPeak: number; r2: number };
export type Solution = {
  Z: number; N: number; config: Shell[]; func: Func; latter: boolean; grid: Grid; orbitals: Orbital[];
  energy: number; kinetic: number; eNuc: number; eHartree: number; eXC: number; virial: number; converged: boolean; iterations: number;
  D: Float64Array; Veff: Float64Array; zeff: (r: number) => number;
};
export type SolveOpts = { func: Func; latter?: boolean; h?: number; maxIter?: number; tol?: number };
/** Self-consistent field for a spherical atom or cation with the given configuration (fractional occupations spread evenly over each subshell). */
export function solveAtom(Z: number, config: Shell[], o: SolveOpts): Solution | string {
  const N = electronCount(config);
  if (!(Z >= 1 && Z <= 36 && Number.isInteger(Z))) return 'Choose an atomic number from 1 to 36.';
  if (!(N >= 1)) return 'The atom has no electrons left.';
  if (N > Z + 1e-9) return 'This model handles neutral atoms and positive ions only: the configuration has more electrons than the nucleus has protons.';
  const g = makeGrid(Z, o.h ?? 0.008), { n, h, r } = g, maxIter = o.maxIter ?? 200, tol = o.tol ?? 1e-8;
  const sh = [...config].sort((a, b) => a.n - b.n || a.l - b.l), Znet = Z - N + 1;
  // start from a screened hydrogenic-like potential: charge Z near the nucleus falling to Znet at large r
  let D = new Float64Array(n); { const s = Math.max(1, Math.pow(Z, 1 / 3)); let tot = 0; for (let i = 0; i < n; i++) { const t = r[i] * s; D[i] = t * t * t * Math.exp(-t); tot += D[i] * h; } for (let i = 0; i < n; i++) D[i] *= N / tot; }
  const V = new Float64Array(n), QH = new Float64Array(n), outer = new Float64Array(n);
  let alpha = 0.35, resPrev = Infinity, converged = false, it = 0, orbs: { e: number; z: Float64Array }[] = [], Eprev = 0, Vh = new Float64Array(n), Vxc = new Float64Array(n);
  const potential = (Din: Float64Array) => {
    // cumulative charge inside r and the outer integral of D / r
    let q = 0; for (let i = 0; i < n; i++) { q += i ? (Din[i] + Din[i - 1]) * h / 2 : Din[0] * h / 2; QH[i] = q; }
    let s = 0; outer[n - 1] = 0; for (let i = n - 2; i >= 0; i--) { s += (Din[i] / r[i] + Din[i + 1] / r[i + 1]) * h / 2; outer[i] = s; }
    for (let i = 0; i < n; i++) { Vh[i] = QH[i] / r[i] + outer[i]; const rho = Din[i] / (4 * Math.PI * r[i] ** 3); Vxc[i] = xc(o.func, rho).v; V[i] = -Z / r[i] + Vh[i] + Vxc[i]; }
    if (o.latter) { for (let i = 0; i < n; i++) if (r[i] > 0.5 && V[i] > -Znet / r[i]) { for (let j = i; j < n; j++) V[j] = -Znet / r[j]; break; } }
  };
  for (it = 1; it <= maxIter; it++) {
    potential(D);
    orbs = []; const Dout = new Float64Array(n);
    for (const s of sh) {
      const st = radialState(g, V, s.l, s.n - s.l - 1, Z); if (!st) return `The ${s.n}${LET[s.l]} orbital is not bound in this model's potential (a known limit of local approximations for weakly bound electrons).`;
      orbs.push(st); for (let i = 0; i < n; i++) Dout[i] += s.f * st.z[i] * st.z[i];
    }
    let res = 0; for (let i = 0; i < n; i++) res += Math.abs(Dout[i] - D[i]) * h;
    if (res > resPrev * 1.5) alpha = Math.max(0.05, alpha * 0.6);
    resPrev = res;
    for (let i = 0; i < n; i++) D[i] = (1 - alpha) * D[i] + alpha * Dout[i];
    let E = 0; for (let k = 0; k < sh.length; k++) E += sh[k].f * orbs[k].e;
    if (res < tol * N && Math.abs(E - Eprev) < tol) { converged = true; break; }
    Eprev = E;
  }
  // final potential from the mixed density, orbitals from it, then the energy from the orbital density
  potential(D); orbs = []; const Df = new Float64Array(n);
  for (const s of sh) { const st = radialState(g, V, s.l, s.n - s.l - 1, Z); if (!st) return 'An orbital is not bound in this potential.'; orbs.push(st); for (let i = 0; i < n; i++) Df[i] += s.f * st.z[i] * st.z[i]; }
  potential(Df);
  const integ = (fn: (i: number) => number) => { let s = 0; for (let i = 0; i < n; i++) s += fn(i) * h; return s; };
  let sumE = 0; sh.forEach((s, k) => { sumE += s.f * orbs[k].e; });
  const dens = (i: number) => Df[i] / (4 * Math.PI * r[i] ** 3);
  const eH = 0.5 * integ((i) => Df[i] * Vh[i]), eXC = integ((i) => 4 * Math.PI * r[i] ** 3 * xc(o.func, dens(i)).e), vxcInt = integ((i) => Df[i] * Vxc[i]);
  const eNuc = integ((i) => -Z * Df[i] / r[i]);
  // total energy E = sum f e - E_H(double counting) - int rho v_xc + E_xc;  T = sum f e - int rho V_eff
  const energy = sumE - eH - vxcInt + eXC, kinetic = sumE - integ((i) => Df[i] * V[i]);
  const orbitals: Orbital[] = sh.map((s, k) => { const z = orbs[k].z; let rm = 0, r2 = 0, pk = 0, mx = -1; for (let i = 0; i < n; i++) { const w = z[i] * z[i] * h; rm += w * r[i]; r2 += w * r[i] * r[i]; if (z[i] * z[i] > mx) { mx = z[i] * z[i]; pk = r[i]; } } return { ...s, e: orbs[k].e, z, rMean: rm, rPeak: pk, r2: Math.sqrt(r2) }; });
  const virial = o.func.kind === 'xa' ? -(eNuc + eH + eXC) / (2 * kinetic) : NaN;
  const zeff = (rr: number) => { const x = Math.log(rr); const t = (x - g.x[0]) / h, i = Math.min(n - 2, Math.max(0, Math.floor(t))), w = t - i; return -(V[i] * r[i] * (1 - w) + V[i + 1] * r[i + 1] * w); };
  return { Z, N, config: sh, func: o.func, latter: !!o.latter, grid: g, orbitals, energy, kinetic, eNuc, eHartree: eH, eXC, virial, converged, iterations: it, D: Df, Veff: V.slice(), zeff };
}
/** Atom or cation by atomic number and charge, with the standard configuration (or a custom one). */
export function solveIon(Z: number, q: number, o: SolveOpts, cfg?: Shell[]): Solution | string {
  if (!Number.isInteger(q) || q < 0 || q > Z - 1) return `Charge: type a whole number from 0 to ${Z - 1} (negative ions are not supported).`;
  return solveAtom(Z, cfg ?? ionConfig(Z, q), o);
}
/** The same configuration with one electron removed from the outermost subshell (highest n, then highest l). */
export function removeOne(c: Shell[]): Shell[] {
  const live = c.filter((s) => s.f > 0).sort((a, b) => b.n - a.n || b.l - a.l); const out = c.map((s) => ({ ...s })), t = live[0];
  const s = out.find((x) => x.n === t.n && x.l === t.l)!; s.f -= 1; return out.filter((x) => x.f > 1e-12);
}
export type Ionisation = { koopmans: number; scf: number; homo: Orbital; neutral: Solution; cation: Solution | null };
/** First ionisation energy in eV two ways: minus the outermost orbital energy, and the self-consistent energy difference E(N - 1) - E(N). */
export function ionisation(sol: Solution, o: SolveOpts): Ionisation | string {
  const cat = sol.N === 1 ? null : solveAtom(sol.Z, removeOne(sol.config), { ...o, latter: false }); if (typeof cat === 'string') return cat;
  const base = sol.latter ? solveAtom(sol.Z, sol.config, { ...o, latter: false }) : sol; if (typeof base === 'string') return base;
  const homo = sol.orbitals.reduce((a, b) => (b.n > a.n || (b.n === a.n && b.l > a.l) ? b : a));
  return { koopmans: -homo.e * HA_EV, scf: ((cat ? cat.energy : 0) - base.energy) * HA_EV, homo, neutral: sol, cation: cat };
}

// ---------- Slater's rules ----------
export type SlaterRow = { n: number; l: number; f: number; sigma: number; zstar: number; nstar: number; energy: number; radius: number };
const NSTAR: Record<number, number> = { 1: 1, 2: 2, 3: 3, 4: 3.7, 5: 4.0, 6: 4.2 };
/** Slater's screening constants, effective charge Z*, effective quantum number n*, orbital energy -Z*^2/(2 n*^2) (Ha) and mean radius (2n* + 1) n* / (2 Z*) (bohr) for each subshell. */
export function slater(Z: number, config: Shell[]): SlaterRow[] {
  const grp = (s: Shell) => (s.l >= 2 ? `${s.n}${LET[s.l]}` : `${s.n}sp`);
  const order = (s: Shell) => s.n * 10 + (s.l >= 2 ? s.l : 0.5);
  return config.map((me) => {
    let sigma = 0;
    for (const o of config) {
      const cnt = o === me ? o.f - 1 : o.f; if (cnt <= 0) continue;
      if (me.l < 2) { // s and p electrons
        if (grp(o) === grp(me)) sigma += cnt * (me.n === 1 ? 0.30 : 0.35);
        else if (o.n === me.n - 1) sigma += cnt * 0.85;
        else if (o.n < me.n - 1) sigma += cnt;
      } else { // d and f electrons: every group to the left shields fully
        if (grp(o) === grp(me)) sigma += cnt * 0.35; else if (order(o) < order(me)) sigma += cnt;
      }
    }
    const zstar = Z - sigma, nstar = NSTAR[me.n];
    return { n: me.n, l: me.l, f: me.f, sigma, zstar, nstar, energy: -(zstar * zstar) / (2 * nstar * nstar), radius: ((2 * nstar + 1) * nstar) / (2 * zstar) };
  });
}

// ---------- plain-data summaries for the page (so a web worker can send them) ----------
export type Summary = {
  Z: number; N: number; q: number; config: string; converged: boolean; iterations: number; latter: boolean;
  energy: number; kinetic: number; eNuc: number; eHartree: number; eXC: number; virial: number;
  orbitals: { label: string; n: number; l: number; f: number; e: number; rMean: number; rPeak: number; sigma: number; zstar: number; eSlater: number; rSlater: number }[];
  r: number[]; total: number[]; shells: { label: string; y: number[] }[]; zeff: number[];
  ieScf?: number; ieKoop?: number; ieExp?: number;
};
export function summarise(sol: Solution, ion?: Ionisation): Summary {
  const g = sol.grid, rLo = 0.02 / sol.Z, rHi = 25, idx: number[] = [];
  for (let i = 0; i < g.n; i++) if (g.r[i] >= rLo && g.r[i] <= rHi) idx.push(i);
  const step = Math.max(1, Math.floor(idx.length / 320)), pick = idx.filter((_, k) => k % step === 0), sl = slater(sol.Z, sol.config);
  const orbitals = sol.orbitals.map((o, k) => ({ label: `${o.n}${LET[o.l]}`, n: o.n, l: o.l, f: o.f, e: o.e, rMean: o.rMean, rPeak: o.rPeak, sigma: sl[k].sigma, zstar: sl[k].zstar, eSlater: sl[k].energy, rSlater: sl[k].radius }));
  return {
    Z: sol.Z, N: sol.N, q: sol.Z - sol.N, config: configString(sol.config), converged: sol.converged, iterations: sol.iterations, latter: sol.latter,
    energy: sol.energy, kinetic: sol.kinetic, eNuc: sol.eNuc, eHartree: sol.eHartree, eXC: sol.eXC, virial: sol.virial,
    orbitals, r: pick.map((i) => g.r[i]), total: pick.map((i) => sol.D[i]),
    shells: sol.orbitals.map((o) => ({ label: `${o.n}${LET[o.l]}`, y: pick.map((i) => o.f * o.z[i] * o.z[i]) })),
    zeff: pick.map((i) => -sol.Veff[i] * g.r[i]),
    ...(ion ? { ieScf: ion.scf, ieKoop: ion.koopmans, ieExp: sol.N === sol.Z ? IE_EXP[sol.Z] : undefined } : {}),
  };
}
/** First ionisation energies of the neutral atoms Z = 1 to 36 (self-consistent difference and minus the outer orbital energy), with NIST values alongside. */
export function ionisationScan(o: SolveOpts, progress?: (done: number, total: number) => void): { Z: number[]; scf: number[]; koop: number[]; exp: number[] } | string {
  const out = { Z: [] as number[], scf: [] as number[], koop: [] as number[], exp: [] as number[] };
  for (let Z = 1; Z <= 36; Z++) {
    const s = solveIon(Z, 0, { ...o, h: 0.012 }); if (typeof s === 'string') return `Z = ${Z}: ${s}`;
    const i = ionisation(s, { ...o, h: 0.012 }); if (typeof i === 'string') return `Z = ${Z}: ${i}`;
    out.Z.push(Z); out.scf.push(i.scf); out.koop.push(i.koopmans); out.exp.push(IE_EXP[Z]); progress?.(Z, 36);
  }
  return out;
}
