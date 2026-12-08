// Rheology analysis: flow-curve models (Newtonian, power law, Bingham, Herschel-Bulkley, Casson, Cross, Carreau-Yasuda),
// oscillation data (crossover, tan delta, complex viscosity, Cox-Merz), time-temperature superposition (shift factors,
// WLF, Arrhenius, master curve) and creep compliance (Maxwell, Kelvin-Voigt, Burgers). Plain TypeScript, no DOM.
import { levenbergMarquardt, fitLine } from './fit.ts';
import { tInv, fInv } from './stats.ts';
import { parseTable, num } from './num.ts';
import { mulberry } from './differential-expression.ts';

// ---------- reading columns ----------
export type Cols = { headers: string[]; cols: number[][]; skipped: number };
/** Numeric rows with at least `min` columns; a text row above the numbers is used as the header. Rows with a missing value in the first `min` columns are skipped. */
export function readCols(text: string, min: number): Cols {
  const rows = parseTable(text), ok = (r: string[]) => r.length >= min && r.slice(0, min).every((c) => Number.isFinite(num(c)));
  const first = rows.findIndex(ok); if (first < 0) return { headers: [], cols: [], skipped: 0 };
  const data = rows.slice(first).filter(ok), width = Math.min(...data.slice(0, 50).map((r) => r.length));
  const head = first > 0 && rows[first - 1].length >= min ? rows[first - 1] : [];
  return { headers: Array.from({ length: width }, (_, i) => head[i] || `Column ${i + 1}`), cols: Array.from({ length: width }, (_, j) => data.map((r) => num(r[j]))), skipped: rows.length - first - data.length };
}

