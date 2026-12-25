// p-adic numbers with exact arithmetic (BigInt): valuations and absolute values, expansions of rationals (with the
// repeating part), the ultrametric distance tree, Hensel lifting of polynomial roots, Newton polygons, the p-adic
// exponential and logarithm, and rational reconstruction. Pure TypeScript, no DOM.
export type Q = { n: bigint; d: bigint };
const abs = (a: bigint) => (a < 0n ? -a : a);
export const gcd = (a: bigint, b: bigint): bigint => { a = abs(a); b = abs(b); while (b) [a, b] = [b, a % b]; return a; };
export function q(n: bigint, d: bigint = 1n): Q { if (d === 0n) throw new Error('Division by zero.'); if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; }
export const qadd = (a: Q, b: Q) => q(a.n * b.d + b.n * a.d, a.d * b.d);
export const qsub = (a: Q, b: Q) => q(a.n * b.d - b.n * a.d, a.d * b.d);
export const qmul = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d);
export const qdiv = (a: Q, b: Q) => { if (b.n === 0n) throw new Error('Division by zero.'); return q(a.n * b.d, a.d * b.n); };
export const qpow = (a: Q, e: number): Q => { if (e < 0) return qpow(qdiv(q(1n), a), -e); let r = q(1n), b = a; for (let k = e; k > 0; k >>= 1) { if (k & 1) r = qmul(r, b); b = qmul(b, b); } return r; };
export const qstr = (a: Q) => (a.d === 1n ? String(a.n) : `${a.n}/${a.d}`);
export function isPrime(p: number): boolean { if (!Number.isInteger(p) || p < 2) return false; for (let i = 2; i * i <= p; i++) if (p % i === 0) return false; return true; }
export function checkPrime(p: number) { if (!isPrime(p)) throw new Error(`${p} is not a prime number; p must be prime (2, 3, 5, 7, 11, ...).`); if (p > 1_000_000) throw new Error('Use a prime below 1 000 000.'); }

/** Parse a rational expression: whole numbers, decimals like 0.25, + - * / ^ (whole exponent) and brackets. */
export function parseRational(text: string): Q {
  const s = text.replace(/\s+/g, ''); let i = 0;
  if (!s) throw new Error('Enter a number, like 1/3 or -7/12 + 2.');
  const fail = (m: string): never => { throw new Error(m); };
  const peek = () => s[i];
  function atom(): Q {
    if (peek() === '(') { i++; const v = sum(); if (peek() !== ')') fail('A bracket is not closed.'); i++; return v; }
    const m = /^(\d+(\.\d*)?|\.\d+)/.exec(s.slice(i)); if (!m) return fail(`I did not understand "${s.slice(i, i + 8)}". Use whole numbers, decimals, + - * / ^ and brackets.`);
    i += m[0].length; const [a, b = ''] = m[0].split('.'); return q(BigInt((a || '0') + b), 10n ** BigInt(b.length));
  }
  function unary(): Q { if (peek() === '-') { i++; const v = unary(); return q(-v.n, v.d); } if (peek() === '+') { i++; return unary(); } return power(); }
  function power(): Q { const base = atom(); if (peek() === '^') { i++; let neg = false; if (peek() === '-') { neg = true; i++; } const m = /^\d+/.exec(s.slice(i)); if (!m) return fail('The exponent must be a whole number.'); i += m[0].length; const e = Number(m[0]); if (e > 2000) fail('Exponent too large.'); return qpow(base, neg ? -e : e); } return base; }
  function prod(): Q { let v = unary(); while (peek() === '*' || peek() === '/') { const op = s[i++]; const w = unary(); v = op === '*' ? qmul(v, w) : qdiv(v, w); } return v; }
  function sum(): Q { let v = prod(); while (peek() === '+' || peek() === '-') { const op = s[i++]; const w = prod(); v = op === '+' ? qadd(v, w) : qsub(v, w); } return v; }
  const r = sum(); if (i < s.length) fail(`I did not understand "${s.slice(i, i + 8)}".`); return r;
}

