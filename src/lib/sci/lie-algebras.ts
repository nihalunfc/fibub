// Lie algebras: simple Lie algebras A_n, B_n, C_n, D_n, E6, E7, E8, F4, G2 (plain TypeScript, no DOM).
// Cartan matrix, roots, Weyl group order, Weyl dimension formula, weight systems (Freudenthal), tensor products
// (Klimyk / Brauer), Casimir, Dynkin index, conjugation, reality and regular-subalgebra branching.
// Conventions: Bourbaki numbering; A[i][j] = 2 (a_i, a_j) / (a_j, a_j), so row i holds the Dynkin labels of the simple root a_i
// (the convention of LiE and LieART). Weights are integer vectors of Dynkin labels.
export type Type = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
export class LieError extends Error {}
export type Alg = {
  type: Type | '?'; n: number; name: string; A: number[][]; d: number[];
  /** Positive roots as coefficients of the simple roots, ordered by height. */
  pos: number[][]; posLab: number[][];
  dmax: number; det: number;
};
const gcd = (a: number, b: number): number => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const key = (w: number[]) => w.join(',');

export function cartanOf(type: Type, n: number): number[][] {
  const M = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 2 : 0)));
  const link = (i: number, j: number) => { M[i][j] = -1; M[j][i] = -1; };
  if (type === 'A') for (let i = 0; i < n - 1; i++) link(i, i + 1);
  else if (type === 'B') { for (let i = 0; i < n - 1; i++) link(i, i + 1); if (n >= 2) M[n - 2][n - 1] = -2; }
  else if (type === 'C') { for (let i = 0; i < n - 1; i++) link(i, i + 1); if (n >= 2) M[n - 1][n - 2] = -2; }
  else if (type === 'D') { for (let i = 0; i < n - 2; i++) link(i, i + 1); link(n - 3, n - 1); }
  else if (type === 'E') { link(0, 2); link(2, 3); link(3, 4); link(1, 3); for (let i = 4; i < n - 1; i++) link(i, i + 1); }
  else if (type === 'F') { link(0, 1); link(1, 2); link(2, 3); M[1][2] = -2; }
  else { M[0][1] = -1; M[1][0] = -3; }
  return M;
}
function symmetriser(A: number[][]): number[] {
  const n = A.length, d: (number | null)[] = new Array(n).fill(null);
  // d_j = (a_j, a_j) / 2 as a rational with numerator/denominator, solved along the diagram, then scaled to integers
  const num = new Array(n).fill(0), den = new Array(n).fill(1);
  num[0] = 1; d[0] = 1;
  const queue = [0];
  while (queue.length) {
    const i = queue.shift()!;
    for (let j = 0; j < n; j++) if (A[i][j] !== 0 && i !== j && d[j] === null) {
      // A[i][j] d_j = A[j][i] d_i
      let nn = A[j][i] * num[i], dd = A[i][j] * den[i];
      if (dd < 0) { nn = -nn; dd = -dd; }
      const g = gcd(nn, dd); num[j] = nn / g; den[j] = dd / g; d[j] = 1; queue.push(j);
    }
  }
  let L = 1; for (let i = 0; i < n; i++) L = (L * den[i]) / gcd(L, den[i]);
  const v = num.map((x, i) => (x * L) / den[i]);
  const g = v.reduce((a, b) => gcd(a, b), 0);
  return v.map((x) => x / g);
}
function posRoots(A: number[][]): number[][] {
  const n = A.length, lab = (c: number[]) => A[0].map((_, j) => c.reduce((s, ck, k) => s + ck * A[k][j], 0));
  const all = new Map<string, number[]>(); const layer: number[][] = [];
  for (let i = 0; i < n; i++) { const c = new Array(n).fill(0); c[i] = 1; all.set(key(c), c); layer.push(c); }
  const out: number[][] = [...layer]; let cur = layer;
  while (cur.length) {
    const next: number[][] = [];
    for (const b of cur) {
      const L = lab(b);
      for (let i = 0; i < n; i++) {
        let p = 0; for (;;) { const t = b.slice(); t[i] -= p + 1; if (t[i] >= 0 && all.has(key(t))) p++; else break; }
        const q = p - L[i];
        if (q > 0) { const t = b.slice(); t[i]++; const k = key(t); if (!all.has(k)) { all.set(k, t); next.push(t); out.push(t); } }
      }
    }
    cur = next;
    if (out.length > 2000) throw new LieError('The root system is not finite: the Cartan matrix is not that of a simple Lie algebra.');
  }
  return out.sort((a, b) => a.reduce((s, x) => s + x, 0) - b.reduce((s, x) => s + x, 0) || key(b).localeCompare(key(a)));
}
const detInt = (M: number[][]): number => { // fraction-free Bareiss
  const n = M.length, A = M.map((r) => r.slice()); let sign = 1, prev = 1;
  for (let k = 0; k < n - 1; k++) {
    if (A[k][k] === 0) { let s = k + 1; while (s < n && A[s][k] === 0) s++; if (s === n) return 0; [A[k], A[s]] = [A[s], A[k]]; sign = -sign; }
    for (let i = k + 1; i < n; i++) for (let j = k + 1; j < n; j++) A[i][j] = (A[i][j] * A[k][k] - A[i][k] * A[k][j]) / prev;
    prev = A[k][k];
  }
  return sign * A[n - 1][n - 1];
};
export function fromCartan(A: number[][], type: Type | '?' = '?', nameOverride?: string): Alg {
  const n = A.length, d = symmetriser(A), pos = posRoots(A);
  const alg: Alg = { type, n, name: nameOverride ?? '', A, d, pos, posLab: pos.map((c) => A[0].map((_, j) => c.reduce((s, ck, k) => s + ck * A[k][j], 0))), dmax: Math.max(...d), det: Math.abs(detInt(A)) };
  if (type === '?') { const id = identify(alg); alg.type = id.type; alg.name = nameOverride ?? id.name; }
  return alg;
}
const NPOS: Record<string, (n: number) => number> = { A: (n) => (n * (n + 1)) / 2, B: (n) => n * n, C: (n) => n * n, D: (n) => n * (n - 1), E: (n) => (n === 6 ? 36 : n === 7 ? 63 : 120), F: () => 24, G: () => 6 };
function identify(alg: Alg): { type: Type | '?'; name: string } {
  const n = alg.n, N = alg.pos.length, simply = alg.d.every((x) => x === alg.d[0]);
  const cands: Type[] = n === 2 && !simply && alg.det === 1 ? ['G'] : simply ? ['A', 'D', 'E'] : ['B', 'C', 'F', 'G'];
  for (const t of cands) {
    if ((t === 'A' || t === 'B' || t === 'C' || t === 'D' || t === 'E') && n < (t === 'D' ? 3 : t === 'E' ? 6 : 1)) continue;
    if (t === 'E' && n > 8) continue; if (t === 'F' && n !== 4) continue; if (t === 'G' && n !== 2) continue;
    if (NPOS[t](n) !== N) continue;
    if (t === 'B' || t === 'C') { const short = alg.d.filter((x) => x === Math.min(...alg.d)).length; if (t === 'B' && short !== 1) continue; if (t === 'C' && short !== n - 1) continue; if (n === 2) return { type: 'B', name: 'B2' }; }
    if (t === 'D' && n === 3) return { type: 'A', name: 'A3' };
    return { type: t, name: `${t}${t === 'F' ? 4 : t === 'G' ? 2 : n}` };
  }
  return { type: '?', name: 'unknown' };
}
export function makeAlgebra(type: Type, n: number): Alg {
  const lo: Record<Type, number> = { A: 1, B: 2, C: 2, D: 4, E: 6, F: 4, G: 2 };
  if (!Number.isInteger(n) || n < 1 || n > 8) throw new LieError('The rank must be a whole number from 1 to 8.');
  if (type === 'E' && ![6, 7, 8].includes(n)) throw new LieError('The exceptional algebras are E6, E7 and E8.');
  if (type === 'F' && n !== 4) throw new LieError('The exceptional algebra F is F4.');
  if (type === 'G' && n !== 2) throw new LieError('The exceptional algebra G is G2.');
  if (n < lo[type] && !((type === 'D') && n === 3)) throw new LieError(`${type}${n} is not a simple Lie algebra in the usual list (the smallest ${type} is ${type}${lo[type]}). Try A1, B2, C2 or D4.`);
  return { ...fromCartan(cartanOf(type, n), type, `${type}${n}`) };
}

