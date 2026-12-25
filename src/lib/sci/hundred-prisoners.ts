// Pure maths for the 100 prisoners tool: random permutations, cycles, the loop strategy, Josephus, hats.
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Uniform random permutation of 0..n-1 (Fisher-Yates). perm[box] = number inside that box. */
export function randomPerm(n: number, r: () => number): Int32Array { const p = new Int32Array(n); for (let i = 0; i < n; i++) p[i] = i; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = p[i]; p[i] = p[j]; p[j] = t; } return p; }
/** Cycles of a permutation, each as a list starting from its smallest element. */
export function cycles(p: ArrayLike<number>): number[][] { const n = p.length, seen = new Uint8Array(n), out: number[][] = []; for (let i = 0; i < n; i++) { if (seen[i]) continue; const c: number[] = []; let j = i; while (!seen[j]) { seen[j] = 1; c.push(j); j = p[j]; } out.push(c); } return out; }
export function cycleLengths(p: ArrayLike<number>): number[] { return cycles(p).map((c) => c.length); }
export const longestCycle = (p: ArrayLike<number>) => cycleLengths(p).reduce((a, b) => Math.max(a, b), 0);
/** Loop strategy for one prisoner: open box p, then the box named by the number found, up to k boxes. Returns the boxes opened and whether the own number was found. */
export function followLoop(p: ArrayLike<number>, prisoner: number, k: number): { opened: number[]; found: boolean } { const opened: number[] = []; let b = prisoner; for (let s = 0; s < k; s++) { opened.push(b); if (p[b] === prisoner) return { opened, found: true }; b = p[b]; } return { opened, found: false }; }
/** Everyone follows the loop strategy: all succeed exactly when the longest cycle is at most k. */
export function loopWins(p: ArrayLike<number>, k: number) { return longestCycle(p) <= k; }
export function harmonic(n: number) { let s = 0; for (let i = n; i >= 1; i--) s += 1 / i; return s; }
/** Chance that everyone wins with the loop strategy: 1 - (H(n) - H(k)) when k >= n/2. Exact for every k via the DP below. */
export function loopChance(n: number, k: number) { return longestCycleCdf(n, k); }
/** Chance that every prisoner opens k random boxes and all succeed: (k/n)^n (independent guesses is a slight underestimate of the hypergeometric but exact here: each prisoner, alone, finds the number with chance k/n). */
export const randomChance = (n: number, k: number) => Math.pow(k / n, n);
/** P(longest cycle of a random permutation of n is <= k), exact by the recurrence a_m = (1/m) * sum_{j=1..min(k,m)} a_{m-j}. */
export function longestCycleCdf(n: number, k: number) { if (k >= n) return 1; if (k < 1) return n === 0 ? 1 : 0; const a = new Float64Array(n + 1); a[0] = 1; let win = 1; for (let m = 1; m <= n; m++) { a[m] = win / m; win += a[m]; if (m - k >= 0) win -= a[m - k]; } return a[n]; }
/** Exact distribution of the longest cycle: pmf[L] for L = 0..n. */
export function longestCyclePmf(n: number) { const out = new Float64Array(n + 1); let prev = 0; for (let k = 1; k <= n; k++) { const c = longestCycleCdf(n, k); out[k] = c - prev; prev = c; } return out; }
/** E[longest cycle] / n; tends to the Golomb-Dickman constant 0.62432998854... */
export function expectedLongestFraction(n: number) { let e = 0; for (let k = 0; k < n; k++) e += 1 - longestCycleCdf(n, k); return e / n; }
export const GOLOMB_DICKMAN = 0.62432998854355087;
export const EULER_GAMMA = 0.5772156649015329;
/** Derangement count D(n) as a BigInt: D(n) = n D(n-1) + (-1)^n. */
export function derangements(n: number): bigint { let d = 1n; for (let i = 1; i <= n; i++) d = BigInt(i) * d + (i % 2 === 0 ? 1n : -1n); return d; }
export function fixedPointProb(n: number, f: number) { // C(n,f) D(n-f) / n! = D(n-f)/((n-f)! f!), computed with doubles
  if (f > n) return 0; let s = 0, term = 1; for (let i = 0; i <= n - f; i++) { if (i > 0) term /= i; s += (i % 2 ? -1 : 1) * term; } let fact = 1; for (let i = 2; i <= f; i++) fact *= i; return s / fact; }
export const poisson1 = (f: number) => { let fact = 1; for (let i = 2; i <= f; i++) fact *= i; return Math.exp(-1) / fact; };
/** Josephus survivor (1-based) for n people, every k-th removed. */
export function josephus(n: number, k: number) { let r = 0; for (let m = 2; m <= n; m++) r = (r + k) % m; return r + 1; }
/** Josephus with k = 2 by binary rotation: write n = 2^m + L, answer 2L + 1. */
export function josephus2(n: number) { let p = 1; while (p * 2 <= n) p *= 2; return 2 * (n - p) + 1; }
export function josephusOrder(n: number, k: number): number[] { const ppl: number[] = []; for (let i = 1; i <= n; i++) ppl.push(i); const out: number[] = []; let i = 0; while (ppl.length) { i = (i + k - 1) % ppl.length; out.push(ppl.splice(i, 1)[0]); } return out; }
/** Hats: n prisoners in a line, each hat red (1) or blue (0). The last in line says the parity of red hats ahead; each later guess uses that parity and the answers heard. Returns who is right. */
export function hatsParity(hats: number[]): { guesses: number[]; right: boolean[] } { const n = hats.length; const guesses: number[] = new Array(n).fill(0); const right: boolean[] = new Array(n).fill(false); // prisoner 0 sees all others and speaks first
  let par = 0; for (let i = 1; i < n; i++) par ^= hats[i]; guesses[0] = par; right[0] = par === hats[0]; // says "red" for odd, an unavoidable 50/50 about its own hat
  let heard = par; for (let i = 1; i < n; i++) { let seenAhead = 0; for (let j = i + 1; j < n; j++) seenAhead ^= hats[j]; let spoken = 0; for (let j = 1; j < i; j++) spoken ^= guesses[j]; guesses[i] = heard ^ seenAhead ^ spoken; right[i] = guesses[i] === hats[i]; } return { guesses, right }; }
/** Two prisoners, each sees the other's hat: one says "same as his", the other "different". Exactly one is right. */
export function hatsPair(h1: number, h2: number) { const g1 = h2, g2 = 1 - h1; return { g1, g2, right1: g1 === h1, right2: g2 === h2 }; }
/** Warden who has read the strategy: puts the numbers in a single n-cycle, so every prisoner loops through all n boxes and only needs k >= n. */
export function adversarialPerm(n: number, cycle: number): Int32Array { const p = new Int32Array(n); for (let i = 0; i < n; i++) p[i] = i; const c = Math.min(cycle, n); for (let i = 0; i < c; i++) p[i] = (i + 1) % c; return p; }
