// Catalan objects: Dyck paths, balanced brackets, binary trees, triangulations, handshakes, mountain ranges. Pure maths, no DOM.
export function binom(n: number, k: number): bigint { if (k < 0 || k > n) return 0n; k = Math.min(k, n - k); let r = 1n; for (let i = 1; i <= k; i++) r = (r * BigInt(n - k + i)) / BigInt(i); return r; }
/** C_n = (2n choose n) / (n + 1) */
export const catalan = (n: number): bigint => binom(2 * n, n) / BigInt(n + 1);
/** C_{n} from the recurrence C_{m+1} = sum C_i C_{m-i}; returns the terms of the last step */
export function recurrence(n: number): { sequence: bigint[]; terms: bigint[] } {
  const c: bigint[] = [1n]; for (let m = 0; m < n; m++) { let s = 0n; for (let i = 0; i <= m; i++) s += c[i] * c[m - i]; c.push(s); }
  const terms: bigint[] = []; for (let i = 0; i < n; i++) terms.push(c[i] * c[n - 1 - i]);
  return { sequence: c, terms };
}
export const approx = (n: number) => Math.pow(4, n) / (Math.pow(n, 1.5) * Math.sqrt(Math.PI));
/** exact / approximation, written as a Number even when C_n is huge */
export function ratio(n: number): number { const e = Number(catalan(n)); return Number.isFinite(e) ? e / approx(n) : NaN; }
/** classical expansion: 1 - 9/(8n) + 145/(128 n^2) - ... */
export const ratioSeries = (n: number) => 1 - 9 / (8 * n) + 145 / (128 * n * n);
/** ballot problem: a votes for A, b for B (a >= b). Orders where A is always strictly ahead / never behind. */
export const ballotAhead = (a: number, b: number): bigint => (a > b ? (binom(a + b, a) * BigInt(a - b)) / BigInt(a + b) : 0n);
export const ballotLevel = (a: number, b: number): bigint => (a >= b ? (binom(a + b, b) * BigInt(a - b + 1)) / BigInt(a + 1) : 0n);

/** all Dyck words of semilength n, as strings of U and D, in alphabetical order (U before D). Only for n <= 12. */
export function dyckAll(n: number): string[] {
  const out: string[] = [];
  const go = (s: string, u: number, d: number) => { if (u === n && d === n) { out.push(s); return; } if (u < n) go(s + 'U', u + 1, d); if (d < u) go(s + 'D', u, d + 1); };
  go('', 0, 0); return out;
}
export function isDyck(w: string): boolean { let h = 0; for (const ch of w) { h += ch === 'U' ? 1 : ch === 'D' ? -1 : 99; if (h < 0) return false; } return h === 0; }
/** a uniformly random Dyck word (cycle lemma: a random arrangement of n+1 downs and n ups has exactly one rotation that works) */
export function randomDyck(n: number, seed: number): string {
  let s = seed >>> 0; const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const a: number[] = []; for (let i = 0; i < n; i++) a.push(1); for (let i = 0; i <= n; i++) a.push(-1);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  let h = 0, min = 0, at = 0; for (let i = 0; i < a.length; i++) { h += a[i]; if (h < min) { min = h; at = i + 1; } }
  // the first position of the lowest point: the rotation after it never goes below its start; drop the final down step
  const r = a.slice(at).concat(a.slice(0, at)); r.pop();
  return r.map((v) => (v > 0 ? 'U' : 'D')).join('');
}

export type Pair = { open: number; close: number };
/** matching pairs of brackets, numbered 0.. in the order their U steps appear */
export function pairs(w: string): Pair[] {
  const st: number[] = [], out: Pair[] = []; const idx: number[] = [];
  for (let i = 0; i < w.length; i++) { if (w[i] === 'U') { idx[i] = out.length; out.push({ open: i, close: -1 }); st.push(i); } else { const o = st.pop() as number; out[idx[o]].close = i; } }
  return out;
}
export const brackets = (w: string) => w.replace(/U/g, '(').replace(/D/g, ')');

