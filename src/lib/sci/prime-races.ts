// Prime races: Chebyshev bias, Goldbach comet, prime gaps, twin primes, Li(x) - pi(x). Pure maths, no DOM.
export const C2 = 0.6601618158468696; // twin prime constant
export const EULER = 0.5772156649015329;
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** plain sieve of Eratosthenes up to n (1 = prime) */
export function sieve(n: number): Uint8Array {
  const s = new Uint8Array(n + 1).fill(1); s[0] = 0; if (n >= 1) s[1] = 0;
  for (let i = 2; i * i <= n; i++) if (s[i]) for (let j = i * i; j <= n; j += i) s[j] = 0;
  return s;
}
export const primesUpTo = (n: number): number[] => { const s = sieve(n), out: number[] = []; for (let i = 2; i <= n; i++) if (s[i]) out.push(i); return out; };
/** li(x) = EulerGamma + ln ln x + sum (ln x)^k / (k k!) (all terms positive, accurate to full precision for x up to ~1e13) */
export function li(x: number): number { if (x <= 1) return NaN; const L = Math.log(x); let sum = 0, term = 1; for (let k = 1; k < 400; k++) { term *= L / k; const t = term / k; sum += t; if (t < 1e-17 * sum) break; } return EULER + Math.log(L) + sum; }
/** offset logarithmic integral Li(x) = li(x) - li(2) = integral from 2 to x of dt / ln t */
export const Li = (x: number) => li(x) - li(2);
/** integral from 2 to x of dt / ln^2 t, by Simpson's rule on u = ln t */
export function inv2(x: number): number {
  if (x <= 2) return 0; const a = Math.log(2), b = Math.log(x), n = 4000, h = (b - a) / n, f = (u: number) => Math.exp(u) / (u * u);
  let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3;
}
/** Hardy-Littlewood estimate of the number of twin prime pairs up to x */
export const twinHL = (x: number) => 2 * C2 * inv2(x);

export const RESIDUES = (m: number): number[] => { const r: number[] = []; for (let a = 1; a < m; a++) if (gcd(a, m) === 1) r.push(a); return r; };

export type Result = {
  N: number; m: number; classes: number[]; A: number; B: number; pts: number;
  bounds: Float64Array; counts: Float64Array[]; pi: Float64Array; twin: Float64Array; lo: Float64Array; hi: Float64Array; // lo/hi: lowest and highest value of pi(x;m,A) - pi(x;m,B) inside each slot
  changes: number[]; nChanges: number; firstLead: number; share: [number, number, number]; // share of integers up to N where B leads / tie / A leads
  piN: number; twinN: number; records: { p: number; gap: number }[]; gapHist: Uint32Array; sumGaps: number; lastPrime: number;
};

