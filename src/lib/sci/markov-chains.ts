// Markov chains: discrete-time (transition matrix P) and continuous-time (generator Q). Exact fractions (BigInt) for classes,
// stationary distributions, absorption, first-passage times and P^n; floating point for exp(Qt), long simulations and plots.
// Plain TypeScript, no DOM. Checked against numpy and scipy (linalg.expm) in tests/research2/markov-chains.mjs.
import { Q, parseQ, parseMatrix, qMul, qIdentity, solve, type QM } from './matrix.ts';

export class MarkovError extends Error {}
export type Chain = { names: string[]; P: QM; continuous: boolean };

// ---------- formatting ----------
export const qText = (q: Q) => q.toString();
export function qDec(q: Q, digits = 6): string {
  const x = q.toNumber();
  if (x === 0) return '0';
  const s = Math.abs(x) < 1e-4 || Math.abs(x) >= 1e7 ? x.toExponential(digits - 1) : String(+x.toPrecision(digits));
  return s.replace('-', '−');
}
const sumRow = (r: Q[]) => r.reduce((s, x) => s.add(x), Q.ZERO);

// ---------- reading a chain ----------
export function parseChain(statesText: string, matrixText: string, continuous: boolean): Chain {
  let M: QM;
  try { M = parseMatrix(matrixText, 30); } catch (e) { throw new MarkovError((e as Error).message); }
  const n = M.length;
  if (M[0].length !== n) throw new MarkovError(`The matrix must be square (one row and one column per state); this one is ${n} × ${M[0].length}.`);
  let names = statesText.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
  if (!names.length) names = Array.from({ length: n }, (_, i) => `S${i + 1}`);
  if (names.length !== n) throw new MarkovError(`You named ${names.length} state${names.length === 1 ? '' : 's'} but the matrix has ${n} row${n === 1 ? '' : 's'}.`);
  if (new Set(names).size !== n) throw new MarkovError('Each state needs its own name.');
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const v = M[i][j];
      if (continuous) { if (i !== j && v.sign() < 0) throw new MarkovError(`In a generator the rates out of a state cannot be negative: row ${names[i]}, column ${names[j]} is ${qText(v)}.`); }
      else if (v.sign() < 0 || v.cmp(Q.ONE) > 0) throw new MarkovError(`Probabilities must be between 0 and 1: row ${names[i]}, column ${names[j]} is ${qText(v)}.`);
    }
    const s = sumRow(M[i]);
    if (continuous) {
      if (!s.isZero()) throw new MarkovError(`Every row of a generator must add to 0 (the diagonal is minus the total rate out). Row ${names[i]} adds to ${qText(s)}.`);
      if (M[i][i].sign() > 0) throw new MarkovError(`The diagonal of a generator cannot be positive (row ${names[i]}).`);
    } else if (!s.isOne()) throw new MarkovError(`Every row must add to 1. Row ${names[i]} adds to ${qText(s)} (≈ ${qDec(s)}).`);
  }
  return { names, P: M, continuous };
}
/** Scale each row of a non-negative matrix to add to 1 (offered when a row does not). */
export function normaliseRows(matrixText: string): string {
  const M = parseMatrix(matrixText, 30);
  return M.map((r) => { const s = sumRow(r); if (s.isZero()) throw new MarkovError('A row of zeros cannot be scaled to add to 1.'); return r.map((x) => qText(x.div(s))).join(' '); }).join('\n');
}

