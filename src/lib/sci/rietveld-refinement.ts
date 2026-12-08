// #T1886 Rietveld refinement of powder patterns (limited): scale, zero shift, lattice, Chebyshev background, Caglioti/pseudo-Voigt
// profile, isotropic B and quantitative phase fractions; or a Le Bail fit (free line intensities). Plain TypeScript, no DOM.
// Not a structure-solution package: atom positions and occupancies are NOT refined.
// Maths: Rietveld HM (1969) J. Appl. Cryst. 2:65; Young RA (ed.) The Rietveld Method (1993), ch. 1; Le Bail A, Duroy H, Fourquet JL (1988)
// Mater. Res. Bull. 23:447; Hill RJ, Howard CJ (1987) J. Appl. Cryst. 20:467 (phase fractions W = S ZMV / sum S ZMV);
// Caglioti G et al. (1958) Nucl. Instrum. 3:223; Thompson P, Cox DE, Hastings JB (1987) J. Appl. Cryst. 20:79; Berar JF, Lelann P (1991)
// J. Appl. Cryst. 24:1 (esd of a refinement with correlated residuals). Structure factors reuse powder-pattern.ts.
import { build, structureFactor, lorentzPolarisation, pseudoVoigt, type Site1, type Full } from './powder-pattern.ts';
import { recipMetric, volume, cellFor, SYSTEMS, type Cell, type System, type Mat3 } from './miller.ts';
import { solveSPD, invSPD } from './fit.ts';
import type { SymOp } from './cif.ts';

const RAD = Math.PI / 180;

// ---------- data ----------
export type Pattern = { x: number[]; y: number[]; sig?: number[] };
/** Columns 2theta, intensity [, esd]. Lines that are not numbers (headers, comments) are skipped. */
export function parsePattern(text: string): { p: Pattern; skipped: number } {
  const x: number[] = [], y: number[] = [], s: number[] = []; let skipped = 0, hasS = true;
  for (const raw of text.split(/\r?\n/)) {
    const l = raw.trim(); if (!l) continue;
    const c = l.split(/[\t;, ]+/).filter(Boolean).map((v) => Number(v.replace(/[−–]/g, '-')));
    if (c.length < 2 || !Number.isFinite(c[0]) || !Number.isFinite(c[1])) { skipped++; continue; }
    x.push(c[0]); y.push(c[1]); if (c.length >= 3 && Number.isFinite(c[2]) && c[2] > 0) s.push(c[2]); else hasS = false;
  }
  // sort by angle
  const idx = x.map((_, i) => i).sort((a, b) => x[a] - x[b]);
  const p: Pattern = { x: idx.map((i) => x[i]), y: idx.map((i) => y[i]) };
  if (hasS && s.length === x.length) p.sig = idx.map((i) => s[i]);
  return { p, skipped };
}

// ---------- phases ----------
export type PhaseIn = { name: string; cell: Cell; ops: SymOp[]; sites: Site1[] };
export type Orbit = { h: number[]; mult: number };
export type Phase = { name: string; sys: System; free: (keyof Cell)[]; cell0: Cell; full: Full; orbits: Orbit[]; ZM: number };

/** The crystal system a cell belongs to, from equalities of its lengths and angles. */
export function inferSystem(c: Cell): System {
  const eq = (a: number, b: number, t = 2e-3) => Math.abs(a - b) <= t * Math.max(1, Math.abs(a));
  const r = eq(c.alpha, 90, 1e-3), be = eq(c.beta, 90, 1e-3), ga = eq(c.gamma, 90, 1e-3);
  if (r && be && ga) { if (eq(c.a, c.b) && eq(c.b, c.c)) return 'cubic'; if (eq(c.a, c.b)) return 'tetragonal'; return 'orthorhombic'; }
  if (r && be && eq(c.gamma, 120, 1e-3) && eq(c.a, c.b)) return 'hexagonal';
  if (eq(c.a, c.b) && eq(c.b, c.c) && eq(c.alpha, c.beta) && eq(c.beta, c.gamma)) return 'trigonal';
  if (r && ga) return 'monoclinic';
  return 'triclinic';
}
const q3 = (g: Mat3, h: number[]) => h[0] * (g[0][0] * h[0] + g[0][1] * h[1] + g[0][2] * h[2]) + h[1] * (g[1][0] * h[0] + g[1][1] * h[1] + g[1][2] * h[2]) + h[2] * (g[2][0] * h[0] + g[2][1] * h[1] + g[2][2] * h[2]);
const code = (h: number, k: number, l: number) => ((h + 512) * 1024 + (k + 512)) * 1024 + (l + 512);

