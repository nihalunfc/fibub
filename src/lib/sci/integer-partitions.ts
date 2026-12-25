// Integer partitions: Ferrers diagrams, conjugates, Durfee squares, Glaisher's bijection, p(n) by Euler's pentagonal
// recurrence (BigInt), the Hardy-Ramanujan asymptotic, restricted counts and Ramanujan's congruences. Plain TypeScript, no DOM.

/** The generalised pentagonal numbers k(3k-1)/2 for k = 1, -1, 2, -2, ... up to n, with the sign of the term in Euler's recurrence. */
export function pentagonal(n: number): { g: number; sign: 1 | -1; k: number }[] {
  const out: { g: number; sign: 1 | -1; k: number }[] = [];
  for (let k = 1; ; k++) {
    const g1 = (k * (3 * k - 1)) / 2;
    if (g1 > n) break;
    const s = k % 2 === 1 ? 1 : -1;
    out.push({ g: g1, sign: s, k });
    const g2 = (k * (3 * k + 1)) / 2;
    if (g2 <= n) out.push({ g: g2, sign: s, k: -k });
  }
  return out;
}

/** p(0..N) by p(n) = p(n-1) + p(n-2) - p(n-5) - p(n-7) + p(n-12) + ... (Euler). */
export function partitionTable(N: number): bigint[] {
  const p: bigint[] = new Array(N + 1).fill(0n);
  p[0] = 1n;
  const pent = pentagonal(N);
  for (let n = 1; n <= N; n++) {
    let s = 0n;
    for (const t of pent) { if (t.g > n) break; s += t.sign === 1 ? p[n - t.g] : -p[n - t.g]; }
    p[n] = s;
  }
  return p;
}
export const partitionCount = (n: number): bigint => (n < 0 ? 0n : partitionTable(n)[n]);

/** The terms of Euler's recurrence for p(n): [{g, sign}, ...] with the values p(n-g). */
export function recurrenceTerms(n: number, table: bigint[]): { g: number; sign: 1 | -1; value: bigint }[] {
  return pentagonal(n).filter((t) => t.g <= n).map((t) => ({ g: t.g, sign: t.sign, value: table[n - t.g] }));
}

/** Every partition of n as a non-increasing array, in reverse lexicographic order (n, then n-1+1, ...). Stops after `limit` partitions. */
export function listPartitions(n: number, limit = 100000): number[][] {
  const out: number[][] = [];
  const cur: number[] = [];
  const rec = (rem: number, max: number) => {
    if (out.length >= limit) return;
    if (rem === 0) { out.push(cur.slice()); return; }
    for (let k = Math.min(rem, max); k >= 1; k--) { cur.push(k); rec(rem - k, k); cur.pop(); if (out.length >= limit) return; }
  };
  rec(n, n);
  return out;
}

/** Conjugate (flip the Ferrers diagram over its diagonal). */
export function conjugate(lam: number[]): number[] {
  const out: number[] = [];
  const w = lam.length ? lam[0] : 0;
  for (let j = 1; j <= w; j++) { let c = 0; for (const a of lam) if (a >= j) c++; out.push(c); }
  return out;
}
/** Side of the largest square that fits in the diagram: max k with lam[k-1] >= k. */
export function durfee(lam: number[]): number {
  let k = 0;
  while (k < lam.length && lam[k] >= k + 1) k++;
  return k;
}
export const isSelfConjugate = (lam: number[]) => { const c = conjugate(lam); return c.length === lam.length && c.every((v, i) => v === lam[i]); };
export const sumOf = (lam: number[]) => lam.reduce((a, b) => a + b, 0);
export const sortDesc = (lam: number[]) => lam.slice().sort((a, b) => b - a);

