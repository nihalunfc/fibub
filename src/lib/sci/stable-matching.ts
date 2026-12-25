// Stable matching: Gale-Shapley deferred acceptance, blocking pairs, the lattice of stable matchings,
// hospitals and residents, stable roommates, ties. Plain TypeScript, no DOM.

export type Step = { p: number; r: number; result: 'hold' | 'reject' | 'bump'; bumped?: number };
export type GS = { match: number[]; holds: number[][]; steps: Step[]; proposals: number };

/** rankOf(list, size): position of each item in a strict preference list (Infinity if absent). */
export function rankOf(list: number[], size: number): number[] { const r = new Array(size).fill(Infinity); list.forEach((x, i) => { r[x] = i; }); return r; }

/** Deferred acceptance. pp[p] = receivers best first, rr[r] = proposers best first, cap[r] = seats (default 1). Lowest-numbered free proposer proposes next. */
export function galeShapley(pp: number[][], rr: number[][], cap?: number[]): GS {
  const np = pp.length, nr = rr.length, c = cap ?? new Array(nr).fill(1);
  const rk = rr.map((l) => rankOf(l, np));
  const next = new Array(np).fill(0), match = new Array(np).fill(-1), holds: number[][] = Array.from({ length: nr }, () => []);
  const free: number[] = Array.from({ length: np }, (_, i) => i).reverse();
  const steps: Step[] = []; let proposals = 0;
  while (free.length) {
    const p = free.pop()!;
    if (next[p] >= pp[p].length) continue; // exhausted the list: stays unmatched
    const r = pp[p][next[p]++]; proposals++;
    if (!(rk[r][p] < Infinity)) { steps.push({ p, r, result: 'reject' }); free.push(p); continue; } // r does not list p
    if (holds[r].length < c[r]) { holds[r].push(p); match[p] = r; steps.push({ p, r, result: 'hold' }); continue; }
    let worst = holds[r][0]; for (const h of holds[r]) if (rk[r][h] > rk[r][worst]) worst = h;
    if (c[r] > 0 && rk[r][p] < rk[r][worst]) { holds[r][holds[r].indexOf(worst)] = p; match[p] = r; match[worst] = -1; steps.push({ p, r, result: 'bump', bumped: worst }); free.push(worst); }
    else { steps.push({ p, r, result: 'reject' }); free.push(p); }
  }
  return { match, holds, steps, proposals };
}

export type Kind = 'weak' | 'strong' | 'super';
/** Blocking pairs. rp[p][r] and rr[r][p] are rank numbers (lower is better; equal = tied; Infinity = not acceptable). */
export function blocking(rp: number[][], rrk: number[][], match: number[], cap?: number[], kind: Kind = 'weak'): [number, number][] {
  const np = rp.length, nr = rrk.length, c = cap ?? new Array(nr).fill(1), out: [number, number][] = [];
  const worst = new Array(nr).fill(-Infinity), cnt = new Array(nr).fill(0);
  for (let p = 0; p < np; p++) if (match[p] >= 0) { cnt[match[p]]++; worst[match[p]] = Math.max(worst[match[p]], rrk[match[p]][p]); }
  for (let p = 0; p < np; p++) for (let r = 0; r < nr; r++) {
    if (match[p] === r || !(rp[p][r] < Infinity) || !(rrk[r][p] < Infinity)) continue;
    const mine = match[p] >= 0 ? rp[p][match[p]] : Infinity, theirs = cnt[r] < c[r] ? Infinity : worst[r];
    const ps = rp[p][r] < mine, pw = rp[p][r] <= mine, rs = rrk[r][p] < theirs, rw = rrk[r][p] <= theirs;
    if (c[r] === 0) continue;
    const bad = kind === 'weak' ? ps && rs : kind === 'strong' ? (ps && rw) || (pw && rs) : pw && rw;
    if (bad) out.push([p, r]);
  }
  return out;
}
export const strictRanks = (lists: number[][], size: number) => lists.map((l) => rankOf(l, size));

