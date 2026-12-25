// Genetic algorithms, simulated annealing and random search on the same problems (plain TypeScript, no DOM).
// A genome is a Float64Array: two real numbers (x, y) for a typed function, or whole-number symbols
// (0/1 bits, or 0..26 letters) for the bit-string problems.
import { parse, compile, variables } from './expr.ts';

/** Small seeded generator (mulberry32): the same seed always gives the same run. */
export function rng(seed: number): () => number {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function gauss(u: () => number): number { return Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()); }

export type Sel = 'roulette' | 'tournament' | 'rank';
export type Cross = 'one' | 'uniform' | 'blend';
export type Params = { pop: number; selection: Sel; tourn: number; crossover: Cross; pc: number; pm: number; elite: number; seed: number };

export interface Problem {
  id: 'func' | 'onemax' | 'knapsack' | 'phrase' | 'trap';
  real: boolean; len: number; alphabet: number; lo: number[]; hi: number[];
  fit(g: ArrayLike<number>): number;
  /** Best value possible (exact for the discrete problems, found by scanning for a typed function). */
  best: number; bestAt?: number[];
  /** Fitness of every point on a grid, for the contour map of a typed function. */
  floor?: number; target?: number[]; weights?: number[]; values?: number[]; capacity?: number; blocks?: number; k?: number;
}
export type Made = Problem | { error: string };

// ---------- the problems ----------
export function makeOneMax(len: number): Problem {
  const L = Math.max(4, Math.min(256, Math.round(len)));
  return { id: 'onemax', real: false, len: L, alphabet: 2, lo: [], hi: [], best: L, fit: (g) => { let s = 0; for (let i = 0; i < L; i++) s += g[i]; return s; } };
}
/** Deceptive trap: blocks of k bits; all ones in a block scores k, otherwise k-1-ones, so every block pulls towards all zeros. */
export function makeTrap(blocks = 10, k = 5): Problem {
  const B = Math.max(1, Math.round(blocks)), K = Math.max(2, Math.round(k));
  return { id: 'trap', real: false, len: B * K, alphabet: 2, lo: [], hi: [], best: B * K, blocks: B, k: K, fit: (g) => { let s = 0; for (let b = 0; b < B; b++) { let u = 0; for (let j = 0; j < K; j++) u += g[b * K + j]; s += u === K ? K : K - 1 - u; } return s; } };
}
/** Exact 0/1 knapsack optimum by dynamic programming over the capacity. */
export function knapsackBest(w: number[], v: number[], cap: number): number {
  const dp = new Float64Array(cap + 1);
  for (let i = 0; i < w.length; i++) for (let c = cap; c >= w[i]; c--) dp[c] = Math.max(dp[c], dp[c - w[i]] + v[i]);
  return dp[cap];
}
export function makeKnapsack(n = 30, seed = 7): Problem {
  const N = Math.max(5, Math.min(60, Math.round(n))), u = rng(seed * 7919 + N);
  const w: number[] = [], v: number[] = [];
  for (let i = 0; i < N; i++) { w.push(5 + Math.floor(u() * 36)); v.push(10 + Math.floor(u() * 91)); }
  const cap = Math.floor(0.4 * w.reduce((a, b) => a + b, 0));
  const maxRatio = Math.max(...w.map((x, i) => v[i] / x));
  const fit = (g: ArrayLike<number>) => { let W = 0, V = 0; for (let i = 0; i < N; i++) if (g[i]) { W += w[i]; V += v[i]; } return W <= cap ? V : Math.max(0, V - (W - cap) * maxRatio * 1.5); };
  return { id: 'knapsack', real: false, len: N, alphabet: 2, lo: [], hi: [], best: knapsackBest(w, v, cap), weights: w, values: v, capacity: cap, fit };
}
export const ALPHABET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export function cleanPhrase(s: string): string { return s.toUpperCase().replace(/[^A-Z ]/g, '').replace(/ +/g, ' ').trim(); }
export function makePhrase(text: string): Made {
  const t = cleanPhrase(text);
  if (!t) return { error: 'Type a phrase with letters and spaces, for example METHINKS IT IS LIKE A WEASEL.' };
  if (t.length > 60) return { error: 'Keep the phrase to 60 characters or fewer.' };
  const tg = Array.from(t, (c) => ALPHABET.indexOf(c));
  return { id: 'phrase', real: false, len: t.length, alphabet: 27, lo: [], hi: [], best: t.length, target: tg, fit: (g) => { let s = 0; for (let i = 0; i < tg.length; i++) if (g[i] === tg[i]) s++; return s; } };
}
export const phraseText = (g: ArrayLike<number>) => Array.from({ length: g.length }, (_, i) => ALPHABET[g[i]] ?? '?').join('');
/** Chance that blind guessing finds the phrase in one try: 27^-length, as log10. */
export const phraseLog10 = (len: number) => -len * Math.log10(27);