/** One pass of a segmented sieve that records everything the page draws. Run `step()` repeatedly; it works for about `ms` milliseconds each call. */
export class Race {
  N: number; m: number; classes: number[]; ci: Int16Array; A: number; B: number; pts: number;
  base: number[]; seg = 1 << 19; lo = 3; slot = 0;
  counts: Float64Array[]; cur: Float64Array; r: Result;
  d = 0; leader = 0; lastLeader = 0; prevEvent = 2; prev = 2; twin = 0; piCount = 0; lo2 = 0; hi2 = 0;
  constructor(N: number, m: number, a: number, b: number, pts = 800) {
    this.N = N; this.m = m; this.classes = RESIDUES(m); this.A = a; this.B = b; this.pts = pts;
    this.ci = new Int16Array(m).fill(-1); this.classes.forEach((c, i) => (this.ci[c] = i));
    this.base = primesUpTo(Math.ceil(Math.sqrt(N)) + 1).filter((p) => p > 2);
    const bounds = new Float64Array(pts); let last = 1; for (let i = 0; i < pts; i++) { let v = Math.round(Math.pow(N, (i + 1) / pts)); if (v <= last) v = last + 1; if (i === pts - 1) v = N; bounds[i] = Math.min(v, N); last = bounds[i]; }
    // bounds can overshoot N only when N is tiny: clip duplicates
    this.counts = this.classes.map(() => new Float64Array(pts)); this.cur = new Float64Array(this.classes.length);
    this.r = { N, m, classes: this.classes, A: a, B: b, pts, bounds, counts: this.counts, pi: new Float64Array(pts), twin: new Float64Array(pts), lo: new Float64Array(pts), hi: new Float64Array(pts), changes: [], nChanges: 0, firstLead: 0, share: [0, 0, 0], piN: 0, twinN: 0, records: [], gapHist: new Uint32Array(402), sumGaps: 0, lastPrime: 2 };
    this.lo2 = 0; this.hi2 = 0;
    this.prime(2);
  }
  private flushSlots(upTo: number) {
    // close every slot whose upper bound is below `upTo` (a prime not yet counted)
    const r = this.r;
    while (this.slot < this.pts && r.bounds[this.slot] < upTo) {
      const s = this.slot; for (let c = 0; c < this.cur.length; c++) this.counts[c][s] = this.cur[c];
      r.pi[s] = this.piCount; r.twin[s] = this.twin; r.lo[s] = this.lo2; r.hi[s] = this.hi2; this.lo2 = this.hi2 = this.d; this.slot++;
    }
  }
  private prime(p: number) {
    const r = this.r; this.flushSlots(p);
    const gap = p - this.prev; if (this.piCount > 0) { if (gap < 402) r.gapHist[gap]++; r.sumGaps += gap; if (gap === 2) this.twin++; if (this.records.length === 0 || gap > this.records[this.records.length - 1].gap) this.records.push({ p: this.prev, gap }); }
    this.piCount++; this.prev = p;
    const c = this.ci[p % this.m];
    if (c >= 0) {
      this.cur[c]++;
      const v = this.classes[c];
      if (v === this.A || v === this.B) {
        const old = this.d, ol = old > 0 ? 1 : old < 0 ? -1 : 0; r.share[ol + 1] += p - this.prevEvent; this.prevEvent = p;
        this.d += v === this.A ? 1 : -1; const nl = this.d > 0 ? 1 : this.d < 0 ? -1 : 0;
        if (nl !== 0 && nl !== this.leader) { if (this.leader !== 0) { r.nChanges++; if (r.changes.length < 400) r.changes.push(p); } else r.firstLead = p; this.leader = nl; }
        if (this.d < this.lo2) this.lo2 = this.d; if (this.d > this.hi2) this.hi2 = this.d;
      }
    }
  }
  get records() { return this.r.records; }
  done = false;
  /** returns progress 0..1 */
  step(ms = 25): number {
    const t0 = performance.now();
    while (this.lo <= this.N && performance.now() - t0 < ms) {
      const lo = this.lo, hi = Math.min(this.N, lo + this.seg - 1), len = hi - lo + 1, mark = new Uint8Array(len);
      for (const p of this.base) { if (p * p > hi) break; let j = Math.max(p * p, Math.ceil(lo / p) * p); if (!(j & 1)) j += p; for (; j <= hi; j += 2 * p) mark[j - lo] = 1; }
      for (let x = lo | 1; x <= hi; x += 2) if (!mark[x - lo]) this.prime(x);
      this.lo = hi + 1;
    }
    if (this.lo > this.N && !this.done) this.finish();
    return Math.min(1, (this.lo - 3) / Math.max(1, this.N - 2));
  }
  private finish() {
    const r = this.r; this.done = true; this.flushSlots(Infinity);
    const old = this.d, ol = old > 0 ? 1 : old < 0 ? -1 : 0; r.share[ol + 1] += this.N + 1 - this.prevEvent;
    r.piN = this.piCount; r.twinN = this.twin; r.lastPrime = this.prev;
  }
  /** run to the end (used by the tests) */
  all(): Result { while (this.step(1000) < 1 || !this.done) { if (this.done) break; } return this.r; }
}

/** Goldbach comet: g[n] = number of ways to write 2n = p + q with p <= q both prime. Fill n0..n1 (so a page can work in chunks). */
export function goldbachRange(g: Uint16Array, isP: Uint8Array, pr: number[], n0: number, n1: number) {
  for (let n = n0; n <= n1; n++) { const e = 2 * n; let c = 0; for (let i = 0; i < pr.length && pr[i] <= n; i++) if (isP[e - pr[i]]) c++; g[n] = c; }
}
export function goldbach(maxEven: number): { g: Uint16Array; isP: Uint8Array; pr: number[] } {
  const isP = sieve(maxEven), half = maxEven >> 1, g = new Uint16Array(half + 1), pr = primesUpTo(maxEven);
  goldbachRange(g, isP, pr, 2, half); return { g, isP, pr };
}
export const goldbachOne = (e: number, isP: Uint8Array): number => { let c = 0; for (let p = 2; p <= e / 2; p++) if (isP[p] && isP[e - p]) c++; return c; };
/** singular series: product over odd primes p dividing e of (p-1)/(p-2) */
export function singular(e: number): number { let s = 1, n = e; while (n % 2 === 0) n /= 2; for (let p = 3; p * p <= n; p += 2) if (n % p === 0) { s *= (p - 1) / (p - 2); while (n % p === 0) n /= p; } if (n > 1) s *= (n - 1) / (n - 2); return s; }
/** Hardy-Littlewood estimate for the number of Goldbach pairs of e: 2 C2 S(e) * integral_2^(e-2) dt / (ln t ln(e - t)) / 1 (pairs counted with p <= q: half of the ordered count, hence the factor C2 not 2 C2) */
export function goldbachHL(e: number): number {
  const a = 2, b = e / 2, n = 200, h = (b - a) / n, f = (t: number) => 1 / (Math.log(t) * Math.log(e - t)); let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return 2 * C2 * singular(e) * ((s * h) / 3);
}
/** the Goldbach pairs p + q = e with p <= q */
export function decompose(e: number, isP: Uint8Array): [number, number][] { const out: [number, number][] = []; for (let p = 2; p <= e / 2; p++) if (isP[p] && isP[e - p]) out.push([p, e - p]); return out; }
