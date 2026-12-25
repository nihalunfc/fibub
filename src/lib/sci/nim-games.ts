// Nim, Sprague-Grundy values, subtraction games, Wythoff's game and octal games (Kayles, Dawson's Kayles). Plain TypeScript, no DOM (#T1807).
export const nimSum = (h: number[]) => h.reduce((a, b) => a ^ b, 0);
export const bin = (x: number, w = 0) => x.toString(2).padStart(w, '0');
export const PHI = (1 + Math.sqrt(5)) / 2;

export type Move = { heap: number; take: number; leaves: number[] };
const leave = (h: number[], i: number, take: number) => h.map((x, j) => (j === i ? x - take : x));

/** Normal play (last stone wins): move to nim-sum 0. */
export function normalMove(h: number[]): Move | null {
  const x = nimSum(h); if (x === 0) return null;
  for (let i = 0; i < h.length; i++) if ((h[i] ^ x) < h[i]) { const take = h[i] - (h[i] ^ x); return { heap: i, take, leaves: leave(h, i, take) }; }
  return null;
}
/** Misere play (last stone loses): play like normal Nim until only heaps of size 0 or 1 would remain, then leave an odd number of 1s. */
export function misereMove(h: number[]): Move | null {
  const big = h.filter((x) => x > 1).length, ones = h.filter((x) => x === 1).length;
  if (big >= 2) return normalMove(h);
  if (big === 1) { const i = h.findIndex((x) => x > 1), want = ones % 2 === 0 ? 1 : 0; return { heap: i, take: h[i] - want, leaves: leave(h, i, h[i] - want) }; }
  if (ones % 2 === 1) return null; // odd number of single stones: the player to move loses
  if (ones === 0) return null; // nothing left: the player who just moved took the last stone and lost
  const i = h.findIndex((x) => x === 1); return { heap: i, take: 1, leaves: leave(h, i, 1) };
}
/** 'N' if the player to move wins with best play, 'P' if the player who just moved wins. */
export function classify(h: number[], misere: boolean): 'N' | 'P' {
  if (h.every((x) => x === 0)) return misere ? 'N' : 'P';
  return (misere ? misereMove(h) : normalMove(h)) ? 'N' : 'P';
}
/** All moves, for a computer opponent and for brute-force checks. */
export function allMoves(h: number[]): Move[] { const m: Move[] = []; h.forEach((x, i) => { for (let t = 1; t <= x; t++) m.push({ heap: i, take: t, leaves: leave(h, i, t) }); }); return m; }
/** Slow exact solver used only to check the formulas. */
export function bruteWins(h: number[], misere: boolean, memo = new Map<string, boolean>()): boolean {
  const key = [...h].sort((a, b) => a - b).join(','); const hit = memo.get(key); if (hit !== undefined) return hit;
  let r: boolean;
  if (h.every((x) => x === 0)) r = misere; else r = allMoves(h).some((m) => !bruteWins(m.leaves, misere, memo));
  memo.set(key, r); return r;
}

export const mex = (xs: Iterable<number>) => { const s = new Set(xs); let m = 0; while (s.has(m)) m++; return m; };

/** Grundy values 0..N of a subtraction game where you may take any amount from the set. */
export function subtractionGrundy(S: number[], N: number): number[] {
  const g: number[] = [];
  for (let n = 0; n <= N; n++) g.push(mex(S.filter((s) => s <= n).map((s) => g[n - s])));
  return g;
}
/** Kayles: knock down 1 or 2 adjacent pins from a row; a row of n splits into two rows. */
export function kaylesGrundy(N: number): number[] {
  const g = [0]; for (let n = 1; n <= N; n++) { const s = new Set<number>(); for (let a = 0; a <= n - 1; a++) s.add(g[a] ^ g[n - 1 - a]); for (let a = 0; a <= n - 2; a++) s.add(g[a] ^ g[n - 2 - a]); g.push(mex(s)); }
  return g;
}
/** Dawson's Kayles: knock down exactly 2 adjacent pins (octal game 0.07). */
export function dawsonGrundy(N: number): number[] {
  const g = [0]; for (let n = 1; n <= N; n++) { const s = new Set<number>(); for (let a = 0; a <= n - 2; a++) s.add(g[a] ^ g[n - 2 - a]); g.push(mex(s)); }
  return g;
}
/** Smallest eventual period of a sequence: from `pre` on, g[i] = g[i + period], with at least two full periods and a quarter of the data in the repeating part. */
export function findPeriod(g: number[]): { pre: number; period: number } | null {
  const N = g.length;
  for (let p = 1; p * 2 <= N; p++) {
    let last = -1; for (let i = N - 1 - p; i >= 0; i--) if (g[i] !== g[i + p]) { last = i; break; }
    const pre = last + 1; if (N - pre >= 2 * p && N - pre >= N / 4) return { pre, period: p };
  }
  return null;
}

