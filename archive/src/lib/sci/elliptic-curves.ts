// Elliptic curves in long Weierstrass form y² + a1·xy + a3·y = x³ + a2·x² + a4·x + a6 over Q and over F_p.
// Invariants (discriminant, j, c4, c6), a minimal model, the group law, scalar multiples, point counting (naive and
// baby-step giant-step), group structure, torsion over Q (Nagell-Lutz), points of small height, canonical height,
// a_p tables with the partial L-series product, and a toy elliptic-curve Diffie-Hellman. Plain TypeScript, no DOM.
// Checked against independent Python and sympy in tests/research2/elliptic-curves.mjs.
import { QField, PField, type Field, type Fr } from './groebner-bases.ts';

export class EcError extends Error {}
const babs = (a: bigint) => (a < 0n ? -a : a);
const gcdB = (a: bigint, b: bigint): bigint => { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a; };
const mod = (a: bigint, p: bigint) => ((a % p) + p) % p;
export function isqrtB(n: bigint): bigint { if (n < 2n) return n; let x = 1n << BigInt((n.toString(2).length + 1) >> 1); for (;;) { const y = (x + n / x) >> 1n; if (y >= x) return x; x = y; } }
function powmod(b: bigint, e: bigint, m: bigint): bigint { let r = 1n; b = mod(b, m); while (e > 0n) { if (e & 1n) r = (r * b) % m; b = (b * b) % m; e >>= 1n; } return r; }

// ---------- invariants ----------
export type A5 = [bigint, bigint, bigint, bigint, bigint];
export type Invariants = { b2: bigint; b4: bigint; b6: bigint; b8: bigint; c4: bigint; c6: bigint; disc: bigint };
export function invariants(a: A5): Invariants {
  const [a1, a2, a3, a4, a6] = a;
  const b2 = a1 * a1 + 4n * a2, b4 = 2n * a4 + a1 * a3, b6 = a3 * a3 + 4n * a6;
  const b8 = a1 * a1 * a6 + 4n * a2 * a6 - a1 * a3 * a4 + a2 * a3 * a3 - a4 * a4;
  const c4 = b2 * b2 - 24n * b4, c6 = -(b2 ** 3n) + 36n * b2 * b4 - 216n * b6;
  const disc = -b2 * b2 * b8 - 8n * b4 ** 3n - 27n * b6 * b6 + 9n * b2 * b4 * b6;
  return { b2, b4, b6, b8, c4, c6, disc };
}
export function frac(n: bigint, d: bigint): string { if (d < 0n) { n = -n; d = -d; } const g = gcdB(n, d) || 1n; n /= g; d /= g; return d === 1n ? n.toString() : `${n}/${d}`; }
export const jInvariant = (a: A5): string => { const I = invariants(a); return I.disc === 0n ? 'undefined' : frac(I.c4 ** 3n, I.disc); };
export function equationString(a: A5): string {
  const [a1, a2, a3, a4, a6] = a;
  const t = (c: bigint, m: string) => (c === 0n ? '' : (c < 0n ? ' − ' : ' + ') + (babs(c) === 1n && m ? '' : babs(c).toString()) + m);
  let lhs = 'y²' + t(a1, 'xy') + t(a3, 'y'), rhs = 'x³' + t(a2, 'x²') + t(a4, 'x') + t(a6, '');
  return `${lhs} = ${rhs}`;
}

// ---------- factoring ----------
export function factor(n: bigint): Map<bigint, number> {
  n = babs(n); const out = new Map<bigint, number>(); if (n < 2n) return out;
  const add = (p: bigint) => out.set(p, (out.get(p) ?? 0) + 1);
  for (const p of [2n, 3n, 5n, 7n, 11n, 13n]) while (n % p === 0n) { add(p); n /= p; }
  for (let p = 17n; p < 20000n && p * p <= n; p += 2n) while (n % p === 0n) { add(p); n /= p; }
  const rec = (m: bigint) => {
    if (m === 1n) return;
    if (isProbablePrime(m)) { add(m); return; }
    let d = rho(m); if (d === m || d === 1n) { for (let p = 20001n; p * p <= m; p += 2n) if (m % p === 0n) { d = p; break; } }
    if (d === m || d === 1n) { add(m); return; }
    rec(d); rec(m / d);
  };
  rec(n); return out;
}
export function isProbablePrime(n: bigint): boolean {
  if (n < 2n) return false; for (const p of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]) { if (n === p) return true; if (n % p === 0n) return false; }
  let d = n - 1n, r = 0; while ((d & 1n) === 0n) { d >>= 1n; r++; }
  outer: for (const a of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]) { let x = powmod(a, d, n); if (x === 1n || x === n - 1n) continue; for (let i = 1; i < r; i++) { x = (x * x) % n; if (x === n - 1n) continue outer; } return false; }
  return true;
}
function rho(n: bigint): bigint {
  if (n % 2n === 0n) return 2n;
  for (let c = 1n; c < 40n; c++) { let x = 2n, y = 2n, d = 1n; const f = (v: bigint) => (v * v + c) % n; let it = 0; while (d === 1n && it++ < 2_000_000) { x = f(x); y = f(f(y)); d = gcdB(x - y, n); } if (d !== 1n && d !== n) return d; }
  return n;
}
export const factorString = (n: bigint): string => { if (n === 0n) return '0'; const f = [...factor(n)].sort((a, b) => (a[0] < b[0] ? -1 : 1)); return (n < 0n ? '−' : '') + (f.length ? f.map(([p, e]) => (e > 1 ? `${p}^${e}` : `${p}`)).join(' · ') : '1'); };