/** One entry per symmetry orbit of reflections down to dmin (multiplicity = orbit size, Friedel pairs merged). */
export function orbitsOf(full: Full, dmin: number): Orbit[] {
  const cell = full.cell, g = recipMetric(cell) as Mat3;
  const hmax = [cell.a, cell.b, cell.c].map((L) => Math.floor(L / dmin + 1e-9));
  if ((2 * hmax[0] + 1) * (2 * hmax[1] + 1) * (2 * hmax[2] + 1) > 3e7) throw new Error('That cell would give too many reflections in this angle range. Use a shorter range or a longer wavelength.');
  const rots = new Map<string, number[][]>();
  for (const o of full.ops) { const R = o.R.map((r) => r.map(Math.round)); rots.set(R.flat().join(','), R); const N = R.map((r) => r.map((v) => -v)); rots.set(N.flat().join(','), N); }
  const R = [...rots.values()], inv = 1 / (dmin * dmin), orb = new Map<number, Orbit>();
  for (let h = -hmax[0]; h <= hmax[0]; h++) for (let k = -hmax[1]; k <= hmax[1]; k++) for (let l = -hmax[2]; l <= hmax[2]; l++) {
    if (!h && !k && !l) continue; if (q3(g, [h, k, l]) > inv) continue;
    let best = -1, bh = [h, k, l];
    for (const M of R) { const a = h * M[0][0] + k * M[1][0] + l * M[2][0], b = h * M[0][1] + k * M[1][1] + l * M[2][1], c = h * M[0][2] + k * M[1][2] + l * M[2][2], cd = code(a, b, c); if (cd > best) { best = cd; bh = [a, b, c]; } }
    const e = orb.get(best); if (e) e.mult++; else orb.set(best, { h: bh, mult: 1 });
  }
  return [...orb.values()];
}
/** Build a phase: expand the cell contents and list the reflections that fall in the angle range (with 3 % headroom for lattice changes). */
export function makePhase(p: PhaseIn, ttMax: number, lambda: number): Phase {
  const sys = inferSystem(p.cell), free = SYSTEMS.find((s) => s.id === sys)!.free;
  const full = build(p.cell, p.ops, p.sites);
  const dmin = lambda / (2 * Math.sin((Math.min(ttMax, 179) * RAD) / 2)) * 0.97;
  return { name: p.name, sys, free, cell0: p.cell, full, orbits: orbitsOf(full, dmin), ZM: full.mass };
}
const cellOf = (ph: Phase, v: number[]): Cell => { const o: Partial<Cell> = {}; ph.free.forEach((k, i) => (o[k] = v[i])); return cellFor(ph.sys, o); };

// ---------- model ----------
export type Comp = { lambda: number; weight: number };
export type Model = {
  phases: Phase[]; comps: Comp[]; x: number[]; xlo: number; xhi: number; nb: number; leBail: boolean; mono: number;
  zero: number; bkg: number[]; U: number; V: number; W: number; eta: number;
  scale: number[]; cell: number[][]; dB: number[];
  lb: number[][]; // Le Bail line intensities per phase and orbit
  allowed: boolean[][]; // orbits that are not systematically absent
};
export const cheb = (n: number, t: number): number[] => { const o = [1, t]; for (let i = 2; i < n; i++) o.push(2 * t * o[i - 1] - o[i - 2]); return o.slice(0, n); };
export function background(m: Model, x: number[]): number[] { return x.map((v) => { const t = (2 * (v - m.xlo)) / (m.xhi - m.xlo) - 1, b = cheb(m.nb, t); return b.reduce((s, c, i) => s + c * m.bkg[i], 0); }); }
const fwhm = (m: Model, tt: number) => { const t = Math.tan((tt * RAD) / 2), h2 = m.U * t * t + m.V * t + m.W; return Math.sqrt(Math.max(h2, 1e-6)); };
function lower(x: number[], v: number): number { let a = 0, b = x.length; while (a < b) { const mid = (a + b) >> 1; if (x[mid] < v) a = mid + 1; else b = mid; } return a; }