/** Accepts A3, B5, SU(4), su4, SO(10), SO10, Sp(4), USp(4), Spin(7), E6, F4, G2 ... */
export function parseAlgebra(text: string): { alg: Alg; label: string } {
  const s = text.trim().replace(/\s+/g, '').replace(/[()_\-]/g, '').toLowerCase();
  let m: RegExpMatchArray | null;
  const mk = (t: Type, n: number, label: string) => ({ alg: makeAlgebra(t, n), label });
  if ((m = s.match(/^su(\d+)$/))) { const N = +m[1]; if (N < 2) throw new LieError('SU(N) needs N of at least 2.'); return mk('A', N - 1, `SU(${N})`); }
  if ((m = s.match(/^(?:so|spin)(\d+)$/))) {
    const N = +m[1], sp = s.startsWith('spin') ? 'Spin' : 'SO';
    if (N === 3) return { alg: makeAlgebra('A', 1), label: `${sp}(3)` };
    if (N === 4) throw new LieError(`${sp}(4) is not simple (it is SU(2) x SU(2)). Enter the two SU(2) factors separately.`);
    if (N === 5) return { alg: makeAlgebra('B', 2), label: `${sp}(5)` };
    if (N === 6) return { alg: makeAlgebra('A', 3), label: `${sp}(6)` };
    if (N < 3) throw new LieError('SO(N) needs N of at least 3.');
    return N % 2 ? mk('B', (N - 1) / 2, `${sp}(${N})`) : mk('D', N / 2, `${sp}(${N})`);
  }
  if ((m = s.match(/^(?:usp|sp)(\d+)$/))) { const N = +m[1]; if (N % 2 || N < 2) throw new LieError('Sp(2n) needs an even number, such as Sp(4).'); return N === 2 ? { alg: makeAlgebra('A', 1), label: 'Sp(2)' } : mk('C', N / 2, `Sp(${N})`); }
  if ((m = s.match(/^([abcdefg])(\d+)$/))) { const t = m[1].toUpperCase() as Type; const n = +m[2]; if (t === 'B' && n === 1) return { alg: makeAlgebra('A', 1), label: 'B1' }; if (t === 'C' && n === 1) return { alg: makeAlgebra('A', 1), label: 'C1' }; return mk(t, n, `${t}${n}`); }
  if ((m = s.match(/^([fg])$/))) return mk(m[1].toUpperCase() as Type, m[1] === 'f' ? 4 : 2, m[1].toUpperCase() + (m[1] === 'f' ? '4' : '2'));
  throw new LieError(`Could not read "${text.trim()}". Try SU(3), SO(10), Sp(4), E6, F4, G2, or A3, B3, C3, D5.`);
}
export const groupName = (alg: Alg): string => ({ A: `SU(${alg.n + 1})`, B: `SO(${2 * alg.n + 1})`, C: `Sp(${2 * alg.n})`, D: `SO(${2 * alg.n})`, E: `E${alg.n}`, F: 'F4', G: 'G2', '?': alg.name } as Record<string, string>)[alg.type];