// ---------- minimal model over Q ----------
export function transform(a: A5, r: bigint, s: bigint, t: bigint, p: bigint): A5 | null {
  // x = p²x' + r, y = p³y' + p²s x' + t ; returns the new coefficients when all are integers
  const [a1, a2, a3, a4, a6] = a;
  const n1 = a1 + 2n * s, n2 = a2 - s * a1 + 3n * r - s * s, n3 = a3 + r * a1 + 2n * t;
  const n4 = a4 - s * a3 + 2n * r * a2 - (t + r * s) * a1 + 3n * r * r - 2n * s * t;
  const n6 = a6 + r * a4 + r * r * a2 + r ** 3n - t * a3 - t * t - r * t * a1;
  const P2 = p * p, P3 = P2 * p, P4 = P3 * p, P6 = P3 * P3;
  if (n1 % p || n2 % P2 || n3 % P3 || n4 % P4 || n6 % P6) return null;
  return [n1 / p, n2 / P2, n3 / P3, n4 / P4, n6 / P6];
}
export function minimalModel(a: A5): { a: A5; steps: string[] } {
  const steps: string[] = []; let cur = a;
  for (let round = 0; round < 40; round++) {
    const D = invariants(cur).disc; if (D === 0n) break;
    let changed = false;
    for (const [pp] of factor(D)) {
      const p = pp; if (D % p ** 12n !== 0n) continue;
      const lim = p * p; let found: A5 | null = null;
      outer: for (let r = 0n; r < lim; r++) for (let s = 0n; s < p; s++) for (let t = 0n; t < lim * p; t++) { const n = transform(cur, r, s, t, p); if (n) { found = n; steps.push(`Not minimal at ${p}: divided the discriminant by ${p}^12 (r=${r}, s=${s}, t=${t}).`); break outer; } }
      if (found) { cur = found; changed = true; break; }
    }
    if (!changed) break;
  }
  return { a: cur, steps };
}
export type Reduction = { p: bigint; vDisc: number; type: 'multiplicative split' | 'multiplicative non-split' | 'multiplicative' | 'additive'; fp?: number };
export function reductionTypes(minA: A5): { bad: Reduction[]; conductor: bigint | null; note: string } {
  const I = invariants(minA), bad: Reduction[] = [];
  for (const [p, v] of factor(I.disc)) {
    if (I.c4 % p !== 0n) {
      let type: Reduction['type'] = 'multiplicative';
      if (p > 2n) { const x = mod(-I.c6, p); type = powmod(x, (p - 1n) / 2n, p) === 1n ? 'multiplicative split' : 'multiplicative non-split'; }
      bad.push({ p, vDisc: v, type, fp: 1 });
    } else bad.push({ p, vDisc: v, type: 'additive' });
  }
  bad.sort((x, y) => (x.p < y.p ? -1 : 1));
  const wild = bad.filter((b) => b.type === 'additive' && b.p <= 3n);
  if (wild.length) return { bad, conductor: null, note: `The conductor is not computed here: the curve has additive reduction at ${wild.map((w) => w.p).join(' and ')}, where Tate's algorithm is needed (not implemented).` };
  let N = 1n; for (const b of bad) N *= b.type === 'additive' ? b.p * b.p : b.p;
  return { bad, conductor: N, note: 'Conductor from the reduction types: exponent 1 at multiplicative primes, 2 at additive primes p ≥ 5.' };
}

// ---------- group law (generic field) ----------
export type Pt<T> = { x: T; y: T } | null;
export type Curve<T> = { F: Field<T>; a1: T; a2: T; a3: T; a4: T; a6: T };
export function curveQ(a: A5): Curve<Fr> { const f = (n: bigint): Fr => [n, 1n]; return { F: QField, a1: f(a[0]), a2: f(a[1]), a3: f(a[2]), a4: f(a[3]), a6: f(a[4]) }; }
export function curveP(a: A5, p: number): Curve<bigint> { const F = PField(p); return { F, a1: F.fromInt(a[0]), a2: F.fromInt(a[1]), a3: F.fromInt(a[2]), a4: F.fromInt(a[3]), a6: F.fromInt(a[4]) }; }
export function onCurve<T>(E: Curve<T>, P: Pt<T>): boolean {
  if (!P) return true; const F = E.F, { x, y } = P;
  const l = F.add(F.add(F.mul(y, y), F.mul(F.mul(E.a1, x), y)), F.mul(E.a3, y));
  const x2 = F.mul(x, x), r = F.add(F.add(F.add(F.mul(x2, x), F.mul(E.a2, x2)), F.mul(E.a4, x)), E.a6);
  return F.eq(l, r);
}
export function neg<T>(E: Curve<T>, P: Pt<T>): Pt<T> { if (!P) return null; const F = E.F; return { x: P.x, y: F.sub(F.neg(F.add(P.y, F.mul(E.a1, P.x))), E.a3) }; }
export function add<T>(E: Curve<T>, P: Pt<T>, Q: Pt<T>): Pt<T> {
  if (!P) return Q; if (!Q) return P; const F = E.F;
  let lam: T;
  if (F.eq(P.x, Q.x)) {
    const ny = neg(E, Q)!; if (F.eq(P.y, ny.y)) return null;
    const x2 = F.mul(P.x, P.x), num = F.sub(F.add(F.add(F.mul(F.fromInt(3n), x2), F.mul(F.mul(F.fromInt(2n), E.a2), P.x)), E.a4), F.mul(E.a1, P.y));
    const den = F.add(F.add(F.mul(F.fromInt(2n), P.y), F.mul(E.a1, P.x)), E.a3); lam = F.mul(num, F.inv(den));
  } else lam = F.mul(F.sub(Q.y, P.y), F.inv(F.sub(Q.x, P.x)));
  const nu = F.sub(P.y, F.mul(lam, P.x));
  const x3 = F.sub(F.sub(F.sub(F.add(F.mul(lam, lam), F.mul(E.a1, lam)), E.a2), P.x), Q.x);
  const y3 = F.sub(F.sub(F.neg(F.mul(F.add(lam, E.a1), x3)), nu), E.a3);
  return { x: x3, y: y3 };
}
export function mul<T>(E: Curve<T>, k: bigint, P: Pt<T>): Pt<T> {
  if (k < 0n) return mul(E, -k, neg(E, P)); let R: Pt<T> = null, B = P;
  while (k > 0n) { if (k & 1n) R = add(E, R, B); B = add(E, B, B); k >>= 1n; } return R;
}
export const ptEq = <T,>(E: Curve<T>, P: Pt<T>, Q: Pt<T>) => (!P || !Q ? P === Q : E.F.eq(P.x, Q.x) && E.F.eq(P.y, Q.y));
export const ptStr = <T,>(E: Curve<T>, P: Pt<T>) => (P ? `(${E.F.str(P.x)}, ${E.F.str(P.y)})` : 'O');
/** a point's y values for a given x over a field (complete the square); null list when none */
export function ysForX<T>(E: Curve<T>, x: T, sqrt: (v: T) => T | null): T[] {
  const F = E.F, b = F.add(F.mul(E.a1, x), E.a3), x2 = F.mul(x, x);
  const c = F.add(F.add(F.add(F.mul(x2, x), F.mul(E.a2, x2)), F.mul(E.a4, x)), E.a6);
  const disc = F.add(F.mul(b, b), F.mul(F.fromInt(4n), c)); const s = sqrt(disc); if (s === null) return [];
  const two = F.inv(F.fromInt(2n)), y1 = F.mul(F.sub(s, b), two), y2 = F.mul(F.sub(F.neg(s), b), two);
  return F.eq(y1, y2) ? [y1] : [y1, y2];
}
export function parsePointQ(s: string): Pt<Fr> {
  const t = s.trim(); if (/^(o|o\(\)|inf|infinity|∞|0)$/i.test(t)) return null;
  const m = /^\(?\s*([-+0-9/]+)\s*[, ]\s*([-+0-9/]+)\s*\)?$/.exec(t); if (!m) throw new EcError(`Write a point as (x, y) with whole numbers or fractions, for example (0, 0) or (1/4, -1/8). I could not read "${s}".`);
  const f = (v: string): Fr => { const [n, d = '1'] = v.split('/'); if (BigInt(d) === 0n) throw new EcError('A denominator cannot be 0.'); return QField.mul([BigInt(n), 1n], QField.inv([BigInt(d), 1n])); }; return { x: f(m[1]), y: f(m[2]) };
}

