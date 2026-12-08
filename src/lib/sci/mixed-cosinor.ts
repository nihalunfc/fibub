// Population-mean cosinor (Bingham, Arbogast, Cornelissen, Lee and Halberg 1982, Chronobiologia 9:397) and mixed-effects cosinor for
// repeated measurements on several subjects, the jobs people open the R `cosinor`, `cosinor2` and `nlme` packages for. Plain TypeScript.
// Model for subject i at time t: y = M + b cos(2 pi t / period) + g sin(2 pi t / period) + e; amplitude A = sqrt(b^2 + g^2); the peak time
// is atan2(g, b) period / (2 pi); acrophase (chronobiology) = -360 degrees x peak / period.
import { lstsq } from './regression.ts';
import { inv } from './path-analysis.ts';
import { tInv, fInv, tCdf } from './stats.ts';
import { chi2Sf } from './hyptest.ts';
import { fSf } from './stats.ts';
import { normPpf } from './distributions.ts';
import { parseTable, num } from './num.ts';

type Mat = number[][];
const TWO_PI = 2 * Math.PI, wrap = (x: number, p: number) => ((x % p) + p) % p;
const mul = (A: Mat, B: Mat): Mat => A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
const tr = (A: Mat): Mat => A[0].map((_, j) => A.map((r) => r[j]));
const isMissing = (c: string) => c === '' || /^(na|nan|n\/a|null|none|-|\.|missing)$/i.test(c.trim());

// ---------- data ----------
export type Data = { labels: string[]; subj: number[]; t: number[]; y: number[]; group: string[]; groups: string[]; dropped: number; notes: string[] };
export type Unit = 'hours' | 'minutes' | 'days';
const UNIT_H: Record<Unit, number> = { hours: 1, minutes: 1 / 60, days: 24 };
export function tableFrom(text: string) { const t = parseTable(text); if (t.length < 2) throw new Error('Paste a table with a header row: subject, time, value (and optionally a group).'); return { head: t[0], rows: t.slice(1) }; }
export function readLong(rows: string[][], c: { subject: number; time: number; value: number; group: number }, unit: Unit = 'hours'): Data {
  const need = [c.subject, c.time, c.value, ...(c.group >= 0 ? [c.group] : [])], keep = rows.filter((r) => need.every((j) => !isMissing(r[j] ?? ''))), dropped = rows.length - keep.length;
  const labels: string[] = [], idx = new Map<string, number>(), subj: number[] = [], t: number[] = [], y: number[] = [], notes: string[] = [];
  const grpOf = new Map<string, string>();
  for (const r of keep) {
    const tv = num(r[c.time]), yv = num(r[c.value]);
    if (!Number.isFinite(tv) || !Number.isFinite(yv)) throw new Error('The time and value columns must be numbers (a row has text in one of them).');
    const s = r[c.subject].trim(); if (!idx.has(s)) { idx.set(s, labels.length); labels.push(s); }
    subj.push(idx.get(s)!); t.push(tv * UNIT_H[unit]); y.push(yv);
    if (c.group >= 0) { const gv = r[c.group].trim(), old = grpOf.get(s); if (old !== undefined && old !== gv) throw new Error(`Subject "${s}" appears in two groups ("${old}" and "${gv}"). A subject belongs to one group.`); grpOf.set(s, gv); }
  }
  if (labels.length < 2) throw new Error('Need at least 2 subjects. Check that the subject column is the right one.');
  if (labels.length > 500) throw new Error('More than 500 subjects: check the subject column.');
  const group = labels.map((l) => (c.group >= 0 ? grpOf.get(l)! : 'All')), groups = [...new Set(group)].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  if (groups.length > 12) throw new Error('More than 12 groups: pick a column with fewer groups.');
  if (dropped) notes.push(`${dropped} row${dropped === 1 ? '' : 's'} with a missing value left out.`);
  return { labels, subj, t, y, group, groups, dropped, notes };
}

// ---------- confidence region for (b, g): Bingham's tangent construction ----------
export type Region = { inside: boolean; ampLo: number; ampHi: number; peakLo: number; peakHi: number; thLo: number; thHi: number; ellipse: [number, number][] };
/** Region {x : (x - c)' C^-1 (x - c) <= r2}. Amplitude limits = nearest and farthest points from the origin; peak-time limits = the two tangents
 *  to the region from the origin (only when the origin lies outside, i.e. the rhythm is detected). Peak limits are in the same unit as `period`. */