// ---------- basic data ----------
export const dimG = (alg: Alg) => alg.n + 2 * alg.pos.length;
export function weylOrder(alg: Alg): bigint {
  const n = alg.n, f = (k: number) => { let r = 1n; for (let i = 2n; i <= BigInt(k); i++) r *= i; return r; };
  switch (alg.type) {
    case 'A': return f(n + 1); case 'B': case 'C': return 2n ** BigInt(n) * f(n); case 'D': return 2n ** BigInt(n - 1) * f(n);
    case 'E': return n === 6 ? 51840n : n === 7 ? 2903040n : 696729600n; case 'F': return 1152n; case 'G': return 12n;
    default: throw new LieError('Unknown algebra.');
  }
}
export const highestRoot = (alg: Alg) => alg.pos[alg.pos.length - 1];
/** Coefficients of 2 rho^vee in terms of the simple coroots (the "principal grading"): sum of positive coroots. */
export function twoRhoVee(alg: Alg): number[] {
  const out = new Array(alg.n).fill(0);
  for (const c of alg.pos) {
    const dAlpha = c.reduce((s, ck, k) => s + ck * alg.d[k] * c[k], 0) / 1; // (alpha, alpha)/2 up to the symmetric part
    // (alpha,alpha)/2 = sum_{k,l} c_k c_l (a_k,a_l)/2 with (a_k,a_l) = A[k][l] d_l
    let nn = 0; for (let k = 0; k < alg.n; k++) for (let l = 0; l < alg.n; l++) nn += c[k] * c[l] * alg.A[k][l] * alg.d[l];
    void dAlpha;
    for (let k = 0; k < alg.n; k++) out[k] += (c[k] * alg.d[k] * 2) / nn;
  }
  return out.map((x) => Math.round(x * 1e6) / 1e6);
}
export const coxeterNumber = (alg: Alg) => alg.pos[alg.pos.length - 1].reduce((s, x) => s + x, 0) + 1;
export function dualCoxeter(alg: Alg): number {
  const th = highestRoot(alg); let nn = 0; for (let k = 0; k < alg.n; k++) for (let l = 0; l < alg.n; l++) nn += th[k] * th[l] * alg.A[k][l] * alg.d[l];
  let s = 0; for (let k = 0; k < alg.n; k++) s += (th[k] * alg.d[k] * 2) / nn;
  return Math.round(s) + 1;
}
export const isDominant = (w: number[]) => w.every((x) => x >= 0);
export function dimension(alg: Alg, lam: number[]): bigint {
  checkLabels(alg, lam);
  let num = 1n, den = 1n;
  for (const c of alg.pos) {
    let a = 0, b = 0; for (let k = 0; k < alg.n; k++) { a += c[k] * alg.d[k] * (lam[k] + 1); b += c[k] * alg.d[k]; }
    num *= BigInt(a); den *= BigInt(b);
  }
  return num / den;
}
export function checkLabels(alg: Alg, lam: number[]) {
  if (lam.length !== alg.n) throw new LieError(`${alg.name} has rank ${alg.n}, so a weight needs ${alg.n} Dynkin labels (you gave ${lam.length}).`);
  if (!lam.every((x) => Number.isInteger(x))) throw new LieError('Dynkin labels must be whole numbers.');
}
export type Frac = { p: bigint; q: bigint };
const gcdB = (a: bigint, b: bigint): bigint => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const frac = (p: bigint, q: bigint): Frac => { const g = gcdB(p, q) || 1n; return q < 0n ? { p: -p / g, q: -q / g } : { p: p / g, q: q / g }; };
export const fracText = (f: Frac) => (f.q === 1n ? String(f.p) : `${f.p}/${f.q}`);
/**
 * Normalisation of the Casimir and Dynkin index. 'slansky': long roots of length squared 2, so C2(adjoint) = 2 h and the fundamental of SU(N) has index 1
 * (Slansky 1981, the convention of LieART and most GUT tables). 'half': both halved, so C2(adjoint) = h and the fundamental of SU(N) has index 1/2
 * (the physicists' T(fund) = 1/2, used for example by Babu, Bajc and Susic and by Milagre and Lavoura).
 */
export type Norm = 'slansky' | 'half';
const halve = (f: Frac): Frac => frac(f.p, f.q * 2n);
/** Quadratic Casimir (lambda, lambda + 2 rho); with the default normalisation long roots have length squared 2. */
export function casimir(alg: Alg, lam: number[], norm: Norm = 'slansky'): Frac {
  const c = casimirSlansky(alg, lam);
  return norm === 'half' ? halve(c) : c;
}
function casimirSlansky(alg: Alg, lam: number[]): Frac {
  // (lam, lam + 2rho): use the inverse Cartan matrix through adj: (w_i, w_j) = Binv[i][j] d_j.
  const G = innerGram(alg); // integer matrix times 1/det
  let s = 0n; const v = lam.map((x) => BigInt(x)), u = lam.map((x) => BigInt(x) + 2n);
  for (let i = 0; i < alg.n; i++) for (let j = 0; j < alg.n; j++) s += v[i] * G[i][j] * u[j];
  return frac(s, BigInt(alg.det) * BigInt(alg.dmax));
}
/** det(A) * (w_i, w_j) as integers (weights in the Dynkin basis, short roots length squared 2 d). */
export function innerGram(alg: Alg): bigint[][] {
  const n = alg.n, adj = adjugate(alg.A);
  const sgn = detInt(alg.A) < 0 ? -1n : 1n;
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => sgn * BigInt(adj[i][j]) * BigInt(alg.d[j])));
}
function adjugate(M: number[][]): number[][] {
  const n = M.length; if (n === 1) return [[1]];
  const minor = (r: number, c: number) => detInt(M.filter((_, i) => i !== r).map((row) => row.filter((_, j) => j !== c)));
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => ((i + j) % 2 ? -1 : 1) * minor(j, i)));
}
/** Dynkin index in Slansky's normalisation: dim(R) C2(R) / dim(G); the fundamental of SU(N) has index 1. */
export function dynkinIndex(alg: Alg, lam: number[], norm: Norm = 'slansky'): Frac { const c = casimirSlansky(alg, lam), r = frac(dimension(alg, lam) * c.p, c.q * BigInt(dimG(alg))); return norm === 'half' ? halve(r) : r; }