/** Glaisher's bijection, odd parts -> distinct parts: a part a repeated m times becomes the parts a*2^k for each binary digit 2^k of m. */
export function oddToDistinct(lam: number[]): number[] {
  const mult = new Map<number, number>();
  for (const a of lam) { if (a % 2 === 0) throw new Error('not all parts are odd'); mult.set(a, (mult.get(a) || 0) + 1); }
  const out: number[] = [];
  for (const [a, m] of mult) for (let k = 0; (1 << k) <= m; k++) if (m & (1 << k)) out.push(a * (1 << k));
  return sortDesc(out);
}
/** The inverse: a part 2^k * a (a odd) splits into 2^k parts equal to a. */
export function distinctToOdd(lam: number[]): number[] {
  const out: number[] = [];
  for (let b of lam) { let c = 1; while (b % 2 === 0) { b /= 2; c *= 2; } for (let i = 0; i < c; i++) out.push(b); }
  return sortDesc(out);
}
/** The steps of odd -> distinct as repeated merging of the two smallest equal parts (each state is a partition of the same n; `merged` is the new part). */
export function mergeSteps(lam: number[]): { state: number[]; merged: number | null; text: string }[] {
  let cur = sortDesc(lam);
  const steps = [{ state: cur.slice(), merged: null as number | null, text: 'Start: all parts odd' }];
  for (;;) {
    let found = -1;
    for (let i = cur.length - 1; i > 0; i--) if (cur[i] === cur[i - 1]) { found = i; break; }
    if (found < 0) break;
    const a = cur[found];
    const next = cur.slice(); next.splice(found - 1, 2, 2 * a);
    cur = sortDesc(next);
    steps.push({ state: cur.slice(), merged: 2 * a, text: `Merge two ${a}s into one ${2 * a}` });
  }
  return steps;
}
/** The steps of distinct -> odd: split the largest even part in two equal halves until none is even. */
export function splitSteps(lam: number[]): { state: number[]; merged: number | null; text: string }[] {
  let cur = sortDesc(lam);
  const steps = [{ state: cur.slice(), merged: null as number | null, text: 'Start: all parts different' }];
  for (;;) {
    const i = cur.findIndex((v) => v % 2 === 0);
    if (i < 0) break;
    const h = cur[i] / 2;
    const next = cur.slice(); next.splice(i, 1, h, h);
    cur = sortDesc(next);
    steps.push({ state: cur.slice(), merged: h, text: `Split ${2 * h} into two ${h}s` });
  }
  return steps;
}

/** Hardy-Ramanujan leading asymptotic: p(n) ~ exp(pi sqrt(2n/3)) / (4 n sqrt 3). */
export const hardyRamanujan = (n: number): number => (n <= 0 ? NaN : Math.exp(Math.PI * Math.sqrt((2 * n) / 3)) / (4 * n * Math.sqrt(3)));
/** The k = 1 term of the Hardy-Ramanujan-Rademacher series: (1/(pi sqrt 2)) d/dn [ sinh(C sqrt(n - 1/24)) / sqrt(n - 1/24) ], C = pi sqrt(2/3). */
export function rademacherFirst(n: number): number {
  const C = Math.PI * Math.sqrt(2 / 3), x = n - 1 / 24;
  if (x <= 0) return NaN;
  const r = Math.sqrt(x);
  // d/dn [sinh(C r)/r] = (C cosh(C r) / (2 r) - sinh(C r) / (2 r^3)) ... times 1/(pi sqrt 2)
  const d = (C * Math.cosh(C * r)) / (2 * x) - Math.sinh(C * r) / (2 * x * r);
  return d / (Math.PI * Math.SQRT2);
}
/** Relative error (approx - exact) / exact as a number, from a BigInt exact value (works for huge p(n) by scaling). */
export function relError(approx: number, exact: bigint): number {
  const s = exact.toString();
  const ex = s.length <= 15 ? Number(s) : Number(s.slice(0, 15)) * Math.pow(10, s.length - 15);
  return (approx - ex) / ex;
}
/** A readable form of a big number: full digits up to 24 digits, otherwise 3.6e106 style. */
export function bigText(v: bigint, full = 24): string {
  const s = v.toString();
  if (s.length <= full) return s;
  return `${s[0]}.${s.slice(1, 6)}e${s.length - 1}`;
}