export function region(c: number[], C: Mat, r2: number, period: number): Region {
  const Q = inv(C), q = [Q[0][0] * c[0] + Q[0][1] * c[1], Q[1][0] * c[0] + Q[1][1] * c[1]], k = c[0] * q[0] + c[1] * q[1] - r2;
  // Cholesky of C to draw the boundary
  const l11 = Math.sqrt(C[0][0]), l21 = C[1][0] / l11, l22 = Math.sqrt(Math.max(C[1][1] - l21 * l21, 0)), r = Math.sqrt(r2), N = 3600;
  const ellipse: [number, number][] = []; let mn = Infinity, mx = 0;
  for (let i = 0; i <= N; i++) { const a = (TWO_PI * i) / N, u = [Math.cos(a), Math.sin(a)], x = c[0] + r * l11 * u[0], y = c[1] + r * (l21 * u[0] + l22 * u[1]), d = Math.hypot(x, y); ellipse.push([x, y]); if (d < mn) mn = d; if (d > mx) mx = d; }
  if (k <= 0) return { inside: true, ampLo: 0, ampHi: mx, peakLo: NaN, peakHi: NaN, thLo: NaN, thHi: NaN, ellipse };
  const M = [[q[0] * q[0] - k * Q[0][0], q[0] * q[1] - k * Q[0][1]], [q[0] * q[1] - k * Q[1][0], q[1] * q[1] - k * Q[1][1]]];
  // M11 cos^2 + 2 M12 cos sin + M22 sin^2 = 0
  const th0 = Math.atan2(c[1], c[0]), roots: number[] = [];
  const disc = M[0][1] * M[0][1] - M[0][0] * M[1][1];
  if (Math.abs(M[1][1]) < 1e-300) { roots.push(Math.PI / 2); roots.push(Math.atan2(-M[0][0], 2 * M[0][1])); } else for (const sgn of [1, -1]) roots.push(Math.atan((-M[0][1] + sgn * Math.sqrt(Math.max(disc, 0))) / M[1][1]));
  const offs = roots.map((th) => { const cand = [th, th + Math.PI].map((a) => ({ a, dot: Math.cos(a) * q[0] + Math.sin(a) * q[1] })); const a = cand[0].dot > cand[1].dot ? cand[0].a : cand[1].a; return ((a - th0 + 3 * Math.PI) % TWO_PI) - Math.PI; });
  const lo = Math.min(...offs), hi = Math.max(...offs);
  return { inside: false, ampLo: mn, ampHi: mx, peakLo: wrap(((th0 + lo) / TWO_PI) * period, period), peakHi: wrap(((th0 + hi) / TWO_PI) * period, period), thLo: th0 + lo, thHi: th0 + hi, ellipse };
}

// ---------- per-subject cosinor ----------
export type SubjectFit = { index: number; label: string; group: string; n: number; mesor: number; beta: number; gamma: number; amp: number; peak: number; acroDeg: number; r2: number; p: number; sigma: number; cov: Mat; t: number[]; y: number[]; fitted: number[] };
export const design = (t: number[], period: number): Mat => t.map((v) => [1, Math.cos((TWO_PI * v) / period), Math.sin((TWO_PI * v) / period)]);
export function subjectFits(d: Data, period: number): { fits: SubjectFit[]; skipped: string[] } {
  if (!(period > 0)) throw new Error('The period must be above 0.');
  const fits: SubjectFit[] = [], skipped: string[] = [];
  d.labels.forEach((label, i) => {
    const ix = d.subj.map((s, k) => (s === i ? k : -1)).filter((k) => k >= 0), t = ix.map((k) => d.t[k]), y = ix.map((k) => d.y[k]), n = y.length;
    if (n < 5) { skipped.push(`${label} (only ${n} values)`); return; }
    let f: ReturnType<typeof lstsq>; try { f = lstsq(design(t, period), y); } catch { skipped.push(`${label} (times do not allow a cosine fit)`); return; }
    const rss = f.resid.reduce((s, v) => s + v * v, 0), my = y.reduce((s, v) => s + v, 0) / n, tss = y.reduce((s, v) => s + (v - my) ** 2, 0), df = n - 3, s2 = rss / df;
    const [m, b, g] = f.beta, A = Math.hypot(b, g), th = Math.atan2(g, b), peak = wrap((th / TWO_PI) * period, period), F = ((tss - rss) / 2) / (rss / df);
    fits.push({ index: i, label, group: d.group[i], n, mesor: m, beta: b, gamma: g, amp: A, peak, acroDeg: -(360 * peak) / period, r2: tss > 0 ? 1 - rss / tss : NaN, p: fSf(F, 2, df), sigma: Math.sqrt(s2), cov: f.XtXi.map((r) => r.map((v) => v * s2)), t, y, fitted: f.fitted });
  });
  return { fits, skipped };
}

