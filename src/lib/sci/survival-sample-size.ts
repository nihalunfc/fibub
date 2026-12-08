// Sample size and power for time-to-event studies, the everyday jobs people open PASS or nQuery's survival module for.
// Plain TypeScript, no DOM. Events needed: Schoenfeld (1983) and Freedman (1982) for the log-rank test under proportional
// hazards; patients needed: events divided by the chance that a patient has the event during accrual plus follow-up, worked
// out from the control survival (exponential or piecewise exponential), uniform accrual, exponential loss to follow-up and an
// optional competing event. One-sample log-rank test against a standard population (Wu 2015, Finkelstein 2003 style).
import { normCdf, normPpf } from './distributions.ts';

// ---------- control hazard ----------
export type Piece = { from: number; rate: number };
/** Piecewise-constant hazard: pieces sorted by start time, the first starts at 0. */
export type Hazard = Piece[];
export const expHazard = (rate: number): Hazard => [{ from: 0, rate }];
export const rateFromMedian = (m: number) => Math.LN2 / m;
export const rateFromSurvival = (s: number, t: number) => -Math.log(s) / t;
/** Cumulative hazard H(t). */
export function cumHaz(h: Hazard, t: number): number {
  let H = 0;
  for (let i = 0; i < h.length; i++) { const a = h[i].from, b = i + 1 < h.length ? h[i + 1].from : Infinity; if (t <= a) break; H += h[i].rate * (Math.min(t, b) - a); }
  return H;
}
export const survAt = (h: Hazard, t: number) => Math.exp(-cumHaz(h, t));
export const hazAt = (h: Hazard, t: number) => { let r = h[0].rate; for (const p of h) if (t >= p.from) r = p.rate; return r; };
/** Read "start, rate" lines (or "start rate"). Returns pieces or throws a friendly error. */
export function parseHazard(text: string): Hazard {
  const out: Hazard = [];
  for (const line of text.split(/\n|;/).map((s) => s.trim()).filter(Boolean)) {
    const m = line.split(/[,\s]+/).map(Number);
    if (m.length < 2 || m.some((v) => !Number.isFinite(v))) throw new Error('Write each piece as "start time, hazard rate", one per line, for example 0, 0.05.');
    out.push({ from: m[0], rate: m[1] });
  }
  if (!out.length) throw new Error('Give at least one piece: "0, hazard rate".');
  out.sort((a, b) => a.from - b.from);
  if (out[0].from !== 0) throw new Error('The first piece must start at time 0.');
  if (out.some((p) => !(p.rate >= 0)) || out.some((p, i) => i && p.from === out[i - 1].from)) throw new Error('Hazard rates must be 0 or more and each start time different.');
  if (out.every((p) => p.rate === 0)) throw new Error('The control hazard is zero everywhere: nobody has the event.');
  return out;
}
export const scaleHazard = (h: Hazard, k: number): Hazard => h.map((p) => ({ from: p.from, rate: p.rate * k }));

// ---------- probabilities of an event ----------
/**
 * For one arm: with event hazard h (piecewise), exponential loss rate eta, extra competing hazard hc, people enter uniformly over
 * [0, A] and everyone is followed to time T (>= A). Returns the chance of the cause-of-interest event, the chance of any
 * event/loss, and E[H0(X)] (needed by the one-sample test) if `ref` is given.
 */
