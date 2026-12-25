// XPS peak fitting: Shirley, Tougaard and linear backgrounds, Gaussian-Lorentzian (product and sum forms) and
// Doniach-Sunjic asymmetric line shapes, constrained doublets, least-squares fitting, charge correction and atomic %.
// Plain TypeScript, no DOM. Energies are binding energies in eV; intensities are counts or counts per second.
import { levenbergMarquardt } from './fit.ts';
import { parseTable, num } from './num.ts';
import { mulberry } from './differential-expression.ts';

// ---------- reading spectra ----------
export type Region = { name: string; be: number[]; y: number[] };
/** Blocks of numeric rows (binding energy, intensity) separated by blank or text lines; a text line just above a block names it. */
export function parseSpectra(text: string): { regions: Region[]; notes: string[] } {
  const regions: Region[] = [], notes: string[] = []; let cur: Region | null = null, last = '';
  const push = () => { if (cur && cur.be.length) regions.push(cur); cur = null; };
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const line = raw.trim();
    if (!line) { push(); continue; }
    const cells = parseTable(line)[0] ?? [], a = num(cells[0]), b = num(cells[1]);
    if (cells.length >= 2 && Number.isFinite(a) && Number.isFinite(b)) { if (!cur) cur = { name: last || `Region ${regions.length + 1}`, be: [], y: [] }; cur.be.push(a); cur.y.push(b); last = ''; }
    else { push(); last = line.replace(/^[#>\s]+/, '').replace(/[\t,;]+/g, ' ').trim().slice(0, 30); }
  }
  push();
  for (const r of regions) {
    const idx = r.be.map((_, i) => i).sort((p, q) => r.be[p] - r.be[q]); r.be = idx.map((i) => r.be[i]); r.y = idx.map((i) => r.y[i]);
    const keep = r.be.map((v, i) => i === 0 || v !== r.be[i - 1]); if (keep.some((k) => !k)) { notes.push(`${r.name}: repeated energies were dropped.`); r.be = r.be.filter((_, i) => keep[i]); r.y = r.y.filter((_, i) => keep[i]); }
  }
  const dupNames = new Set<string>(); for (const r of regions) { let n = r.name, i = 2; while (dupNames.has(n)) n = `${r.name} (${i++})`; r.name = n; dupNames.add(n); }
  return { regions: regions.filter((r) => r.be.length >= 5), notes };
}

// ---------- backgrounds ----------
export type BgKind = 'shirley' | 'tougaard' | 'linear' | 'none';
export type BgOptions = { kind: BgKind; nAvg: number; C?: number; D?: number; B?: number | null };
const avg = (a: number[], i0: number, n: number) => { let s = 0; for (let i = i0; i < i0 + n; i++) s += a[i]; return s / n; };
/** The y values at the two ends of the range, each averaged over nAvg points (low binding energy end, high end). */
export function endpoints(y: number[], nAvg: number): { lo: number; hi: number } { const n = Math.max(1, Math.min(Math.floor(y.length / 4), Math.round(nAvg))); return { lo: avg(y, 0, n), hi: avg(y, y.length - n, n) }; }

/** Shirley (1972) background by the iterative method: B(E) = I_lo + (I_hi - I_lo) * integral from E_lo to E of (I - B) / the same integral over the whole range. */
export function shirley(be: number[], y: number[], nAvg = 3, maxIter = 100): number[] {
  const n = y.length, { lo, hi } = endpoints(y, nAvg); let B = y.map((_, i) => lo + ((hi - lo) * i) / (n - 1));
  for (let it = 0; it < maxIter; it++) {
    const cum = new Array<number>(n).fill(0);
    for (let i = 1; i < n; i++) cum[i] = cum[i - 1] + 0.5 * (be[i] - be[i - 1]) * ((y[i] - B[i]) + (y[i - 1] - B[i - 1]));
    const tot = cum[n - 1]; if (!(Math.abs(tot) > 0)) break;
    const nb = cum.map((c) => lo + ((hi - lo) * c) / tot); let d = 0; for (let i = 0; i < n; i++) d = Math.max(d, Math.abs(nb[i] - B[i])); B = nb;
    if (d < 1e-9 * (Math.abs(hi) + Math.abs(lo) + 1)) break;
  }
  return B;
}
/** Tougaard (1989) three-parameter universal cross-section K(T) = B T / ((C - T^2)^2 + D T^2); electrons lose energy so the background at E comes from intensity at lower
 *  binding energy: B(E) = I_lo + b * sum_{E' < E} K(E - E') (I(E') - I_lo) dE'. b is chosen so that the background meets the data at the high-energy end unless B is given. */
export function tougaard(be: number[], y: number[], nAvg = 3, C = 1643, D = 1, Bfix: number | null = null): number[] {
  const n = y.length, { lo, hi } = endpoints(y, nAvg), S = new Array<number>(n).fill(0);
  for (let i = 1; i < n; i++) { let s = 0; for (let j = 0; j < i; j++) { const T = be[i] - be[j], K = T / ((C - T * T) ** 2 + D * T * T); const dE = j === 0 ? be[1] - be[0] : (be[j + 1] - be[j - 1]) / 2; s += K * (y[j] - lo) * dE; } S[i] = s; }
  const b = Bfix != null ? Bfix : S[n - 1] > 0 ? (hi - lo) / S[n - 1] : 0;
  return S.map((s) => lo + b * s);
}
export function linearBg(y: number[], nAvg = 3): number[] { const { lo, hi } = endpoints(y, nAvg), n = y.length; return y.map((_, i) => lo + ((hi - lo) * i) / (n - 1)); }
export function background(be: number[], y: number[], o: BgOptions): number[] {
  if (be.length < 5) throw new Error('A region needs at least 5 points.');
  if (o.kind === 'shirley') return shirley(be, y, o.nAvg); if (o.kind === 'tougaard') return tougaard(be, y, o.nAvg, o.C ?? 1643, o.D ?? 1, o.B ?? null);
  if (o.kind === 'linear') return linearBg(y, o.nAvg); return y.map(() => 0);
}

// ---------- line shapes (peak value 1) ----------
export type Shape = 'GL' | 'SGL' | 'DS';
/** CasaXPS-style GL(m): product of a Gaussian and a Lorentzian, m = 0 pure Gaussian, 100 pure Lorentzian (m in per cent). */
export const glProduct = (x: number, x0: number, w: number, m: number) => { const d2 = ((x - x0) / w) ** 2, f = m / 100; return Math.exp(-4 * Math.LN2 * (1 - f) * d2) / (1 + 4 * f * d2); };
/** SGL(m): sum of a Gaussian and a Lorentzian of the same width, weights (1 - m) and m. */
export const glSum = (x: number, x0: number, w: number, m: number) => { const d2 = ((x - x0) / w) ** 2, f = m / 100; return (1 - f) * Math.exp(-4 * Math.LN2 * d2) + f / (1 + 4 * d2); };
/** Doniach-Sunjic (1970) line, Lorentzian FWHM w (gamma = w / 2), asymmetry alpha, tail toward high binding energy. Not normalised. */
const ds = (e: number, gamma: number, alpha: number) => Math.cos((Math.PI * alpha) / 2 + (1 - alpha) * Math.atan(e / gamma)) / Math.pow(e * e + gamma * gamma, (1 - alpha) / 2);
const DSN = new Map<string, Float64Array>();
/** DS convolved with a Gaussian of FWHM g, evaluated at many points relative to the peak position; scaled to a maximum of 1 (cached per shape). */
function dsKernel(w: number, alpha: number, g: number): { at: (d: number) => number; peakAt: number } {
  const key = `${w}|${alpha}|${g}`; let tab = DSN.get(key);
  const h = 0.02, half = 20, N = Math.round((2 * half) / h) + 1;      // table of d from -half to +half; d = E0 - E (positive = lower binding energy)
  if (!tab) {
    const gamma = w / 2, sig = g / (2 * Math.sqrt(2 * Math.LN2)), raw = new Float64Array(N);
    // the lineshape is evaluated on a grid, then convolved only if the Gaussian is wide enough to matter
    const base = new Float64Array(N); for (let k = 0; k < N; k++) base[k] = ds(-half + k * h, gamma, alpha) || 0;
    if (sig > 0.5 * h) { const m = Math.ceil((5 * sig) / h), ker = Array.from({ length: 2 * m + 1 }, (_, i) => Math.exp(-0.5 * ((i - m) * h / sig) ** 2)), ks = ker.reduce((a, b) => a + b, 0); for (let k = 0; k < N; k++) { let s = 0; for (let i = -m; i <= m; i++) { const j = k + i; if (j >= 0 && j < N) s += base[j] * ker[i + m]; } raw[k] = s / ks; } } else raw.set(base);
    let mx = 0; for (let k = 0; k < N; k++) if (raw[k] > mx) mx = raw[k]; for (let k = 0; k < N; k++) raw[k] /= mx || 1;
    if (DSN.size > 200) DSN.clear(); DSN.set(key, raw); tab = raw;
  }
  let pk = 0; for (let k = 0; k < N; k++) if (tab[k] > tab[pk]) pk = k;
  const peakD = -half + pk * h;
  return { at: (d: number) => { const t = (d + half) / h; if (t <= 0 || t >= N - 1) return 0; const i = Math.floor(t), f = t - i; return tab![i] * (1 - f) + tab![i + 1] * f; }, peakAt: peakD };
}

// ---------- components ----------
export type Comp = {
  name: string; shape: Shape; pos: number; fwhm: number; height: number;
  /** GL/SGL: Lorentzian per cent 0-100. DS: asymmetry alpha 0-0.45. */ m: number;
  /** DS only: Gaussian FWHM in eV. */ g: number;
  fix: { pos: boolean; fwhm: boolean; height: boolean; m: boolean; g: boolean };
  /** A doublet partner: position = parent position + split, height from the area ratio, FWHM = parent FWHM x fwhmScale, same shape. */
  link?: { to: number; split: number; ratio: number; fwhmScale: number };
};
export const newComp = (over: Partial<Comp> = {}): Comp => ({ name: 'Peak', shape: 'GL', pos: 0, fwhm: 1.2, height: 1, m: 30, g: 0.4, fix: { pos: false, fwhm: false, height: false, m: true, g: true }, ...over });

/** Parent values copied into linked components (doublets). Links may only point at earlier, unlinked components. */
export function resolve(cs: Comp[]): Comp[] {
  return cs.map((c, i) => {
    if (!c.link || c.link.to < 0 || c.link.to >= cs.length || c.link.to === i) return c;
    const p = cs[c.link.to]; if (p.link) return c;
    const fw = p.fwhm * c.link.fwhmScale;
    return { ...c, shape: p.shape, pos: p.pos + c.link.split, fwhm: fw, m: p.m, g: p.g, height: c.link.ratio * p.height * (p.fwhm / fw) };
  });
}
export function compValue(c: Comp, x: number): number {
  if (c.shape === 'GL') return c.height * glProduct(x, c.pos, c.fwhm, c.m);
  if (c.shape === 'SGL') return c.height * glSum(x, c.pos, c.fwhm, c.m);
  const k = dsKernel(c.fwhm, Math.min(0.45, Math.max(0, c.m)), Math.max(0, c.g));
  return c.height * k.at(c.pos - x + k.peakAt);        // peak (maximum) sits at c.pos
}
export function modelAt(cs: Comp[], x: number): number { let s = 0; for (const c of cs) s += compValue(c, x); return s; }

/** Area of a component over [lo, hi] by the trapezoid rule on a fine grid (tails outside the range are not counted). */
export function compArea(c: Comp, lo: number, hi: number): number {
  const step = Math.min(0.01, (hi - lo) / 400), n = Math.max(2, Math.ceil((hi - lo) / step)), h = (hi - lo) / n; let s = 0;
  for (let i = 0; i <= n; i++) s += (i === 0 || i === n ? 0.5 : 1) * compValue(c, lo + i * h); return s * h;
}
/** Width at half of the maximum, measured on the curve (for DS lines, whose width is not a parameter). */
export function compFwhm(c: Comp): number {
  if (c.shape !== 'DS') return c.fwhm; const w = c.fwhm * 6 + 4 * c.g + 2, h = 0.005, xs: number[] = []; for (let x = c.pos - w; x <= c.pos + w; x += h) xs.push(x);
  const v = xs.map((x) => compValue(c, x)), mx = Math.max(...v), half = mx / 2, i0 = v.findIndex((q) => q >= half); let i1 = v.length - 1; while (i1 > 0 && v[i1] < half) i1--; return i0 < 0 ? c.fwhm : xs[i1] - xs[i0];
}

// ---------- fitting ----------
export type FitOptions = { weights: 'none' | 'poisson'; maxIter: number };
export type FitResult = { comps: Comp[]; model: number[]; parts: number[][]; resid: number[]; rms: number; chi2red: number; r2: number; df: number; se: Map<string, number>; converged: boolean; iterations: number; areas: number[]; fwhm: number[]; envelope: number[] };
type Slot = { c: number; f: 'pos' | 'fwhm' | 'height' | 'm' | 'g' };
const FIELDS: Slot['f'][] = ['pos', 'fwhm', 'height', 'm', 'g'];

/** Least-squares fit (Levenberg-Marquardt) of the components to y - background. Fixed fields stay as typed; linked peaks follow their parent. */
export function fitComps(be: number[], y: number[], bg: number[], comps: Comp[], opt: FitOptions = { weights: 'poisson', maxIter: 200 }): FitResult {
  const n = be.length, target = y.map((v, i) => v - bg[i]), lo = be[0], hi = be[n - 1];
  if (!comps.length) throw new Error('Add at least one peak first.');
  const slots: Slot[] = [];
  comps.forEach((c, i) => { const linked = !!c.link && !comps[c.link.to]?.link && c.link.to !== i; for (const f of FIELDS) { if (c.fix[f]) continue; if (linked) continue; if (f === 'g' && c.shape !== 'DS') continue; if (f === 'm' && c.shape === 'DS' && false) continue; slots.push({ c: i, f }); } });
  const bounds = (c: Comp, f: Slot['f'], v: number) => f === 'pos' ? Math.min(hi + 2, Math.max(lo - 2, v)) : f === 'fwhm' ? Math.min(12, Math.max(0.08, v)) : f === 'height' ? Math.max(0, v) : f === 'm' ? (c.shape === 'DS' ? Math.min(0.45, Math.max(0, v)) : Math.min(100, Math.max(0, v))) : Math.min(5, Math.max(0, v));
  const build = (p: number[]): Comp[] => { const cs = comps.map((c) => ({ ...c })); slots.forEach((s, k) => { (cs[s.c] as any)[s.f] = bounds(cs[s.c], s.f, p[k]); }); return resolve(cs); };
  const w = target.map((_, i) => (opt.weights === 'poisson' ? 1 / Math.max(y[i], 1) : 1));
  const idx = be.map((_, i) => i);
  const p0 = slots.map((s) => (comps[s.c] as any)[s.f] as number);
  let p = p0.slice(), se = new Map<string, number>(), converged = true, iterations = 0, df = n - slots.length;
  if (slots.length) {
    if (n <= slots.length) throw new Error(`Need more than ${slots.length} points to fit ${slots.length} parameters.`);
    const fit = levenbergMarquardt((i, q) => modelAt(build(q), be[i]), idx, target, p0, { w, maxIter: opt.maxIter });
    p = fit.p; converged = fit.converged; iterations = fit.iterations; df = fit.df;
    slots.forEach((s, k) => se.set(`${s.c}.${s.f}`, fit.se[k]));
  }
  const out = build(p), parts = out.map((c) => be.map((x) => compValue(c, x))), model = be.map((_, i) => parts.reduce((s, a) => s + a[i], 0)), resid = target.map((v, i) => v - model[i]);
  const rss = resid.reduce((s, v) => s + v * v, 0), wr = resid.reduce((s, v, i) => s + w[i] * v * v, 0), mean = target.reduce((s, v) => s + v, 0) / n, tss = target.reduce((s, v) => s + (v - mean) ** 2, 0);
  return { comps: out, model, parts, resid, rms: Math.sqrt(rss / n), chi2red: df > 0 ? wr / df : NaN, r2: tss > 0 ? 1 - rss / tss : 1, df, se, converged, iterations, areas: out.map((c) => compArea(c, lo, hi)), fwhm: out.map(compFwhm), envelope: model.map((v, i) => v + bg[i]) };
}

/** Peaks to start from: local maxima of the smoothed, background-subtracted trace above a fraction of the highest one. */
export function findPeaks(be: number[], y: number[], bg: number[], minFrac = 0.12, minSep = 0.6): number[] {
  const n = y.length, t = y.map((v, i) => v - bg[i]), sm = t.map((_, i) => { let s = 0, c = 0; for (let k = -2; k <= 2; k++) { const j = i + k; if (j >= 0 && j < n) { s += t[j]; c++; } } return s / c; });
  const mx = Math.max(...sm), out: number[] = [];
  for (let i = 1; i < n - 1; i++) if (sm[i] >= sm[i - 1] && sm[i] > sm[i + 1] && sm[i] > minFrac * mx) out.push(i);
  out.sort((a, b) => sm[b] - sm[a]); const keep: number[] = [];
  for (const i of out) if (keep.every((j) => Math.abs(be[i] - be[j]) >= minSep)) keep.push(i);
  return keep.sort((a, b) => a - b);
}

// ---------- charge correction and quantification ----------
export const chargeShift = (measured: number, reference = 284.8) => reference - measured;
export type Quant = { name: string; area: number; rsf: number; norm: number; atomic: number };
/** Atomic % = (A_i / RSF_i) / sum (A_j / RSF_j). Regions with no sensitivity factor are listed but left out of the sum. */
export function atomicPercent(items: { name: string; area: number; rsf: number }[]): Quant[] {
  const ok = items.map((r) => (r.rsf > 0 && Number.isFinite(r.area) ? r.area / r.rsf : NaN)), tot = ok.reduce((s, v) => s + (Number.isFinite(v) ? v : 0), 0);
  return items.map((r, i) => ({ ...r, norm: ok[i], atomic: Number.isFinite(ok[i]) && tot > 0 ? (100 * ok[i]) / tot : NaN }));
}
/** Standard doublet values for the area ratio (the lower-binding-energy peak is the larger one): p 2:1, d 3:2, f 4:3. */
export const DOUBLET_RATIO: Record<string, number> = { p: 0.5, d: 2 / 3, f: 3 / 4 };

// ---------- the built-in example: three made-up regions ----------
export function exampleXps(seed = 20261208): { text: string; truth: Record<string, Comp[]> } {
  const u = mulberry(seed), nrm = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
  const regions: { name: string; lo: number; hi: number; step: number; comps: Comp[]; slope: number; base: number }[] = [
    { name: 'C 1s', lo: 281, hi: 292, step: 0.1, base: 600, slope: 0, comps: [newComp({ name: 'C-C', pos: 284.8, fwhm: 1.25, height: 9000, m: 25 }), newComp({ name: 'C-O', pos: 286.4, fwhm: 1.3, height: 3200, m: 25 }), newComp({ name: 'O-C=O', pos: 288.8, fwhm: 1.3, height: 1500, m: 25 })] },
    { name: 'O 1s', lo: 528, hi: 536, step: 0.1, base: 800, slope: 0, comps: [newComp({ name: 'O=C', pos: 531.6, fwhm: 1.5, height: 6500, m: 25 }), newComp({ name: 'O-C', pos: 533.1, fwhm: 1.5, height: 7200, m: 25 })] },
    { name: 'Si 2p', lo: 97, hi: 107, step: 0.1, base: 500, slope: 0, comps: (() => { const a = newComp({ name: 'Si 2p3/2 (Si0)', pos: 99.4, fwhm: 0.62, height: 4200, m: 20 }), b = newComp({ name: 'Si 2p1/2 (Si0)', link: { to: 0, split: 0.61, ratio: 0.5, fwhmScale: 1 } }), c = newComp({ name: 'Si 2p3/2 (SiO2)', pos: 103.3, fwhm: 1.5, height: 1700, m: 20 }), d = newComp({ name: 'Si 2p1/2 (SiO2)', link: { to: 2, split: 0.61, ratio: 0.5, fwhmScale: 1 } }); return [a, b, c, d]; })() },
  ];
  const lines: string[] = [], truth: Record<string, Comp[]> = {};
  for (const r of regions) {
    const cs = resolve(r.comps); truth[r.name] = cs; lines.push(r.name);
    const be: number[] = []; for (let e = r.lo; e <= r.hi + 1e-9; e += r.step) be.push(+e.toFixed(3));
    const sig = be.map((x) => modelAt(cs, x)), tot = sig.reduce((a, b) => a + b, 0);
    let cum = 0; const bg = sig.map((s) => { cum += s; return r.base + 0.35 * r.base * (cum / tot) + 0.0; });
    be.forEach((x, i) => { const v = sig[i] + bg[i]; lines.push(`${x}\t${Math.max(0, Math.round(v + Math.sqrt(v) * nrm())).toString()}`); });
    lines.push('');
  }
  return { text: lines.join('\n').trim(), truth };
}