/** A typed function of x and y over a box, to be maximised. Points where it is undefined count as the worst value. */
export function makeFunction(src: string, xlo: number, xhi: number, ylo: number, yhi: number): Made {
  if (![xlo, xhi, ylo, yhi].every(Number.isFinite)) return { error: 'The box limits must be numbers.' };
  if (!(xhi > xlo) || !(yhi > ylo)) return { error: 'Each "to" must be larger than its "from".' };
  let f: (v: ArrayLike<number>) => number;
  try {
    const tree = parse(src);
    const bad = variables(tree).filter((n) => n !== 'x' && n !== 'y');
    if (bad.length) return { error: `I do not know "${bad[0]}". Use x and y (pi is known; for e type exp(1)).` };
    f = compile(tree, ['x', 'y']);
  } catch (e: any) { return { error: e?.message || 'That formula could not be read.' }; }
  const lo = [xlo, ylo], hi = [xhi, yhi], buf = new Float64Array(2);
  const raw = (x: number, y: number) => { buf[0] = x; buf[1] = y; const v = f(buf); return Number.isFinite(v) ? v : NaN; };
  // scan a grid for the best point and the lowest value
  const S = 161; let mx = -Infinity, mn = Infinity, bx = xlo, by = ylo; const cells: [number, number, number][] = [];
  for (let i = 0; i < S; i++) for (let j = 0; j < S; j++) { const x = xlo + ((xhi - xlo) * i) / (S - 1), y = ylo + ((yhi - ylo) * j) / (S - 1), v = raw(x, y); if (!Number.isNaN(v)) { if (v > mx) { mx = v; bx = x; by = y; } if (v < mn) mn = v; cells.push([x, y, v]); } }
  if (!cells.length) return { error: 'The formula has no value anywhere in this box. Check it and the box limits.' };
  cells.sort((a, b) => b[2] - a[2]);
  // polish the best few grid points by shrinking pattern search
  for (const [x0, y0] of cells.slice(0, 8)) {
    let x = x0, y = y0, v = raw(x, y), sx = (xhi - xlo) / (S - 1), sy = (yhi - ylo) / (S - 1);
    for (let it = 0; it < 60; it++) { let moved = false; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const nx = Math.min(xhi, Math.max(xlo, x + dx * sx)), ny = Math.min(yhi, Math.max(ylo, y + dy * sy)), nv = raw(nx, ny); if (nv > v) { x = nx; y = ny; v = nv; moved = true; } } if (!moved) { sx /= 2; sy /= 2; } }
    if (v > mx) { mx = v; bx = x; by = y; }
  }
  const floor = mn - 0.1 * (mx - mn || 1);
  return { id: 'func', real: true, len: 2, alphabet: 0, lo, hi, best: mx, bestAt: [bx, by], floor, fit: (g) => { const v = raw(g[0], g[1]); return Number.isNaN(v) ? floor : v; } };
}

// ---------- selection ----------
/** Chance of each individual being picked by roulette (fitness-proportional) or rank selection. Roulette shifts negative fitness up so the worst is zero. */
export function selectionWeights(fit: ArrayLike<number>, kind: 'roulette' | 'rank'): number[] {
  const n = fit.length; let w: number[];
  if (kind === 'rank') { const idx = Array.from({ length: n }, (_, i) => i).sort((a, b) => fit[a] - fit[b] || a - b); w = new Array(n); idx.forEach((i, r) => (w[i] = r + 1)); }
  else { let mn = Infinity; for (let i = 0; i < n; i++) mn = Math.min(mn, fit[i]); const sh = mn < 0 ? -mn : 0; w = Array.from({ length: n }, (_, i) => fit[i] + sh); }
  const s = w.reduce((a, b) => a + b, 0);
  return s > 0 ? w.map((x) => x / s) : w.map(() => 1 / n);
}
/** Chance that the single best of N individuals wins a size-k tournament (picked with replacement): 1 - ((N-1)/N)^k. */
export const tournamentBestProb = (N: number, k: number) => 1 - ((N - 1) / N) ** k;