export function armProbs(h: Hazard, eta: number, hc: number, A: number, T: number, ref?: Hazard) {
  // chance for someone with follow-up length s: integral_0^s h(u) exp(-H(u) - (eta+hc) u) du, by Gauss-Legendre per piece
  const gl = [[-0.9061798459386640, 0.2369268850561891], [-0.5384693101056831, 0.4786286704993665], [0, 0.5688888888888889], [0.5384693101056831, 0.4786286704993665], [0.9061798459386640, 0.2369268850561891]];
  const cuts = [...h.map((p) => p.from), ...(ref ? ref.map((p) => p.from) : [])].filter((v) => v < T).sort((a, b) => a - b);
  const grid = [...new Set([0, ...cuts, T])].sort((a, b) => a - b);
  // cumulative integrals on a fine grid inside each piece so we can read F(s) for any s
  const ns = 240, ss: number[] = [0], ev: number[] = [0], hz: number[] = [0], any_: number[] = [0];
  const d = eta + hc;
  const f = (u: number) => hazAt(h, u) * Math.exp(-cumHaz(h, u) - d * u);
  const fz = (u: number) => (ref ? hazAt(ref, u) * Math.exp(-cumHaz(h, u) - d * u) : 0); // E[H0] = int h0(u) S(u) exp(-d u) du
  let acc = 0, acz = 0;
  for (let g = 0; g + 1 < grid.length; g++) {
    const a = grid[g], b = grid[g + 1], m = Math.max(4, Math.round(ns * (b - a) / T));
    for (let i = 0; i < m; i++) {
      const lo = a + (b - a) * i / m, hi = a + (b - a) * (i + 1) / m; let s1 = 0, s2 = 0;
      for (const [x, w] of gl) { const u = (lo + hi) / 2 + x * (hi - lo) / 2; s1 += w * f(u) * (hi - lo) / 2; s2 += w * fz(u) * (hi - lo) / 2; }
      acc += s1; acz += s2; ss.push(hi); ev.push(acc); hz.push(acz); any_.push(0);
    }
  }
  const at = (arr: number[], s: number) => { if (s <= 0) return 0; if (s >= ss[ss.length - 1]) return arr[arr.length - 1]; let lo = 0, hi = ss.length - 1; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (ss[mid] <= s) lo = mid; else hi = mid; } const t = (s - ss[lo]) / (ss[hi] - ss[lo]); return arr[lo] + t * (arr[hi] - arr[lo]); };
  // average over uniform entry at u in [0, A]: follow-up s = T - u
  let pEv = 0, pH = 0;
  if (A <= 0) { pEv = at(ev, T); pH = at(hz, T); } else {
    const m = 400; for (let i = 0; i < m; i++) { const u = (i + 0.5) * A / m; pEv += at(ev, T - u) / m; pH += at(hz, T - u) / m; }
  }
  return { pEvent: pEv, pHazard: pH };
}