// ---------- Weyl group action and conjugation ----------
export function reflect(alg: Alg, w: number[], i: number): number[] { const a = w[i]; return a === 0 ? w : w.map((x, j) => x - a * alg.A[i][j]); }
export function toDominant(alg: Alg, w: number[]): { w: number[]; sign: number } {
  let cur = w, sign = 1;
  for (let guard = 0; guard < 100000; guard++) {
    const i = cur.findIndex((x) => x < 0); if (i < 0) return { w: cur, sign };
    cur = reflect(alg, cur, i); sign = -sign;
  }
  throw new LieError('Weyl reflection did not finish.');
}
export const conjugate = (alg: Alg, lam: number[]): number[] => toDominant(alg, lam.map((x) => -x)).w;
export function reality(alg: Alg, lam: number[]): 'real' | 'pseudoreal' | 'complex' {
  const c = conjugate(alg, lam); if (key(c) !== key(lam)) return 'complex';
  const t = twoRhoVee(alg); const s = lam.reduce((a, x, i) => a + x * t[i], 0);
  return Math.round(s) % 2 === 0 ? 'real' : 'pseudoreal';
}
export const adjointLabels = (alg: Alg): number[] => highestRoot(alg).map((_, j) => alg.pos[alg.pos.length - 1].reduce((s, ck, k) => s + ck * alg.A[k][j], 0));

// ---------- weights (Freudenthal) ----------
export type WeightMult = { w: number[]; mult: bigint; orbit: bigint };
export function dominantWeights(alg: Alg, lam: number[], cap = 4000): { w: number[]; n: number[] }[] {
  checkLabels(alg, lam);
  if (!isDominant(lam)) throw new LieError('A highest weight must have non-negative Dynkin labels.');
  const seen = new Map<string, { w: number[]; n: number[] }>(); const start = { w: lam.slice(), n: new Array(alg.n).fill(0) };
  seen.set(key(lam), start); const queue = [start];
  while (queue.length) {
    const cur = queue.shift()!;
    for (let r = 0; r < alg.pos.length; r++) {
      const mu = cur.w.map((x, j) => x - alg.posLab[r][j]);
      if (!isDominant(mu)) continue; const k = key(mu); if (seen.has(k)) continue;
      const e = { w: mu, n: cur.n.map((x, j) => x + alg.pos[r][j]) }; seen.set(k, e); queue.push(e);
      if (seen.size > cap) throw new LieError(`This representation has more than ${cap} distinct dominant weights, which is more than this page works out. Try a smaller highest weight.`);
    }
  }
  return [...seen.values()].sort((a, b) => a.n.reduce((s, x) => s + x, 0) - b.n.reduce((s, x) => s + x, 0) || key(b.w).localeCompare(key(a.w)));
}
export function weightMultiplicities(alg: Alg, lam: number[], cap = 4000): WeightMult[] {
  const dom = dominantWeights(alg, lam, cap), mult = new Map<string, bigint>(), n = alg.n;
  const W = weylOrder(alg);
  const out: WeightMult[] = [];
  for (const { w: mu, n: nn } of dom) {
    let m: bigint;
    if (key(mu) === key(lam)) m = 1n;
    else {
      let lhs = 0; for (let k = 0; k < n; k++) lhs += nn[k] * alg.d[k] * (lam[k] + mu[k] + 2);
      let rhs = 0n;
      for (let r = 0; r < alg.pos.length; r++) {
        const c = alg.pos[r], lab = alg.posLab[r];
        for (let k = 1; ; k++) {
          const nu = mu.map((x, j) => x + k * lab[j]);
          const dm = toDominant(alg, nu).w; const mm = mult.get(key(dm));
          if (mm === undefined) break;
          let ip = 0; for (let j = 0; j < n; j++) ip += c[j] * alg.d[j] * nu[j];
          rhs += mm * BigInt(ip);
        }
      }
      m = (2n * rhs) / BigInt(lhs);
    }
    mult.set(key(mu), m);
    out.push({ w: mu, mult: m, orbit: orbitSize(alg, mu, W) });
  }
  return out;
}
/** Order of the Weyl group of the sub-diagram on the nodes in `nodes`. */
function parabolicOrder(alg: Alg, nodes: number[]): bigint {
  if (!nodes.length) return 1n;
  // connected components of the sub-diagram
  const left = new Set(nodes); let total = 1n;
  while (left.size) {
    const start = left.values().next().value as number; const comp = [start]; left.delete(start);
    for (let q = 0; q < comp.length; q++) for (const j of [...left]) if (alg.A[comp[q]][j] !== 0) { comp.push(j); left.delete(j); }
    comp.sort((a, b) => a - b);
    const sub = fromCartan(comp.map((i) => comp.map((j) => alg.A[i][j])));
    total *= weylOrder(sub);
  }
  return total;
}
export function orbitSize(alg: Alg, mu: number[], W = weylOrder(alg)): bigint {
  const zero = mu.map((x, i) => (x === 0 ? i : -1)).filter((i) => i >= 0);
  return W / parabolicOrder(alg, zero);
}
export function orbit(alg: Alg, mu: number[], cap = 50000): number[][] {
  const seen = new Map<string, number[]>([[key(mu), mu]]); const queue = [mu];
  while (queue.length) {
    const w = queue.shift()!;
    for (let i = 0; i < alg.n; i++) { if (w[i] <= 0) continue; const t = reflect(alg, w, i), k = key(t); if (!seen.has(k)) { seen.set(k, t); queue.push(t); if (seen.size > cap) throw new LieError(`An orbit of more than ${cap} weights is too large to list.`); } }
  }
  return [...seen.values()];
}
export function allWeights(alg: Alg, lam: number[], cap = 40000): { w: number[]; mult: bigint }[] {
  const dm = weightMultiplicities(alg, lam);
  let total = 0n; for (const d of dm) total += d.orbit;
  if (total > BigInt(cap)) throw new LieError(`This representation has ${total} distinct weights; this page lists at most ${cap}.`);
  const out: { w: number[]; mult: bigint }[] = [];
  for (const d of dm) for (const w of orbit(alg, d.w)) out.push({ w, mult: d.mult });
  return out;
}