// ---------- flow curves ----------
export type FlowModel = {
  id: string; name: string; eq: string; params: string[]; units: string[];
  /** viscosity (Pa s) at shear rate g (1/s) */ eta: (g: number, p: number[]) => number;
  start: (g: number[], eta: number[]) => number[][];
  /** the model as stress vs rate gives a yield stress */ yields?: boolean;
};
const slopeLog = (g: number[], e: number[]) => { const x = g.map(Math.log), y = e.map(Math.log), n = x.length, mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n; let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; } return sxx > 0 ? sxy / sxx : 0; };
const lowHigh = (g: number[], e: number[]) => { const idx = g.map((_, i) => i).sort((a, b) => g[a] - g[b]), k = Math.max(1, Math.floor(idx.length / 5)); const m = (ids: number[]) => ids.reduce((s, i) => s + e[i], 0) / ids.length; return { lo: m(idx.slice(0, k)), hi: m(idx.slice(-k)), glo: g[idx[0]], ghi: g[idx[idx.length - 1]] }; };
export const FLOW_MODELS = (withInf: boolean): FlowModel[] => [
  { id: 'newton', name: 'Newtonian', eq: 'η = η0', params: ['η'], units: ['Pa·s'], eta: (_g, p) => p[0], start: (g, e) => [[e.reduce((a, b) => a + b, 0) / e.length]] },
  { id: 'power', name: 'Power law', eq: 'τ = K γ̇ⁿ', params: ['K', 'n'], units: ['Pa·sⁿ', ''], eta: (g, p) => p[0] * Math.pow(g, p[1] - 1), start: (g, e) => { const s = slopeLog(g, e), lh = lowHigh(g, e); return [[lh.lo * Math.pow(lh.glo, 1 - (s + 1)), Math.max(0.05, s + 1)], [lh.hi, 0.5], [1, 0.9]]; } },
  { id: 'bingham', name: 'Bingham', eq: 'τ = τ0 + ηp γ̇', params: ['τ0', 'ηp'], units: ['Pa', 'Pa·s'], yields: true, eta: (g, p) => p[0] / g + p[1], start: (g, e) => { const lh = lowHigh(g, e); return [[lh.lo * lh.glo * 0.5, lh.hi], [lh.lo * lh.glo * 0.9, lh.hi * 0.5], [0.1, lh.hi]]; } },
  { id: 'hb', name: 'Herschel-Bulkley', eq: 'τ = τ0 + K γ̇ⁿ', params: ['τ0', 'K', 'n'], units: ['Pa', 'Pa·sⁿ', ''], yields: true, eta: (g, p) => p[0] / g + p[1] * Math.pow(g, p[2] - 1), start: (g, e) => { const lh = lowHigh(g, e), s = Math.max(0.1, slopeLog(g, e) + 1); return [[lh.lo * lh.glo * 0.5, lh.hi, s], [lh.lo * lh.glo * 0.9, lh.hi * 0.5, 0.5], [0.1, lh.hi, 0.8], [lh.lo * lh.glo * 0.2, lh.hi, 0.6]]; } },
  { id: 'casson', name: 'Casson', eq: '√τ = √τ0 + √(ηc γ̇)', params: ['τ0', 'ηc'], units: ['Pa', 'Pa·s'], yields: true, eta: (g, p) => { const r = Math.sqrt(p[0] / g) + Math.sqrt(p[1]); return r * r; }, start: (g, e) => { const lh = lowHigh(g, e); return [[lh.lo * lh.glo * 0.3, lh.hi], [lh.lo * lh.glo * 0.8, lh.hi * 0.5], [0.1, lh.hi]]; } },
  withInf
    ? { id: 'cross', name: 'Cross', eq: 'η = η∞ + (η0 − η∞) / (1 + (λγ̇)ᵐ)', params: ['η0', 'η∞', 'λ', 'm'], units: ['Pa·s', 'Pa·s', 's', ''], eta: (g, p) => p[1] + (p[0] - p[1]) / (1 + Math.pow(p[2] * g, p[3])), start: (g, e) => { const lh = lowHigh(g, e); return [[lh.lo, lh.hi * 0.5, 1 / Math.sqrt(lh.glo * lh.ghi), 0.8], [lh.lo * 1.5, lh.hi * 0.1, 1 / lh.glo, 0.7], [lh.lo, lh.hi * 0.2, 1 / lh.ghi, 1]]; } }
    : { id: 'cross', name: 'Cross (η∞ = 0)', eq: 'η = η0 / (1 + (λγ̇)ᵐ)', params: ['η0', 'λ', 'm'], units: ['Pa·s', 's', ''], eta: (g, p) => p[0] / (1 + Math.pow(p[1] * g, p[2])), start: (g, e) => { const lh = lowHigh(g, e); return [[lh.lo, 1 / Math.sqrt(lh.glo * lh.ghi), 0.8], [lh.lo * 1.5, 1 / lh.glo, 0.7], [lh.lo, 1 / lh.ghi, 1]]; } },
  withInf
    ? { id: 'cy', name: 'Carreau-Yasuda', eq: 'η = η∞ + (η0 − η∞)[1 + (λγ̇)ᵃ]^((n−1)/a)', params: ['η0', 'η∞', 'λ', 'a', 'n'], units: ['Pa·s', 'Pa·s', 's', '', ''], eta: (g, p) => p[1] + (p[0] - p[1]) * Math.pow(1 + Math.pow(p[2] * g, p[3]), (p[4] - 1) / p[3]), start: (g, e) => { const lh = lowHigh(g, e); return [[lh.lo, lh.hi * 0.3, 1 / Math.sqrt(lh.glo * lh.ghi), 2, 0.3], [lh.lo * 1.5, lh.hi * 0.05, 1 / lh.glo, 1, 0.5], [lh.lo, lh.hi * 0.1, 1 / lh.ghi, 2, 0.2]]; } }
    : { id: 'cy', name: 'Carreau-Yasuda (η∞ = 0)', eq: 'η = η0 [1 + (λγ̇)ᵃ]^((n−1)/a)', params: ['η0', 'λ', 'a', 'n'], units: ['Pa·s', 's', '', ''], eta: (g, p) => p[0] * Math.pow(1 + Math.pow(p[1] * g, p[2]), (p[3] - 1) / p[2]), start: (g, e) => { const lh = lowHigh(g, e); return [[lh.lo, 1 / Math.sqrt(lh.glo * lh.ghi), 2, 0.3], [lh.lo * 1.5, 1 / lh.glo, 1, 0.5], [lh.lo, 1 / lh.ghi, 2, 0.2], [lh.lo, 1 / lh.glo, 1.5, 0.4]]; } },
];

export type FitOut = { id: string; name: string; eq: string; params: string[]; units: string[]; p: number[]; se: number[]; lo: number[]; hi: number[]; n: number; k: number; df: number; rss: number; rmsLog: number; r2: number; aic: number; aicc: number; weight: number; converged: boolean; yields?: boolean; fitted: number[] };
/** Fit one viscosity model to (shear rate, viscosity) by least squares on log10 viscosity, so that every decade counts equally.
 *  Parameters are fitted as their logarithms (they stay positive); errors are converted back by the delta method. Several starting guesses are tried. */