// ---------- the two-group log-rank test ----------
export type Test = { alpha: number; sides: 1 | 2; power: number };
const zA = (alpha: number, sides: 1 | 2) => normPpf(1 - alpha / sides), zB = (power: number) => normPpf(power);
/** Schoenfeld: d = (z_a + z_b)^2 (1 + k)^2 / (k (ln HR - ln HR0)^2); k = treatment per control. HR0 = 1 for superiority. */
export function eventsSchoenfeld(hr: number, k: number, t: Test, hr0 = 1): number {
  const dl = Math.log(hr) - Math.log(hr0); return ((zA(t.alpha, t.sides) + zB(t.power)) ** 2 * (1 + k) ** 2) / (k * dl * dl);
}
/** Freedman: d = (z_a + z_b)^2 (1 + k HR)^2 / (k (1 - HR)^2). */
export function eventsFreedman(hr: number, k: number, t: Test): number {
  return ((zA(t.alpha, t.sides) + zB(t.power)) ** 2 * (1 + k * hr) ** 2) / (k * (1 - hr) ** 2);
}
/** Power of the log-rank test given d events (Schoenfeld form; the margin hr0 = 1 for superiority). */
export function powerFromEvents(d: number, hr: number, k: number, alpha: number, sides: 1 | 2, hr0 = 1): number {
  const dl = Math.abs(Math.log(hr) - Math.log(hr0)), delta = Math.sqrt((d * k) / (1 + k) ** 2) * dl, z = zA(alpha, sides);
  return normCdf(delta - z) + (sides === 2 ? normCdf(-delta - z) : 0);
}
export type Design = {
  hazard: Hazard; hr: number; k: number; alpha: number; sides: 1 | 2; power: number; method: 'schoenfeld' | 'freedman' | 'rubinstein' | 'lakatos';
  accrual: number; total: number; dropout: number; competing: number; margin: number;
  /** Lakatos only: hazard ratio by time since randomisation (pieces sorted, first at 0), e.g. 0,1 then 6,0.6 for an effect that starts after 6 months. Default: `hr` throughout. */
  hrPieces?: Piece[];
  /** Lakatos only: relative accrual rate by time since the start of recruitment (pieces from 0, up to `accrual`). Default: even. */
  accrualPieces?: Piece[];
};
export type Result = {
  events: number; eventsCeil: number; pControl: number; pTreat: number; pAvg: number; nTotal: number; nControl: number; nTreat: number; nTotalCeil: number;
  eventsNoCompeting: number; patientsNoCompeting: number; inflation: number; survControlEnd: number; survTreatEnd: number; medianControl: number; medianTreat: number;
  zsum: number; fraction: number;
};
const medianOf = (h: Hazard) => { let lo = 0, hi = 1; while (survAt(h, hi) > 0.5 && hi < 1e12) hi *= 2; if (survAt(h, hi) > 0.5) return Infinity; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (survAt(h, m) > 0.5) lo = m; else hi = m; } return (lo + hi) / 2; };
export function checkDesign(d: Design) {
  if (!(d.hr > 0) || (d.hrPieces ?? []).some((p) => !(p.rate > 0))) throw new Error('The hazard ratio must be above 0.');
  if (d.method === 'rubinstein' && d.hazard.length > 1) throw new Error('Rubinstein assumes one constant (exponential) hazard. Use a median, a rate or survival at one time, or choose Lakatos for piecewise hazards.');
  const flat = d.method === 'lakatos' && d.hrPieces?.length ? d.hrPieces.every((p) => Math.abs(Math.log(p.rate)) < 1e-9) : Math.abs(Math.log(d.hr)) < 1e-9;
  if (d.margin === 1 && flat) throw new Error('A hazard ratio of exactly 1 cannot be told from no difference with any number of patients. Pick a hazard ratio other than 1.');
  if (!(d.k > 0)) throw new Error('The allocation ratio must be above 0 (for example 1 for equal groups).');
  if (!(d.alpha > 0 && d.alpha < 1)) throw new Error('The significance level must be between 0 and 1.');
  if (!(d.power > 0 && d.power < 1)) throw new Error('The power must be between 0 and 1.');
  if (!(d.total > 0)) throw new Error('The total study time must be above 0.');
  if (!(d.accrual >= 0) || d.accrual > d.total) throw new Error('The accrual time must be between 0 and the total study time.');
  if (!(d.dropout >= 0) || !(d.competing >= 0)) throw new Error('Loss to follow-up and competing-event rates cannot be negative.');
  if (d.margin !== 1 && d.sides === 2) throw new Error('A margin on the hazard ratio is tested one-sided. Switch to one-sided.');
  if (d.margin !== 1 && (Math.log(d.hr) - Math.log(d.margin)) === 0) throw new Error('The assumed hazard ratio equals the margin: no sample size can show non-inferiority.');
  if (d.margin !== 1 && (d.margin > 1) !== (Math.log(d.hr) < Math.log(d.margin))) throw new Error('The assumed hazard ratio must lie on the better side of the margin (below a margin above 1).');
}
export function design(d: Design): Result {
  checkDesign(d);
  const t: Test = { alpha: d.alpha, sides: d.sides, power: d.power };
  if (d.method === 'lakatos') return designLakatos(d);
  const events = d.method === 'rubinstein' ? NaN : d.margin !== 1 ? eventsSchoenfeld(d.hr, d.k, t, d.margin) : d.method === 'freedman' ? eventsFreedman(d.hr, d.k, t) : eventsSchoenfeld(d.hr, d.k, t);
  const hT = scaleHazard(d.hazard, d.hr);
  const probs = (c: number) => ({ c: armProbs(d.hazard, d.dropout, c, d.accrual, d.total).pEvent, t: armProbs(hT, d.dropout, c, d.accrual, d.total).pEvent });
  const withC = probs(d.competing), noC = probs(0);
  const pAvg = (p: { c: number; t: number }) => (p.c + d.k * p.t) / (1 + d.k);
  let nTotal = events / pAvg(withC), nTot0 = events / pAvg(noC), ev = events;
  if (d.method === 'rubinstein') { nTotal = patientsRubinstein(d.hr, d.k, t, withC.c, withC.t, d.margin); nTot0 = patientsRubinstein(d.hr, d.k, t, noC.c, noC.t, d.margin); ev = nTotal * pAvg(withC); }
  const nC = nTotal / (1 + d.k), nT = (nTotal * d.k) / (1 + d.k);
  return {
    events: ev, eventsCeil: Math.ceil(ev), pControl: withC.c, pTreat: withC.t, pAvg: pAvg(withC), nTotal, nControl: nC, nTreat: nT, nTotalCeil: Math.ceil(Math.ceil(nC) + Math.ceil(nT)),
    eventsNoCompeting: d.method === 'rubinstein' ? nTot0 * pAvg(noC) : events, patientsNoCompeting: nTot0, inflation: nTotal / nTot0, survControlEnd: survAt(d.hazard, d.total), survTreatEnd: survAt(hT, d.total), medianControl: medianOf(d.hazard), medianTreat: medianOf(hT),
    zsum: zA(d.alpha, d.sides) + zB(d.power), fraction: pAvg(withC),
  };
}
/** Rubinstein, Gail and Santner (1981) for exponential survival: the variance of ln(hazard ratio) is 1/E_control + 1/E_new, with E the expected
 *  events of each arm, so N = (z_a + z_b)^2 (1 + k) (1 / (k p_new) + 1 / p_control) / (ln HR - ln HR0)^2, p = the chance of an event
 *  during accrual plus follow-up (with loss to follow-up). */