/** Reflection data of one phase at the current cell and B: for each orbit its d and structure-factor squared (per cell). */
export function lines(m: Model, k: number): { d: number[]; F2: number[]; mult: number[]; h: number[][] } {
  const ph = m.phases[k], cell = cellOf(ph, m.cell[k]), g = recipMetric(cell) as Mat3;
  const atoms = ph.full.atoms.map((a) => ({ ...a, B: a.B + m.dB[k] }));
  const d: number[] = [], F2: number[] = [], mult: number[] = [], h: number[][] = [];
  for (const o of ph.orbits) { const dd = 1 / Math.sqrt(q3(g, o.h)), F = structureFactor(atoms, o.h, dd); d.push(dd); F2.push(F.re * F.re + F.im * F.im); mult.push(o.mult); h.push(o.h); }
  return { d, F2, mult, h };
}
const ttOf = (d: number, lam: number) => { const s = lam / (2 * d); return s >= 1 ? NaN : (2 * Math.asin(s)) / RAD; };
export type Calc = { y: number[]; bkg: number[]; phaseY: number[][]; unit?: number[][][] };
/** Calculated pattern. In Le Bail mode the line intensities come from m.lb; otherwise from m·|F|²·Lp·scale. */
export function calc(m: Model, x = m.x): Calc {
  const bkg = background(m, x), y = bkg.slice(), phaseY: number[][] = [];
  m.phases.forEach((ph, k) => {
    const L = lines(m, k), py = new Array(x.length).fill(0);
    L.d.forEach((d, j) => {
      for (const c of m.comps) {
        const tt0 = ttOf(d, c.lambda); if (!(tt0 > 0)) continue; const tt = tt0 + m.zero; if (tt < x[0] - 1 || tt > x[x.length - 1] + 1) continue;
        const I = m.leBail ? m.lb[k][j] * c.weight : m.scale[k] * L.mult[j] * L.F2[j] * lorentzPolarisation((tt0 * RAD) / 2, m.mono) * c.weight;
        if (!(I > 0)) continue;
        const H = fwhm(m, tt), reach = 15 * H, i0 = lower(x, tt - reach);
        for (let i = i0; i < x.length && x[i] <= tt + reach; i++) py[i] += I * pseudoVoigt(x[i] - tt, H, m.eta);
      }
    });
    phaseY.push(py); for (let i = 0; i < x.length; i++) y[i] += py[i];
  });
  return { y, bkg, phaseY };
}
/** Le Bail partition: new line intensities from the observed pattern, keeping the calculated profile shares (one cycle). */
export function leBailUpdate(m: Model, yo: number[]): void {
  const x = m.x, c0 = calc(m); const net = c0.y.map((v, i) => v - c0.bkg[i]);
  m.phases.forEach((ph, k) => {
    const L = lines(m, k), acc = new Array(L.d.length).fill(0);
    L.d.forEach((d, j) => {
      let s = 0, den = 0;
      for (const c of m.comps) {
        const tt0 = ttOf(d, c.lambda); if (!(tt0 > 0)) continue; const tt = tt0 + m.zero; if (tt < x[0] - 1 || tt > x[x.length - 1] + 1) continue;
        const H = fwhm(m, tt), reach = 15 * H, i0 = lower(x, tt - reach);
        for (let i = i0; i < x.length && x[i] <= tt + reach; i++) {
          const u = c.weight * pseudoVoigt(x[i] - tt, H, m.eta), yc = net[i]; const dx = i > 0 && i < x.length - 1 ? (x[i + 1] - x[i - 1]) / 2 : x[1] - x[0]; den += u * dx; if (!(yc > 1e-12)) continue;
          s += ((m.lb[k][j] * u) / yc) * (yo[i] - c0.bkg[i]) * dx;
        }
      }
      acc[j] = den > 0 ? s / den : 0;
    });
    // lines with no weight in the pattern keep a tiny positive value so that they can come back
    const top = Math.max(...acc, 0), floor = top * 1e-3;
    m.lb[k] = acc.map((v, j) => (m.allowed[k][j] ? Math.max(v, floor, 1e-12) : 0));
  });
}
/** Start Le Bail intensities from the structure model (m |F|² Lp, times the scale), normalised to the peak scale of the data. */
export function leBailInit(m: Model): void {
  m.allowed = m.phases.map((_, k) => lines(m, k).F2.map((f) => f > 1e-6));
  m.lb = m.phases.map((_, k) => { const L = lines(m, k); return L.d.map((d, j) => { const tt0 = ttOf(d, m.comps[0].lambda); return Number.isFinite(tt0) ? m.scale[k] * L.mult[j] * L.F2[j] * lorentzPolarisation((tt0 * RAD) / 2, m.mono) : 0; }); });
}

// ---------- statistics ----------
export type Stats = { Rwp: number; Rp: number; Rexp: number; chi2: number; gof: number; N: number; P: number; Rb?: number };
export function stats(yo: number[], yc: number[], w: number[], P: number): Stats {
  const N = yo.length; let sw = 0, sd = 0, so = 0, sa = 0;
  for (let i = 0; i < N; i++) { const d = yo[i] - yc[i]; sw += w[i] * d * d; sd += w[i] * yo[i] * yo[i]; sa += Math.abs(d); so += yo[i]; }
  const Rwp = Math.sqrt(sw / sd), Rexp = Math.sqrt(Math.max(N - P, 1) / sd), chi2 = (Rwp / Rexp) ** 2;
  return { Rwp, Rp: sa / so, Rexp, chi2, gof: Math.sqrt(chi2), N, P };
}
/** Hill and Howard (1987) weight fractions, S_p (ZM)_p V_p / sum. Needs refined scales. */
export function phaseFractions(m: Model): number[] {
  const t = m.phases.map((ph, k) => m.scale[k] * ph.ZM * volume(cellOf(ph, m.cell[k]))), s = t.reduce((a, b) => a + b, 0);
  return t.map((v) => v / s);
}