/** The exponent of p in a nonzero integer. */
export function vInt(n: bigint, p: number): number { if (n === 0n) return Infinity; const P = BigInt(p); let v = 0; n = abs(n); while (n % P === 0n) { n /= P; v++; } return v; }
export const val = (x: Q, p: number): number => (x.n === 0n ? Infinity : vInt(x.n, p) - vInt(x.d, p));
/** |x|_p = p^(-v) as text (exact power of p) and as a number. */
export function absText(x: Q, p: number): { text: string; value: number } {
  const v = val(x, p); if (v === Infinity) return { text: '0', value: 0 };
  return { text: v === 0 ? '1' : v > 0 ? `1/${p}${sup(v)}` : `${p}${sup(-v)}`, value: Math.pow(p, -v) };
}
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n: number) => (n === 1 ? '' : String(n).split('').map((c) => SUP[+c]).join(''));
export function modInv(a: bigint, m: bigint): bigint {
  let [r0, r1, s0, s1] = [((a % m) + m) % m, m, 1n, 0n];
  while (r1) { const k = r0 / r1; [r0, r1] = [r1, r0 - k * r1]; [s0, s1] = [s1, s0 - k * s1]; }
  if (r0 !== 1n) throw new Error('not invertible'); return ((s0 % m) + m) % m;
}
const mod = (a: bigint, m: bigint) => ((a % m) + m) % m;

export type Expansion = { v: number; digits: number[]; pre: number; period: number; exact: boolean; unit: Q };
/** Digits of x = p^v (d_0 + d_1 p + d_2 p^2 + ...), d_0 != 0, with the length of the non-repeating start and the repeating period (0 if not seen in n digits). */
export function expand(x: Q, p: number, n: number): Expansion {
  checkPrime(p); if (x.n === 0n) return { v: Infinity, digits: new Array(n).fill(0), pre: 0, period: 1, exact: true, unit: x };
  const P = BigInt(p), v = val(x, p);
  let a = x.n, b = x.d; for (let k = vInt(a, p); k > 0; k--) a /= P; for (let k = vInt(b, p); k > 0; k--) b /= P;
  const inv = modInv(b, P), digits: number[] = [], seen = new Map<bigint, number>(); let pre = 0, period = 0;
  for (let i = 0; i < n; i++) {
    if (period === 0 && seen.has(a)) { pre = seen.get(a)!; period = i - pre; }
    seen.set(a, i);
    const d = mod(a * inv, P); digits.push(Number(d)); a = (a - d * b) / P;
  }
  if (period === 0 && seen.has(a)) { pre = seen.get(a)!; period = n - pre; }
  return { v, digits, pre, period, exact: false, unit: q(a, b) };
}
/** The p-adic number x as an integer modulo p^N (x must be a p-adic integer, v >= 0). */
export function residue(x: Q, p: number, N: number): bigint {
  const M = BigInt(p) ** BigInt(N); if (val(x, p) < 0) throw new Error('The number is not a p-adic integer.');
  return mod(x.n * modInv(x.d, M), M);
}
/** Text of the expansion: highest digit first, a point where the exponent crosses 0, the repeating block marked. */
export function expansionText(e: Expansion, p: number, show: number): { text: string; note: string } {
  if (!Number.isFinite(e.v)) return { text: '0', note: 'Zero has no expansion.' };
  const big = p > 10, sepa = big ? ' ' : '', dig = (d: number) => String(d);
  const lo = Math.min(e.v, 0), coeffs: number[] = []; for (let k = lo; k < e.v; k++) coeffs.push(0); for (const d of e.digits) coeffs.push(d);
  const cut = Math.min(coeffs.length, show); let out = '';
  for (let k = cut - 1; k >= 0; k--) { out += dig(coeffs[k]) + (k > 0 ? sepa : ''); if (lo + k === 0 && k > 0) { out = out.replace(/\s$/, '') + '.'; } }
  if (lo + cut - 1 >= 0 && lo < 0) { /* point already inserted */ }
  const note = e.period > 0 ? `The digits repeat: the block of ${e.period} digit${e.period > 1 ? 's' : ''} (read from the right, lowest first, starting after ${e.pre} non-repeating digit${e.pre === 1 ? '' : 's'}) goes on for ever, as for every rational number.` : 'No repetition seen in the digits shown (the period is longer than that).';
  return { text: '…' + out, note };
}
/** Rational reconstruction: the fraction a/b with |a|, b <= sqrt(M/2) that is congruent to r mod M, or null. */
export function ratRecon(r: bigint, M: bigint): Q | null {
  const bound = isqrt(M / 2n); let [r0, r1, t0, t1] = [M, mod(r, M), 0n, 1n];
  while (r1 > bound) { const k = r0 / r1; [r0, r1] = [r1, r0 - k * r1]; [t0, t1] = [t1, t0 - k * t1]; }
  if (t1 === 0n || abs(t1) > bound) return null; return q(t1 < 0n ? -r1 : r1, abs(t1));
}
export function isqrt(n: bigint): bigint { if (n < 2n) return n; let x = 1n << BigInt((n.toString(2).length + 1) >> 1); for (;;) { const y = (x + n / x) >> 1n; if (y >= x) return x; x = y; } }
/** Read digits written highest first ("…3142", or with spaces for big primes) as an integer mod p^N and try to name the fraction. */
export function digitsToRational(text: string, p: number): { fraction: Q | null; N: number; residue: bigint } {
  checkPrime(p); const raw = text.replace(/[….]/g, '').trim(); const ds = (p > 10 ? raw.split(/[\s,]+/) : raw.replace(/\s+/g, '').split('')).filter(Boolean).map((c) => { const d = Number(c); if (!Number.isInteger(d) || d < 0 || d >= p) throw new Error(`"${c}" is not a digit below ${p}.`); return d; });
  if (!ds.length) throw new Error('Enter some digits.'); let r = 0n; const P = BigInt(p); for (const d of ds) r = r * P + BigInt(d);
  const N = ds.length; return { fraction: ratRecon(r, P ** BigInt(N)), N, residue: r };
}