export function patientsRubinstein(hr: number, k: number, t: Test, pC: number, pT: number, hr0 = 1): number {
  const dl = Math.log(hr) - Math.log(hr0); return ((zA(t.alpha, t.sides) + zB(t.power)) ** 2 * (1 + k) * (1 / (k * pT) + 1 / pC)) / (dl * dl);
}

// ---------- Lakatos (1988) Markov model: non-proportional hazards, delayed effect, loss to follow-up, non-uniform accrual ----------
/** Hazard of the new arm: control hazard times the hazard ratio in force at each moment (pieces merged). */
export function mergeHazard(h: Hazard, hrs: Piece[]): Hazard {
  const cuts = [...new Set([...h.map((p) => p.from), ...hrs.map((p) => p.from)])].sort((a, b) => a - b), at = (ps: Piece[], t: number) => { let r = ps[0].rate; for (const p of ps) if (t >= p.from) r = p.rate; return r; };
  return cuts.map((c) => ({ from: c, rate: at(h, c) * at(hrs, c) }));
}
export function parsePieces(text: string, what: string): Piece[] {
  const out: Piece[] = [];
  for (const line of text.split(/\n|;/).map((x) => x.trim()).filter(Boolean)) {
    const m = line.split(/[,\s]+/).map(Number);
    if (m.length < 2 || m.some((v) => !Number.isFinite(v))) throw new Error(`Write each ${what} piece as "start time, value", one per line, for example 0, 1.`);
    out.push({ from: m[0], rate: m[1] });
  }
  out.sort((a, b) => a.from - b.from);
  if (out.length && out[0].from !== 0) throw new Error(`The first ${what} piece must start at time 0.`);
  if (out.some((p, i) => i && p.from === out[i - 1].from) || out.some((p) => !(p.rate >= 0))) throw new Error(`The ${what} pieces need different start times and values of 0 or more.`);
  return out;
}
/**
 * Lakatos: time is cut into small steps. A patient entering at step m is at risk in each arm with the survival implied by the arm's piecewise
 * hazard (by time since entry), the loss rate and any competing hazard. At each calendar step the two arms' at-risk numbers R and event counts D
 * are summed over all entry cohorts. The log-rank statistic then has mean sum(D_new - D s0) and variance sum(D s0 (1 - s0)), where s0 = HR0 rho / (1 + HR0 rho) is the
 * share of events in the new arm expected under the null (HR0 = 1, or the margin) and rho = R_new / R_control. Both scale with the number of patients N,
 * so N = (z_a + z_b)^2 V / U^2 per unit enrolled.
 */