// ---------- structure ----------
const gcd = (a: number, b: number): number => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; };
export type ChainClass = { states: number[]; closed: boolean; period: number | null };
export function edges(c: Chain): boolean[][] { return c.P.map((r, i) => r.map((x, j) => !x.isZero() && (c.continuous ? i !== j : true))); }
export function reachability(adj: boolean[][]): boolean[][] {
  const n = adj.length, R = adj.map((r, i) => r.map((x, j) => x || i === j));
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) if (R[i][k]) for (let j = 0; j < n; j++) if (R[k][j]) R[i][j] = true;
  return R;
}
export function classesOf(c: Chain): ChainClass[] {
  const n = c.P.length, adj = edges(c), R = reachability(adj), seen = Array(n).fill(false), out: ChainClass[] = [];
  for (let i = 0; i < n; i++) {
    if (seen[i]) continue;
    const states = Array.from({ length: n }, (_, j) => j).filter((j) => R[i][j] && R[j][i]);
    states.forEach((s) => { seen[s] = true; });
    const inClass = new Set(states);
    const closed = states.every((s) => adj[s].every((e, j) => !e || inClass.has(j)));
    let period: number | null = null;
    if (!c.continuous) {
      const hasCycle = states.length > 1 || adj[i][i];
      if (hasCycle) {
        const level = new Map<number, number>([[states[0], 0]]), queue = [states[0]]; let g = 0;
        for (let h = 0; h < queue.length; h++) { const u = queue[h]; for (const v of states) if (adj[u][v] && !level.has(v)) { level.set(v, level.get(u)! + 1); queue.push(v); } }
        for (const u of states) for (const v of states) if (adj[u][v]) g = gcd(g, level.get(u)! + 1 - level.get(v)!);
        period = g;
      }
    }
    out.push({ states, closed, period });
  }
  return out;
}

// ---------- exact linear algebra helpers ----------
function solveQ(A: QM, B: QM): QM {
  const { sol } = solve(A, B);
  if (sol.kind !== 'unique') throw new MarkovError('The linear system has no unique solution.');
  return sol.x;
}
const sub = (M: QM, rows: number[], cols: number[]): QM => rows.map((i) => cols.map((j) => M[i][j]));
const ident = (n: number) => qIdentity(n);
const subM = (A: QM, B: QM): QM => A.map((r, i) => r.map((x, j) => x.sub(B[i][j])));
/** The jump chain of a generator (the same matrix for a discrete chain). Rows with no exit rate become absorbing. */
export function jumpChain(c: Chain): QM {
  if (!c.continuous) return c.P;
  return c.P.map((r, i) => { const qi = r[i].neg(); return r.map((x, j) => (qi.isZero() ? (i === j ? Q.ONE : Q.ZERO) : i === j ? Q.ZERO : x.div(qi))); });
}

export type Stationary = { states: number[]; pi: Q[] }; // pi has one entry per state of the whole chain
export function stationaryDistributions(c: Chain, classes: ChainClass[]): Stationary[] {
  const n = c.P.length, out: Stationary[] = [];
  for (const cl of classes) {
    if (!cl.closed) continue;
    const S = cl.states, k = S.length, pi = Array.from({ length: n }, () => Q.ZERO);
    if (k === 1) pi[S[0]] = Q.ONE;
    else {
      const A = sub(c.P, S, S); // (Pᵀ − I) or Qᵀ with the last equation replaced by Σπ = 1
      const T: QM = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => (c.continuous ? A[j][i] : A[j][i].sub(i === j ? Q.ONE : Q.ZERO))));
      T[k - 1] = Array.from({ length: k }, () => Q.ONE);
      const b: QM = Array.from({ length: k }, (_, i) => [i === k - 1 ? Q.ONE : Q.ZERO]);
      const x = solveQ(T, b);
      S.forEach((s, i) => { pi[s] = x[i][0]; });
    }
    out.push({ states: S, pi });
  }
  return out;
}

