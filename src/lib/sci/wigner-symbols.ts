// Wigner 3j, 6j and 9j symbols, Clebsch-Gordan coefficients and Racah W as exact numbers.
// Racah's closed formulas with BigInt: every value is a sum of radicals  Σ c·√m  (m squarefree), usually just one term ±√(p/q).
// Angular momenta are carried as twice their value (an integer) so half-integers need no floating point.
// Plain TypeScript, no DOM. Checked against sympy.physics.wigner in tests/research2/wigner-symbols.mjs.
import { Q } from './matrix.ts';

export class WignerError extends Error {}

// ---------- primes and factorials as prime-exponent vectors ----------
const PRIMES: number[] = [];
(function sieve(n: number) { const s = new Uint8Array(n + 1); for (let i = 2; i <= n; i++) { if (!s[i]) { PRIMES.push(i); for (let j = i * i; j <= n; j += i) s[j] = 1; } } })(1100);
export const MAX_TWO_J = 400; // twice the largest j allowed (j = 200): factorials up to about 1000

type PF = Map<number, number>;
const facCache = new Map<number, PF>();
function factPF(n: number): PF {
  let r = facCache.get(n);
  if (r) return r;
  r = new Map();
  for (const p of PRIMES) {
    if (p > n) break;
    let e = 0, m = n;
    while (m) { m = Math.floor(m / p); e += m; }
    r.set(p, e);
  }
  facCache.set(n, r);
  return r;
}
function addPF(a: PF, b: PF, sign = 1) { for (const [p, e] of b) a.set(p, (a.get(p) ?? 0) + sign * e); }
function intPF(n: number): PF {
  const r: PF = new Map();
  for (const p of PRIMES) { if (p * p > n) break; while (n % p === 0) { r.set(p, (r.get(p) ?? 0) + 1); n /= p; } }
  if (n > 1) r.set(n, 1);
  return r;
}
const bpow = (b: bigint, e: number) => b ** BigInt(e);
/** √(∏ p^e) = r · √m with m squarefree. */
function sqrtPF(a: PF): { r: Q; m: bigint } {
  let num = 1n, den = 1n, m = 1n;
  for (const [p, e] of a) {
    if (!e) continue;
    const h = Math.floor(e / 2), rem = e - 2 * h;
    if (h > 0) num *= bpow(BigInt(p), h); else if (h < 0) den *= bpow(BigInt(p), -h);
    if (rem) m *= BigInt(p);
  }
  return { r: new Q(num, den), m };
}
const fb = (n: number): bigint => { let r = 1n; for (let i = 2; i <= n; i++) r *= BigInt(i); return r; };
const facB = new Map<number, bigint>();
const F = (n: number) => { let r = facB.get(n); if (r === undefined) { r = fb(n); facB.set(n, r); } return r; };