// ---------- finite fields ----------
export function sqrtMod(a: bigint, p: bigint): bigint | null {
  a = mod(a, p); if (a === 0n) return 0n; if (p === 2n) return a;
  if (powmod(a, (p - 1n) / 2n, p) !== 1n) return null;
  if (p % 4n === 3n) return powmod(a, (p + 1n) / 4n, p);
  let q = p - 1n, s = 0n; while ((q & 1n) === 0n) { q >>= 1n; s++; }
  let z = 2n; while (powmod(z, (p - 1n) / 2n, p) !== p - 1n) z++;
  let m = s, c = powmod(z, q, p), t = powmod(a, q, p), r = powmod(a, (q + 1n) / 2n, p);
  while (t !== 1n) { let i = 0n, tt = t; while (tt !== 1n) { tt = (tt * tt) % p; i++; } const b = powmod(c, 1n << (m - i - 1n), p); m = i; c = (b * b) % p; t = (t * c) % p; r = (r * b) % p; }
  return r;
}
export function singularMod(a: A5, p: number): boolean { return mod(invariants(a).disc, BigInt(p)) === 0n; }
/** Number of points on E(F_p) including O, by counting. p odd up to a few million, or any small p. */
export function countNaive(a: A5, p: number): number {
  if (p === 2) { const E = curveP(a, 2); let c = 1; for (let x = 0n; x < 2n; x++) for (let y = 0n; y < 2n; y++) if (onCurve(E, { x, y })) c++; return c; }
  const sq = new Uint8Array(p); for (let i = 0; i < p; i++) sq[Number((BigInt(i) * BigInt(i)) % BigInt(p))] = 1;
  const P = BigInt(p), [a1, a2, a3, a4, a6] = a; let c = 1;
  const A1 = Number(mod(a1, P)), A2 = Number(mod(a2, P)), A3 = Number(mod(a3, P)), A4 = Number(mod(a4, P)), A6 = Number(mod(a6, P));
  const mm = (u: number, v: number) => Number((BigInt(u) * BigInt(v)) % P);
  for (let x = 0; x < p; x++) {
    const b = (mm(A1, x) + A3) % p, x2 = mm(x, x), cc = (mm(x2, x) + mm(A2, x2) + mm(A4, x) + A6) % p;
    const disc = (mm(b, b) + 4 * cc) % p; c += disc === 0 ? 1 : sq[disc] ? 2 : 0;
  }
  return c;
}
/** a random point of E(F_p), p odd */
function randomPoint(E: Curve<bigint>, p: bigint, rnd: () => number): Pt<bigint> {
  for (let i = 0; i < 400; i++) {
    const x = BigInt(Math.floor(rnd() * Number(p > 2n ** 52n ? 2n ** 52n : p))) % p;
    const ys = ysForX(E, x, (v) => sqrtMod(v, p)); if (ys.length) return { x, y: ys[rnd() < 0.5 ? 0 : ys.length - 1] };
  }
  throw new EcError('Could not find a point.');
}
export function makeRng(seed = 12345) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
/** Number of points by baby-step giant-step on a random point (Mestre's idea), uses the Hasse interval. */
export function countBsgs(a: A5, p: bigint): { n: bigint; points: number; note: string } {
  const C = curvePBig(a, p), F = C.F;
  const w = isqrtB(4n * p) + 1n, lo = p + 1n - w, hi = p + 1n + w, rnd = makeRng(777);
  const key = (P: Pt<bigint>) => (P ? P.x + ',' + P.y : 'O');
  let cands: bigint[] | null = null, ptsUsed = 0;
  for (let tried = 0; tried < 40; tried++) {
    const P = randomPoint(C, p, rnd); if (!P) continue; ptsUsed++;
    if (cands === null) {
      const Q = mul(C, p + 1n, P);
      const m = isqrtB(w) + 1n, M = 2n * m + 1n, Bmax = w / M + 1n;
      const baby = new Map<string, bigint>(); let R: Pt<bigint> = null;
      for (let j = 0n; j <= m; j++) { baby.set(key(R), j); R = add(C, R, P); }
      const step = mul(C, M, P), nstep = neg(C, step);
      let g: Pt<bigint> = add(C, Q, neg(C, mul(C, Bmax, step))); // Q - b*M*P for b = Bmax
      const found: bigint[] = [];
      for (let b = Bmax; b >= -Bmax; b--) {
        const j1 = baby.get(key(g)); if (j1 !== undefined) found.push(b * M + j1);
        const j2 = baby.get(key(neg(C, g))); if (j2 !== undefined && j2 !== 0n) found.push(b * M - j2);
        g = add(C, g, step); // next b is b-1: Q - (b-1)MP = Q - bMP + MP
      }
      void nstep; void F;
      cands = [...new Set(found.map((t) => p + 1n - t))].filter((n) => n >= lo && n <= hi);
      if (!cands.length) cands = null;
    } else cands = cands.filter((n) => mul(C, n, P) === null);
    if (cands && cands.length === 1) return { n: cands[0], points: ptsUsed, note: `found with ${ptsUsed} random point${ptsUsed > 1 ? 's' : ''}` };
  }
  throw new EcError('Baby-step giant-step could not pin down the count. Try a smaller prime.');
}
function pFieldBig(p: bigint): Field<bigint> { // PField takes a number; build a bigint-prime version
  const m = (a: bigint) => ((a % p) + p) % p;
  const inv = (a: bigint): bigint => { a = m(a); if (a === 0n) throw new EcError('Division by zero in the field.'); let [r0, r1, s0, s1] = [p, a, 0n, 1n]; while (r1) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; } return m(s0); };
  return { name: 'F_' + p, zero: 0n, one: 1n, add: (a, b) => m(a + b), sub: (a, b) => m(a - b), mul: (a, b) => m(a * b), inv, neg: (a) => m(-a), isZero: (a) => a === 0n, eq: (a, b) => a === b, fromInt: (n) => m(n), str: (a) => a.toString(), num: (a) => Number(a) };
}
export function curvePBig(a: A5, p: bigint): Curve<bigint> { const F = pFieldBig(p); return { F, a1: F.fromInt(a[0]), a2: F.fromInt(a[1]), a3: F.fromInt(a[2]), a4: F.fromInt(a[3]), a6: F.fromInt(a[4]) }; }
export type CountResult = { n: bigint; method: string; hasse: { lo: bigint; hi: bigint; ok: boolean }; trace: bigint };
export function countPoints(a: A5, pIn: bigint): CountResult {
  if (pIn < 2n || !isProbablePrime(pIn)) throw new EcError(`${pIn} is not a prime number.`);
  if (pIn > 2n ** 62n) throw new EcError('Use a prime below 2^62 (about 4.6 × 10^18).');
  if (mod(invariants(a).disc, pIn) === 0n) throw new EcError(`The curve is singular modulo ${pIn} (the discriminant is divisible by ${pIn}), so it is not an elliptic curve there.`);
  let n: bigint, method: string;
  if (pIn <= 3_000_000n) { n = BigInt(countNaive(a, Number(pIn))); method = 'direct count over all x'; }
  else { const r = countBsgs(a, pIn); n = r.n; method = 'baby-step giant-step (' + r.note + ')'; }
  const w = isqrtB(4n * pIn) + 1n, lo = pIn + 1n - w, hi = pIn + 1n + w;
  return { n, method, hasse: { lo, hi, ok: n >= lo && n <= hi }, trace: pIn + 1n - n };
}
/** all points, small p */
export function allPoints(a: A5, p: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = []; const E = curveP(a, p);
  for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) if (onCurve(E, { x: BigInt(x), y: BigInt(y) })) out.push({ x, y });
  return out;
}
export function pointOrder<T>(E: Curve<T>, P: Pt<T>, n: bigint, factors?: Map<bigint, number>): bigint {
  // order of P given a multiple n of its order
  let ord = n; const f = factors ?? factor(n);
  for (const [q] of f) while (ord % q === 0n && mul(E, ord / q, P) === null) ord /= q;
  return ord;
}
export type GroupStructure = { n1: bigint; n2: bigint; text: string; exact: boolean };
export function groupStructure(a: A5, p: bigint, n: bigint): GroupStructure {
  if (n === 1n) return { n1: 1n, n2: 1n, text: 'trivial group', exact: true };
  const C = curvePBig(a, p), rnd = makeRng(4242), f = factor(n);
  let exp = 1n; const tries = p < 3000n ? 40 : 24;
  for (let i = 0; i < tries && p > 2n; i++) { const P = randomPoint(C, p, rnd); if (!P) continue; const o = pointOrder(C, P, n, f); exp = (exp * o) / gcdB(exp, o); if (exp === n) break; }
  const n2 = n / exp, n1 = exp;
  const text = n2 === 1n ? `cyclic of order ${n}  (Z/${n})` : `Z/${n1} × Z/${n2}`;
  return { n1, n2, text, exact: exp === n || p < 3000n };
}

