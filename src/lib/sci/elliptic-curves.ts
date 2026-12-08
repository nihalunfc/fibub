// Elliptic curves y^2 = x^3 + a x + b: real group law, finite fields F_p, toy key exchange, rational torsion (Nagell-Lutz).
// Plain TypeScript, no DOM.

export type RPt = [number, number] | null; // null = point at infinity O

// ---------- invariants ----------
/** Discriminant of x^3+ax+b in the usual elliptic-curve normalisation: -16(4a^3+27b^2). */
export const discriminant = (a: number, b: number) => -16 * (4 * a * a * a + 27 * b * b);
/** j-invariant 1728 * 4a^3 / (4a^3 + 27 b^2); NaN when the curve is singular. */
export function jInvariant(a: number, b: number): number {
  const d = 4 * a * a * a + 27 * b * b;
  return d === 0 ? NaN : (1728 * 4 * a * a * a) / d;
}
export const isSingular = (a: number, b: number) => 4 * a * a * a + 27 * b * b === 0;
/** What kind of curve it is, plainly. */
export function singularKind(a: number, b: number): 'smooth' | 'cusp' | 'node' {
  if (!isSingular(a, b)) return 'smooth';
  return a === 0 && b === 0 ? 'cusp' : 'node';
}

// ---------- real curve ----------
/** Real roots of x^3+ax+b, ascending. */
export function realRoots(a: number, b: number): number[] {
  // depressed cubic t^3 + p t + q
  const p = a, q = b;
  const disc = -(4 * p * p * p + 27 * q * q);
  if (disc > 0) {
    const m = 2 * Math.sqrt(-p / 3), arg = Math.max(-1, Math.min(1, ((3 * q) / (2 * p)) * Math.sqrt(-3 / p)));
    const th = Math.acos(arg) / 3;
    return [0, 1, 2].map((k) => m * Math.cos(th - (2 * Math.PI * k) / 3)).sort((u, v) => u - v);
  }
  if (disc === 0) {
    if (p === 0 && q === 0) return [0];
    const r1 = (-3 * q) / (2 * p), r2 = (3 * q) / p; // double root r1, simple root r2
    return r1 === r2 ? [r1] : [r1, r2].sort((u, v) => u - v);
  }
  const s = Math.sqrt((q * q) / 4 + (p * p * p) / 27);
  return [Math.cbrt(-q / 2 + s) + Math.cbrt(-q / 2 - s)];
}
export const rhs = (a: number, b: number, x: number) => x * x * x + a * x + b;
/** Points above x: [] if none, [y, -y] otherwise. */
export function pointsAtX(a: number, b: number, x: number): [number, number][] {
  const f = rhs(a, b, x);
  if (!(f >= 0)) return [];
  const y = Math.sqrt(f);
  return y === 0 ? [[x, 0]] : [[x, y], [x, -y]];
}
export const onCurve = (a: number, b: number, P: RPt, tol = 1e-9) => P === null || Math.abs(P[1] * P[1] - rhs(a, b, P[0])) <= tol * (1 + Math.abs(P[1] * P[1]));

export type AddInfo = {
  R: RPt; // P + Q
  third: RPt; // third intersection of the line with the curve (= -R)
  kind: 'chord' | 'tangent' | 'vertical' | 'identity';
  slope: number; // NaN for vertical
};
export const negR = (P: RPt): RPt => (P === null ? null : [P[0], -P[1]]);
/** Chord-and-tangent addition on the real curve, with everything needed to draw it. */
export function addReal(a: number, P: RPt, Q: RPt): AddInfo {
  if (P === null) return { R: Q, third: negR(Q), kind: 'identity', slope: NaN };
  if (Q === null) return { R: P, third: negR(P), kind: 'identity', slope: NaN };
  const [x1, y1] = P, [x2, y2] = Q;
  const same = Math.abs(x1 - x2) < 1e-12 * (1 + Math.abs(x1));
  if (same && Math.abs(y1 + y2) < 1e-12 * (1 + Math.abs(y1))) return { R: null, third: null, kind: 'vertical', slope: NaN };
  let lam: number, kind: AddInfo['kind'];
  if (same) { lam = (3 * x1 * x1 + a) / (2 * y1); kind = 'tangent'; } else { lam = (y2 - y1) / (x2 - x1); kind = 'chord'; }
  const x3 = lam * lam - x1 - x2, y3 = lam * (x1 - x3) - y1;
  return { R: [x3, y3], third: [x3, -y3], kind, slope: lam };
}
/** Number of connected pieces of the real curve (smooth case): 1 or 2. */
export function realComponents(a: number, b: number): number {
  if (isSingular(a, b)) return 0;
  return realRoots(a, b).length === 3 ? 2 : 1;
}

