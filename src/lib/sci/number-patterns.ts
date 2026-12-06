// Maths for the Number patterns tool: sieve, Ulam and Sacks spirals, times-table chords, Collatz,
// Pascal's triangle mod m, Gaussian primes, pi(x) against x/ln x and li(x), prime gaps, Farey
// sequences and Ford circles, Euler's totient, and digits of pi, e and sqrt 2 (exact BigInt).
// Plain TypeScript, no DOM.

/** Sieve of Eratosthenes: a[i] = 1 when i is prime (i from 0 to n). */
export function sieve(n: number): Uint8Array {
  const a = new Uint8Array(n + 1).fill(1); a[0] = 0; if (n >= 1) a[1] = 0;
  for (let i = 2; i * i <= n; i++) if (a[i]) for (let j = i * i; j <= n; j += i) a[j] = 0;
  return a;
}
export const countPrimes = (a: Uint8Array, upTo = a.length - 1) => { let c = 0; for (let i = 2; i <= upTo && i < a.length; i++) c += a[i]; return c; };
export const isPrimeSmall = (n: number) => { if (n < 2 || !Number.isInteger(n)) return false; if (n < 4) return true; if (n % 2 === 0) return false; for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false; return true; };

// ---------- Ulam and Sacks ----------
/** Where the integers 1..count sit on the Ulam spiral: 1 at the centre, 2 to its right, then anticlockwise (y up). */
export function ulamPositions(count: number): { xs: Int32Array; ys: Int32Array } {
  const xs = new Int32Array(count), ys = new Int32Array(count);
  let x = 0, y = 0, n = 0, len = 1; const dx = [1, 0, -1, 0], dy = [0, 1, 0, -1];
  if (count) { xs[0] = 0; ys[0] = 0; n = 1; }
  for (let d = 0; n < count; d++) {
    for (let rep = 0; rep < 2 && n < count; rep++, d++) {
      for (let s = 0; s < len && n < count; s++) { x += dx[d % 4]; y += dy[d % 4]; xs[n] = x; ys[n] = y; n++; }
    }
    d--; len++;
  }
  return { xs, ys };
}
/** Sacks spiral: n sits at radius sqrt(n) and angle 2 pi sqrt(n) (one turn per perfect square). */
export const sacks = (n: number): [number, number] => { const r = Math.sqrt(n), t = 2 * Math.PI * r; return [r * Math.cos(t), r * Math.sin(t)]; };
/** Values of a n^2 + b n + c for n = 0 .. count-1 (for example Euler's n^2 + n + 41). */
export const polyValues = (a: number, b: number, c: number, count: number): number[] => Array.from({ length: count }, (_, n) => a * n * n + b * n + c);
/** How many of the first `count` values of the polynomial are prime, and the first n where it fails. */
export function polyRun(a: number, b: number, c: number, count: number): { primes: number; firstFail: number } {
  let primes = 0, firstFail = -1;
  for (let n = 0; n < count; n++) { if (isPrimeSmall(a * n * n + b * n + c)) primes++; else if (firstFail < 0) firstFail = n; }
  return { primes, firstFail };
}

// ---------- times tables ----------
/** Chords of the times-table circle: point i joins point k*i mod N (k may be a fraction). */
export function chords(N: number, k: number): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < N; i++) out.push([i, (((k * i) % N) + N) % N]);
  return out;
}

// ---------- Collatz ----------
/** Steps for n to reach 1 under n -> n/2 (even) or 3n+1 (odd). */
export function collatzSteps(n: number): number { let s = 0; while (n !== 1) { n = n % 2 === 0 ? n / 2 : 3 * n + 1; s++; } return s; }
/** The whole path from n to 1, exact for any size. */
export function collatzPath(n: bigint, cap = 1_000_000): bigint[] { const p = [n]; while (n !== 1n && p.length <= cap) { n = n % 2n === 0n ? n / 2n : 3n * n + 1n; p.push(n); } return p; }
/** Stopping times (steps to reach 1) for 1..N, reusing earlier results. Exact while values stay below 2^53, which holds for N up to about 10^8. */
export function collatzTimes(N: number): Uint16Array {
  const t = new Uint16Array(N + 1);
  for (let n = 2; n <= N; n++) {
    let m = n, s = 0;
    while (m >= n || t[m] === 0) { if (m === 1) break; m = m % 2 === 0 ? m / 2 : 3 * m + 1; s++; }
    t[n] = m === 1 ? s : s + t[m];
  }
  return t;
}
/** The tree of numbers that reach 1, grown backwards from 1: m has the child 2m, and (m-1)/3 when that is an odd whole number above 1. */
export type CNode = { n: bigint; parent: number; depth: number; x: number; y: number; odd: boolean };
export function collatzTree(maxDepth: number, turnEven = 0.16, turnOdd = -0.3, step = 1, maxNodes = 12000): CNode[] {
  const nodes: CNode[] = [{ n: 1n, parent: -1, depth: 0, x: 0, y: 0, odd: false }], ang: number[] = [Math.PI / 2];
  for (let i = 0; i < nodes.length && nodes.length < maxNodes; i++) {
    const nd = nodes[i]; if (nd.depth >= maxDepth) continue;
    const kids: [bigint, boolean][] = [[nd.n * 2n, false]];
    if (nd.n > 4n && (nd.n - 1n) % 3n === 0n) { const c = (nd.n - 1n) / 3n; if (c % 2n === 1n && c > 1n) kids.push([c, true]); }
    for (const [v, odd] of kids) {
      const a = ang[i] + (odd ? turnOdd : turnEven);
      nodes.push({ n: v, parent: i, depth: nd.depth + 1, x: nd.x + step * Math.cos(a), y: nd.y + step * Math.sin(a), odd }); ang.push(a);
    }
  }
  return nodes;
}

