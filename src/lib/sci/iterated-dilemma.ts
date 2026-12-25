// Iterated prisoner's dilemma: strategies, matches with noise and random endings, Axelrod-style tournaments, replicator dynamics,
// the shadow of the future, backward induction, zero-determinant strategies and the Nowak-May spatial game.
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export type Pay = { T: number; R: number; P: number; S: number };
export const AXELROD: Pay = { T: 5, R: 3, P: 1, S: 0 };
/** Dilemma conditions: T > R > P > S and 2R > T + S. `weak` allows P = S (the Nowak-May game). */
export function checkPay(p: Pay, weak = false): string | null {
  if (![p.T, p.R, p.P, p.S].every(Number.isFinite)) return 'Payoffs must be numbers.';
  if (!(p.T > p.R && p.R > p.P && (weak ? p.P >= p.S : p.P > p.S))) return weak ? 'Use T > R > P and P at least S.' : 'Use T > R > P > S: temptation beats reward beats punishment beats sucker.';
  if (!(2 * p.R > p.T + p.S)) return 'Use 2R > T + S, so taking turns to exploit each other does not beat steady cooperation.';
  return null;
}
/** 1 = cooperate, 0 = defect. Index of the last round's outcome from a player's own view: CC 0, CD 1 (I cooperated, they defected), DC 2, DD 3. */
export const stateIndex = (my: number, opp: number) => (my ? (opp ? 0 : 1) : opp ? 2 : 3);
export type Mem1 = { first: number; p: [number, number, number, number] };
export type Strat = { id: string; name: string; short: string; mem1?: Mem1; make: (rand: () => number) => (my: number[], opp: number[]) => number };
const mem1Move = (m: Mem1, rand: () => number) => (my: number[], opp: number[]) => {
  const t = my.length; const pc = t === 0 ? m.first : m.p[stateIndex(my[t - 1], opp[t - 1])]; return rand() < pc ? 1 : 0;
};
const M1 = (id: string, name: string, short: string, first: number, p: [number, number, number, number]): Strat => ({ id, name, short, mem1: { first, p }, make: (rand) => mem1Move({ first, p }, rand) });
export const customStrat = (first: number, p: [number, number, number, number]): Strat => M1('custom', 'Your memory-one strategy', 'You', first, p);
/** Generous tit for tat: forgive a defection with chance g = min(1 - (T-R)/(R-S), (R-P)/(T-P)) (Nowak and Sigmund 1992). */
export const generosity = (pay: Pay) => Math.max(0, Math.min(1 - (pay.T - pay.R) / (pay.R - pay.S), (pay.R - pay.P) / (pay.T - pay.P)));
export function strategies(pay: Pay = AXELROD): Strat[] {
  const g = generosity(pay);
  return [
    M1('allc', 'Always cooperate', 'ALLC', 1, [1, 1, 1, 1]),
    M1('alld', 'Always defect', 'ALLD', 0, [0, 0, 0, 0]),
    M1('tft', 'Tit for tat', 'TFT', 1, [1, 0, 1, 0]),
    { id: 'tf2t', name: 'Tit for two tats', short: 'TF2T', make: () => (my, opp) => { const t = opp.length; return t >= 2 && opp[t - 1] === 0 && opp[t - 2] === 0 ? 0 : 1; } },
    { id: 'grim', name: 'Grim trigger', short: 'Grim', make: () => { let bad = false; return (my, opp) => { if (opp.length && opp[opp.length - 1] === 0) bad = true; return bad ? 0 : 1; }; } },
    M1('pavlov', 'Pavlov (win-stay, lose-shift)', 'Pavlov', 1, [1, 0, 0, 1]),
    M1('gtft', 'Generous tit for tat', 'GTFT', 1, [1, g, 1, g]),
    M1('random', 'Random', 'Rand', 0.5, [0.5, 0.5, 0.5, 0.5]),
  ];
}
export const payOf = (my: number, opp: number, p: Pay) => (my ? (opp ? p.R : p.S) : opp ? p.T : p.P);