// ---------- torsion and points over Q ----------
const frQ = (n: bigint, d = 1n): Fr => QField.mul([n, 1n], QField.inv([d, 1n]));
export type QPoint = { x: Fr; y: Fr };
export function toShort(a: A5): { A: bigint; B: bigint; map: (P: QPoint) => QPoint; back: (P: QPoint) => QPoint } {
  const I = invariants(a), A = -27n * I.c4, B = -54n * I.c6;
  const F = QField, b2 = frQ(I.b2), [a1, , a3] = [frQ(a[0]), 0, frQ(a[2])];
  const map = (P: QPoint): QPoint => ({ x: F.add(F.mul(frQ(36n), P.x), F.mul(frQ(3n), b2)), y: F.mul(frQ(108n), F.add(F.add(F.mul(frQ(2n), P.y), F.mul(a1, P.x)), a3)) });
  const back = (P: QPoint): QPoint => { const x = F.mul(F.sub(P.x, F.mul(frQ(3n), b2)), F.inv(frQ(36n))); const y = F.mul(F.sub(F.sub(F.mul(P.y, F.inv(frQ(108n))), F.mul(a1, x)), a3), F.inv(frQ(2n))); return { x, y }; };
  return { A, B, map, back };
}
export type Torsion = { points: QPoint[]; orders: number[]; order: number; structure: string; model: string; note: string; reduction: { p: number; n: bigint }[]; bound: bigint };
export function torsionQ(a: A5, maxMs = 8000): Torsion {
  const t0 = Date.now(); const I = invariants(a); if (I.disc === 0n) throw new EcError('The curve is singular (discriminant 0).');
  const sh = toShort(a), A = sh.A, B = sh.B, E = curveQ([0n, 0n, 0n, A, B]);
  // Nagell-Lutz: torsion points (x, y) have integer coordinates and y = 0 or y^2 | D = 4A^3 + 27B^2
  const D = babs(4n * A ** 3n + 27n * B * B); const pts: QPoint[] = [];
  const addPt = (x: bigint, y: bigint) => { if (!onCurve(E, { x: frQ(x), y: frQ(y) })) return; pts.push({ x: frQ(x), y: frQ(y) }); };
  // integer roots of x^3 + Ax + B - y^2 for each admissible y
  const ys: bigint[] = [0n]; const fD = factor(D);
  const sqDiv = (): bigint[] => { // all y >= 1 with y^2 | D
    let ds: bigint[] = [1n]; for (const [p, e] of fD) { const nd: bigint[] = []; for (const d of ds) for (let k = 0; k <= Math.floor(e / 2); k++) nd.push(d * p ** BigInt(k)); ds = nd; } return ds;
  };
  for (const y of sqDiv()) if (y > 0n) ys.push(y);
  for (const y of ys) {
    if (Date.now() - t0 > maxMs) throw new EcError('The torsion search took too long (the discriminant is too hard to factor).');
    const c = B - y * y; // x^3 + A x + c = 0, integer roots divide c (or c = 0)
    const roots = new Set<bigint>();
    if (c === 0n) { roots.add(0n); const disc = -4n * A; if (disc >= 0n) { const s = isqrtB(disc); if (s * s === disc) { roots.add(s / 2n); roots.add(-s / 2n); } } }
    else { for (const [d] of divisorsOf(babs(c))) { for (const x of [d, -d]) if (x ** 3n + A * x + c === 0n) roots.add(x); } }
    for (const x of roots) { addPt(x, y); if (y !== 0n) addPt(x, -y); }
  }
  // keep those that are really torsion (nP = O for some n <= 12)
  const tors: QPoint[] = []; const orders: number[] = [];
  for (const P of pts) { let R: Pt<Fr> = P, k = 1; while (R && k <= 13) { R = add(E, R, P); k++; } if (!R) { tors.push(P); orders.push(k); } }
  // order of P: smallest k with kP = O
  const ords = tors.map((P) => { let R: Pt<Fr> = P, k = 1; while (R) { R = add(E, R, P); k++; if (k > 20) return 0; } return k; });
  const total = tors.length + 1;
  const o2 = ords.filter((o) => o === 2).length;
  let structure: string;
  if (total === 1) structure = 'trivial'; else if (o2 === 3) structure = `Z/2 × Z/${total / 2}`; else structure = `cyclic Z/${total}`;
  // reduction bound: gcd of #E(F_p) over good primes
  const red: { p: number; n: bigint }[] = []; let g = 0n;
  for (let p = 3; p < 80 && red.length < 8; p++) { if (!isProbablePrime(BigInt(p)) || mod(I.disc, BigInt(p)) === 0n) continue; const n = BigInt(countNaive(a, p)); red.push({ p, n }); g = gcdB(g, n); }
  return { points: tors, orders: ords, order: total, structure, model: `y² = x³ ${A < 0n ? '−' : '+'} ${babs(A)}x ${B < 0n ? '−' : '+'} ${babs(B)}`, note: 'Nagell-Lutz in the integral short model y² = x³ − 27c4·x − 54c6 (isomorphic over Q); points are shown in the original coordinates.', reduction: red, bound: g };
}
function divisorsOf(n: bigint): Map<bigint, number> { const m = new Map<bigint, number>(); let ds: bigint[] = [1n]; for (const [p, e] of factor(n)) { const nd: bigint[] = []; for (const d of ds) for (let k = 0; k <= e; k++) nd.push(d * p ** BigInt(k)); ds = nd; } ds.forEach((d) => m.set(d, 1)); return m; }
export function torsionPointsOriginal(a: A5, T: Torsion): QPoint[] { const sh = toShort(a); return T.points.map(sh.back); }

