// Fair division: cake cutting on [0,1], indivisible goods, adjusted winner, fair rent. Plain TypeScript, no DOM.

// ---------- cake ----------
/** A person's value density: K equal cells, each holding the share of the person's value in that cell (they add up to 1). */
export type Dens = number[];
export function normalise(raw: number[]): Dens | null {
  const c = raw.map((x) => (Number.isFinite(x) && x > 0 ? x : 0)), s = c.reduce((a, b) => a + b, 0);
  return s > 0 ? c.map((x) => x / s) : null;
}
/** Value of the stretch [a, b] of the cake. */
export function val(d: Dens, a: number, b: number): number {
  if (b <= a) return 0; const K = d.length; let s = 0;
  for (let c = Math.max(0, Math.floor(a * K)); c < K && c / K < b; c++) { const lo = Math.max(a, c / K), hi = Math.min(b, (c + 1) / K); if (hi > lo) s += d[c] * (hi - lo) * K; }
  return s;
}
/** The point x >= from where the value of [from, x] reaches target (1 if it never does). */
export function cutAt(d: Dens, from: number, target: number): number {
  const K = d.length; let acc = 0;
  for (let c = Math.max(0, Math.floor(from * K + 1e-12)); c < K; c++) {
    const lo = Math.max(from, c / K), hi = (c + 1) / K, v = d[c] * (hi - lo) * K;
    if (v > 0 && acc + v >= target - 1e-15) return lo + (target - acc) / (d[c] * K);
    acc += v;
  }
  return 1;
}
export type Piece = { owner: number; a: number; b: number };
export type Result = { pieces: Piece[]; log: string[]; cuts: number[] };