// ---------- finite field F_p ----------
export type FPt = [number, number] | null;
export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n < 4) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) if (n % i === 0 || n % (i + 2) === 0) return false;
  return true;
}
export const mod = (x: number, p: number) => ((x % p) + p) % p;
const mulmod = (x: number, y: number, p: number) => Number((BigInt(x) * BigInt(y)) % BigInt(p));
export function inv(x: number, p: number): number {
  // extended Euclid
  let [r0, r1, s0, s1] = [mod(x, p), p, 1, 0];
  while (r1 !== 0) { const q = Math.floor(r0 / r1); [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; }
  if (r0 !== 1) throw new Error('not invertible');
  return mod(s0, p);
}
export const singularModP = (a: number, b: number, p: number) => mod(4 * mulmod(mulmod(mod(a, p), mod(a, p), p), mod(a, p), p) + 27 * mulmod(mod(b, p), mod(b, p), p), p) === 0;
export const onCurveFp = (a: number, b: number, p: number, P: FPt) => P === null || mod(P[1] * P[1] - (P[0] * P[0] * P[0] + a * P[0] + b), p) === 0 || mod(mulmod(P[1], P[1], p) - mod(mulmod(mulmod(P[0], P[0], p), P[0], p) + mulmod(mod(a, p), P[0], p) + mod(b, p), p), p) === 0;

/** Number of affine points (x, y) of y^2 = x^3+ax+b over F_p, plus 1 for infinity: #E(F_p). Works for p up to a few hundred thousand. */
export function countFp(a: number, b: number, p: number): number {
  const sq = new Uint8Array(p); // number of square roots of each residue, capped at 2
  for (let y = 0; y < p; y++) { const s = (y * y) % p; if (sq[s] < 2) sq[s]++; }
  let n = 1;
  const A = mod(a, p), B = mod(b, p);
  for (let x = 0; x < p; x++) {
    const f = (((x * x) % p) * x + A * x + B) % p;
    n += sq[f];
  }
  return n;
}
/** All affine points, sorted by x then y. Use for p up to ~3000. */
export function pointsFp(a: number, b: number, p: number): [number, number][] {
  const roots: number[][] = Array.from({ length: p }, () => []);
  for (let y = 0; y < p; y++) roots[(y * y) % p].push(y);
  const out: [number, number][] = [];
  const A = mod(a, p), B = mod(b, p);
  for (let x = 0; x < p; x++) { const f = (((x * x) % p) * x + A * x + B) % p; for (const y of roots[f]) out.push([x, y]); }
  return out;
}
export function addFp(a: number, p: number, P: FPt, Q: FPt): FPt {
  if (P === null) return Q;
  if (Q === null) return P;
  const [x1, y1] = P, [x2, y2] = Q;
  let lam: number;
  if (x1 === x2) {
    if (mod(y1 + y2, p) === 0) return null;
    lam = mulmod(mod(3 * mulmod(x1, x1, p) + a, p), inv(2 * y1, p), p);
  } else lam = mulmod(mod(y2 - y1, p), inv(x2 - x1, p), p);
  const x3 = mod(mulmod(lam, lam, p) - x1 - x2, p);
  const y3 = mod(mulmod(lam, mod(x1 - x3, p), p) - y1, p);
  return [x3, y3];
}
export const negFp = (p: number, P: FPt): FPt => (P === null ? null : [P[0], mod(-P[1], p)]);
/** k * P by double-and-add (k may be 0). */
export function mulFp(a: number, p: number, k: number, P: FPt): FPt {
  let R: FPt = null, Q = P;
  let n = Math.floor(Math.abs(k));
  while (n > 0) { if (n & 1) R = addFp(a, p, R, Q); Q = addFp(a, p, Q, Q); n = Math.floor(n / 2); }
  return k < 0 ? negFp(p, R) : R;
}
export function factor(n: number): [number, number][] {
  const out: [number, number][] = [];
  for (let d = 2; d * d <= n; d++) if (n % d === 0) { let e = 0; while (n % d === 0) { n /= d; e++; } out.push([d, e]); }
  if (n > 1) out.push([n, 1]);
  return out;
}
const eq = (P: FPt, Q: FPt) => (P === null ? Q === null : Q !== null && P[0] === Q[0] && P[1] === Q[1]);
/** Order of P in E(F_p), given the group order N (Lagrange). */
export function pointOrder(a: number, p: number, P: FPt, N: number): number {
  if (P === null) return 1;
  let m = N;
  for (const [q] of factor(N)) while (m % q === 0 && eq(mulFp(a, p, m / q, P), null)) m /= q;
  return m;
}
const gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : x);
export type Hasse = { N: number; trace: number; bound: number; low: number; high: number; ok: boolean };
export function hasse(p: number, N: number): Hasse {
  const bound = 2 * Math.sqrt(p);
  return { N, trace: p + 1 - N, bound, low: Math.ceil(p + 1 - bound - 1e-9), high: Math.floor(p + 1 + bound + 1e-9), ok: Math.abs(p + 1 - N) <= bound + 1e-9 };
}
export type FpInfo = {
  p: number; a: number; b: number; N: number; hasse: Hasse; singular: boolean;
  points: [number, number][]; // affine points (only when p small)
  structure: string; exponent: number; orders: Map<number, number> | null; // order -> count (incl. O with order 1)
};
/** Everything about E(F_p). p must be prime. */
export function analyseFp(a: number, b: number, p: number, listPoints = true): FpInfo {
  const N = countFp(a, b, p);
  const singular = singularModP(a, b, p);
  const info: FpInfo = { p, a, b, N, hasse: hasse(p, N), singular, points: [], structure: '', exponent: 0, orders: null };
  if (singular || !listPoints || p > 3000) { info.structure = singular ? 'not a group (singular curve)' : 'order only (p too large to list)'; return info; }
  info.points = pointsFp(a, b, p);
  const orders = new Map<number, number>([[1, 1]]);
  let lcm = 1;
  for (const P of info.points) { const o = pointOrder(a, p, P, N); orders.set(o, (orders.get(o) ?? 0) + 1); lcm = (lcm * o) / gcd(lcm, o); }
  info.orders = orders; info.exponent = lcm;
  const n2 = N / lcm;
  info.structure = n2 === 1 ? `cyclic, Z/${N}` : `Z/${lcm} x Z/${n2}`;
  return info;
}
/** Smallest m>=1 with m*G = target, or 0 if none within the order of G (the brute-force attack). */
export function bruteDlog(a: number, p: number, G: FPt, target: FPt, limit = 1e6): { k: number; steps: number } {
  let R: FPt = null, steps = 0;
  for (let k = 1; k <= limit; k++) { R = addFp(a, p, R, G); steps++; if (eq(R, target)) return { k, steps }; if (R === null) break; }
  return { k: 0, steps };
}
export type Ecdh = { n: number; A: FPt; B: FPt; shared1: FPt; shared2: FPt; match: boolean; steps: number; recovered: number };
/** Toy Diffie-Hellman on E(F_p): Alice picks s, Bob picks t. */
export function ecdh(a: number, p: number, G: FPt, N: number, s: number, t: number): Ecdh {
  const n = pointOrder(a, p, G, N);
  const A = mulFp(a, p, s, G), B = mulFp(a, p, t, G);
  const shared1 = mulFp(a, p, s, B), shared2 = mulFp(a, p, t, A);
  const att = bruteDlog(a, p, G, A, n + 1);
  return { n, A, B, shared1, shared2, match: eq(shared1, shared2), steps: att.steps, recovered: att.k };
}

