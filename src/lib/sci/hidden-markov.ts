// Hidden Markov models: simulation, scaled forward, backward, posteriors, Viterbi (log space), Baum-Welch, plus a
// naive unscaled forward pass that shows underflow. Plain TypeScript, no DOM.
export type HMM = { states: string[]; symbols: string[]; pi: number[]; A: number[][]; B: number[][] };
export function mulberry32(a: number) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pick = (p: number[], r: () => number) => { let u = r(), i = 0; for (; i < p.length - 1; i++) { u -= p[i]; if (u < 0) break; } return i; };
/** Scale every row to sum to 1 (a row of zeros becomes uniform). */
export function normRows(M: number[][]) { return M.map((r) => { const s = r.reduce((a, b) => a + Math.max(0, b), 0); return s > 0 ? r.map((v) => Math.max(0, v) / s) : r.map(() => 1 / r.length); }); }
export function normalise(m: HMM): HMM { return { ...m, pi: normRows([m.pi])[0], A: normRows(m.A), B: normRows(m.B) }; }

export const PRESETS: Record<string, { name: string; note: string; model: HMM }> = {
  weather: { name: 'Weather from umbrellas', note: 'A hidden weather (rainy or sunny) changes slowly; all you see is whether people carry umbrellas. This is the textbook umbrella world.', model: { states: ['Rainy', 'Sunny'], symbols: ['umbrella', 'no umbrella'], pi: [0.5, 0.5], A: [[0.7, 0.3], [0.3, 0.7]], B: [[0.9, 0.1], [0.2, 0.8]] } },
  fever: { name: 'Healthy or fever (textbook)', note: 'A patient is healthy or has a fever (hidden) and the doctor hears "normal", "cold" or "dizzy". The standard worked example of the Viterbi algorithm.', model: { states: ['Healthy', 'Fever'], symbols: ['normal', 'cold', 'dizzy'], pi: [0.6, 0.4], A: [[0.7, 0.3], [0.4, 0.6]], B: [[0.5, 0.4, 0.1], [0.1, 0.3, 0.6]] } },
  cpg: { name: 'CpG islands in DNA (toy numbers)', note: 'Stretches of a genome rich in C and G (CpG islands) look different from the rest. States are "island" and "background"; the numbers are illustrative, not measured.', model: { states: ['Island', 'Background'], symbols: ['A', 'C', 'G', 'T'], pi: [0.2, 0.8], A: [[0.93, 0.07], [0.03, 0.97]], B: [[0.15, 0.35, 0.35, 0.15], [0.32, 0.18, 0.18, 0.32]] } },
  die: { name: 'Fair and loaded die (classroom example)', note: 'A classroom example about spotting a biased die from its rolls: a fair die and one that favours sixes, with the die swapped now and then.', model: { states: ['Fair', 'Loaded'], symbols: ['1', '2', '3', '4', '5', '6'], pi: [0.5, 0.5], A: [[0.95, 0.05], [0.1, 0.9]], B: [[1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6], [0.1, 0.1, 0.1, 0.1, 0.1, 0.5]] } },
  pos: { name: 'Parts of speech (toy)', note: 'Hidden word types (determiner, noun, verb) emit words. "runs" can be a noun or a verb, so the order of the words decides.', model: { states: ['Det', 'Noun', 'Verb'], symbols: ['the', 'a', 'dog', 'cat', 'runs', 'sees'], pi: [0.8, 0.15, 0.05], A: [[0.02, 0.96, 0.02], [0.1, 0.1, 0.8], [0.6, 0.3, 0.1]], B: [[0.6, 0.4, 0, 0, 0, 0], [0, 0, 0.4, 0.4, 0.2, 0], [0, 0, 0.1, 0, 0.5, 0.4]] } },
};
export function simulate(m: HMM, T: number, seed: number) { const r = mulberry32(seed * 977 + 3), s: number[] = [], o: number[] = []; let x = pick(m.pi, r); for (let t = 0; t < T; t++) { s.push(x); o.push(pick(m.B[x], r)); x = pick(m.A[x], r); } return { states: s, obs: o }; }

