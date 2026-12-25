// #T2052 Pseudorandom numbers: middle-square, LCGs, RANDU, xorshift32, PCG32, cycle finding, Hull-Dobell, statistical tests, lattice (spectral) view. Pure code.

// ---------- generators ----------
/** One middle-square step on a `digits`-digit number (von Neumann): square it, keep the middle `digits` digits. */
export function middleStep(x: number, digits: number): number {
  const s = (BigInt(x) * BigInt(x)).toString().padStart(2 * digits, '0'), a = digits / 2;
  return Number(s.slice(a, a + digits));
}
/** x -> (a x + c) mod m, exact for any size (BigInt when the product could pass 2^53). */
export function lcgStep(x: number, a: number, c: number, m: number): number {
  if (a * m < 2 ** 53 && c < 2 ** 52) return (a * x + c) % m;
  return Number((BigInt(a) * BigInt(x) + BigInt(c)) % BigInt(m));
}
export const RANDU = { a: 65539, c: 0, m: 2 ** 31 };
export const MINSTD = { a: 16807, c: 0, m: 2 ** 31 - 1 };
/** Marsaglia's xorshift32 (Marsaglia 2003, Journal of Statistical Software 8(14)): shifts 13, 17, 5. */
export function xorshift32(x: number): number { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return x >>> 0; }
const M64 = (1n << 64n) - 1n, PCG_MULT = 6364136223846793005n;
/** PCG32 (O'Neill 2014, "PCG: A Family of Simple Fast Space-Efficient Statistically Good Algorithms for Random Number Generation"): XSH RR output from a 64-bit LCG. */
export class Pcg32 {
  state = 0n; inc: bigint;
  constructor(initstate: bigint, initseq: bigint) { this.inc = ((initseq << 1n) | 1n) & M64; this.next(); this.state = (this.state + initstate) & M64; this.next(); }
  next(): number {
    const old = this.state; this.state = (old * PCG_MULT + this.inc) & M64;
    const xs = Number((((old >> 18n) ^ old) >> 27n) & 0xffffffffn), rot = Number(old >> 59n);
    return ((xs >>> rot) | (xs << ((-rot) & 31))) >>> 0;
  }
}

export type Kind = 'middle' | 'lcg' | 'randu' | 'minstd' | 'xorshift' | 'pcg';
export type Params = { seed: number; digits?: number; a?: number; c?: number; m?: number; seq?: number };
export type Gen = { name: string; m: number; next: () => number; kind: Kind };
/** Make a generator; `next()` returns the raw integer output, which is in [0, m). */
export function makeGen(kind: Kind, p: Params): Gen {
  switch (kind) {
    case 'middle': { const d = p.digits ?? 4; let x = p.seed; return { kind, name: `middle-square, ${d} digits`, m: 10 ** d, next: () => (x = middleStep(x, d)) }; }
    case 'lcg': case 'randu': case 'minstd': { const q = kind === 'randu' ? RANDU : kind === 'minstd' ? MINSTD : { a: p.a!, c: p.c!, m: p.m! }; let x = p.seed % q.m; return { kind, name: kind === 'lcg' ? `LCG a=${q.a}, c=${q.c}, m=${q.m}` : kind === 'randu' ? 'RANDU' : 'MINSTD', m: q.m, next: () => (x = lcgStep(x, q.a, q.c, q.m)) }; }
    case 'xorshift': { let x = p.seed >>> 0; return { kind, name: 'xorshift32', m: 2 ** 32, next: () => (x = xorshift32(x)) }; }
    case 'pcg': { const g = new Pcg32(BigInt(Math.floor(p.seed)), BigInt(Math.floor(p.seq ?? 54))); return { kind, name: 'PCG32', m: 2 ** 32, next: g.next.bind(g) }; }
  }
}
export function stream(g: Gen, n: number): { raw: number[]; u: number[] } { const raw: number[] = [], u: number[] = []; for (let i = 0; i < n; i++) { const r = g.next(); raw.push(r); u.push(r / g.m); } return { raw, u }; }

