// #T1888 Mott-Schottky analysis of capacitance (or impedance) against potential. Plain TypeScript, no DOM.
// 1/C² = 2 / (e ε ε0 N) (E - Efb - kT/e) for an n-type semiconductor (slope > 0), with a minus sign for p-type (slope < 0),
// C per unit area in F/cm², N in cm⁻³. References: Gelderman K, Lee L, Donne SW (2007) J. Chem. Educ. 84:685 (flat-band and
// doping from the Mott-Schottky plot); Sze SM, Ng KK, Physics of Semiconductor Devices (3rd ed.), chapter 2 (depletion width).
import { fitLine } from './fit.ts';

export const E_CHARGE = 1.602176634e-19, K_B = 1.380649e-23, EPS0 = 8.8541878128e-14; // C, J/K, F/cm

export type Pt = { E: number; C: number; f: number };
export type Mode = 'C' | 'Z';
/** Rows of numbers. Capacitance mode: E, C [, f]. Impedance mode: E, f, Z', Z'' (or E, Z', Z'' with a typed frequency). */
export function parseRows(text: string): { rows: number[][]; skipped: number } {
  const rows: number[][] = []; let skipped = 0;
  for (const raw of text.split(/\r?\n/)) {
    const l = raw.trim(); if (!l) continue;
    const c = l.split(/[\t;, ]+/).filter(Boolean).map((s) => Number(s.replace(/[−–]/g, '-')));
    if (c.length < 2 || c.some((v) => !Number.isFinite(v))) { skipped++; continue; }
    rows.push(c);
  }
  return { rows, skipped };
}
/** Capacitance from an impedance point. series: Z = R - i/(ωC), so C = -1/(ω Z''). parallel: (Z - Rs) = 1 / (1/R + iωC), so C = -Z'' / (ω (Z'² + Z''²)) with Z' reduced by Rs. */
export function capFromZ(zre: number, zim: number, f: number, model: 'series' | 'parallel', rs = 0): number {
  const w = 2 * Math.PI * f; if (!(w > 0)) return NaN;
  if (model === 'series') return zim < 0 ? -1 / (w * zim) : NaN;
  const a = zre - rs, d = a * a + zim * zim;
  return zim < 0 && d > 0 ? -zim / (w * d) : NaN;
}
/** Points from parsed rows. unitToF converts the typed capacitance to farad (or F/cm² when perArea). */
export function toPoints(rows: number[][], mode: Mode, o: { unitToF: number; zModel: 'series' | 'parallel'; rs: number; fixedF: number }): { pts: Pt[]; dropped: number; note: string } {
  const pts: Pt[] = []; let dropped = 0, note = '';
  for (const r of rows) {
    if (mode === 'C') { const C = r[1] * o.unitToF, f = r.length >= 3 ? r[2] : o.fixedF; if (C > 0 && Number.isFinite(C)) pts.push({ E: r[0], C, f }); else dropped++; }
    else {
      const four = r.length >= 4, f = four ? r[1] : o.fixedF, zre = four ? r[2] : r[1], zim = four ? r[3] : r[2];
      if (r.length < 3) { dropped++; continue; }
      const C = capFromZ(zre, zim, f, o.zModel, o.rs); if (C > 0 && Number.isFinite(C)) pts.push({ E: r[0], C, f }); else dropped++;
    }
  }
  if (dropped) note = `${dropped} rows were left out because they gave no positive capacitance (for impedance data the imaginary part must be negative).`;
  return { pts, dropped, note };
}
export function byFrequency(pts: Pt[]): { f: number; pts: Pt[] }[] {
  const m = new Map<string, Pt[]>();
  for (const p of pts) { const k = String(+p.f.toPrecision(5)); (m.get(k) ?? m.set(k, []).get(k)!).push(p); }
  return [...m.entries()].map(([k, v]) => ({ f: Number(k), pts: v.slice().sort((a, b) => a.E - b.E) })).sort((a, b) => a.f - b.f);
}

