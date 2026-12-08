// Pólya urn, generalised urns (Friedman) and the Chinese restaurant process, with the exact formulas to compare against.
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const LG = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
/** ln Gamma(x) for x > 0 (Lanczos, about 15 digits). */
export function lgamma(x: number): number {
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
  x -= 1; let a = 0.99999999999980993; const t = x + 7.5; for (let i = 0; i < 8; i++) a += LG[i] / (x + i + 1);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
export const lbeta = (a: number, b: number) => lgamma(a) + lgamma(b) - lgamma(a + b);
export const betaPdf = (x: number, a: number, b: number) => (x <= 0 || x >= 1 ? (x === 0 && a === 1 ? b : x === 1 && b === 1 ? a : 0) : Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) - lbeta(a, b)));
export const betaMean = (a: number, b: number) => a / (a + b);
export const betaVar = (a: number, b: number) => (a * b) / ((a + b) ** 2 * (a + b + 1));
/** Probability of k red draws in n draws: the beta-binomial law, which is the Pólya urn's distribution at time n. */
export const betaBinomPmf = (n: number, k: number, a: number, b: number) => Math.exp(lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1) + lbeta(a + k, b + n - k) - lbeta(a, b));
/** Probability of one particular sequence of draws (R and B): add s of the drawn colour and t of the other. With t = 0 it depends only on how many of each, never on their order. */
export function seqProb(r0: number, b0: number, s: number, seq: string, t = 0): number {
  let r = r0, b = b0, p = 1;
  for (const c of seq) { p *= (c === 'R' ? r : b) / (r + b); if (c === 'R') { r += s; b += t; } else { b += s; r += t; } }
  return p;
}

export type UrnParams = { r0: number; b0: number; same: number; other: number; draws: number };
export function checkUrn(p: UrnParams): string | null {
  if (!Number.isFinite(p.r0) || !Number.isFinite(p.b0) || p.r0 < 0 || p.b0 < 0) return 'Start with zero or more balls of each colour.';
  if (p.r0 + p.b0 <= 0) return 'The urn is empty: start with at least one ball.';
  if (!(p.same >= 0) || !(p.other >= 0)) return 'Balls added must be zero or more.';
  if (!Number.isInteger(p.draws) || p.draws < 1 || p.draws > 5000) return 'Number of draws: a whole number from 1 to 5000.';
  return null;
}
/** One run: the fraction of red balls after 0..draws draws, and the number of red draws. */
export function runUrn(p: UrnParams, rand: () => number): { frac: Float32Array; redDraws: number } {
  let r = p.r0, b = p.b0, red = 0; const frac = new Float32Array(p.draws + 1); frac[0] = r / (r + b);
  for (let i = 1; i <= p.draws; i++) {
    if (rand() * (r + b) < r) { r += p.same; b += p.other; red++; } else { b += p.same; r += p.other; }
    frac[i] = r / (r + b);
  }
  return { frac, redDraws: red };
}
export type Many = { finals: Float64Array; paths: Float32Array[]; mean: number; sd: number };
export function runMany(p: UrnParams, runs: number, rand: () => number, keep = 60): Many {
  const finals = new Float64Array(runs), paths: Float32Array[] = [];
  for (let k = 0; k < runs; k++) { const o = runUrn(p, rand); finals[k] = o.frac[p.draws]; if (k < keep) paths.push(o.frac); }
  let m = 0; for (const v of finals) m += v; m /= runs; let s = 0; for (const v of finals) s += (v - m) ** 2;
  return { finals, paths, mean: m, sd: Math.sqrt(s / Math.max(1, runs - 1)) };
}
/** What the final fraction does in theory: Beta(r0/s, b0/s) when nothing is added to the other colour, otherwise it settles at 1/2. */
export function theory(p: UrnParams): { kind: 'beta'; a: number; b: number; mean: number; sd: number } | { kind: 'half' } | { kind: 'frozen' } {
  if (p.same === 0 && p.other === 0) return { kind: 'frozen' };
  if (p.other > 0) return { kind: 'half' };
  const a = p.r0 / p.same, b = p.b0 / p.same; return { kind: 'beta', a, b, mean: betaMean(a, b), sd: Math.sqrt(betaVar(a, b)) };
}
export function histogram(vals: ArrayLike<number>, bins: number): number[] { const h = new Array(bins).fill(0); for (let i = 0; i < vals.length; i++) h[Math.min(bins - 1, Math.max(0, Math.floor(vals[i] * bins)))]++; return h; }

// ---------- Chinese restaurant process / Hoppe urn ----------
export type CRP = { tableOf: Uint32Array; sizes: number[]; tablesAt: Uint32Array };
/** Customer m + 1 sits at a new table with probability alpha / (m + alpha), otherwise next to a uniformly chosen earlier customer (so tables grow in proportion to their size). */
export function runCRP(alpha: number, n: number, rand: () => number): CRP {
  const tableOf = new Uint32Array(n), sizes: number[] = [], tablesAt = new Uint32Array(n + 1);
  for (let m = 0; m < n; m++) {
    if (m === 0 || rand() * (m + alpha) < alpha) { tableOf[m] = sizes.length; sizes.push(1); } else { const t = tableOf[Math.floor(rand() * m)]; tableOf[m] = t; sizes[t]++; }
    tablesAt[m + 1] = sizes.length;
  }
  return { tableOf, sizes, tablesAt };
}
/** Exact expected number of tables after n customers: sum of alpha / (alpha + i), i = 0 .. n - 1 (1 for alpha = 0). */
export function expectedTables(alpha: number, n: number): number { if (alpha <= 0) return n > 0 ? 1 : 0; let s = 0; for (let i = 0; i < n; i++) s += alpha / (alpha + i); return s; }
export const approxTables = (alpha: number, n: number) => (alpha <= 0 ? 1 : alpha * Math.log(1 + n / alpha));
/** Probability that customer n + 1 starts a new table is alpha / (n + alpha); the probability a given seating has table sizes (n1 ... nk) is alpha^k prod (n_i - 1)! / (alpha)_n (Ewens). */
export function seatingProb(alpha: number, sizes: number[]): number {
  const n = sizes.reduce((p, v) => p + v, 0); let lg = sizes.length * Math.log(alpha) - (lgamma(alpha + n) - lgamma(alpha));
  for (const s of sizes) lg += lgamma(s); return Math.exp(lg);
}