/** points x = a/d^2, y = m/d^3 with |a| <= amax, d <= dmax on y^2 + a1 xy + a3 y = x^3 + a2 x^2 + a4 x + a6 */
export function searchPoints(a: A5, amax: number, dmax: number, limit = 60, maxMs = 8000): QPoint[] {
  const t0 = Date.now(), out: QPoint[] = []; const [a1, a2, a3, a4, a6] = a;
  const seen = new Set<string>();
  for (let d = 1; d <= dmax; d++) {
    const D = BigInt(d), D2 = D * D, D3 = D2 * D, D4 = D2 * D2, D6 = D3 * D3;
    for (let ai = -amax; ai <= amax; ai++) {
      const A = BigInt(ai); if (d > 1 && (gcdB(A, D) !== 1n)) continue;
      if ((ai & 255) === 0 && Date.now() - t0 > maxMs) return out;
      const rhs = A ** 3n + a2 * A * A * D2 + a4 * A * D4 + a6 * D6, lin = a1 * A * D + a3 * D3;
      const disc = lin * lin + 4n * rhs; if (disc < 0n) continue;
      const s = isqrtB(disc); if (s * s !== disc) continue;
      for (const sg of s === 0n ? [1n] : [1n, -1n]) { const num = -lin + sg * s; if (num % 2n !== 0n) continue; const m = num / 2n;
        const x = frQ(A, D2), y = frQ(m, D3); const k = QField.str(x) + '|' + QField.str(y); if (seen.has(k)) continue; seen.add(k); out.push({ x, y }); if (out.length >= limit) return out; }
    }
  }
  return out;
}
export const naiveHeight = (x: Fr): number => { const n = babs(x[0]), d = x[1]; const m = n > d ? n : d; return m === 0n ? 0 : bigLog(m); };
export function bigLog(n: bigint): number { const s = n.toString(); if (s.length < 300) return Math.log(Number(n)); return Math.log(Number(s.slice(0, 20))) + (s.length - 20) * Math.LN10; }
/** canonical height estimate: lim 4^-n log H(x(2^n P)) (Sage/PARI normalisation, twice Silverman's) */
export function canonicalHeight(a: A5, P: QPoint, steps = 7): { value: number; seq: number[] } {
  const E = curveQ(a); let R: Pt<Fr> = P; const seq: number[] = [];
  for (let n = 0; n <= steps; n++) { if (!R) return { value: 0, seq }; const h = naiveHeight(R.x); seq.push(h / 4 ** n); if (n < steps && h < 9000) R = add(E, R, R); else break; }
  if (seq.length < 3) return { value: seq[seq.length - 1] ?? 0, seq };
  // the tail error is O(4^-n); average the last two with Richardson-type extrapolation of a geometric tail
  const n = seq.length, v = seq[n - 1] + (seq[n - 1] - seq[n - 2]) / 3; return { value: v, seq };
}
export type Multiple = { k: number; point: string };
export function multiples(a: A5, P: Pt<Fr>, kmax: number): Multiple[] { const E = curveQ(a); const out: Multiple[] = []; let R: Pt<Fr> = null; for (let k = 1; k <= kmax; k++) { R = add(E, R, P); out.push({ k, point: ptStr(E, R) }); if (!R) break; } return out; }

// ---------- a_p, L-series ----------
export type ApRow = { p: number; ap: number; kind: 'good' | 'split' | 'non-split' | 'additive'; n: number };
export function apTable(a: A5, pmax: number): { rows: ApRow[]; min: A5 } {
  const min = minimalModel(a).a, I = invariants(min); const rows: ApRow[] = [];
  const bad = new Map<number, Reduction>(); for (const r of reductionTypes(min).bad) bad.set(Number(r.p), r);
  for (let p = 2; p <= pmax; p++) {
    if (!isProbablePrime(BigInt(p))) continue; const b = bad.get(p);
    if (!b) { const n = countNaive(min, p); rows.push({ p, ap: p + 1 - n, kind: 'good', n }); }
    else if (b.type === 'additive') rows.push({ p, ap: 0, kind: 'additive', n: p });
    else { const split = b.type === 'multiplicative split' || (p === 2 && singularCount(min, p)); rows.push({ p, ap: split ? 1 : -1, kind: split ? 'split' : 'non-split', n: split ? p : p + 2 }); }
  }
  void I; return { rows, min };
}
function singularCount(a: A5, p: number): boolean { // p = 2 multiplicative: split iff the node's tangents are rational: count points on the singular curve
  const n = countNaive2(a, p); return n === p; }