export function fitModel(m: FlowModel, g: number[], eta: number[]): FitOut {
  const n = g.length, k = m.params.length;
  if (n <= k) throw new Error(`Need more than ${k} points for the ${m.name} model.`);
  const ly = eta.map((v) => Math.log10(v)), f = (i: number, q: number[]) => { const v = m.eta(g[i], q.map(Math.exp)); return Number.isFinite(v) && v > 0 ? Math.log10(v) : 50; };
  const idx = g.map((_, i) => i); let best: ReturnType<typeof levenbergMarquardt> | null = null;
  for (const s of m.start(g, eta)) { try { const r = levenbergMarquardt(f, idx, ly, s.map((v) => Math.log(Math.max(v, 1e-12))), { maxIter: 400 }); if (Number.isFinite(r.sse) && (!best || r.sse < best.sse)) best = r; } catch { /* next start */ } }
  if (!best) throw new Error(`The ${m.name} model could not be fitted to these data.`);
  const p = best.p.map(Math.exp), se = best.se.map((s, i) => s * p[i]), tc = tInv(0.975, Math.max(1, best!.df));
  const rss = best.sse, fitted = g.map((x) => m.eta(x, p)), aic = n * Math.log(Math.max(rss, 1e-300) / n) + 2 * k, aicc = n - k - 1 > 0 ? aic + (2 * k * (k + 1)) / (n - k - 1) : Infinity;
  return { id: m.id, name: m.name, eq: m.eq, params: m.params, units: m.units, p, se, lo: p.map((v, i) => v * Math.exp(-tc * best!.se[i])), hi: p.map((v, i) => v * Math.exp(tc * best!.se[i])), n, k, df: best.df, rss, rmsLog: Math.sqrt(rss / n), r2: best.r2, aic, aicc, weight: 0, converged: best.converged, yields: m.yields, fitted };
}
/** All models, ranked by AICc (AIC when there are too few points), with Akaike weights. */
export function fitAll(g: number[], eta: number[], withInf = false): { fits: FitOut[]; failed: string[] } {
  const fits: FitOut[] = [], failed: string[] = [];
  for (const m of FLOW_MODELS(withInf)) { try { if (g.length > m.params.length) fits.push(fitModel(m, g, eta)); else failed.push(`${m.name}: needs more than ${m.params.length} points`); } catch (e) { failed.push(`${m.name}: ${e instanceof Error ? e.message : 'failed'}`); } }
  const key = (f: FitOut) => (Number.isFinite(f.aicc) ? f.aicc : f.aic); fits.sort((a, b) => key(a) - key(b));
  const mn = fits.length ? key(fits[0]) : 0, w = fits.map((f) => Math.exp(-0.5 * (key(f) - mn))), tot = w.reduce((a, b) => a + b, 0); fits.forEach((f, i) => (f.weight = w[i] / tot));
  return { fits, failed };
}
/** Stress from viscosity and the other way round. */
export const toEta = (g: number[], tau: number[]) => tau.map((t, i) => t / g[i]);
export const toTau = (g: number[], eta: number[]) => eta.map((e, i) => e * g[i]);
/** A fitted model at many shear rates for a smooth line. */
export function curve(m: FitOut, g0: number, g1: number, n = 120): { g: number[]; eta: number[] } {
  const model = FLOW_MODELS(m.id === 'cross' ? m.params.length === 4 : m.id === 'cy' ? m.params.length === 5 : false).find((x) => x.id === m.id)!;
  const g = Array.from({ length: n }, (_, i) => g0 * Math.pow(g1 / g0, i / (n - 1))); return { g, eta: g.map((x) => model.eta(x, m.p)) };
}

