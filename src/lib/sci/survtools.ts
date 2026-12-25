// Survival helpers for the breast cancer toolkit: hazard ratio to absolute risk, a censoring simulation, and
// Guyot's algorithm for rebuilding patient-level data from a published Kaplan-Meier curve. Plain maths, no DOM.
import { rng } from './cindex.ts';

// ---------- Hazard ratio to absolute risk ----------
/**
 * Under proportional hazards S1(t) = S0(t)^HR at every time (Cox 1972). Gives the treated group's survival, the
 * absolute difference and the number needed to treat at the time the control survival refers to.
 */
export function hrToAbsolute(s0: number, hr: number) {
  const s1 = s0 ** hr, diff = s1 - s0;
  return { s1, diff, risk0: 1 - s0, risk1: 1 - s1, nnt: diff === 0 ? Infinity : 1 / Math.abs(diff), rrr: s0 < 1 ? 1 - (1 - s1) / (1 - s0) : NaN };
}
/** The hazard ratio implied by two survival proportions at the same time, ln S1 / ln S0. */
export const impliedHr = (s0: number, s1: number) => Math.log(s1) / Math.log(s0);
/** Survival curve through S0 at time t0 if the hazard were constant (exponential), for drawing. */
export const expCurve = (s0: number, t0: number, hr: number, ts: number[]) => ts.map((t) => Math.exp((Math.log(s0) / t0) * hr * t));

// ---------- Censoring simulation ----------
export type SimInput = { n: number; median: number; accrual: number; followUp: number; dropout: number; seed: number };
export type SimPerson = { entry: number; t: number; e: 0 | 1; why: 'event' | 'end' | 'lost' };
/**
 * People join evenly over `accrual` time units and the study ends `followUp` after the last one joins. Event times
 * are exponential with the given median; people are also lost to follow-up at `dropout` per time unit.
 */
export function simulate(p: SimInput): SimPerson[] {
  const R = rng(p.seed), lam = Math.LN2 / p.median, out: SimPerson[] = [];
  const ex = (rate: number) => (rate > 0 ? -Math.log(1 - R()) / rate : Infinity);
  for (let i = 0; i < p.n; i++) {
    const entry = R() * p.accrual, ev = ex(lam), admin = p.accrual + p.followUp - entry, lost = ex(p.dropout);
    const t = Math.min(ev, admin, lost);
    out.push({ entry, t, e: t === ev ? 1 : 0, why: t === ev ? 'event' : t === admin ? 'end' : 'lost' });
  }
  return out;
}
/** Two common wrong ways to handle censoring, at time t. */
export function naive(people: SimPerson[], t: number) {
  const n = people.length, evBy = people.filter((x) => x.e && x.t <= t).length;
  // Censored people treated as if they never had the event: too optimistic.
  const asSurvivors = 1 - evBy / n;
  // Censored people left out altogether: too pessimistic.
  const kept = people.filter((x) => x.e || x.t > t);
  const dropped = kept.length ? 1 - evBy / kept.length : NaN;
  return { asSurvivors, dropped };
}

// ---------- Guyot et al. 2012 (BMC Med Res Methodol 12:9) ----------
export type Pt = { t: number; s: number };
export type RiskRow = { t: number; n: number };
export type GuyotResult = { times: number[]; events: (0 | 1)[]; d: number[]; cen: number[]; pts: Pt[]; warnings: string[] };

/** Clean digitised points: sorted by time, survival as a proportion, never rising, starting at (0, 1). */
export function cleanPoints(raw: Pt[]): Pt[] {
  let pts = raw.filter((p) => Number.isFinite(p.t) && Number.isFinite(p.s) && p.t >= 0).map((p) => ({ ...p }));
  if (pts.some((p) => p.s > 1.5)) pts = pts.map((p) => ({ t: p.t, s: p.s / 100 }));
  pts.sort((a, b) => a.t - b.t || b.s - a.s);
  pts = pts.map((p) => ({ t: p.t, s: Math.min(1, Math.max(0, p.s)) }));
  for (let i = 1; i < pts.length; i++) if (pts[i].s > pts[i - 1].s) pts[i].s = pts[i - 1].s;
  if (!pts.length || pts[0].t > 0) pts.unshift({ t: 0, s: 1 });
  else pts[0] = { t: 0, s: 1 };
  return pts;
}

/** Counts of evenly spread censoring times falling in each gap between digitised times (R's hist with right-closed bins). */
function spread(nc: number, a: number, b: number, breaks: number[]): number[] {
  const counts = Array(Math.max(0, breaks.length - 1)).fill(0);
  for (let j = 1; j <= nc; j++) {
    const c = a + (j * (b - a)) / (nc + 1);
    for (let k = 0; k < counts.length; k++) if ((k === 0 ? c >= breaks[0] : c > breaks[k]) && c <= breaks[k + 1]) { counts[k]++; break; }
  }
  return counts;
}