export function lakatos(d: Design, steps = 1500) {
  const T = d.total, A = d.accrual, dt = T / steps, hC = d.hazard, hT = mergeHazard(d.hazard, d.hrPieces?.length ? d.hrPieces : [{ from: 0, rate: d.hr }]);
  const acc = d.accrualPieces?.length ? d.accrualPieces : [{ from: 0, rate: 1 }], accRate = (t: number) => { let r = acc[0].rate; for (const p of acc) if (t >= p.from) r = p.rate; return r; };
  const nA = A > 0 ? Math.ceil(A / dt - 1e-9) : 1, w: number[] = []; let wsum = 0;
  for (let m = 0; m < nA; m++) { const a = m * dt, b = Math.min((m + 1) * dt, A > 0 ? A : dt); let x = 0; if (A > 0) { const q = 8; for (let i = 0; i < q; i++) x += accRate(a + ((i + 0.5) * (b - a)) / q) * ((b - a) / q); } else x = 1; w.push(x); wsum += x; }
  if (!(wsum > 0)) throw new Error('The accrual pattern puts nobody into the study. Check the accrual pieces.');
  w.forEach((_, i) => (w[i] /= wsum));
  const exit = d.dropout + d.competing;
  const arm = (h: Hazard) => { const r = new Array(steps).fill(0), e = new Array(steps).fill(0); let at = 1; for (let i = 0; i < steps; i++) { const lam = (cumHaz(h, (i + 1) * dt) - cumHaz(h, i * dt)) / dt, nu = lam + exit; r[i] = at; if (nu > 0) { e[i] = (at * lam / nu) * (1 - Math.exp(-nu * dt)); at *= Math.exp(-nu * dt); } } return { r, e }; };
  const c = arm(hC), n = arm(hT), wc = 1 / (1 + d.k), wt = d.k / (1 + d.k);
  let U = 0, V = 0, E = 0, Ec = 0, Et = 0;
  for (let j = 0; j < steps; j++) {
    let Rc = 0, Rt = 0, Dc = 0, Dt = 0;
    for (let m = 0; m < nA && m <= j; m++) { Rc += w[m] * c.r[j - m]; Rt += w[m] * n.r[j - m]; Dc += w[m] * c.e[j - m]; Dt += w[m] * n.e[j - m]; }
    Dc *= wc; Dt *= wt; Rc *= wc; Rt *= wt; const D = Dc + Dt; if (!(D > 0) || !(Rc > 0)) continue;
    const rho = Rt / Rc, s0 = (d.margin * rho) / (1 + d.margin * rho);
    U += Dt - D * s0; V += D * s0 * (1 - s0); E += D; Ec += Dc; Et += Dt;
  }
  const zs = zA(d.alpha, d.sides) + zB(d.power), N = (zs * zs * V) / (U * U), z = zA(d.alpha, d.sides);
  return {
    nTotal: N, events: N * E, eventsPerPatient: E, pControl: Ec / wc, pTreat: Et / wt, mu: (N0: number) => (Math.abs(U) * Math.sqrt(N0)) / Math.sqrt(V),
    power: (N0: number) => { const mu = (Math.abs(U) * Math.sqrt(N0)) / Math.sqrt(V); return normCdf(mu - z) + (d.sides === 2 ? normCdf(-mu - z) : 0); }, hT,
  };
}
function designLakatos(d: Design): Result {
  const L = lakatos(d), t: Test = { alpha: d.alpha, sides: d.sides, power: d.power }, pAvg = (L.pControl + d.k * L.pTreat) / (1 + d.k), nC = L.nTotal / (1 + d.k), nT = (L.nTotal * d.k) / (1 + d.k);
  return {
    events: L.events, eventsCeil: Math.ceil(L.events), pControl: L.pControl, pTreat: L.pTreat, pAvg, nTotal: L.nTotal, nControl: nC, nTreat: nT, nTotalCeil: Math.ceil(Math.ceil(nC) + Math.ceil(nT)),
    eventsNoCompeting: L.events, patientsNoCompeting: L.nTotal, inflation: 1, survControlEnd: survAt(d.hazard, d.total), survTreatEnd: survAt(L.hT, d.total), medianControl: medianOf(d.hazard), medianTreat: medianOf(L.hT),
    zsum: zA(t.alpha, t.sides) + zB(t.power), fraction: pAvg,
  };
}