/** All stable matchings of a square one-to-one instance by search (n <= 8). */
export function allStable(pp: number[][], rr: number[][]): number[][] {
  const n = pp.length, rp = strictRanks(pp, n), rrk = strictRanks(rr, n), out: number[][] = [], used = new Array(n).fill(false), cur = new Array(n).fill(-1);
  const rec = (p: number) => {
    if (p === n) { if (!blocking(rp, rrk, cur).length) out.push(cur.slice()); return; }
    for (let r = 0; r < n; r++) if (!used[r]) { used[r] = true; cur[p] = r; rec(p + 1); used[r] = false; }
  };
  rec(0); return out;
}
/** Cover relations of the proposer-preference lattice: [i, j] means matching j is the next one up (worse for proposers, better for receivers). */
export function lattice(pp: number[][], stable: number[][]) {
  const n = pp.length, rp = strictRanks(pp, n), k = stable.length;
  const le = (a: number[], b: number[]) => { for (let p = 0; p < n; p++) if (rp[p][a[p]] > rp[p][b[p]]) return false; return true; }; // a at least as good for proposers
  const lt = (i: number, j: number) => i !== j && le(stable[i], stable[j]);
  const covers: [number, number][] = [];
  for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) if (lt(i, j)) { let between = false; for (let m = 0; m < k && !between; m++) if (m !== i && m !== j && lt(i, m) && lt(m, j)) between = true; if (!between) covers.push([i, j]); }
  const cost = stable.map((m) => m.reduce((s, r, p) => s + rp[p][r], 0));
  return { covers, cost };
}
function permutations(n: number): number[][] { const out: number[][] = [], a = Array.from({ length: n }, (_, i) => i); const rec = (k: number) => { if (k === n) { out.push(a.slice()); return; } for (let i = k; i < n; i++) { [a[k], a[i]] = [a[i], a[k]]; rec(k + 1); [a[k], a[i]] = [a[i], a[k]]; } }; rec(0); return out; }
/** Can anybody on one side do better by reporting a false list to proposer-proposing deferred acceptance? Tries every ordering (n <= 7). */
export function lieSearch(pp: number[][], rr: number[][], side: 'proposer' | 'receiver', who: number) {
  const n = pp.length, trueRank = side === 'proposer' ? rankOf(pp[who], n) : rankOf(rr[who], n);
  const base = galeShapley(pp, rr).match;
  const partner = (m: number[]) => (side === 'proposer' ? m[who] : m.indexOf(who));
  const honest = partner(base), honestRank = honest < 0 ? Infinity : trueRank[honest];
  let bestRank = honestRank, bestList: number[] | null = null;
  for (const perm of permutations(n)) {
    const l = perm.slice();
    const m = side === 'proposer' ? galeShapley(pp.map((x, i) => (i === who ? l : x)), rr).match : galeShapley(pp, rr.map((x, i) => (i === who ? l : x))).match;
    const pt = partner(m), rk = pt < 0 ? Infinity : trueRank[pt];
    if (rk < bestRank) { bestRank = rk; bestList = l; }
  }
  return { honest, honestRank, bestRank, bestList, gain: bestList !== null };
}

/** Stable roommates by search: preference lists over the other people. Returns every stable perfect matching (n even, n <= 12). */
export function roommates(pref: number[][]) {
  const n = pref.length, rk = pref.map((l, i) => { const r = new Array(n).fill(Infinity); l.forEach((x, k) => { r[x] = k; }); r[i] = Infinity; return r; });
  const stable: number[][] = [], all: number[][] = [], m = new Array(n).fill(-1);
  const blockers = (mm: number[]) => { const o: [number, number][] = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (mm[a] !== b && rk[a][b] < rk[a][mm[a]] && rk[b][a] < rk[b][mm[b]]) o.push([a, b]); return o; };
  const rec = () => {
    let a = m.indexOf(-1); if (a < 0) { const c = m.slice(); all.push(c); if (!blockers(c).length) stable.push(c); return; }
    for (let b = a + 1; b < n; b++) if (m[b] < 0) { m[a] = b; m[b] = a; rec(); m[a] = -1; m[b] = -1; }
  };
  if (n % 2 === 0) rec();
  return { stable, all, blockers };
}

/** Deterministic random generator (mulberry32). */
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function shuffled(n: number, rnd: () => number): number[] { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export function randomInstance(np: number, nr: number, seed: number) { const rnd = rng(seed); return { pp: Array.from({ length: np }, () => shuffled(nr, rnd)), rr: Array.from({ length: nr }, () => shuffled(np, rnd)) }; }
export function randomRoommates(n: number, seed: number) { const rnd = rng(seed); return Array.from({ length: n }, (_, i) => shuffled(n, rnd).filter((x) => x !== i)); }