// ---------- oscillation ----------
export type Crossover = { omega: number; modulus: number; tau: number };
/** Points where G' = G'' (log-log straight-line interpolation between the two data points that bracket the crossing). omega may be rad/s or Hz; the result has the same unit. */
export function crossovers(w: number[], g1: number[], g2: number[]): Crossover[] {
  const idx = w.map((_, i) => i).sort((a, b) => w[a] - w[b]), out: Crossover[] = [];
  for (let k = 0; k + 1 < idx.length; k++) {
    const i = idx[k], j = idx[k + 1], a = Math.log(g1[i] / g2[i]), b = Math.log(g1[j] / g2[j]);
    if (!(a * b < 0) && !(a === 0)) continue; const t = a === 0 ? 0 : a / (a - b), lw = Math.log(w[i]) + t * (Math.log(w[j]) - Math.log(w[i])), lg = Math.log(g1[i]) + t * (Math.log(g1[j]) - Math.log(g1[i]));
    out.push({ omega: Math.exp(lw), modulus: Math.exp(lg), tau: 1 / Math.exp(lw) });
  }
  return out;
}
export const tanDelta = (g1: number[], g2: number[]) => g1.map((v, i) => g2[i] / v);
export const complexViscosity = (omega: number[], g1: number[], g2: number[]) => omega.map((w, i) => Math.hypot(g1[i], g2[i]) / w);
/** Log-log linear interpolation of y(x) (x increasing after sorting); NaN outside the range. */
export function interpLog(x: number[], y: number[], at: number): number {
  const idx = x.map((_, i) => i).sort((a, b) => x[a] - x[b]); if (!(at >= x[idx[0]] && at <= x[idx[idx.length - 1]])) return NaN;
  for (let k = 0; k + 1 < idx.length; k++) { const i = idx[k], j = idx[k + 1]; if (at >= x[i] && at <= x[j]) { const t = (Math.log(at) - Math.log(x[i])) / (Math.log(x[j]) - Math.log(x[i])); return Math.exp(Math.log(y[i]) + t * (Math.log(y[j]) - Math.log(y[i]))); } }
  return NaN;
}
/** Cox-Merz rule: |eta*|(omega) should equal eta(gamma-dot) at gamma-dot = omega (rad/s). Returns the ratio |eta*| / eta at each shear rate inside the overlap, and their geometric mean. */
export function coxMerz(omega: number[], etaStar: number[], gd: number[], eta: number[]): { g: number[]; ratio: number[]; mean: number; sd: number } {
  const g: number[] = [], ratio: number[] = [];
  gd.forEach((s, i) => { const e = interpLog(omega, etaStar, s); if (Number.isFinite(e)) { g.push(s); ratio.push(e / eta[i]); } });
  const l = ratio.map(Math.log), m = l.reduce((a, b) => a + b, 0) / (l.length || 1), v = l.length > 1 ? l.reduce((a, b) => a + (b - m) ** 2, 0) / (l.length - 1) : NaN;
  return { g, ratio, mean: Math.exp(m), sd: Math.sqrt(v) };
}
/** Single-mode Maxwell fit G' = G w²λ² / (1 + w²λ²), G'' = G wλ / (1 + w²λ²) to both moduli on log scale. */
export function maxwellFit(w: number[], g1: number[], g2: number[]): { G: number; lambda: number; seG: number; seL: number; eta0: number } {
  const x = [...w.map((_, i) => i), ...w.map((_, i) => i + w.length)], y = [...g1.map(Math.log10), ...g2.map(Math.log10)];
  const f = (i: number, q: number[]) => { const G = Math.exp(q[0]), l = Math.exp(q[1]), ww = w[i % w.length], a = (ww * l) ** 2; return Math.log10(i < w.length ? (G * a) / (1 + a) : (G * ww * l) / (1 + a)); };
  const med = g1.slice().sort((a, b) => a - b)[Math.floor(g1.length / 2)], wm = w[Math.floor(w.length / 2)];
  const r = levenbergMarquardt(f, x, y, [Math.log(med * 3), Math.log(1 / wm)], { maxIter: 300 }), G = Math.exp(r.p[0]), l = Math.exp(r.p[1]);
  return { G, lambda: l, seG: r.se[0] * G, seL: r.se[1] * l, eta0: G * l };
}