// ---------- parameters ----------
export type Group = 'scale' | 'bkg' | 'zero' | 'cell' | 'W' | 'UV' | 'eta' | 'B';
export type Def = { name: string; group: Group; get: () => number; set: (v: number) => void; lo: number; hi: number; ha: number; hr: number };
export function defs(m: Model): Def[] {
  const d: Def[] = [];
  m.phases.forEach((ph, k) => {
    if (!m.leBail) d.push({ name: `${ph.name}: scale`, group: 'scale', get: () => m.scale[k], set: (v) => (m.scale[k] = v), lo: 0, hi: Infinity, ha: 0, hr: 1e-4 });
    ph.free.forEach((key, i) => d.push({ name: `${ph.name}: ${key}`, group: 'cell', get: () => m.cell[k][i], set: (v) => (m.cell[k][i] = v), lo: 0, hi: 1e3, ha: 1e-5, hr: 0 }));
    if (!m.leBail) d.push({ name: `${ph.name}: ΔB (Å²)`, group: 'B', get: () => m.dB[k], set: (v) => (m.dB[k] = v), lo: -5, hi: 10, ha: 1e-3, hr: 0 });
  });
  for (let i = 0; i < m.nb; i++) d.push({ name: `background c${i}`, group: 'bkg', get: () => m.bkg[i], set: (v) => (m.bkg[i] = v), lo: -Infinity, hi: Infinity, ha: 1e-2, hr: 1e-4 });
  d.push({ name: 'zero shift (°)', group: 'zero', get: () => m.zero, set: (v) => (m.zero = v), lo: -1, hi: 1, ha: 1e-4, hr: 0 });
  d.push({ name: 'W (°²)', group: 'W', get: () => m.W, set: (v) => (m.W = v), lo: 1e-6, hi: 2, ha: 1e-5, hr: 0 });
  d.push({ name: 'U (°²)', group: 'UV', get: () => m.U, set: (v) => (m.U = v), lo: 0, hi: 2, ha: 1e-5, hr: 0 });
  d.push({ name: 'V (°²)', group: 'UV', get: () => m.V, set: (v) => (m.V = v), lo: -2, hi: 0.5, ha: 1e-5, hr: 0 });
  d.push({ name: 'η (Lorentzian share)', group: 'eta', get: () => m.eta, set: (v) => (m.eta = v), lo: 0, hi: 1, ha: 1e-3, hr: 0 });
  return d;
}

export class Refiner {
  m: Model; yo: number[]; w: number[]; lambda = 1e-3; cost = Infinity; iter = 0; lastP = 0; cov: number[][] | null = null; active: Def[] = []; converged = false;
  constructor(m: Model, p: Pattern) { this.m = m; this.yo = p.y; this.w = p.sig ? p.sig.map((s) => 1 / (s * s)) : p.y.map((v) => 1 / Math.max(v, 1)); }
  private sse(): number { const c = calc(this.m).y; let s = 0; for (let i = 0; i < c.length; i++) s += this.w[i] * (this.yo[i] - c[i]) ** 2; return s; }
  /** Choose the parameters to refine; resets the damping. */
  start(groups: Group[]) { this.active = defs(this.m).filter((d) => groups.includes(d.group)); this.lambda = 1e-3; this.converged = false; if (this.m.leBail) for (let i = 0; i < 40; i++) leBailUpdate(this.m, this.yo);
    this.cost = this.sse(); this.lastP = this.active.length; }
  /** One Levenberg-Marquardt iteration. Returns the relative drop in the cost. */
  step(): number {
    const A = this.active, n = A.length; if (!n) { this.converged = true; return 0; }
    if (this.m.leBail) for (let i = 0; i < 12; i++) leBailUpdate(this.m, this.yo);
    const y0 = calc(this.m).y, r = this.yo.map((v, i) => v - y0[i]), N = r.length, p0 = A.map((a) => a.get());
    const J: Float64Array[] = [];
    for (let j = 0; j < n; j++) { const h = A[j].ha + A[j].hr * Math.abs(p0[j]) + 1e-15; A[j].set(p0[j] + h); const y1 = calc(this.m).y; A[j].set(p0[j]); const col = new Float64Array(N); for (let i = 0; i < N; i++) col[i] = (y1[i] - y0[i]) / h; J.push(col); }
    const H = Array.from({ length: n }, (_, a) => new Array(n).fill(0)), g = new Array(n).fill(0);
    for (let a = 0; a < n; a++) { for (let b = a; b < n; b++) { let s = 0; for (let i = 0; i < N; i++) s += this.w[i] * J[a][i] * J[b][i]; H[a][b] = H[b][a] = s; } let s = 0; for (let i = 0; i < N; i++) s += this.w[i] * J[a][i] * r[i]; g[a] = s; }
    this.cov = invSPD(H.map((row) => row.slice()));
    let c0 = 0; for (let i = 0; i < N; i++) c0 += this.w[i] * r[i] * r[i];
    for (let tries = 0; tries < 12; tries++) {
      const Hd = H.map((row, i) => row.map((v, j) => (i === j ? v * (1 + this.lambda) + 1e-30 : v))), dlt = solveSPD(Hd, g);
      if (dlt) {
        A.forEach((a, j) => a.set(Math.min(a.hi, Math.max(a.lo, p0[j] + dlt[j]))));
        const c1 = this.sse();
        if (Number.isFinite(c1) && c1 <= c0) { this.lambda = Math.max(this.lambda / 5, 1e-9); this.iter++; const rel = (c0 - c1) / Math.max(c0, 1e-300); this.cost = c1; if (rel < 1e-6) this.converged = true; return rel; }
      }
      this.lambda *= 6; A.forEach((a, j) => a.set(p0[j]));
    }
    A.forEach((a, j) => a.set(p0[j])); this.converged = true; return 0;
  }
  /** Parameter table with esd scaled by the goodness of fit (Berar and Lelann 1991 warn it is still too small when residuals are correlated). */
  table(): { name: string; value: number; esd: number; group: Group }[] {
    const s = this.stats(); const sc = Math.sqrt(Math.max(s.chi2, 1));
    return defs(this.m).map((d) => { const i = this.active.findIndex((a) => a.name === d.name); return { name: d.name, value: d.get(), esd: i >= 0 && this.cov ? Math.sqrt(Math.max(this.cov[i][i], 0)) * sc : NaN, group: d.group }; });
  }
  stats(P = this.lastP): Stats { return stats(this.yo, calc(this.m).y, this.w, P); }
}

