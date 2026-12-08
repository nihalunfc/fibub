// #T1676 Branching processes: Galton-Watson trees, extinction probability, survival curves. Pure maths, no DOM.

export type Family = 'poisson' | 'geometric' | 'binomial' | 'custom';
export type Offspring = { pmf: number[]; mean: number; variance: number; name: string };

/** Tail beyond this much probability is cut off (and the pmf renormalised). */
const TAIL = 1e-16;

/** Offspring law from a family and its numbers. For geometric `a` is the mean; for binomial a = n, b = p. */
export function offspring(family: Family, a: number, b = 0.5, custom: number[] = []): Offspring {
  let pmf: number[] = [];
  let name = '';
  if (family === 'poisson') {
    name = `Poisson(${a})`;
    if (!(a >= 0) || a > 60) throw new Error('The mean must be between 0 and 60.');
    let p = Math.exp(-a), cum = 0;
    for (let k = 0; k < 400; k++) { pmf.push(p); cum += p; if (cum > 1 - TAIL && k > a) break; p = p * a / (k + 1); }
  } else if (family === 'geometric') {
    name = `Geometric(mean ${a})`;
    if (!(a >= 0) || a > 60) throw new Error('The mean must be between 0 and 60.');
    const p = 1 / (1 + a); // P(k) = p (1-p)^k on k = 0, 1, 2, ...
    let t = p, cum = 0;
    for (let k = 0; k < 4000; k++) { pmf.push(t); cum += t; if (cum > 1 - TAIL) break; t *= 1 - p; }
  } else if (family === 'binomial') {
    const n = Math.round(a);
    name = `Binomial(${n}, ${b})`;
    if (!(n >= 1) || n > 60) throw new Error('n must be a whole number from 1 to 60.');
    if (!(b >= 0 && b <= 1)) throw new Error('p must be between 0 and 1.');
    for (let k = 0; k <= n; k++) pmf.push(binom(n, k) * Math.pow(b, k) * Math.pow(1 - b, n - k));
  } else {
    name = 'Custom';
    if (!custom.length) throw new Error('Type the probabilities of 0, 1, 2, ... children, for example 0.2, 0.3, 0.5.');
    if (custom.length > 40) throw new Error('At most 40 probabilities.');
    if (custom.some((v) => !(v >= 0) || !Number.isFinite(v))) throw new Error('Probabilities cannot be negative.');
    const s = custom.reduce((x, y) => x + y, 0);
    if (!(s > 0)) throw new Error('The probabilities add up to zero.');
    if (Math.abs(s - 1) > 1e-6) throw new Error(`The probabilities add up to ${+s.toPrecision(6)}, not 1. Divide each one by ${+s.toPrecision(6)} or press Make them add to 1.`);
    pmf = custom.map((v) => v / s);
  }
  const s = pmf.reduce((x, y) => x + y, 0);
  pmf = pmf.map((v) => v / s);
  let mean = 0, m2 = 0;
  pmf.forEach((p, k) => { mean += k * p; m2 += k * k * p; });
  return { pmf, mean, variance: m2 - mean * mean, name };
}

function binom(n: number, k: number): number { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; }

/** Generating function G(s) = sum p_k s^k (Horner). */
export function gf(pmf: number[], s: number): number { let r = 0; for (let k = pmf.length - 1; k >= 0; k--) r = r * s + pmf[k]; return r; }
/** G'(s). */
export function gfd(pmf: number[], s: number): number { let r = 0; for (let k = pmf.length - 1; k >= 1; k--) r = r * s + k * pmf[k]; return r; }

/** Probability of eventual extinction: the smallest fixed point of G in [0, 1]. */
export function extinction(pmf: number[]): number {
  const m = pmf.reduce((x, p, k) => x + k * p, 0);
  if (pmf[0] <= 0) return pmf.length > 1 && pmf[1] < 1 ? 0 : 1;           // nobody ever dies out unless every family is empty
  if (pmf[0] >= 1) return 1;
  if (m <= 1) return 1;
  // G(s) - s > 0 on [0, q) and < 0 on (q, 1): bisect for the sign change
  let lo = 0, hi = 1 - 1e-13;
  if (gf(pmf, hi) - hi >= 0) return 1;
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (gf(pmf, mid) - mid > 0) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

/** P(Z_n = 0) for n = 0..N, by iterating s -> G(s) from 0 (the cobweb ladder). */
export function dieOutBy(pmf: number[], N: number): number[] {
  const out = [0]; let s = 0;
  for (let n = 1; n <= N; n++) { s = gf(pmf, s); out.push(s); }
  return out;
}

/** The cobweb path for s = G(s) from s0: list of points [x, y]. */
export function cobweb(pmf: number[], s0: number, steps: number): [number, number][] {
  const pts: [number, number][] = []; let s = s0;
  pts.push([s, 0]);
  for (let i = 0; i < steps; i++) { const g = gf(pmf, s); pts.push([s, g]); pts.push([g, g]); s = g; }
  return pts;
}

/** Small seeded random numbers (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Sampler for the offspring law: draws 0, 1, 2, ... by inverting the cumulative sum. */
export function sampler(pmf: number[], rand: () => number): () => number {
  const cum: number[] = []; let c = 0;
  for (const p of pmf) { c += p; cum.push(c); }
  return () => { const u = rand(); let lo = 0, hi = cum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] >= u) hi = m; else lo = m + 1; } return lo; };
}

