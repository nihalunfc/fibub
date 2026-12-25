// #T1889 FRAP analyser: normalisation, single and double exponential recovery, Soumpasis circular-spot diffusion. Plain TypeScript, no DOM.
// Phair RD, Misteli T (2000) Nature 404:604 and Phair RD et al. (2004) Methods Enzymol. 375:393 (double and full-scale normalisation);
// Soumpasis DM (1983) Biophys. J. 41:95 (circular spot: f(t) = exp(-x)[I0(x) + I1(x)], x = 2 tauD / t, tauD = w² / 4D, t1/2 = 0.224 w² / D);
// Axelrod D et al. (1976) Biophys. J. 16:1055.
import { levenbergMarquardt, type NlFit } from './fit.ts';
import { tInv } from './stats.ts';

export type Layout = 'tb' | 'tbr' | 'tbrg' | 'tbg';
export type Series = { t: number[]; roi: number[]; ref?: number[]; bg?: number[] };
export function parseSeries(text: string, layout: Layout): { s: Series; skipped: number } {
  const need = layout.length - 0, cols = layout === 'tb' ? 2 : layout === 'tbr' || layout === 'tbg' ? 3 : 4;
  const t: number[] = [], roi: number[] = [], ref: number[] = [], bg: number[] = []; let skipped = 0; void need;
  for (const raw of text.split(/\r?\n/)) {
    const l = raw.trim(); if (!l) continue;
    const c = l.split(/[\t;, ]+/).filter(Boolean).map((v) => Number(v.replace(/[−–]/g, '-')));
    if (c.length < cols || c.slice(0, cols).some((v) => !Number.isFinite(v))) { skipped++; continue; }
    t.push(c[0]); roi.push(c[1]);
    if (layout === 'tbr' || layout === 'tbrg') ref.push(c[2]);
    if (layout === 'tbrg') bg.push(c[3]); if (layout === 'tbg') bg.push(c[2]);
  }
  return { s: { t, roi, ref: ref.length ? ref : undefined, bg: bg.length ? bg : undefined }, skipped };
}

export type Norm = { t: number[]; y: number[]; pre: number; nPre: number; tAll: number[]; yAll: number[]; steps: string[]; i0: number; bleachDepth: number };
/** Background subtraction, then double normalisation I = (Iref_pre / Iref(t)) (Iroi(t) / Iroi_pre), optionally full scale (0 at the first post-bleach frame, 1 before). Times are shifted so the first post-bleach frame is t = 0. */
export function normalise(s: Series, nPre: number, o: { bg: boolean; ref: boolean; full: boolean }): Norm {
  const n = s.t.length; if (n < 8) throw new Error('I need at least 8 frames: some before the bleach and the recovery after it.');
  if (!(nPre >= 1 && nPre <= n - 6)) throw new Error(`The number of pre-bleach frames must be from 1 to ${n - 6}: at least 6 frames are needed after the bleach.`);
  const steps: string[] = [];
  let roi = s.roi.slice(), ref = s.ref?.slice();
  if (o.bg) { if (!s.bg) throw new Error('Background subtraction is on, but there is no background column. Choose a layout with a background column or untick it.'); roi = roi.map((v, i) => v - s.bg![i]); ref = ref?.map((v, i) => v - s.bg![i]); steps.push('background subtracted'); }
  const mean = (a: number[], k: number) => a.slice(0, k).reduce((x, y) => x + y, 0) / k;
  const roiPre = mean(roi, nPre); if (!(roiPre > 0)) throw new Error('The mean pre-bleach intensity of the bleached region is not above zero. Check the columns and the background.');
  let y = roi.map((v) => v / roiPre); steps.push('divided by the mean pre-bleach intensity');
  if (o.ref) { if (!ref) throw new Error('Reference normalisation is on, but there is no reference column.'); const rp = mean(ref, nPre); if (!(rp > 0) || ref.some((v) => !(v > 0))) throw new Error('The reference region has zero or negative values. Check the background.'); y = y.map((v, i) => (v * rp) / ref![i]); steps.push('corrected for photobleaching by the reference region (double normalisation)'); }
  const i0 = nPre; let bleachDepth = 1 - y[i0];
  if (o.full) { const lo = y[i0]; if (!(1 - lo > 1e-9)) throw new Error('Full-scale normalisation needs the first post-bleach frame to be below the pre-bleach level.'); y = y.map((v) => (v - lo) / (1 - lo)); steps.push('full-scale: first post-bleach frame set to 0, pre-bleach level to 1'); }
  const t0 = s.t[i0];
  return { t: s.t.slice(i0).map((v) => v - t0), y: y.slice(i0), pre: roiPre, nPre, tAll: s.t.map((v) => v - t0), yAll: y, steps, i0, bleachDepth };
}

