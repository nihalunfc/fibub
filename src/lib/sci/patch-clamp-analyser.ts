// Everyday patch-clamp analysis, the jobs people open Clampfit or Stimfit for: read multi-sweep recordings (wide, long or
// Clampfit-style text), voltage clamp (baseline, peak and steady-state current per step, leak subtraction, I-V curve and
// reversal potential, conductance, Boltzmann fits for activation or inactivation, mono- and bi-exponential time constants,
// series-resistance error) and current clamp (spike detection by dV/dt threshold, amplitude, half-width, AHP, latency,
// adaptation, frequency-current curve, input resistance, membrane time constant, sag, rheobase). Plain TypeScript.
// Units inside: time in ms, current in pA, voltage in mV.
import { levenbergMarquardt } from './fit.ts';
import { fSf } from './stats.ts';

// ---------- reading ----------
export type Recording = { t: number[]; sweeps: Float64Array[]; names: string[]; unitHint: string; tHint: 'ms' | 's' | 'us' | '?'; dt: number };
const isNumTxt = (s: string) => s !== '' && /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(s.replace(',', '.'));
const toNum = (s: string) => Number(s.replace(',', '.'));
function split(l: string): string[] { const t = l.includes('\t') ? '\t' : l.includes(';') ? ';' : l.includes(',') && !/^\s*[-+\d.eE]+,[-+\d.eE]+\s*$/.test(l.replace(/,\d/g, ',')) ? ',' : l.includes(',') ? ',' : null; return (t ? l.split(t) : l.trim().split(/\s+/)).map((c) => c.trim().replace(/^"(.*)"$/, '$1')); }
/** Reads sweeps as columns after a time column (Clampfit text or CSV), or a long table (sweep, time, value); `dtMs` is used when there is no time column. */
export function parseRecording(text: string, o: { dtMs?: number; timeUnit?: 'auto' | 'ms' | 's' | 'us' } = {}): Recording {
  const lines = text.replace(/\r\n?/g, '\n').split('\n').map((l) => l.trim()).filter((l) => l);
  if (!lines.length) throw new Error('Paste a recording: a time column followed by one column per sweep (CSV, tab-separated or Clampfit text).');
  const rows = lines.map(split);
  let first = rows.findIndex((r) => r.length >= 1 && r.every((c) => isNumTxt(c)) && rows.slice(rows.indexOf(r), rows.indexOf(r) + 3).every((q) => q.length === r.length));
  if (first < 0) throw new Error('No numbers found. Expected a table of numbers: a time column, then one column per sweep.');
  const hdr = first > 0 && rows[first - 1].length === rows[first].length ? rows[first - 1] : null, body = rows.slice(first).filter((r) => r.length === rows[first].length && r.every((c) => isNumTxt(c)));
  if (body.length < 5) throw new Error('Fewer than 5 rows of numbers were found.');
  const nc = body[0].length, hl = (hdr ?? []).map((h) => h.toLowerCase());
  // long format: sweep id, time, value
  const sc = hl.findIndex((h) => /^(sweep|trace|episode|run|series)(\s*(#|id|no\.?|number|index))?$/.test(h)), tc = hl.findIndex((h) => /time|^t\b|^s\b/.test(h)), vc = hl.findIndex((h, i) => i !== sc && i !== tc && /value|current|voltage|signal|im\b|vm\b|pa|mv|na/.test(h));
  let t: number[], sweeps: Float64Array[], names: string[], unitHint = '', tHint: Recording['tHint'] = '?';
  const unitOf = (h: string) => (h.match(/\(\s*([^)]+?)\s*\)/)?.[1] ?? h.match(/\b(pA|nA|µA|uA|mV|V|A)\b/)?.[1] ?? '');
  if (sc >= 0 && tc >= 0 && nc >= 3) {
    const v = vc >= 0 ? vc : [0, 1, 2].find((i) => i !== sc && i !== tc)!, ids = [...new Set(body.map((r) => r[sc]))];
    const by = new Map<string, { t: number; v: number }[]>(); body.forEach((r) => { if (!by.has(r[sc])) by.set(r[sc], []); by.get(r[sc])!.push({ t: toNum(r[tc]), v: toNum(r[v]) }); });
    const n = Math.min(...ids.map((i) => by.get(i)!.length)); t = by.get(ids[0])!.slice(0, n).map((p) => p.t); sweeps = ids.map((i) => Float64Array.from(by.get(i)!.slice(0, n), (p) => p.v)); names = ids.map((i) => `Sweep ${i}`);
    unitHint = unitOf(hdr![v]); const tu = unitOf(hdr![tc]).toLowerCase(); tHint = tu === 'ms' ? 'ms' : tu === 's' ? 's' : tu === 'us' || tu === 'µs' ? 'us' : '?';
  } else if (nc >= 2 && !(o.dtMs && !hdr && nc === 1)) {
    t = body.map((r) => toNum(r[0])); sweeps = Array.from({ length: nc - 1 }, (_, j) => Float64Array.from(body, (r) => toNum(r[j + 1])));
    names = hdr ? hdr.slice(1).map((h, j) => h.replace(/\(.*\)/, '').trim() || `Sweep ${j + 1}`) : sweeps.map((_, j) => `Sweep ${j + 1}`);
    unitHint = hdr ? unitOf(hdr[1]) : ''; const tu = hdr ? unitOf(hdr[0]).toLowerCase() : ''; tHint = tu === 'ms' ? 'ms' : tu === 's' ? 's' : tu === 'us' || tu === 'µs' ? 'us' : '?';
  } else {
    if (!(o.dtMs && o.dtMs > 0)) throw new Error('A single column has no time axis. Enter the sampling interval, or add a time column.');
    t = body.map((_, i) => i * o.dtMs!); sweeps = [Float64Array.from(body, (r) => toNum(r[0]))]; names = ['Sweep 1']; unitHint = hdr ? unitOf(hdr[0]) : ''; tHint = 'ms';
  }
  if (t.length < 5) throw new Error('Fewer than 5 time points.');
  const dts = t.slice(1).map((v, i) => v - t[i]), dt = dts.sort((a, b) => a - b)[Math.floor(dts.length / 2)];
  if (!(dt > 0)) throw new Error('Time must increase from one row to the next.');
  const u = o.timeUnit && o.timeUnit !== 'auto' ? o.timeUnit : tHint !== '?' ? tHint : dt < 0.5 && t[t.length - 1] < 120 ? 's' : 'ms';
  const f = u === 's' ? 1000 : u === 'us' ? 0.001 : 1, tm = t.map((v) => v * f);
  return { t: tm, sweeps, names, unitHint, tHint: u as Recording['tHint'], dt: dt * f };
}
export const idx = (t: number[], x: number) => { let lo = 0, hi = t.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (t[m] < x) lo = m + 1; else hi = m; } return lo; };
const mean = (a: ArrayLike<number>, i0 = 0, i1 = a.length - 1) => { let s = 0, n = 0; for (let i = Math.max(0, i0); i <= Math.min(a.length - 1, i1); i++) if (Number.isFinite(a[i])) { s += a[i]; n++; } return n ? s / n : NaN; };
export const sd = (a: number[]) => { if (a.length < 2) return NaN; const m = a.reduce((s, x) => s + x, 0) / a.length; return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
export function linreg(x: number[], y: number[]) { const n = x.length, mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n; let sxx = 0, sxy = 0, syy = 0; x.forEach((v, i) => { sxx += (v - mx) ** 2; sxy += (v - mx) * (y[i] - my); syy += (y[i] - my) ** 2; }); const slope = sxx > 0 ? sxy / sxx : NaN, r2 = syy > 0 ? (sxy * sxy) / (sxx * syy) : 1, se = n > 2 && sxx > 0 ? Math.sqrt(Math.max(0, syy - slope * sxy) / (n - 2) / sxx) : NaN; return { slope, intercept: my - slope * mx, r2, se, n }; }

// ---------- protocol ----------
export type Windows = { b0: number; b1: number; ts: number; te: number; skip: number; peakLen: number; ssLen: number; avg?: number };
export const defaultWindows = (t: number[]): Windows => { const T = t[t.length - 1]; return { b0: 0, b1: T * 0.1, ts: T * 0.2, te: T * 0.8, skip: 0.3, peakLen: (T * 0.6) / 2, ssLen: T * 0.1 }; };
export function commands(n: number, first: number, step: number, list?: number[]): number[] { if (list && list.length) { if (list.length < n) throw new Error(`The command list has ${list.length} values but the recording has ${n} sweeps.`); return list.slice(0, n); } return Array.from({ length: n }, (_, i) => first + i * step); }

// ---------- voltage clamp ----------
export type VcRow = { sweep: number; name: string; v: number; base: number; peak: number; tPeak: number; ss: number; peakSub: number; ssSub: number; vErr: number };
export type Leak = { slope: number; intercept: number; n: number; r2: number } | null;
/** Baseline, peak and steady-state current for each sweep. Peak = largest deviation inside the peak window (after `skip` ms into the step);
 *  `peak` is measured from the baseline, `peakSub` after removing the leak line (leakBelow) or, with `rel: 'steady'`, from the end-of-step level. */
export function vcMeasure(rec: Recording, cmd: number[], w: Windows, o: { leakBelow?: number; rsMOhm?: number; compPct?: number; rel?: 'baseline' | 'steady' } = {}): { rows: VcRow[]; leak: Leak } {
  const t = rec.t, ib0 = idx(t, w.b0), ib1 = idx(t, w.b1), ip0 = idx(t, w.ts + w.skip), ip1 = idx(t, w.ts + w.skip + w.peakLen), is0 = idx(t, w.te - w.ssLen), is1 = idx(t, w.te) - 1; // the sample at the end time already belongs to the next segment
  if (ip1 <= ip0 || is1 <= is0 || ib1 <= ib0) throw new Error('A window is empty. Check the baseline, step and peak windows against the time axis of the recording.');
  const na = Math.max(1, Math.round((w.avg ?? 0.2) / rec.dt)), h = na >> 1;
  const ext = (y: Float64Array, off: number) => { let best = 0, ti = ip0; for (let i = ip0; i <= Math.min(ip1, y.length - 1); i++) { const d = mean(y, i - h, i - h + na - 1) - off; if (Math.abs(d) > Math.abs(best)) { best = d; ti = i; } } return { best, ti }; };
  const rows: VcRow[] = rec.sweeps.map((y, k) => {
    const base = mean(y, ib0, ib1), ss = mean(y, is0, is1) - base, e = ext(y, base);
    return { sweep: k, name: rec.names[k], v: cmd[k], base, peak: e.best, tPeak: t[e.ti], ss, peakSub: e.best, ssSub: ss, vErr: 0 };
  });
  let leak: Leak = null;
  if (o.leakBelow !== undefined && Number.isFinite(o.leakBelow)) {
    const use = rows.filter((r) => r.v <= o.leakBelow!);
    if (use.length < 2) throw new Error(`Leak subtraction needs at least 2 sweeps at or below ${o.leakBelow} mV; found ${use.length}.`);
    const l = linreg(use.map((r) => r.v), use.map((r) => r.ss)); leak = { slope: l.slope, intercept: l.intercept, n: use.length, r2: l.r2 };
    rows.forEach((r) => { const lk = leak!.intercept + leak!.slope * r.v, e = ext(rec.sweeps[r.sweep], r.base + lk); r.peakSub = e.best; r.tPeak = t[e.ti]; r.ssSub = r.ss - lk; });
  } else if (o.rel === 'steady') {
    rows.forEach((r) => { const e = ext(rec.sweeps[r.sweep], r.base + r.ss); r.peakSub = e.best; r.tPeak = t[e.ti]; r.ssSub = 0; });
  }
  if (o.rsMOhm) rows.forEach((r) => { r.vErr = (Math.abs(r.peakSub) * o.rsMOhm! * (1 - (o.compPct ?? 0) / 100)) / 1000; }); // pA x MOhm = uV -> mV
  return { rows, leak };
}
/** Reversal potential: where the I-V curve crosses zero (linear interpolation between the neighbouring points). */
export function reversal(v: number[], i: number[]): number {
  const ord = v.map((_, k) => k).sort((a, b) => v[a] - v[b]); let best = NaN;
  for (let k = 0; k + 1 < ord.length; k++) { const a = ord[k], b = ord[k + 1]; if (i[a] === 0 && i[b] > 0) { best = v[a]; continue; } if (i[a] < 0 && i[b] >= 0) best = v[a] - (i[a] * (v[b] - v[a])) / (i[b] - i[a]); } // last crossing from inward to outward
  return best;
}
export type Boltz = { v50: number; k: number; se: { v50: number; k: number }; r2: number; n: number; kind: 'activation' | 'inactivation'; f: (v: number) => number; converged: boolean };
/** Boltzmann curve through normalised data: activation 1/(1+exp((V50-V)/k)), inactivation 1/(1+exp((V-V50)/k)), k > 0 in mV. */
export function boltzmann(v: number[], y: number[], kind: 'activation' | 'inactivation'): Boltz {
  if (v.length < 4) throw new Error('A Boltzmann fit needs at least 4 voltages.');
  const sgn = kind === 'activation' ? 1 : -1, f = (x: number, p: number[]) => 1 / (1 + Math.exp((sgn * (p[0] - x)) / Math.exp(p[1])));
  const mid = y.map((q, i) => ({ d: Math.abs(q - 0.5), v: v[i] })).sort((a, b) => a.d - b.d)[0].v, span = Math.max(...v) - Math.min(...v);
  let best: ReturnType<typeof levenbergMarquardt> | null = null;
  for (const k0 of [span / 10, span / 20, span / 5]) for (const dv of [0, span / 10, -span / 10]) { try { const r = levenbergMarquardt(f, v, y, [mid + dv, Math.log(k0)], { maxIter: 300 }); if (Number.isFinite(r.sse) && (!best || r.sse < best.sse)) best = r; } catch { /* next */ } }
  if (!best) throw new Error('The Boltzmann curve could not be fitted. The data need to rise (or fall) through half-maximum.');
  const k = Math.exp(best.p[1]);
  return { v50: best.p[0], k, se: { v50: best.se[0], k: k * best.se[1] }, r2: best.r2, n: v.length, kind, f: (x) => f(x, best!.p), converged: best.converged };
}
/** Normalised conductance G/Gmax from currents and a reversal potential (points within 10 mV of it are dropped). */
export function conductance(v: number[], i: number[], erev: number, minDist = 10): { v: number[]; g: number[]; gn: number[]; gmax: number } {
  const keep = v.map((x, k) => (Math.abs(x - erev) > minDist ? k : -1)).filter((k) => k >= 0), g = keep.map((k) => i[k] / (v[k] - erev)), gmax = Math.max(...g.map(Math.abs)), sign = g.reduce((s, x) => s + x, 0) >= 0 ? 1 : -1;
  return { v: keep.map((k) => v[k]), g, gn: g.map((x) => (sign * x) / gmax), gmax };
}
/** Normalised availability for an inactivation protocol: peak at the test pulse over the largest peak. */
export function availability(v: number[], i: number[]): { v: number[]; gn: number[]; imax: number } { const mx = Math.max(...i.map(Math.abs)), sign = i.reduce((s, x) => s + x, 0) >= 0 ? 1 : -1; return { v: v.slice(), gn: i.map((x) => (sign * x) / mx), imax: mx }; }

// ---------- exponentials ----------
export type ExpFit = { order: 1 | 2; c: number; a: number[]; tau: number[]; se: { c: number; a: number[]; tau: number[] }; sse: number; n: number; r2: number; aic: number; f: (t: number) => number; converged: boolean };
export function expFit(t: number[], y: number[], order: 1 | 2): ExpFit {
  const n = t.length, np = order === 1 ? 3 : 5; if (n <= np + 1) throw new Error(`Need more than ${np + 1} points in the fit window for a ${order === 1 ? 'mono' : 'bi'}-exponential fit.`);
  const t0 = t[0], x = t.map((v) => v - t0), T = x[n - 1] || 1, tail = y.slice(Math.floor(n * 0.9)), c0 = tail.reduce((s, v) => s + v, 0) / tail.length, a0 = (y[0] + y[1] + y[2]) / 3 - c0;
  let tau0 = T / 4; for (let i = 0; i < n; i++) if (Math.abs(y[i] - c0) <= Math.abs(a0) * Math.exp(-1)) { tau0 = Math.max(x[i], T / 200); break; }
  const model = order === 1 ? (xx: number, p: number[]) => p[0] + p[1] * Math.exp(-xx / Math.exp(p[2])) : (xx: number, p: number[]) => p[0] + p[1] * Math.exp(-xx / Math.exp(p[3])) + p[2] * Math.exp(-xx / Math.exp(p[4]));
  const starts: number[][] = order === 1 ? [tau0, tau0 / 3, tau0 * 3, T / 10, T / 3].map((q) => [c0, a0, Math.log(q)]) : [[c0, a0 / 2, a0 / 2, Math.log(tau0 / 4), Math.log(tau0 * 2)], [c0, a0 / 3, (2 * a0) / 3, Math.log(tau0 / 8), Math.log(tau0)], [c0, a0 * 0.7, a0 * 0.3, Math.log(tau0 / 2), Math.log(tau0 * 5)]];
  let best: ReturnType<typeof levenbergMarquardt> | null = null;
  for (const p0 of starts) { try { const r = levenbergMarquardt(model, x, y, p0, { maxIter: 400 }); if (Number.isFinite(r.sse) && (!best || r.sse < best.sse)) best = r; } catch { /* next */ } }
  if (!best) throw new Error('The exponential could not be fitted to this stretch of the trace.');
  const p = best.p; let tau: number[], a: number[], seT: number[], seA: number[];
  if (order === 1) { tau = [Math.exp(p[2])]; a = [p[1]]; seT = [tau[0] * best.se[2]]; seA = [best.se[1]]; }
  else { const tt = [Math.exp(p[3]), Math.exp(p[4])], aa = [p[1], p[2]], st = [tt[0] * best.se[3], tt[1] * best.se[4]], sa = [best.se[1], best.se[2]]; const o = tt[0] <= tt[1] ? [0, 1] : [1, 0]; tau = o.map((i) => tt[i]); a = o.map((i) => aa[i]); seT = o.map((i) => st[i]); seA = o.map((i) => sa[i]); }
  const aic = n * Math.log(Math.max(best.sse, 1e-300) / n) + 2 * (np + 1);
  return { order, c: p[0], a, tau, se: { c: best.se[0], a: seA, tau: seT }, sse: best.sse, n, r2: best.r2, aic, f: (tt: number) => model(tt - t0, p), converged: best.converged };
}
/** Compare a mono- and a bi-exponential fit of the same stretch (extra-sum-of-squares F test and AIC). */
export function expCompare(t: number[], y: number[]): { mono: ExpFit; bi: ExpFit | null; p: number; better: 1 | 2 } {
  const mono = expFit(t, y, 1); let bi: ExpFit | null = null; try { bi = expFit(t, y, 2); } catch { /* too few points */ }
  if (!bi) return { mono, bi, p: NaN, better: 1 };
  const F = ((mono.sse - bi.sse) / 2) / (bi.sse / (bi.n - 5)), p = F > 0 ? fSf(F, 2, bi.n - 5) : 1;
  return { mono, bi, p, better: p < 0.01 && bi.aic < mono.aic - 2 ? 2 : 1 };
}
export type TauRow = { sweep: number; name: string; v: number; fit: ExpFit | null; bi: ExpFit | null; p: number; better: 1 | 2; reason?: string; t0: number; t1: number };
/** Time constants of the current inside a window: from the peak (or from the start) to the end of the step. */
export function vcKinetics(rec: Recording, cmd: number[], w: Windows, o: { from: 'peak' | 'start'; order: 1 | 2 | 'auto'; maxPoints?: number }): TauRow[] {
  const t = rec.t, is1 = idx(t, w.te) - 1;
  return rec.sweeps.map((y, k) => {
    const row: TauRow = { sweep: k, name: rec.names[k], v: cmd[k], fit: null, bi: null, p: NaN, better: 1, t0: NaN, t1: NaN };
    try {
      const i0b = idx(t, w.b0), i1b = idx(t, w.b1), base = mean(y, i0b, i1b), ip0 = idx(t, w.ts + w.skip), ip1 = idx(t, w.ts + w.skip + w.peakLen);
      const ref = mean(y, idx(t, w.te - w.ssLen), is1); let ip = ip0, best = 0; for (let i = ip0; i <= Math.min(ip1, y.length - 1); i++) if (Math.abs(y[i] - ref) > best) { best = Math.abs(y[i] - ref); ip = i; } // the transient is measured from where the current settles
      const i0 = o.from === 'peak' ? ip : ip0, ii = Array.from({ length: Math.max(0, is1 - i0 + 1) }, (_, j) => i0 + j), step = Math.max(1, Math.floor(ii.length / (o.maxPoints ?? 600)));
      const sel = ii.filter((_, j) => j % step === 0); if (sel.length < 8) { row.reason = 'too few points in the window'; return row; }
      const tt = sel.map((i) => t[i]), yy = sel.map((i) => y[i] - base); row.t0 = tt[0]; row.t1 = tt[tt.length - 1];
      if (best < 6 * (sd(Array.from(y.slice(i0b, i1b + 1))) || 1e-9)) { row.reason = 'current too small to fit (below 6 times the baseline noise)'; return row; }
      const nz = sd(Array.from(y.slice(i0b, i1b + 1))) || 1e-9, span = row.t1 - row.t0;
      const poor = (f: ExpFit): string | null => (f.tau.some((x) => x < 3 * rec.dt) ? 'decay faster than the sampling allows' : f.tau[0] > 10 * span ? 'no clear decay in this window' : Math.abs(f.a.reduce((q, x) => q + x, 0)) < 6 * nz ? 'current too small to fit' : null);
      if (o.order === 1) { const f = expFit(tt, yy, 1), why = poor(f); if (why) row.reason = why; else row.fit = f; }
      else { const c = expCompare(tt, yy), why = poor(c.mono); if (why) { row.reason = why; return row; } row.fit = c.mono; row.bi = c.bi; row.p = c.p; row.better = c.better; if (o.order === 2 && c.bi) row.better = 2; }
    } catch (e) { row.reason = (e as Error).message; }
    return row;
  });
}

// ---------- current clamp ----------
export type Spike = { tThr: number; vThr: number; tPeak: number; vPeak: number; amp: number; halfWidth: number; maxUp: number; maxDown: number; ahpV: number; ahp: number; tAhp: number };
export type SpikeOpts = { dvdt: number; minAmp: number; refractory: number; ahpWin: number; t0?: number; t1?: number };
/** Spikes by dV/dt threshold crossing; threshold = the voltage of the first sample whose slope reaches `dvdt` mV/ms. */
export function detectSpikes(t: number[], v: ArrayLike<number>, o: SpikeOpts): Spike[] {
  const n = t.length, d = new Float64Array(n); for (let i = 1; i < n - 1; i++) d[i] = (v[i + 1] - v[i - 1]) / (t[i + 1] - t[i - 1]);
  const i0 = o.t0 !== undefined ? Math.max(1, idx(t, o.t0)) : 1, i1 = o.t1 !== undefined ? Math.min(n - 2, idx(t, o.t1)) : n - 2, out: Spike[] = []; let lastPeakT = -Infinity, i = i0;
  while (i <= i1) {
    if (d[i] >= o.dvdt && (i === i0 || d[i - 1] < o.dvdt) && t[i] - lastPeakT > o.refractory) {
      const vThr = v[i], tThr = t[i]; let ip = i, jmax = Math.min(n - 1, idx(t, tThr + 3)); for (let j = i; j <= jmax; j++) if (v[j] > v[ip]) ip = j;
      const amp = v[ip] - vThr; if (amp < o.minAmp) { i++; continue; }
      const half = vThr + amp / 2; let tr = tThr, tf = t[ip];
      for (let j = i; j < ip; j++) if (v[j] <= half && v[j + 1] > half) { tr = t[j] + ((half - v[j]) / (v[j + 1] - v[j])) * (t[j + 1] - t[j]); break; }
      let k = ip; for (; k < n - 1; k++) if (v[k] >= half && v[k + 1] < half) { tf = t[k] + ((v[k] - half) / (v[k] - v[k + 1])) * (t[k + 1] - t[k]); break; }
      if (k >= n - 1) tf = NaN;
      let maxUp = 0; for (let j = i; j <= ip; j++) if (d[j] > maxUp) maxUp = d[j];
      let maxDown = 0; const kEnd = Math.min(n - 2, idx(t, t[ip] + 5)); for (let j = ip; j <= kEnd; j++) if (d[j] < maxDown) maxDown = d[j];
      const jA0 = idx(t, t[ip] + 1), jA1 = Math.min(n - 1, idx(t, t[ip] + o.ahpWin)); let am = Infinity, ta = NaN; for (let j = jA0; j <= jA1; j++) { if (d[j] >= o.dvdt && j > jA0 + 1) break; if (v[j] < am) { am = v[j]; ta = t[j]; } }
      out.push({ tThr, vThr, tPeak: t[ip], vPeak: v[ip], amp, halfWidth: tf - tr, maxUp, maxDown, ahpV: Number.isFinite(am) ? am : NaN, ahp: Number.isFinite(am) ? vThr - am : NaN, tAhp: ta });
      lastPeakT = t[ip]; i = ip + 1; continue;
    }
    i++;
  }
  return out;
}
export type CcRow = { sweep: number; name: string; i: number; vBase: number; vSS: number; dV: number; vMin: number; sag: number; spikes: Spike[]; n: number; freq: number; latency: number; isi: number[]; adapt: number; cvIsi: number };
export function ccAnalyse(rec: Recording, cmd: number[], w: Windows, o: SpikeOpts): CcRow[] {
  const t = rec.t, ib0 = idx(t, w.b0), ib1 = idx(t, w.b1), is0 = idx(t, w.te - w.ssLen), is1 = idx(t, w.te) - 1, ia = idx(t, w.ts), ie = idx(t, w.te) - 1;
  if (ib1 <= ib0 || is1 <= is0 || ie <= ia) throw new Error('A window is empty. Check the baseline and step windows against the time axis of the recording.');
  return rec.sweeps.map((v, k) => {
    const vBase = mean(v, ib0, ib1), vSS = mean(v, is0, is1), spikes = detectSpikes(t, v, { ...o, t0: w.ts, t1: w.te }); let vMin = Infinity; for (let j = ia; j <= ie; j++) if (v[j] < vMin) vMin = v[j];
    const isi = spikes.slice(1).map((s, j) => s.tPeak - spikes[j].tPeak), dur = (w.te - w.ts) / 1000;
    const sag = cmd[k] < 0 && vBase - vSS > 0.5 ? (vBase - vMin) / (vBase - vSS) : NaN, m = isi.length ? isi.reduce((s, x) => s + x, 0) / isi.length : NaN;
    return { sweep: k, name: rec.names[k], i: cmd[k], vBase, vSS, dV: vSS - vBase, vMin, sag, spikes, n: spikes.length, freq: spikes.length / dur, latency: spikes.length ? spikes[0].tThr - w.ts : NaN, isi, adapt: isi.length >= 2 ? isi[isi.length - 1] / isi[0] : NaN, cvIsi: isi.length >= 2 ? sd(isi) / m : NaN };
  });
}
export type Passive = { rin: number; rinSe: number; intercept: number; r2: number; n: number; rheobase: number; gain: number; gainR2: number; gainN: number; rinSweeps: number[] };
/** Input resistance (MOhm) from steady voltage change against current over the sweeps with no spikes; F-I slope; rheobase. */
export function passive(rows: CcRow[], o: { iLo?: number; iHi?: number } = {}): Passive {
  const sub = rows.filter((r) => r.n === 0 && (o.iLo === undefined || r.i >= o.iLo) && (o.iHi === undefined || r.i <= o.iHi));
  const l = sub.length >= 2 ? linreg(sub.map((r) => r.i), sub.map((r) => r.dV)) : null;
  const fi = rows.filter((r) => r.n > 0), g = fi.length >= 2 ? linreg(fi.map((r) => r.i), fi.map((r) => r.freq)) : null;
  return { rin: l ? l.slope * 1000 : NaN, rinSe: l ? l.se * 1000 : NaN, intercept: l?.intercept ?? NaN, r2: l?.r2 ?? NaN, n: sub.length, rheobase: fi.length ? Math.min(...fi.map((r) => r.i)) : NaN, gain: g ? g.slope : NaN, gainR2: g?.r2 ?? NaN, gainN: fi.length, rinSweeps: sub.map((r) => r.sweep) };
}
/** Membrane time constant from a mono-exponential fit of the voltage response to a subthreshold step. */
export function membraneTau(rec: Recording, sweep: number, w: Windows): ExpFit {
  const t = rec.t, i0 = idx(t, w.ts), i1 = idx(t, w.te) - 1, step = Math.max(1, Math.floor((i1 - i0) / 500)), sel: number[] = []; for (let i = i0; i <= i1; i += step) sel.push(i);
  return expFit(sel.map((i) => t[i]), sel.map((i) => rec.sweeps[sweep][i]), 1);
}

// ---------- example recordings (made up, seeded) ----------
function lcg(seed: number) { let s = seed >>> 0; const next = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; let spare: number | null = null; const normal = () => { if (spare !== null) { const v = spare; spare = null; return v; } let u = 0; while (u === 0) u = next(); const m = Math.sqrt(-2 * Math.log(u)), a = 2 * Math.PI * next(); spare = m * Math.sin(a); return m * Math.cos(a); }; return { next, normal }; }
const sw = (names: string[], t: number[], sweeps: Float64Array[], tUnit: string, vUnit: string, f = 3) => ['Time (' + tUnit + ')\t' + names.map((n) => `${n} (${vUnit})`).join('\t'), ...t.map((x, i) => x.toFixed(6) + '\t' + sweeps.map((s) => s[i].toFixed(f)).join('\t'))].join('\n');
export type Example = { id: string; label: string; text: string; mode: 'vc' | 'inact' | 'cc'; first: number; step: number; list?: number[]; w: Windows; note: string };
export function examples(): Example[] {
  const out: Example[] = [];
  // 1. sodium-like current, activation: hold -90, steps -80 ... +60 in 10 mV
  const R = lcg(4190), dt = 0.05, N = 1000, t = Array.from({ length: N }, (_, i) => i * dt);
  const mInf = (v: number) => 1 / (1 + Math.exp((-30 - v) / 6)), hInf = (v: number) => 1 / (1 + Math.exp((v + 60) / 7)), tm = (v: number) => 0.1 + 0.5 / (1 + Math.exp((v + 30) / 8)), th = (v: number) => 0.6 + 6 / (1 + Math.exp((v + 55) / 9));
  const gmax = 30, ena = 55, gl = 1, el = -90, hold = -90, ts = 10, te = 40;
  const sims = (prepulse: boolean, vs: number[]) => vs.map((v) => { const y = new Float64Array(N); let m = mInf(hold), h = hInf(hold); 
    // for the inactivation protocol start from steady state at the prepulse voltage
    for (let i = 0; i < N; i++) { const tt = t[i]; let V: number; if (prepulse) V = tt < 5 ? hold : tt < 35 ? v : tt < 45 ? -10 : hold; else V = tt >= ts && tt < te ? v : hold;
      m += (dt * (mInf(V) - m)) / tm(V); h += (dt * (hInf(V) - h)) / th(V);
      const edges = prepulse ? [[5, v - hold], [35, -10 - v], [45, hold + 10]] : [[ts, v - hold], [te, hold - v]]; let cap = 0; for (const [t0, dv] of edges) if (tt >= t0) cap += dv * 20 * Math.exp(-(tt - t0) / 0.08);
      y[i] = gmax * m ** 3 * h * (V - ena) + gl * (V - el) + cap + 3 * R.normal(); }
    return y; });
  const vs = Array.from({ length: 15 }, (_, i) => -80 + 10 * i), names = vs.map((_, i) => `Sweep ${i + 1}`);
  out.push({ id: 'vc', label: 'Voltage clamp: sodium-like current, activation', text: sw(names, t.map((x) => x / 1000), sims(false, vs), 's', 'pA', 2), mode: 'vc', first: -80, step: 10, w: { b0: 0, b1: 8, ts: 10, te: 40, skip: 0.5, peakLen: 12, ssLen: 8 }, note: 'Made up: a fast sodium-like current (half-activation about -30 mV, reversal +55 mV), leak 1 nS, a capacitive transient at each step, 50 ms recorded at 20 kHz, holding -90 mV, steps -80 to +60 mV.' });
  const pre = Array.from({ length: 11 }, (_, i) => -120 + 10 * i);
  out.push({ id: 'inact', label: 'Voltage clamp: steady-state inactivation', text: sw(pre.map((_, i) => `Sweep ${i + 1}`), t.map((x) => x / 1000), sims(true, pre), 's', 'pA', 2), mode: 'inact', first: -120, step: 10, w: { b0: 0, b1: 4, ts: 35, te: 45, skip: 0.5, peakLen: 8, ssLen: 3 }, note: 'Made up: the same current after 30 ms prepulses from -120 to -20 mV followed by a test step to -10 mV. The command value of each sweep is its prepulse voltage; the peak is measured in the test step (35 to 45 ms).' });
  // 3. current clamp: Hodgkin-Huxley-type neuron, steps -40 ... +120 pA in 20 pA
  const dtc = 0.05, Nc = 3000, tc = Array.from({ length: Nc }, (_, i) => i * dtc), C = 1, gNa = 120, gK = 36, gL = 0.3, ENa = 50, EK = -77, EL = -54.4;
  const am = (v: number) => { const x = v + 40; return Math.abs(x) < 1e-6 ? 1 : (0.1 * x) / (1 - Math.exp(-x / 10)); }, bm = (v: number) => 4 * Math.exp(-(v + 65) / 18), ah = (v: number) => 0.07 * Math.exp(-(v + 65) / 20), bh = (v: number) => 1 / (1 + Math.exp(-(v + 35) / 10)), an = (v: number) => { const x = v + 55; return Math.abs(x) < 1e-6 ? 0.1 : (0.01 * x) / (1 - Math.exp(-x / 10)); }, bn = (v: number) => 0.125 * Math.exp(-(v + 65) / 80);
  const Rn = lcg(77), curs = [-40, -20, 0, 20, 40, 60, 80, 100, 120];
  const cc = curs.map((I) => { const y = new Float64Array(Nc); let v = -65, m = am(v) / (am(v) + bm(v)), h = ah(v) / (ah(v) + bh(v)), n = an(v) / (an(v) + bn(v)); const inj = (tt: number) => (tt >= 20 && tt < 120 ? I / 15 : 0); // pA scaled to uA/cm2 by 1/15
    for (let i = 0; i < Nc; i++) { const sub = 4; for (let s = 0; s < sub; s++) { const d = dtc / sub; m += d * (am(v) * (1 - m) - bm(v) * m); h += d * (ah(v) * (1 - h) - bh(v) * h); n += d * (an(v) * (1 - n) - bn(v) * n); const iion = gNa * m ** 3 * h * (v - ENa) + gK * n ** 4 * (v - EK) + gL * (v - EL); v += (d * (inj(tc[i]) - iion)) / C; } y[i] = v + 0.12 * Rn.normal(); } return y; });
  out.push({ id: 'cc', label: 'Current clamp: spiking neuron, current steps', text: sw(curs.map((_, i) => `Sweep ${i + 1}`), tc.map((x) => x / 1000), cc, 's', 'mV', 3), mode: 'cc', first: -40, step: 20, w: { b0: 0, b1: 15, ts: 20, te: 120, skip: 0, peakLen: 0, ssLen: 20 }, note: 'Made up: a Hodgkin-Huxley-type neuron, 150 ms recorded at 20 kHz, 100 ms current steps from -40 to +120 pA in 20 pA steps. It starts firing at the 60 pA step.' });
  return out;
}