/** Rebuild individual times and events from digitised Kaplan-Meier points and the numbers-at-risk table. */
export function guyot(rawPts: Pt[], risk: RiskRow[]): GuyotResult {
  const warnings: string[] = [];
  const pts = cleanPoints(rawPts), tS = pts.map((p) => p.t), S = pts.map((p) => p.s), Nk = pts.length;
  const rt = [...risk].filter((r) => Number.isFinite(r.t) && Number.isFinite(r.n)).sort((a, b) => a.t - b.t);
  if (rt.length < 1 || rt[0].t !== 0) throw new Error('The numbers-at-risk table must start at time 0.');
  if (rt.some((r, i) => i && r.n > rt[i - 1].n)) throw new Error('The numbers at risk cannot go up over time.');
  // Each risk-table interval covers the digitised points from lower[i] to upper[i].
  const lower: number[] = [], nRisk = rt.map((r) => Math.round(r.n));
  for (const r of rt) { const k = tS.findIndex((t) => t >= r.t); lower.push(k < 0 ? Nk - 1 : k); }
  // Drop risk-table rows after the last digitised point.
  let nint = lower.length;
  while (nint > 1 && tS[Nk - 1] < rt[nint - 1].t) nint--;
  if (nint < lower.length) warnings.push('Risk-table times after the last digitised point were left out.');
  const upper = lower.slice(0, nint).map((_, i) => (i < nint - 1 ? lower[i + 1] - 1 : Nk - 1));
  for (let i = 0; i < nint - 1; i++) if (upper[i] < lower[i]) throw new Error(`No digitised points between ${rt[i].t} and ${rt[i + 1].t}: add points along the curve in every risk-table interval.`);

  const cen = Array(Nk).fill(0), d = Array(Nk).fill(0), KM = Array(Nk).fill(1), nHat = Array(Nk + 1).fill(nRisk[0] + 1);
  const nCensor = Array(nint).fill(0), lastI = Array(nint).fill(0);
  for (let i = 0; i < nint - 1; i++) {
    nCensor[i] = Math.round((nRisk[i] * S[lower[i + 1]]) / (S[lower[i]] || 1e-12) - nRisk[i + 1]);
    let guard = 0, last = lastI[i];
    while ((nHat[lower[i + 1]] > nRisk[i + 1] || (nHat[lower[i + 1]] < nRisk[i + 1] && nCensor[i] > 0)) && guard++ < 1000) {
      if (nCensor[i] <= 0) { for (let k = lower[i]; k <= upper[i]; k++) cen[k] = 0; nCensor[i] = 0; }
      else { const c = spread(nCensor[i], tS[lower[i]], tS[lower[i + 1]], tS.slice(lower[i], lower[i + 1] + 1)); for (let k = lower[i]; k <= upper[i]; k++) cen[k] = c[k - lower[i]]; }
      nHat[lower[i]] = nRisk[i];
      last = lastI[i];
      for (let k = lower[i]; k <= upper[i]; k++) {
        if (i === 0 && k === lower[i]) { d[k] = 0; KM[k] = 1; }
        else { d[k] = Math.round(nHat[k] * (1 - S[k] / KM[last])); KM[k] = KM[last] * (1 - d[k] / nHat[k]); }
        nHat[k + 1] = nHat[k] - d[k] - cen[k];
        if (d[k] !== 0) last = k;
      }
      nCensor[i] += nHat[lower[i + 1]] - nRisk[i + 1];
    }
    if (guard >= 1000) warnings.push(`The interval starting at ${rt[i].t} did not settle; check the points and numbers at risk there.`);
    if (nHat[lower[i + 1]] < nRisk[i + 1]) nRisk[i + 1] = nHat[lower[i + 1]];
    lastI[i + 1] = last;
  }
  // Last interval: censoring at the average rate of the earlier intervals.
  const L = nint - 1;
  if (nint > 1) {
    const span = tS[upper[L - 1]] - tS[lower[0]];
    nCensor[L] = Math.min(Math.round((nCensor.slice(0, L).reduce((a, b) => a + b, 0) * (tS[upper[L]] - tS[lower[L]])) / (span || 1)), nRisk[L]);
  }
  if (nCensor[L] > 0 && upper[L] > lower[L]) {
    const c = spread(nCensor[L], tS[lower[L]], tS[upper[L]], tS.slice(lower[L], upper[L] + 1));
    for (let k = lower[L]; k < upper[L]; k++) cen[k] = c[k - lower[L]];
  } else for (let k = lower[L]; k < upper[L]; k++) cen[k] = 0;
  nHat[lower[L]] = nRisk[L];
  let last = lastI[L];
  for (let k = lower[L]; k <= upper[L]; k++) {
    if (nint === 1 && k === 0) { d[k] = 0; KM[k] = 1; nHat[k + 1] = nHat[k] - cen[k]; continue; }
    d[k] = KM[last] !== 0 && nHat[k] > 0 ? Math.round(nHat[k] * (1 - S[k] / KM[last])) : 0;
    KM[k] = nHat[k] > 0 ? KM[last] * (1 - d[k] / nHat[k]) : KM[last];
    nHat[k + 1] = nHat[k] - d[k] - cen[k];
    if (nHat[k + 1] < 0) { nHat[k + 1] = 0; cen[k] = nHat[k] - d[k]; }
    if (d[k] !== 0) last = k;
  }
  // Individual records: events at the digitised times, censorings half-way to the next point, the rest at the end.
  const N = nRisk[0] === Math.round(rt[0].n) ? Math.round(rt[0].n) : nRisk[0];
  const times: number[] = [], events: (0 | 1)[] = [];
  for (let k = 0; k < Nk; k++) for (let j = 0; j < d[k] && times.length < N; j++) { times.push(tS[k]); events.push(1); }
  for (let k = 0; k < Nk - 1; k++) for (let j = 0; j < cen[k] && times.length < N; j++) { times.push((tS[k] + tS[k + 1]) / 2); events.push(0); }
  while (times.length < N) { times.push(tS[Nk - 1]); events.push(0); }
  return { times, events, d, cen, pts, warnings };
}