// ---------- models ----------
export const single = (t: number, p: number[]) => p[0] + p[1] * (1 - Math.exp(-Math.exp(p[2]) * t)); // p = [I0, A, ln k]
export const double = (t: number, p: number[]) => p[0] + p[1] * (1 - Math.exp(-Math.exp(p[2]) * t)) + p[3] * (1 - Math.exp(-Math.exp(p[4]) * t)); // [I0, A1, ln k1, A2, ln k2]

/** exp(-x) I0(x) and exp(-x) I1(x): power series up to x = 15, asymptotic series beyond. */
export function scaledBessel01(x: number): [number, number] {
  if (x === 0) return [1, 0];
  if (x <= 15) {
    let a = 1, b = x / 2, s0 = 1, s1 = b; const q = (x * x) / 4;
    for (let k = 1; k < 80; k++) { a *= q / (k * k); b *= q / (k * (k + 1)); s0 += a; s1 += b; if (a < 1e-18 * s0 && b < 1e-18 * s1) break; }
    const e = Math.exp(-x); return [s0 * e, s1 * e];
  }
  const f = (mu: number) => { let term = 1, sum = 1; for (let k = 1; k < 12; k++) { term *= -(mu - (2 * k - 1) ** 2) / (k * 8 * x); sum += term; } return sum / Math.sqrt(2 * Math.PI * x); };
  return [f(0), f(4)];
}
/** Soumpasis recovery f(t) from 0 to 1 for a circular spot, with tauD = w² / (4D). */
export function soumpasis(t: number, tauD: number): number { if (!(t > 0)) return 0; const x = (2 * tauD) / t, [i0, i1] = scaledBessel01(x); return i0 + i1; }
export const soum = (t: number, p: number[]) => p[0] + p[1] * soumpasis(t, Math.exp(p[2])); // p = [I0, A, ln tauD]