function countNaive2(a: A5, p: number): number { // points including singular one, affine brute force + O
  const E = curveP(a, p); let c = 1; for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) if (onCurve(E, { x: BigInt(x), y: BigInt(y) })) c++; return c; }
export function lProduct(rows: ApRow[], s = 1): { p: number; value: number }[] {
  const out: { p: number; value: number }[] = []; let v = 1;
  for (const r of rows) { const ps = Math.pow(r.p, -s); const f = r.kind === 'good' ? 1 - r.ap * ps + Math.pow(r.p, 1 - 2 * s) : 1 - r.ap * ps; v /= f; out.push({ p: r.p, value: v }); }
  return out;
}
/** BSD-style partial product of N_p / p over good primes p <= X */
export function bsdProduct(rows: ApRow[]): { p: number; value: number }[] { const out: { p: number; value: number }[] = []; let v = 1; for (const r of rows) { if (r.kind === 'good') v *= r.n / r.p; out.push({ p: r.p, value: v }); } return out; }

// ---------- real curve for drawing ----------
export function realCubic(a: A5): { A2: number; A4: number; A6: number; roots: number[] } {
  const [a1, a2, a3, a4, a6] = a.map(Number);
  const A2 = a2 + a1 * a1 / 4, A4 = a4 + a1 * a3 / 2, A6 = a6 + a3 * a3 / 4;
  const f = (x: number) => ((x + A2) * x + A4) * x + A6;
  const lim = 1 + Math.max(Math.abs(A2), Math.abs(A4), Math.abs(A6)) * 2;
  const roots: number[] = []; const N = 4000; let prev = f(-lim), px = -lim;
  for (let i = 1; i <= N; i++) { const x = -lim + (2 * lim * i) / N, v = f(x); if (prev === 0) roots.push(px); else if (prev * v < 0) { let lo = px, hi = x; for (let k = 0; k < 80; k++) { const mid = (lo + hi) / 2; if (f(lo) * f(mid) <= 0) hi = mid; else lo = mid; } roots.push((lo + hi) / 2); } prev = v; px = x; }
  return { A2, A4, A6, roots: roots.filter((r, i) => i === 0 || Math.abs(r - roots[i - 1]) > 1e-9) };
}
export function realBranches(a: A5, xmax: number): [number, number][][] {
  const { A2, A4, A6, roots } = realCubic(a); const [a1, , a3] = a.map(Number);
  const f = (x: number) => Math.max(0, ((x + A2) * x + A4) * x + A6);
  const Y = (x: number, sg: number) => (-(a1 * x + a3) + sg * 2 * Math.sqrt(f(x))) / 2;
  const out: [number, number][][] = []; const arc = (x0: number, x1: number, n = 160) => { const up: [number, number][] = [], dn: [number, number][] = []; for (let i = 0; i <= n; i++) { const u = (1 - Math.cos((Math.PI * i) / n)) / 2, x = x0 + (x1 - x0) * u; up.push([x, Y(x, 1)]); dn.push([x, Y(x, -1)]); } return [up, dn]; };
  const r = roots; if (!r.length) return [];
  if (r.length >= 3) { const [u, d] = arc(r[0], r[1]); out.push([...u, ...d.reverse()].concat([u[0]])); const [u2, d2] = arc(r[2], Math.max(xmax, r[2] + 1), 240); out.push([...d2.reverse(), ...u2]); }
  else { const [u, d] = arc(r[0], Math.max(xmax, r[0] + 1), 240); out.push([...d.reverse(), ...u]); }
  return out;
}
export function realPointY(a: A5, x: number): number[] {
  const { A2, A4, A6 } = realCubic(a); const [a1, , a3] = a.map(Number); const v = ((x + A2) * x + A4) * x + A6; if (v < 0) return [];
  const s = Math.sqrt(v); return [(-(a1 * x + a3) + 2 * s) / 2, (-(a1 * x + a3) - 2 * s) / 2];
}

// ---------- toy ECC (ECDH) ----------
export function bsgsDlog(E: Curve<bigint>, G: Pt<bigint>, Q: Pt<bigint>, order: bigint, maxSteps = 5_000_000): { k: bigint | null; babySteps: number; giantSteps: number } {
  const m = isqrtB(order) + 1n; if (m > BigInt(maxSteps)) throw new EcError('The group is too large for the in-browser demo (that is the point of ECC).');
  const baby = new Map<string, bigint>(); let R: Pt<bigint> = null;
  for (let j = 0n; j < m; j++) { baby.set(R ? R.x + ',' + R.y : 'O', j); R = add(E, R, G); }
  const step = neg(E, mul(E, m, G)); let g: Pt<bigint> = Q; let gs = 0;
  for (let i = 0n; i <= m; i++) { gs++; const j = baby.get(g ? g.x + ',' + g.y : 'O'); if (j !== undefined) return { k: (i * m + j) % order, babySteps: Number(m), giantSteps: gs }; g = add(E, g, step); }
  return { k: null, babySteps: Number(m), giantSteps: gs };
}
export function ecdhDemo(a: A5, p: bigint, G: [bigint, bigint], da: bigint, db: bigint) {
  const E = curvePBig(a, p), g: Pt<bigint> = { x: mod(G[0], p), y: mod(G[1], p) };
  if (!onCurve(E, g)) throw new EcError('The base point is not on the curve modulo p.');
  const n = (() => { let k = 1n, R: Pt<bigint> = g; while (R && k < 5_000_000n) { R = add(E, R, g); k++; } if (R) throw new EcError('The base point has an order above 5 million: choose smaller numbers for the demo.'); return k; })();
  const A = mul(E, da, g), B = mul(E, db, g), SA = mul(E, da, B), SB = mul(E, db, A);
  const dl = bsgsDlog(E, g, A, n);
  return { E, order: n, A, B, SA, SB, same: ptEq(E, SA, SB), attackerFound: dl.k, babySteps: dl.babySteps, giantSteps: dl.giantSteps };
}