export type Absorption = {
  transient: number[]; closedClasses: number[][]; // classes as lists of state indices
  N: QM; steps: Q[]; variance: Q[]; probs: QM; // probs[i][k]: from transient i into closed class k
  time?: Q[]; // continuous chains: expected time to absorption
  longRun: QM; // long-run fraction of time in each state, from each start state (Cesàro limit)
};
export function absorption(c: Chain, classes: ChainClass[], stat: Stationary[]): Absorption | null {
  const n = c.P.length, closed = classes.filter((k) => k.closed), tr = classes.filter((k) => !k.closed).flatMap((k) => k.states).sort((a, b) => a - b);
  const J = jumpChain(c);
  const longRun: QM = Array.from({ length: n }, () => Array.from({ length: n }, () => Q.ZERO));
  closed.forEach((cl, k) => cl.states.forEach((i) => { longRun[i] = stat[k].pi.slice(); }));
  if (!tr.length) return null;
  const m = tr.length, I = ident(m), Qm = sub(J, tr, tr);
  const IQ = subM(I, Qm);
  const N = solveQ(IQ, I);
  const R: QM = tr.map((i) => closed.map((cl) => cl.states.reduce((s, j) => s.add(J[i][j]), Q.ZERO)));
  const probs = solveQ(IQ, R);
  const ones: QM = tr.map(() => [Q.ONE]);
  const t = solveQ(IQ, ones).map((r) => r[0]);
  const t2 = t.map((x) => x.mul(x));
  const twoNt = qMul(N, t.map((x) => [x.mul(new Q(2n))])).map((r) => r[0]); // N(2t) ... variance = (2N − I) t − t∘t = 2N t − t − t∘t
  const variance = twoNt.map((v, i) => v.sub(t[i]).sub(t2[i]));
  tr.forEach((i, a) => { longRun[i] = Array.from({ length: n }, (_, j) => closed.reduce((s, _cl, k) => s.add(probs[a][k].mul(stat[k].pi[j])), Q.ZERO)); });
  const out: Absorption = { transient: tr, closedClasses: closed.map((k) => k.states), N, steps: t, variance, probs, longRun };
  if (c.continuous) {
    const negQ: QM = tr.map((i) => tr.map((j) => c.P[i][j].neg()));
    out.time = solveQ(negQ, ones).map((r) => r[0]);
  }
  return out;
}

/** Mean first-passage times m[i][j] (steps, or time units for a generator); null means infinity. m[j][j] is the mean return time. */
export function passageTimes(c: Chain): (Q | null)[][] {
  const n = c.P.length, adj = edges(c), res: (Q | null)[][] = Array.from({ length: n }, () => Array(n).fill(null));
  for (let j = 0; j < n; j++) {
    // Without j: which states can reach j at all, and which can get to a state that cannot?
    const adjNoJ = adj.map((r, i) => r.map((e, k) => e && i !== j && k !== j));
    const toJ = Array(n).fill(false); toJ[j] = true;
    for (let changed = true; changed;) { changed = false; for (let i = 0; i < n; i++) if (!toJ[i] && adj[i].some((e, k) => e && toJ[k])) { toJ[i] = true; changed = true; } }
    const bad = Array(n).fill(false);
    for (let i = 0; i < n; i++) if (i !== j && !toJ[i]) bad[i] = true;
    for (let changed = true; changed;) { changed = false; for (let i = 0; i < n; i++) if (i !== j && !bad[i] && adjNoJ[i].some((e, k) => e && bad[k])) { bad[i] = true; changed = true; } }
    const good = Array.from({ length: n }, (_, i) => i).filter((i) => i !== j && !bad[i]);
    const rate = (i: number) => (c.continuous ? c.P[i][i].neg() : Q.ONE);
    if (good.length) {
      const A: QM = good.map((i, a) => good.map((k, b) => (c.continuous ? c.P[i][k].neg() : (a === b ? Q.ONE : Q.ZERO).sub(c.P[i][k]))));
      const x = solveQ(A, good.map(() => [Q.ONE]));
      good.forEach((i, a) => { res[i][j] = x[a][0]; });
    }
    // Return time: leave j, then hit j again.
    const succ = Array.from({ length: n }, (_, k) => k).filter((k) => k !== j && adj[j][k]);
    if (succ.every((k) => res[k][j] !== null)) {
      if (c.continuous) { const q = rate(j); res[j][j] = q.isZero() ? null : succ.reduce((s, k) => s.add(c.P[j][k].div(q).mul(res[k][j]!)), Q.ONE.div(q)); }
      else res[j][j] = succ.reduce((s, k) => s.add(c.P[j][k].mul(res[k][j]!)), Q.ONE);
    }
  }
  return res;
}