// ---------- tensor products ----------
export type Decomp = { w: number[]; mult: number }[];
export function tensor(alg: Alg, a: number[], b: number[]): Decomp {
  let big = a, small = b;
  if (dimension(alg, a) < dimension(alg, b)) { big = b; small = a; }
  const ws = allWeights(alg, small, 30000);
  const res = new Map<string, { w: number[]; m: bigint }>();
  for (const { w, mult } of ws) {
    const g = big.map((x, i) => x + w[i] + 1); // lambda + nu + rho
    const { w: dm, sign } = toDominant(alg, g);
    if (dm.some((x) => x === 0)) continue;
    const hw = dm.map((x) => x - 1); const k = key(hw);
    const e = res.get(k) ?? { w: hw, m: 0n }; e.m += BigInt(sign) * mult; res.set(k, e);
  }
  const out: Decomp = [];
  for (const e of res.values()) if (e.m !== 0n) { if (e.m < 0n) throw new LieError('Internal error: a negative multiplicity.'); out.push({ w: e.w, mult: Number(e.m) }); }
  return sortDecomp(alg, out);
}
export function sortDecomp(alg: Alg, d: Decomp): Decomp {
  return d.sort((x, y) => { const dx = dimension(alg, x.w), dy = dimension(alg, y.w); return dx === dy ? key(y.w).localeCompare(key(x.w)) : dx < dy ? 1 : -1; });
}
export function tensorMany(alg: Alg, factors: number[][]): Decomp {
  let cur: Decomp = [{ w: factors[0], mult: 1 }];
  for (const f of factors.slice(1)) {
    const next = new Map<string, { w: number[]; mult: number }>();
    for (const c of cur) for (const t of tensor(alg, c.w, f)) { const k = key(t.w); const e = next.get(k) ?? { w: t.w, mult: 0 }; e.mult += c.mult * t.mult; next.set(k, e); }
    cur = sortDecomp(alg, [...next.values()]);
  }
  return cur;
}
export function symmetricSquare(alg: Alg, a: number[]): { sym: Decomp; alt: Decomp } {
  // S^2 and Lambda^2 from the weights: chi_S2(w) = (chi(w)^2 + chi(2w)) / 2; done through the multiset of weights of V (x) V
  const ws = allWeights(alg, a, 6000);
  const mult = new Map<string, bigint>(); for (const { w, mult: m } of ws) mult.set(key(w), m);
  const sym = new Map<string, bigint>(), alt = new Map<string, bigint>();
  const keys = ws.map((x) => x.w);
  for (let i = 0; i < keys.length; i++) for (let j = i; j < keys.length; j++) {
    const s = keys[i].map((x, k) => x + keys[j][k]), ks = key(s), mi = mult.get(key(keys[i]))!, mj = mult.get(key(keys[j]))!;
    if (i === j) { const sy = (mi * (mi + 1n)) / 2n, al = (mi * (mi - 1n)) / 2n; if (sy) sym.set(ks, (sym.get(ks) ?? 0n) + sy); if (al) alt.set(ks, (alt.get(ks) ?? 0n) + al); }
    else { const p = mi * mj; sym.set(ks, (sym.get(ks) ?? 0n) + p); alt.set(ks, (alt.get(ks) ?? 0n) + p); }
  }
  return { sym: peel(alg, sym), alt: peel(alg, alt) };
}
/** Decompose a multiset of weights (key -> multiplicity) into irreps by repeatedly removing the top weight. */
export function peel(alg: Alg, ms: Map<string, bigint>): Decomp {
  const cur = new Map(ms); const out: Decomp = [];
  for (let guard = 0; guard < 5000 && cur.size; guard++) {
    // highest = dominant weight with the largest norm
    let best: number[] | null = null, bv = -Infinity;
    const G = innerGram(alg);
    for (const [k, m] of cur) { if (m <= 0n) continue; const w = k.split(',').map(Number); if (!isDominant(w)) continue; let nn = 0; for (let i = 0; i < alg.n; i++) for (let j = 0; j < alg.n; j++) nn += w[i] * Number(G[i][j]) * w[j]; if (nn > bv) { bv = nn; best = w; } }
    if (!best) break;
    const m = cur.get(key(best))!;
    out.push({ w: best, mult: Number(m) });
    for (const { w, mult } of allWeights(alg, best, 40000)) { const k = key(w); const v = (cur.get(k) ?? 0n) - mult * m; if (v === 0n) cur.delete(k); else cur.set(k, v); }
  }
  return sortDecomp(alg, out);
}