export type Kind = 'all' | 'distinct' | 'odd' | 'atmost' | 'exactly' | 'maxpart' | 'set';
/** Number of partitions of 0..N under a restriction: all; distinct parts; odd parts; at most k parts; exactly k parts; every part <= k; parts only from a set. */
export function restrictedCounts(kind: Kind, N: number, k = 3, set: number[] = []): bigint[] {
  const parts: number[] = [];
  const distinct = kind === 'distinct';
  if (kind === 'all') for (let a = 1; a <= N; a++) parts.push(a);
  else if (kind === 'distinct') for (let a = 1; a <= N; a++) parts.push(a);
  else if (kind === 'odd') for (let a = 1; a <= N; a += 2) parts.push(a);
  else if (kind === 'maxpart' || kind === 'atmost') for (let a = 1; a <= Math.min(k, N); a++) parts.push(a); // at most k parts = conjugate of largest part <= k
  else if (kind === 'set') for (const a of set) if (a >= 1 && a <= N) parts.push(a);
  if (kind === 'exactly') {
    // exactly k parts: p(n, k) = p(n - k, at most k parts)
    const base = restrictedCounts('atmost', N, k);
    return Array.from({ length: N + 1 }, (_, n) => (n - k >= 0 && k >= 1 ? base[n - k] : k === 0 && n === 0 ? 1n : 0n));
  }
  const c: bigint[] = new Array(N + 1).fill(0n);
  c[0] = 1n;
  for (const a of parts) {
    if (distinct) for (let n = N; n >= a; n--) c[n] += c[n - a];
    else for (let n = a; n <= N; n++) c[n] += c[n - a];
  }
  return c;
}
/** Polynomial text of the first terms of a generating function, e.g. 1 + x + 2x^2 + 3x^3 + 5x^4 + ... */
export function seriesText(c: bigint[], terms = 8): string {
  const parts: string[] = [];
  for (let i = 0; i < c.length && parts.length < terms; i++) {
    if (c[i] === 0n) continue;
    const co = c[i] === 1n && i > 0 ? '' : c[i].toString();
    parts.push(i === 0 ? co : i === 1 ? `${co}x` : `${co}x^${i}`);
  }
  return parts.join(' + ') + ' + ...';
}

/** Coefficients of prod_{k>=1} 1/(1 - x^k) found by multiplying out the factors (independent of the recurrence). */
export function eulerProduct(N: number): bigint[] { return restrictedCounts('all', N); }
/** Coefficients of Euler's pentagonal series prod (1 - x^k) = sum (-1)^k x^(k(3k-1)/2): the reciprocal of the generating function. */
export function pentagonalSeries(N: number): bigint[] {
  const c: bigint[] = new Array(N + 1).fill(0n);
  c[0] = 1n;
  for (let k = 1; k <= N; k++) for (let n = N; n >= k; n--) c[n] -= c[n - k];
  return c;
}

/** Ramanujan's congruences: p(5n+4) = 0 mod 5, p(7n+5) = 0 mod 7, p(11n+6) = 0 mod 11. Returns the checked terms. */
export const CONGRUENCES = [{ m: 5, r: 4 }, { m: 7, r: 5 }, { m: 11, r: 6 }];
export function congruenceRows(table: bigint[], m: number, r: number, mod: number): { n: number; value: bigint; rem: number }[] {
  const out: { n: number; value: bigint; rem: number }[] = [];
  for (let k = 0; m * k + r < table.length; k++) { const n = m * k + r; out.push({ n, value: table[n], rem: Number(table[n] % BigInt(mod)) }); }
  return out;
}
/** Self-conjugate partitions of n correspond to partitions of n into distinct odd parts (hook lengths). */
export function distinctOddCount(n: number): number {
  const c = new Array(n + 1).fill(0); c[0] = 1;
  for (let a = 1; a <= n; a += 2) for (let m = n; m >= a; m--) c[m] += c[m - a];
  return c[n];
}