// ---- the product formula ----
export function factor(n: bigint): [bigint, number][] | null {
  n = abs(n); if (n < 2n) return []; if (n > 10n ** 14n) return null; let m = Number(n); const out: [bigint, number][] = [];
  for (let f = 2; f * f <= m; f += f === 2 ? 1 : 2) { if (m % f === 0) { let e = 0; while (m % f === 0) { m /= f; e++; } out.push([BigInt(f), e]); } }
  if (m > 1) out.push([BigInt(m), 1]); return out;
}
export function productFormula(x: Q) {
  if (x.n === 0n) throw new Error('Zero has no valuations.');
  const fa = factor(x.n), fb = factor(x.d); if (!fa || !fb) return null;
  const v = new Map<string, number>(); for (const [pr, e] of fa) v.set(String(pr), e); for (const [pr, e] of fb) v.set(String(pr), (v.get(String(pr)) ?? 0) - e);
  const rows = [...v.entries()].filter(([, e]) => e !== 0).sort((a, b) => Number(BigInt(a[0]) - BigInt(b[0]))).map(([p, e]) => ({ p, v: e }));
  return { rows, inf: Math.abs(Number(x.n) / Number(x.d)) };
}

// ---- the distance tree ----
export type TreeNode = { digit: number; count: number; ids: number[]; children: TreeNode[] };
/** Pairwise p-adic distances d(x,y) = p^(-v(x-y)) and a tree of balls: level k groups the numbers that agree to k digits. */
export function distanceTree(xs: Q[], p: number, depth: number) {
  checkPrime(p); const n = xs.length; if (n < 2) throw new Error('Give at least two numbers.');
  const dist: number[][] = [], vm: number[][] = [];
  for (let i = 0; i < n; i++) { dist.push([]); vm.push([]); for (let j = 0; j < n; j++) { const v = val(qsub(xs[i], xs[j]), p); vm[i].push(v); dist[i].push(v === Infinity ? 0 : Math.pow(p, -v)); } }
  let ultra = true; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) if (dist[i][k] > Math.max(dist[i][j], dist[j][k]) * (1 + 1e-12)) ultra = false;
  // digits of each number as p-adic integer after a common shift (numbers with negative valuation are multiplied by a power of p)
  const sh = Math.max(0, -Math.min(...xs.map((x) => (x.n === 0n ? 0 : val(x, p))))), scale = qpow(q(BigInt(p)), sh);
  const ds = xs.map((x) => { const y = qmul(x, scale); const e = expand(y, p, depth + 1); const lead = Number.isFinite(e.v) ? e.v : 0; const out: number[] = []; for (let k = 0; k < depth; k++) out.push(k < lead ? 0 : e.digits[k - lead] ?? 0); return out; });
  const root: TreeNode = { digit: -1, count: n, ids: xs.map((_, i) => i), children: [] };
  const build = (node: TreeNode, level: number) => { if (level >= depth) return; const g = new Map<number, number[]>(); for (const id of node.ids) { const d = ds[id][level]; (g.get(d) ?? g.set(d, []).get(d)!).push(id); } for (const [d, ids] of [...g.entries()].sort((a, b) => a[0] - b[0])) { const c: TreeNode = { digit: d, count: ids.length, ids, children: [] }; node.children.push(c); build(c, level + 1); } };
  build(root, 0);
  return { dist, valuations: vm, ultrametric: ultra, tree: root, digits: ds, shift: sh };
}

