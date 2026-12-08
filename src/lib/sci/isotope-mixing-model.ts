// Isotope mixing models: how much of each source is in a mixture, from 1 to 3 tracers (for example d13C and d15N).
// Exact solution when the number of sources is the number of tracers + 1; a seeded Monte Carlo search otherwise:
// a Bayesian one (Dirichlet prior on the proportions, source and fractionation values drawn from their normal
// distributions, likelihood on the mixture) or an IsoSource-style feasible-solution search (every combination inside a
// tolerance). A simplified model in the spirit of SIAR and MixSIAR, not a replacement for them. Pure functions, no DOM.

export type Source = { name: string; mean: number[]; sd: number[]; conc: number[]; n: number | null };
export type Spec = {
  T: number; tracers: string[]; sources: Source[];
  tdfMean: number[]; tdfSd: number[];
  mixMean: number[]; mixSd: number[]; mixRows: number;
  useConc: boolean;
};

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const normal = (rng: () => number) => { let u = 0; while (u === 0) u = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng()); };
function gamma(a: number, rng: () => number): number {
  if (a === 1) { let u = 0; while (u === 0) u = rng(); return -Math.log(u); }
  if (a < 1) return gamma(a + 1, rng) * Math.pow(rng() || 1e-300, 1 / a);
  const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d);
  for (;;) {
    let x: number, v: number;
    do { x = normal(rng); v = 1 + c * x; } while (v <= 0);
    v = v * v * v; const u = rng();
    if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
  }
}

// ---------------------------------------------------------------- reading the tables

const numRow = (l: string) => l.split(/[\t;,]\s*|\s{2,}|\s+/).map((s) => s.trim()).filter((s) => s !== '');
const toNum = (s: string) => Number(s.replace(',', '.'));
const isNum = (s: string) => s !== '' && Number.isFinite(toNum(s));

/** Sources: name, then a mean and SD for each tracer, then (if useConc) a concentration for each tracer, then an optional n. */
export function parseSources(text: string, T: number, useConc: boolean): Source[] {
  const out: Source[] = [];
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const need = 1 + 2 * T + (useConc ? T : 0);
  for (const l of lines) {
    const parts = l.includes('\t') ? l.split('\t').map((s) => s.trim()) : l.includes(';') ? l.split(';').map((s) => s.trim()) : l.includes(',') ? l.split(',').map((s) => s.trim()) : l.split(/\s{2,}/).map((s) => s.trim());
    if (parts.length < 1 + 2 * T) { if (parts.every((p) => !isNum(p))) continue; throw new Error(`Each source row needs a name and ${2 * T} numbers (a mean and an SD for ${T === 1 ? 'the tracer' : 'each of the ' + T + ' tracers'}). This row has ${parts.length - 1}: "${l.slice(0, 50)}".`); }
    const nums = parts.slice(1).map((s) => toNum(s));
    if (!nums.slice(0, 2 * T).every(Number.isFinite)) { if (!out.length) continue; throw new Error(`The source row "${parts[0]}" has a value that is not a number.`); }
    const mean = Array.from({ length: T }, (_, k) => nums[2 * k]), sd = Array.from({ length: T }, (_, k) => nums[2 * k + 1]);
    if (sd.some((v) => v < 0)) throw new Error(`The source "${parts[0]}" has a negative SD.`);
    let conc = new Array(T).fill(1), n: number | null = null;
    if (useConc) {
      conc = Array.from({ length: T }, (_, k) => nums[2 * T + k]);
      if (!conc.every((v) => Number.isFinite(v) && v > 0)) throw new Error(`The source "${parts[0]}" needs a concentration above zero for every tracer (or untick concentration dependence).`);
      if (Number.isFinite(nums[3 * T]) && nums[3 * T] > 1) n = nums[3 * T];
    } else if (Number.isFinite(nums[2 * T]) && nums[2 * T] > 1) n = nums[2 * T];
    void need;
    out.push({ name: parts[0], mean, sd, conc, n });
  }
  if (out.length < 2) throw new Error('Give at least 2 sources, one per line: name, then mean and SD for each tracer.');
  if (out.length > 8) throw new Error('At most 8 sources.');
  return out;
}