// ---------- cycles ----------
/** Brent's cycle detection: steps before the cycle starts (mu) and the cycle length (lam). `capped` if no repeat within `cap` steps. */
export function brent(step: (x: number) => number, x0: number, cap = 4_000_000): { mu: number; lam: number; capped: boolean } {
  let power = 1, lam = 1, tortoise = x0, hare = step(x0), steps = 1;
  while (tortoise !== hare) { if (power === lam) { tortoise = hare; power *= 2; lam = 0; } hare = step(hare); lam++; steps++; if (steps > cap) return { mu: -1, lam: -1, capped: true }; }
  tortoise = hare = x0; for (let i = 0; i < lam; i++) hare = step(hare);
  let mu = 0; while (tortoise !== hare) { tortoise = step(tortoise); hare = step(hare); mu++; }
  return { mu, lam, capped: false };
}
export function primeFactors(m: number): number[] { const f: number[] = []; let n = m; for (let p = 2; p * p <= n; p += p === 2 ? 1 : 2) if (n % p === 0) { f.push(p); while (n % p === 0) n /= p; } if (n > 1) f.push(n); return f; }
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** Hull-Dobell theorem (1962): x -> a x + c mod m has full period m for every seed iff c and m are coprime, a-1 is divisible by every prime factor of m, and by 4 if 4 divides m. */
export function hullDobell(a: number, c: number, m: number): { full: boolean; coprime: boolean; primes: number[]; primesOk: boolean; fourOk: boolean; missing: number[] } {
  const primes = primeFactors(m), coprime = gcd(c % m, m) === 1, missing = primes.filter((p) => (a - 1) % p !== 0), fourOk = m % 4 !== 0 || (a - 1) % 4 === 0;
  return { full: coprime && missing.length === 0 && fourOk, coprime, primes, primesOk: missing.length === 0, fourOk, missing };
}
/** Marsaglia (1968): k-tuples of consecutive outputs of any LCG with modulus m lie on at most (k! m)^(1/k) parallel hyperplanes. */
export const planesBound = (k: number, m: number) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return Math.pow(f * m, 1 / k); };
/** How many hyperplanes s . x = k m the triples fall on, for the dual vector s. */
export function planesCount(raw: number[], s: number[], m: number): number {
  const seen = new Set<number>(); for (let i = 0; i + 2 < raw.length; i++) seen.add(Math.floor((s[0] * raw[i] + s[1] * raw[i + 1] + s[2] * raw[i + 2]) / m)); return seen.size;
}

// ---------- spectral test (lattice) ----------
const bsq = (v: [bigint, bigint]) => v[0] * v[0] + v[1] * v[1];
/** 2-D spectral test: the shortest vector s with s1 + a s2 = 0 (mod m). Pairs (x, a x) lie on parallel lines 1/|s| apart. Gauss lattice reduction, exact. */
export function nu2(a: number, m: number): { nu: number; s: [number, number] } {
  const M = BigInt(m); let b1: [bigint, bigint] = [M, 0n], b2: [bigint, bigint] = [((-BigInt(a) % M) + M) % M, 1n];
  for (;;) {
    if (bsq(b2) < bsq(b1)) [b1, b2] = [b2, b1];
    const dot = b1[0] * b2[0] + b1[1] * b2[1], n = bsq(b1); let q = dot / n; const r = dot - q * n; if (2n * (r < 0n ? -r : r) > n) q += dot >= 0n ? 1n : -1n;
    if (q === 0n) break; b2 = [b2[0] - q * b1[0], b2[1] - q * b1[1]];
  }
  const s = bsq(b1) <= bsq(b2) ? b1 : b2; return { nu: Math.sqrt(Number(bsq(s))), s: [Number(s[0]), Number(s[1])] };
}
/** 3-D spectral test by search: shortest s with s1 + a s2 + a^2 s3 = 0 (mod m) among |s2|, |s3| <= B. Exact when the answer is at most B. */
export function nu3(a: number, m: number, B = 300): { nu: number; s: [number, number, number]; exact: boolean } {
  const M = BigInt(m), A = BigInt(a) % M, A2 = (A * A) % M; let best = Infinity, bs: [number, number, number] = [0, 0, 0];
  for (let s3 = -B; s3 <= B; s3++) for (let s2 = -B; s2 <= B; s2++) {
    if (s2 === 0 && s3 === 0) continue;
    let r = Number((((-(A * BigInt(s2) + A2 * BigInt(s3))) % M) + M) % M); const cands = [r, r - m];
    for (const s1 of cands) { const n2 = s1 * s1 + s2 * s2 + s3 * s3; if (n2 < best) { best = n2; bs = [s1, s2, s3]; } }
  }
  const nu = Math.sqrt(best); return { nu, s: bs, exact: nu <= B };
}

// ---------- p-values ----------
function lnGamma(x: number): number { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const k of c) s += k / ++y; return -t + Math.log((2.5066282746310005 * s) / x); }
/** Regularised upper incomplete gamma Q(a, x) (Numerical Recipes, series and continued fraction). */
export function gammaQ(a: number, x: number): number {
  if (x <= 0) return 1;
  if (x < a + 1) { let ap = a, sum = 1 / a, del = sum; for (let n = 0; n < 500; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-15) break; } return 1 - sum * Math.exp(-x + a * Math.log(x) - lnGamma(a)); }
  let b = x + 1 - a, c = 1 / 1e-300, d = 1 / b, h = d;
  for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-15) break; }
  return Math.exp(-x + a * Math.log(x) - lnGamma(a)) * h;
}
export const chiP = (stat: number, df: number) => (df <= 0 ? 1 : gammaQ(df / 2, stat / 2));
export const normP2 = (z: number) => gammaQ(0.5, (z * z) / 2);