/** Holland's schema theorem: a lower bound on the expected count of a schema in the next generation. */
export function hollandBound(count: number, fSchema: number, fMean: number, pc: number, pm: number, defLen: number, order: number, L: number): number {
  const lose = Math.min(1, pc * (L > 1 ? defLen / (L - 1) : 0) + order * pm);
  return fMean > 0 ? count * (fSchema / fMean) * (1 - lose) : 0;
}
/** Count and mean fitness of the genomes that match a schema such as "1*0**". */
export function schemaStats(pop: ArrayLike<number>[], fit: ArrayLike<number>, schema: string) {
  const L = schema.length; let first = -1, last = -1, order = 0;
  for (let i = 0; i < L; i++) if (schema[i] !== '*') { order++; if (first < 0) first = i; last = i; }
  let count = 0, sum = 0;
  for (let k = 0; k < pop.length; k++) { let ok = true; for (let i = 0; i < L; i++) { const c = schema[i]; if (c !== '*' && +c !== pop[k][i]) { ok = false; break; } } if (ok) { count++; sum += fit[k]; } }
  return { count, mean: count ? sum / count : 0, order, defLen: order ? last - first : 0 };
}

// ---------- diversity ----------
export function diversity(prob: Problem, pop: ArrayLike<number>[]): number {
  const N = pop.length; if (N < 2) return 0;
  if (prob.real) {
    let tot = 0;
    for (let j = 0; j < prob.len; j++) { let m = 0; for (const g of pop) m += g[j]; m /= N; let v = 0; for (const g of pop) v += (g[j] - m) ** 2; tot += v / N / (prob.hi[j] - prob.lo[j]) ** 2; }
    return Math.min(1, Math.sqrt(tot / prob.len) / Math.sqrt(1 / 12));
  }
  const A = prob.alphabet; let tot = 0;
  for (let j = 0; j < prob.len; j++) { const c = new Array(A).fill(0); for (const g of pop) c[g[j]]++; let s = 0; for (const x of c) s += (x / N) ** 2; tot += (1 - s) / (1 - 1 / A); }
  return tot / prob.len;
}

// ---------- the genetic algorithm ----------
export type Stat = { gen: number; evals: number; best: number; mean: number; worst: number; div: number; ever: number };

export class GA {
  prob: Problem; P: Params; u: () => number; pop: Float64Array[] = []; fit = new Float64Array(0);
  gen = 0; evals = 0; history: Stat[] = []; everBest = -Infinity; everGenome = new Float64Array(0);
  constructor(prob: Problem, P: Params) {
    this.prob = prob; this.P = { ...P, pop: Math.max(4, Math.round(P.pop)), elite: Math.max(0, Math.min(Math.round(P.elite), Math.round(P.pop) - 1)) };
    this.u = rng(P.seed);
    this.pop = Array.from({ length: this.P.pop }, () => randomGenome(prob, this.u));
    this.fit = new Float64Array(this.P.pop); this.pop.forEach((g, i) => (this.fit[i] = prob.fit(g))); this.evals = this.P.pop;
    this.record();
  }
  private record() {
    const f = this.fit; let b = -Infinity, w = Infinity, s = 0, bi = 0;
    for (let i = 0; i < f.length; i++) { s += f[i]; if (f[i] > b) { b = f[i]; bi = i; } if (f[i] < w) w = f[i]; }
    if (b > this.everBest) { this.everBest = b; this.everGenome = Float64Array.from(this.pop[bi]); }
    this.history.push({ gen: this.gen, evals: this.evals, best: b, mean: s / f.length, worst: w, div: diversity(this.prob, this.pop), ever: this.everBest });
  }
  bestIndex() { let bi = 0; for (let i = 1; i < this.fit.length; i++) if (this.fit[i] > this.fit[bi]) bi = i; return bi; }
  private picker(): () => number {
    const { selection, tourn } = this.P, n = this.pop.length, u = this.u, f = this.fit;
    if (selection === 'tournament') return () => { let b = Math.floor(u() * n); for (let k = 1; k < tourn; k++) { const c = Math.floor(u() * n); if (f[c] > f[b]) b = c; } return b; };
    const w = selectionWeights(f, selection), cum = new Float64Array(n); let a = 0; for (let i = 0; i < n; i++) { a += w[i]; cum[i] = a; }
    return () => { const r = u() * a; let lo = 0, hi = n - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] >= r) hi = m; else lo = m + 1; } return lo; };
  }
  step() {
    const { prob, P, u } = this, N = this.pop.length, next: Float64Array[] = [], nf: number[] = [];
    const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => this.fit[b] - this.fit[a]);
    for (let e = 0; e < P.elite; e++) { next.push(this.pop[order[e]]); nf.push(this.fit[order[e]]); }
    const pick = this.picker();
    while (next.length < N) {
      const a = this.pop[pick()], b = this.pop[pick()];
      let [c1, c2] = u() < P.pc ? crossover(prob, P.crossover, a, b, u) : [Float64Array.from(a), Float64Array.from(b)];
      mutate(prob, c1, P.pm, u); mutate(prob, c2, P.pm, u);
      next.push(c1); nf.push(prob.fit(c1)); this.evals++;
      if (next.length < N) { next.push(c2); nf.push(prob.fit(c2)); this.evals++; }
    }
    this.pop = next; this.fit = Float64Array.from(nf); this.gen++; this.record();
  }
  /** True when the best individual is within a hair of the best possible value. */
  solved() { return this.everBest >= this.prob.best - 1e-9 - (this.prob.real ? 1e-3 * Math.abs(this.prob.best || 1) : 0); }
}