/** One tree: children counts of every individual, generation by generation. Stops at maxGen or when more than cap individuals are alive. */
export function growTree(pmf: number[], rand: () => number, maxGen: number, cap = 20000): { sizes: number[]; kids: number[][]; exploded: boolean; died: number } {
  const draw = sampler(pmf, rand);
  const sizes = [1]; const kids: number[][] = []; let exploded = false, died = -1;
  let cur = 1;
  for (let g = 0; g < maxGen; g++) {
    const row: number[] = []; let next = 0;
    for (let i = 0; i < cur; i++) { const k = draw(); row.push(k); next += k; }
    if (cur <= 400) kids.push(row); // keep the picture's data small
    sizes.push(next); cur = next;
    if (cur === 0) { died = g + 1; break; }
    if (cur > cap) { exploded = true; break; }
  }
  return { sizes, kids, exploded, died };
}

/** Simulated survival curve: fraction of runs with Z_n > 0, for n = 0..maxGen. A run with `escape` or more individuals is counted as surviving for ever. */
export function simulateSurvival(pmf: number[], runs: number, maxGen: number, seed: number, escape = 300): { alive: number[]; escaped: number; extinctAt: number[] } {
  const rand = rng(seed), draw = sampler(pmf, rand);
  const alive = new Array(maxGen + 1).fill(0); const extinctAt = new Array(maxGen + 2).fill(0); let escaped = 0;
  for (let r = 0; r < runs; r++) {
    let z = 1; alive[0]++;
    let g = 1, gone = false;
    for (; g <= maxGen; g++) {
      if (z >= escape) { for (let h = g; h <= maxGen; h++) alive[h]++; escaped++; gone = true; break; }
      let nz = 0; for (let i = 0; i < z; i++) nz += draw();
      z = nz; if (z === 0) { extinctAt[g]++; gone = true; break; }
      alive[g]++;
    }
    if (!gone) extinctAt[maxGen + 1]++;
  }
  return { alive: alive.map((a) => a / runs), escaped, extinctAt };
}

/** Exact distribution of Z_n by repeated transitions, truncated to K states (mass beyond K is dropped and reported). */
export function exactDistribution(pmf: number[], gens: number, K = 90): { dist: number[][]; lost: number } {
  // power[j] = pmf convolved j times, cut at K
  const power: number[][] = [];
  const zero = new Array(K + 1).fill(0); zero[0] = 1; power.push(zero);
  const base = new Array(K + 1).fill(0); for (let k = 0; k <= K && k < pmf.length; k++) base[k] = pmf[k];
  for (let j = 1; j <= K; j++) {
    const prev = power[j - 1], nxt = new Array(K + 1).fill(0);
    for (let a = 0; a <= K; a++) { const pa = prev[a]; if (pa === 0) continue; for (let b = 0; a + b <= K; b++) nxt[a + b] += pa * base[b]; }
    power.push(nxt);
  }
  let d = new Array(K + 1).fill(0); d[1] = 1;
  const dist = [d.slice()]; let lost = 0;
  for (let g = 1; g <= gens; g++) {
    const nd = new Array(K + 1).fill(0);
    for (let j = 0; j <= K; j++) { const pj = d[j]; if (pj === 0) continue; const row = power[j]; for (let k = 0; k <= K; k++) nd[k] += pj * row[k]; }
    d = nd; dist.push(d.slice());
  }
  const last = dist[gens]; lost = 1 - last.reduce((x, y) => x + y, 0);
  return { dist, lost: Math.max(0, lost) };
}

/** Conditional distribution of Z_n given Z_n > 0 and its mean (the Yaglom limit as n grows, for a subcritical process). */
export function yaglom(pmf: number[], gens: number): { cond: number[]; mean: number; pAlive: number } {
  const { dist } = exactDistribution(pmf, gens, 60);
  const d = dist[gens]; const pAlive = d.slice(1).reduce((x, y) => x + y, 0);
  const cond = d.map((v, k) => (k === 0 || pAlive <= 0 ? 0 : v / pAlive));
  const mean = cond.reduce((x, p, k) => x + k * p, 0);
  return { cond, mean, pAlive };
}

/** Tiny closed-form helpers for the checks and the page text. */
export function meanSize(m: number, n: number): number { return Math.pow(m, n); }
/** Linear-fractional (geometric offspring with mean m): P(Z_n > 0) in closed form. */
export function geometricSurvival(m: number, n: number): number {
  if (Math.abs(m - 1) < 1e-12) return 1 / (n + 1);
  return (Math.pow(m, n) * (m - 1)) / (Math.pow(m, n + 1) - 1);
}
/** Critical case with variance s2: P(Z_n > 0) ~ 2 / (s2 n) (Kolmogorov 1938). */
export function kolmogorov(s2: number, n: number): number { return 2 / (s2 * n); }
