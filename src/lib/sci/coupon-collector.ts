// #T1958 Coupon collector: pure maths, no DOM.
// Draws needed to see every one of n kinds (optionally m copies of each), with equal or unequal chances.

export const harmonic = (n: number) => { let s = 0; for (let k = 1; k <= n; k++) s += 1 / k; return s; };
/** Expected draws for n equally likely kinds: n H_n. */
export const expectedEqual = (n: number) => n * harmonic(n);
/** Variance of the draws for n equally likely kinds: n^2 sum 1/k^2 - n H_n. */
export const varianceEqual = (n: number) => { let s = 0; for (let k = 1; k <= n; k++) s += 1 / (k * k); return n * n * s - n * harmonic(n); };
/** Expected draws to go from j collected to j+1 collected: n / (n - j). */
export const stageCost = (n: number, j: number) => n / (n - j);
/** Expected draws spent on the last r kinds: n H_r. */
export const lastCost = (n: number, r: number) => n * harmonic(Math.min(r, n));

/** Parse a rarity list: numbers separated by spaces, commas or lines; "99*1" means 99 copies of weight 1. */
export function parseWeights(text: string, max = 2000): { w: number[] } | { error: string } {
  const out: number[] = [];
  for (const tok of text.split(/[\s,;]+/).filter(Boolean)) {
    const m = tok.replace(/[x×]/i, '*').split('*');
    let c = 1, v: number;
    if (m.length === 2) { c = Number(m[0]); v = Number(m[1].replace('%', '')); } else if (m.length === 1) v = Number(tok.replace('%', '')); else return { error: `"${tok}" is not a weight. Use a number such as 1 or 0.01, or 99*1 for 99 equal items.` };
    if (!Number.isFinite(v) || !Number.isFinite(c) || c < 1 || c !== Math.floor(c)) return { error: `"${tok}" is not a weight. Use a number such as 1 or 0.01, or 99*1 for 99 equal items.` };
    if (v <= 0) return { error: `Every item needs a weight above 0 ("${tok}" is not). An item that can never appear can never be collected.` };
    if (out.length + c > max) return { error: `At most ${max} items, please.` };
    for (let i = 0; i < c; i++) out.push(v);
  }
  if (out.length < 1) return { error: 'Type at least one weight, for example 1 1 1 1 1 0.1.' };
  return { w: out };
}

// q_m(lambda): chance a Poisson(lambda) count is below m (the kind still missing m copies)
const below = (lam: number, m: number) => { let t = Math.exp(-lam), s = t; for (let j = 1; j < m; j++) { t *= lam / j; s += t; } return Math.min(1, s); };

/** Poissonised survival function of the waiting time: P(not finished by time t) with draws arriving at rate 1. */
function survival(p: number[], m: number, t: number) {
  // P(all kinds have >= m copies) = prod (1 - q_m(p_i t))
  let ls = 0;
  for (const pi of p) { const q = below(pi * t, m); if (q >= 1) return 1; ls += Math.log1p(-q); }
  return -Math.expm1(ls);
}
function simpson(f: (t: number) => number, a: number, b: number, n: number) {
  const h = (b - a) / n; let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}
/** Exact mean and standard deviation of the number of draws (any weights, m copies of each) by integrating the Poissonised survival function. */
export function momentsWeighted(weights: number[], m = 1): { mean: number; sd: number } {
  const tot = weights.reduce((a, b) => a + b, 0), p = weights.map((w) => w / tot);
  let T = 1; while (survival(p, m, T) > 1e-13 && T < 1e12) T *= 2;
  let e1 = 0, e2 = 0, hi = T;
  for (let k = 0; k < 40; k++) {
    const lo = k === 39 ? 0 : hi / 2;
    e1 += simpson((t) => survival(p, m, t), lo, hi, 240);
    e2 += simpson((t) => 2 * t * survival(p, m, t), lo, hi, 240);
    hi = lo; if (lo === 0) break;
  }
  const varTau = e2 - e1 * e1;
  return { mean: e1, sd: Math.sqrt(Math.max(0, varTau - e1)) };
}