// ---- Wythoff's game: a queen moves toward the corner (left, down or diagonally down-left); whoever reaches (0,0) wins ----
/** Cold (P) positions (a_k, b_k) built by the mex rule: a_k is the smallest number not used yet, b_k = a_k + k. */
export function wythoffPairs(limit: number): [number, number][] {
  const used = new Set<number>(), out: [number, number][] = []; let a = 0;
  for (let k = 0; ; k++) { while (used.has(a)) a++; const b = a + k; if (a > limit) break; out.push([a, b]); used.add(a); used.add(b); }
  return out;
}
export const wythoffClosed = (k: number): [number, number] => [Math.floor(k * PHI), Math.floor(k * PHI * PHI)];
export function wythoffCold(limit: number): Set<number> { const s = new Set<number>(); for (const [a, b] of wythoffPairs(limit)) { s.add(a * 100003 + b); s.add(b * 100003 + a); } return s; }
export const isWythoffCold = (x: number, y: number, cold: Set<number>) => cold.has(x * 100003 + y);
/** A move to a cold position, or null when (x, y) is cold. */
export function wythoffMove(x: number, y: number, cold: Set<number>): [number, number] | null {
  if (isWythoffCold(x, y, cold)) return null;
  for (let a = 0; a < x; a++) if (isWythoffCold(a, y, cold)) return [a, y];
  for (let b = 0; b < y; b++) if (isWythoffCold(x, b, cold)) return [x, b];
  for (let t = 1; t <= Math.min(x, y); t++) if (isWythoffCold(x - t, y - t, cold)) return [x - t, y - t];
  return null;
}

// ---- sums of games ----
export type Part = { kind: 'nim' | 'kayles' | 'dawson' | 'northcott' | 'sub'; size: number; set?: number[] };
export function parseSum(text: string): { ok: true; parts: Part[] } | { ok: false; error: string } {
  const parts: Part[] = [];
  for (const raw of text.split(/\n|;/).map((s) => s.trim()).filter(Boolean)) {
    const m = raw.toLowerCase().match(/^(nim|kayles|dawson|northcott|sub)\s*(?:\(([\d,\s]+)\))?\s*[: ]?\s*(\d+)$/);
    if (!m) return { ok: false, error: `Could not read "${raw}". Write for example: nim 5, kayles 7, dawson 9, northcott 6 or sub(1,3,4) 12, one per line.` };
    const size = +m[3]; if (size > 2000) return { ok: false, error: 'Sizes up to 2000 are allowed.' };
    if (m[1] === 'sub') { const set = (m[2] ?? '').split(/[,\s]+/).filter(Boolean).map(Number); if (!set.length || set.some((s) => s < 1 || s > 2000)) return { ok: false, error: 'A subtraction game needs a set of amounts, for example sub(1,3,4) 12.' }; parts.push({ kind: 'sub', size, set }); }
    else parts.push({ kind: m[1] as Part['kind'], size });
  }
  if (!parts.length) return { ok: false, error: 'Type at least one game, for example nim 5.' };
  if (parts.length > 12) return { ok: false, error: 'Up to 12 games in one sum.' };
  return { ok: true, parts };
}
export function partGrundy(p: Part): number {
  if (p.kind === 'nim' || p.kind === 'northcott') return p.size; // Northcott's game on a row with gap g is Nim on a heap of g
  if (p.kind === 'kayles') return kaylesGrundy(p.size)[p.size];
  if (p.kind === 'dawson') return dawsonGrundy(p.size)[p.size];
  return subtractionGrundy(p.set!, p.size)[p.size];
}
