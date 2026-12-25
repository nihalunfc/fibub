// Concordance (C) index for survival predictions: Harrell's C (Harrell et al. 1982, JAMA 247:2543; ties as in
// lifelines' concordance_index) and Uno's C with inverse probability of censoring weights (Uno et al. 2011, Stat Med
// 30:1105; as in scikit-survival's concordance_index_ipcw). Plain maths, no DOM.

export type CRow = { t: number; e: 0 | 1; s: number };
export type CResult = { c: number; concordant: number; discordant: number; tiedRisk: number; tiedTime: number; comparable: number; somersD: number };

/**
 * Harrell's C. `s` is a risk score: higher means the event is expected sooner (flip it with `higherIsLonger`).
 * A pair is comparable when the shorter time is an event, or both times are equal and only one is an event
 * (the event counts as earlier). Equal scores count one half.
 */
export function harrell(rows: CRow[], higherIsLonger = false): CResult {
  const r = higherIsLonger ? rows.map((x) => ({ ...x, s: -x.s })) : rows;
  let conc = 0, disc = 0, tr = 0, tt = 0;
  for (let i = 0; i < r.length; i++) {
    const a = r[i];
    if (!a.e) continue;
    for (let j = 0; j < r.length; j++) {
      if (i === j) continue;
      const b = r[j];
      const ok = a.t < b.t || (a.t === b.t && !b.e);
      if (!ok) continue;
      if (a.t === b.t) tt++;
      if (a.s > b.s) conc++; else if (a.s < b.s) disc++; else tr++;
    }
  }
  const comp = conc + disc + tr, c = comp ? (conc + tr / 2) / comp : NaN;
  return { c, concordant: conc, discordant: disc, tiedRisk: tr, tiedTime: tt, comparable: comp, somersD: 2 * c - 1 };
}

/** Kaplan-Meier of the censoring times, G(t): probability of being still uncensored at t. Events tied with a censoring
 * time count as happening first, as in scikit-survival. */
export function censoringSurvival(rows: CRow[]): (t: number) => number {
  const times = [...new Set(rows.filter((r) => !r.e).map((r) => r.t))].sort((a, b) => a - b);
  const steps: [number, number][] = [];
  let g = 1;
  for (const u of times) {
    const atRisk = rows.filter((r) => r.t > u || (r.t === u && !r.e)).length, d = rows.filter((r) => r.t === u && !r.e).length;
    g *= 1 - d / atRisk; steps.push([u, g]);
  }
  return (t: number) => { let v = 1; for (const [u, gg] of steps) { if (u <= t) v = gg; else break; } return v; };
}

/**
 * Uno's C up to time tau: like Harrell's, but each comparable pair whose earlier time is t_i is weighted by 1/G(t_i)^2,
 * so heavy censoring does not tilt the answer. Only pairs with t_i < tau count. Matches scikit-survival's
 * concordance_index_ipcw when the same data are used for the censoring estimate.
 */
export function uno(rows: CRow[], tau = Infinity, higherIsLonger = false): { c: number; tau: number } {
  const r = higherIsLonger ? rows.map((x) => ({ ...x, s: -x.s })) : rows;
  const G = censoringSurvival(r);
  let num = 0, den = 0;
  for (const a of r) {
    if (!a.e || !(a.t < tau)) continue;
    const g = G(a.t); if (!(g > 0)) continue;
    const w = 1 / (g * g);
    for (const b of r) {
      if (a === b || !(a.t < b.t || (a.t === b.t && !b.e))) continue;
      den += w;
      if (a.s > b.s) num += w; else if (a.s === b.s) num += w / 2;
    }
  }
  return { c: den ? num / den : NaN, tau };
}

/** Small seeded random number generator (mulberry32) so results repeat. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Percentile bootstrap interval for any statistic of the rows. With two score columns use `paired`. */
export function bootstrap<T>(n: number, stat: (idx: number[]) => T, reps = 500, seed = 1): T[] {
  const R = rng(seed), out: T[] = [];
  for (let b = 0; b < reps; b++) { const idx = Array.from({ length: n }, () => Math.floor(R() * n)); out.push(stat(idx)); }
  return out;
}
export function percentile(xs: number[], p: number) {
  const s = xs.filter(Number.isFinite).sort((a, b) => a - b);
  if (!s.length) return NaN;
  const h = (s.length - 1) * p, lo = Math.floor(h);
  return s[lo] + (s[Math.min(s.length - 1, lo + 1)] - s[lo]) * (h - lo);
}