// ---------- rational points and torsion (Nagell-Lutz) ----------
type Q = { n: bigint; d: bigint }; // reduced, d > 0
const bgcd = (x: bigint, y: bigint): bigint => { x = x < 0n ? -x : x; y = y < 0n ? -y : y; while (y) [x, y] = [y, x % y]; return x; };
const q = (n: bigint, d: bigint = 1n): Q => { if (d < 0n) { n = -n; d = -d; } const g = bgcd(n, d) || 1n; return { n: n / g, d: d / g }; };
const qadd = (x: Q, y: Q) => q(x.n * y.d + y.n * x.d, x.d * y.d);
const qsub = (x: Q, y: Q) => q(x.n * y.d - y.n * x.d, x.d * y.d);
const qmul = (x: Q, y: Q) => q(x.n * y.n, x.d * y.d);
const qdiv = (x: Q, y: Q) => q(x.n * y.d, x.d * y.n);
const qzero = (x: Q) => x.n === 0n;
type QPt = [Q, Q] | null;
function addQ(a: bigint, P: QPt, R: QPt): QPt {
  if (P === null) return R;
  if (R === null) return P;
  const [x1, y1] = P, [x2, y2] = R;
  let lam: Q;
  if (x1.n === x2.n && x1.d === x2.d) {
    if (qzero(qadd(y1, y2))) return null;
    lam = qdiv(qadd(qmul(q(3n), qmul(x1, x1)), q(a)), qmul(q(2n), y1));
  } else lam = qdiv(qsub(y2, y1), qsub(x2, x1));
  const x3 = qsub(qsub(qmul(lam, lam), x1), x2);
  const y3 = qsub(qmul(lam, qsub(x1, x3)), y1);
  return [x3, y3];
}
export type Torsion = {
  points: { x: number; y: number; order: number }[]; // affine torsion points found
  order: number; // size of the torsion group including O
  group: string; // e.g. "Z/6", "Z/2 x Z/2"
  D: number; // 4a^3 + 27b^2
  candidates: number; // integer points passing the square test
  note: string;
};
/** Torsion subgroup of E(Q): y^2 = x^3 + a x + b with integer a, b (Nagell-Lutz: integer coordinates and y = 0 or y^2 | D). */
export function torsion(a: number, b: number): Torsion {
  const D = 4 * a * a * a + 27 * b * b;
  if (!Number.isInteger(a) || !Number.isInteger(b)) throw new Error('integers only');
  if (D === 0) return { points: [], order: 0, group: 'not defined (singular curve)', D, candidates: 0, note: 'The curve is singular, so it is not an elliptic curve.' };
  const R = Math.min(200000, Math.ceil(Math.cbrt(Math.abs(D)) + Math.abs(a) + Math.abs(b) + 3));
  const cands: [number, number][] = [];
  for (let x = -R; x <= R; x++) {
    const f = x * x * x + a * x + b;
    if (f < 0) continue;
    const y = Math.round(Math.sqrt(f));
    if (y * y !== f) continue;
    if (y === 0 || D % (y * y) === 0) { cands.push([x, y]); if (y !== 0) cands.push([x, -y]); }
  }
  const pts: { x: number; y: number; order: number }[] = [];
  for (const [x, y] of cands) {
    let P: QPt = [q(BigInt(x)), q(BigInt(y))], M: QPt = P, ord = 0;
    for (let k = 2; k <= 13; k++) {
      M = addQ(BigInt(a), M, P);
      if (M === null) { ord = k; break; }
      if (M[0].d !== 1n || M[1].d !== 1n) break; // non-integer multiple: infinite order (Nagell-Lutz)
      if (k === 13) break;
    }
    if (P && y === 0) ord = 2;
    if (ord > 0) pts.push({ x, y, order: ord });
  }
  const order = pts.length + 1;
  const cyc = pts.some((t) => t.order === order);
  const group = order === 1 ? 'trivial, Z/1' : cyc ? `cyclic, Z/${order}` : `Z/2 x Z/${order / 2}`;
  return { points: pts, order, group, D, candidates: cands.length, note: order > 12 ? 'More than 12 would contradict Mazur: please report this curve.' : '' };
}
/** Rational and integer points with small height on the curve (not only torsion): integer x in [-r, r] with y integer. */
export function integerPoints(a: number, b: number, r = 200): [number, number][] {
  const out: [number, number][] = [];
  for (let x = -r; x <= r; x++) { const f = x * x * x + a * x + b; if (f < 0) continue; const y = Math.round(Math.sqrt(f)); if (y * y === f) { out.push([x, y]); if (y) out.push([x, -y]); } }
  return out;
}