// ---------- start values ----------
export function newModel(phases: Phase[], p: Pattern, o: { comps: Comp[]; nb: number; mono: number; leBail: boolean }): Model {
  const x = p.x;
  const m: Model = { phases, comps: o.comps, x, xlo: x[0], xhi: x[x.length - 1], nb: o.nb, leBail: false, mono: o.mono, zero: 0, bkg: new Array(o.nb).fill(0), U: 0, V: 0, W: 0.02, eta: 0.5, scale: phases.map(() => 1e-4), cell: phases.map((ph) => ph.free.map((k) => ph.cell0[k] as number)), dB: phases.map(() => 0), lb: [], allowed: [] };
  initBackground(m, p); initWidth(m, p); initScales(m, p); if (o.leBail) { leBailInit(m); m.leBail = true; }
  return m;
}
/** Chebyshev background by least squares to the lowest points of 25 equal bins. */
export function initBackground(m: Model, p: Pattern) {
  const n = p.x.length, bins = Math.min(25, Math.max(m.nb + 2, Math.floor(n / 8))), xs: number[] = [], ys: number[] = [];
  for (let b = 0; b < bins; b++) { const a = Math.floor((b * n) / bins), e = Math.floor(((b + 1) * n) / bins); let k = a; for (let i = a; i < e; i++) if (p.y[i] < p.y[k]) k = i; xs.push(p.x[k]); ys.push(p.y[k]); }
  const B = xs.map((v) => cheb(m.nb, (2 * (v - m.xlo)) / (m.xhi - m.xlo) - 1)), A = Array.from({ length: m.nb }, (_, a) => Array.from({ length: m.nb }, (_, b) => B.reduce((s, r) => s + r[a] * r[b], 0) + (a === b ? 1e-9 : 0))), g = Array.from({ length: m.nb }, (_, a) => B.reduce((s, r, i) => s + r[a] * ys[i], 0));
  const c = solveSPD(A, g); m.bkg = c ?? new Array(m.nb).fill(Math.min(...ys));
}
/** Start W from the width of the strongest peak above the background. */
export function initWidth(m: Model, p: Pattern) {
  const bg = background(m, p.x), net = p.y.map((v, i) => v - bg[i]); let k = 0; net.forEach((v, i) => { if (v > net[k]) k = i; });
  const half = net[k] / 2; let a = k, b = k; while (a > 0 && net[a] > half) a--; while (b < net.length - 1 && net[b] > half) b++;
  const fw = Math.max(p.x[b] - p.x[a], 0.02); m.W = Math.min(Math.max(fw * fw * 0.6, 1e-4), 1);
}
/** Non-negative linear least squares for the scales against the background-subtracted pattern. */
export function initScales(m: Model, p: Pattern) {
  const saved = m.scale.slice(); m.scale = m.scale.map(() => 1);
  const c = calc(m), net = p.y.map((v, i) => v - c.bkg[i]), keep = m.phases.map((_, k) => k);
  for (let round = 0; round < 3; round++) {
    const n = keep.length, A = Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => c.phaseY[keep[a]].reduce((s, v, i) => s + v * c.phaseY[keep[b]][i], 0) + (a === b ? 1e-12 : 0))), g = keep.map((k) => c.phaseY[k].reduce((s, v, i) => s + v * net[i], 0)), sol = solveSPD(A, g);
    if (!sol) break; const neg = sol.findIndex((v) => !(v > 0));
    if (neg < 0) { keep.forEach((k, i) => (m.scale[k] = sol[i])); return; }
    keep.splice(neg, 1); if (!keep.length) break;
  }
  m.scale = saved.map((v, k) => (m.scale[k] > 0 && m.scale[k] !== 1 ? m.scale[k] : v));
}