/** binary tree from U A D B -> node (left A, right B). Node k is pair k; arrays hold child numbers or -1. */
export type Tree = { left: number[]; right: number[]; root: number; size: number };
export function tree(w: string): Tree {
  const P = pairs(w), left = P.map(() => -1), right = P.map(() => -1), byOpen = new Map(P.map((p, k) => [p.open, k]));
  P.forEach((p, k) => { if (p.close > p.open + 1) left[k] = byOpen.get(p.open + 1) as number; if (p.close + 1 < w.length && w[p.close + 1] === 'U') right[k] = byOpen.get(p.close + 1) as number; });
  return { left, right, root: P.length ? 0 : -1, size: P.length };
}
export function treeLayout(t: Tree): { x: number[]; y: number[] } {
  const x = new Array(t.size).fill(0), y = new Array(t.size).fill(0); let c = 0;
  const go = (k: number, d: number) => { if (k < 0) return; go(t.left[k], d + 1); x[k] = c++; y[k] = d; go(t.right[k], d + 1); };
  const stack: number[] = []; void stack; go(t.root, 0); return { x, y };
}
/** triangulation of the (n+2)-gon with vertices 0..n+1 and base edge (0, n+1). Triangle k belongs to node k. */
export type Tri = { a: number; b: number; c: number };
export function triangulation(t: Tree): Tri[] {
  const out: Tri[] = new Array(t.size);
  const sz = (k: number): number => (k < 0 ? 0 : 1 + sz(t.left[k]) + sz(t.right[k]));
  const go = (k: number, i: number, j: number) => { if (k < 0) return; const kk = i + sz(t.left[k]) + 1; out[k] = { a: i, b: kk, c: j }; go(t.left[k], i, kk); go(t.right[k], kk, j); };
  go(t.root, 0, t.size + 1); return out;
}
/** the diagonals (not sides) of that triangulation */
export function diagonals(tris: Tri[], n: number): [number, number][] {
  const set = new Set<string>(), out: [number, number][] = []; const m = n + 2;
  for (const t of tris) for (const [u, v] of [[t.a, t.b], [t.b, t.c], [t.a, t.c]]) { const side = v - u === 1 || (u === 0 && v === m - 1); if (!side) { const k = u + ',' + v; if (!set.has(k)) { set.add(k); out.push([u, v]); } } }
  return out;
}
/** check that the triangles tile the polygon: n triangles, all different, every edge shared by at most two */
export function validTriangulation(tris: Tri[], n: number): boolean {
  if (tris.length !== n) return false; const edge = new Map<string, number>();
  for (const t of tris) { if (!(t.a < t.b && t.b < t.c)) return false; for (const [u, v] of [[t.a, t.b], [t.b, t.c], [t.a, t.c]]) edge.set(u + ',' + v, (edge.get(u + ',' + v) || 0) + 1); }
  const m = n + 2; for (const [k, v] of edge) { const [u, w] = k.split(',').map(Number); const side = w - u === 1 || (u === 0 && w === m - 1); if (side ? v !== 1 : v !== 2) return false; }
  return true;
}
/** non-crossing handshakes: 2n people on a circle, chords between matched positions */
export const chords = (w: string): [number, number][] => pairs(w).map((p) => [p.open, p.close]);
export function noCrossing(ch: [number, number][]): boolean { for (const [a, b] of ch) for (const [c, d] of ch) if (a < c && c < b && b < d) return false; return true; }
/** heights of the mountain range: peaks, valleys and the highest point */
export function heights(w: string): number[] { const h = [0]; for (const ch of w) h.push(h[h.length - 1] + (ch === 'U' ? 1 : -1)); return h; }
export const peaks = (w: string): number => (w.match(/UD/g) || []).length;
/** counts per number of peaks: Narayana numbers N(n, k) = (1/n) C(n, k) C(n, k-1) */
export const narayana = (n: number, k: number): bigint => (binom(n, k) * binom(n, k - 1)) / BigInt(n);
