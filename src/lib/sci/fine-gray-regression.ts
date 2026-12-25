// Fine-Gray subdistribution hazard regression for competing risks, the job people open Stata stcrreg or R cmprsk::crr for.
// Plain TypeScript, no DOM. Method: Fine and Gray (1999), J Am Stat Assoc 94:496. People who had a competing event stay
// in the risk set after it, with the inverse-probability-of-censoring weight w_i(t) = G(t) / G(T_i); the partial
// likelihood is maximised by Newton-Raphson (halving the step if the likelihood falls); the variance is the robust
// sandwich A^-1 B A^-1 whose B adds the influence of estimating the censoring distribution G (as crr does).
import { normPpf, normCdf } from './distributions.ts';
import { chi2Sf } from './hyptest.ts';
import { inv } from './path-analysis.ts';
import { parseTable, num } from './num.ts';

type Mat = number[][];
const isMissing = (c: string) => c === '' || /^(na|nan|n\/a|null|none|-|\.|missing)$/i.test(c.trim());

// ---------- data ----------
export type Data = { time: number[]; status: number[]; x: Mat; names: string[]; causes: number[]; dropped: number; notes: string[]; levels: Record<string, string> };
export function tableFrom(text: string) { const t = parseTable(text); if (t.length < 2) throw new Error('Paste a table with a header row and some rows of data.'); return { head: t[0], rows: t.slice(1) }; }
/** Is every non-empty cell of column j a number? */
export function isNumericCol(rows: string[][], j: number) { const v = rows.map((r) => (r[j] ?? '').trim()).filter((s) => !isMissing(s)); return v.length > 0 && v.every((s) => Number.isFinite(num(s))); }
/** Read time, status and covariates. Text columns become 0/1 columns against their first level in alphabetical order. */
export function readData(rows: string[][], cols: { time: number; status: number; covs: number[]; heads: string[] }): Data {
  const keep: number[] = [];
  const need = [cols.time, cols.status, ...cols.covs];
  rows.forEach((r, i) => { if (need.every((j) => !isMissing(r[j] ?? ''))) keep.push(i); });
  const dropped = rows.length - keep.length, notes: string[] = [], levels: Record<string, string> = {};
  const time = keep.map((i) => num(rows[i][cols.time])), status = keep.map((i) => { const s = rows[i][cols.status].trim(); return /^(censored|cens|c)$/i.test(s) ? 0 : num(s); });
  if (time.some((t) => !Number.isFinite(t))) throw new Error('The time column has a value that is not a number.');
  if (time.some((t) => t < 0)) throw new Error('Times cannot be negative.');
  if (status.some((s) => !Number.isFinite(s) || s < 0 || s !== Math.round(s))) throw new Error('Status must be 0 (censored) or a whole number 1, 2, 3 ... for the type of event.');
  if (time.length < 10) throw new Error('Need at least 10 rows with a time and a status.');
  const causes = [...new Set(status.filter((s) => s > 0))].sort((a, b) => a - b);
  if (!causes.length) throw new Error('No row has an event: every status is 0 (censored).');
  if (causes.length > 8) throw new Error('More than 8 event types. Status should be 0 for censored and 1, 2, 3 ... for the type of event.');
  const names: string[] = [], colsOut: number[][] = [];
  cols.covs.forEach((j, k) => {
    const raw = keep.map((i) => rows[i][j].trim());
    if (raw.every((s) => Number.isFinite(num(s)))) { names.push(cols.heads[k]); colsOut.push(raw.map(num)); return; }
    const lv = [...new Set(raw)].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    if (lv.length > 8) throw new Error(`Column "${cols.heads[k]}" has ${lv.length} different text values. Use a numeric column or a column with at most 8 groups.`);
    levels[cols.heads[k]] = lv[0];
    notes.push(`"${cols.heads[k]}" is text: ${lv.slice(1).join(', ')} compared with ${lv[0]}.`);
    for (const l of lv.slice(1)) { names.push(`${cols.heads[k]}=${l}`); colsOut.push(raw.map((s) => (s === l ? 1 : 0))); }
  });
  const x = time.map((_, i) => colsOut.map((c) => c[i]));
  return { time, status, x, names, causes, dropped, notes, levels };
}