export function divideAndChoose(d: Dens[], names: string[]): Result {
  const x = cutAt(d[0], 0, 0.5), l = val(d[1], 0, x), r = val(d[1], x, 1), takeLeft = l > r;
  return { cuts: [x], log: [`${names[0]} cuts at ${x.toFixed(3)} so both pieces are worth 1/2 to ${names[0]}.`, `${names[1]} values the left piece at ${l.toFixed(3)} and the right at ${r.toFixed(3)}, so takes the ${takeLeft ? 'left' : 'right'}.`, `${names[0]} gets the ${takeLeft ? 'right' : 'left'} piece.`],
    pieces: takeLeft ? [{ owner: 1, a: 0, b: x }, { owner: 0, a: x, b: 1 }] : [{ owner: 0, a: 0, b: x }, { owner: 1, a: x, b: 1 }] };
}
/** Lone divider for 3 people (Steinhaus 1948): proportional, not always envy-free. */
export function loneDivider(d: Dens[], names: string[]): Result {
  const c1 = cutAt(d[0], 0, 1 / 3), c2 = cutAt(d[0], c1, 1 / 3), P = [[0, c1], [c1, c2], [c2, 1]], third = 1 / 3 - 1e-9;
  const log = [`${names[0]} cuts into three pieces, each worth 1/3 to ${names[0]}: at ${c1.toFixed(3)} and ${c2.toFixed(3)}.`];
  const ok = (i: number) => P.map((p, j) => (val(d[i], p[0], p[1]) >= third ? j : -1)).filter((j) => j >= 0);
  const A1 = ok(1), A2 = ok(2);
  log.push(`${names[1]} would accept pieces ${A1.map((j) => j + 1).join(', ') || 'none'}; ${names[2]} would accept ${A2.map((j) => j + 1).join(', ') || 'none'} (worth at least 1/3).`);
  for (const a of A1) for (const b of A2) if (a !== b) {
    const rest = [0, 1, 2].find((j) => j !== a && j !== b)!;
    log.push(`Give piece ${a + 1} to ${names[1]}, piece ${b + 1} to ${names[2]}, and the last one to ${names[0]}.`);
    return { cuts: [c1, c2], log, pieces: [{ owner: 1, a: P[a][0], b: P[a][1] }, { owner: 2, a: P[b][0], b: P[b][1] }, { owner: 0, a: P[rest][0], b: P[rest][1] }] };
  }
  // both only like the same single piece X: the lone divider takes another, the other two share X plus the third by divide and choose
  const X = A1.length ? A1[0] : (A2.length ? A2[0] : 0), others = [0, 1, 2].filter((j) => j !== X), mine = others[0], other = others[1];
  const lo = Math.min(P[X][0], P[other][0]), merged: [number, number][] = [P[X], P[other]];
  log.push(`Both ${names[1]} and ${names[2]} only like piece ${X + 1}. ${names[0]} keeps piece ${mine + 1}; the other two share the rest by divide and choose.`);
  // the remaining cake is two pieces, maybe not adjacent: cut it in two with the cutter's equal value by walking along both
  const total = merged.reduce((s, m) => s + val(d[1], m[0], m[1]), 0); void lo;
  const walk = (i: number, half: number) => { let acc = 0; for (const m of merged.slice().sort((p, q) => p[0] - q[0])) { const v = val(d[i], m[0], m[1]); if (acc + v >= half) return { at: m, x: cutAt(d[i], m[0], half - acc), rest: merged.filter((z) => z !== m) }; acc += v; } return null; };
  const w = walk(1, total / 2)!, left: Piece[] = [], right: Piece[] = [];
  const sorted = merged.slice().sort((p, q) => p[0] - q[0]);
  for (const m of sorted) { if (m === w.at) { left.push({ owner: -1, a: m[0], b: w.x }); right.push({ owner: -2, a: w.x, b: m[1] }); } else if (m[0] < w.at[0]) left.push({ owner: -1, a: m[0], b: m[1] }); else right.push({ owner: -2, a: m[0], b: m[1] }); }
  const sum = (ps: Piece[], i: number) => ps.reduce((s, p) => s + val(d[i], p.a, p.b), 0), pick = sum(left, 2) >= sum(right, 2);
  log.push(`${names[1]} splits the rest in two halves; ${names[2]} takes the half they like more.`);
  return { cuts: [c1, c2, w.x], log, pieces: [{ owner: 0, a: P[mine][0], b: P[mine][1] }, ...left.map((p) => ({ ...p, owner: pick ? 2 : 1 })), ...right.map((p) => ({ ...p, owner: pick ? 1 : 2 }))] };
}
/** Last diminisher for n people: proportional. */
export function lastDiminisher(d: Dens[], names: string[]): Result {
  const n = d.length, left = d.map((_, i) => i), pieces: Piece[] = [], log: string[] = [], cuts: number[] = []; let s = 0;
  while (left.length > 1) {
    let best = left[0], bx = cutAt(d[left[0]], s, 1 / n);
    log.push(`${names[best]} marks a piece from ${s.toFixed(3)} to ${bx.toFixed(3)}, worth 1/${n} to them.`);
    for (const i of left.slice(1)) { const x = cutAt(d[i], s, 1 / n); if (x < bx - 1e-12) { log.push(`${names[i]} thinks it is worth more than 1/${n} and trims it to ${x.toFixed(3)}.`); best = i; bx = x; } else log.push(`${names[i]} is happy with it and lets it be.`); }
    log.push(`${names[best]} was the last to trim, and takes [${s.toFixed(3)}, ${bx.toFixed(3)}].`);
    pieces.push({ owner: best, a: s, b: bx }); cuts.push(bx); s = bx; left.splice(left.indexOf(best), 1);
  }
  pieces.push({ owner: left[0], a: s, b: 1 }); log.push(`${names[left[0]]} gets what is left: [${s.toFixed(3)}, 1].`);
  return { pieces, log, cuts };
}
/** Selfridge-Conway (1960): envy-free for 3 people with at most 5 pieces. */
export function selfridgeConway(d: Dens[], names: string[]): Result {
  const c1 = cutAt(d[0], 0, 1 / 3), c2 = cutAt(d[0], c1, 1 / 3), P: [number, number][] = [[0, c1], [c1, c2], [c2, 1]], eps = 1e-9;
  const log = [`${names[0]} cuts three pieces equal in ${names[0]}'s eyes, at ${c1.toFixed(3)} and ${c2.toFixed(3)}.`], cuts = [c1, c2];
  const v1 = P.map((p) => val(d[1], p[0], p[1])), order = [0, 1, 2].sort((a, b) => v1[b] - v1[a]);
  let trimmed = -1, trimEnd: [number, number] | null = null;
  if (v1[order[0]] - v1[order[1]] > eps) {
    trimmed = order[0]; const [a, b] = P[trimmed], nb = cutAt(d[1], a, v1[order[1]]); P[trimmed] = [a, nb]; trimEnd = [nb, b]; cuts.push(nb);
    log.push(`${names[1]} sees piece ${trimmed + 1} as the biggest and trims it to ${nb.toFixed(3)}, so it matches the second biggest. The trimmings [${nb.toFixed(3)}, ${b.toFixed(3)}] are set aside.`);
  } else log.push(`${names[1]} sees the two biggest pieces as equal, so there is nothing to trim.`);
  const taken: number[] = [-1, -1, -1]; // owner by piece
  const best = (i: number, avail: number[]) => avail.reduce((a, b) => (val(d[i], P[b][0], P[b][1]) > val(d[i], P[a][0], P[a][1]) + eps ? b : a));
  let avail = [0, 1, 2];
  const p2 = best(2, avail); taken[p2] = 2; avail = avail.filter((x) => x !== p2); log.push(`${names[2]} chooses piece ${p2 + 1}.`);
  const p1 = trimmed >= 0 && avail.includes(trimmed) ? trimmed : best(1, avail); taken[p1] = 1; avail = avail.filter((x) => x !== p1);
  log.push(`${names[1]} ${trimmed >= 0 && p1 === trimmed ? 'must take the trimmed piece' : 'chooses'} ${p1 + 1}.`);
  taken[avail[0]] = 0; log.push(`${names[0]} gets piece ${avail[0] + 1}.`);
  const pieces: Piece[] = P.map((p, j) => ({ owner: taken[j], a: p[0], b: p[1] }));
  if (trimEnd) {
    const [ta, tb] = trimEnd, holder = taken[trimmed], cutter = holder === 1 ? 2 : 1, t1 = cutAt(d[cutter], ta, val(d[cutter], ta, tb) / 3), t2 = cutAt(d[cutter], t1, val(d[cutter], ta, tb) / 3);
    const T: [number, number][] = [[ta, t1], [t1, t2], [t2, tb]]; cuts.push(t1, t2);
    log.push(`${names[cutter]} (who did not get the trimmed piece) cuts the trimmings into three equal parts at ${t1.toFixed(3)} and ${t2.toFixed(3)}.`);
    const choose = [holder, 0, cutter], free = [0, 1, 2];
    for (const who of choose) { const j = free.reduce((a, b) => (val(d[who], T[b][0], T[b][1]) > val(d[who], T[a][0], T[a][1]) + eps ? b : a)); free.splice(free.indexOf(j), 1); pieces.push({ owner: who, a: T[j][0], b: T[j][1] }); log.push(`${names[who]} takes trimming part [${T[j][0].toFixed(3)}, ${T[j][1].toFixed(3)}].`); }
  }
  return { pieces, log, cuts };
}
/** Value matrix: out[i][j] is how much person i values what person j got. */
export function envyMatrix(d: Dens[], pieces: Piece[]): number[][] { return d.map((v) => d.map((_, j) => pieces.filter((p) => p.owner === j).reduce((s, p) => s + val(v, p.a, p.b), 0))); }
export function envyPairs(m: number[][], eps = 1e-6): [number, number][] { const o: [number, number][] = []; m.forEach((row, i) => row.forEach((v, j) => { if (i !== j && v > row[i] + eps) o.push([i, j]); })); return o; }
/** One cut, two people, each gets one connected piece: how many cut positions are envy-free, equitable, both? */
export function oneCutScan(d0: Dens, d1: Dens, N = 4000) {
  let ef = 0, eq = 0, both = 0, bestEq: { x: number; left: number; u0: number; u1: number } | null = null, bestEf: typeof bestEq = null;
  for (let o = 0; o < 2; o++) {
    let prev: { x: number; u0: number; u1: number } | null = null;
    for (let g = 1; g < N; g++) {
      const x = g / N, u0 = o === 0 ? val(d0, 0, x) : val(d0, x, 1), u1 = o === 0 ? val(d1, x, 1) : val(d1, 0, x);
      const isEf = u0 >= 0.5 - 1e-9 && u1 >= 0.5 - 1e-9;
      if (isEf) { ef++; if (!bestEf || Math.min(u0, u1) > Math.min(bestEf.u0, bestEf.u1)) bestEf = { x, left: o, u0, u1 }; }
      // equal values: the difference u0 - u1 changes sign (or is zero) between two neighbouring cut positions
      if (prev && (u0 - u1) * (prev.u0 - prev.u1) <= 0) {
        eq++; const pt = Math.abs(u0 - u1) <= Math.abs(prev.u0 - prev.u1) ? { x, u0, u1 } : prev;
        if (!bestEq || pt.u0 + pt.u1 > bestEq.u0 + bestEq.u1) bestEq = { x: pt.x, left: o, u0: pt.u0, u1: pt.u1 };
        if (pt.u0 >= 0.5 - 2e-3 && pt.u1 >= 0.5 - 2e-3) both++;
      }
      prev = { x, u0, u1 };
    }
  }
  return { ef, eq, both, bestEf, bestEq };
}

