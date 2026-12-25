// Pure maths for the reinforcement-learning tool (#T1952): a small gridworld (value iteration, policy iteration, Q-learning, SARSA)
// and multi-armed bandits (epsilon-greedy, greedy, UCB1, Thompson sampling). No DOM. Checked in tests/eqviz2/reinforcement-learning.mjs.

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export type Rng = () => number;
const gauss = (r: Rng) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
/** Gamma(shape, 1) sample (Marsaglia and Tsang). */
export function gammaSample(shape: number, r: Rng): number {
  if (shape < 1) return gammaSample(shape + 1, r) * Math.pow(1 - r(), 1 / shape);
  const d = shape - 1 / 3, c = 1 / Math.sqrt(9 * d);
  for (;;) { let x: number, v: number; do { x = gauss(r); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = r();
    if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; }
}
export const betaSample = (a: number, b: number, r: Rng) => { const x = gammaSample(a, r), y = gammaSample(b, r); return x / (x + y); };

// ---------- gridworld ----------
export type Spec = { rows: string[]; stepR: number; goalR: number; pitR: number; cliffR: number; slip: number; gamma: number };
export const ACTIONS = ['up', 'right', 'down', 'left'];
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export type Trans = { p: number; s2: number; r: number; term: boolean };
export type Grid = { w: number; h: number; S: number; cell: string[]; start: number; T: Trans[][][]; terminal: boolean[]; wall: boolean[]; gamma: number; hasEnd: boolean };

/** Rows use . free, # wall, G goal, X pit (both end the episode), C cliff (reward cliffR, back to the start), S start. */
export function parseRows(text: string): string[] {
  const rows = text.split(/\r?\n/).map((l) => l.replace(/[^.#GXCS]/gi, '').toUpperCase().replace(/\./g, '.')).filter((l) => l.length);
  return rows;
}
export function build(spec: Spec): Grid {
  const h = spec.rows.length, w = Math.max(...spec.rows.map((r) => r.length));
  const cell: string[] = []; let start = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = spec.rows[y][x] ?? '.'; cell.push(c === 'S' ? '.' : c); if (c === 'S' && start < 0) start = y * w + x; }
  if (start < 0) { start = cell.findIndex((c) => c === '.'); if (start < 0) start = 0; }
  const S = w * h, wall = cell.map((c) => c === '#'), terminal = cell.map((c) => c === 'G' || c === 'X');
  const T: Trans[][][] = [];
  const slip = Math.min(1, Math.max(0, spec.slip));
  for (let s = 0; s < S; s++) {
    T.push([]);
    const x = s % w, y = (s / w) | 0;
    for (let a = 0; a < 4; a++) {
      const outs: Trans[] = [];
      if (!wall[s] && !terminal[s]) {
        for (const [dir, p] of [[a, 1 - slip], [(a + 1) % 4, slip / 2], [(a + 3) % 4, slip / 2]] as [number, number][]) {
          if (p <= 0) continue;
          let nx = x + DX[dir], ny = y + DY[dir];
          if (nx < 0 || ny < 0 || nx >= w || ny >= h || wall[ny * w + nx]) { nx = x; ny = y; }
          let s2 = ny * w + nx; const c = cell[s2]; let r = spec.stepR, term = false;
          if (c === 'G') { r = spec.goalR; term = true; } else if (c === 'X') { r = spec.pitR; term = true; } else if (c === 'C') { r = spec.cliffR; s2 = start; }
          const same = outs.find((o) => o.s2 === s2 && o.r === r && o.term === term);
          if (same) same.p += p; else outs.push({ p, s2, r, term });
        }
      }
      T[s].push(outs);
    }
  }
  return { w, h, S, cell, start, T, terminal, wall, gamma: spec.gamma, hasEnd: terminal.some((t, i) => t && !wall[i]) };
}
const live = (g: Grid, s: number) => !g.wall[s] && !g.terminal[s];
export function qFromV(g: Grid, V: ArrayLike<number>, s: number, a: number): number {
  let q = 0; for (const t of g.T[s][a]) q += t.p * (t.r + (t.term ? 0 : g.gamma * V[t.s2])); return q;
}
export function bestAction(g: Grid, V: ArrayLike<number>, s: number): number {
  let b = 0, bq = -Infinity; for (let a = 0; a < 4; a++) { const q = qFromV(g, V, s, a); if (q > bq + 1e-12) { bq = q; b = a; } } return b;
}
/** One synchronous Bellman sweep V <- max_a sum p (r + gamma V). Returns the largest change. */
export function sweep(g: Grid, V: Float64Array): number {
  const N = new Float64Array(g.S); let d = 0;
  for (let s = 0; s < g.S; s++) { if (!live(g, s)) continue; let m = -Infinity; for (let a = 0; a < 4; a++) m = Math.max(m, qFromV(g, V, s, a)); N[s] = m; d = Math.max(d, Math.abs(m - V[s])); }
  V.set(N); return d;
}
export function valueIteration(g: Grid, tol = 1e-10, cap = 5000) {
  const V = new Float64Array(g.S); let it = 0, d = Infinity;
  while (it < cap && d > tol) { d = sweep(g, V); it++; }
  return { V, iterations: it, delta: d, converged: d <= tol };
}
export function evaluatePolicy(g: Grid, pol: Int8Array, V: Float64Array, tol = 1e-10, cap = 5000) {
  let it = 0, d = Infinity;
  while (it < cap && d > tol) { const N = new Float64Array(g.S); d = 0; for (let s = 0; s < g.S; s++) { if (!live(g, s)) continue; N[s] = qFromV(g, V, s, pol[s]); d = Math.max(d, Math.abs(N[s] - V[s])); } V.set(N); it++; }
  return { iterations: it, delta: d, converged: d <= tol };
}
/** Greedy improvement; keeps the old action unless another is better by more than 1e-9. Returns true when nothing changed. */
export function improvePolicy(g: Grid, pol: Int8Array, V: Float64Array): boolean {
  let stable = true;
  for (let s = 0; s < g.S; s++) { if (!live(g, s)) continue; let b = pol[s], bq = qFromV(g, V, s, b); for (let a = 0; a < 4; a++) { const q = qFromV(g, V, s, a); if (q > bq + 1e-9) { bq = q; b = a; } } if (b !== pol[s]) { pol[s] = b; stable = false; } }
  return stable;
}
export function policyIteration(g: Grid, maxIter = 100) {
  const pol = new Int8Array(g.S), V = new Float64Array(g.S); let n = 0;
  for (; n < maxIter; n++) { evaluatePolicy(g, pol, V); if (improvePolicy(g, pol, V)) { n++; break; } }
  return { pol, V, iterations: n };
}

export type Algo = 'q' | 'sarsa';
export class Agent {
  Q: Float64Array; s: number; a: number; epRet = 0; epSteps = 0; episodes = 0; returns: number[] = []; steps = 0;
  g: Grid; algo: Algo; eps: number; alpha: number; r: Rng; maxSteps: number;
  constructor(g: Grid, algo: Algo, eps: number, alpha: number, r: Rng, maxSteps = 300) {
    this.g = g; this.algo = algo; this.eps = eps; this.alpha = alpha; this.r = r; this.maxSteps = maxSteps;
    this.Q = new Float64Array(g.S * 4); this.s = g.start; this.a = this.choose(this.s);
  }
  choose(s: number): number {
    if (this.r() < this.eps) return Math.floor(this.r() * 4);
    let m = -Infinity, ties: number[] = []; for (let a = 0; a < 4; a++) { const q = this.Q[s * 4 + a]; if (q > m + 1e-12) { m = q; ties = [a]; } else if (Math.abs(q - m) <= 1e-12) ties.push(a); }
    return ties[Math.floor(this.r() * ties.length)];
  }
  /** One environment step. Returns true when an episode just ended. */
  step(): boolean {
    const g = this.g, outs = g.T[this.s][this.a]; let u = this.r(), t = outs[outs.length - 1];
    for (const o of outs) { if (u < o.p) { t = o; break; } u -= o.p; }
    let a2 = 0, target = t.r;
    if (!t.term) { a2 = this.choose(t.s2); if (this.algo === 'sarsa') target += g.gamma * this.Q[t.s2 * 4 + a2]; else { let m = -Infinity; for (let a = 0; a < 4; a++) m = Math.max(m, this.Q[t.s2 * 4 + a]); target += g.gamma * m; } }
    const i = this.s * 4 + this.a; this.Q[i] += this.alpha * (target - this.Q[i]);
    this.epRet += t.r; this.epSteps++; this.steps++;
    if (t.term || this.epSteps >= this.maxSteps) { this.returns.push(this.epRet); this.episodes++; this.epRet = 0; this.epSteps = 0; this.s = g.start; this.a = this.choose(this.s); return true; }
    this.s = t.s2; this.a = a2; return false;
  }
  runEpisodes(n: number) { let k = 0; while (k < n) if (this.step()) k++; }
  /** Greedy values max_a Q and arrows. */
  V(): Float64Array { const V = new Float64Array(this.g.S); for (let s = 0; s < this.g.S; s++) if (live(this.g, s)) { let m = -Infinity; for (let a = 0; a < 4; a++) m = Math.max(m, this.Q[s * 4 + a]); V[s] = m; } return V; }
  policy(): Int8Array { const p = new Int8Array(this.g.S); for (let s = 0; s < this.g.S; s++) { let b = 0, m = -Infinity; for (let a = 0; a < 4; a++) if (this.Q[s * 4 + a] > m + 1e-12) { m = this.Q[s * 4 + a]; b = a; } p[s] = b; } return p; }
}
/** Follow a policy from the start with no slipping; returns the cells visited, and whether it reached an end cell. */
export function greedyPath(g: Grid, pol: ArrayLike<number>, cap = 200) {
  const path = [g.start]; let s = g.start; const seen = new Set<number>([s]); let ended = false;
  for (let i = 0; i < cap; i++) {
    const x = s % g.w, y = (s / g.w) | 0, a = pol[s]; let nx = x + DX[a], ny = y + DY[a];
    if (nx < 0 || ny < 0 || nx >= g.w || ny >= g.h || g.wall[ny * g.w + nx]) { nx = x; ny = y; }
    let s2 = ny * g.w + nx; const c = g.cell[s2];
    if (c === 'C') { path.push(s2); ended = false; break; }
    path.push(s2); if (g.terminal[s2]) { ended = true; break; }
    if (seen.has(s2)) break; seen.add(s2); s = s2;
  }
  return { path, ended };
}
export const sampleLen = (path: number[]) => path.length - 1;
/** Does value iteration settle? With gamma = 1 and no end state it cannot. */
export function growthPerSweep(g: Grid, sweeps = 400): { maxAbs: number; delta: number } {
  const V = new Float64Array(g.S); let d = 0; for (let i = 0; i < sweeps; i++) d = sweep(g, V); let m = 0; for (const v of V) m = Math.max(m, Math.abs(v)); return { maxAbs: m, delta: d };
}

// ---------- bandits ----------
export type BanditAlg = 'egreedy' | 'greedy' | 'ucb1' | 'thompson';
export const klBern = (p: number, q: number) => { const t = (a: number, b: number) => (a === 0 ? 0 : a * Math.log(a / b)); return t(p, q) + t(1 - p, 1 - q); };
/** Lai-Robbins constant C: any good algorithm has regret at least about C ln T. */
export function laiRobbins(means: number[]): number { const m = Math.max(...means); let c = 0; for (const u of means) if (u < m) c += (m - u) / klBern(u, m); return c; }
export function runBandit(alg: BanditAlg, means: number[], T: number, r: Rng, eps = 0.1) {
  const K = means.length, n = new Float64Array(K), s = new Float64Array(K), best = Math.max(...means), regret = new Float64Array(T); let R = 0;
  for (let t = 1; t <= T; t++) {
    let a = 0;
    if (alg === 'ucb1') { const un = Array.from(n).findIndex((v) => v === 0); if (un >= 0) a = un; else { let m = -Infinity; for (let i = 0; i < K; i++) { const u = s[i] / n[i] + Math.sqrt((2 * Math.log(t)) / n[i]); if (u > m) { m = u; a = i; } } } }
    else if (alg === 'thompson') { let m = -Infinity; for (let i = 0; i < K; i++) { const v = betaSample(1 + s[i], 1 + n[i] - s[i], r); if (v > m) { m = v; a = i; } } }
    else if (alg === 'egreedy' && r() < eps) a = Math.floor(r() * K);
    else { let m = -Infinity, ties: number[] = []; for (let i = 0; i < K; i++) { const q = n[i] ? s[i] / n[i] : 0; if (q > m + 1e-12) { m = q; ties = [i]; } else if (Math.abs(q - m) <= 1e-12) ties.push(i); } a = ties[Math.floor(r() * ties.length)]; }
    n[a]++; if (r() < means[a]) s[a]++; R += best - means[a]; regret[t - 1] = R;
  }
  return { regret, pulls: n };
}
export function avgRegret(alg: BanditAlg, means: number[], T: number, runs: number, seed: number, eps = 0.1) {
  const sum = new Float64Array(T), pulls = new Float64Array(means.length), r = rng(seed);
  for (let k = 0; k < runs; k++) { const o = runBandit(alg, means, T, r, eps); for (let t = 0; t < T; t++) sum[t] += o.regret[t] / runs; for (let i = 0; i < means.length; i++) pulls[i] += o.pulls[i] / runs; }
  return { regret: sum, pulls };
}