// ---- polynomials with whole-number coefficients (lowest degree first) ----
export type Poly = bigint[];
export function parsePoly(text: string): Poly {
  const s = text.trim(); if (!s) throw new Error('Enter a polynomial, like x^2 - 2, or its coefficients.');
  if (/^[-+]?\d+([\s,;]+[-+]?\d+)+$/.test(s)) return trim(s.split(/[\s,;]+/).map(BigInt).reverse());
  // expression in x: expand with exact polynomial arithmetic
  const t = s.replace(/\s+/g, '').replace(/\*\*/g, '^'); let i = 0;
  const peek = () => t[i];
  const padd = (a: Poly, b: Poly) => { const r: Poly = []; for (let k = 0; k < Math.max(a.length, b.length); k++) r.push((a[k] ?? 0n) + (b[k] ?? 0n)); return r; };
  const pmul = (a: Poly, b: Poly) => { const r: Poly = new Array(a.length + b.length - 1).fill(0n); a.forEach((x, i2) => b.forEach((y, j) => { r[i2 + j] += x * y; })); return r; };
  const ppow = (a: Poly, e: number) => { let r: Poly = [1n]; for (let k = 0; k < e; k++) r = pmul(r, a); return r; };
  function atom(): Poly {
    if (peek() === '(') { i++; const v = sum(); if (peek() !== ')') throw new Error('A bracket is not closed.'); i++; return v; }
    if (peek() === 'x' || peek() === 'X') { i++; return [0n, 1n]; }
    const m = /^\d+/.exec(t.slice(i)); if (!m) throw new Error(`I did not understand "${t.slice(i, i + 6)}". Use whole numbers, x, + - * ^ and brackets.`); i += m[0].length; return [BigInt(m[0])];
  }
  function pw(): Poly { let b = atom(); while (peek() === '^') { i++; const m = /^\d+/.exec(t.slice(i)); if (!m) throw new Error('The exponent must be a whole number.'); i += m[0].length; const e = Number(m[0]); if (e > 200) throw new Error('Degree too large (200 at most).'); b = ppow(b, e); } return b; }
  function un(): Poly { if (peek() === '-') { i++; return un().map((c) => -c); } if (peek() === '+') { i++; return un(); } return pw(); }
  function prod(): Poly { let v = un(); while (peek() === '*' || peek() === 'x' || peek() === '(') { if (peek() === '*') i++; v = pmul(v, un()); } return v; }
  function sum(): Poly { let v = prod(); while (peek() === '+' || peek() === '-') { const op = t[i++]; const w = prod(); v = padd(v, op === '+' ? w : w.map((c) => -c)); } return v; }
  const r = sum(); if (i < t.length) throw new Error(`I did not understand "${t.slice(i, i + 6)}".`); return trim(r);
}
const trim = (c: Poly) => { const r = c.slice(); while (r.length > 1 && r[r.length - 1] === 0n) r.pop(); return r; };
export const polyStr = (c: Poly) => { const t: string[] = []; for (let k = c.length - 1; k >= 0; k--) { const a = c[k]; if (a === 0n) continue; const aa = abs(a), body = k === 0 ? String(aa) : (aa === 1n ? '' : String(aa)) + 'x' + (k > 1 ? '^' + k : ''); t.push((a < 0n ? '- ' : t.length ? '+ ' : '') + body); } return (t.join(' ').replace(/^- /, '-') || '0'); };
export const evalPoly = (c: Poly, x: bigint, M: bigint) => { let r = 0n; for (let k = c.length - 1; k >= 0; k--) r = (r * x + c[k]) % M; return mod(r, M); };
export const derivative = (c: Poly): Poly => (c.length <= 1 ? [0n] : c.slice(1).map((a, k) => a * BigInt(k + 1)));