// ---------- indivisible goods ----------
export type Alloc = number[][]; // bundle (list of good indices) per person
export const bundleVal = (v: number[], b: number[]) => b.reduce((s, g) => s + v[g], 0);
export function roundRobin(v: number[][]): { alloc: Alloc; log: string[] } {
  const n = v.length, m = v[0].length, left = new Set(Array.from({ length: m }, (_, i) => i)), alloc: Alloc = v.map(() => []), log: string[] = [];
  for (let t = 0; left.size; t++) { const i = t % n; let b = -1; for (const g of left) if (b < 0 || v[i][g] > v[i][b]) b = g; left.delete(b); alloc[i].push(b); log.push(`Turn ${t + 1}: person ${i + 1} takes good ${b + 1} (worth ${v[i][b]} to them).`); }
  return { alloc, log };
}
export function envyGoods(v: number[][], alloc: Alloc) { return v.map((row) => alloc.map((b) => bundleVal(row, b))); }
/** Envy-free up to one good: for every envious pair, removing some single good from the envied bundle removes the envy. */
export function isEF(v: number[][], alloc: Alloc) { const m = envyGoods(v, alloc); return m.every((row, i) => row.every((x, j) => x <= row[i] + 1e-9)); }
export function isEF1(v: number[][], alloc: Alloc) {
  return v.every((row, i) => alloc.every((b, j) => { if (i === j) return true; const mine = bundleVal(row, alloc[i]), theirs = bundleVal(row, b); return theirs <= mine + 1e-9 || b.some((g) => theirs - row[g] <= mine + 1e-9); }));
}
/** Maximum Nash welfare by search (n^m allocations): most people with positive value first, then the biggest product. */
export function maxNash(v: number[][], limit = 2_000_000) {
  const n = v.length, m = v[0].length; if (Math.pow(n, m) > limit) return null;
  let best: number[] = [], bp = -1, bk = -1; const owner = new Array(m).fill(0), u = new Array(n).fill(0);
  const rec = (g: number) => {
    if (g === m) { let k = 0, p = 1; for (let i = 0; i < n; i++) if (u[i] > 0) { k++; p *= u[i]; } if (k > bk || (k === bk && p > bp + 1e-12)) { bk = k; bp = p; best = owner.slice(); } return; }
    for (let i = 0; i < n; i++) { owner[g] = i; u[i] += v[i][g]; rec(g + 1); u[i] -= v[i][g]; }
  };
  rec(0); const alloc: Alloc = v.map(() => []); best.forEach((i, g) => alloc[i].push(g));
  return { alloc, product: bp, positive: bk };
}
/** Is some other allocation at least as good for everyone and better for someone? (search, small cases) */
export function paretoDominated(v: number[][], alloc: Alloc, limit = 2_000_000) {
  const n = v.length, m = v[0].length; if (Math.pow(n, m) > limit) return null;
  const base = alloc.map((b, i) => bundleVal(v[i], b)), owner = new Array(m).fill(0), u = new Array(n).fill(0); let found = false;
  const rec = (g: number) => { if (found) return; if (g === m) { if (u.every((x, i) => x >= base[i] - 1e-9) && u.some((x, i) => x > base[i] + 1e-9)) found = true; return; } for (let i = 0; i < n; i++) { owner[g] = i; u[i] += v[i][g]; rec(g + 1); u[i] -= v[i][g]; } };
  rec(0); return found;
}
/** Adjusted winner (Brams and Taylor) for two people with points over goods. Returns each person's share of each good. */
export function adjustedWinner(a: number[], b: number[]) {
  const m = a.length, A = a.map((x) => x), B = b.map((x) => x), sa = A.reduce((x, y) => x + y, 0), sb = B.reduce((x, y) => x + y, 0);
  const na = A.map((x) => x * 100 / sa), nb = B.map((x) => x * 100 / sb), shareA = new Array(m).fill(0), log: string[] = [];
  for (let g = 0; g < m; g++) shareA[g] = na[g] > nb[g] ? 1 : na[g] < nb[g] ? 0 : 0.5;
  const tot = () => ({ a: shareA.reduce((s, x, g) => s + x * na[g], 0), b: shareA.reduce((s, x, g) => s + (1 - x) * nb[g], 0) });
  let t = tot(); log.push(`Each good goes to whoever gave it more points: person 1 has ${t.a.toFixed(2)}, person 2 has ${t.b.toFixed(2)}.`);
  const tied = shareA.map((x, g) => (x === 0.5 ? g : -1)).filter((g) => g >= 0); for (const g of tied) shareA[g] = 1; t = tot();
  if (tied.length) log.push(`Goods that both valued equally go to person 1 for now: person 1 ${t.a.toFixed(2)}, person 2 ${t.b.toFixed(2)}.`);
  if (Math.abs(t.a - t.b) > 1e-9) {
    const winA = t.a > t.b, w = winA ? na : nb, l = winA ? nb : na, gives = (g: number) => (winA ? shareA[g] : 1 - shareA[g]);
    const order = Array.from({ length: m }, (_, g) => g).filter((g) => gives(g) > 0 && l[g] > 0 || (gives(g) > 0 && w[g] > 0)).sort((x, y) => (w[x] / (l[x] || 1e-12)) - (w[y] / (l[y] || 1e-12)));
    for (const g of order) {
      const wt = winA ? tot().a : tot().b, lt = winA ? tot().b : tot().a, gap = wt - lt;
      if (gap <= 1e-9) break;
      // moving fraction f of good g: winner loses f*w[g], loser gains f*l[g]
      const full = w[g] * gives(g) + l[g] * gives(g);
      if (full <= gap + 1e-12) { const gv = gives(g); if (winA) shareA[g] -= gv; else shareA[g] += gv; log.push(`Person ${winA ? 1 : 2} hands the whole of good ${g + 1} to the other.`); }
      else { const f = gap / (w[g] + l[g]); if (winA) shareA[g] -= f; else shareA[g] += f; log.push(`Good ${g + 1} is split: person ${winA ? 1 : 2} hands over ${(f * 100).toFixed(1)}% of it.`); break; }
    }
  }
  t = tot(); return { shareA, totalA: t.a, totalB: t.b, na, nb, log };
}