// ---------- time-temperature superposition ----------
export type TtsSet = { T: number; w: number[]; g1: number[]; g2: number[] };
/** Group rows of (T, omega, G', G'') by temperature. */
export function groupByTemperature(T: number[], w: number[], g1: number[], g2: number[]): TtsSet[] {
  const m = new Map<number, TtsSet>(); T.forEach((t, i) => { if (!(w[i] > 0 && g1[i] > 0 && g2[i] > 0)) return; if (!m.has(t)) m.set(t, { T: t, w: [], g1: [], g2: [] }); const s = m.get(t)!; s.w.push(w[i]); s.g1.push(g1[i]); s.g2.push(g2[i]); });
  return [...m.values()].filter((s) => s.w.length >= 3).sort((a, b) => a.T - b.T);
}
export type TtsResult = { Tref: number; shifts: { T: number; logA: number; logB: number; overlap: number }[]; master: { w: number[]; g1: number[]; g2: number[]; T: number[] }; rms: number };
/** Horizontal (and optionally vertical) shifts in log-log space, built outward from the reference temperature: each curve is moved to meet the master built so far. */
export function superpose(sets: TtsSet[], Tref: number, vertical = false): TtsResult {
  if (sets.length < 2) throw new Error('Need data at two or more temperatures, each with at least 3 points.');
  const ref = sets.find((s) => s.T === Tref) ?? sets.reduce((a, b) => (Math.abs(b.T - Tref) < Math.abs(a.T - Tref) ? b : a));
  const order = sets.filter((s) => s !== ref).sort((a, b) => Math.abs(a.T - ref.T) - Math.abs(b.T - ref.T));
  const M = { w: ref.w.slice(), g1: ref.g1.slice(), g2: ref.g2.slice(), T: ref.w.map(() => ref.T) }, shifts: TtsResult['shifts'] = [{ T: ref.T, logA: 0, logB: 0, overlap: ref.w.length }];
  let sse = 0, cnt = 0;
  for (const s of order) {
    const cost = (la: number, lb: number) => { let c = 0, k = 0; s.w.forEach((w0, i) => { const ws = w0 * Math.pow(10, la), a = interpLog(M.w, M.g1, ws), b = interpLog(M.w, M.g2, ws); if (Number.isFinite(a) && Number.isFinite(b)) { c += (Math.log10(s.g1[i] * Math.pow(10, lb)) - Math.log10(a)) ** 2 + (Math.log10(s.g2[i] * Math.pow(10, lb)) - Math.log10(b)) ** 2; k++; } }); return { c, k }; };
        let bestLa = 0, bestLb = 0, bestC = Infinity, bestK = 0;
    for (let la = -8; la <= 8; la += 0.02) { const r = cost(la, 0); if (r.k >= 2 && r.c / r.k < bestC / Math.max(bestK, 1)) { bestC = r.c; bestK = r.k; bestLa = la; } }
    if (!(bestK >= 2)) { shifts.push({ T: s.T, logA: NaN, logB: 0, overlap: 0 }); continue; }
    let lo = bestLa - 0.02, hi = bestLa + 0.02; const gr = (Math.sqrt(5) - 1) / 2;
    const obj = (la: number) => { const r = cost(la, 0); return r.k >= 2 ? r.c / r.k : Infinity; };
    let c1 = hi - gr * (hi - lo), d1 = lo + gr * (hi - lo), f1 = obj(c1), f2 = obj(d1);
    for (let i = 0; i < 60; i++) { if (f1 < f2) { hi = d1; d1 = c1; f2 = f1; c1 = hi - gr * (hi - lo); f1 = obj(c1); } else { lo = c1; c1 = d1; f1 = f2; d1 = lo + gr * (hi - lo); f2 = obj(d1); } }
    bestLa = (lo + hi) / 2;
    if (vertical) { const r0 = cost(bestLa, 0); let acc = 0, k = 0; s.w.forEach((w0, i) => { const ws = w0 * Math.pow(10, bestLa), a = interpLog(M.w, M.g1, ws), b = interpLog(M.w, M.g2, ws); if (Number.isFinite(a) && Number.isFinite(b)) { acc += Math.log10(a / s.g1[i]) + Math.log10(b / s.g2[i]); k += 2; } }); void r0; bestLb = k ? acc / k : 0; }
    const fin = cost(bestLa, bestLb); sse += fin.c; cnt += fin.k * 1;
    shifts.push({ T: s.T, logA: bestLa, logB: bestLb, overlap: fin.k });
    s.w.forEach((w0, i) => { M.w.push(w0 * Math.pow(10, bestLa)); M.g1.push(s.g1[i] * Math.pow(10, bestLb)); M.g2.push(s.g2[i] * Math.pow(10, bestLb)); M.T.push(s.T); });
  }
  const ix = M.w.map((_, i) => i).sort((a, b) => M.w[a] - M.w[b]);
  shifts.sort((a, b) => a.T - b.T);
  return { Tref: ref.T, shifts, master: { w: ix.map((i) => M.w[i]), g1: ix.map((i) => M.g1[i]), g2: ix.map((i) => M.g2[i]), T: ix.map((i) => M.T[i]) }, rms: cnt ? Math.sqrt(sse / cnt) : NaN };
}
/** Shift factors: log10 a_T is the number added to log10 omega to bring a curve at T onto the master curve at Tref (a_T < 1 above Tref: the material relaxes faster when hot). */