// ---------- radical sums  Σ c·√m ----------
export type Rad = Map<bigint, Q>;
const bgcd = (a: bigint, b: bigint): bigint => { while (b) { [a, b] = [b, a % b]; } return a < 0n ? -a : a; };
const isqrt = (n: bigint): bigint => { if (n < 2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))); if (x === 0n) x = 1n; for (;;) { const y = (x + n / x) >> 1n; if (y === x || y === x + 1n && y * y > n) break; x = y; } while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x; };
const radAdd = (acc: Rad, m: bigint, c: Q) => { if (c.isZero()) return; const v = (acc.get(m) ?? Q.ZERO).add(c); if (v.isZero()) acc.delete(m); else acc.set(m, v); };
export function radMul(a: Rad, b: Rad): Rad {
  const out: Rad = new Map();
  for (const [m1, c1] of a) for (const [m2, c2] of b) {
    const g = bgcd(m1, m2); // √m1·√m2 = g·√((m1/g)(m2/g)), and (m1/g)(m2/g) is squarefree
    radAdd(out, (m1 / g) * (m2 / g), c1.mul(c2).mul(new Q(g)));
  }
  return out;
}
export const radScale = (a: Rad, k: Q): Rad => { const o: Rad = new Map(); for (const [m, c] of a) radAdd(o, m, c.mul(k)); return o; };
export function radSum(xs: Rad[]): Rad { const o: Rad = new Map(); for (const x of xs) for (const [m, c] of x) radAdd(o, m, c); return o; }
export const radIsZero = (a: Rad) => a.size === 0;
export function radFloat(a: Rad): number { let s = 0; for (const [m, c] of a) s += c.toNumber() * Math.sqrt(Number(m)); return s; }
const small = (a: Rad) => [...a.entries()].sort((x, y) => (x[0] < y[0] ? -1 : 1));
const MINUS = '−';
/** The value squared as p/q when the value is a single radical term (so the value is ±√(p/q)). */
export function radSquare(a: Rad): { sign: 1 | -1; p: bigint; q: bigint } | null {
  if (a.size !== 1) return null;
  const [m, c] = [...a.entries()][0];
  const p = c.n * c.n * m, q = c.d * c.d, g = bgcd(p, q);
  return { sign: c.n < 0n ? -1 : 1, p: p / g, q: q / g };
}
/** "−√(2/3)", "√(1/2)", "0", or several radical terms. */
export function radText(a: Rad): string {
  if (!a.size) return '0';
  const sq = radSquare(a);
  const frac = (p: bigint, q: bigint) => (q === 1n ? `${p}` : `${p}/${q}`);
  if (sq) {
    const { sign, p, q } = sq;
    const body = p === 1n && q === 1n ? '1' : q === 1n ? `√${p}` : `√(${p}/${q})`;
    return (sign < 0 ? MINUS : '') + body;
  }
  return small(a).map(([m, c], i) => {
    const neg = c.n < 0n, ac = c.abs();
    const coef = m === 1n ? frac(ac.n, ac.d) : (ac.isOne() ? '' : frac(ac.n, ac.d)) + `√${m}`;
    return (i === 0 ? (neg ? MINUS : '') : neg ? ` ${MINUS} ` : ' + ') + coef;
  }).join('');
}
/** The same value as rational × √m (rationalised), for a single term: "−√6/3". */
export function radSimple(a: Rad): string {
  if (!a.size) return '0';
  if (a.size > 1) return radText(a);
  const [m, c] = [...a.entries()][0];
  const neg = c.n < 0n, ac = c.abs();
  if (m === 1n) return (neg ? MINUS : '') + (ac.d === 1n ? `${ac.n}` : `${ac.n}/${ac.d}`);
  const top = (ac.n === 1n ? '' : `${ac.n}`) + `√${m}`;
  return (neg ? MINUS : '') + (ac.d === 1n ? top : `${top}/${ac.d}`);
}
export function radLatex(a: Rad): string {
  if (!a.size) return '0';
  const sq = radSquare(a);
  if (sq) { const { sign, p, q } = sq; const body = q === 1n ? (p === 1n ? '1' : `\\sqrt{${p}}`) : `\\sqrt{\\frac{${p}}{${q}}}`; return (sign < 0 ? '-' : '') + body; }
  return small(a).map(([m, c], i) => {
    const neg = c.n < 0n, ac = c.abs();
    const f = ac.d === 1n ? `${ac.n}` : `\\frac{${ac.n}}{${ac.d}}`;
    const body = m === 1n ? f : (ac.isOne() ? '' : f) + `\\sqrt{${m}}`;
    return (i === 0 ? (neg ? '-' : '') : neg ? '-' : '+') + body;
  }).join('');
}
export function radPython(a: Rad): string {
  if (!a.size) return '0';
  return small(a).map(([m, c], i) => { const neg = c.n < 0n, ac = c.abs(); const t = `Rational(${ac.n}, ${ac.d})` + (m === 1n ? '' : `*sqrt(${m})`); return (i === 0 ? (neg ? '-' : '') : neg ? ' - ' : ' + ') + t; }).join('');
}

// ---------- angular momentum inputs ----------
/** Parse "3/2", "1.5", "2" into 2j (an integer ≥ 0, or negative for m values). */
export function parseTwice(s: string, what = 'j'): number {
  const t = s.trim().replace(/[−–]/g, '-').replace(/^\+/, '');
  if (!t) throw new WignerError(`Type a value for ${what}.`);
  let v: number;
  const m = /^(-?\d+)\s*\/\s*(\d+)$/.exec(t);
  if (m) { if (+m[2] === 0) throw new WignerError(`${what}: the denominator cannot be 0.`); v = +m[1] / +m[2]; }
  else if (/^-?(\d+\.?\d*|\.\d+)$/.test(t)) v = Number(t);
  else throw new WignerError(`${what} = "${s.trim()}" is not a number. Use whole or half-integers such as 2, 3/2 or 1.5.`);
  const two = v * 2;
  if (Math.abs(two - Math.round(two)) > 1e-9) throw new WignerError(`${what} = ${s.trim()} must be a whole number or a half-integer (0, 1/2, 1, 3/2, ...).`);
  if (Math.abs(two) > MAX_TWO_J) throw new WignerError(`${what} = ${s.trim()} is too large here (the limit is j = ${MAX_TWO_J / 2}).`);
  return Math.round(two);
}
/** 2j as text: 3 → "3/2", 4 → "2", −1 → "−1/2". */
export function twiceText(t: number): string { const s = t < 0 ? MINUS : ''; const a = Math.abs(t); return a % 2 === 0 ? `${s}${a / 2}` : `${s}${a}/2`; }
export function twiceAscii(t: number): string { return twiceText(t).replace(MINUS, '-'); }