// ---------- population-mean cosinor ----------
export type PopMean = {
  k: number; mesor: number; mesorSe: number; mesorLo: number; mesorHi: number; beta: number; gamma: number; amp: number; ampSe: number; peak: number; acroDeg: number; reg: Region;
  S: Mat; T2: number; F: number; df1: number; df2: number; p: number; r2: number; level: number; period: number; cMean: Mat;
};
export function popMean(fits: SubjectFit[], period: number, level = 0.95): PopMean {
  const k = fits.length; if (k < 3) throw new Error(`Only ${k} subject${k === 1 ? '' : 's'} with a usable cosinor fit. The population-mean cosinor needs at least 3.`);
  const mean = (f: (s: SubjectFit) => number) => fits.reduce((a, s) => a + f(s), 0) / k;
  const M = mean((s) => s.mesor), b = mean((s) => s.beta), g = mean((s) => s.gamma);
  const cv = (f1: (s: SubjectFit) => number, m1: number, f2: (s: SubjectFit) => number, m2: number) => fits.reduce((a, s) => a + (f1(s) - m1) * (f2(s) - m2), 0) / (k - 1);
  const S: Mat = [[cv((s) => s.beta, b, (s) => s.beta, b), cv((s) => s.beta, b, (s) => s.gamma, g)], [0, cv((s) => s.gamma, g, (s) => s.gamma, g)]]; S[1][0] = S[0][1];
  const det = S[0][0] * S[1][1] - S[0][1] ** 2; if (!(det > 0)) throw new Error('The subjects all have the same cosine and sine coefficients (or too little spread), so the between-subject covariance cannot be inverted.');
  const Si = inv(S), T2 = k * (b * (Si[0][0] * b + Si[0][1] * g) + g * (Si[1][0] * b + Si[1][1] * g)), F = ((k - 2) / (2 * (k - 1))) * T2, p = fSf(F, 2, k - 2);
  const r2 = ((2 * (k - 1)) / (k - 2)) * fInv(level, 2, k - 2), cMean = S.map((r) => r.map((v) => v / k));
  const reg = region([b, g], cMean, r2, period), A = Math.hypot(b, g), u = A > 0 ? [b / A, g / A] : [1, 0], ampSe = Math.sqrt(u[0] * u[0] * cMean[0][0] + 2 * u[0] * u[1] * cMean[0][1] + u[1] * u[1] * cMean[1][1]);
  const sdM = Math.sqrt(fits.reduce((a, s) => a + (s.mesor - M) ** 2, 0) / (k - 1)), se = sdM / Math.sqrt(k), tc = tInv(1 - (1 - level) / 2, k - 1), peak = wrap((Math.atan2(g, b) / TWO_PI) * period, period);
  return { k, mesor: M, mesorSe: se, mesorLo: M - tc * se, mesorHi: M + tc * se, beta: b, gamma: g, amp: A, ampSe, peak, acroDeg: -(360 * peak) / period, reg, S, T2, F, df1: 2, df2: k - 2, p, r2, level, period, cMean };
}

