// Replicator dynamics (#T1633): evolutionary games on the simplex with 2 or 3 strategies. Plain TypeScript, no DOM.
//   x'_i = x_i ((A x)_i - x . A x)

export type Mat = number[][];

/** Right-hand side of the replicator equation. */
export function field(A: Mat, x: number[]): number[] {
  const n = x.length, pay = new Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) pay[i] += A[i][j] * x[j];
  let avg = 0; for (let i = 0; i < n; i++) avg += x[i] * pay[i];
  return x.map((xi, i) => xi * (pay[i] - avg));
}

export const payoffs = (A: Mat, x: number[]) => A.map((r) => r.reduce((s, a, j) => s + a * x[j], 0));
export const meanPayoff = (A: Mat, x: number[]) => payoffs(A, x).reduce((s, p, i) => s + p * x[i], 0);

/** One step of Euler or classical Runge-Kutta 4. The sum of x stays 1 (up to rounding) either way. */
export function step(A: Mat, x: number[], h: number, method: 'rk4' | 'euler' = 'rk4'): number[] {
  const n = x.length;
  if (method === 'euler') { const k = field(A, x); return x.map((v, i) => v + h * k[i]); }
  const k1 = field(A, x), k2 = field(A, x.map((v, i) => v + 0.5 * h * k1[i])), k3 = field(A, x.map((v, i) => v + 0.5 * h * k2[i])), k4 = field(A, x.map((v, i) => v + h * k3[i]));
  return Array.from({ length: n }, (_, i) => x[i] + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}

/** Trajectory from x0 for time T. Stops early if a share leaves [0, 1] by more than a hair. */
export function trajectory(A: Mat, x0: number[], T: number, h: number, method: 'rk4' | 'euler' = 'rk4'): { t: number[]; x: number[][]; left: boolean } {
  const t = [0], x = [x0.slice()]; let cur = x0.slice(), left = false;
  const N = Math.min(200000, Math.ceil(T / h));
  for (let k = 1; k <= N; k++) {
    cur = step(A, cur, h, method);
    if (cur.some((v) => !Number.isFinite(v) || v < -1e-9 || v > 1 + 1e-9)) { left = true; break; }
    t.push(k * h); x.push(cur);
  }
  return { t, x, left };
}

/** Solve M z = b by Gaussian elimination with partial pivoting; null if singular. */
export function solve(M: Mat, b: number[]): number[] | null {
  const n = b.length, a = M.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    if (Math.abs(a[p][c]) < 1e-11) return null;
    [a[c], a[p]] = [a[p], a[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = a[r][c] / a[c][c]; for (let k = c; k <= n; k++) a[r][k] -= f * a[c][k]; }
  }
  return a.map((r, i) => r[n] / r[i]);
}

/** Eigenvalues of a 1x1 or 2x2 real matrix as [re, im] pairs. */
export function eigs(J: Mat): [number, number][] {
  if (J.length === 1) return [[J[0][0], 0]];
  const [a, b, c, d] = [J[0][0], J[0][1], J[1][0], J[1][1]], tr = a + d, det = a * d - b * c, disc = tr * tr / 4 - det;
  if (disc >= 0) { const s = Math.sqrt(disc); return [[tr / 2 + s, 0], [tr / 2 - s, 0]]; }
  const s = Math.sqrt(-disc); return [[tr / 2, s], [tr / 2, -s]];
}

/** Jacobian of the replicator field in the coordinates (x_1 .. x_{n-1}), with x_n = 1 - sum. */
export function jacobian(A: Mat, x: number[]): Mat {
  const n = x.length, m = n - 1, e = 1e-6;
  const red = (z: number[]) => { const full = [...z, 1 - z.reduce((s, v) => s + v, 0)]; return field(A, full).slice(0, m); };
  const z = x.slice(0, m), J: Mat = Array.from({ length: m }, () => new Array(m).fill(0));
  for (let j = 0; j < m; j++) {
    const zp = z.slice(), zm = z.slice(); zp[j] += e; zm[j] -= e;
    const p = red(zp), q = red(zm);
    for (let i = 0; i < m; i++) J[i][j] = (p[i] - q[i]) / (2 * e);
  }
  return J;
}

export type Kind = 'stable node' | 'stable spiral' | 'unstable node' | 'unstable spiral' | 'saddle' | 'centre (neutral cycles)' | 'degenerate (flat in some direction)';
export function classify(ev: [number, number][]): Kind {
  const tol = 1e-6, spiral = ev.some((e) => Math.abs(e[1]) > tol);
  const re = ev.map((e) => e[0]);
  if (re.every((r) => Math.abs(r) < tol)) return spiral ? 'centre (neutral cycles)' : 'degenerate (flat in some direction)';
  if (re.some((r) => Math.abs(r) < tol)) return 'degenerate (flat in some direction)';
  if (re.every((r) => r < 0)) return spiral ? 'stable spiral' : 'stable node';
  if (re.every((r) => r > 0)) return spiral ? 'unstable spiral' : 'unstable node';
  return 'saddle';
}

/** Evolutionarily stable strategy test (Maynard Smith): checks x against every other strategy y on a fine grid of the simplex. */
export function isESS(A: Mat, x: number[]): boolean {
  const n = x.length, M = 200, scale = Math.max(1e-12, ...A.flat().map(Math.abs)), tol = 1e-9 * scale;
  const ys: number[][] = [];
  if (n === 2) for (let i = 0; i <= M; i++) ys.push([i / M, 1 - i / M]);
  else for (let i = 0; i <= 60; i++) for (let j = 0; i + j <= 60; j++) ys.push([i / 60, j / 60, (60 - i - j) / 60]);
  const xAx = meanPayoff(A, x);
  for (const y of ys) {
    if (y.reduce((s, v, i) => s + Math.abs(v - x[i]), 0) < 1e-9) continue;
    const yAx = y.reduce((s, v, i) => s + v * payoffs(A, x)[i], 0);
    const a = xAx - yAx;
    if (a < -tol) return false;
    if (a <= tol) { const xAy = x.reduce((s, v, i) => s + v * payoffs(A, y)[i], 0), yAy = meanPayoff(A, y); if (!(xAy - yAy > tol)) return false; }
  }
  return true;
}

export type Rest = { x: number[]; support: number[]; eig: [number, number][]; kind: Kind; ess: boolean };
/** Every rest point whose support is a subset S: the payoffs of the strategies in S are all equal. */
export function restPoints(A: Mat): { points: Rest[]; flat: boolean } {
  const n = A.length, out: Rest[] = []; let flat = false;
  for (let mask = 1; mask < 1 << n; mask++) {
    const S = [...Array(n).keys()].filter((i) => mask & (1 << i)), k = S.length;
    let x: number[] | null = null;
    if (k === 1) { x = new Array(n).fill(0); x[S[0]] = 1; }
    else {
      const M: Mat = Array.from({ length: k + 1 }, () => new Array(k + 1).fill(0)), b = new Array(k + 1).fill(0);
      for (let i = 0; i < k; i++) { for (let j = 0; j < k; j++) M[i][j] = A[S[i]][S[j]]; M[i][k] = -1; }
      for (let j = 0; j < k; j++) M[k][j] = 1; b[k] = 1;
      const sol = solve(M, b);
      if (!sol) { flat = true; continue; }
      if (sol.slice(0, k).some((v) => v <= 1e-9)) continue;
      x = new Array(n).fill(0); S.forEach((s, i) => { x[s] = sol[i]; });
    }
    const eig = eigs(jacobian(A, x));
    out.push({ x, support: S, eig, kind: classify(eig), ess: isESS(A, x) });
  }
  return { points: out, flat };
}

/** Is a strategy strictly dominated by another pure strategy? */
export const dominated = (A: Mat): number[] => A.map((_, i) => i).filter((i) => A.some((_, j) => j !== i && A[j].every((v, c) => v > A[i][c])));

// ---------- Moran process ----------
/** Payoff-to-fitness map and exact fixation probability of one A mutant in a population of N B's (A vs A = a, A vs B = b, B vs A = c, B vs B = d). */
export function moranFitness(N: number, A2: Mat, w: number, j: number): [number, number] {
  const [a, b, c, d] = [A2[0][0], A2[0][1], A2[1][0], A2[1][1]];
  const pa = (a * (j - 1) + b * (N - j)) / (N - 1), pb = (c * j + d * (N - j - 1)) / (N - 1);
  return [Math.max(1e-9, 1 - w + w * pa), Math.max(1e-9, 1 - w + w * pb)];
}
export function fixation(N: number, A2: Mat, w: number): { rhoA: number; rhoB: number } {
  let sa = 0, pa = 1, sb = 0, pb = 1;
  for (let k = 1; k <= N - 1; k++) {
    const [f, g] = moranFitness(N, A2, w, k); pa *= g / f; sa += pa;
    const [f2, g2] = moranFitness(N, A2, w, N - k); pb *= f2 / g2; sb += pb;
  }
  return { rhoA: 1 / (1 + sa), rhoB: 1 / (1 + sb) };
}
export function mulberry32(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** One Moran run (birth-death) from j0 A's until one type takes over or maxSteps. Returns the number of A's over time and who won. */
export function moranRun(N: number, A2: Mat, w: number, j0: number, rnd: () => number, maxSteps = 200000): { path: number[]; winner: 'A' | 'B' | null } {
  let j = j0; const path = [j];
  for (let s = 0; s < maxSteps && j > 0 && j < N; s++) {
    const [f, g] = moranFitness(N, A2, w, j), pA = (j * f) / (j * f + (N - j) * g);
    const birthA = rnd() < pA, dieA = rnd() < j / N;   // the offspring replaces a random individual (possibly itself)
    if (birthA && !dieA) j++; else if (!birthA && dieA) j--;
    path.push(j);
  }
  return { path, winner: j === N ? 'A' : j === 0 ? 'B' : null };
}