/** Scaled forward pass (Rabiner): alpha[t][i] sums to 1 over i; c[t] is the scale; log-likelihood = sum log c. */
export function forward(m: HMM, obs: number[]) {
  const n = m.pi.length, T = obs.length, alpha: number[][] = [], c: number[] = []; let ll = 0;
  for (let t = 0; t < T; t++) { const a = new Array(n).fill(0); for (let j = 0; j < n; j++) { let p = t === 0 ? m.pi[j] : 0; if (t > 0) for (let i = 0; i < n; i++) p += alpha[t - 1][i] * m.A[i][j]; a[j] = p * m.B[j][obs[t]]; } const s = a.reduce((x, y) => x + y, 0); if (s === 0) { ll = -Infinity; c.push(0); alpha.push(a); continue; } c.push(s); alpha.push(a.map((v) => v / s)); ll += Math.log(s); }
  return { alpha, c, ll };
}
export function backward(m: HMM, obs: number[], c: number[]) {
  const n = m.pi.length, T = obs.length, beta: number[][] = Array.from({ length: T }, () => new Array(n).fill(0)); beta[T - 1] = new Array(n).fill(1);
  for (let t = T - 2; t >= 0; t--) for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < n; j++) s += m.A[i][j] * m.B[j][obs[t + 1]] * beta[t + 1][j]; beta[t][i] = c[t + 1] ? s / c[t + 1] : 0; }
  return beta;
}
/** Posterior P(state_t = i | all observations) by forward-backward. */
export function posteriors(m: HMM, obs: number[]) { const f = forward(m, obs), b = backward(m, obs, f.c); const g = f.alpha.map((a, t) => { const v = a.map((x, i) => x * b[t][i]), s = v.reduce((p, q) => p + q, 0) || 1; return v.map((x) => x / s); }); return { gamma: g, ll: f.ll, alpha: f.alpha, beta: b, c: f.c }; }
/** Plain forward without scaling: the real probability of the data, which underflows to 0 for long sequences. */
export function forwardRaw(m: HMM, obs: number[]) {
  const n = m.pi.length; let a = m.pi.map((p, i) => p * m.B[i][obs[0]]), underflowAt = a.every((v) => v === 0) ? 1 : -1;
  for (let t = 1; t < obs.length; t++) { a = a.map((_, j) => { let p = 0; for (let i = 0; i < n; i++) p += a[i] * m.A[i][j]; return p * m.B[j][obs[t]]; }); if (underflowAt < 0 && a.every((v) => v === 0)) underflowAt = t + 1; }
  return { p: a.reduce((x, y) => x + y, 0), underflowAt };
}
const lg = (x: number) => (x > 0 ? Math.log(x) : -Infinity);
/** Most likely state path in log space. delta and psi are kept for drawing the trellis. */
export function viterbi(m: HMM, obs: number[]) {
  const n = m.pi.length, T = obs.length, delta: number[][] = [], psi: number[][] = [];
  delta.push(m.pi.map((p, i) => lg(p) + lg(m.B[i][obs[0]]))); psi.push(new Array(n).fill(0));
  for (let t = 1; t < T; t++) { const d: number[] = [], p: number[] = []; for (let j = 0; j < n; j++) { let b = -Infinity, bi = 0; for (let i = 0; i < n; i++) { const v = delta[t - 1][i] + lg(m.A[i][j]); if (v > b) { b = v; bi = i; } } d.push(b + lg(m.B[j][obs[t]])); p.push(bi); } delta.push(d); psi.push(p); }
  let last = 0; for (let i = 1; i < n; i++) if (delta[T - 1][i] > delta[T - 1][last]) last = i;
  const path = new Array(T).fill(0); path[T - 1] = last; for (let t = T - 1; t > 0; t--) path[t - 1] = psi[t][path[t]];
  return { path, logp: delta[T - 1][last], delta, psi };
}
/** One Baum-Welch (EM) step on one sequence; returns the new model and the log-likelihood of the old one. */
export function baumWelchStep(m: HMM, obs: number[]) {
  const n = m.pi.length, k = m.symbols.length, T = obs.length, p = posteriors(m, obs);
  const xiSum = Array.from({ length: n }, () => new Array(n).fill(0)), gSum = new Array(n).fill(0), gSumNoLast = new Array(n).fill(0), emit = Array.from({ length: n }, () => new Array(k).fill(0));
  for (let t = 0; t < T; t++) for (let i = 0; i < n; i++) { gSum[i] += p.gamma[t][i]; emit[i][obs[t]] += p.gamma[t][i]; if (t < T - 1) gSumNoLast[i] += p.gamma[t][i]; }
  for (let t = 0; t < T - 1; t++) { let z = 0; const xi = Array.from({ length: n }, () => new Array(n).fill(0)); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { xi[i][j] = p.alpha[t][i] * m.A[i][j] * m.B[j][obs[t + 1]] * p.beta[t + 1][j]; z += xi[i][j]; } if (z > 0) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) xiSum[i][j] += xi[i][j] / z; }
  const A = xiSum.map((r, i) => (gSumNoLast[i] > 0 ? r.map((v) => v / gSumNoLast[i]) : m.A[i].slice())), B = emit.map((r, i) => (gSum[i] > 0 ? r.map((v) => v / gSum[i]) : m.B[i].slice()));
  return { model: { ...m, pi: p.gamma[0].slice(), A: normRows(A), B: normRows(B) } as HMM, ll: p.ll };
}
/** Baum-Welch from a starting model: the history of log-likelihoods (never decreasing) and the models. */
export function baumWelch(start: HMM, obs: number[], iters = 100, tol = 1e-9) {
  let m = start; const lls: number[] = [], models: HMM[] = [];
  for (let it = 0; it < iters; it++) { const s = baumWelchStep(m, obs); lls.push(s.ll); models.push(m); m = s.model; if (it > 0 && Math.abs(lls[it] - lls[it - 1]) < tol) break; }
  lls.push(forward(m, obs).ll); models.push(m); return { model: m, lls, models };
}
/** A random starting model (rows drawn from a flat Dirichlet-like spread). */
export function randomModel(like: HMM, seed: number): HMM { const r = mulberry32(seed * 6151 + 11), row = (k: number) => { const v = Array.from({ length: k }, () => 0.2 + r()); const s = v.reduce((a, b) => a + b, 0); return v.map((x) => x / s); }; const n = like.states.length, k = like.symbols.length; return { ...like, pi: row(n), A: Array.from({ length: n }, () => row(n)), B: Array.from({ length: n }, () => row(k)) }; }
/** Brute-force likelihood by summing over every state path (tiny cases only), for checking the forward algorithm. */
export function bruteForce(m: HMM, obs: number[]) { const n = m.pi.length, T = obs.length; let tot = 0; const rec = (t: number, prev: number, p: number) => { if (t === T) { tot += p; return; } for (let j = 0; j < n; j++) rec(t + 1, j, p * (t === 0 ? m.pi[j] : m.A[prev][j]) * m.B[j][obs[t]]); }; rec(0, 0, 1); return tot; }
/** Best match of learned states to true states (all permutations): returns the permutation and whether it differs from the identity. */
export function matchStates(learned: HMM, truth: HMM) { const n = learned.pi.length, perms: number[][] = []; const go = (a: number[], rest: number[]) => { if (!rest.length) { perms.push(a); return; } rest.forEach((x, i) => go([...a, x], rest.filter((_, j) => j !== i))); }; go([], Array.from({ length: n }, (_, i) => i)); let best = perms[0], bd = Infinity; for (const p of perms) { let d = 0; for (let i = 0; i < n; i++) for (let k = 0; k < truth.symbols.length; k++) d += (learned.B[p[i]][k] - truth.B[i][k]) ** 2; if (d < bd) { bd = d; best = p; } } return { perm: best, swapped: best.some((v, i) => v !== i), dist: bd }; }