// ---------- powers, distributions ----------
export function exactPower(P: QM, n: number): QM {
  let out = qIdentity(P.length), base = P, p = n;
  while (p > 0) { if (p & 1) out = qMul(out, base); p = Math.floor(p / 2); if (p) base = qMul(base, base); }
  return out;
}
export type FM = number[][];
export const toF = (A: QM): FM => A.map((r) => r.map((x) => x.toNumber()));
export const fMul = (A: FM, B: FM): FM => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
export function fPower(P: FM, n: number): FM {
  let out: FM = P.map((_, i) => P.map((__, j) => (i === j ? 1 : 0))), base = P, p = n;
  while (p > 0) { if (p % 2) out = fMul(out, base); p = Math.floor(p / 2); if (p) base = fMul(base, base); }
  return out;
}
export const vecMat = (x: number[], P: FM) => P[0].map((_, j) => x.reduce((s, xi, i) => s + xi * P[i][j], 0));
/** Distributions x0, x0 P, …, x0 P^steps (floats), for plotting. */
export function evolve(x0: number[], P: FM, steps: number): number[][] { const out = [x0]; for (let k = 0; k < steps; k++) out.push(vecMat(out[k], P)); return out; }

/** exp(Q t) for a generator, by uniformisation (stable: only adds non-negative numbers). */
export function expmGenerator(G: FM, t: number): FM {
  const n = G.length;
  if (t === 0) return G.map((_, i) => G.map((__, j) => (i === j ? 1 : 0)));
  const lam = Math.max(...G.map((r, i) => -r[i]));
  if (lam === 0) return G.map((_, i) => G.map((__, j) => (i === j ? 1 : 0)));
  const parts = Math.max(1, Math.ceil((lam * t) / 150)), x = (lam * t) / parts;
  const U: FM = G.map((r, i) => r.map((v, j) => v / lam + (i === j ? 1 : 0)));
  let term: FM = U.map((_, i) => U.map((__, j) => (i === j ? 1 : 0)));
  let w = Math.exp(-x), acc: FM = term.map((r) => r.map((v) => v * w));
  const kmax = Math.ceil(x + 12 * Math.sqrt(x) + 60);
  for (let k = 1; k <= kmax; k++) {
    term = fMul(term, U); w *= x / k;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) acc[i][j] += w * term[i][j];
    if (k > x && w < 1e-20) break;
  }
  return parts === 1 ? acc : fPower(acc, parts);
}

// ---------- simulation ----------
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export type Sim = { path: Uint16Array; times?: Float64Array; freq: number[]; steps: number };
export function simulate(c: Chain, start: number, steps: number, seed: number): Sim {
  const n = c.P.length, rand = rng(seed), J = toF(jumpChain(c));
  const cum = J.map((r) => { let s = 0; return r.map((v) => (s += v)); });
  const path = new Uint16Array(steps + 1); path[0] = start;
  const times = c.continuous ? new Float64Array(steps + 1) : undefined;
  const rates = c.continuous ? c.P.map((r, i) => -r[i].toNumber()) : [];
  let s = start, t = 0; const occ = Array(n).fill(0);
  for (let k = 1; k <= steps; k++) {
    if (c.continuous) { const q = rates[s]; const hold = q > 0 ? -Math.log(1 - rand()) / q : 0; occ[s] += hold; t += hold; times![k] = t; }
    const u = rand(), row = cum[s]; let nx = 0;
    while (nx < n - 1 && u >= row[nx]) nx++;
    s = nx; path[k] = s;
    if (!c.continuous) occ[s]++;
  }
  if (!c.continuous) occ[start]++;
  const tot = occ.reduce((a, b) => a + b, 0) || 1;
  return { path, times, freq: occ.map((v) => v / tot), steps };
}