// ---------- tests on a stream u in [0, 1) ----------
export type TestResult = { id: string; name: string; stat: number; df: number | null; p: number; detail: string; verdict: 'ok' | 'fails' | 'too regular' | 'n/a' };
const verdict = (p: number): TestResult['verdict'] => (!Number.isFinite(p) ? 'n/a' : p < 0.001 ? 'fails' : p > 0.999 ? 'too regular' : 'ok');
const res = (id: string, name: string, stat: number, df: number | null, p: number, detail: string): TestResult => ({ id, name, stat, df, p, detail, verdict: verdict(p) });
export function chiBins(u: number[], bins: number): TestResult {
  const c = new Array(bins).fill(0); for (const v of u) c[Math.min(bins - 1, Math.floor(v * bins))]++; const e = u.length / bins; let x = 0; for (const k of c) x += (k - e) ** 2 / e;
  return res('bins', `Chi-square, ${bins} bins`, x, bins - 1, chiP(x, bins - 1), `each bin should hold about ${(e).toFixed(1)}; the fullest holds ${Math.max(...c)}, the emptiest ${Math.min(...c)}`);
}
export function serialPairs(u: number[], grid = 8): TestResult {
  const np = Math.floor(u.length / 2), g = Math.max(2, Math.min(grid, Math.floor(Math.sqrt(np / 5)))), c = new Array(g * g).fill(0);
  for (let i = 0; i < np; i++) c[Math.min(g - 1, Math.floor(u[2 * i] * g)) * g + Math.min(g - 1, Math.floor(u[2 * i + 1] * g))]++;
  const e = np / (g * g); let x = 0; for (const k of c) x += (k - e) ** 2 / e; const empty = c.filter((k) => k === 0).length;
  return res('pairs', `Serial pairs, ${g}×${g} cells`, x, g * g - 1, chiP(x, g * g - 1), `${np} non-overlapping pairs; ${empty} of ${g * g} cells are empty`);
}
/** Wald-Wolfowitz runs test on "at least 0.5" against "below 0.5". */
export function runsTest(u: number[]): TestResult {
  let n1 = 0, n2 = 0, runs = 0, prev = -1; for (const v of u) { const b = v >= 0.5 ? 1 : 0; if (b) n1++; else n2++; if (b !== prev) runs++; prev = b; }
  const n = n1 + n2; if (n1 === 0 || n2 === 0 || n < 20) return res('runs', 'Runs above and below 0.5', NaN, null, n1 === 0 || n2 === 0 ? 0 : NaN, 'all values on one side or too few values');
  const mu = (2 * n1 * n2) / n + 1, sd = Math.sqrt((2 * n1 * n2 * (2 * n1 * n2 - n)) / (n * n * (n - 1))), z = (runs - mu) / sd;
  return res('runs', 'Runs above and below 0.5', z, null, normP2(z), `${runs} runs seen, ${mu.toFixed(1)} expected (z = ${z.toFixed(2)})`);
}
/** Gap test (Knuth 3.3.2): gaps between visits to [0, 0.1) are geometric; chi-square on gap lengths. */
export function gapTest(u: number[], levels = 0): TestResult {
  // with only a few possible values the range [0, hi) must end between two of them
  const hi = levels && levels <= 4096 ? Math.max(1, Math.round(0.1 * levels)) / levels : 0.1;
  const gaps: number[] = []; let last = -1; u.forEach((v, i) => { if (v < hi) { if (last >= 0) gaps.push(i - last - 1); last = i; } });
  const ng = gaps.length; if (ng < 30) return res('gap', `Gaps between visits to [0, ${hi})`, NaN, null, ng === 0 ? 0 : NaN, ng === 0 ? `the range [0, ${hi}) is never visited` : `only ${ng} gaps: too few to test`);
  const q = 1 - hi; let t = 0; while (ng * hi * Math.pow(q, t) >= 5 && t < 60) t++; const cnt = new Array(t + 1).fill(0); for (const g of gaps) cnt[Math.min(g, t)]++;
  let x = 0; for (let r = 0; r <= t; r++) { const e = r < t ? ng * hi * Math.pow(q, r) : ng * Math.pow(q, t); x += (cnt[r] - e) ** 2 / e; }
  return res('gap', `Gaps between visits to [0, ${hi})`, x, t, chiP(x, t), `${ng} gaps; the average gap is ${(gaps.reduce((a, b) => a + b, 0) / ng).toFixed(2)} (expected ${(q / hi).toFixed(2)})`);
}
export function runAll(u: number[], levels = 0): TestResult[] { return [chiBins(u, levels && levels < 16 ? levels : 16), serialPairs(u), runsTest(u), gapTest(u, levels)]; }
/** The lowest `bits` bits of each raw output as a stream in [0, 1). */
export const lowBits = (raw: number[], bits: number) => raw.map((r) => (r % 2 ** bits) / 2 ** bits);
/** Period of bit j (0 = lowest) of a power-of-two LCG output: 2^(j+1) when a is odd and c is odd. */
export function bitPeriod(raw: number[], j: number, max = 4096): number {
  const b = raw.map((r) => Math.floor(r / 2 ** j) % 2), n = Math.min(b.length, max * 2);
  for (let p = 1; p <= max && 2 * p <= n; p++) { let ok = true; for (let i = 0; i + p < n; i++) if (b[i] !== b[i + p]) { ok = false; break; } if (ok) return p; } return -1;
}