export type Fit = { name: string; k: number; p: number[]; se: number[]; sse: number; n: number; r2: number; aic: number; aicc: number; weight: number; converged: boolean };
function summarise(name: string, nl: NlFit, n: number, k: number): Fit {
  const sse = nl.sse, aic = n * Math.log(Math.max(sse, 1e-300) / n) + 2 * (k + 1), aicc = n - k - 2 > 0 ? aic + (2 * (k + 1) * (k + 2)) / (n - k - 2) : Infinity;
  return { name, k, p: nl.p, se: nl.se, sse, n, r2: nl.r2, aic, aicc, weight: 0, converged: nl.converged };
}
function halfTime(t: number[], y: number[], f: (t: number) => number): number {
  const lo = f(0), hi = f(t[t.length - 1] * 1000 + 1), tgt = lo + 0.5 * (hi - lo); let a = 0, b = t[t.length - 1] * 1000 + 1;
  if (!(Math.abs(hi - lo) > 0)) return NaN; void y;
  for (let i = 0; i < 200; i++) { const m = 0.5 * (a + b); if ((f(m) - tgt) * (hi - lo) < 0) a = m; else b = m; }
  return 0.5 * (a + b);
}
export type Frap = {
  fits: Fit[]; best: Fit; single: Fit; double: Fit | null; soum: Fit | null;
  mobile: number; immobile: number; I0: number; plateau: number; t12: number; k: number; D: number; Dlo: number; Dhi: number; w: number;
  tRes: { t12: number; t12lo: number; t12hi: number; mobileLo: number; mobileHi: number };
  comps?: { k1: number; k2: number; a1: number; a2: number };
};
/** Fit the three models to normalised post-bleach data. w is the bleach radius (µm) for the diffusion coefficient (µm²/s); 0 skips Soumpasis. */
export function analyse(t: number[], y: number[], w: number): Frap {
  const n = t.length; if (n < 6) throw new Error('At least 6 post-bleach points are needed to fit a recovery.');
  const plateau0 = y.slice(-Math.max(2, Math.floor(n / 10))).reduce((a, b) => a + b, 0) / Math.max(2, Math.floor(n / 10));
  const y0 = y[0], th = (() => { const tg = y0 + 0.5 * (plateau0 - y0); for (let i = 1; i < n; i++) if (y[i] >= tg) return Math.max(t[i], 1e-9); return t[n - 1] / 3 || 1; })();
  if (!(t[n - 1] > t[0])) throw new Error('The times must increase.');
  if (!(plateau0 > y0)) throw new Error('The signal does not recover after the bleach: the last frames are not higher than the first one. Check the pre-bleach frame count and the columns.');
  const k0 = Math.LN2 / th;
  const s1 = levenbergMarquardt(single, t, y, [y0, plateau0 - y0, Math.log(k0)], { maxIter: 400 });
  const f1 = summarise('Single exponential', s1, n, 3);
  let f2: Fit | null = null;
  if (n >= 9) {
    let best: NlFit | null = null;
    for (const [a, b] of [[4, 0.25], [8, 0.5], [2, 0.1], [10, 0.05]]) {
      try { const r = levenbergMarquardt(double, t, y, [y0, (plateau0 - y0) * 0.5, Math.log(k0 * a), (plateau0 - y0) * 0.5, Math.log(k0 * b)], { maxIter: 600 }); if (Number.isFinite(r.sse) && (!best || r.sse < best.sse)) best = r; } catch { /* next start */ }
    }
    if (best) {
      if (best.p[4] > best.p[2]) { const p = best.p; best = { ...best, p: [p[0], p[3], p[4], p[1], p[2]], se: [best.se[0], best.se[3], best.se[4], best.se[1], best.se[2]] }; }
      f2 = summarise('Double exponential', best, n, 5);
    }
  }
  let f3: Fit | null = null;
  if (w > 0) { try { const s3 = levenbergMarquardt(soum, t, y, [y0, plateau0 - y0, Math.log(th / 0.896)], { maxIter: 400 }); f3 = summarise('Soumpasis diffusion', s3, n, 3); } catch { /* leave null */ } }
  const fits = [f1, f2, f3].filter(Boolean) as Fit[];
  const aMin = Math.min(...fits.map((f) => f.aicc)); const wsum = fits.reduce((s, f) => s + Math.exp(-(f.aicc - aMin) / 2), 0); fits.forEach((f) => (f.weight = Math.exp(-(f.aicc - aMin) / 2) / wsum));
  fits.sort((a, b) => b.weight - a.weight);
  // headline numbers come from the best model; the single exponential keeps its own interval for the half-time
  const tq = tInv(0.975, s1.df), c = s1.cov;
  const mobOf = (f: Fit) => (f.name.startsWith('Single') ? f.p[1] : f.name.startsWith('Double') ? f.p[1] + f.p[3] : f.p[1]) / (1 - f.p[0]);
  const hb = fits[0], I0 = hb.p[0], mobile = mobOf(hb), plateau = I0 + mobile * (1 - I0), t12 = fitHalfTime(hb, t[n - 1]);
  const [I01, A1, lk] = f1.p, seK = f1.se[2], dI0 = A1 / (1 - I01) ** 2, dA = 1 / (1 - I01), varM = dI0 * dI0 * c[0][0] + dA * dA * c[1][1] + 2 * dI0 * dA * c[0][1], seM = Math.sqrt(Math.max(varM, 0)), m1 = mobOf(f1);
  const t121 = Math.LN2 / Math.exp(lk), tRes = { t12: t121, t12lo: Math.LN2 / Math.exp(lk + tq * seK), t12hi: Math.LN2 / Math.exp(lk - tq * seK), mobileLo: m1 - tq * seM, mobileHi: m1 + tq * seM };
  let D = NaN, Dlo = NaN, Dhi = NaN;
  if (f3) { const lt = f3.p[2], se = f3.se[2], q = tInv(0.975, n - 3); D = (w * w) / (4 * Math.exp(lt)); Dlo = (w * w) / (4 * Math.exp(lt + q * se)); Dhi = (w * w) / (4 * Math.exp(lt - q * se)); }
  const out: Frap = { fits, best: fits[0], single: f1, double: f2, soum: f3, mobile, immobile: 1 - mobile, I0, plateau, t12, k: Math.exp(lk), D, Dlo, Dhi, w, tRes };
  if (f2) out.comps = { k1: Math.exp(f2.p[2]), k2: Math.exp(f2.p[4]), a1: f2.p[1], a2: f2.p[3] };
  return out;
}
/** Value of a fitted model on the times given. */
export function evalFit(f: Fit, t: number[]): number[] { const m = f.name.startsWith('Single') ? single : f.name.startsWith('Double') ? double : soum; return t.map((v) => m(v, f.p)); }
/** Half-time of recovery for any fit (time to reach half of its own total recovery). */
export function fitHalfTime(f: Fit, tMax: number): number { const m = f.name.startsWith('Single') ? single : f.name.startsWith('Double') ? double : soum; return halfTime([0, tMax], [], (t) => m(t, f.p)); }