/** Exact distribution of the number of PACKS for n equally likely kinds, k different stickers per pack (hypergeometric steps). cdf[M] = P(done within M packs). */
export function exactPacks(n: number, k: number, opts: { tail?: number; maxPacks?: number; maxOps?: number } = {}) {
  const tail = opts.tail ?? 1e-9, maxPacks = opts.maxPacks ?? 400000, maxOps = opts.maxOps ?? 1.2e8;
  k = Math.min(k, n);
  const lf = [0]; for (let i = 1; i <= n; i++) lf.push(lf[i - 1] + Math.log(i));
  const lc = (a: number, b: number) => (b < 0 || b > a ? -Infinity : lf[a] - lf[b] - lf[a - b]);
  // trans[c][j] = chance a pack brings j new kinds when c are held
  const trans: Float64Array[] = [], jlo: number[] = [], jhi: number[] = [];
  for (let c = 0; c <= n; c++) {
    const lo = Math.max(0, k - c), hi = Math.min(k, n - c); jlo.push(lo); jhi.push(hi);
    const a = new Float64Array(k + 1);
    for (let j = lo; j <= hi; j++) a[j] = Math.exp(lc(n - c, j) + lc(c, k - j) - lc(n, k));
    trans.push(a);
  }
  let cur = new Float64Array(n + 1), nxt = new Float64Array(n + 1); cur[0] = 1;
  const cdf = [n === 0 ? 1 : 0]; let ops = 0, capped = false;
  while (cdf[cdf.length - 1] < 1 - tail) {
    if (cdf.length > maxPacks || ops > maxOps) { capped = true; break; }
    nxt.fill(0);
    for (let c = 0; c < n; c++) { const v = cur[c]; if (v < 1e-300) continue; const t = trans[c]; for (let j = jlo[c]; j <= jhi[c]; j++) nxt[c + j] += v * t[j]; ops += jhi[c] - jlo[c] + 1; }
    nxt[n] += cur[n]; [cur, nxt] = [nxt, cur]; cdf.push(Math.min(1, cur[n]));
  }
  let mean = 0, m2 = 0;
  for (let M = 0; M < cdf.length; M++) { const s = 1 - cdf[M]; mean += s; m2 += (2 * M + 1) * s; }
  return { cdf, mean, sd: Math.sqrt(Math.max(0, m2 - mean * mean)), capped, pmf: cdf.map((c, i) => c - (i ? cdf[i - 1] : 0)) };
}
/** Smallest M with P(done within M) >= q, from a cdf array. */
export function quantileCdf(cdf: ArrayLike<number>, q: number) { for (let i = 0; i < cdf.length; i++) if (cdf[i] >= q) return i; return cdf.length; }

export function rng(seed: number) { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Cumulative table for weighted draws. */
export function cumulative(weights: number[]) { const c = new Float64Array(weights.length); let s = 0; weights.forEach((w, i) => { s += w; c[i] = s; }); return c; }
export function pick(cum: Float64Array, u: number) { const x = u * cum[cum.length - 1]; let lo = 0, hi = cum.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] > x) hi = mid; else lo = mid + 1; } return lo; }

export type Sim = { packs: Int32Array; draws: Int32Array };
/** Simulate albums. Each pack holds k stickers (distinct inside the pack when `distinct`, else independent draws). Stops when every kind has m copies. */
export function simulate(weights: number[], k: number, m: number, runs: number, seed: number, distinct = false, maxPacks = 5e6): Sim {
  const n = weights.length, R = rng(seed), cum = cumulative(weights), uniform = weights.every((w) => w === weights[0]);
  const packs = new Int32Array(runs), draws = new Int32Array(runs), have = new Int32Array(n), inPack = new Int32Array(Math.max(1, k));
  for (let r = 0; r < runs; r++) {
    have.fill(0); let done = 0, np = 0, nd = 0;
    while (done < n && np < maxPacks) {
      np++;
      for (let s = 0; s < k; s++) {
        let it: number;
        for (;;) { it = uniform ? Math.floor(R() * n) : pick(cum, R()); if (!distinct) break; let dup = false; for (let q = 0; q < s; q++) if (inPack[q] === it) { dup = true; break; } if (!dup) break; }
        inPack[s] = it; nd++; if (++have[it] === m) done++;
      }
    }
    packs[r] = np; draws[r] = nd;
  }
  return { packs, draws };
}
export function empiricalCdf(sorted: ArrayLike<number>, M: number) { let lo = 0, hi = sorted.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (sorted[mid] <= M) lo = mid + 1; else hi = mid; } return lo / sorted.length; }
export function quantileSorted(sorted: ArrayLike<number>, q: number) { return sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(q * sorted.length) - 1))]; }