// ---------- the page's entry point ----------
export type EcInput = { a: string[]; field: 'Q' | 'p'; p: string; P: string; Q: string; k: string; amax: number; pmax: number };
export type EcOutput = {
  equation: string; disc: string; discFactor: string; j: string; c4: string; c6: string; shortModel: string; singular: boolean;
  minimal: { a: string[]; eq: string; steps: string[] }; reduction: { p: string; type: string; v: number }[]; conductor: string; conductorNote: string;
  mode: 'Q' | 'p'; ms: number;
  q?: {
    points: { name: string; text: string }[]; multiples: Multiple[]; torsion: { structure: string; order: number; model: string; points: { text: string; order: number }[]; reduction: { p: number; n: string }[]; bound: string; note: string } | null; torsionNote: string;
    heights: { name: string; naive: number; canonical: number }[]; found: { text: string; height: number }[];
    ap: { p: number; ap: number; kind: string }[]; lprod: { p: number; value: number }[]; bsd: { p: number; value: number }[];
    plot: { branches: [number, number][][]; pts: { name: string; x: number; y: number }[]; chord: [number, number][]; xmin: number; xmax: number } | null;
    sumNote: string;
  };
  f?: { p: string; count: string; method: string; hasse: string; hasseOk: boolean; trace: string; group: string; groupExact: boolean; points: { text: string; order: string }[]; grid: { p: number; pts: [number, number][]; marks: { name: string; x: number; y: number }[] } | null; scalar: { name: string; text: string }[]; };
};
const parseA = (s: string[]): A5 => {
  if (s.length !== 5) throw new EcError('Enter five coefficients a1, a2, a3, a4, a6.');
  return s.map((v, i) => { const t = v.trim().replace('−', '-'); if (!/^[-+]?\d+$/.test(t)) throw new EcError(`a${[1, 2, 3, 4, 6][i]} must be a whole number (you typed "${v}"). Clear fractions first: scale the curve so every coefficient is an integer.`); if (t.length > 60) throw new EcError('The coefficients are too large (use at most 60 digits).'); return BigInt(t); }) as A5;
};
export function runEc(inp: EcInput): EcOutput {
  const t0 = Date.now(), a = parseA(inp.a), I = invariants(a);
  const base = (): Pick<EcOutput, 'equation' | 'disc' | 'discFactor' | 'j' | 'c4' | 'c6' | 'shortModel' | 'singular'> => ({ equation: equationString(a), disc: I.disc.toString(), discFactor: factorString(I.disc), j: jInvariant(a), c4: I.c4.toString(), c6: I.c6.toString(), shortModel: `y² = x³ ${-27n * I.c4 < 0n ? '−' : '+'} ${babs(27n * I.c4)}x ${-54n * I.c6 < 0n ? '−' : '+'} ${babs(54n * I.c6)}`, singular: I.disc === 0n });
  if (I.disc === 0n) throw new EcError('The discriminant is 0, so this curve has a singular point (a cusp or a node) and is not an elliptic curve. Change a coefficient.');
  const mm = inp.field === 'Q' ? minimalModel(a) : { a, steps: [] as string[] };
  const red = inp.field === 'Q' ? reductionTypes(mm.a) : { bad: [], conductor: null, note: '' };
  const out: EcOutput = { ...base(), minimal: { a: mm.a.map(String), eq: equationString(mm.a), steps: mm.steps }, reduction: red.bad.map((r) => ({ p: r.p.toString(), type: r.type, v: r.vDisc })), conductor: red.conductor === null ? 'not computed' : red.conductor.toString(), conductorNote: red.note, mode: inp.field, ms: 0 };
  if (inp.field === 'Q') {
    const E = curveQ(a), pts: EcOutput['q'] extends infer U ? any : never = [];
    const parse = (s: string, nm: string) => { if (!s.trim()) return undefined; const P = parsePointQ(s); if (!onCurve(E, P)) throw new EcError(`${nm} = ${s.trim()} is not on the curve: it does not satisfy the equation.`); return P; };
    const P = parse(inp.P, 'P'), Qp = parse(inp.Q, 'Q');
    const k = BigInt(/^-?\d+$/.test(inp.k.trim()) ? inp.k.trim() : '1');
    const lines: { name: string; text: string }[] = [];
    if (P !== undefined) lines.push({ name: 'P', text: ptStr(E, P) }, { name: '−P', text: ptStr(E, neg(E, P)) }, { name: '2P', text: ptStr(E, add(E, P, P)) }, { name: `${k}·P`, text: ptStr(E, mul(E, k, P)) });
    if (Qp !== undefined) lines.push({ name: 'Q', text: ptStr(E, Qp) });
    if (P !== undefined && Qp !== undefined) lines.push({ name: 'P + Q', text: ptStr(E, add(E, P, Qp)) }, { name: 'P − Q', text: ptStr(E, add(E, P, neg(E, Qp))) });
    void pts;
    const mult = P !== undefined ? multiples(a, P, 12) : [];
    let tor: any = null, torNote = '';
    try { const T = torsionQ(a, 6000); const orig = torsionPointsOriginal(a, T); tor = { structure: T.structure, order: T.order, model: T.model, points: orig.map((p, i) => ({ text: ptStr(E, p), order: T.orders[i] })), reduction: T.reduction.map((r) => ({ p: r.p, n: r.n.toString() })), bound: T.bound.toString(), note: T.note }; } catch (e) { torNote = e instanceof EcError ? e.message : 'The torsion search failed.'; }
    const heights: EcOutput['q'] extends infer U ? any[] : never = [];
    const hs = [['P', P], ['Q', Qp]] as const;
    for (const [nm, pt] of hs) if (pt) { let ch = NaN; try { ch = canonicalHeight(a, pt, 9).value; } catch { /* too large */ } heights.push({ name: nm, naive: naiveHeight(pt.x), canonical: ch }); }
    const found = searchPoints(a, Math.min(inp.amax, 3000), 8, 40, 6000).map((p) => ({ text: ptStr(E, p), height: naiveHeight(p.x) })).sort((u, v) => u.height - v.height);
    const { rows } = apTable(a, Math.min(inp.pmax, 400));
    // plot
    let plot: any = null;
    try {
      const xs: number[] = []; const num = (f: Fr) => QField.num(f);
      const marks: { name: string; x: number; y: number }[] = [];
      const add2 = (nm: string, p: Pt<Fr>) => { if (p) { marks.push({ name: nm, x: num(p.x), y: num(p.y) }); xs.push(num(p.x)); } };
      if (P) add2('P', P); if (Qp) add2('Q', Qp); const S = P && Qp ? add(E, P, Qp) : null; if (S) add2('P+Q', S);
      const cu = realCubic(a); const rts = cu.roots; const lo = Math.min(...rts, ...xs) - 0.5, hi = Math.max(rts[rts.length - 1] + 2.5, ...xs.map((x) => x + 0.5), 3);
      const br = realBranches(a, hi);
      let chord: [number, number][] = [];
      if (P && Qp) {
        const m1 = marks.find((m) => m.name === 'P')!, m2 = marks.find((m) => m.name === 'Q')!; const mS = S ? { x: num(S.x), y: num(S.y) } : null;
        if (mS) { const lam = m1.x !== m2.x ? (m2.y - m1.y) / (m2.x - m1.x) : (3 * m1.x * m1.x + 2 * a[1] as any - 0); void lam; }
        if (m1.x !== m2.x) { const l = (m2.y - m1.y) / (m2.x - m1.x); chord = [[lo, m1.y + l * (lo - m1.x)], [hi, m1.y + l * (hi - m1.x)]]; }
        if (mS) marks.push({ name: '−(P+Q)', x: mS.x, y: -mS.y - Number(a[0]) * mS.x - Number(a[2]) });
      }
      plot = { branches: br, pts: marks, chord, xmin: lo, xmax: hi };
    } catch { plot = null; }
    out.q = {
      points: lines, multiples: mult, torsion: tor, torsionNote: torNote, heights, found, ap: rows.map((r) => ({ p: r.p, ap: r.ap, kind: r.kind })), lprod: lProduct(rows), bsd: bsdProduct(rows), plot,
      sumNote: P !== undefined && Qp !== undefined ? 'Chord and tangent: draw the line through P and Q, find its third intersection with the curve, and reflect it in the curve\'s vertical symmetry to get P + Q.' : '',
    };
  } else {
    const ps = inp.p.trim(); if (!/^\d+$/.test(ps)) throw new EcError('Type the prime p as a whole number, for example 17 or 1000003.');
    const p = BigInt(ps); const res = countPoints(a, p); const small = p <= 3000n;
    const F = curvePBig(a, p);
    const parsePt = (s: string, nm: string): Pt<bigint> | undefined => { if (!s.trim()) return undefined; const t = s.trim(); if (/^(o|inf|∞)$/i.test(t)) return null; const m = /^\(?\s*(-?\d+)\s*[, ]\s*(-?\d+)\s*\)?$/.exec(t); if (!m) throw new EcError(`Write ${nm} as (x, y) with whole numbers, for example (5, 1). I could not read "${s}".`); const Pt: Pt<bigint> = { x: mod(BigInt(m[1]), p), y: mod(BigInt(m[2]), p) }; if (!onCurve(F, Pt)) throw new EcError(`${nm} = (${m[1]}, ${m[2]}) is not on the curve modulo ${p}.`); return Pt; };
    const P = parsePt(inp.P, 'P'), Qp = parsePt(inp.Q, 'Q'); const k = BigInt(/^-?\d+$/.test(inp.k.trim()) ? inp.k.trim() : '1');
    const sc: { name: string; text: string }[] = [];
    const ps2 = (x: Pt<bigint>) => ptStr(F, x);
    if (P !== undefined) { sc.push({ name: 'P', text: ps2(P) }, { name: '2P', text: ps2(add(F, P, P)) }, { name: `${k}·P`, text: ps2(mul(F, k, P)) }, { name: 'order of P', text: P ? pointOrder(F, P, res.n).toString() : '1' }); }
    if (Qp !== undefined) sc.push({ name: 'Q', text: ps2(Qp) }); if (P !== undefined && Qp !== undefined) sc.push({ name: 'P + Q', text: ps2(add(F, P, Qp)) });
    const grp = groupStructure(a, p, res.n);
    let points: { text: string; order: string }[] = [], grid: any = null;
    if (small && p <= 200n) {
      const all = allPoints(a, Number(p)); grid = { p: Number(p), pts: all.map((q) => [q.x, q.y]), marks: [] as any[] };
      points = all.slice(0, 80).map((q) => ({ text: `(${q.x}, ${q.y})`, order: pointOrder(F, { x: BigInt(q.x), y: BigInt(q.y) }, res.n).toString() }));
      for (const [nm, pt] of [['P', P], ['Q', Qp], ['P+Q', P && Qp ? add(F, P, Qp) : null]] as const) if (pt) grid.marks.push({ name: nm, x: Number(pt.x), y: Number(pt.y) });
    }
    out.f = { p: ps, count: res.n.toString(), method: res.method, hasse: `${res.hasse.lo} ≤ #E ≤ ${res.hasse.hi}`, hasseOk: res.hasse.ok, trace: res.trace.toString(), group: grp.text, groupExact: grp.exact, points, grid, scalar: sc };
  }
  out.ms = Date.now() - t0; return out;
}
export type EcdhInput = { a: string[]; p: string; gx: string; gy: string; da: string; db: string };
export function runEcdh(inp: EcdhInput) {
  const a = parseA(inp.a); if (!/^\d+$/.test(inp.p.trim())) throw new EcError('Type the prime p as a whole number.');
  const p = BigInt(inp.p.trim()); if (!isProbablePrime(p)) throw new EcError(`${p} is not a prime.`); if (p > 10n ** 12n) throw new EcError('Use a prime below 10^12 for the demo.');
  const num = (s: string, nm: string) => { if (!/^-?\d+$/.test(s.trim())) throw new EcError(`${nm} must be a whole number.`); return BigInt(s.trim()); };
  const r = ecdhDemo(a, p, [num(inp.gx, 'The base point x'), num(inp.gy, 'The base point y')], num(inp.da, "Alice's secret"), num(inp.db, "Bob's secret"));
  const s = (x: Pt<bigint>) => ptStr(r.E, x);
  return { order: r.order.toString(), A: s(r.A), B: s(r.B), SA: s(r.SA), SB: s(r.SB), same: r.same, found: r.attackerFound === null ? null : r.attackerFound.toString(), baby: r.babySteps, giant: r.giantSteps };
}

