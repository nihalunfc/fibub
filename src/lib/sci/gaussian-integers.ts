// #T1678 Gaussian integers Z[i] and Eisenstein integers Z[w]: primes, factorisation, Euclid, sums of two squares. Pure maths, no DOM.

export type Ring = 'i' | 'w';
export type El = [number, number]; // a + b i   or   a + b w, with w = (-1 + sqrt(-3)) / 2

export const mul = (R: Ring, x: El, y: El): El => R === 'i' ? [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]] : [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0] - x[1] * y[1]];
export const conj = (R: Ring, x: El): El => R === 'i' ? [x[0], -x[1]] : [x[0] - x[1], -x[1]];
export const norm = (R: Ring, x: El) => R === 'i' ? x[0] * x[0] + x[1] * x[1] : x[0] * x[0] - x[0] * x[1] + x[1] * x[1];
export const sub = (x: El, y: El): El => [x[0] - y[0], x[1] - y[1]];
export const add = (x: El, y: El): El => [x[0] + y[0], x[1] + y[1]];
export const eqEl = (x: El, y: El) => x[0] === y[0] && x[1] === y[1];
/** The point in the plane (for drawing). */
export const toPlane = (R: Ring, x: El): [number, number] => R === 'i' ? [x[0], x[1]] : [x[0] - x[1] / 2, (x[1] * Math.sqrt(3)) / 2];
export const UNITS: Record<Ring, El[]> = { i: [[1, 0], [0, 1], [-1, 0], [0, -1]], w: [[1, 0], [0, 1], [-1, -1], [-1, 0], [0, -1], [1, 1]] };

export function fmtEl(R: Ring, x: El): string {
  const [a, b] = x, s = R === 'i' ? 'i' : 'ω';
  if (b === 0) return String(a);
  const bb = Math.abs(b) === 1 ? s : `${Math.abs(b)}${s}`;
  if (a === 0) return (b < 0 ? '−' : '') + bb;
  return `${a < 0 ? '−' : ''}${Math.abs(a)} ${b < 0 ? '−' : '+'} ${bb}`;
}

/** Division with remainder: q is the lattice point nearest to x / y, and r = x - q y has norm < norm(y) (at most half in Z[i]'s square, 1/3 in the hexagonal lattice). */
export function divmod(R: Ring, x: El, y: El): { q: El; r: El; exact: [number, number] } {
  const N = norm(R, y); if (N === 0) throw new Error('Cannot divide by zero.');
  const num = mul(R, x, conj(R, y)); // x * conj(y) / N
  const fx = num[0] / N, fy = num[1] / N;
  let best: El = [Math.round(fx), Math.round(fy)], bd = Infinity;
  for (const qa of [Math.floor(fx), Math.ceil(fx), Math.round(fx)]) for (const qb of [Math.floor(fy), Math.ceil(fy), Math.round(fy)]) {
    const da = fx - qa, db = fy - qb; const d = R === 'i' ? da * da + db * db : da * da - da * db + db * db;
    if (d < bd - 1e-12) { bd = d; best = [qa, qb]; }
  }
  return { q: best, r: sub(x, mul(R, best, y)), exact: [fx, fy] };
}

export type EuclidStep = { a: El; b: El; q: El; r: El; exact: [number, number] };
/** Euclid's algorithm: each step a = q b + r with N(r) < N(b). The last non-zero remainder is a gcd (up to a unit). */
export function euclid(R: Ring, a: El, b: El): { steps: EuclidStep[]; gcd: El } {
  const steps: EuclidStep[] = [];
  let x = a, y = b;
  if (eqEl(y, [0, 0])) return { steps, gcd: x };
  for (let g = 0; g < 200 && !eqEl(y, [0, 0]); g++) {
    const d = divmod(R, x, y); steps.push({ a: x, b: y, q: d.q, r: d.r, exact: d.exact });
    x = y; y = d.r;
  }
  return { steps, gcd: normalise(R, x) };
}

/** The associate in the first sector (a > 0, b >= 0 for Z[i]; a > b >= 0 for Z[w]); zero stays zero. */
export function normalise(R: Ring, x: El): El {
  if (eqEl(x, [0, 0])) return x;
  for (const u of UNITS[R]) { const y = mul(R, x, u); if (R === 'i' ? (y[0] > 0 && y[1] >= 0) : (y[0] > y[1] && y[1] >= 0)) return y; }
  return x;
}
/** The unit u with x = u * normalise(x). */
export function unitOf(R: Ring, x: El): El {
  const n = normalise(R, x);
  for (const u of UNITS[R]) if (eqEl(mul(R, n, u), x)) return u;
  return [1, 0];
}

export function isPrimeInt(n: number): boolean { if (n < 2) return false; if (n < 4) return true; if (n % 2 === 0) return false; for (let d = 3; d * d <= n; d += 2) if (n % d === 0) return false; return true; }