// ---------- presets ----------
export type Preset = { id: string; name: string; states: string; matrix: string; continuous: boolean; x0?: string; blurb: string };
const f = (q: Q) => qText(q);
function pagerank(): string {
  // 4 pages: 1→2,3; 2→3; 3→1; 4→1,3. Damping 0.85: P = 0.85 L + 0.15/4.
  const L = [[0, 1, 1, 0], [0, 0, 1, 0], [1, 0, 0, 0], [1, 0, 1, 0]].map((r) => { const s = r.reduce((a, b) => a + b, 0); return r.map((v) => (s ? new Q(BigInt(v), BigInt(s)) : Q.ZERO)); });
  const d = new Q(85n, 100n), t = new Q(15n, 400n);
  return L.map((r) => r.map((v) => f(v.mul(d).add(t))).join(' ')).join('\n');
}
function gambler(): string {
  const n = 6, rows: string[] = [];
  for (let i = 0; i < n; i++) { const r = Array(n).fill('0'); if (i === 0 || i === n - 1) r[i] = '1'; else { r[i - 1] = '1/2'; r[i + 1] = '1/2'; } rows.push(r.join(' ')); }
  return rows.join('\n');
}
function cycle(): string {
  const n = 6, rows: string[] = [];
  for (let i = 0; i < n; i++) { const r = Array(n).fill('0'); r[(i + 1) % n] = '1/2'; r[(i + n - 1) % n] = '1/2'; rows.push(r.join(' ')); }
  return rows.join('\n');
}
function queue(): string {
  const K = 4, lam = 1, mu = 2, rows: string[] = [];
  for (let i = 0; i <= K; i++) { const r = Array(K + 1).fill('0'); if (i < K) r[i + 1] = String(lam); if (i > 0) r[i - 1] = String(mu); r[i] = String(-((i < K ? lam : 0) + (i > 0 ? mu : 0))); rows.push(r.join(' ')); }
  return rows.join('\n');
}
export const PRESETS: Preset[] = [
  { id: 'weather', name: 'Weather (sunny, cloudy, rainy)', states: 'Sunny, Cloudy, Rainy', matrix: '7/10 2/10 1/10\n3/10 4/10 3/10\n2/10 3/10 5/10', continuous: false, x0: '1, 0, 0', blurb: 'A three-state weather model; the chain is irreducible and aperiodic, so the long-run weather does not depend on today.' },
  { id: 'gambler', name: "Gambler's ruin (fair coin, goal 5)", states: '0, 1, 2, 3, 4, 5', matrix: gambler(), continuous: false, x0: '0, 0, 1, 0, 0, 0', blurb: 'Start with some money, win or lose 1 with equal chance, stop at 0 or 5. States 0 and 5 are absorbing.' },
  { id: 'cycle', name: 'Random walk on a 6-cycle (periodic)', states: 'A, B, C, D, E, F', matrix: cycle(), continuous: false, x0: '1, 0, 0, 0, 0, 0', blurb: 'Step left or right with equal chance around a ring of 6. The period is 2, so P^n never settles but the stationary distribution is uniform.' },
  { id: 'pagerank', name: 'PageRank-style (4 pages, damping 0.85)', states: 'Page1, Page2, Page3, Page4', matrix: pagerank(), continuous: false, x0: '1/4, 1/4, 1/4, 1/4', blurb: 'Surfing 4 web pages: follow a link with chance 0.85, jump anywhere with chance 0.15. The stationary distribution is the PageRank.' },
  { id: 'queue', name: 'Queue birth-death (continuous time)', states: '0, 1, 2, 3, 4', matrix: queue(), continuous: true, x0: '1, 0, 0, 0, 0', blurb: 'A queue holding up to 4 customers: arrivals at rate 1, service at rate 2. The matrix is the generator Q.' },
];