// ---------- censoring distribution ----------
/** Kaplan-Meier of the censoring times (a censoring is the "event"). Returns step times, G after the step, and G just before. */
function censKm(time: number[], status: number[]) {
  const ts = [...new Set(time)].sort((a, b) => a - b), idx = new Map(ts.map((t, i) => [t, i])), cnt = ts.map(() => 0), cen = ts.map(() => 0);
  time.forEach((t, i) => { const k = idx.get(t)!; cnt[k]++; if (status[i] === 0) cen[k]++; });
  let n = time.length, G = 1; const after: number[] = [], before: number[] = [], atRisk: number[] = [];
  ts.forEach((_, k) => { before.push(G); atRisk.push(n); G *= 1 - cen[k] / n; after.push(G); n -= cnt[k]; });
  return { ts, after, before, atRisk, cen, idx };
}

// ---------- the fit ----------
export type Coef = { name: string; est: number; se: number; z: number; p: number; hr: number; lo: number; hi: number };
export type Fit = {
  coefs: Coef[]; b: number[]; V: Mat; Vmodel: Mat; loglik: number; loglik0: number; lr: number; lrP: number; wald: number; waldP: number; score: number; scoreP: number; df: number;
  iterations: number; converged: boolean; n: number; nEvents: number; nCompeting: number; nCensored: number; conf: number;
  uft: number[]; dLam: number[]; Lam: number[]; res: Mat; resTime: number[]; ph: PhTest[]; warnings: string[];
};
export type PhTest = { name: string; r: number; stat: number; p: number };

type Pre = { n: number; p: number; x: Mat; time: number[]; comp: boolean[]; isEv: boolean[]; uft: number[]; dj: number[]; Gj: number[]; Gi: number[]; evIdx: number[][] };
/** The pieces that do not depend on the coefficients. */
function prepare(time: number[], status: number[], x: Mat, cause: number): { pre: Pre; km: ReturnType<typeof censKm> } {
  const n = time.length, p = x[0]?.length ?? 0, km = censKm(time, status);
  const isEv = status.map((s) => s === cause), comp = status.map((s) => s !== 0 && s !== cause);
  const uft = [...new Set(time.filter((_, i) => isEv[i]))].sort((a, b) => a - b), pos = new Map(uft.map((t, j) => [t, j]));
  const evIdx = uft.map(() => [] as number[]);
  time.forEach((t, i) => { if (isEv[i]) evIdx[pos.get(t)!].push(i); });
  // crr uses the left-limit of G at each failure time and at each competing event time
  const Gat = (t: number) => { const k = km.idx.get(t); if (k !== undefined) return km.before[k]; let lo = -1; for (let i = 0; i < km.ts.length && km.ts[i] < t; i++) lo = i; return lo < 0 ? 1 : km.after[lo]; };
  const Gj = uft.map(Gat), Gi = time.map((t, i) => (comp[i] ? Gat(t) : 1));
  return { pre: { n, p, x, time, comp, isEv, uft, dj: evIdx.map((a) => a.length), Gj, Gi, evIdx }, km };
}
/** Weighted risk-set sums at every failure time: S0 (scalar), S1 (p), S2 (p x p, optional). */
function sums(pre: Pre, b: number[], second: boolean) {
  const { n, p, x, time, comp, uft, Gj, Gi } = pre, m = uft.length;
  const lp = x.map((r) => r.reduce((s, v, k) => s + v * b[k], 0)), mx = Math.max(...lp), e = lp.map((v) => Math.exp(v - mx));
  const S0 = new Array(m).fill(0), S1: Mat = Array.from({ length: m }, () => new Array(p).fill(0)), S2: Mat[] = second ? Array.from({ length: m }, () => Array.from({ length: p }, () => new Array(p).fill(0))) : [];
  for (let j = 0; j < m; j++) {
    const t = uft[j];
    for (let i = 0; i < n; i++) {
      let w: number;
      if (time[i] >= t) w = 1; else if (comp[i]) w = Gi[i] > 0 ? Gj[j] / Gi[i] : 0; else continue;
      const we = w * e[i]; S0[j] += we;
      for (let k = 0; k < p; k++) { const v = we * x[i][k]; S1[j][k] += v; if (second) for (let l = 0; l <= k; l++) S2[j][k][l] += v * x[i][l]; }
    }
  }
  return { S0, S1, S2, shift: mx, lp };
}
/** Log pseudo-likelihood, score and information at b. */
function lik(pre: Pre, b: number[], x: Mat) {
  const { p, uft, dj, evIdx } = pre, s = sums(pre, b, true);
  let ll = 0; const U = new Array(p).fill(0), I: Mat = Array.from({ length: p }, () => new Array(p).fill(0));
  uft.forEach((_, j) => {
    const d = dj[j], S0 = s.S0[j];
    for (const i of evIdx[j]) ll += x[i].reduce((a, v, k) => a + v * b[k], 0);
    ll -= d * (Math.log(S0) + s.shift);
    for (let k = 0; k < p; k++) {
      const ek = s.S1[j][k] / S0; U[k] -= d * ek;
      for (const i of evIdx[j]) U[k] += x[i][k];
      for (let l = 0; l <= k; l++) { const v = d * (s.S2[j][k][l] / S0 - ek * (s.S1[j][l] / S0)); I[k][l] += v; if (l !== k) I[l][k] += v; }
    }
  });
  return { ll, U, I, s };
}