// ---------- fair rent ----------
function perms(n: number): number[][] { const o: number[][] = [], a = Array.from({ length: n }, (_, i) => i); const rec = (k: number) => { if (k === n) { o.push(a.slice()); return; } for (let i = k; i < n; i++) { [a[k], a[i]] = [a[i], a[k]]; rec(k + 1); [a[k], a[i]] = [a[i], a[k]]; } }; rec(0); return o; }
/** Envy-free rents: bids[i][j] = what person i would pay for room j (each row adds up to the total rent). Max-welfare assignment, then the prices that keep everybody
 *  envy-free and give the worst-off person the most (maximin, as in Gal et al. 2017). Prices can be negative. */
export function fairRent(bids: number[][], total: number) {
  const n = bids.length; let sigma: number[] = [], bw = -Infinity;
  for (const p of perms(n)) { const w = p.reduce((s, r, i) => s + bids[i][r], 0); if (w > bw + 1e-12) { bw = w; sigma = p; } }
  // room[r] = person living there; price constraints: p[sigma i] - p[j] <= b[i][sigma i] - b[i][j] (no envy), p[sigma i] <= b[i][sigma i] - t
  const feasible = (t: number) => {
    const U = new Array(n).fill(Infinity); sigma.forEach((r, i) => { U[r] = bids[i][r] - t; });
    const x = U.slice(); // largest solution: relax x[a] <= x[b] + w  (a = own room of i, b = other room j)
    for (let it = 0; it <= n + 1; it++) { let ch = false; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (j !== sigma[i]) { const w = bids[i][sigma[i]] - bids[i][j], c = x[j] + w; if (c < x[sigma[i]] - 1e-12) { x[sigma[i]] = c; ch = true; } } if (!ch) return x; }
    return null;
  };
  let lo = -1e6 - total, hi = Math.max(...bids.flat()) + 1, best: number[] | null = feasible(lo);
  if (!best) return null;
  for (let it = 0; it < 200; it++) { const mid = (lo + hi) / 2, x = feasible(mid); if (x && x.reduce((a, b) => a + b, 0) >= total) { lo = mid; best = x; } else hi = mid; }
  const sum = best!.reduce((a, b) => a + b, 0), shift = (sum - total) / n, price = best!.map((x) => x - shift);
  const room = sigma, util = bids.map((row, i) => row[room[i]] - price[room[i]]);
  return { assignment: room, price, util, minUtil: Math.min(...util) };
}
export function rentEnvy(bids: number[][], assignment: number[], price: number[]) { return bids.map((row, i) => row.map((b, j) => b - price[j] - (row[assignment[i]] - price[assignment[i]]))); }