// ---------- group comparison (two groups of subjects) ----------
export type GroupTest = { name: string; stat: string; df: string; p: number; note: string };
export type GroupCompare = { a: string; b: string; popA: PopMean; popB: PopMean; mesorDiff: number; ampDiff: number; peakDiffH: number; tests: GroupTest[] };
export function compareGroups(fa: SubjectFit[], fb: SubjectFit[], la: string, lb: string, period: number, level = 0.95): GroupCompare {
  const pa = popMean(fa, period, level), pb = popMean(fb, period, level), ka = fa.length, kb = fb.length, tests: GroupTest[] = [];
  const welch = (xa: number[], xb: number[]) => { const m = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length, va = xa.reduce((s, x) => s + (x - m(xa)) ** 2, 0) / (xa.length - 1), vb = xb.reduce((s, x) => s + (x - m(xb)) ** 2, 0) / (xb.length - 1), se2 = va / xa.length + vb / xb.length, t = (m(xa) - m(xb)) / Math.sqrt(se2), df = se2 ** 2 / ((va / xa.length) ** 2 / (xa.length - 1) + (vb / xb.length) ** 2 / (xb.length - 1)); return { t, df, p: Math.min(1, 2 * (1 - tCdf(Math.abs(t), df))) }; };
  const wm = welch(fa.map((s) => s.mesor), fb.map((s) => s.mesor)); tests.push({ name: 'MESOR (Welch t test)', stat: `t = ${wm.t.toFixed(3)}`, df: wm.df.toFixed(1), p: wm.p, note: 'compares the average level' });
  const wa = welch(fa.map((s) => s.amp), fb.map((s) => s.amp)); tests.push({ name: 'Amplitude (Welch t test on the subjects’ amplitudes)', stat: `t = ${wa.t.toFixed(3)}`, df: wa.df.toFixed(1), p: wa.p, note: 'approximate: subject amplitudes are biased upwards when the rhythm is weak' });
  // two-sample Hotelling T2 on (b, g)
  const N = ka + kb, Sp = pa.S.map((r, i) => r.map((v, j) => ((ka - 1) * v + (kb - 1) * pb.S[i][j]) / (N - 2))), d = [pa.beta - pb.beta, pa.gamma - pb.gamma];
  if (N >= 4) { const Si = inv(Sp), T2 = ((ka * kb) / N) * (d[0] * (Si[0][0] * d[0] + Si[0][1] * d[1]) + d[1] * (Si[1][0] * d[0] + Si[1][1] * d[1])), F = ((N - 3) / (2 * (N - 2))) * T2; tests.push({ name: 'Amplitude and acrophase together (Hotelling T²)', stat: `F = ${F.toFixed(3)}`, df: `2, ${N - 3}`, p: fSf(F, 2, N - 3), note: 'Bingham et al. 1982: do the two groups share the same rhythm?' }); }
  // Watson-Williams on the subject peak angles
  const ang = (f: SubjectFit[]) => f.map((s) => Math.atan2(s.gamma, s.beta)), Rof = (a: number[]) => Math.hypot(a.reduce((s, x) => s + Math.cos(x), 0), a.reduce((s, x) => s + Math.sin(x), 0));
  const A1 = ang(fa), A2 = ang(fb), R1 = Rof(A1), R2 = Rof(A2), R = Rof([...A1, ...A2]), rbar = (R1 + R2) / N, kap = rbar < 0.53 ? 2 * rbar + rbar ** 3 + (5 * rbar ** 5) / 6 : rbar < 0.85 ? -0.4 + 1.39 * rbar + 0.43 / (1 - rbar) : 1 / (rbar ** 3 - 4 * rbar ** 2 + 3 * rbar), K = 1 + 3 / (8 * kap), Fw = (K * (N - 2) * (R1 + R2 - R)) / (N - R1 - R2);
  if (Number.isFinite(Fw) && N >= 4) tests.push({ name: 'Acrophase (Watson-Williams on the subjects’ peak times)', stat: `F = ${Fw.toFixed(3)}`, df: `1, ${N - 2}`, p: fSf(Fw, 1, N - 2), note: kap < 2 ? 'the peak times are spread widely (kappa < 2): treat as rough' : 'compares the direction of the peak around the clock' });
  let dp = pa.peak - pb.peak; dp = ((dp + period / 2 + period) % period) - period / 2;
  return { a: la, b: lb, popA: pa, popB: pb, mesorDiff: pa.mesor - pb.mesor, ampDiff: pa.amp - pb.amp, peakDiffH: dp, tests };
}