export function fineGray(time: number[], status: number[], x: Mat, names: string[], cause: number, conf = 0.95): Fit {
  const n = time.length, p = x[0]?.length ?? 0, warnings: string[] = [];
  if (p < 1) throw new Error('Choose at least one covariate.');
  const { pre, km } = prepare(time, status, x, cause), m = pre.uft.length;
  const nEv = pre.isEv.filter(Boolean).length, nComp = pre.comp.filter(Boolean).length, nCens = status.filter((s) => s === 0).length;
  if (nEv < 3) throw new Error('Fewer than 3 events of the chosen cause: too few to fit a model.');
  if (nEv < 10 * p) warnings.push(`Only ${nEv} events for ${p} covariate${p === 1 ? '' : 's'}: fewer than about 10 events per covariate, so estimates may be unstable.`);
  // ---- Newton-Raphson ----
  let b = new Array(p).fill(0), cur = lik(pre, b, x); const ll0 = cur.ll, U0 = cur.U.slice(), I0 = cur.I.map((r) => r.slice());
  let iter = 0, converged = false;
  for (; iter < 50; iter++) {
    let step: number[];
    try { step = matVec(inv(cur.I), cur.U); } catch { throw new Error('The information matrix cannot be inverted: a covariate is constant, or two covariates are copies of each other.'); }
    if (step.some((v) => !Number.isFinite(v))) throw new Error('The information matrix cannot be inverted: a covariate is constant, or two covariates are copies of each other.');
    let h = 1, nxt = cur, bn = b;
    for (let k = 0; k < 20; k++) { bn = b.map((v, i) => v + h * step[i]); nxt = lik(pre, bn, x); if (Number.isFinite(nxt.ll) && nxt.ll >= cur.ll - 1e-10) break; h /= 2; }
    const dmax = Math.max(...bn.map((v, i) => Math.abs(v - b[i])));
    const dl = Math.abs(nxt.ll - cur.ll);
    b = bn; cur = nxt;
    if (dmax < 1e-10 || dl < 1e-12 * (1 + Math.abs(cur.ll))) { converged = true; iter++; break; }
  }
  if (!converged) warnings.push('The fit did not settle in 50 steps; one covariate may separate the events perfectly. Treat the numbers with care.');
  if (b.some((v) => Math.abs(v) > 20)) warnings.push('A coefficient is very large (more than 20 on the log scale): the data may separate the groups perfectly.');
  const Vmodel = inv(cur.I);
  // ---- baseline subdistribution hazard (Breslow type) ----
  const s = cur.s, e_ = (j: number) => s.S1[j].map((v) => v / s.S0[j]);
  const dLam = pre.uft.map((_, j) => pre.dj[j] / (s.S0[j] * Math.exp(s.shift)));
  // note: S0 above was computed from exp(lp - shift); true S0 = S0 * exp(shift)
  const Lam: number[] = []; dLam.reduce((a, v, j) => (Lam[j] = a + v), 0);
  // ---- robust variance ----
  const { time: T } = pre, lp = s.lp, ex = lp.map((v) => Math.exp(v)), eb = pre.uft.map((_, j) => e_(j));
  const eta: Mat = Array.from({ length: n }, () => new Array(p).fill(0));
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    let w: number;
    if (T[i] >= pre.uft[j]) w = 1; else if (pre.comp[i]) w = pre.Gi[i] > 0 ? pre.Gj[j] / pre.Gi[i] : 0; else continue;
    const c = w * ex[i] * dLam[j];
    for (let k = 0; k < p; k++) eta[i][k] -= c * (x[i][k] - eb[j][k]);
  }
  for (let j = 0; j < m; j++) for (const i of pre.evIdx[j]) for (let k = 0; k < p; k++) eta[i][k] += x[i][k] - eb[j][k];
  // influence of the censoring distribution
  const censT = km.ts.map((_, k) => k).filter((k) => km.cen[k] > 0);
  // h(v) = q(v) / n_v at censoring times v, q(v) = sum over competing j with T_j < v of sum over failure times t >= v of
  //        (x_j - ebar(t)) exp(x_j b) G(t)/G(T_j) dLambda(t)
  const compSorted = [...Array(n).keys()].filter((i) => pre.comp[i]).sort((a, b2) => T[a] - T[b2]);
  const hv: number[][] = [];
  { // suffix sums over failure times of dLam*Gj and dLam*Gj*ebar
    const H1 = new Array(m + 1).fill(0), H2: Mat = Array.from({ length: m + 1 }, () => new Array(p).fill(0));
    for (let j = m - 1; j >= 0; j--) { H1[j] = H1[j + 1] + dLam[j] * pre.Gj[j]; for (let k = 0; k < p; k++) H2[j][k] = H2[j + 1][k] + dLam[j] * pre.Gj[j] * eb[j][k]; }
    let ci = 0; const C0 = { v: 0 }, C1 = new Array(p).fill(0);
    for (const kv of censT) {
      const v = km.ts[kv];
      while (ci < compSorted.length && T[compSorted[ci]] < v) { const i = compSorted[ci++]; const f = ex[i] / pre.Gi[i]; C0.v += f; for (let k = 0; k < p; k++) C1[k] += f * x[i][k]; }
      let j0 = 0; while (j0 < m && pre.uft[j0] < v) j0++;
      hv.push(C1.map((c1, k) => (c1 * H1[j0] - C0.v * H2[j0][k]) / km.atRisk[kv]));
    }
  }
  // psi_i = I(i censored) h(X_i) - sum over censoring times v <= X_i of h(v) dLamC(v)
  const cumH: Mat = []; { const acc = new Array(p).fill(0); censT.forEach((kv, q) => { for (let k = 0; k < p; k++) acc[k] += hv[q][k] * (km.cen[kv] / km.atRisk[kv]); cumH.push(acc.slice()); }); }
  const qOf = new Map(censT.map((kv, q) => [km.ts[kv], q]));
  const censPos = (t: number) => { let lo = -1; for (let q = 0; q < censT.length && km.ts[censT[q]] <= t; q++) lo = q; return lo; };
  for (let i = 0; i < n; i++) {
    const q = censPos(T[i]);
    for (let k = 0; k < p; k++) { if (q >= 0) eta[i][k] -= cumH[q][k]; if (status[i] === 0) eta[i][k] += hv[qOf.get(T[i])!][k]; }
  }
  const B: Mat = Array.from({ length: p }, () => new Array(p).fill(0));
  for (let i = 0; i < n; i++) for (let k = 0; k < p; k++) for (let l = 0; l < p; l++) B[k][l] += eta[i][k] * eta[i][l];
  const V = matMul(matMul(Vmodel, B), Vmodel);
  // ---- tests ----
  const z = normPpf(1 - (1 - conf) / 2);
  const coefs: Coef[] = b.map((est, k) => { const se = Math.sqrt(V[k][k]), zz = est / se; return { name: names[k], est, se, z: zz, p: 2 * (1 - normCdf(Math.abs(zz))), hr: Math.exp(est), lo: Math.exp(est - z * se), hi: Math.exp(est + z * se) }; });
  const Vi = inv(V), wald = quad(b, Vi), lr = 2 * (cur.ll - ll0), score = quad(U0, inv(I0));
  // ---- Schoenfeld-type residuals: at each failure time the mean covariate of those failing minus the weighted risk-set mean ----
  const res: Mat = pre.uft.map((_, j) => pre.evIdx[j].reduce((a, i) => a.map((v, k) => v + x[i][k] / pre.dj[j]), new Array(p).fill(0)).map((v, k) => v - eb[j][k]));
  const ph = phTests(pre.uft, pre.dj, res, Vmodel, names, b);
  return { coefs, b, V, Vmodel, loglik: cur.ll, loglik0: ll0, lr, lrP: chi2Sf(lr, p), wald, waldP: chi2Sf(wald, p), score, scoreP: chi2Sf(score, p), df: p, iterations: iter, converged, n, nEvents: nEv, nCompeting: nComp, nCensored: nCens, conf, uft: pre.uft, dLam, Lam, res, resTime: pre.uft, ph, warnings };
}