export type Lift = { k: number; x: bigint; vf: number };
/** Roots of f modulo p (brute force over residues), each with whether Hensel's lemma applies (f'(r) not 0 mod p). */
export function rootsModP(f: Poly, p: number) {
  checkPrime(p); if (p > 100000) throw new Error('For the root search use a prime below 100 000.'); if (f.every((c) => c === 0n)) throw new Error('The zero polynomial has every number as a root.');
  const P = BigInt(p), d = derivative(f), out: { r: bigint; simple: boolean }[] = [];
  for (let r = 0n; r < P; r++) if (evalPoly(f, r, P) === 0n) out.push({ r, simple: evalPoly(d, r, P) !== 0n });
  return out;
}
/** Newton iteration x <- x - f(x)/f'(x) from a simple root mod p; precision doubles every step. Returns the root mod p^N and the steps. */
export function newtonLift(f: Poly, p: number, r0: bigint, N: number): { root: bigint; steps: Lift[] } {
  const P = BigInt(p), d = derivative(f); let x = r0, prec = 1; const steps: Lift[] = [{ k: 1, x, vf: vf(f, x, p, N) }];
  if (evalPoly(d, x, P) === 0n) throw new Error('f′(r) is divisible by p at this root, so Newton lifting does not apply; use the digit-by-digit search.');
  while (prec < N) { prec = Math.min(N, prec * 2); const M = P ** BigInt(prec); const fx = evalPoly(f, x, M), dx = evalPoly(d, x, M); x = mod(x - fx * modInv(dx, M), M); steps.push({ k: prec, x, vf: vf(f, x, p, N) }); }
  return { root: x, steps };
}
function vf(f: Poly, x: bigint, p: number, N: number) { const M = BigInt(p) ** BigInt(N + 5), v = evalPoly(f, x, M); return v === 0n ? N + 5 : vInt(v, p); }
/** All solutions of f(x) = 0 mod p^k, level by level (k = 1..K), with the count at each level (at most `cap` kept). */
export function liftTree(f: Poly, p: number, K: number, cap = 4000) {
  const P = BigInt(p), levels: { k: number; count: number; sample: bigint[]; truncated: boolean }[] = []; let cur = rootsModP(f, p).map((r) => r.r), truncated = false;
  levels.push({ k: 1, count: cur.length, sample: cur.slice(0, 12), truncated });
  for (let k = 2; k <= K && cur.length; k++) {
    const M = P ** BigInt(k), prev = P ** BigInt(k - 1), nxt: bigint[] = [];
    for (const x of cur) for (let t = 0n; t < P; t++) { const y = x + t * prev; if (evalPoly(f, y, M) === 0n) { nxt.push(y); if (nxt.length > cap) { truncated = true; break; } } }
    cur = truncated ? nxt.slice(0, cap) : nxt; levels.push({ k, count: cur.length, sample: cur.slice(0, 12), truncated }); if (truncated) break;
  }
  return levels;
}
export function digitsOf(x: bigint, p: number, N: number): number[] { const P = BigInt(p), out: number[] = []; for (let k = 0; k < N; k++) { out.push(Number(x % P)); x /= P; } return out; }
export const digitString = (ds: number[], p: number) => (p > 10 ? ds.slice().reverse().join(' ') : ds.slice().reverse().join(''));