// ---------- mixed-effects cosinor ----------
export type ReStructure = 'int' | 'diag' | 'full';
export type Mixed = {
  method: 'ml' | 'reml'; re: ReStructure; n: number; k: number; names: string[]; beta: number[]; se: number[]; z: number[]; p: number[]; cov: Mat; sigma2: number; D: Mat; reNames: string[]; sd: number[];
  logLik: number; aic: number; bic: number; npar: number; mesor: number; amp: number; peak: number; acroDeg: number; reg: Region; wald: number; waldP: number; lrt: number; lrtP: number;
  blup: Mat; labels: string[]; singular: boolean; notes: string[]; period: number; level: number; fitted: number[]; marginal: number[]; iccMesor: number;
};
type Sub = { X: Mat; Z: Mat; y: number[] };
function nelder(f: (x: number[]) => number, x0: number[], step: number[], tol = 1e-12, maxIter = 4000) {
  const n = x0.length; let pts = [x0, ...x0.map((_, i) => x0.map((v, j) => (j === i ? v + step[i] : v)))].map((x) => ({ x, f: f(x) }));
  for (let it = 0; it < maxIter; it++) {
    pts.sort((a, b) => a.f - b.f); if (Math.abs(pts[n].f - pts[0].f) < tol * (1 + Math.abs(pts[0].f)) && it > 30) break;
    const cen = x0.map((_, j) => pts.slice(0, n).reduce((s, p) => s + p.x[j], 0) / n), mk = (t: number) => { const x = cen.map((c, j) => c + t * (pts[n].x[j] - c)); return { x, f: f(x) }; }, r = mk(-1);
    if (r.f < pts[0].f) { const e = mk(-2); pts[n] = e.f < r.f ? e : r; } else if (r.f < pts[n - 1].f) pts[n] = r; else { const c = r.f < pts[n].f ? mk(-0.5) : mk(0.5); if (c.f < Math.min(r.f, pts[n].f)) pts[n] = c; else pts = pts.map((p, i) => (i === 0 ? p : (() => { const x = p.x.map((v, j) => pts[0].x[j] + 0.5 * (v - pts[0].x[j])); return { x, f: f(x) }; })())); }
  }
  pts.sort((a, b) => a.f - b.f); return pts[0];
}
const lambda = (th: number[], re: ReStructure): Mat => (re === 'int' ? [[Math.abs(th[0])]] : re === 'diag' ? [[Math.abs(th[0]), 0, 0], [0, Math.abs(th[1]), 0], [0, 0, Math.abs(th[2])]] : [[Math.abs(th[0]), 0, 0], [th[1], Math.abs(th[2]), 0], [th[3], th[4], Math.abs(th[5])]]);
function profile(S: Sub[], Lam: Mat, p: number, n: number, reml: boolean) {
  const XVX: Mat = Array.from({ length: p }, () => new Array(p).fill(0)), XVy = new Array(p).fill(0); let yVy = 0, logM = 0;
  for (const s of S) {
    const q = Lam.length, ZL = s.Z.map((r) => Lam[0].map((_, j) => r.reduce((a, v, k) => a + v * Lam[k][j], 0))), ZLt = tr(ZL), A = mul(ZLt, ZL), Mm = A.map((r, i) => r.map((v, j) => v + (i === j ? 1 : 0)));
    let Mi: Mat; try { Mi = inv(Mm); } catch { return null; }
    const Xt = tr(s.X), XZL = mul(Xt, ZL), ZLX = tr(XZL), ZLy = ZLt.map((r) => r.reduce((a, v, k) => a + v * s.y[k], 0)), XZLMi = mul(XZL, Mi);
    const xx = mul(Xt, s.X), xy = Xt.map((r) => r.reduce((a, v, k) => a + v * s.y[k], 0));
    for (let a = 0; a < p; a++) { for (let b = 0; b < p; b++) XVX[a][b] += xx[a][b] - XZLMi[a].reduce((t, v, k) => t + v * ZLX[k][b], 0); XVy[a] += xy[a] - XZLMi[a].reduce((t, v, k) => t + v * ZLy[k], 0); }
    const yy = s.y.reduce((a, v) => a + v * v, 0), yZL = ZLy, yMy = Mi.reduce((a, r, i) => a + yZL[i] * r.reduce((t, v, j) => t + v * yZL[j], 0), 0);
    yVy += yy - yMy; logM += Math.log(Mm.length === 1 ? Mm[0][0] : det(Mm)); void q;
  }
  let Ci: Mat; try { Ci = inv(XVX); } catch { return null; }
  const beta = Ci.map((r) => r.reduce((a, v, j) => a + v * XVy[j], 0)), rss = yVy - beta.reduce((a, v, j) => a + v * XVy[j], 0);
  if (!(rss > 0)) return null;
  const sigma2 = reml ? rss / (n - p) : rss / n, ldX = Math.log(det(XVX));
  const dev = reml ? (n - p) * (Math.log(TWO_PI * sigma2) + 1) + logM + ldX : n * (Math.log(TWO_PI * sigma2) + 1) + logM;
  return { crit: dev, beta, sigma2, Ci, rss };
}
function det(A: Mat): number { const n = A.length, M = A.map((r) => r.slice()); let d = 1; for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; if (Math.abs(M[p][c]) < 1e-300) return 0; if (p !== c) { [M[c], M[p]] = [M[p], M[c]]; d = -d; } d *= M[c][c]; for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let j = c; j < n; j++) M[r][j] -= f * M[c][j]; } } return d; }