// ---------- Kemeny's constant ----------
/**
 * Kemeny's constant K = sum over j != i of pi_j m_ij, the same for every start i: the mean time to reach a stationary-random target (m_ij = mean first-passage time, m_ii = 0).
 * Equivalent forms: K = trace(Z) - 1 with Z = (I - P + 1 pi)^-1, and K = sum over the other eigenvalues of 1/(1 - lambda) (discrete) or 1/(-lambda) (continuous time).
 * Only defined when one closed class holds every state (an irreducible chain); returns null otherwise.
 */
export function kemenyConstant(c: Chain, stat: Stationary[], pass: (Q | null)[][]): Q | null {
  const n = c.P.length;
  if (n < 2 || stat.length !== 1 || stat[0].states.length !== n) return null;
  const pi = stat[0].pi; let K = Q.ZERO;
  for (let j = 1; j < n; j++) { const m = pass[0][j]; if (m === null) return null; K = K.add(pi[j].mul(m)); }
  return K;
}

// ---------- a chain from a graph ----------
/**
 * A random walk on a graph. Each line is an edge: two node names and an optional positive weight ("A B" or "A, B, 2" or "A -> B 3"). Undirected edges go both ways
 * (a loop A A counts once); directed edges only from the first to the second. From a node the walk follows an edge with probability weight / total weight. `lazy` keeps
 * the walk in place with probability 1/2 (P = (I + P)/2), which makes a bipartite graph aperiodic.
 */
export function chainFromGraph(text: string, o: { directed?: boolean; lazy?: boolean } = {}): { names: string[]; matrix: string } {
  const names: string[] = [], idx = new Map<string, number>(), edgesL: [number, number, Q][] = [];
  const node = (t: string) => { if (!idx.has(t)) { idx.set(t, names.length); names.push(t); } return idx.get(t)!; };
  const lines = text.split(/\n/).map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean);
  if (!lines.length) throw new MarkovError('Type the edges of the graph, one per line, like "A B" or "A B 2" (the number is the weight).');
  lines.forEach((l, k) => {
    const t = l.split(/[\s,;]+/).filter((x) => x && !/^(-+>?|<-+>?|→|↔|—|–)$/.test(x));
    if (t.length < 2 || t.length > 3) throw new MarkovError(`Line ${k + 1} ("${l}") should have two node names and an optional weight.`);
    let w = Q.ONE;
    if (t.length === 3) { try { w = parseQ(t[2]); } catch { throw new MarkovError(`Line ${k + 1}: the weight "${t[2]}" is not a number.`); } if (w.sign() <= 0) throw new MarkovError(`Line ${k + 1}: a weight must be above 0.`); }
    edgesL.push([node(t[0]), node(t[1]), w]);
  });
  const n = names.length;
  if (n > 30) throw new MarkovError(`This tool takes up to 30 states; the graph has ${n} nodes.`);
  const W: Q[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => Q.ZERO));
  for (const [a, b, w] of edgesL) { W[a][b] = W[a][b].add(w); if (!o.directed && a !== b) W[b][a] = W[b][a].add(w); }
  const rows = W.map((r, i) => {
    const tot = r.reduce((s, x) => s.add(x), Q.ZERO);
    if (tot.isZero()) throw new MarkovError(`${names[i]} has no edge leading out of it, so the walk would be stuck there. Add an edge from ${names[i]}.`);
    return r.map((x, j) => { let p = x.div(tot); if (o.lazy) p = p.div(new Q(2n)).add(i === j ? new Q(1n, 2n) : Q.ZERO); return qText(p); }).join(' ');
  });
  return { names, matrix: rows.join('\n') };
}