export type Wlf = { C1: number; C2: number; seC1: number; seC2: number; Tref: number; rss: number; n: number; df: number };
/** log10 a_T = -C1 (T - Tref) / (C2 + T - Tref), fitted to the shift factors (reference point excluded). T in the same unit (K or C) as Tref. */
export function fitWLF(T: number[], logA: number[], Tref: number): Wlf {
  const t = T.filter((v, i) => v !== Tref && Number.isFinite(logA[i])), y = logA.filter((v, i) => T[i] !== Tref && Number.isFinite(v));
  if (t.length < 3) throw new Error('The WLF equation needs shift factors at 3 or more temperatures besides the reference.');
  const idx = t.map((_, i) => i), f = (i: number, q: number[]) => (-q[0] * (t[i] - Tref)) / (q[1] + t[i] - Tref);
  let best: ReturnType<typeof levenbergMarquardt> | null = null;
  for (const c1 of [8, 17.44, 12]) for (const c2 of [50, 51.6, 100, 200]) { try { const r = levenbergMarquardt(f, idx, y, [c1, c2], { maxIter: 400 }); if (Number.isFinite(r.sse) && (!best || r.sse < best.sse)) best = r; } catch { /* next */ } }
  if (!best) throw new Error('The WLF fit did not converge.');
  return { C1: best.p[0], C2: best.p[1], seC1: best.se[0], seC2: best.se[1], Tref, rss: best.sse, n: t.length, df: best.df };
}
export type Arrhenius = { Ea: number; seEa: number; lo: number; hi: number; r2: number; n: number };
const R_GAS = 8.314462618;
/** ln a_T = (Ea / R) (1/T - 1/Tref), T in kelvin. Ea in kJ/mol with a 95% interval. The line is forced through the reference point. */
export function fitArrhenius(TK: number[], logA: number[], TrefK: number): Arrhenius {
  const x: number[] = [], y: number[] = []; TK.forEach((t, i) => { if (t !== TrefK && Number.isFinite(logA[i])) { x.push(1 / t - 1 / TrefK); y.push(logA[i] * Math.LN10); } });
  if (x.length < 2) throw new Error('The Arrhenius fit needs shift factors at 2 or more temperatures besides the reference.');
  const f = fitLine(x, y, undefined, true), tc = tInv(0.975, Math.max(1, f.df));
  return { Ea: (f.slope * R_GAS) / 1000, seEa: (f.seSlope * R_GAS) / 1000, lo: ((f.slope - tc * f.seSlope) * R_GAS) / 1000, hi: ((f.slope + tc * f.seSlope) * R_GAS) / 1000, r2: f.r2, n: x.length };
}
export const wlfAt = (w: Wlf, T: number) => (-w.C1 * (T - w.Tref)) / (w.C2 + T - w.Tref);
/** Glass-transition-like WLF constants referenced to another temperature: C1' = C1 C2 / (C2 + T' - Tref) etc. (Ferry 1980, eq. 11-12). */
export const wlfRebase = (w: Wlf, Tnew: number) => ({ C1: (w.C1 * w.C2) / (w.C2 + Tnew - w.Tref), C2: w.C2 + Tnew - w.Tref });