export type Match = { a: number; b: number; rounds: number; ma: number[]; mb: number[] };
/** Play one match. Each intended move is flipped with chance `noise`; `w` > 0 ends the game at random after each round (a geometric length), otherwise `rounds` rounds are played. */
export function play(sa: Strat, sb: Strat, o: { rounds: number; noise: number; w: number; pay: Pay }, rand: () => number): Match {
  const fa = sa.make(rand), fb = sb.make(rand), ma: number[] = [], mb: number[] = []; let a = 0, b = 0;
  const cap = o.w > 0 ? 5000 : o.rounds;
  for (let t = 0; t < cap; t++) {
    let x = fa(ma, mb), y = fb(mb, ma);
    if (o.noise > 0) { if (rand() < o.noise) x = 1 - x; if (rand() < o.noise) y = 1 - y; }
    ma.push(x); mb.push(y); a += payOf(x, y, o.pay); b += payOf(y, x, o.pay);
    if (o.w > 0 && rand() >= o.w) break;
  }
  return { a, b, rounds: ma.length, ma, mb };
}
export type Tour = { names: string[]; M: number[][]; mean: number[]; order: number[]; total: number[] };
/** Round-robin including each strategy against its own twin. M[i][j] = average score per round of i against j. */
export function tournament(ss: Strat[], o: { rounds: number; noise: number; w: number; pay: Pay }, repeats: number, rand: () => number): Tour {
  const n = ss.length, M = ss.map(() => new Array(n).fill(0)), R = ss.map(() => new Array(n).fill(0));
  for (let i = 0; i < n; i++) for (let j = i; j < n; j++) {
    let si = 0, sj = 0, rr = 0;
    for (let k = 0; k < repeats; k++) { const m = play(ss[i], ss[j], o, rand); si += m.a; sj += m.b; rr += m.rounds; }
    if (i === j) { M[i][i] = (si + sj) / (2 * rr); R[i][i] = rr; } else { M[i][j] = si / rr; M[j][i] = sj / rr; }
  }
  const mean = M.map((r) => r.reduce((a, b) => a + b, 0) / n), order = mean.map((_, i) => i).sort((a, b) => mean[b] - mean[a]);
  return { names: ss.map((s) => s.name), M, mean, order, total: mean.map((m) => m * n * o.rounds) };
}
/** Replicator dynamics on a payoff matrix: share_i grows with its average payoff against the current population. */
export function replicator(M: number[][], x0: number[], gens: number): number[][] {
  const out = [x0.slice()]; let x = x0.slice();
  for (let g = 0; g < gens; g++) {
    const f = M.map((r) => r.reduce((a, v, j) => a + v * x[j], 0)), mean = f.reduce((a, v, i) => a + v * x[i], 0);
    x = x.map((v, i) => (mean > 0 ? (v * f[i]) / mean : v)); const s = x.reduce((a, b) => a + b, 0); x = x.map((v) => v / s); out.push(x.slice());
  }
  return out;
}
// ---------- exact results for memory-one strategies ----------
const noisy = (p: number, e: number) => p * (1 - e) + (1 - p) * e;
/** One round of the Markov chain on the outcome (X, Y): rows and columns CC, CD, DC, DD from X's point of view. */
function chain(x: Mem1, y: Mem1, e: number): number[][] {
  const P: number[][] = [];
  for (let s = 0; s < 4; s++) {
    const xm = s < 2 ? 1 : 0, ym = s % 2 === 0 ? 1 : 0, px = noisy(x.p[stateIndex(xm, ym)], e), py = noisy(y.p[stateIndex(ym, xm)], e);
    P.push([px * py, px * (1 - py), (1 - px) * py, (1 - px) * (1 - py)]);
  }
  return P;
}
const start = (x: Mem1, y: Mem1, e: number) => { const px = noisy(x.first, e), py = noisy(y.first, e); return [px * py, px * (1 - py), (1 - px) * py, (1 - px) * (1 - py)]; };
const step = (d: number[], P: number[][]) => { const o = [0, 0, 0, 0]; for (let s = 0; s < 4; s++) for (let t = 0; t < 4; t++) o[t] += d[s] * P[s][t]; return o; };
const pays = (pay: Pay) => ({ x: [pay.R, pay.S, pay.T, pay.P], y: [pay.R, pay.T, pay.S, pay.P] });
/** Exact expected average payoff per round over `rounds` rounds for two memory-one strategies; with `w` > 0 the exact discounted average instead (game continues with chance w). */
export function exactMem1(x: Mem1, y: Mem1, pay: Pay, o: { rounds: number; noise: number; w?: number }): { x: number; y: number } {
  const P = chain(x, y, o.noise), pp = pays(pay); let d = start(x, y, o.noise), ax = 0, ay = 0, wt = 0;
  const w = o.w ?? 0, N = w > 0 ? Math.ceil(Math.log(1e-12) / Math.log(w)) : o.rounds;
  for (let t = 0; t < N; t++) { const k = w > 0 ? w ** t : 1; for (let s = 0; s < 4; s++) { ax += k * d[s] * pp.x[s]; ay += k * d[s] * pp.y[s]; } wt += k; d = step(d, P); }
  return { x: ax / wt, y: ay / wt };
}
/** Long-run average payoffs per round of two memory-one strategies (Cesaro average of the chain). */
export function longRun(x: Mem1, y: Mem1, pay: Pay, noise = 0): { x: number; y: number; dist: number[] } {
  const P = chain(x, y, noise), pp = pays(pay); let d = start(x, y, noise); const N = 6000, avg = [0, 0, 0, 0];
  for (let t = 0; t < N; t++) { d = step(d, P); if (t >= N / 2) for (let s = 0; s < 4; s++) avg[s] += d[s] / (N / 2); }
  return { x: avg.reduce((a, v, s) => a + v * pp.x[s], 0), y: avg.reduce((a, v, s) => a + v * pp.y[s], 0), dist: avg };
}
/** Press-Dyson extortion strategy: forces (X's payoff - P) = chi (Y's payoff - P) against any opponent. Returns the strategy with the largest allowed phi, or null. */
export function zdExtort(pay: Pay, chi: number): { p: [number, number, number, number]; phi: number } | null {
  if (!(chi >= 1)) return null; const { T, R, P, S } = pay;
  const a = (1 - chi) * (R - P), b = (S - P) - chi * (T - P), c = (T - P) - chi * (S - P);
  // p = (1 + phi a, 1 + phi b, phi c, 0), each in [0, 1]
  let phi = Infinity; for (const [k, base] of [[a, 1], [b, 1], [c, 0]] as const) { if (k < 0) phi = Math.min(phi, base / -k); else if (k > 0) phi = Math.min(phi, (1 - base) / k); }
  if (!Number.isFinite(phi) || phi <= 0) return null;
  return { p: [1 + phi * a, 1 + phi * b, phi * c, 0], phi };
}
// ---------- shadow of the future ----------
/** Smallest continuation probability at which tit for tat (or grim) resists always-defect: w >= (T - R) / (T - P). */
export const criticalW = (pay: Pay) => (pay.T - pay.R) / (pay.T - pay.P);
/** Expected total payoffs when the game goes on after each round with chance w (tit for tat against itself, always-defect against tit for tat, and so on). */
export function futureTotals(pay: Pay, w: number) {
  const k = 1 / (1 - w);
  return { tftTft: pay.R * k, alldVsTft: pay.T + (w * pay.P) * k, tftVsAlld: pay.S + (w * pay.P) * k, alldAlld: pay.P * k, meanRounds: k };
}
// ---------- backward induction ----------
/** Strategy j (1..N+1) cooperates in rounds before j and defects from round j on. Matrix of total payoffs, row j against column k, over N rounds. */
export function ladder(N: number, pay: Pay): number[][] {
  return Array.from({ length: N + 1 }, (_, a) => Array.from({ length: N + 1 }, (_, b) => { let s = 0; for (let t = 1; t <= N; t++) s += payOf(t < a + 1 ? 1 : 0, t < b + 1 ? 1 : 0, pay); return s; }));
}
/** Cells (row j, column k, 1-based) where both strategies are best responses to each other. */
export function ladderEquilibria(L: number[][]): [number, number][] {
  const n = L.length, out: [number, number][] = [];
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { let ra = true, rb = true; for (let c = 0; c < n; c++) { if (L[c][b] > L[a][b] + 1e-9) ra = false; if (L[c][a] > L[b][a] + 1e-9) rb = false; } if (ra && rb) out.push([a + 1, b + 1]); }
  return out;
}
// ---------- Nowak-May spatial game ----------
export type Grid = { L: number; cur: Uint8Array; prev: Uint8Array };
export function newGrid(L: number, kind: 'centre' | 'random', rand: () => number, pD = 0.1): Grid {
  const cur = new Uint8Array(L * L).fill(1); // 1 = cooperator
  if (kind === 'centre') cur[Math.floor(L / 2) * L + Math.floor(L / 2)] = 0; else for (let i = 0; i < L * L; i++) cur[i] = rand() < pD ? 0 : 1;
  return { L, cur, prev: cur.slice() };
}
/** One synchronous generation: every cell plays its 8 neighbours and itself, then copies the best-scoring cell in its 3x3 neighbourhood (itself on ties). Edges wrap around. */
export function spatialStep(g: Grid, pay: Pay): Grid {
  const { L, cur } = g, sc = new Float64Array(L * L), nxt = new Uint8Array(L * L);
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const me = cur[y * L + x]; let s = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += payOf(me, cur[((y + dy + L) % L) * L + ((x + dx + L) % L)], pay);
    sc[y * L + x] = s;
  }
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    let best = sc[y * L + x], pick = cur[y * L + x];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const j = ((y + dy + L) % L) * L + ((x + dx + L) % L); if (sc[j] > best + 1e-12) { best = sc[j]; pick = cur[j]; } }
    nxt[y * L + x] = pick;
  }
  return { L, cur: nxt, prev: cur };
}
export const coopShare = (g: Grid) => { let c = 0; for (const v of g.cur) c += v; return c / g.cur.length; };