/** Power for a given total number of patients (expected events from the design, then the Schoenfeld power). */
export function powerForN(d: Design, nTotal: number): { power: number; events: number } {
  checkDesign(d);
  if (d.method === 'lakatos') { const L = lakatos(d); return { events: nTotal * L.eventsPerPatient, power: L.power(nTotal) }; }
  if (d.method === 'rubinstein') {
    const t = { alpha: d.alpha, sides: d.sides, power: d.power }, pc = armProbs(d.hazard, d.dropout, d.competing, d.accrual, d.total).pEvent, pt = armProbs(scaleHazard(d.hazard, d.hr), d.dropout, d.competing, d.accrual, d.total).pEvent;
    const dl = Math.log(d.hr) - Math.log(d.margin), nc = nTotal / (1 + d.k), nt = (nTotal * d.k) / (1 + d.k), mu = Math.abs(dl) / Math.sqrt(1 / (nt * pt) + 1 / (nc * pc)), z = zA(t.alpha, t.sides);
    return { events: nc * pc + nt * pt, power: normCdf(mu - z) + (d.sides === 2 ? normCdf(-mu - z) : 0) };
  }
  const hT = scaleHazard(d.hazard, d.hr), pc = armProbs(d.hazard, d.dropout, d.competing, d.accrual, d.total).pEvent, pt = armProbs(hT, d.dropout, d.competing, d.accrual, d.total).pEvent;
  const events = (nTotal * (pc + d.k * pt)) / (1 + d.k);
  return { events, power: powerFromEvents(events, d.hr, d.k, d.alpha, d.sides, d.margin) };
}
/** Power for a given number of events. */
export const powerForEvents = (d: Design, events: number) => powerFromEvents(events, d.hr, d.k, d.alpha, d.sides, d.margin);

// ---------- one-sample log-rank test against a standard population ----------
export type OneSample = { hazard: Hazard; hr: number; alpha: number; sides: 1 | 2; power: number; accrual: number; total: number; dropout: number };
/** Expected events under H0 needed: E0 = (z_a + z_b sqrt(HR))^2 / (HR - 1)^2 (Poisson variance of O - E under HR). */
export function oneSample(o: OneSample) {
  if (!(o.hr > 0) || o.hr === 1) throw new Error('The hazard ratio against the standard population must be above 0 and not exactly 1.');
  if (!(o.total > 0) || !(o.accrual >= 0) || o.accrual > o.total) throw new Error('The accrual time must be between 0 and the total study time.');
  const za = zA(o.alpha, o.sides), zb = zB(o.power), E0 = (za + zb * Math.sqrt(o.hr)) ** 2 / (o.hr - 1) ** 2;
  const h1 = scaleHazard(o.hazard, o.hr), pr = armProbs(h1, o.dropout, 0, o.accrual, o.total, o.hazard);
  return { expectedEventsH0: E0, eventsH1: E0 * o.hr, n: E0 / pr.pHazard, nCeil: Math.ceil(E0 / pr.pHazard), pEvent: pr.pEvent, expectedPerPerson: pr.pHazard, survStd: survAt(o.hazard, o.total), survNew: survAt(h1, o.total) };
}
/** Power of the one-sample test for n patients. */
export function oneSamplePower(o: OneSample, n: number): number {
  const h1 = scaleHazard(o.hazard, o.hr), pr = armProbs(h1, o.dropout, 0, o.accrual, o.total, o.hazard), E0 = n * pr.pHazard, za = zA(o.alpha, o.sides);
  const s = Math.sqrt(o.hr);
  return normCdf((Math.abs(o.hr - 1) * Math.sqrt(E0) - za) / s);
}

export const EXAMPLE_PIECES = '0, 0.08\n12, 0.04';