/** The recommended order of refinement, as in the GSAS-II and FullProf tutorials. */
export const SEQUENCE: { name: string; groups: Group[] }[] = [
  { name: 'Scale and background', groups: ['scale', 'bkg'] },
  { name: '+ zero shift and lattice', groups: ['scale', 'bkg', 'zero', 'cell'] },
  { name: '+ peak width W', groups: ['scale', 'bkg', 'zero', 'cell', 'W'] },
  { name: '+ U, V and the peak shape η', groups: ['scale', 'bkg', 'zero', 'cell', 'W', 'UV', 'eta'] },
  { name: '+ isotropic B', groups: ['scale', 'bkg', 'zero', 'cell', 'W', 'UV', 'eta', 'B'] },
];

/** Synthetic noise-free (or noisy) pattern from a model's own parameters, for examples and tests. */
export function simulate(m: Model, x: number[], noise = 0, seed = 1, counts = 0): number[] {
  const c = calc(m, x).y; let s = seed;
  const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += rnd(); return (u - 3) * Math.SQRT2; };
  return c.map((v) => (counts ? Math.max(0, v + gauss() * Math.sqrt(v)) : v + noise * gauss()));
}
export const cellValues = (m: Model, k: number): Cell => cellOf(m.phases[k], m.cell[k]);

/** A made-up two-phase pattern (silicon and corundum, Cu Kα1 + Kα2, 20 to 90 degrees, Poisson noise) with known answers. */
export const EXAMPLE_TRUTH = { zero: 0.04, siA: 5.4312, corA: 4.76, corC: 12.995, U: 0.004, V: -0.002, W: 0.004, eta: 0.4, siScale: 4e-3, corScale: 1.4e-3 };
export function examplePattern(mk: (name: string) => Phase): { text: string; truth: Model } {
  const x: number[] = []; for (let i = 0; i <= 2333; i++) x.push(+(20 + i * 0.03).toFixed(3));
  const comps = [{ lambda: 1.540562, weight: 1 }, { lambda: 1.54439, weight: 0.5 }], T = EXAMPLE_TRUTH;
  const t = newModel([mk('silicon'), mk('corundum')], { x, y: x.map(() => 1) }, { comps, nb: 4, mono: 0, leBail: false });
  Object.assign(t, { zero: T.zero, U: T.U, V: T.V, W: T.W, eta: T.eta, scale: [T.siScale, T.corScale], bkg: [180, 12, -6, 3], dB: [0.1, 0.1] });
  t.cell = [[T.siA], [T.corA, T.corC]];
  const y = simulate(t, x, 0, 20261208, 1);
  return { text: '2theta\tintensity\n' + x.map((v, i) => `${v}\t${Math.round(y[i])}`).join('\n'), truth: t };
}

// ---------- peak-table mode: refine the cell against a printed peak list ----------
export type ListPeak = { x: number; I?: number; hkl?: [number, number, number] };
/** Lines of "position [intensity [h k l]]". Position is 2theta (deg) or d (Å), as the caller says. Lines that are not numbers are skipped. */
export function parsePeakList(text: string): { peaks: ListPeak[]; skipped: number } {
  const peaks: ListPeak[] = []; let skipped = 0;
  for (const raw of text.split(/\r?\n/)) {
    const l = raw.trim(); if (!l) continue;
    const c = l.split(/[\t;, ]+/).filter(Boolean).map((v) => Number(v.replace(/[−–]/g, '-')));
    if (!c.length || !Number.isFinite(c[0]) || !(c[0] > 0)) { skipped++; continue; }
    const p: ListPeak = { x: c[0] };
    if (c.length >= 2 && Number.isFinite(c[1]) && c[1] >= 0) p.I = c[1];
    if (c.length >= 5 && c.slice(2, 5).every((v) => Number.isInteger(v))) p.hkl = [c[2], c[3], c[4]];
    peaks.push(p);
  }
  peaks.sort((a, b) => a.x - b.x); return { peaks, skipped };
}
export type PeakRow = { obs2t: number; calc2t: number; diff2t: number; obsD: number; calcD: number; hkl: number[]; mult: number; Iobs: number; Icalc: number; given: boolean };
export type PeakFit = {
  params: { name: string; value: number; esd: number }[]; cell: Cell; V: number; Vesd: number; zero: number; zeroEsd: number; fitZero: boolean;
  rows: PeakRow[]; unassigned: ListPeak[]; n: number; p: number; rms2t: number; chi2red: number; maxAbs2t: number; rounds: number;
};
/** Refine the free lattice parameters (and optionally a 2theta zero shift) of `phase` so that its Bragg angles fit a list of peak positions.
 * Each listed peak is assigned to the nearest allowed reflection of the current cell within `tol` degrees of 2theta (each reflection used once), unless its hkl is given; the assignment is repeated with the refined cell until it stops changing.
 * Weighted least squares on 2theta with weights 1/sigma²; the esd are sqrt(diag((J'WJ)^-1) x chi2red), chi2red = sum w r² / (n - p), so sigma only sets the relative weights. kind 'd' converts d spacings to 2theta with lambda first (no zero shift is fitted then). */