// ---------- names of irreps ----------
export function irrepsUpToDim(alg: Alg, maxDim: bigint, onlyDim?: bigint, cap = 200000): number[][] {
  const out: number[][] = []; let nodes = 0;
  const rec = (i: number, cur: number[]) => {
    if (i === alg.n) { const dm = dimension(alg, cur); if (onlyDim === undefined ? dm <= maxDim : dm === onlyDim) out.push(cur.slice()); return; }
    for (let v = 0; ; v++) {
      const t = cur.slice(); t[i] = v; for (let k = i + 1; k < alg.n; k++) t[k] = 0;
      if (dimension(alg, t) > maxDim) break; if (++nodes > cap) throw new LieError('Too many representations to name.');
      rec(i + 1, t);
    }
  };
  rec(0, new Array(alg.n).fill(0));
  return out;
}
const BAR = '̄';
/** Conventional name: dimension, with a bar for the conjugate of a complex pair and primes for equal dimensions (by Casimir). */
export function irrepName(alg: Alg, lam: number[]): string {
  const dm = dimension(alg, lam);
  if (dm === 1n) return '1';
  let base = String(dm);
  if (dm > 10n ** 9n) return `${base}[${lam.join(',')}]`;
  let sameDim: number[][] = [];
  try { sameDim = irrepsUpToDim(alg, dm, dm, 100000); } catch { /* too many to compare */ }
  const reps = new Map<string, number[]>(); for (const r of sameDim) { const c = conjugate(alg, r); const rep = key(r) >= key(c) ? r : c; reps.set(key(rep), rep); }
  const classes = [...reps.values()].sort((a, b) => { const ca = casimir(alg, a), cb = casimir(alg, b); const d = ca.p * cb.q - cb.p * ca.q; return d === 0n ? key(b).localeCompare(key(a)) : d < 0n ? -1 : 1; });
  const c = conjugate(alg, lam), selfC = key(c) === key(lam);
  const rep = key(lam) >= key(c) ? lam : c;
  const idx = classes.findIndex((r) => key(r) === key(rep));
  const primes = "'".repeat(Math.max(0, idx));
  return base + primes + (!selfC && key(lam) < key(c) ? BAR : '');
}
export function decompText(alg: Alg, d: Decomp): string {
  return d.map((x) => (x.mult > 1 ? `${x.mult}·` : '') + irrepName(alg, x.w)).join(' ⊕ ');
}
/** "3", "3bar", "3*", "10'", "[1,0]", "1 0 1" -> Dynkin labels. */
export function parseIrrep(alg: Alg, text: string): number[] {
  const s = text.trim();
  if (!s) throw new LieError('Enter a representation, for example 3, 3bar, 10, or its Dynkin labels such as 1 0.');
  const labels = s.replace(/[\[\](){}]/g, ' ').trim();
  if (/^-?\d+([\s,;]+-?\d+)+$/.test(labels) || (alg.n === 1 && /^\s*\[.*\]\s*$/.test(s))) {
    const v = labels.split(/[\s,;]+/).map(Number); if (v.some((x) => x < 0)) throw new LieError('Dynkin labels of an irreducible representation cannot be negative.'); checkLabels(alg, v); return v;
  }
  const m = s.replace(/̄|̅/g, 'bar').match(/^(\d+)\s*(bar|\*)?\s*('*)$/i);
  if (!m) throw new LieError(`Could not read the representation "${s}". Use a dimension like 8, 3bar, 10', or Dynkin labels like 1 0.`);
  if (alg.n === 1 && !/^\d+$/.test(s) ) { /* fall through */ }
  const dm = BigInt(m[1]); const wantBar = !!m[2], primes = m[3].length;
  if (dm === 1n) return new Array(alg.n).fill(0);
  if (alg.n === 1) return [Number(dm) - 1];
  const found = irrepsUpToDim(alg, dm, dm, 200000);
  if (!found.length) throw new LieError(`${alg.name} has no irreducible representation of dimension ${m[1]}.`);
  for (const r of found) if (irrepName(alg, r) === `${m[1]}${"'".repeat(primes)}${wantBar ? BAR : ''}`) return r;
  const names = [...new Set(found.map((r) => irrepName(alg, r)))].join(', ');
  throw new LieError(`No representation named "${s}" in ${alg.name}. Representations of dimension ${m[1]}: ${names}. You can also give Dynkin labels.`);
}

// ---------- branching to regular subalgebras ----------
export type Sub = {
  name: string;
  /** Simple roots of the subalgebra as coefficient vectors in the simple roots of G. */
  roots: number[][];
};
export function regularSubalgebras(alg: Alg): Sub[] {
  const out: Sub[] = []; const th = highestRoot(alg), n = alg.n, unit = (i: number) => { const c = new Array(n).fill(0); c[i] = 1; return c; };
  for (let i = 0; i < n; i++) {
    const roots = Array.from({ length: n }, (_, k) => k).filter((k) => k !== i).map(unit);
    if (roots.length) out.push({ name: `remove node ${i + 1} of the Dynkin diagram`, roots });
  }
  for (let i = 0; i < n; i++) if (th[i] >= 2) { const roots = Array.from({ length: n }, (_, k) => k).filter((k) => k !== i).map(unit); roots.push(th.map((x) => -x)); out.push({ name: `remove node ${i + 1} of the extended diagram (mark ${th[i]})`, roots }); }
  return out;
}
const ipRoots = (alg: Alg, a: number[], b: number[]) => { let s = 0; for (let k = 0; k < alg.n; k++) for (let l = 0; l < alg.n; l++) s += a[k] * b[l] * alg.A[k][l] * alg.d[l]; return s; };
export type BranchResult = {
  subName: string; components: { alg: Alg; group: string }[]; u1: number;
  terms: { reps: number[][]; charge: number[]; mult: number }[];
  /** The charges shown are the raw U(1) charges divided by this (per U(1)), the gcd for this representation; multiply back to compare different representations. */
  chargeScale: number[];
  chargeHelp: string;
};
export function branch(alg: Alg, lam: number[], sub: Sub): BranchResult {
  const roots = sub.roots, s = roots.length;
  const nrm = roots.map((b) => ipRoots(alg, b, b) / 2); // d_beta
  const Asub = roots.map((bi, i) => roots.map((bj, j) => (2 * ipRoots(alg, bi, bj)) / (2 * nrm[j])));
  // components
  const left = new Set(roots.map((_, i) => i)); const comps: number[][] = [];
  while (left.size) { const st = left.values().next().value as number; const comp = [st]; left.delete(st); for (let q = 0; q < comp.length; q++) for (const j of [...left]) if (Asub[comp[q]][j] !== 0) { comp.push(j); left.delete(j); } comp.sort((a, b) => a - b); comps.push(comp); }
  const calgs = comps.map((c) => fromCartan(c.map((i) => c.map((j) => Math.round(Asub[i][j])))));
  // charge functionals: x with (x, beta) = 0 for all subalgebra roots, x in root-coordinates
  const M = roots.map((b) => Array.from({ length: alg.n }, (_, k) => { let v = 0; for (let l = 0; l < alg.n; l++) v += b[l] * alg.A[l][k] * alg.d[k]; return v; })); // (beta, a_k)
  const ns = nullspace(M, alg.n); const u1 = ns.length;
  const charges = ns.map((x) => x.map((xk, k) => xk * alg.d[k]));
  const ws = allWeights(alg, lam, 30000);
  const gs = charges.map((f) => ws.reduce((g, { w }) => gcd(g, f.reduce((a, c, k) => a + c * w[k], 0)), 0) || 1);
  const groups = new Map<string, Map<string, bigint>>();
  for (const { w, mult } of ws) {
    const lab: number[] = []; roots.forEach((b, j) => { let v = 0; for (let k = 0; k < alg.n; k++) v += b[k] * alg.d[k] * w[k]; if (v % nrm[j] !== 0) throw new LieError('Internal error: a non-integer label.'); lab.push(v / nrm[j]); });
    const ch = charges.map((f, j) => f.reduce((a, c, k) => a + c * w[k], 0) / gs[j]);
    const gk = ch.join(','); const g = groups.get(gk) ?? new Map<string, bigint>(); const lk = lab.join(','); g.set(lk, (g.get(lk) ?? 0n) + mult); groups.set(gk, g);
  }
  const wsCache = new Map<string, { w: number[]; mult: bigint }[]>();
  const compWs = (ci: number, w: number[]) => { const k = ci + ':' + key(w); let v = wsCache.get(k); if (!v) { v = allWeights(calgs[ci], w, 20000); wsCache.set(k, v); } return v; };
  const terms: BranchResult['terms'] = [];
  const grams = calgs.map((a) => innerGram(a));
  for (const [gk, ms0] of groups) {
    const ms = new Map(ms0); const charge = gk ? gk.split(',').map(Number) : [];
    for (let guard = 0; guard < 20000 && ms.size; guard++) {
      let best: number[] | null = null, bv = -Infinity;
      for (const [k, m] of ms) {
        if (m <= 0n) continue; const w = k.split(',').map(Number); if (!isDominant(w)) continue;
        let nn = 0; comps.forEach((c, ci) => { const G = grams[ci], v = c.map((i) => w[i]); for (let i = 0; i < v.length; i++) for (let j = 0; j < v.length; j++) nn += (v[i] * Number(G[i][j]) * v[j]) / (calgs[ci].det * calgs[ci].dmax); });
        if (nn > bv + 1e-9 || (Math.abs(nn - bv) <= 1e-9 && best && k > key(best))) { bv = nn; best = w; }
      }
      if (!best) { if ([...ms.values()].some((m) => m !== 0n)) throw new LieError('Internal error: the branching did not decompose.'); break; }
      const m = ms.get(key(best))!;
      terms.push({ reps: comps.map((c) => c.map((i) => best![i])), charge, mult: Number(m) });
      // remove the product irrep's weights
      let prod: { w: number[]; mult: bigint }[] = [{ w: new Array(s).fill(0), mult: 1n }];
      comps.forEach((c, ci) => { const wsC = compWs(ci, c.map((i) => best![i])); const nxt: typeof prod = []; for (const p of prod) for (const q of wsC) { const w = p.w.slice(); c.forEach((i, t) => { w[i] = q.w[t]; }); nxt.push({ w, mult: p.mult * q.mult }); } prod = nxt; if (prod.length > 400000) throw new LieError('This branching is too large for this page.'); });
      for (const p of prod) { const k = key(p.w); const v = (ms.get(k) ?? 0n) - p.mult * m; if (v === 0n) ms.delete(k); else ms.set(k, v); }
    }
  }
  const dimOf = (t: BranchResult['terms'][number]) => t.reps.reduce((a, r, i) => a * dimension(calgs[i], r), 1n);
  terms.sort((a, b) => { const da = dimOf(a), db = dimOf(b); return da === db ? key(a.charge.concat(a.reps.flat())).localeCompare(key(b.charge.concat(b.reps.flat()))) : da < db ? 1 : -1; });
  return { subName: sub.name, components: calgs.map((a) => ({ alg: a, group: groupName(a) })), u1, terms, chargeScale: gs, chargeHelp: u1 ? `U(1) charges are integers in the smallest whole-number normalisation of the generator (only relative values matter).` : '' };
}
/**
 * Hypercharge Y (with Q = T3 + Y) of each term of a branching SU(5) -> SU(3) x SU(2) x U(1), as exact fractions, or null for any other branching.
 * Fixed by the Georgi-Glashow assignment 5 = (3,1)_{-1/3} + (1,2)_{+1/2}, so 5bar holds d^c and the lepton doublet, and 10 = (3,2)_{1/6} + (3bar,1)_{-2/3} + (1,1)_{+1}.
 */
export function hypercharge(alg: Alg, sub: Sub, r: BranchResult): Frac[] | null {
  if (alg.type !== 'A' || alg.n !== 4 || r.u1 !== 1 || r.components.length !== 2 || sub.roots.length !== 3 || !/remove node 3 of the Dynkin diagram/.test(sub.name)) return null;
  const f = branch(alg, [1, 0, 0, 0], sub), dim = (t: BranchResult['terms'][number]) => t.reps.map((w, i) => Number(dimension(f.components[i].alg, w)));
  const colour = f.terms.find((t) => dim(t).join() === '3,1'), doublet = f.terms.find((t) => dim(t).join() === '1,2');
  if (!colour || !doublet || !colour.charge[0] || doublet.charge[0] * 2 !== -3 * colour.charge[0]) return null;
  const c3 = BigInt(colour.charge[0] * f.chargeScale[0]);
  return r.terms.map((t) => frac(-BigInt(t.charge[0] * r.chargeScale[0]), 3n * c3));
}
function nullspace(M: number[][], n: number): number[][] {
  // rational Gaussian elimination, integer result
  const R = M.map((r) => r.map((x) => [x, 1] as [number, number]));
  const rows = R.length; const piv: number[] = []; let r0 = 0;
  const A = M.map((r) => r.slice());
  for (let c = 0; c < n && r0 < rows; c++) {
    let p = r0; while (p < rows && A[p][c] === 0) p++;
    if (p === rows) continue; [A[r0], A[p]] = [A[p], A[r0]];
    for (let i = 0; i < rows; i++) if (i !== r0 && A[i][c] !== 0) { const f = A[i][c], g = A[r0][c]; A[i] = A[i].map((x, j) => x * g - f * A[r0][j]); const gg = A[i].reduce((a, b) => gcd(a, b), 0) || 1; A[i] = A[i].map((x) => x / gg); }
    piv.push(c); r0++;
  }
  const free = Array.from({ length: n }, (_, i) => i).filter((c) => !piv.includes(c)); const out: number[][] = [];
  for (const f of free) {
    const x = new Array(n).fill(0); let L = 1; const vals: [number, number][] = new Array(n).fill(null).map(() => [0, 1] as [number, number]);
    vals[f] = [1, 1];
    piv.forEach((pc, ri) => { // A[ri][pc] x_pc + A[ri][f] x_f = 0
      const num = -A[ri][f], den = A[ri][pc]; const g = gcd(num, den) || 1; vals[pc] = [(den < 0 ? -num : num) / g, Math.abs(den) / g];
    });
    for (const v of vals) L = (L * v[1]) / gcd(L, v[1]);
    for (let i = 0; i < n; i++) x[i] = (vals[i][0] * L) / vals[i][1];
    const g = x.reduce((a, b) => gcd(a, b), 0) || 1; const y = x.map((v) => v / g); const first = y.find((v) => v !== 0); out.push(first && first < 0 ? y.map((v) => -v) : y);
  }
  return out;
}
/** The principal SU(2): J3 label of a weight is sum_i lambda_i c_i with c = 2 rho^vee. Returns the SU(2) decomposition. */
export function principalSU2(alg: Alg, lam: number[]): Decomp {
  const t = twoRhoVee(alg).map(Math.round), a1 = makeAlgebra('A', 1);
  const ms = new Map<string, bigint>();
  for (const { w, mult } of allWeights(alg, lam, 40000)) { const k = String(w.reduce((a, x, i) => a + x * t[i], 0)); ms.set(k, (ms.get(k) ?? 0n) + mult); }
  return peel(a1, ms);
}

// ---------- presets ----------
export const LIE_PRESETS = [
  { name: 'SU(3): 3 x 3-bar = 8 + 1 (quarks and mesons)', alg: 'SU(3)', reps: '3 x 3bar' },
  { name: 'SU(3): 8 x 8 (the eightfold way)', alg: 'SU(3)', reps: '8 x 8' },
  { name: 'SU(5): 5 x 10 (grand unification)', alg: 'SU(5)', reps: '5bar x 10' },
  { name: 'SO(10): 16 x 16 (spinors)', alg: 'SO(10)', reps: '16 x 16' },
  { name: 'E6: 27 x 27-bar', alg: 'E6', reps: '27 x 27bar' },
  { name: 'E8: the adjoint, 248', alg: 'E8', reps: '248' },
  { name: 'G2: 7 x 7', alg: 'G2', reps: '7 x 7' },
  { name: 'Sp(4): 4 x 4 x 4', alg: 'Sp(4)', reps: '4 x 4 x 4' },
];
