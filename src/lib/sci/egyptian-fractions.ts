// Pure maths for the Egyptian fractions tool: unit fraction sums, greedy and odd-greedy, searches, splits, Erdos-Straus, Stern-Brocot.
export const gcd = (a: bigint, b: bigint): bigint => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { [a, b] = [b, a % b]; } return a; };
export const ceilDiv = (a: bigint, b: bigint) => (a + b - 1n) / b;
export type Frac = { p: bigint; q: bigint };
export const reduce = (p: bigint, q: bigint): Frac => { const g = gcd(p, q) || 1n; return { p: p / g, q: q / g }; };
export const sumUnits = (dens: bigint[]): Frac => { let p = 0n, q = 1n; for (const d of dens) { p = p * d + q; q = q * d; const g = gcd(p, q); p /= g; q /= g; } return { p, q }; };
export const showFrac = (f: Frac) => (f.q === 1n ? `${f.p}` : `${f.p}/${f.q}`);
/** Fibonacci-Sylvester greedy: always take the largest unit fraction that fits. Stops after maxTerms or when a denominator passes maxDigits digits. */
export function greedy(a: bigint, b: bigint, maxTerms = 60, maxDigits = 3000): { dens: bigint[]; done: boolean } {
  const dens: bigint[] = []; let p = a, q = b; const g = gcd(p, q); if (g) { p /= g; q /= g; }
  while (p > 0n && dens.length < maxTerms) { const d = ceilDiv(q, p); if (d.toString().length > maxDigits) return { dens, done: false }; dens.push(d); p = p * d - q; q = q * d; const h = gcd(p, q) || 1n; p /= h; q /= h; }
  return { dens, done: p === 0n };
}
/** Odd greedy: the largest unit fraction with an odd denominator that fits (needs an odd denominator b). It is not known whether it always finishes. */
export function oddGreedy(a: bigint, b: bigint, maxTerms = 60, maxDigits = 3000): { dens: bigint[]; done: boolean; reason: string } {
  if (b % 2n === 0n) return { dens: [], done: false, reason: 'The bottom number must be odd.' };
  const dens: bigint[] = []; let p = a, q = b; const g = gcd(p, q); if (g) { p /= g; q /= g; }
  while (p > 0n) { if (dens.length >= maxTerms) return { dens, done: false, reason: `Stopped after ${maxTerms} terms.` }; let d = ceilDiv(q, p); if (d % 2n === 0n) d += 1n; if (d.toString().length > maxDigits) return { dens, done: false, reason: `Stopped: a denominator passed ${maxDigits} digits.` }; dens.push(d); p = p * d - q; q = q * d; const h = gcd(p, q) || 1n; p /= h; q /= h; }
  return { dens, done: true, reason: '' };
}
/** All ways to write p/q as k distinct unit fractions (denominators ascending), capped by a node budget. */
export function expansions(a: bigint, b: bigint, k: number, opt: { maxSolutions?: number; maxNodes?: number; maxDen?: bigint; distinct?: boolean } = {}): { list: bigint[][]; exhausted: boolean } {
  const maxSol = opt.maxSolutions ?? 1000, maxNodes = opt.maxNodes ?? 400000, distinct = opt.distinct ?? true;
  const list: bigint[][] = []; let nodes = 0, exhausted = true; const cur: bigint[] = [];
  const rec = (p: bigint, q: bigint, left: number, dmin: bigint): void => {
    if (!exhausted) return;
    if (left === 1) { if (p === 1n || (q % p === 0n && q / p >= dmin)) { const d = p === 1n ? q : q / p; if (d >= dmin && (!opt.maxDen || d <= opt.maxDen)) { list.push([...cur, d]); if (list.length >= maxSol) exhausted = false; } } return; }
    let lo = ceilDiv(q, p); if (lo < dmin) lo = dmin; const hi = (BigInt(left) * q) / p; // the d-th unit fraction must be at least p/(left*q)... i.e. d <= left*q/p
    for (let d = lo; d <= hi; d++) { if (opt.maxDen && d > opt.maxDen) break; if (++nodes > maxNodes) { exhausted = false; return; }
      const np = p * d - q, nq = q * d; if (np < 0n) continue; const g = gcd(np, nq) || 1n; cur.push(d); if (np === 0n) { cur.pop(); continue; } rec(np / g, nq / g, left - 1, distinct ? d + 1n : d); cur.pop(); if (!exhausted) return; }
  };
  const g = gcd(a, b) || 1n; rec(a / g, b / g, k, 1n); return { list, exhausted };
}
/** Fewest terms, and among those the smallest largest denominator (best-effort within the node budget). */
export function shortest(a: bigint, b: bigint, maxK = 6, maxNodes = 400000): { dens: bigint[]; k: number; exact: boolean } | null {
  const g = gcd(a, b) || 1n; a /= g; b /= g; if (a === 1n) return { dens: [b], k: 1, exact: true };
  for (let k = 2; k <= maxK; k++) { const r = expansions(a, b, k, { maxSolutions: 200000, maxNodes }); if (r.list.length) { let best = r.list[0]; for (const s of r.list) if (s[s.length - 1] < best[best.length - 1]) best = s; return { dens: best, k, exact: r.exhausted }; } if (!r.exhausted) return null; }
  return null;
}
/** Ways to split 1/n into two different unit fractions: 1/x + 1/y with x < y. Uses the divisors of n^2. */
export function splits(n: number): { x: number; y: number }[] { const out: { x: number; y: number }[] = []; const n2 = n * n; for (let d = 1; d < n; d++) if (n2 % d === 0) out.push({ x: n + d, y: n + n2 / d }); return out; }
/** Erdos-Straus: all x <= y <= z with 4/n = 1/x + 1/y + 1/z (n up to a few thousand). */
export function erdosStraus(n: number, maxSolutions = 1e9, maxNodes = 3e7): { list: [number, number, number][]; exhausted: boolean } {
  const list: [number, number, number][] = []; let nodes = 0;
  for (let x = Math.floor(n / 4) + 1; 4 * x <= 3 * n; x++) { const p0 = 4 * x - n, q0 = n * x; if (p0 <= 0) continue; let g = q0, h = p0; while (h) { [g, h] = [h, g % h]; } const p = p0 / g, q = q0 / g;
    const lo = Math.max(x, Math.floor(q / p) + 1), hi = Math.floor((2 * q) / p);
    for (let y = lo; y <= hi; y++) { if (++nodes > maxNodes) return { list, exhausted: false }; const den = p * y - q; if (den > 0 && (q * y) % den === 0) { list.push([x, y, (q * y) / den]); if (list.length >= maxSolutions) return { list, exhausted: false }; } } }
  return { list, exhausted: true };
}
/** Stern-Brocot path to a/b as a string of L and R, with the mediants visited. */
export function sternBrocot(a: number, b: number): { path: string; nodes: [number, number][]; runs: number[] } {
  const g = (function gg(x: number, y: number): number { return y ? gg(y, x % y) : x; })(a, b); a /= g; b /= g; let ln = 0, ld = 1, rn = 1, rd = 0; const nodes: [number, number][] = []; let path = '';
  for (let i = 0; i < 100000; i++) { const mn = ln + rn, md = ld + rd; nodes.push([mn, md]); const c = a * md - b * mn; if (c === 0) break; if (c < 0) { path += 'L'; rn = mn; rd = md; } else { path += 'R'; ln = mn; ld = md; } }
  const runs: number[] = []; for (const ch of path) { if (runs.length && path[0] === ch && false) {} } let i = 0; while (i < path.length) { let j = i; while (j < path.length && path[j] === path[i]) j++; runs.push(j - i); i = j; }
  return { path, nodes, runs };
}
export function sylvester(n: number): bigint[] { const s: bigint[] = [2n]; while (s.length < n) { const t = s[s.length - 1]; s.push(t * t - t + 1n); } return s; }
export function harmonicFrac(n: number): Frac { let p = 0n, q = 1n; for (let i = 1; i <= n; i++) { p = p * BigInt(i) + q; q = q * BigInt(i); const g = gcd(p, q); p /= g; q /= g; } return { p, q }; }
/** First n with H(n) >= k, by floating sum (k up to about 12). */
export function harmonicPassing(k: number): number { let s = 0, n = 0; while (s < k) { n++; s += 1 / n; } return n; }
/** The Rhind-style 2/n identities worth showing: two-term rule and the papyrus values, each re-added exactly by the tool. */
export const RHIND: Record<number, number[]> = { 5: [3, 15], 7: [4, 28], 9: [6, 18], 11: [6, 66], 13: [8, 52, 104], 15: [10, 30], 21: [14, 42], 25: [15, 75], 35: [30, 42], 95: [60, 380, 570], 101: [101, 202, 303, 606] };
export const twoTermRule = (n: number): number[] => [(n + 1) / 2, (n * (n + 1)) / 2];
export const digits = (d: bigint) => d.toString().length;
export function parseBig(s: string): bigint | null { const t = s.trim().replace(/[,\s_]/g, ''); return /^\d{1,60}$/.test(t) ? BigInt(t) : null; }