export function randomGenome(prob: Problem, u: () => number): Float64Array {
  const g = new Float64Array(prob.len);
  for (let i = 0; i < prob.len; i++) g[i] = prob.real ? prob.lo[i] + u() * (prob.hi[i] - prob.lo[i]) : Math.floor(u() * prob.alphabet);
  return g;
}
export function crossover(prob: Problem, kind: Cross, a: Float64Array, b: Float64Array, u: () => number): [Float64Array, Float64Array] {
  const n = a.length, c = Float64Array.from(a), d = Float64Array.from(b);
  if (kind === 'blend' && prob.real) {
    for (let i = 0; i < n; i++) { const l = -0.25, h = 1.25, t1 = l + u() * (h - l), t2 = l + u() * (h - l); c[i] = clampTo(prob, i, a[i] + t1 * (b[i] - a[i])); d[i] = clampTo(prob, i, a[i] + t2 * (b[i] - a[i])); }
    return [c, d];
  }
  if (kind === 'one' && n > 1) { const cut = 1 + Math.floor(u() * (n - 1)); for (let i = cut; i < n; i++) { c[i] = b[i]; d[i] = a[i]; } return [c, d]; }
  for (let i = 0; i < n; i++) if (u() < 0.5) { c[i] = b[i]; d[i] = a[i]; } // uniform (and blend on bit strings, which cannot be blended)
  return [c, d];
}
const clampTo = (p: Problem, i: number, v: number) => Math.min(p.hi[i], Math.max(p.lo[i], v));
/** Mutation: each gene changes with chance pm. Real genes move by a bell-shaped step of 10% of the box; symbols jump to a different symbol. */
export function mutate(prob: Problem, g: Float64Array, pm: number, u: () => number) {
  for (let i = 0; i < g.length; i++) {
    if (u() >= pm) continue;
    if (prob.real) g[i] = clampTo(prob, i, g[i] + gauss(u) * 0.1 * (prob.hi[i] - prob.lo[i]));
    else { const a = prob.alphabet; g[i] = (g[i] + 1 + Math.floor(u() * (a - 1))) % a; }
  }
}

// ---------- the rivals: simulated annealing and random search ----------
/** Best-so-far value after each evaluation, sampled at `points` evenly spaced evaluation counts. */
function sampler(budget: number, points: number) { const xs: number[] = [], ys: number[] = []; const step = Math.max(1, Math.floor(budget / points)); return { xs, ys, step, push(e: number, y: number) { if (e % step === 0 || e === budget) { xs.push(e); ys.push(y); } } }; }
export type Curve = { evals: number[]; best: number[]; genome: Float64Array };