export function refineCellToPeaks(phase: Phase, list: ListPeak[], o: { lambda: number; kind?: 'tt' | 'd'; sigma?: number; fitZero?: boolean; tol?: number; mono?: number }): PeakFit {
  const lam = o.lambda, kind = o.kind ?? 'tt', sigma = o.sigma && o.sigma > 0 ? o.sigma : 0.02, tol = o.tol ?? 0.3, fitZero = !!o.fitZero && kind === 'tt';
  const obs = list.map((q) => ({ ...q, tt: kind === 'd' ? ttOf(q.x, lam) : q.x })).filter((q) => Number.isFinite(q.tt) && q.tt > 0 && q.tt < 180);
  if (obs.length < 2) throw new Error('I need at least 2 peaks with positions that make sense for this wavelength.');
  const m = newModel([phase], { x: [1, 2], y: [1, 1] }, { comps: [{ lambda: lam, weight: 1 }], nb: 2, mono: o.mono ?? 0, leBail: false });
  const np = phase.free.length + (fitZero ? 1 : 0);
  if (obs.length <= np) throw new Error(`The ${phase.sys} cell has ${phase.free.length} free lattice parameter${phase.free.length > 1 ? 's' : ''}${fitZero ? ' plus the zero shift' : ''}, so I need more than ${np} peaks (you gave ${obs.length}).`);
  let zero = 0, assign: { i: number; h: number[]; mult: number; F2: number; given: boolean }[] = [], rounds = 0, J: number[][] = [], cov: number[][] | null = null;
  const dOf = (c: number[], h: number[]) => 1 / Math.sqrt(q3(recipMetric(cellOf(phase, c)) as Mat3, h));
  const ttModel = (c: number[], z: number, h: number[]) => { const s = lam / (2 * dOf(c, h)); return s >= 1 ? NaN : (2 * Math.asin(s)) / RAD + z; };
  for (; rounds < 8; rounds++) {
    const L = lines(m, 0), used = new Set<number>(), next: typeof assign = [];
    const cand: { i: number; j: number; dd: number }[] = [];
    obs.forEach((q, i) => {
      if (q.hkl) { const dh = dOf(m.cell[0], q.hkl); let j = -1; L.d.forEach((d, k) => { if (Math.abs(d - dh) < 1e-6 * dh) j = k; }); next.push({ i, h: q.hkl, mult: j >= 0 ? L.mult[j] : NaN, F2: j >= 0 ? L.F2[j] : NaN, given: true }); return; }
      L.d.forEach((d, j) => { if (!(L.F2[j] > 1e-6)) return; const t = ttOf(d, lam); if (Number.isFinite(t)) { const dd = Math.abs(t + zero - q.tt); if (dd <= tol) cand.push({ i, j, dd }); } });
    });
    cand.sort((a, b) => a.dd - b.dd); const doneI = new Set<number>();
    for (const c of cand) { if (doneI.has(c.i) || used.has(c.j)) continue; doneI.add(c.i); used.add(c.j); next.push({ i: c.i, h: L.h[c.j], mult: L.mult[c.j], F2: L.F2[c.j], given: false }); }
    next.sort((a, b) => a.i - b.i);
    const same = next.length === assign.length && next.every((a, k) => a.i === assign[k].i && a.h.join() === assign[k].h.join());
    assign = next;
    if (assign.length <= np) throw new Error(`Only ${assign.length} of your ${obs.length} peaks match a reflection of this structure within ${tol}° of 2θ. Check the cell, space group, wavelength and the column you pasted.`);
    // Gauss-Newton on (cell parameters, zero)
    const free = phase.free, nf = free.length;
    let p = [...m.cell[0], ...(fitZero ? [zero] : [])];
    const resid = (v: number[]) => assign.map((a) => (obs[a.i].tt - ttModel(v.slice(0, nf), fitZero ? v[nf] : zero, a.h)) / sigma);
    let r = resid(p), cost = r.reduce((s, v) => s + v * v, 0), lamLM = 1e-4;
    for (let it = 0; it < 60; it++) {
      J = p.map((pv, j) => { const h = 1e-6 * Math.max(Math.abs(pv), 1e-2), a = p.slice(), b = p.slice(); a[j] += h; b[j] -= h; const ra = resid(a), rb = resid(b); return ra.map((v, i) => (v - rb[i]) / (2 * h)); }); // d r / d p
      const H = p.map((_, a) => p.map((_, b) => J[a].reduce((s, v, i) => s + v * J[b][i], 0))), g = p.map((_, a) => J[a].reduce((s, v, i) => s + v * r[i], 0));
      let moved = false;
      for (let tr = 0; tr < 10; tr++) {
        const Hd = H.map((row, a) => row.map((v, b) => (a === b ? v * (1 + lamLM) + 1e-30 : v))), dl = solveSPD(Hd, g.map((v) => -v)); if (!dl) { lamLM *= 10; continue; }
        const q = p.map((v, j) => v + dl[j]), rq = resid(q), cq = rq.reduce((s, v) => s + v * v, 0);
        if (Number.isFinite(cq) && cq <= cost) { const rel = (cost - cq) / Math.max(cost, 1e-300); p = q; r = rq; cost = cq; lamLM = Math.max(lamLM / 5, 1e-12); moved = rel > 1e-12; break; } lamLM *= 8;
      }
      if (!moved) break;
    }
    m.cell[0] = p.slice(0, nf); if (fitZero) zero = p[nf];
    J = p.map((pv, j) => { const h = 1e-6 * Math.max(Math.abs(pv), 1e-2), a = p.slice(), b = p.slice(); a[j] += h; b[j] -= h; const ra = resid(a), rb = resid(b); return ra.map((v, i) => (v - rb[i]) / (2 * h)); });
    cov = invSPD(p.map((_, a) => p.map((_, b) => J[a].reduce((s, v, i) => s + v * J[b][i], 0))));
    (m as any)._cost = cost;
    if (same) break;
  }
  const nf = phase.free.length, n = assign.length, cost = (m as any)._cost as number, chi2red = cost / (n - np);
  const esd = (j: number) => (cov ? Math.sqrt(Math.max(cov[j][j], 0) * chi2red) : NaN);
  const cellNow = cellOf(phase, m.cell[0]), V = volume(cellNow);
  // volume esd by the delta method with the parameter covariance
  const Vf = (c: number[]) => volume(cellOf(phase, c)); let Vesd = NaN;
  if (cov) { const g = m.cell[0].map((v, j) => { const h = 1e-6 * Math.max(Math.abs(v), 1e-2), a = m.cell[0].slice(), b = m.cell[0].slice(); a[j] += h; b[j] -= h; return (Vf(a) - Vf(b)) / (2 * h); }); let s = 0; for (let a = 0; a < nf; a++) for (let b = 0; b < nf; b++) s += g[a] * cov[a][b] * g[b]; Vesd = Math.sqrt(Math.max(s * chi2red, 0)); }
  const Lp = (tt: number) => lorentzPolarisation(((tt - zero) * RAD) / 2, o.mono ?? 0);
  const rowsRaw = assign.map((a) => { const q = obs[a.i], tc = ttModel(m.cell[0], zero, a.h), dc = dOf(m.cell[0], a.h); return { q, a, tc, dc, Ic: a.mult * a.F2 * Lp(tc) }; });
  const maxObs = Math.max(...rowsRaw.map((r) => r.q.I ?? 0), 0), maxCalc = Math.max(...rowsRaw.map((r) => (Number.isFinite(r.Ic) ? r.Ic : 0)), 0);
  const rows: PeakRow[] = rowsRaw.map((r) => ({ obs2t: r.q.tt, calc2t: r.tc, diff2t: r.q.tt - r.tc, obsD: lam / (2 * Math.sin((r.q.tt - zero) * RAD / 2)), calcD: r.dc, hkl: r.a.h, mult: r.a.mult, Iobs: maxObs > 0 && r.q.I !== undefined ? (100 * r.q.I) / maxObs : NaN, Icalc: maxCalc > 0 && Number.isFinite(r.Ic) ? (100 * r.Ic) / maxCalc : NaN, given: r.a.given }));
  const used = new Set(assign.map((a) => a.i)), unassigned = obs.filter((_, i) => !used.has(i)).map((q) => ({ x: q.x, I: q.I, hkl: q.hkl }));
  const params = [...phase.free.map((k, i) => ({ name: k as string, value: m.cell[0][i], esd: esd(i) })), ...(fitZero ? [{ name: 'zero shift (°)', value: zero, esd: esd(nf) }] : [])];
  const rms2t = Math.sqrt(rows.reduce((s, r) => s + r.diff2t ** 2, 0) / n);
  return { params, cell: cellNow, V, Vesd, zero, zeroEsd: fitZero ? esd(nf) : NaN, fitZero, rows, unassigned, n, p: np, rms2t, chi2red, maxAbs2t: Math.max(...rows.map((r) => Math.abs(r.diff2t))), rounds: rounds + 1 };
}