/** Mixture rows: one value per tracer on each line. The mean and (with 3 or more rows) the SD are used. */
export function parseMixture(text: string, T: number): { mean: number[]; sd: number[]; rows: number; all: number[][] } {
  const all: number[][] = [];
  for (const l of text.split(/\r?\n/).map((x) => x.trim()).filter(Boolean)) {
    const v = numRow(l).map(toNum);
    if (v.length < T || !v.slice(0, T).every(Number.isFinite)) { if (!all.length) continue; throw new Error(`A mixture row needs ${T} number${T > 1 ? 's' : ''}: "${l.slice(0, 40)}".`); }
    all.push(v.slice(0, T));
  }
  if (!all.length) throw new Error(`Give at least one mixture row with ${T} value${T > 1 ? 's' : ''}.`);
  const n = all.length, mean = Array.from({ length: T }, (_, k) => all.reduce((s, r) => s + r[k], 0) / n);
  const sd = Array.from({ length: T }, (_, k) => (n > 2 ? Math.sqrt(all.reduce((s, r) => s + (r[k] - mean[k]) ** 2, 0) / (n - 1)) : NaN));
  return { mean, sd, rows: n, all };
}

// ---------------------------------------------------------------- exact solution and geometry

/** Corrected source value for tracer k: mean plus fractionation. */
export const corrected = (s: Spec, i: number, k: number) => s.sources[i].mean[k] + s.tdfMean[k];

function solveLinear(A: number[][], b: number[]): number[] | null {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-12) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let j = c; j <= n; j++) M[r][j] -= f * M[c][j]; }
  }
  return M.map((r, i) => r[n] / r[i]);
}

/**
 * Exact proportions when there are T + 1 sources. With concentrations, the unknowns are the concentration-weighted
 * fractions w_i = p_i c_i for each tracer in turn; with one concentration per source (the same for every tracer) the
 * system is still linear. Returns null when the sources are collinear.
 */
export function exact(s: Spec, mix = s.mixMean, vals?: number[][], tdf = s.tdfMean): { p: number[]; feasible: boolean } | null {
  const n = s.sources.length, T = s.T;
  if (n !== T + 1) return null;
  const val = (i: number, k: number) => (vals ? vals[i][k] : s.sources[i].mean[k]) + tdf[k];
  const concSame = !s.useConc || s.sources.every((x) => x.conc.every((c) => c === x.conc[0]));
  const c = (i: number) => (s.useConc ? s.sources[i].conc[0] : 1);
  if (!concSame) {
    // different concentrations for different tracers: solve for p with the nonlinear weights by Newton from the linear start
    let p = new Array(n).fill(1 / n);
    for (let it = 0; it < 80; it++) {
      const F: number[] = [], J: number[][] = [];
      for (let k = 0; k < T; k++) {
        let num = 0, den = 0; s.sources.forEach((x, i) => { num += p[i] * x.conc[k] * val(i, k); den += p[i] * x.conc[k]; });
        F.push(num / den - mix[k]);
        J.push(p.map((_, i) => (s.sources[i].conc[k] * (val(i, k) - num / den)) / den));
      }
      F.push(p.reduce((a, b) => a + b, 0) - 1); J.push(new Array(n).fill(1));
      const d = solveLinear(J, F.map((v) => -v)); if (!d) return null;
      p = p.map((v, i) => v + d[i]); if (Math.max(...d.map(Math.abs)) < 1e-13) break;
    }
    return { p, feasible: p.every((v) => v >= -1e-9) };
  }
  const A: number[][] = [], b: number[] = [];
  for (let k = 0; k < T; k++) { A.push(Array.from({ length: n }, (_, i) => val(i, k) - mix[k])); b.push(0); }
  A.push(new Array(n).fill(1)); b.push(1);
  const w = solveLinear(A, b); if (!w) return null;
  const q = w.map((v, i) => v / c(i)), tot = q.reduce((a, v) => a + v, 0), p = q.map((v) => v / tot);
  return { p, feasible: p.every((v) => v >= -1e-9) };
}