// ---- Newton polygon ----
export type Segment = { x0: number; x1: number; y0: number; y1: number; slope: number; slopeText: string; roots: number; rootValuation: string };
export function newtonPolygon(f: Poly, p: number) {
  checkPrime(p); const pts: [number, number][] = []; f.forEach((c, i) => { if (c !== 0n) pts.push([i, vInt(c, p)]); });
  if (pts.length < 2) throw new Error('The polynomial needs at least two nonzero coefficients (a constant or a pure power x^k has no polygon).');
  const cross = (o: [number, number], a: [number, number], b: [number, number]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const hull: [number, number][] = []; for (const pt of pts) { while (hull.length >= 2 && cross(hull[hull.length - 2], hull[hull.length - 1], pt) <= 0) hull.pop(); hull.push(pt); }
  const segs: Segment[] = [];
  for (let i = 0; i + 1 < hull.length; i++) { const [x0, y0] = hull[i], [x1, y1] = hull[i + 1], dx = x1 - x0, dy = y1 - y0, g = gcd(BigInt(Math.abs(dy)), BigInt(dx)), nn = Number(BigInt(dy) / g), dd = Number(BigInt(dx) / g);
    segs.push({ x0, x1, y0, y1, slope: dy / dx, slopeText: dd === 1 ? String(nn) : `${nn}/${dd}`, roots: dx, rootValuation: dd === 1 ? String(-nn) : `${-nn}/${dd}` }); }
  return { points: pts, hull, segments: segs, rootsAtZero: pts[0][0], degree: f.length - 1 };
}

// ---- exp and log ----
const pk = (p: number, e: number) => BigInt(p) ** BigInt(e);
/** Does exp converge at x (v(x) > 1/(p-1))? */
export const expConverges = (x: Q, p: number) => { const v = val(x, p); return v === Infinity || v * (p - 1) > 1; };
/** exp(x) as an integer mod p^N, for x with v(x) > 1/(p-1). */
export function expP(x: Q, p: number, N: number): { residue: bigint; terms: number } {
  checkPrime(p); const v = val(x, p);
  if (v !== Infinity && !(v * (p - 1) > 1)) throw new Error(`exp(x) converges p-adically only when v(x) > 1/(p-1): here v(x) must be at least ${p === 2 ? 2 : 1}.`);
  const M = pk(p, N + 4), P = BigInt(p); if (v === Infinity) return { residue: 1n, terms: 0 };
  const u = qdiv(x, qpow(q(P), v)), un = mod(u.n * modInv(u.d, M), M); // x = p^v * u, u a unit
  let sum = 1n, term = 1n, k = 1, e = 0, terms = 0; // term = u^k / m_k (unit part of x^k / k!), exponent of p: k v - e
  const limit = Math.ceil((N + 4) / (v - 1 / (p - 1))) + p + 5;
  let upow = 1n, mfact = 1n; // m_k = k! / p^e
  for (; k <= limit; k++) {
    upow = (upow * un) % M; let kk = BigInt(k), ek = 0; while (kk % P === 0n) { kk /= P; ek++; } e += ek; mfact = (mfact * kk) % M;
    const ex = k * v - e; if (ex >= N + 4) continue; term = (upow * modInv(mfact, M)) % M; sum = (sum + term * pk(p, ex)) % M; terms++;
  }
  return { residue: sum % pk(p, N), terms };
}
/** log(y) for a unit y = 1 + p-adic of valuation >= 1 (y = 1 + x), as an integer mod p^N. */
export function log1p(x: Q, p: number, N: number): { residue: bigint; terms: number } {
  checkPrime(p); const v = val(x, p); if (v !== Infinity && v < 1) throw new Error('log(1 + x) converges p-adically only when v(x) >= 1, that is, 1 + x is 1 modulo p.');
  if (v === Infinity) return { residue: 0n, terms: 0 };
  const M = pk(p, N + 8), P = BigInt(p), u = qdiv(x, qpow(q(P), v)), un = mod(u.n * modInv(u.d, M), M);
  let sum = 0n, upow = 1n, terms = 0; const limit = Math.ceil((N + 8 + 2) / v) + 2 * p + 20;
  for (let k = 1; k <= limit; k++) {
    upow = (upow * un) % M; let kk = BigInt(k), ek = 0; while (kk % P === 0n) { kk /= P; ek++; }
    const ex = k * v - ek; if (ex >= N + 8) continue; const t = (upow * modInv(kk, M)) % M * pk(p, ex) % M; sum = (k % 2 === 1 ? sum + t : sum - t); terms++;
  }
  return { residue: mod(sum, pk(p, N)), terms };
}
/** log of any p-adic unit y (v(y) = 0): log y = log(y^e) / e with e = p - 1 (p = 2: e = 2); y^e is 1 mod p. */
export function logUnit(y: Q, p: number, N: number): { residue: bigint; terms: number } {
  checkPrime(p); if (val(y, p) !== 0) throw new Error('The p-adic logarithm is computed here for units (numbers with valuation 0); for others, take out the power of p first.');
  const e = p === 2 ? 2 : p - 1, w = qpow(y, e), x = qsub(w, q(1n));
  const r = log1p(x, p, N + (p === 2 ? 2 : 0) + vInt(BigInt(e), p));
  const Mx = pk(p, N + (p === 2 ? 2 : 0) + vInt(BigInt(e), p)), E = BigInt(e);
  // divide by e: (r * e^-1), where e may have a factor p only when p = 2 (e = 2) - then r is even
  if (p === 2) { return { residue: mod(r.residue / 2n, pk(p, N)), terms: r.terms }; }
  void Mx; return { residue: mod(r.residue * modInv(E, pk(p, N)), pk(p, N)), terms: r.terms };
}