/** Correlation of each residual with the rank of the failure time (the classic quick look at proportional subdistribution hazards). */
function phTests(t: number[], dj: number[], res: Mat, _Vm: Mat, names: string[], _b: number[]): PhTest[] {
  const m = t.length, p = names.length, out: PhTest[] = [];
  // each failure time is repeated dj times, so ties and the number of events are respected
  const tr: number[] = [], rr: Mat = []; t.forEach((tt, j) => { for (let k = 0; k < dj[j]; k++) { tr.push(tt); rr.push(res[j]); } });
  const nn = tr.length;
  if (nn < 5) return names.map((name) => ({ name, r: NaN, stat: NaN, p: NaN }));
  const rank = ranks(tr);
  for (let k = 0; k < p; k++) {
    const y = rr.map((r) => r[k]), r = corr(rank, y), stat = Number.isFinite(r) ? nn * r * r : NaN;
    out.push({ name: names[k], r, stat, p: Number.isFinite(stat) ? chi2Sf(stat, 1) : NaN });
  }
  void m;
  return out;
}
function ranks(v: number[]): number[] { const idx = v.map((_, i) => i).sort((a, b) => v[a] - v[b]), r = new Array(v.length).fill(0); let i = 0; while (i < idx.length) { let j = i; while (j + 1 < idx.length && v[idx[j + 1]] === v[idx[i]]) j++; for (let k = i; k <= j; k++) r[idx[k]] = (i + j) / 2 + 1; i = j + 1; } return r; }
function corr(a: number[], b: number[]) { const n = a.length, ma = a.reduce((s, v) => s + v, 0) / n, mb = b.reduce((s, v) => s + v, 0) / n; let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; } return saa > 0 && sbb > 0 ? sab / Math.sqrt(saa * sbb) : NaN; }
const matVec = (A: Mat, v: number[]) => A.map((r) => r.reduce((s, a, k) => s + a * v[k], 0));
const matMul = (A: Mat, B: Mat) => A.map((r) => B[0].map((_, j) => r.reduce((s, a, k) => s + a * B[k][j], 0)));
const quad = (v: number[], M: Mat) => v.reduce((s, a, i) => s + a * M[i].reduce((t, m, j) => t + m * v[j], 0), 0);

