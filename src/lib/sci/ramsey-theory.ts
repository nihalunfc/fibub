// Ramsey theory: two-colourings of complete graphs, the game of Sim, Paley graph, Schur and van der Waerden colourings. Plain TypeScript, no DOM (#T1808).
export type Col = number[][]; // col[i][j] = 0 (none), 1 (red) or 2 (blue), symmetric
export const emptyCol = (n: number): Col => Array.from({ length: n }, () => new Array(n).fill(0));
export const setEdge = (c: Col, i: number, j: number, v: number) => { c[i][j] = v; c[j][i] = v; };
export const edgeList = (n: number): [number, number][] => { const e: [number, number][] = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) e.push([i, j]); return e; };
export const binom = (n: number, k: number) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };

/** Colour edge {i,j} red when the circular distance is in `reds`, blue otherwise (circulant colourings). */
export function circulant(n: number, reds: number[]): Col {
  const c = emptyCol(n); for (const [i, j] of edgeList(n)) { const d = Math.min(j - i, n - (j - i)); setEdge(c, i, j, reds.includes(d) ? 1 : 2); } return c;
}
export const pentagon = () => circulant(5, [1]);
/** Paley graph on a prime p = 1 (mod 4): red when the difference is a nonzero square mod p. */
export function paley(p: number): Col {
  const sq = new Set<number>(); for (let x = 1; x < p; x++) sq.add((x * x) % p);
  const c = emptyCol(p); for (const [i, j] of edgeList(p)) setEdge(c, i, j, sq.has(j - i) ? 1 : 2); return c;
}

/** All k-subsets of vertices whose edges are all the colour `colour` (limit stops early). */
export function monoCliques(c: Col, k: number, colour: number, limit = 100000): number[][] {
  const n = c.length, out: number[][] = [], cur: number[] = [];
  const rec = (start: number) => {
    if (out.length >= limit) return;
    if (cur.length === k) { out.push(cur.slice()); return; }
    for (let v = start; v < n; v++) { if (cur.every((u) => c[u][v] === colour)) { cur.push(v); rec(v + 1); cur.pop(); } }
  };
  rec(0); return out;
}
export const hasMono = (c: Col, k: number, colour: number) => monoCliques(c, k, colour, 1).length > 0;
/** Goodman 1959: number of monochromatic triangles = C(n,3) - (1/2) sum over vertices of red degree x blue degree (all edges coloured). */
export function goodmanTriangles(c: Col): number {
  const n = c.length; let s = 0; for (let v = 0; v < n; v++) { let r = 0, b = 0; for (let u = 0; u < n; u++) if (u !== v) { if (c[v][u] === 1) r++; else if (c[v][u] === 2) b++; } s += r * b; }
  return binom(n, 3) - s / 2;
}
/** Count 2-colourings of K_n (all 2^C(n,2)) with no mono triangle, by exhaustive search. n <= 6. */
export function countTriangleFree(n: number): number {
  const E = edgeList(n), idx = new Map<string, number>(); E.forEach(([i, j], t) => idx.set(i + ',' + j, t));
  const tris: number[][] = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let d = b + 1; d < n; d++) tris.push([idx.get(a + ',' + b)!, idx.get(a + ',' + d)!, idx.get(b + ',' + d)!]);
  let count = 0; const m = E.length;
  for (let mask = 0; mask < 1 << m; mask++) { let ok = true; for (const [x, y, z] of tris) { const s = ((mask >> x) & 1) + ((mask >> y) & 1) + ((mask >> z) & 1); if (s === 0 || s === 3) { ok = false; break; } } if (ok) count++; }
  return count;
}
/** Smallest number of monochromatic triangles over all 2-colourings of K_n (exhaustive, n <= 7). */
export function minMonoTriangles(n: number): number {
  const E = edgeList(n), idx = new Map<string, number>(); E.forEach(([i, j], t) => idx.set(i + ',' + j, t));
  const tris: number[][] = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let d = b + 1; d < n; d++) tris.push([idx.get(a + ',' + b)!, idx.get(a + ',' + d)!, idx.get(b + ',' + d)!]);
  let best = Infinity; const m = E.length;
  for (let mask = 0; mask < 1 << (m - 1); mask++) { let cnt = 0; for (const [x, y, z] of tris) { const s = ((mask >> x) & 1) + ((mask >> y) & 1) + ((mask >> z) & 1); if (s === 0 || s === 3) cnt++; } if (cnt < best) best = cnt; }
  return best;
}