/** Is x a prime of the ring? (norm prime, or an associate of an inert rational prime.) */
export function isPrimeEl(R: Ring, x: El): boolean {
  const N = norm(R, x); if (N < 2) return false;
  if (isPrimeInt(N)) return true;
  const r = Math.round(Math.sqrt(N));
  if (r * r !== N || !isPrimeInt(r)) return false;
  // x is an associate of the rational integer r exactly when x / r is a unit
  const d = divmod(R, x, [r, 0]);
  return eqEl(d.r, [0, 0]) && (R === 'i' ? r % 4 === 3 : r % 3 === 2);
}

export type Split = 'split' | 'inert' | 'ramified';
/** How the rational prime p behaves in the ring. */
export function splitting(R: Ring, p: number): Split {
  if (R === 'i') return p === 2 ? 'ramified' : p % 4 === 1 ? 'split' : 'inert';
  return p === 3 ? 'ramified' : p % 3 === 1 ? 'split' : 'inert';
}

/** A prime element of norm p (p split or ramified), first-sector form. */
export function primeAbove(R: Ring, p: number): El | null {
  // The Eisenstein norm a^2 - ab + b^2 is as small as 3a^2/4 (at b = a/2), so a can reach 2 sqrt(p/3), well above
  // sqrt(p). Searching only to sqrt(p) + 2 missed every split prime from 397 up (fixed 2026-12-08).
  const lim = Math.ceil(2 * Math.sqrt(p / 3)) + 2;
  for (let a = 0; a <= lim; a++) for (let b = 0; b <= lim; b++) if (norm(R, [a, b]) === p) return normalise(R, [a, b]);
  return null;
}

export function factorInt(n: number): [number, number][] {
  const out: [number, number][] = []; let m = n;
  for (let p = 2; p * p <= m; p += p === 2 ? 1 : 2) { if (m % p === 0) { let e = 0; while (m % p === 0) { m /= p; e++; } out.push([p, e]); } }
  if (m > 1) out.push([m, 1]);
  return out;
}

const divides = (R: Ring, d: El, x: El) => eqEl(divmod(R, x, d).r, [0, 0]);

export type Factorisation = { unit: El; primes: { p: El; e: number; norm: number; kind: Split | 'inert' }[]; product: El };
/** Unique factorisation: x = unit * product of primes (first-sector form). x must be non-zero and below about 1e13 in norm. */
export function factorise(R: Ring, x: El): Factorisation {
  if (eqEl(x, [0, 0])) throw new Error('Zero has no factorisation.');
  const N = norm(R, x);
  if (N > 9e12) throw new Error('That number is too large for this page (its norm must be under 9 trillion).');
  const list: { p: El; e: number; norm: number; kind: Split }[] = [];
  let rest: El = x;
  for (const [p, e] of factorInt(N)) {
    const kind = splitting(R, p);
    if (kind === 'inert') {
      // p^(e/2) divides x: the prime is the rational integer p, norm p^2
      const k = e / 2; list.push({ p: [p, 0], e: k, norm: p * p, kind });
      for (let i = 0; i < k; i++) rest = divmod(R, rest, [p, 0]).q;
    } else {
      const pi = primeAbove(R, p)!, pc = normalise(R, conj(R, pi));
      const same = eqEl(pi, pc);
      let e1 = 0, e2 = 0;
      while (divides(R, pi, rest) && e1 + e2 < e) { rest = divmod(R, rest, pi).q; e1++; }
      if (!same) while (divides(R, pc, rest) && e1 + e2 < e) { rest = divmod(R, rest, pc).q; e2++; }
      if (e1) list.push({ p: pi, e: e1, norm: p, kind });
      if (e2) list.push({ p: pc, e: e2, norm: p, kind });
    }
  }
  list.sort((a, b) => a.norm - b.norm || a.p[0] - b.p[0] || a.p[1] - b.p[1]);
  return { unit: rest, primes: list, product: x };
}

/** Number of ways n = a^2 + b^2 with a, b integers (order and signs count): r2(n) = 4 (d1(n) - d3(n)). */
export function r2(n: number): number {
  if (n === 0) return 1; if (n < 0) return 0;
  let d1 = 0, d3 = 0;
  for (let d = 1; d * d <= n; d++) { if (n % d) continue; for (const e of d * d === n ? [d] : [d, n / d]) { if (e % 4 === 1) d1++; else if (e % 4 === 3) d3++; } }
  return 4 * (d1 - d3);
}
/** Number of (a, b) with a^2 - a b + b^2 = n: 6 (d1(n) - d2(n)) with divisors counted by residue mod 3. */
export function r3(n: number): number {
  if (n === 0) return 1; if (n < 0) return 0;
  let d1 = 0, d2 = 0;
  for (let d = 1; d * d <= n; d++) { if (n % d) continue; for (const e of d * d === n ? [d] : [d, n / d]) { if (e % 3 === 1) d1++; else if (e % 3 === 2) d2++; } }
  return 6 * (d1 - d2);
}
/** Brute-force list of the pairs (a, b) with a^2 + b^2 = n, 0 <= a <= b (the unordered, unsigned representations). */
export function sumsOfTwoSquares(n: number): [number, number][] {
  const out: [number, number][] = [];
  for (let a = 0; 2 * a * a <= n; a++) { const b2 = n - a * a, b = Math.round(Math.sqrt(b2)); if (b * b === b2) out.push([a, b]); }
  return out;
}