export type Sym = { rad: Rad; zero?: false; value: number } | { rad: Rad; zero: true; why: string; value: 0 };
const ZERO = (why: string): Sym => ({ rad: new Map(), zero: true, why, value: 0 });
const ok = (rad: Rad): Sym => ({ rad, value: radFloat(rad) });
const fmtJ = twiceText;

function checkJ(tj: number, name: string) { if (tj < 0) throw new WignerError(`${name} cannot be negative.`); }

/** Δ(a b c)² = (a+b−c)!(a−b+c)!(−a+b+c)!/(a+b+c+1)! as prime exponents; args are 2j. Triangle must hold. */
function deltaSq(a: number, b: number, c: number): PF {
  const r: PF = new Map();
  addPF(r, factPF((a + b - c) / 2)); addPF(r, factPF((a - b + c) / 2)); addPF(r, factPF((-a + b + c) / 2)); addPF(r, factPF((a + b + c) / 2 + 1), -1);
  return r;
}
const triangle = (a: number, b: number, c: number) => c <= a + b && c >= Math.abs(a - b) && (a + b + c) % 2 === 0;
function whyTriangle(a: number, b: number, c: number, names: [string, string, string]): string | null {
  if ((a + b + c) % 2) return `${names[0]} + ${names[1]} + ${names[2]} = ${fmtJ(a + b + c)} is not a whole number, so these three cannot form a triangle.`;
  if (c > a + b) return `Triangle rule: ${names[2]} = ${fmtJ(c)} is larger than ${names[0]} + ${names[1]} = ${fmtJ(a + b)}.`;
  if (c < Math.abs(a - b)) return `Triangle rule: ${names[2]} = ${fmtJ(c)} is smaller than |${names[0]} − ${names[1]}| = ${fmtJ(Math.abs(a - b))}.`;
  return null;
}

/** Wigner 3j symbol (j1 j2 j3; m1 m2 m3), all arguments as 2j and 2m. */
export function threeJ(t1: number, t2: number, t3: number, n1: number, n2: number, n3: number): Sym {
  [t1, t2, t3].forEach((t, i) => checkJ(t, `j${i + 1}`));
  const ms = [n1, n2, n3], js = [t1, t2, t3];
  for (let i = 0; i < 3; i++) {
    if ((js[i] + ms[i]) % 2) return ZERO(`m${i + 1} = ${fmtJ(ms[i])} does not match j${i + 1} = ${fmtJ(js[i])}: m runs in whole steps from −j to +j, so j and m must both be whole or both half-integers.`);
    if (Math.abs(ms[i]) > js[i]) return ZERO(`|m${i + 1}| = ${fmtJ(Math.abs(ms[i]))} is larger than j${i + 1} = ${fmtJ(js[i])}; m must lie between −j and +j.`);
  }
  if (n1 + n2 + n3 !== 0) return ZERO(`m1 + m2 + m3 = ${fmtJ(n1 + n2 + n3)}, but it must be 0 (the z-components must add up to nothing).`);
  const tri = whyTriangle(t1, t2, t3, ['j1', 'j2', 'j3']);
  if (tri) return ZERO(tri);
  // Racah: sum over t (all arguments below are whole numbers).
  const a1 = (t3 - t2 + n1) / 2, a2 = (t3 - t1 - n2) / 2; // t ≥ −a1, −a2
  const b0 = (t1 + t2 - t3) / 2, b1 = (t1 - n1) / 2, b2 = (t2 + n2) / 2; // t ≤ b0, b1, b2
  const lo = Math.max(0, -a1, -a2), hi = Math.min(b0, b1, b2);
  let S = Q.ZERO;
  for (let t = lo; t <= hi; t++) {
    const d = F(t) * F(a1 + t) * F(a2 + t) * F(b0 - t) * F(b1 - t) * F(b2 - t);
    S = S.add(new Q(t % 2 ? -1n : 1n, d));
  }
  if (S.isZero()) return ZERO('All selection rules hold, but the terms of Racah\'s sum cancel exactly, so the value is 0 (this happens, for example, when j1 + j2 + j3 is odd and every m is 0).');
  const pf = deltaSq(t1, t2, t3);
  for (const [j, m] of [[t1, n1], [t2, n2], [t3, n3]]) { addPF(pf, factPF((j + m) / 2)); addPF(pf, factPF((j - m) / 2)); }
  const { r, m } = sqrtPF(pf);
  const phase = ((t1 - t2 - n3) / 2) % 2 === 0 ? 1 : -1; // (−1)^(j1−j2−m3); the exponent is a whole number
  const out: Rad = new Map(); radAdd(out, m, S.mul(r).mul(new Q(BigInt(phase))));
  return ok(out);
}
const intExp = (x: number) => Math.abs(x % 2) === 0 ? 1 : -1;