/** A made-up FRAP experiment: 5 pre-bleach frames, bleach radius 1.5 µm, D = 0.6 µm²/s (Soumpasis), mobile fraction 0.85, with photobleaching of the reference and noise. Deterministic. */
export function exampleFrap(): { text: string; w: number } {
  let s = 4242; const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; let u = 0; for (let i = 0; i < 4; i++) { s = (s * 1664525 + 1013904223) % 4294967296; u += s / 4294967296; } return u - 2; };
  const w = 1.5, D = 0.6, tauD = (w * w) / (4 * D), I0 = 0.22, Mf = 0.85, lines = ['time_s\tbleached\treference\tbackground'];
  for (let i = 0; i < 75; i++) {
    const t = (i - 5) * 0.2, pb = Math.exp(-0.004 * (t + 1.25)), bg = 12;
    const rec = t < 0 ? 1 : I0 + Mf * (1 - I0) * soumpasis(Math.max(t, 1e-9), tauD) * (t === 0 ? 0 : 1) + (t === 0 ? 0 : 0);
    const roi = t < 0 ? 1 : t === 0 ? I0 : rec;
    lines.push(`${t.toFixed(2)}\t${(bg + 600 * roi * pb * (1 + 0.01 * rnd())).toFixed(2)}\t${(bg + 900 * pb * (1 + 0.005 * rnd())).toFixed(2)}\t${(bg * (1 + 0.02 * rnd())).toFixed(2)}`);
  }
  return { text: lines.join('\n'), w };
}

