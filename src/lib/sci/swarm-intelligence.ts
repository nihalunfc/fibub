// Swarm intelligence: particle swarm optimisation on 2D test functions, and ant colony optimisation (double bridge and a small graph).
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// ---------- test functions ----------
export type Fn = { id: string; name: string; f: (x: number, y: number) => number; lo: number; hi: number; min: number | null; at: [number, number][]; note: string };
export const FUNCS: Fn[] = [
  { id: 'sphere', name: 'Sphere', f: (x, y) => x * x + y * y, lo: -5, hi: 5, min: 0, at: [[0, 0]], note: 'one smooth bowl: the easy case' },
  { id: 'rosenbrock', name: 'Rosenbrock', f: (x, y) => (1 - x) ** 2 + 100 * (y - x * x) ** 2, lo: -2, hi: 2, min: 0, at: [[1, 1]], note: 'a long curved valley: easy to find, slow to follow' },
  { id: 'rastrigin', name: 'Rastrigin', f: (x, y) => 20 + x * x - 10 * Math.cos(2 * Math.PI * x) + y * y - 10 * Math.cos(2 * Math.PI * y), lo: -5.12, hi: 5.12, min: 0, at: [[0, 0]], note: 'about 100 local minima: easy to get stuck' },
  { id: 'ackley', name: 'Ackley', f: (x, y) => -20 * Math.exp(-0.2 * Math.sqrt(0.5 * (x * x + y * y))) - Math.exp(0.5 * (Math.cos(2 * Math.PI * x) + Math.cos(2 * Math.PI * y))) + Math.E + 20, lo: -5, hi: 5, min: 0, at: [[0, 0]], note: 'a flat outer plain with a narrow hole in the middle' },
  { id: 'himmelblau', name: 'Himmelblau', f: (x, y) => (x * x + y - 11) ** 2 + (x + y * y - 7) ** 2, lo: -5, hi: 5, min: 0, at: [[3, 2], [-2.805118, 3.131312], [-3.779310, -3.283186], [3.584428, -1.848126]], note: 'four equally deep minima: the swarm must pick one' },
];
export const KNOWN_MIN = 1e-12;
// ---------- particle swarm optimisation ----------
export type PsoOpts = { n: number; w: number; c1: number; c2: number; iters: number; lo: number; hi: number; vmax: number };
export function checkPso(o: PsoOpts): string | null {
  if (!Number.isInteger(o.n) || o.n < 2 || o.n > 200) return 'Particles: a whole number from 2 to 200.';
  if (!Number.isInteger(o.iters) || o.iters < 1 || o.iters > 500) return 'Iterations: a whole number from 1 to 500.';
  if (!(o.w >= 0 && o.w <= 2)) return 'Inertia w: a number from 0 to 2.';
  if (!(o.c1 >= 0 && o.c1 <= 4) || !(o.c2 >= 0 && o.c2 <= 4)) return 'The pulls c1 and c2: numbers from 0 to 4.';
  if (!(o.vmax >= 0 && o.vmax <= 1)) return 'Speed limit: a share of the box from 0 to 1 (0 = no limit).';
  if (!(Number.isFinite(o.lo) && Number.isFinite(o.hi) && o.lo < o.hi)) return 'The box needs its lower end below its upper end.';
  return null;
}
/** Poli (2009) order-2 stability: the swarm's spread stays bounded if |w| < 1 and c1 + c2 < 24 (1 - w^2) / (7 - 5 w). */
export const stableLimit = (w: number) => (Math.abs(w) < 1 ? (24 * (1 - w * w)) / (7 - 5 * w) : 0);
export const isStable = (w: number, c1: number, c2: number) => Math.abs(w) < 1 && c1 + c2 < stableLimit(w);
export type PsoRun = { n: number; frames: Float32Array[]; best: number[]; spread: number[]; gx: number[]; gy: number[]; evals: number };
const fin = (v: number) => (Number.isFinite(v) ? v : Infinity);
/** Run the swarm. frames[t] holds x, y, vx, vy, personal-best x, personal-best y for each particle (6 n numbers) after iteration t (t = 0 is the start). */
export function runPSO(f: (x: number, y: number) => number, o: PsoOpts, rand: () => number, keep = true): PsoRun {
  const { n } = o, span = o.hi - o.lo, X = new Float64Array(n), Y = new Float64Array(n), VX = new Float64Array(n), VY = new Float64Array(n), PX = new Float64Array(n), PY = new Float64Array(n), PF = new Float64Array(n);
  let gf = Infinity, gx = 0, gy = 0; const vm = o.vmax * span;
  for (let i = 0; i < n; i++) { X[i] = o.lo + rand() * span; Y[i] = o.lo + rand() * span; VX[i] = (rand() - 0.5) * 0.2 * span; VY[i] = (rand() - 0.5) * 0.2 * span; PX[i] = X[i]; PY[i] = Y[i]; PF[i] = fin(f(X[i], Y[i])); if (PF[i] < gf) { gf = PF[i]; gx = X[i]; gy = Y[i]; } }
  if (!Number.isFinite(gf)) { gx = (o.lo + o.hi) / 2; gy = gx; }
  const frames: Float32Array[] = [], best = [gf], spread: number[] = [], GX = [gx], GY = [gy];
  const snap = () => { if (!keep) return; const a = new Float32Array(6 * n); for (let i = 0; i < n; i++) { a[6 * i] = X[i]; a[6 * i + 1] = Y[i]; a[6 * i + 2] = VX[i]; a[6 * i + 3] = VY[i]; a[6 * i + 4] = PX[i]; a[6 * i + 5] = PY[i]; } frames.push(a); let cx = 0, cy = 0; for (let i = 0; i < n; i++) { cx += X[i]; cy += Y[i]; } cx /= n; cy /= n; let s = 0; for (let i = 0; i < n; i++) s += (X[i] - cx) ** 2 + (Y[i] - cy) ** 2; spread.push(Math.sqrt(s / n)); };
  snap();
  for (let t = 1; t <= o.iters; t++) {
    for (let i = 0; i < n; i++) {
      VX[i] = o.w * VX[i] + o.c1 * rand() * (PX[i] - X[i]) + o.c2 * rand() * (gx - X[i]); VY[i] = o.w * VY[i] + o.c1 * rand() * (PY[i] - Y[i]) + o.c2 * rand() * (gy - Y[i]);
      if (vm > 0) { VX[i] = Math.max(-vm, Math.min(vm, VX[i])); VY[i] = Math.max(-vm, Math.min(vm, VY[i])); }
      X[i] += VX[i]; Y[i] += VY[i]; const v = fin(f(X[i], Y[i]));
      if (v < PF[i]) { PF[i] = v; PX[i] = X[i]; PY[i] = Y[i]; }
    }
    for (let i = 0; i < n; i++) if (PF[i] < gf) { gf = PF[i]; gx = PX[i]; gy = PY[i]; }
    best.push(gf); GX.push(gx); GY.push(gy); snap();
  }
  return { n, frames, best, spread, gx: GX, gy: GY, evals: n * (o.iters + 1) };
}
/** Pure random search with the same number of evaluations per iteration: best value after each iteration, median over `runs` runs. */
export function randomSearchCurve(f: (x: number, y: number) => number, o: PsoOpts, runs: number, rand: () => number): number[] {
  const all: number[][] = [];
  for (let r = 0; r < runs; r++) { const cur: number[] = []; let b = Infinity; for (let t = 0; t <= o.iters; t++) { for (let i = 0; i < o.n; i++) b = Math.min(b, fin(f(o.lo + rand() * (o.hi - o.lo), o.lo + rand() * (o.hi - o.lo)))); cur.push(b); } all.push(cur); }
  return Array.from({ length: o.iters + 1 }, (_, t) => { const v = all.map((c) => c[t]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; });
}
/** Fraction of `runs` swarms whose best value ends within `tol` of the known minimum, and the median final best. */
export function psoSuccess(fn: Fn, o: PsoOpts, runs: number, tol: number, rand: () => number): { rate: number; median: number; finals: number[] } {
  const finals: number[] = []; for (let r = 0; r < runs; r++) finals.push(runPSO(fn.f, o, rand, false).best.at(-1)!);
  const m = fn.min ?? 0, s = finals.slice().sort((a, b) => a - b);
  return { rate: finals.filter((v) => v <= m + tol).length / runs, median: s[Math.floor(s.length / 2)], finals };
}
// ---------- ant colony: the double bridge ----------
export type BridgeOpts = { ants: number; ratio: number; alpha: number; beta: number; rho: number; head: number; k?: number };
export function checkBridge(o: BridgeOpts): string | null {
  if (!Number.isInteger(o.ants) || o.ants < 10 || o.ants > 5000) return 'Ants: a whole number from 10 to 5000.';
  if (!(o.ratio >= 1 && o.ratio <= 10)) return 'Long branch length: a number from 1 to 10 times the short one.';
  if (!(o.alpha >= 0 && o.alpha <= 6) || !(o.beta >= 0 && o.beta <= 10)) return 'Alpha: 0 to 6, beta: 0 to 10.';
  if (!(o.rho >= 0 && o.rho <= 1)) return 'Evaporation: a number from 0 to 1.';
  if (!(o.head >= 0 && o.head <= 1000)) return 'Head start: a number from 0 to 1000.';
  return null;
}
export type BridgeRun = { choice: Uint8Array; shortShare: number; running: Float64Array; tauS: Float64Array; tauL: Float64Array };
const STEPS_PER_LEN = 10;
/** One ant leaves the nest at every time step. It picks the short (index 0) or long (1) branch with chance proportional to (tau + k)^alpha / length^beta, takes length x 10 steps and then lays 1 / length of pheromone on that branch. Pheromone evaporates by the fraction rho each step. `head` is pheromone already lying on the long branch. */
export function runBridge(o: BridgeOpts, rand: () => number): BridgeRun {
  const k = o.k ?? 10, Ls = 1, Ll = o.ratio, tS = Math.round(Ls * STEPS_PER_LEN), tL = Math.round(Ll * STEPS_PER_LEN), T = o.ants + tL + 2;
  const arrivals: number[][] = Array.from({ length: T + 1 }, () => []), choice = new Uint8Array(o.ants), tauS = new Float64Array(T), tauL = new Float64Array(T), running = new Float64Array(o.ants);
  let a = 0, b = o.head, nS = 0;
  for (let t = 0; t < T; t++) {
    for (const br of arrivals[t]) { if (br === 0) a += 1 / Ls; else b += 1 / Ll; }
    if (t < o.ants) {
      const ws = Math.pow(a + k, o.alpha) * Math.pow(1 / Ls, o.beta), wl = Math.pow(b + k, o.alpha) * Math.pow(1 / Ll, o.beta), c = rand() * (ws + wl) < ws ? 0 : 1;
      choice[t] = c; if (c === 0) nS++; running[t] = nS / (t + 1); const arr = t + (c === 0 ? tS : tL); if (arr < arrivals.length) arrivals[arr].push(c);
    }
    tauS[t] = a; tauL[t] = b; a *= 1 - o.rho; b *= 1 - o.rho;
  }
  return { choice, shortShare: nS / o.ants, running, tauS, tauL };
}
/** Share of ants taking the short branch over many colonies. */
export function bridgeStats(o: BridgeOpts, runs: number, rand: () => number): { shares: number[]; mean: number; shortWins: number } {
  const shares: number[] = []; for (let r = 0; r < runs; r++) { const run = runBridge(o, rand); const late = run.choice.slice(Math.floor(o.ants / 2)); shares.push(late.reduce((s, c) => s + (c === 0 ? 1 : 0), 0) / late.length); }
  return { shares, mean: shares.reduce((a, b) => a + b, 0) / runs, shortWins: shares.filter((s) => s > 0.5).length / runs };
}
// ---------- ant colony: shortest path on a small graph ----------
export type Graph = { n: number; x: number[]; y: number[]; edges: { a: number; b: number; len: number }[]; adj: { to: number; e: number }[][]; src: number; dst: number };
export function makeGraph(n: number, seed: number): Graph {
  const r = rng(seed * 2654435761 + 17), x: number[] = [], y: number[] = [];
  for (let i = 0; i < n; i++) { x.push(0.05 + 0.9 * r()); y.push(0.05 + 0.9 * r()); }
  const order = x.map((_, i) => i).sort((a, b) => x[a] - x[b]), key = new Set<string>(), edges: Graph['edges'] = [];
  const add = (a: number, b: number) => { if (a === b) return; const k = a < b ? `${a}-${b}` : `${b}-${a}`; if (key.has(k)) return; key.add(k); edges.push({ a, b, len: Math.hypot(x[a] - x[b], y[a] - y[b]) }); };
  for (let i = 0; i < n; i++) { const near = x.map((_, j) => j).filter((j) => j !== i).sort((p, q) => Math.hypot(x[p] - x[i], y[p] - y[i]) - Math.hypot(x[q] - x[i], y[q] - y[i])); for (const j of near.slice(0, 3)) add(i, j); }
  for (let i = 0; i + 1 < n; i++) add(order[i], order[i + 1]);
  const adj: Graph['adj'] = Array.from({ length: n }, () => []); edges.forEach((e, k) => { adj[e.a].push({ to: e.b, e: k }); adj[e.b].push({ to: e.a, e: k }); });
  return { n, x, y, edges, adj, src: order[0], dst: order[n - 1] };
}
/** Shortest path by Dijkstra's algorithm: length and node list. */
export function dijkstra(g: Graph): { len: number; path: number[] } {
  const d = new Array(g.n).fill(Infinity), prev = new Array(g.n).fill(-1), done = new Array(g.n).fill(false); d[g.src] = 0;
  for (let it = 0; it < g.n; it++) { let u = -1; for (let i = 0; i < g.n; i++) if (!done[i] && (u < 0 || d[i] < d[u])) u = i; if (u < 0 || d[u] === Infinity) break; done[u] = true; for (const { to, e } of g.adj[u]) if (d[u] + g.edges[e].len < d[to]) { d[to] = d[u] + g.edges[e].len; prev[to] = u; } }
  const path: number[] = []; for (let v = g.dst; v >= 0; v = prev[v]) path.unshift(v); return { len: d[g.dst], path };
}
export type AcoOpts = { ants: number; iters: number; alpha: number; beta: number; rho: number };
export function checkAco(o: AcoOpts): string | null {
  if (!Number.isInteger(o.ants) || o.ants < 1 || o.ants > 200) return 'Ants per round: a whole number from 1 to 200.';
  if (!Number.isInteger(o.iters) || o.iters < 1 || o.iters > 500) return 'Rounds: a whole number from 1 to 500.';
  if (!(o.alpha >= 0 && o.alpha <= 6) || !(o.beta >= 0 && o.beta <= 10)) return 'Alpha: 0 to 6, beta: 0 to 10.';
  if (!(o.rho >= 0 && o.rho <= 1)) return 'Evaporation: a number from 0 to 1.';
  return null;
}
export type AcoRun = { best: number[]; mean: number[]; tau: Float64Array; taus: Float64Array[]; bestPath: number[]; bestLen: number; done: number[] };
/** Ant System (Dorigo, Maniezzo and Colorni 1996) for shortest paths: each ant walks from the source choosing unvisited neighbours with chance proportional to tau^alpha / length^beta; successful ants lay 1 / path length on their edges after evaporation. */
export function runACO(g: Graph, o: AcoOpts, rand: () => number): AcoRun {
  const m = g.edges.length, tau = new Float64Array(m).fill(1), best: number[] = [], mean: number[] = [], done: number[] = [], taus: Float64Array[] = []; let bestLen = Infinity, bestPath: number[] = [];
  for (let it = 0; it < o.iters; it++) {
    const paths: { nodes: number[]; es: number[]; len: number }[] = [];
    for (let a = 0; a < o.ants; a++) {
      const seen = new Uint8Array(g.n); let u = g.src; seen[u] = 1; const nodes = [u], es: number[] = []; let len = 0, ok = true;
      while (u !== g.dst) {
        const opts = g.adj[u].filter((q) => !seen[q.to]); if (!opts.length) { ok = false; break; }
        const w = opts.map((q) => Math.pow(tau[q.e], o.alpha) * Math.pow(1 / g.edges[q.e].len, o.beta)), tot = w.reduce((s, v) => s + v, 0);
        let pick = opts[opts.length - 1]; if (tot > 0) { let r = rand() * tot; for (let i = 0; i < opts.length; i++) { r -= w[i]; if (r <= 0) { pick = opts[i]; break; } } } else pick = opts[Math.floor(rand() * opts.length)];
        seen[pick.to] = 1; nodes.push(pick.to); es.push(pick.e); len += g.edges[pick.e].len; u = pick.to;
      }
      if (ok) paths.push({ nodes, es, len });
    }
    for (let e = 0; e < m; e++) tau[e] *= 1 - o.rho;
    for (const p of paths) { for (const e of p.es) tau[e] += 1 / p.len; if (p.len < bestLen) { bestLen = p.len; bestPath = p.nodes; } }
    best.push(bestLen); mean.push(paths.length ? paths.reduce((s, p) => s + p.len, 0) / paths.length : NaN); done.push(paths.length);
    for (let e = 0; e < m; e++) if (tau[e] < 1e-12) tau[e] = 1e-12;
    taus.push(tau.slice());
  }
  return { best, mean, tau, taus, bestPath, bestLen, done };
}
/** Fraction of colonies that have converged by the last round: the ants of the last round walk paths whose average length is within 5 % of the true shortest path. */
export function acoSuccess(g: Graph, o: AcoOpts, runs: number, rand: () => number): number {
  const opt = dijkstra(g).len; let ok = 0; for (let r = 0; r < runs; r++) { const last = runACO(g, o, rand).mean.at(-1)!; if (last <= opt * 1.05) ok++; } return ok / runs;
}