// ---- the game of Sim: 6 points, players take turns colouring an uncoloured edge with their own colour; completing a triangle of your own colour loses ----
const SE = edgeList(6), SI = new Map<string, number>(); SE.forEach(([i, j], t) => SI.set(i + ',' + j, t));
const STRI: number[][] = []; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let d = b + 1; d < 6; d++) STRI.push([SI.get(a + ',' + b)!, SI.get(a + ',' + d)!, SI.get(b + ',' + d)!]);
const SEDGE_TRIS: number[][] = SE.map((_, e) => STRI.filter((t) => t.includes(e)).map((t) => (1 << t[0]) | (1 << t[1]) | (1 << t[2])));
export const simEdges = SE; export const simTriangles = STRI;
const POW3 = Array.from({ length: 16 }, (_, i) => 3 ** i);
let simMemo: Int8Array | null = null;
/** Does adding edge e to player's mask complete a triangle in their colour? */
export const simLoses = (mask: number, e: number) => { const m = mask | (1 << e); return SEDGE_TRIS[e].some((t) => (m & t) === t); };
function simKey(a: number, b: number) { let k = 0; for (let i = 0; i < 15; i++) k += (((a >> i) & 1) + 2 * ((b >> i) & 1)) * POW3[i]; return k; }
/** true when the player to move (owning mask `me`, the other owning `opp`) wins with perfect play. */
export function simWins(me: number, opp: number): boolean {
  if (!simMemo) simMemo = new Int8Array(POW3[15]);
  const key = simKey(me, opp), hit = simMemo[key]; if (hit) return hit === 1;
  let win = false; const used = me | opp;
  for (let e = 0; e < 15 && !win; e++) if (!(used >> e & 1) && !simLoses(me, e) && !simWins(opp, me | (1 << e))) win = true;
  simMemo[key] = win ? 1 : 2; return win;
}
/** A best move for the player to move: a winning one if there is one, else a non-losing one that keeps the game going longest (tie: first). Returns -1 when every move completes a triangle. */
export function simBestMove(me: number, opp: number): { edge: number; wins: boolean } {
  const used = me | opp; let fallback = -1;
  for (let e = 0; e < 15; e++) if (!(used >> e & 1) && !simLoses(me, e)) { if (!simWins(opp, me | (1 << e))) return { edge: e, wins: true }; if (fallback < 0) fallback = e; }
  if (fallback >= 0) return { edge: fallback, wins: false };
  for (let e = 0; e < 15; e++) if (!(used >> e & 1)) return { edge: e, wins: false };
  return { edge: -1, wins: false };
}