// ---------- predictions ----------
export type Curve = { t: number[]; F: number[] };
/** Predicted cumulative incidence 1 - exp(-Lambda0(t) exp(x b)) at every failure time (a step curve). */
export function predictCif(fit: Fit, xs: number[]): Curve {
  const lp = xs.reduce((s, v, k) => s + v * fit.b[k], 0), ex = Math.exp(lp);
  return { t: fit.uft, F: fit.Lam.map((L) => 1 - Math.exp(-L * ex)) };
}
export function cifAt(c: Curve, t: number): number { let f = 0; for (let i = 0; i < c.t.length && c.t[i] <= t; i++) f = c.F[i]; return f; }

export const EXAMPLE = (() => {
  // Made-up trial: relapse (1) or death without relapse (2), by treatment and age. Deterministic pseudo-random numbers.
  let s = 20261208; const u = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  const rows = ['time,status,treatment,age'];
  for (let i = 0; i < 200; i++) {
    const trt = u() < 0.5 ? 1 : 0, age = Math.round(45 + 25 * u());
    const t1 = -Math.log(u()) / (0.02 * Math.exp(-1.0 * trt + 0.05 * (age - 60))), t2 = -Math.log(u()) / (0.008 * Math.exp(0.05 * (age - 60))), c = 8 + 40 * u();
    const t = Math.min(t1, t2, c), st = t === c ? 0 : t === t1 ? 1 : 2;
    rows.push(`${Math.max(0.1, Math.round(t * 10) / 10)},${st},${trt},${age}`);
  }
  return rows.join('\n');
})();