/** Clebsch-Gordan coefficient ⟨j1 m1; j2 m2 | J M⟩. */
export function clebschGordan(t1: number, n1: number, t2: number, n2: number, T: number, N: number): Sym {
  [t1, t2, T].forEach((t, i) => checkJ(t, ['j1', 'j2', 'J'][i]));
  const mm = [[t1, n1, 'm1', 'j1'], [t2, n2, 'm2', 'j2'], [T, N, 'M', 'J']] as const;
  for (const [j, m, mn, jn] of mm) {
    if ((j + m) % 2) return ZERO(`${mn} = ${fmtJ(m)} does not match ${jn} = ${fmtJ(j)}: j and m must both be whole or both half-integers.`);
    if (Math.abs(m) > j) return ZERO(`|${mn}| = ${fmtJ(Math.abs(m))} is larger than ${jn} = ${fmtJ(j)}.`);
  }
  if (n1 + n2 !== N) return ZERO(`m1 + m2 = ${fmtJ(n1 + n2)} is not M = ${fmtJ(N)}: the z-components must add up (M = m1 + m2).`);
  const tri = whyTriangle(t1, t2, T, ['j1', 'j2', 'J']);
  if (tri) return ZERO(tri);
  const s = threeJ(t1, t2, T, n1, n2, -N);
  if (s.zero) return s;
  const f = intPF(T + 1), { r, m } = sqrtPF(f);
  const out = radMul(s.rad, new Map([[m, r]]));
  const ph = intExp((t1 - t2 + N) / 2); // (−1)^(j1−j2+M)
  return ok(radScale(out, new Q(BigInt(ph))));
}

/** Wigner 6j symbol {j1 j2 j3; j4 j5 j6}, arguments as 2j. */
export function sixJ(t: number[]): Sym {
  if (t.length !== 6) throw new WignerError('A 6j symbol needs six j values.');
  t.forEach((x, i) => checkJ(x, `j${i + 1}`));
  const [a, b, c, d, e, f] = t;
  const tri: [number, number, number, string][] = [[a, b, c, '(j1, j2, j3)'], [a, e, f, '(j1, j5, j6)'], [d, b, f, '(j4, j2, j6)'], [d, e, c, '(j4, j5, j3)']];
  for (const [x, y, z, nm] of tri) {
    if (!triangle(x, y, z)) {
      const why = (x + y + z) % 2 ? `${nm} adds up to ${fmtJ(x + y + z)}, which is not a whole number.` : z > x + y ? `${nm} breaks the triangle rule: one value is larger than the sum of the other two.` : `${nm} breaks the triangle rule: one value is smaller than the difference of the other two.`;
      return ZERO(`A 6j symbol needs four triples to obey the triangle rule: j1 j2 j3, j1 j5 j6, j4 j2 j6 and j4 j5 j3. ${why}`);
    }
  }
  const pf: PF = new Map();
  for (const [x, y, z] of tri) addPF(pf, deltaSq(x, y, z));
  const s1 = (a + b + c) / 2, s2 = (a + e + f) / 2, s3 = (d + b + f) / 2, s4 = (d + e + c) / 2;
  const u1 = (a + b + d + e) / 2, u2 = (b + c + e + f) / 2, u3 = (c + a + f + d) / 2;
  const lo = Math.max(s1, s2, s3, s4), hi = Math.min(u1, u2, u3);
  let S = Q.ZERO;
  for (let k = lo; k <= hi; k++) {
    const den = F(k - s1) * F(k - s2) * F(k - s3) * F(k - s4) * F(u1 - k) * F(u2 - k) * F(u3 - k);
    S = S.add(new Q((k % 2 ? -1n : 1n) * F(k + 1), den));
  }
  if (S.isZero()) return ZERO('The Racah sum cancels exactly, so this 6j symbol is zero.');
  const { r, m } = sqrtPF(pf);
  const out: Rad = new Map(); radAdd(out, m, S.mul(r));
  return ok(out);
}