// ---- Schur and van der Waerden colourings by backtracking ----
/** A colouring of 1..n with k colours and no monochromatic x + y = z (x = y allowed). Returns the colouring (index 0 = number 1), null if none exists, or 'limit' when the search budget ran out. */
export function schurColouring(n: number, k: number, budget = 1.5e7): number[] | null | 'limit' {
  const col = new Array(n + 1).fill(-1); let nodes = 0;
  const rec = (x: number, used: number): boolean => {
    if (x > n) return true; if (++nodes > budget) throw new Error('limit');
    for (let c = 0; c < Math.min(k, used + 1); c++) { if (!schurOk(col, x, c, n)) continue; col[x] = c; if (rec(x + 1, Math.max(used, c + 1))) return true; col[x] = -1; }
    return false;
  };
  try { return rec(1, 0) ? col.slice(1) : null; } catch { return 'limit'; }
}
function schurOk(col: number[], x: number, c: number, n: number): boolean {
  // x joins class c: check x = a + b, x + a = b (a, b already coloured c), and 2x ... x + x = 2x (later numbers are not yet coloured)
  for (let a = 1; a < x; a++) if (col[a] === c) { if (col[x - a] === c && x - a >= 1) return false; if (a * 2 === x) return false; }
  void n; return true;
}
export const hasAP = (col: number[], len: number): number[] | null => {
  const n = col.length; for (let a = 0; a < n; a++) for (let d = 1; a + (len - 1) * d < n; d++) { let ok = true; for (let t = 1; t < len; t++) if (col[a + t * d] !== col[a]) { ok = false; break; } if (ok) return Array.from({ length: len }, (_, t) => a + t * d); } return null;
};
/** A colouring of 1..n with r colours and no monochromatic len-term arithmetic progression. null = none exists, 'limit' = budget ran out. */
export function vdwColouring(n: number, r: number, len: number, budget = 1.5e7): number[] | null | 'limit' {
  const col = new Array(n).fill(-1); let nodes = 0;
  const ok = (x: number, c: number) => { for (let d = 1; x - (len - 1) * d >= 0; d++) { let m = true; for (let t = 1; t < len; t++) if (col[x - t * d] !== c) { m = false; break; } if (m) return false; } return true; };
  const rec = (x: number, used: number): boolean => {
    if (x === n) return true; if (++nodes > budget) throw new Error('limit');
    for (let c = 0; c < Math.min(r, used + 1); c++) { if (!ok(x, c)) continue; col[x] = c; if (rec(x + 1, Math.max(used, c + 1))) return true; col[x] = -1; }
    return false;
  };
  try { return rec(0, 0) ? col.slice() : null; } catch { return 'limit'; }
}
/** Check a Schur colouring: no x + y = z (x = y allowed) inside one colour. */
export function schurValid(col: number[]): boolean { const n = col.length; for (let x = 1; x <= n; x++) for (let y = x; x + y <= n; y++) if (col[x - 1] === col[y - 1] && col[x - 1] === col[x + y - 1]) return false; return true; }

// ---- pigeonhole and Erdos-Szekeres ----
export const pigeonhole = (items: number, boxes: number) => Math.ceil(items / boxes);
/** Longest increasing and decreasing subsequence lengths (distinct values). */
export function lisLds(a: number[]): { inc: number[]; dec: number[] } {
  const best = (cmp: (x: number, y: number) => boolean) => { const len = a.map(() => 1), prev = a.map(() => -1); let bi = 0; a.forEach((v, i) => { for (let j = 0; j < i; j++) if (cmp(a[j], v) && len[j] + 1 > len[i]) { len[i] = len[j] + 1; prev[i] = j; } if (len[i] > len[bi]) bi = i; }); const out: number[] = []; for (let i = bi; i >= 0 && a.length; i = prev[i]) out.unshift(a[i]); return out; };
  return { inc: best((x, y) => x < y), dec: best((x, y) => x > y) };
}

/** Known Ramsey numbers R(s,t): exact values or bounds, from Radziszowski's dynamic survey "Small Ramsey Numbers" (Electronic Journal of Combinatorics, DS1). */
export const RAMSEY_TABLE: { s: number; t: number; lo: number; hi: number }[] = [
  { s: 3, t: 3, lo: 6, hi: 6 }, { s: 3, t: 4, lo: 9, hi: 9 }, { s: 3, t: 5, lo: 14, hi: 14 }, { s: 3, t: 6, lo: 18, hi: 18 }, { s: 3, t: 7, lo: 23, hi: 23 }, { s: 3, t: 8, lo: 28, hi: 28 }, { s: 3, t: 9, lo: 36, hi: 36 }, { s: 3, t: 10, lo: 40, hi: 41 },
  { s: 4, t: 4, lo: 18, hi: 18 }, { s: 4, t: 5, lo: 25, hi: 25 }, { s: 4, t: 6, lo: 36, hi: 40 },
  { s: 5, t: 5, lo: 43, hi: 46 }, { s: 5, t: 6, lo: 59, hi: 85 }, { s: 6, t: 6, lo: 102, hi: 160 },
];
/** Erdos-Szekeres upper bound R(s,t) <= C(s+t-2, s-1). */
export const erdosSzekeres = (s: number, t: number) => binom(s + t - 2, s - 1);
/** Number of 2-colourings of the edges of K_n, as 2^C(n,2) in scientific notation. */
export function colouringsCount(n: number): { digits: number; text: string } { const e = binom(n, 2), l = e * Math.log10(2), d = Math.floor(l); return { digits: d + 1, text: `${(10 ** (l - d)).toFixed(2)} × 10^${d}` }; }