// ---------- diffusion formulas side by side ----------
/** Exact t½ / τD for the Soumpasis circular-spot model (f = 0.5), about 0.895. D = w² / (4 τD) then gives D = (t½/τD) w² / (4 t½) = 0.224 w² / t½. */
export function soumpasisHalfRatio(): number {
  let a = 1e-6, b = 1e3; // f(t/τD) rises from 0 to 1
  for (let i = 0; i < 200; i++) { const m = 0.5 * (a + b); if (soumpasis(m, 1) < 0.5) a = m; else b = m; }
  return 0.5 * (a + b);
}
export const AXELROD_GAMMA = 0.88; // Axelrod et al. (1976), tabulated γD for a uniform circular disc: t½ = γD w² / (4 D)
export type Conv = { name: string; formula: string; constant: string; D: number; note: string };
/** Diffusion coefficient (µm²/s) from the half-time t12 (s) and nominal bleach radius w (µm) by three conventions; re is an optional effective radius from the bleach profile. */
export function diffusionFormulas(t12: number, w: number, re?: number): Conv[] {
  if (!(t12 > 0) || !(w > 0)) return [];
  const g = soumpasisHalfRatio(), reEff = re && re > 0 ? re : w, out: Conv[] = [];
  out.push({ name: 'Soumpasis (1983)', formula: 'D = 0.224 w² / t½', constant: `${(g / 4).toFixed(4)} = ${g.toFixed(4)} / 4`, D: (g / 4) * w * w / t12, note: 'Circular spot with a sharp edge, exact Bessel solution; the constant is the half-time of that curve.' });
  out.push({ name: 'Axelrod uniform disc (1976)', formula: 'D = γ w² / (4 t½)', constant: `γ = ${AXELROD_GAMMA} (${(AXELROD_GAMMA / 4).toFixed(4)})`, D: (AXELROD_GAMMA / 4) * w * w / t12, note: 'Same disc model with the rounded γ Axelrod tabulated in 1976.' });
  out.push({ name: 'Confocal (Kang 2012)', formula: 'D = (re² + rn²) / (8 t½)', constant: `0.125 (re = ${reEff.toPrecision(3)} µm, rn = ${w} µm)`, D: (reEff * reEff + w * w) / (8 * t12), note: re && re > 0 ? 'Uses the effective radius measured from your bleach profile.' : 'With no profile re = rn, so this is w² / (4 t½): the constant is 0.25, 11.6% above Soumpasis.' });
  if (re && re > 0 && Math.abs(re - w) > 1e-9) out.push({ name: 'Soumpasis with effective radius', formula: 'D = 0.224 re² / t½', constant: `${(g / 4).toFixed(4)} with w = re = ${re.toPrecision(3)} µm`, D: (g / 4) * re * re / t12, note: 'The disc formula with the measured radius in place of the nominal one.' });
  return out;
}
/** Effective radius from a bleach profile: rows of position (µm) and intensity right after the bleach divided by the pre-bleach intensity. Fits ln(-ln I) = ln K − 2 (x − x0)² / re² (Gaussian bleach, Kang et al. 2012) by least squares on the points where the dip is clearly there. */
export function effectiveRadius(text: string): { re: number; K: number; x0: number; n: number } {
  const x: number[] = [], d: number[] = [];
  for (const raw of text.split(/\r?\n/)) { const c = raw.trim().split(/[\t;, ]+/).filter(Boolean).map((v) => Number(v.replace(/[−–]/g, '-'))); if (c.length >= 2 && c.every((v, i) => i > 1 || Number.isFinite(v)) && c[1] > 0 && c[1] < 1) { x.push(c[0]); d.push(-Math.log(c[1])); } }
  if (!d.length) throw new Error('The bleach profile needs rows of position (µm) and relative intensity (0 to 1) with a clear dip.');
  const dm = Math.max(...d), idx = d.map((v, i) => (v >= 0.1 * dm ? i : -1)).filter((i) => i >= 0);
  if (idx.length < 4) throw new Error('At least 4 profile points must be inside the dip to measure its width.');
  // quadratic least squares of ln d on x
  const X = idx.map((i) => x[i]), Y = idx.map((i) => Math.log(d[i])), m = X.length, xm = X.reduce((a, b) => a + b, 0) / m;
  const S = (p: number, q = 0) => X.reduce((s, v, i) => s + (v - xm) ** p * Y[i] ** q, 0);
  // normal equations for y = a + b u + c u², u = x − xm
  const s2 = S(2), s3 = S(3), s4 = S(4), t0 = S(0, 1), t1 = S(1, 1), t2 = S(2, 1);
  const A = [[m, 0, s2, t0], [0, s2, s3, t1], [s2, s3, s4, t2]];
  for (let c = 0; c < 3; c++) { let p = c; for (let r = c + 1; r < 3; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < 3; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 4; k++) A[r][k] -= f * A[c][k]; } }
  const a = A[0][3] / A[0][0], b = A[1][3] / A[1][1], c = A[2][3] / A[2][2];
  if (!(c < 0)) throw new Error('The profile does not look like a dip with a peak in the middle. Check the two columns.');
  const u0 = -b / (2 * c), ln = a + b * u0 + c * u0 * u0;
  return { re: Math.sqrt(-2 / c), K: Math.exp(ln), x0: xm + u0, n: m };
}