// ---------- Pascal mod m ----------
/** Rows 0..rows-1 of Pascal's triangle with every entry reduced mod m (each row as a Uint8Array of length row+1). */
export function pascalMod(rows: number, m: number): Uint8Array[] {
  const out: Uint8Array[] = []; let prev = new Uint8Array([1 % m]);
  out.push(prev);
  for (let r = 1; r < rows; r++) { const row = new Uint8Array(r + 1); row[0] = 1 % m; row[r] = 1 % m; for (let k = 1; k < r; k++) row[k] = (prev[k - 1] + prev[k]) % m; out.push(row); prev = row; }
  return out;
}

// ---------- Gaussian integers ----------
/** Is a + bi a Gaussian prime? */
export function isGaussianPrime(a: number, b: number): boolean {
  a = Math.abs(a); b = Math.abs(b);
  if (a === 0 || b === 0) { const c = Math.max(a, b); return c % 4 === 3 && isPrimeSmall(c); }
  return isPrimeSmall(a * a + b * b);
}

// ---------- counting primes ----------
const EULER = 0.5772156649015329;
/** The logarithmic integral li(x) = Ei(ln x), by the series gamma + ln ln x + sum (ln x)^k / (k k!). x > 1. */
export function li(x: number): number {
  if (!(x > 1)) return NaN;
  const L = Math.log(x); let sum = 0, term = 1;
  for (let k = 1; k < 400; k++) { term *= L / k; sum += term / k; if (term / k < 1e-17 * sum) break; }
  return EULER + Math.log(L) + sum;
}
/** Gaps between consecutive primes up to n: how many of each size, and the record gaps (gap, prime it follows). */
export function primeGaps(flags: Uint8Array, n = flags.length - 1): { counts: Map<number, number>; records: { gap: number; after: number }[]; total: number } {
  const counts = new Map<number, number>(), records: { gap: number; after: number }[] = []; let prev = 2, best = 0, total = 0;
  for (let p = 3; p <= n; p++) if (flags[p]) { const g = p - prev; counts.set(g, (counts.get(g) ?? 0) + 1); total++; if (g > best) { best = g; records.push({ gap: g, after: prev }); } prev = p; }
  return { counts, records, total };
}

// ---------- Farey and totient ----------
/** The Farey sequence of order n: all fractions a/b in [0, 1] with b <= n, in order, by the next-term rule. */
export function farey(n: number): [number, number][] {
  const out: [number, number][] = [[0, 1]]; let a = 0, b = 1, c = 1, d = n;
  while (c <= n) { const k = Math.floor((n + b) / d); [a, b, c, d] = [c, d, k * c - a, k * d - b]; out.push([a, b]); if (a === 1 && b === 1) break; }
  return out;
}
/** Ford circle of a/b: centre (a/b, 1/(2b^2)), radius 1/(2b^2). Neighbouring fractions touch. */
export const ford = (a: number, b: number) => ({ x: a / b, y: 1 / (2 * b * b), r: 1 / (2 * b * b) });
/** Euler's totient phi(n) for n = 0..N (phi(0) = 0). */
export function totients(N: number): Int32Array {
  const phi = new Int32Array(N + 1); for (let i = 0; i <= N; i++) phi[i] = i;
  for (let p = 2; p <= N; p++) if (phi[p] === p) for (let m = p; m <= N; m += p) phi[m] -= phi[m] / p;
  return phi;
}

// ---------- digits ----------
const arctanInv = (x: bigint, scale: bigint): bigint => {
  const x2 = x * x; let term = scale / x, sum = term, n = 1n, sign = -1n;
  while (term > 0n) { term /= x2; n += 2n; sum += (sign * term) / n; sign = -sign; }
  return sum;
};
/** First n digits of pi, e or sqrt 2, as one string including the leading digit ("31415..."). Exact BigInt arithmetic. */
export function digitsOf(which: 'pi' | 'e' | 'sqrt2', n: number): string {
  const g = 12, scale = 10n ** BigInt(n + g);
  let v: bigint;
  if (which === 'pi') v = 16n * arctanInv(5n, scale) - 4n * arctanInv(239n, scale);
  else if (which === 'e') { let term = scale; v = scale; for (let k = 1n; term > 0n; k++) { term /= k; v += term; } }
  else { const N = 2n * scale * scale; let x = 1n << BigInt(Math.ceil(((n + g) * 3.33 + 2))); for (;;) { const y = (x + N / x) >> 1n; if (y >= x) break; x = y; } v = x; }
  return (v / 10n ** BigInt(g)).toString().slice(0, n);
}
/** Walk where each digit d is a step of length 1 in direction 2 pi d / 10. */
export function digitWalk(digits: string): { x: Float64Array; y: Float64Array } {
  const x = new Float64Array(digits.length + 1), y = new Float64Array(digits.length + 1);
  for (let i = 0; i < digits.length; i++) { const a = (2 * Math.PI * (digits.charCodeAt(i) - 48)) / 10; x[i + 1] = x[i] + Math.cos(a); y[i + 1] = y[i] + Math.sin(a); }
  return { x, y };
}