/** Fit the mixed-effects cosinor by (restricted) maximum likelihood. `groupLevel` adds a fixed group effect on MESOR, cos and sin (second group vs first). */
export function fitMixed(d: Data, period: number, o: { re: ReStructure; method?: 'ml' | 'reml'; level?: number; groupCompare?: [string, string] | null } = { re: 'int' }): Mixed {
  if (!(period > 0)) throw new Error('The period must be above 0.');
  const method = o.method ?? 'ml', level = o.level ?? 0.95, reml = method === 'reml', re = o.re;
  const gc = o.groupCompare ?? null;
  const keepSub = d.labels.map((_, i) => (!gc || d.group[i] === gc[0] || d.group[i] === gc[1]) ? i : -1);
  const subs: Sub[] = [], labels: string[] = [], notes: string[] = [];
  keepSub.forEach((i) => {
    if (i < 0) return; const ix = d.subj.map((s, k) => (s === i ? k : -1)).filter((k) => k >= 0); if (ix.length < 3) { notes.push(`${d.labels[i]} has fewer than 3 values and was left out.`); return; }
    const t = ix.map((k) => d.t[k]), D3 = design(t, period), isB = gc && d.group[i] === gc[1] ? 1 : 0;
    subs.push({ X: gc ? D3.map((r) => [...r, isB, isB * r[1], isB * r[2]]) : D3, Z: re === 'int' ? D3.map(() => [1]) : D3, y: ix.map((k) => d.y[k]) }); labels.push(d.labels[i]);
  });
  const k = subs.length, n = subs.reduce((a, s) => a + s.y.length, 0), p = subs[0].X[0].length;
  if (k < 3) throw new Error('The mixed model needs at least 3 subjects with 3 or more values each.');
  const nth = re === 'int' ? 1 : re === 'diag' ? 3 : 6, sdy = Math.sqrt(subs.flatMap((s) => s.y).reduce((a, v, _, arr) => a + (v - arr.reduce((x, w) => x + w, 0) / arr.length) ** 2, 0) / (n - 1)) || 1;
  const obj = (t: number[]) => { const r = profile(subs, lambda(t, re), p, n, reml); return r ? r.crit : 1e300; };
  const base = re === 'int' ? [[1], [0.3], [3]] : re === 'diag' ? [[1, 0.3, 0.3], [0.3, 0.1, 0.1], [2, 1, 1]] : [[1, 0, 0.3, 0, 0, 0.3], [0.3, 0, 0.1, 0, 0, 0.1], [2, 0, 1, 0, 0, 1]];
  let best = { x: base[0], f: Infinity };
  for (const s of base) { const r = nelder(obj, s, s.map((v) => Math.max(0.1, Math.abs(v)) * 0.5)); if (r.f < best.f) best = r; }
  for (let i = 0; i < 8; i++) { const r = nelder(obj, best.x, best.x.map((v) => Math.max(0.02, Math.abs(v)) * 0.2)); const imp = best.f - r.f; if (r.f <= best.f) best = r; if (imp < 1e-11) break; }
  const Lam = lambda(best.x, re), pr = profile(subs, Lam, p, n, reml); if (!pr) throw new Error('The mixed model could not be fitted: the data are degenerate (for example every subject has the same times in one cycle fewer than needed).');
  const cov = pr.Ci.map((r) => r.map((v) => v * pr.sigma2)), se = cov.map((r, i) => Math.sqrt(r[i])), beta = pr.beta, q = Lam.length;
  const D = mul(Lam, tr(Lam)).map((r) => r.map((v) => v * pr.sigma2)), sd = D.map((r, i) => Math.sqrt(r[i]));
  const singular = sd.some((v) => v < 1e-6 * sdy);
  if (singular) notes.push('A random-effect variance is estimated at (nearly) zero: the subjects do not differ more than chance in that part. A simpler random-effects choice may suit the data.');
  // ML log-likelihood for the criterion (also for REML models: the REML value, flagged)
  const logLik = -pr.crit / 2, npar = p + nth + 1;
  const ML = reml ? profile(subs, Lam, p, n, false) : pr;
  const ll = ML ? -ML.crit / 2 : logLik;
  // BLUPs and fitted
  const blup: Mat = [], fitted: number[] = [], marginal: number[] = [];
  subs.forEach((s) => {
    const r = s.y.map((v, i) => v - s.X[i].reduce((a, x, j) => a + x * beta[j], 0)), ZL = s.Z.map((row) => Lam[0].map((_, j) => row.reduce((a, v, kk) => a + v * Lam[kk][j], 0))), ZLt = tr(ZL), A = mul(ZLt, ZL), Mm = A.map((row, i) => row.map((v, j) => v + (i === j ? 1 : 0))), Mi = inv(Mm);
    const ZLr = ZLt.map((row) => row.reduce((a, v, kk) => a + v * r[kk], 0)), u = Mi.map((row) => row.reduce((a, v, j) => a + v * ZLr[j], 0)), bi = Lam.map((row) => row.reduce((a, v, j) => a + v * u[j], 0));
    blup.push(bi); s.X.forEach((x, i) => { const m = x.reduce((a, v, j) => a + v * beta[j], 0); marginal.push(m); fitted.push(m + s.Z[i].reduce((a, v, j) => a + v * bi[j], 0)); });
  });
  const names = ['MESOR', 'cos(ωt)', 'sin(ωt)', ...(gc ? [`MESOR: ${gc[1]} minus ${gc[0]}`, `cos: ${gc[1]} minus ${gc[0]}`, `sin: ${gc[1]} minus ${gc[0]}`] : [])];
  const z = beta.map((b, j) => b / se[j]), pz = z.map((v) => 2 * (1 - normCdfSafe(Math.abs(v))));
  const c2: Mat = [[cov[1][1], cov[1][2]], [cov[2][1], cov[2][2]]], c0 = [beta[1], beta[2]], Ci2 = inv(c2), wald = c0[0] * (Ci2[0][0] * c0[0] + Ci2[0][1] * c0[1]) + c0[1] * (Ci2[1][0] * c0[0] + Ci2[1][1] * c0[1]);
  const chi2crit = fInv(level, 2, 1e9) * 2, reg = region(c0, c2, chi2crit, period), A = Math.hypot(beta[1], beta[2]), peak = wrap((Math.atan2(beta[2], beta[1]) / TWO_PI) * period, period);
  // likelihood ratio test for the rhythm: drop the fixed cos and sin (and group terms)
  let lrt = NaN, lrtP = NaN;
  try {
    const sub0 = subs.map((s) => ({ ...s, X: s.X.map((r) => [r[0], ...(gc ? [r[3]] : [])]) })), p0 = sub0[0].X[0].length;
    const o0 = (t: number[]) => { const r = profile(sub0, lambda(t, re), p0, n, false); return r ? r.crit : 1e300; };
    let b0 = { x: best.x, f: Infinity }; for (const s of [best.x, ...base]) { const r = nelder(o0, s, s.map((v) => Math.max(0.1, Math.abs(v)) * 0.4)); if (r.f < b0.f) b0 = r; } for (let i = 0; i < 4; i++) { const r = nelder(o0, b0.x, b0.x.map((v) => Math.max(0.02, Math.abs(v)) * 0.2)); if (r.f <= b0.f) b0 = r; }
    lrt = Math.max(0, b0.f - (ML ? ML.crit : pr.crit)); lrtP = chi2Sf(lrt, 2);
  } catch { /* leave NaN */ }
  const iccMesor = D[0][0] / (D[0][0] + pr.sigma2);
  void q;
  return { method, re, n, k, names, beta, se, z, p: pz, cov, sigma2: pr.sigma2, D, reNames: re === 'int' ? ['MESOR'] : ['MESOR', 'cos', 'sin'], sd, logLik: ll, aic: -2 * ll + 2 * npar, bic: -2 * ll + Math.log(n) * npar, npar, mesor: beta[0], amp: A, peak, acroDeg: -(360 * peak) / period, reg, wald, waldP: chi2Sf(wald, 2), lrt, lrtP, blup, labels, singular, notes, period, level, fitted, marginal, iccMesor };
}
import { normCdf } from './distributions.ts';
const normCdfSafe = normCdf;
void normPpf;