export const EC_PRESETS: { id: string; name: string; a: number[]; P: string; Q: string; p?: number }[] = [
  { id: '37a', name: '37a: y² + y = x³ − x (rank 1)', a: [0, 0, 1, -1, 0], P: '(0, 0)', Q: '(1, 0)' },
  { id: '11a', name: '11a: y² + y = x³ − x² − 10x − 20 (torsion Z/5)', a: [0, -1, 1, -10, -20], P: '(5, 5)', Q: '' },
  { id: 'xx', name: 'y² = x³ − x (torsion Z/2 × Z/2)', a: [0, 0, 0, -1, 0], P: '(0, 0)', Q: '(1, 0)' },
  { id: 'x1', name: 'y² = x³ + 1 (torsion Z/6)', a: [0, 0, 0, 0, 1], P: '(2, 3)', Q: '(0, 1)' },
  { id: '389a', name: '389a: y² + y = x³ + x² − 2x (rank 2)', a: [0, 1, 1, -2, 0], P: '(0, 0)', Q: '(1, 0)' },
  { id: 'ecc', name: 'Textbook toy curve y² = x³ + 2x + 2 over F₁₇', a: [0, 0, 0, 2, 2], P: '(5, 1)', Q: '(6, 3)', p: 17 },
  { id: 'big', name: 'A large prime: y² = x³ + x + 1 over F_(10⁹+7)', a: [0, 0, 0, 1, 1], P: '', Q: '', p: 1000000007 },
];