export type Opts = { area: number; perArea: boolean; eps: number; T: number; auto: boolean; lo: number; hi: number; minR2: number; minPts: number };
export type MS = {
  f: number; E: number[]; y: number[]; i0: number; i1: number; n: number; slope: number; intercept: number; seSlope: number; seIntercept: number; r2: number;
  type: 'n' | 'p'; E0: number; E0se: number; Efb: number; N: number; Nse: number; kTe: number; Wmax: number; Cdep: number[]; C: number[];
};
/** Best straight stretch of y: the longest window with R² at least minR2, otherwise the best R² at the shortest allowed window. */
export function autoRegion(x: number[], y: number[], minPts: number, minR2: number): [number, number] {
  const n = x.length; let best: [number, number, number] = [0, n - 1, -Infinity];
  for (let L = n; L >= minPts; L--) {
    let top = -Infinity, at = 0;
    for (let a = 0; a + L <= n; a++) { const f = fitLine(x.slice(a, a + L), y.slice(a, a + L)); const r2 = Number.isFinite(f.r2) ? f.r2 : -1; if (r2 > top) { top = r2; at = a; } }
    if (top >= minR2) return [at, at + L - 1];
    if (L === minPts || top > best[2]) best = L === minPts ? [at, at + L - 1, top] : best;
  }
  return [best[0], best[1]];
}
export function analyse(g: { f: number; pts: Pt[] }, o: Opts): MS {
  const pts = g.pts; if (pts.length < Math.max(4, o.minPts)) throw new Error(`I need at least ${Math.max(4, o.minPts)} potentials per frequency, but there are ${pts.length}.`);
  if (!(o.eps > 0)) throw new Error('The relative permittivity must be above 0.');
  if (!o.perArea && !(o.area > 0)) throw new Error('The electrode area must be above 0 cm².');
  const E = pts.map((p) => p.E), Ca = pts.map((p) => (o.perArea ? p.C : p.C / o.area)), y = Ca.map((c) => 1 / (c * c));
  let i0: number, i1: number;
  if (o.auto) [i0, i1] = autoRegion(E, y, Math.max(4, o.minPts), o.minR2);
  else { const lo = Math.min(o.lo, o.hi), hi = Math.max(o.lo, o.hi); const idx = E.map((v, i) => (v >= lo && v <= hi ? i : -1)).filter((i) => i >= 0); if (idx.length < 4) throw new Error('Fewer than 4 points lie in the chosen potential window. Widen it.'); i0 = idx[0]; i1 = idx[idx.length - 1]; }
  const xs = E.slice(i0, i1 + 1), ys = y.slice(i0, i1 + 1), f = fitLine(xs, ys);
  if (!(Math.abs(f.slope) > 0) || !Number.isFinite(f.slope)) throw new Error('The linear region is flat, so no doping density can be found. Choose another window.');
  const type: 'n' | 'p' = f.slope > 0 ? 'n' : 'p';
  const kTe = (K_B * o.T) / E_CHARGE, E0 = -f.intercept / f.slope;
  const varE0 = f.seIntercept ** 2 / f.slope ** 2 + (f.intercept ** 2 * f.seSlope ** 2) / f.slope ** 4 - (2 * f.intercept * f.covAB) / f.slope ** 3;
  const E0se = Math.sqrt(Math.max(varE0, 0));
  const N = (type === 'n' ? 2 : -2) / (E_CHARGE * o.eps * EPS0 * f.slope), Efb = type === 'n' ? E0 - kTe : E0 + kTe;
  const Cdep = E.map((v) => { const d = type === 'n' ? v - E0 : E0 - v; return d > 0 ? Math.sqrt((E_CHARGE * o.eps * EPS0 * N) / (2 * d)) : NaN; });
  const Wmax = Math.max(...Ca.slice(i0, i1 + 1).map((c) => (o.eps * EPS0) / c));
  return { f: g.f, E, y, i0, i1, n: xs.length, slope: f.slope, intercept: f.intercept, seSlope: f.seSlope, seIntercept: f.seIntercept, r2: f.r2, type, E0, E0se, Efb, N, Nse: Math.abs(N) * (f.seSlope / Math.abs(f.slope)), kTe, Wmax, Cdep, C: Ca };
}
/** Depletion width W = ε ε0 / C (cm) at each point, from the measured capacitance per area. */
export const depletionWidth = (Ca: number[], eps: number) => Ca.map((c) => (eps * EPS0) / c);
/** Depletion width (cm) predicted by the straight-line model at potential v. */
export function widthModel(m: MS, eps: number, v: number): number { const d = m.type === 'n' ? v - m.E0 : m.E0 - v; return d > 0 ? Math.sqrt((2 * eps * EPS0 * d) / (E_CHARGE * Math.abs(m.N))) : NaN; }

/** Spread across frequencies: Efb and N for each frequency, with the range as a plain summary. */
export function dispersion(ms: MS[]): { dEfb: number; ratioN: number } {
  const e = ms.map((m) => m.Efb), n = ms.map((m) => Math.abs(m.N));
  return { dEfb: Math.max(...e) - Math.min(...e), ratioN: Math.max(...n) / Math.min(...n) };
}

/** A made-up n-type oxide (eps 80, area 0.25 cm²) at 1, 10 and 100 kHz with a little noise and frequency dispersion, in µF. Deterministic. */
export function exampleN(): string {
  let s = 777; const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 - 0.5; };
  const lines = ['E_V\tC_uF\tf_Hz']; const A = 0.25, eps = 80;
  for (const [f, N, Ef] of [[1000, 1.0e18, -0.38], [10000, 1.12e18, -0.35], [100000, 1.25e18, -0.31]] as [number, number, number][])
    for (let v = -0.1; v <= 1.0001; v += 0.05) { const d = v - Ef - (K_B * 298.15) / E_CHARGE; const C = A * Math.sqrt((E_CHARGE * eps * EPS0 * N) / (2 * d)) * (1 + 0.004 * rnd()); lines.push(`${v.toFixed(2)}\t${(C * 1e6).toFixed(5)}\t${f}`); }
  return lines.join('\n');
}
/** A made-up p-type film (eps 7.6, per-area capacitance in µF/cm²), single frequency. */
export function exampleP(): string {
  let s = 99; const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 - 0.5; };
  const lines = ['E_V\tC_uF_per_cm2']; const eps = 7.6, N = 5e17, Ef = 0.9;
  for (let v = 0.0; v <= 0.7001; v += 0.05) { const d = Ef - v - (K_B * 298.15) / E_CHARGE; const C = Math.sqrt((E_CHARGE * eps * EPS0 * N) / (2 * d)) * (1 + 0.004 * rnd()); lines.push(`${v.toFixed(2)}\t${(C * 1e6).toFixed(5)}`); }
  return lines.join('\n');
}