/** Convex hull (monotone chain) of 2D points. */
export function hull(pts: [number, number][]): [number, number][] {
  const p = pts.map((q, i) => ({ q, i })).sort((a, b) => a.q[0] - b.q[0] || a.q[1] - b.q[1]).map((o) => o.q);
  if (p.length < 3) return p;
  const cross = (o: [number, number], a: [number, number], b: [number, number]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [], up: [number, number][] = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
export function inside(poly: [number, number][], x: number, y: number): boolean {
  if (poly.length < 3) return false;
  let ok = true, sign = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
    if (Math.abs(c) < 1e-12) continue;
    const sg = c > 0 ? 1 : -1; if (!sign) sign = sg; else if (sg !== sign) ok = false;
  }
  return ok;
}
/** Is the mixture inside the polygon (or interval) of the corrected sources? */
export function mixtureInside(s: Spec): { inside: boolean; detail: string } {
  if (s.T === 1) { const v = s.sources.map((_, i) => corrected(s, i, 0)), lo = Math.min(...v), hi = Math.max(...v); return { inside: s.mixMean[0] >= lo && s.mixMean[0] <= hi, detail: `sources run from ${lo.toFixed(2)} to ${hi.toFixed(2)}` }; }
  if (s.T === 2) { const h = hull(s.sources.map((_, i) => [corrected(s, i, 0), corrected(s, i, 1)] as [number, number])); return { inside: inside(h, s.mixMean[0], s.mixMean[1]), detail: 'the polygon joining the corrected source means' }; }
  return { inside: true, detail: 'not drawn for 3 tracers' };
}

// ---------------------------------------------------------------- Monte Carlo

export type Options = { iterations: number; seed: number; mode: 'bayes' | 'feasible'; alpha: number; tol: number; sigma: number[] };
export type Draws = { n: number; count: number; p: Float32Array; logw: Float64Array; tried: number; accepted: number };

/** A sampler that can be run in chunks (so a page can stay responsive and offer a Stop button). */
export function sampler(s: Spec, o: Options) {
  const n = s.sources.length, T = s.T, rng = mulberry32(o.seed);
  const cap = o.iterations;
  const p = new Float32Array(cap * n), logw = new Float64Array(cap);
  const d: Draws = { n, count: 0, p, logw, tried: 0, accepted: 0 };
  const g = new Array(n).fill(0), pv = new Array(n).fill(0);
  const sigma = o.sigma;
  function step(k: number) {
    for (let it = 0; it < k && d.tried < cap; it++) {
      d.tried++;
      let sum = 0; for (let i = 0; i < n; i++) { g[i] = gamma(o.alpha, rng); sum += g[i]; }
      for (let i = 0; i < n; i++) pv[i] = g[i] / sum;
      let lw = 0, ok = true;
      for (let t = 0; t < T; t++) {
        let num = 0, den = 0;
        for (let i = 0; i < n; i++) {
          const so = s.sources[i], c = so.conc[t];
          const sdm = o.mode === 'bayes' ? (so.n ? so.sd[t] / Math.sqrt(so.n) : so.sd[t]) : 0;
          const v = so.mean[t] + (sdm ? sdm * normal(rng) : 0) + s.tdfMean[t] + (o.mode === 'bayes' && s.tdfSd[t] ? s.tdfSd[t] * normal(rng) : 0);
          num += pv[i] * c * v; den += pv[i] * c;
        }
        const r = num / den - s.mixMean[t];
        if (o.mode === 'bayes') lw += -0.5 * (r / sigma[t]) ** 2; else if (Math.abs(r) > o.tol) { ok = false; break; }
      }
      if (!ok) continue;
      const j = d.count++; for (let i = 0; i < n; i++) p[j * n + i] = pv[i]; logw[j] = lw; d.accepted++;
    }
    return d.tried >= cap;
  }
  return { step, draws: d };
}

export type Summary = { name: string; mean: number; sd: number; median: number; lo: number; hi: number; min: number; max: number; p01: number; p99: number }[];
export type Result = { summary: Summary; ess: number; accepted: number; tried: number; hist: { edges: number[]; dens: number[][] } };

/** Weighted summary of the draws: mean, SD, median, 95 % credible interval, range, and a histogram per source. */
export function summarise(s: Spec, d: Draws, mode: 'bayes' | 'feasible', bins = 40): Result | null {
  const n = d.n, m = d.count;
  if (m < 2) return null;
  let mx = -Infinity; for (let j = 0; j < m; j++) if (d.logw[j] > mx) mx = d.logw[j];
  const w = new Float64Array(m); let sw = 0, sw2 = 0;
  for (let j = 0; j < m; j++) { w[j] = mode === 'bayes' ? Math.exp(d.logw[j] - mx) : 1; sw += w[j]; sw2 += w[j] * w[j]; }
  const ess = (sw * sw) / sw2;
  const order = Array.from({ length: m }, (_, j) => j);
  const summary: Summary = [];
  const edges = Array.from({ length: bins + 1 }, (_, b) => b / bins);
  const dens: number[][] = [];
  for (let i = 0; i < n; i++) {
    let mean = 0; for (let j = 0; j < m; j++) mean += w[j] * d.p[j * n + i]; mean /= sw;
    let v = 0; for (let j = 0; j < m; j++) v += w[j] * (d.p[j * n + i] - mean) ** 2; v /= sw;
    order.sort((a, b) => d.p[a * n + i] - d.p[b * n + i]);
    const q = (f: number) => { let c = 0; for (const j of order) { c += w[j]; if (c >= f * sw) return d.p[j * n + i]; } return d.p[order[m - 1] * n + i]; };
    summary.push({ name: s.sources[i].name, mean, sd: Math.sqrt(v), median: q(0.5), lo: q(0.025), hi: q(0.975), min: d.p[order[0] * n + i], max: d.p[order[m - 1] * n + i], p01: q(0.01), p99: q(0.99) });
    const h = new Array(bins).fill(0);
    for (let j = 0; j < m; j++) h[Math.min(bins - 1, Math.floor(d.p[j * n + i] * bins))] += w[j];
    dens.push(h.map((x) => x / sw * bins));
  }
  return { summary, ess, accepted: d.accepted, tried: d.tried, hist: { edges, dens } };
}

/** Exact solution repeated for sources, fractionation and mixture drawn from their distributions (T + 1 sources). */
export function propagate(s: Spec, iterations: number, seed: number, sigmaMix: number[]): { summary: Summary; feasible: number; total: number } | null {
  const n = s.sources.length; if (n !== s.T + 1) return null;
  const rng = mulberry32(seed), keep: number[][] = []; let total = 0;
  for (let it = 0; it < iterations; it++) {
    total++;
    const vals = s.sources.map((so) => so.mean.map((mu, k) => mu + (so.n ? so.sd[k] / Math.sqrt(so.n) : so.sd[k]) * normal(rng)));
    const tdf = s.tdfMean.map((mu, k) => mu + s.tdfSd[k] * normal(rng));
    const mix = s.mixMean.map((mu, k) => mu + sigmaMix[k] * normal(rng));
    const r = exact(s, mix, vals, tdf);
    if (r && r.feasible) keep.push(r.p);
  }
  if (keep.length < 20) return { summary: [], feasible: keep.length, total };
  const summary: Summary = s.sources.map((so, i) => {
    const v = keep.map((p) => p[i]).sort((a, b) => a - b), m = v.reduce((a, b) => a + b, 0) / v.length;
    const q = (f: number) => v[Math.min(v.length - 1, Math.floor(f * v.length))];
    return { name: so.name, mean: m, sd: Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length), median: q(0.5), lo: q(0.025), hi: q(0.975), min: v[0], max: v[v.length - 1], p01: q(0.01), p99: q(0.99) };
  });
  return { summary, feasible: keep.length, total };
}