export function randomSearch(prob: Problem, budget: number, seed: number, points = 120): Curve {
  const u = rng(seed), s = sampler(budget, points); let best = -Infinity, bg = new Float64Array(prob.len);
  for (let e = 1; e <= budget; e++) { const g = randomGenome(prob, u), f = prob.fit(g); if (f > best) { best = f; bg = g; } s.push(e, best); }
  return { evals: s.xs, best: s.ys, genome: bg };
}
export function anneal(prob: Problem, budget: number, seed: number, points = 120): Curve {
  const u = rng(seed), s = sampler(budget, points);
  let cur = randomGenome(prob, u), cf = prob.fit(cur), best = cf, bg = Float64Array.from(cur);
  let mn = cf, mx = cf; for (let i = 0; i < 60; i++) { const f = prob.fit(randomGenome(prob, u)); mn = Math.min(mn, f); mx = Math.max(mx, f); }
  const spread = Math.max(1e-9, mx - mn), T0 = 0.15 * spread, T1 = 0.002 * spread; s.push(1, best);
  for (let e = 2; e <= budget; e++) {
    const T = T0 * (T1 / T0) ** ((e - 1) / Math.max(1, budget - 1)), nb = Float64Array.from(cur);
    if (prob.real) for (let i = 0; i < nb.length; i++) nb[i] = clampTo(prob, i, nb[i] + gauss(u) * 0.15 * (prob.hi[i] - prob.lo[i]) * Math.sqrt(T / T0));
    else { const i = Math.floor(u() * nb.length); nb[i] = (nb[i] + 1 + Math.floor(u() * (prob.alphabet - 1))) % prob.alphabet; }
    const f = prob.fit(nb);
    if (f >= cf || u() < Math.exp((f - cf) / T)) { cur = nb; cf = f; if (f > best) { best = f; bg = Float64Array.from(nb); } }
    s.push(e, best);
  }
  return { evals: s.xs, best: s.ys, genome: bg };
}
/** Run the GA for `gens` generations and return its best-ever value against evaluations used. */
export function gaCurve(prob: Problem, P: Params, gens: number): Curve & { ga: GA } {
  const ga = new GA(prob, P); for (let g = 0; g < gens; g++) ga.step();
  return { evals: ga.history.map((h) => h.evals), best: ga.history.map((h) => h.ever), genome: ga.everGenome, ga };
}
/** Read a stepwise best-so-far curve at the given evaluation counts. */
export function atEvals(c: { evals: number[]; best: number[] }, axis: number[]): number[] {
  let j = 0; return axis.map((x) => { while (j + 1 < c.evals.length && c.evals[j + 1] <= x) j++; return c.evals[j] <= x ? c.best[j] : NaN; });
}
export type Compare = { budget: number; axis: number[]; ga: number[]; sa: number[]; rnd: number[]; finals: { ga: number[]; sa: number[]; rnd: number[] }; wins: { ga: number; sa: number; rnd: number; ties: number }; runs: number };
/** The three methods on the same evaluation budget, over `runs` seeds (the GA's budget fixes the other two). */
export function compare(prob: Problem, P: Params, gens: number, runs = 20): Compare {
  const budget = P.pop + gens * (P.pop - Math.min(P.elite, P.pop - 1)), axis = Array.from({ length: 100 }, (_, i) => Math.round(P.pop + ((budget - P.pop) * i) / 99));
  const acc = { ga: new Array(100).fill(0), sa: new Array(100).fill(0), rnd: new Array(100).fill(0) }, finals = { ga: [] as number[], sa: [] as number[], rnd: [] as number[] };
  for (let r = 0; r < runs; r++) {
    const s = P.seed * 1000 + r + 1, g = gaCurve(prob, { ...P, seed: s }, gens), a = anneal(prob, budget, s + 500), d = randomSearch(prob, budget, s + 900);
    const cg = atEvals(g, axis), ca = atEvals(a, axis), cd = atEvals(d, axis);
    for (let i = 0; i < 100; i++) { acc.ga[i] += cg[i] / runs; acc.sa[i] += ca[i] / runs; acc.rnd[i] += cd[i] / runs; }
    const fg = g.best[g.best.length - 1], fa = a.best[a.best.length - 1], fd = d.best[d.best.length - 1]; finals.ga.push(fg); finals.sa.push(fa); finals.rnd.push(fd);
  }
  const wins = { ga: 0, sa: 0, rnd: 0, ties: 0 };
  for (let r = 0; r < runs; r++) { const v = [finals.ga[r], finals.sa[r], finals.rnd[r]], m = Math.max(...v); if (v.filter((x) => x === m).length > 1) wins.ties++; else if (v[0] === m) wins.ga++; else if (v[1] === m) wins.sa++; else wins.rnd++; }
  return { budget, axis, ga: acc.ga, sa: acc.sa, rnd: acc.rnd, finals, wins, runs };
}
export const meanOf = (a: number[]) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