// ---------- creep ----------
export type CreepModel = { id: string; name: string; eq: string; params: string[]; units: string[]; J: (t: number, p: number[]) => number; start: (t: number[], J: number[]) => number[][] };
export const CREEP_MODELS: CreepModel[] = [
  { id: 'maxwell', name: 'Maxwell', eq: 'J = J0 + t / η0', params: ['J0', 'η0'], units: ['1/Pa', 'Pa·s'], J: (t, p) => p[0] + t / p[1], start: (t, J) => { const n = t.length, s = (J[n - 1] - J[0]) / (t[n - 1] - t[0]); return [[Math.max(J[0], 1e-12), 1 / Math.max(s, 1e-12)]]; } },
  { id: 'kv', name: 'Kelvin-Voigt', eq: 'J = Jk (1 − exp(−t / τk))', params: ['Jk', 'τk'], units: ['1/Pa', 's'], J: (t, p) => p[0] * (1 - Math.exp(-t / p[1])), start: (t, J) => { const T = t[t.length - 1]; return [[J[J.length - 1], T / 4], [J[J.length - 1] * 1.2, T / 10], [J[J.length - 1], T]]; } },
  { id: 'burgers', name: 'Burgers', eq: 'J = J0 + Jk (1 − exp(−t / τk)) + t / η0', params: ['J0', 'Jk', 'τk', 'η0'], units: ['1/Pa', '1/Pa', 's', 'Pa·s'], J: (t, p) => p[0] + p[1] * (1 - Math.exp(-t / p[2])) + t / p[3], start: (t, J) => { const n = t.length, T = t[n - 1], s = Math.max((J[n - 1] - J[Math.floor(n * 0.8)]) / (T - t[Math.floor(n * 0.8)]), 1e-12), Jm = J[n - 1]; return [[J[0] * 0.5 + 1e-12, Jm * 0.5, T / 8, 1 / s], [J[0] * 0.3 + 1e-12, Jm * 0.3, T / 20, 1 / s], [J[0] + 1e-12, Jm * 0.7, T / 4, 2 / s], [J[0] * 0.5 + 1e-12, Jm * 0.4, T / 40, 1 / s]]; } },
];
export type CreepFit = { id: string; name: string; eq: string; params: string[]; units: string[]; p: number[]; se: number[]; lo: number[]; hi: number[]; n: number; k: number; df: number; rss: number; r2: number; aicc: number; aic: number; fitted: number[]; converged: boolean; weight: number };
/** Fit on log10 J (equal relative weight at every time). Parameters are fitted as logs, errors converted by the delta method. */
export function fitCreepModel(m: CreepModel, t: number[], J: number[]): CreepFit {
  const n = t.length, k = m.params.length; if (n <= k) throw new Error(`Need more than ${k} points for the ${m.name} model.`);
  const ly = J.map((v) => Math.log10(v)), f = (i: number, q: number[]) => { const v = m.J(t[i], q.map(Math.exp)); return Number.isFinite(v) && v > 0 ? Math.log10(v) : 50; }, idx = t.map((_, i) => i);
  let best: ReturnType<typeof levenbergMarquardt> | null = null;
  for (const s of m.start(t, J)) { try { const r = levenbergMarquardt(f, idx, ly, s.map((v) => Math.log(Math.max(v, 1e-14))), { maxIter: 500 }); if (Number.isFinite(r.sse) && (!best || r.sse < best.sse)) best = r; } catch { /* next */ } }
  if (!best) throw new Error(`The ${m.name} model could not be fitted.`);
  const p = best.p.map(Math.exp), se = best.se.map((s, i) => s * p[i]), tc = tInv(0.975, Math.max(1, best.df)), rss = best.sse, aic = n * Math.log(Math.max(rss, 1e-300) / n) + 2 * k;
  return { id: m.id, name: m.name, eq: m.eq, params: m.params, units: m.units, p, se, lo: p.map((v, i) => v * Math.exp(-tc * best!.se[i])), hi: p.map((v, i) => v * Math.exp(tc * best!.se[i])), n, k, df: best.df, rss, r2: best.r2, aic, aicc: n - k - 1 > 0 ? aic + (2 * k * (k + 1)) / (n - k - 1) : Infinity, fitted: t.map((x) => m.J(x, p)), converged: best.converged, weight: 0 };
}
export function fitCreep(t: number[], J: number[]): { fits: CreepFit[]; failed: string[] } {
  const fits: CreepFit[] = [], failed: string[] = []; for (const m of CREEP_MODELS) { try { fits.push(fitCreepModel(m, t, J)); } catch (e) { failed.push(`${m.name}: ${e instanceof Error ? e.message : 'failed'}`); } }
  const key = (f: CreepFit) => (Number.isFinite(f.aicc) ? f.aicc : f.aic); fits.sort((a, b) => key(a) - key(b)); const mn = key(fits[0]), w = fits.map((f) => Math.exp(-0.5 * (key(f) - mn))), tot = w.reduce((a, b) => a + b, 0); fits.forEach((f, i) => (f.weight = w[i] / tot)); return { fits, failed };
}
export const creepCompliance = (strain: number[], stress: number) => strain.map((g) => g / stress);
/** Recovery: J(t) of the Burgers model, for the plot only. Terminal slope of the data (last fifth) gives a model-free zero-shear viscosity. */
export function terminalViscosity(t: number[], J: number[]): { eta0: number; slope: number } { const n = t.length, i0 = Math.floor(n * 0.8), f = fitLine(t.slice(i0), J.slice(i0)); return { eta0: 1 / f.slope, slope: f.slope }; }