/** Racah coefficient W(j1 j2 J j3; J12 J23) = (−1)^(j1+j2+J+j3) {j1 j2 J12; j3 J J23}. Arguments as 2j. */
export function racahW(a: number, b: number, c: number, d: number, e: number, f: number): Sym {
  const s = sixJ([a, b, e, d, c, f]);
  if (s.zero) return s;
  const ph = intExp((a + b + c + d) / 2);
  if ((a + b + c + d) % 2) return ZERO('W needs j1 + j2 + j3 + J to be a whole number.');
  return ok(radScale(s.rad, new Q(BigInt(ph))));
}

/** Wigner 9j symbol, rows given as [[j11 j12 j13],[j21 j22 j23],[j31 j32 j33]] in 2j. */
export function nineJ(t: number[][]): Sym {
  const g = (i: number, j: number) => t[i - 1][j - 1];
  const rows = [[g(1, 1), g(1, 2), g(1, 3)], [g(2, 1), g(2, 2), g(2, 3)], [g(3, 1), g(3, 2), g(3, 3)]], cols = [[g(1, 1), g(2, 1), g(3, 1)], [g(1, 2), g(2, 2), g(3, 2)], [g(1, 3), g(2, 3), g(3, 3)]];
  const nm = ['first row', 'second row', 'third row', 'first column', 'second column', 'third column'];
  const trip = [...rows, ...cols];
  for (let i = 0; i < 6; i++) {
    const [x, y, z] = trip[i];
    if (!triangle(x, y, z)) return ZERO(`A 9j symbol needs every row and column to obey the triangle rule. The ${nm[i]} (${fmtJ(x)}, ${fmtJ(y)}, ${fmtJ(z)}) does not.`);
  }
  const [a, b2, c, d, e, f, g9, h, i9] = [g(1, 1), g(1, 2), g(1, 3), g(2, 1), g(2, 2), g(2, 3), g(3, 1), g(3, 2), g(3, 3)];
  const xlo = Math.max(Math.abs(a - i9), Math.abs(f - b2), Math.abs(d - h)), xhi = Math.min(a + i9, f + b2, d + h);
  const terms: Rad[] = [];
  for (let x = xlo; x <= xhi; x += 2) {
    const s1 = sixJ([a, b2, c, f, i9, x]), s2 = sixJ([d, e, f, b2, x, h]), s3 = sixJ([g9, h, i9, x, a, d]);
    if (s1.zero || s2.zero || s3.zero) continue;
    terms.push(radScale(radMul(radMul(s1.rad, s2.rad), s3.rad), new Q(BigInt(x % 2 === 0 ? x + 1 : -(x + 1))))); // (−1)^(2x)(2x+1) with x here = 2j
  }
  const tot = radSum(terms);
  return tot.size ? ok(tot) : ZERO('The sum over the intermediate value cancels exactly, so this 9j symbol is zero.');
}

// ---------- the coupling table j1 ⊗ j2 ----------
export type CouplingRow = { J: number; M: number; terms: { m1: number; m2: number; cg: Rad }[] };
/** All |J M⟩ in terms of |m1 m2⟩ for j1 ⊗ j2 (arguments 2j). */
export function couplingTable(t1: number, t2: number): CouplingRow[] {
  const rows: CouplingRow[] = [];
  for (let T = t1 + t2; T >= Math.abs(t1 - t2); T -= 2) {
    for (let N = T; N >= -T; N -= 2) {
      const terms: CouplingRow['terms'] = [];
      for (let n1 = t1; n1 >= -t1; n1 -= 2) {
        const n2 = N - n1;
        if (Math.abs(n2) > t2) continue;
        const c = clebschGordan(t1, n1, t2, n2, T, N);
        if (!c.zero) terms.push({ m1: n1, m2: n2, cg: c.rad });
      }
      rows.push({ J: T, M: N, terms });
    }
  }
  return rows;
}