// ---------- summary input: one row per time point with a mean and its SEM (or SD and n) ----------
// Weighted least squares of the cosinor on the means, weights 1 / SEM^2. A digitised figure gives exactly this kind of data.
// 'scaled' multiplies the covariance by the weighted residual mean square (as R lm with weights): the SEMs only set the relative weights.
// 'exact' trusts the SEMs as the true standard errors of the means: covariance (X'WX)^-1, chi-square based region and normal tests.
export type SummaryRow = { t: number; mean: number; se: number };
export type SummaryFit = {
  m: number; df: number; basis: 'scaled' | 'exact'; mesor: number; mesorSe: number; mesorLo: number; mesorHi: number; beta: number; gamma: number; amp: number; ampSe: number; peak: number; acroDeg: number;
  reg: Region; cov: Mat; stat: number; statDf: string; p: number; r2: number; chi2Resid: number; residP: number; sigma: number; fitted: number[]; resid: number[]; level: number; period: number; notes: string[];
};
export function readSummary(rows: string[][], c: { time: number; mean: number; spread: number; n: number }, spreadIs: 'sem' | 'sd', unit: Unit = 'hours', nConst = NaN): { rows: SummaryRow[]; dropped: number } {
  const need = [c.time, c.mean, c.spread, ...(c.n >= 0 ? [c.n] : [])], keep = rows.filter((r) => need.every((j) => !isMissing(r[j] ?? ''))), out: SummaryRow[] = [];
  for (const r of keep) {
    const t = num(r[c.time]), mean = num(r[c.mean]), sp = num(r[c.spread]), n = c.n >= 0 ? num(r[c.n]) : nConst;
    if (![t, mean, sp].every(Number.isFinite)) throw new Error('The time, mean and SEM (or SD) columns must be numbers.');
    if (!(sp > 0)) throw new Error('Every SEM or SD must be above 0 (a zero cannot be turned into a weight). Check the spread column.');
    if (spreadIs === 'sd' && !(n >= 1)) throw new Error('With SD you must also give n (a column, or one number for all time points) so the SEM can be worked out.');
    out.push({ t: t * UNIT_H[unit], mean, se: spreadIs === 'sd' ? sp / Math.sqrt(n) : sp });
  }
  return { rows: out, dropped: rows.length - keep.length };
}
export function fitSummary(rows: SummaryRow[], period: number, o: { basis?: 'scaled' | 'exact'; level?: number } = {}): SummaryFit {
  if (!(period > 0)) throw new Error('The period must be above 0.');
  const m = rows.length, basis = o.basis ?? 'scaled', level = o.level ?? 0.95, notes: string[] = [];
  if (m < 4) throw new Error(`Only ${m} time points. A cosinor has 3 parameters, so it needs at least 4 points (and a few more to say anything about the fit).`);
  const X = design(rows.map((r) => r.t), period), w = rows.map((r) => 1 / (r.se * r.se)), sw = w.map(Math.sqrt);
  let f: ReturnType<typeof lstsq>; try { f = lstsq(X.map((r, i) => r.map((v) => v * sw[i])), rows.map((r, i) => r.mean * sw[i])); } catch { throw new Error('The times do not allow a cosine fit (they fall on too few points of the cycle).'); }
  const [M, b, g] = f.beta, df = m - 3, chi2Resid = f.resid.reduce((s, v) => s + v * v, 0), s2 = chi2Resid / df, scale = basis === 'scaled' ? s2 : 1;
  const cov: Mat = f.XtXi.map((r) => r.map((v) => v * scale)), fitted = X.map((r) => r[0] * M + r[1] * b + r[2] * g), resid = rows.map((r, i) => r.mean - fitted[i]);
  const c2: Mat = [[cov[1][1], cov[1][2]], [cov[2][1], cov[2][2]]], A = Math.hypot(b, g), u = A > 0 ? [b / A, g / A] : [1, 0], ampSe = Math.sqrt(u[0] * u[0] * c2[0][0] + 2 * u[0] * u[1] * c2[0][1] + u[1] * u[1] * c2[1][1]);
  const r2c = basis === 'scaled' ? 2 * fInv(level, 2, df) : fInv(level, 2, 1e9) * 2, reg = region([b, g], c2, r2c, period), se = Math.sqrt(cov[0][0]);
  const tc = basis === 'scaled' ? tInv(1 - (1 - level) / 2, df) : Math.abs(normPpf(1 - (1 - level) / 2));
  const Ci = inv(c2), W = b * (Ci[0][0] * b + Ci[0][1] * g) + g * (Ci[1][0] * b + Ci[1][1] * g), peak = wrap((Math.atan2(g, b) / TWO_PI) * period, period);
  const stat = basis === 'scaled' ? W / 2 : W, p = basis === 'scaled' ? fSf(stat, 2, df) : chi2Sf(W, 2);
  const swSum = w.reduce((s, v) => s + v, 0), mw = rows.reduce((s, r, i) => s + w[i] * r.mean, 0) / swSum, tss = rows.reduce((s, r, i) => s + w[i] * (r.mean - mw) ** 2, 0);
  if (basis === 'exact' && chi2Resid > 0) notes.push('');
  const residP = chi2Sf(chi2Resid, df);
  if (basis === 'exact' && residP < 0.05) notes.push('The cosine does not fit the means as closely as the reported SEMs say it should (the weighted residual chi-square is large). The intervals from the SEMs may be too narrow; "relative weights" is safer.');
  if (basis === 'scaled' && residP > 0.95) notes.push('The means sit closer to the cosine than their SEMs would allow; the reported SEMs may be too large (or were smoothed).');
  return { m, df, basis, mesor: M, mesorSe: se, mesorLo: M - tc * se, mesorHi: M + tc * se, beta: b, gamma: g, amp: A, ampSe, peak, acroDeg: -(360 * peak) / period, reg, cov, stat, statDf: basis === 'scaled' ? `2, ${df}` : '2', p, r2: tss > 0 ? 1 - chi2Resid / tss : NaN, chi2Resid, residP, sigma: Math.sqrt(s2), fitted, resid, level, period, notes: notes.filter(Boolean) };
}