// ---------- built-in examples ----------
const normal = (u: () => number) => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
/** A shear-thinning polymer solution (Carreau-Yasuda with a small yield-free plateau) with 3% scatter, 25 points from 0.01 to 1000 1/s. */
export function exampleFlow(seed = 20261208): string {
  const u = mulberry(seed), lines = ['shear_rate_1_per_s\tviscosity_Pa_s'];
  for (let i = 0; i < 25; i++) { const g = 0.01 * Math.pow(1e5, i / 24), eta = 0.002 + (12 - 0.002) * Math.pow(1 + Math.pow(1.8 * g, 1.6), (0.35 - 1) / 1.6); lines.push(`${+g.toPrecision(4)}\t${+(eta * Math.exp(0.03 * normal(u))).toPrecision(5)}`); }
  return lines.join('\n');
}
/** A viscoelastic melt measured at 6 frequencies per decade: single Maxwell mode (G = 8000 Pa, lambda = 0.5 s) plus 2% scatter. */
export function exampleOsc(seed = 20261209): string {
  const u = mulberry(seed), lines = ['omega_rad_per_s\tGprime_Pa\tGdoubleprime_Pa'];
  for (let i = 0; i < 31; i++) { const w = 0.05 * Math.pow(2000, i / 30), a = (w * 0.5) ** 2, g1 = (8000 * a) / (1 + a), g2 = (8000 * w * 0.5) / (1 + a) + 0.5 * w; lines.push(`${+w.toPrecision(4)}\t${+(g1 * Math.exp(0.02 * normal(u))).toPrecision(5)}\t${+(g2 * Math.exp(0.02 * normal(u))).toPrecision(5)}`); }
  return lines.join('\n');
}
/** Frequency sweeps at 5 temperatures (C) of a polymer with WLF constants C1 = 8, C2 = 100 K relative to 150 C, one Maxwell mode. */
export function exampleTts(seed = 20261210): string {
  const u = mulberry(seed), lines = ['T_C\tomega_rad_per_s\tGprime_Pa\tGdoubleprime_Pa'];
  for (const T of [130, 140, 150, 160, 170]) { const la = (-8 * (T - 150)) / (100 + T - 150), at = Math.pow(10, la); for (let i = 0; i < 12; i++) { const w = 0.1 * Math.pow(1000, i / 11), x = w * at * 0.2, a = x * x, g1 = (1e5 * a) / (1 + a), g2 = (1e5 * x) / (1 + a); lines.push(`${T}\t${+w.toPrecision(4)}\t${+(g1 * Math.exp(0.015 * normal(u))).toPrecision(5)}\t${+(g2 * Math.exp(0.015 * normal(u))).toPrecision(5)}`); } }
  return lines.join('\n');
}
/** Creep at 10 Pa for 600 s: a Burgers body (J0 = 2e-4, Jk = 6e-4, tau = 40 s, eta0 = 4e5) with 1.5% scatter, 40 log-spaced points. */
export function exampleCreep(seed = 20261211): string {
  const u = mulberry(seed), lines = ['time_s\tstrain'];
  for (let i = 0; i < 40; i++) { const t = 0.5 * Math.pow(1200, i / 39), J = 2e-4 + 6e-4 * (1 - Math.exp(-t / 40)) + t / 4e5; lines.push(`${+t.toPrecision(4)}\t${+(10 * J * Math.exp(0.015 * normal(u))).toPrecision(5)}`); }
  return lines.join('\n');
}
void fInv;