// ---------- Z[sqrt(-5)]: where unique factorisation fails ----------
export const n5 = (a: number, b: number) => a * a + 5 * b * b;
const mul5 = (x: El, y: El): El => [x[0] * y[0] - 5 * x[1] * y[1], x[0] * y[1] + x[1] * y[0]];
const div5 = (x: El, y: El): El | null => { const N = n5(y[0], y[1]), t = mul5(x, [y[0], -y[1]]); return t[0] % N === 0 && t[1] % N === 0 ? [t[0] / N, t[1] / N] : null; };

/** All elements of Z[sqrt-5] with positive b or (b = 0, a > 0) (one of each +-pair) whose norm divides m and is above 1. */
function candidates5(m: number): El[] {
  const out: El[] = [], N = m * m;
  for (let b = 0; 5 * b * b <= N; b++) for (let a = -Math.floor(Math.sqrt(N)); a <= Math.floor(Math.sqrt(N)); a++) {
    if (b === 0 && a <= 0) continue; const v = n5(a, b); if (v > N) continue; if (v > 1 && N % v === 0) out.push([a, b]);
  }
  return out;
}
/** An element is irreducible if no element of smaller norm > 1 divides it. */
function irreducible5(x: El, pool: El[]): boolean {
  const N = n5(x[0], x[1]);
  for (const d of pool) { const nd = n5(d[0], d[1]); if (nd < N && N % nd === 0 && (div5(x, d) || div5(x, [-d[0], -d[1]]))) return false; }
  return true;
}
/** All factorisations of the integer m into irreducibles of Z[sqrt-5], up to order and sign. */
export function factorisations5(m: number): { factors: El[]; labels: string[] }[] {
  if (!(m >= 2) || m > 400) return [];
  const pool = candidates5(m).sort((a, b) => n5(a[0], a[1]) - n5(b[0], b[1]));
  const irr = pool.filter((x) => irreducible5(x, pool));
  const results: El[][] = [];
  const seen = new Set<string>();
  function go(rest: El, minIdx: number, acc: El[]) {
    if (rest[0] === 1 && rest[1] === 0) { const key = acc.map((f) => f.join(':')).sort().join('|'); if (!seen.has(key)) { seen.add(key); results.push(acc.slice()); } return; }
    if (rest[0] === -1 && rest[1] === 0) return;
    for (let i = minIdx; i < irr.length; i++) {
      for (const g of [irr[i], [irr[i][0], -irr[i][1]] as El, [-irr[i][0], -irr[i][1]] as El, [-irr[i][0], irr[i][1]] as El]) {
        const q = div5(rest, g); if (q) { go(q, i, [...acc, norm5Pos(g)]); }
      }
    }
  }
  go([m, 0], 0, []);
  // normalise: ± pairs and conjugates are different primes only when the elements differ; a factorisation keeps its list of canonical (b >= 0, a sign by first non-zero) primes
  const fixed = new Map<string, El[]>();
  for (const r of results) { const k = r.map((f) => f.join(':')).sort().join('|'); fixed.set(k, r); }
  return [...fixed.values()].map((fs0) => {
    // each factor with a > 0 (or a = 0 and b > 0), then one sign flip if the product came out as -m
    const fs = fs0.map((f): El => (f[0] < 0 || (f[0] === 0 && f[1] < 0) ? [-f[0] || 0, -f[1] || 0] : f)).sort((x, y) => n5(x[0], x[1]) - n5(y[0], y[1]) || x[0] - y[0] || x[1] - y[1]);
    const prod = fs.reduce((p, f) => mul5(p, f), [1, 0] as El);
    if (prod[0] === -m) { let k = 0; for (let j = fs.length - 1; j >= 0; j--) if (fs[j][0] === 0) { k = j; break; } fs[k] = [-fs[k][0] || 0, -fs[k][1] || 0]; } // make the product exactly m
    return { factors: fs, labels: fs.map((f) => fmt5(f)) };
  }).filter((x) => x.factors.length > 0);
}
const norm5Pos = (g: El): El => (g[1] < 0 || (g[1] === 0 && g[0] < 0) ? [-g[0], -g[1]] : g);
export function fmt5(x: El): string {
  const [a, b] = x; if (b === 0) return (a < 0 ? '−' : '') + Math.abs(a);
  const bb = Math.abs(b) === 1 ? '√−5' : `${Math.abs(b)}√−5`;
  if (a === 0) return (b < 0 ? '−' : '') + bb;
  return `${a < 0 ? '−' : ''}${Math.abs(a)} ${b < 0 ? '−' : '+'} ${bb}`;
}