// ---------- example ----------
export const EXAMPLE = (() => {
  // Made-up body-temperature-like data: 12 subjects (two groups), 3 days, 6 readings a day at jittered times. Deterministic.
  let s = 4242; const u = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296), nrm = () => Math.sqrt(-2 * Math.log(u() + 1e-12)) * Math.cos(TWO_PI * u());
  const rows = ['subject,hour,temp,group'];
  for (let i = 1; i <= 12; i++) {
    const grp = i <= 6 ? 'Day shift' : 'Night shift', M = 36.8 + 0.12 * nrm(), A = (grp === 'Day shift' ? 0.45 : 0.3) * (1 + 0.15 * nrm()), pk = (grp === 'Day shift' ? 17 : 21) + 1.2 * nrm();
    for (let d = 0; d < 3; d++) for (let j = 0; j < 6; j++) { const t = d * 24 + j * 4 + 2 * u(); rows.push(`S${i},${t.toFixed(1)},${(M + A * Math.cos((TWO_PI * (t - pk)) / 24) + 0.15 * nrm()).toFixed(2)},${grp}`); }
  }
  return rows.join('\n');
})();

export const EXAMPLE_SUMMARY = (() => {
  // Made-up summary of a hormone-like rhythm digitised from a figure: 8 time points, mean, SEM, n. Deterministic.
  const rows = ['hour,mean,sem,n'], pk = 15, M = 52, A = 18; let s = 99; const u = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 8; i++) { const t = i * 3, se = 2.2 + 0.4 * u(); rows.push(`${t},${(M + A * Math.cos((TWO_PI * (t - pk)) / 24) + (u() - 0.5) * 2 * se).toFixed(1)},${se.toFixed(1)},10`); }
  return rows.join('\n');
})();