/** Default mixture uncertainty: the SD of the rows, or the number given when there are fewer than 3 rows. */
export const mixtureSigma = (s: Spec, fallback: number) => s.mixSd.map((v) => (Number.isFinite(v) && v > 0 ? v : fallback));

// ---------------------------------------------------------------- examples (made up)

export type Example = { id: string; name: string; T: number; tracers: string[]; sources: string; mixture: string; tdf: number[][]; useConc: boolean; note: string };
export const EXAMPLES: Example[] = [
  { id: 'diet3', name: 'Diet, 3 sources and 2 tracers', T: 2, tracers: ['d13C', 'd15N'], useConc: false,
    sources: 'Phytoplankton\t-22.0\t1.0\t7.5\t0.8\nSeagrass\t-10.5\t1.2\t3.0\t0.9\nTerrestrial plants\t-27.5\t0.9\t1.5\t1.0',
    mixture: '-19.0\t8.5\n-19.6\t8.1\n-19.3\t8.6\n-18.8\t8.2\n-19.5\t8.4\n-19.3\t8.3', tdf: [[0.4, 1.0], [3.4, 1.0]], note: 'A consumer with three food sources (made-up numbers). With 2 tracers, 3 sources can be solved exactly.' },
  { id: 'diet4', name: 'Diet, 4 sources and 2 tracers', T: 2, tracers: ['d13C', 'd15N'], useConc: false,
    sources: 'Phytoplankton\t-22.0\t1.0\t7.5\t0.8\nSeagrass\t-10.5\t1.2\t3.0\t0.9\nTerrestrial plants\t-27.5\t0.9\t1.5\t1.0\nMacroalgae\t-17.0\t1.1\t5.0\t0.7',
    mixture: '-19.0\t8.5\n-19.6\t8.1\n-19.3\t8.6\n-18.8\t8.2\n-19.5\t8.4\n-19.3\t8.3', tdf: [[0.4, 1.0], [3.4, 1.0]], note: 'Four sources and two tracers: more unknowns than equations, so many mixes fit and the answer is a distribution.' },
  { id: 'hydro', name: 'Stream water, 2 sources and 1 tracer (d18O)', T: 1, tracers: ['d18O'], useConc: false,
    sources: 'Event rain\t-12.5\t0.3\nPre-event groundwater\t-8.2\t0.2', mixture: '-9.4\n-9.6\n-9.3\n-9.5\n-9.7', tdf: [[0, 0]], note: 'Two-end-member hydrograph separation (made-up numbers): what share of the stream is new rain water.' },
];
