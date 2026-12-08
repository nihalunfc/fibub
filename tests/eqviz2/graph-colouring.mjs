// Checks for src/lib/sci/graph-colouring.ts (node tests/eqviz2/graph-colouring.mjs)
import assert from 'node:assert/strict';
import * as G from '../../src/lib/sci/graph-colouring.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; };
const P = (t) => { const r = G.parseGraph(t); assert.ok(r.ok, t + ' -> ' + (r.error || '')); return r.graph; };
const poly = (t) => G.chromaticPolynomial(P(t));
const fall = (k, m) => { let r = 1n; for (let i = 0; i < m; i++) r *= BigInt(k - i); return r; };

// 1. Chromatic numbers of classic graphs: K5 = 5, even cycle 2, odd cycle 3, Petersen 3, Groetzsch 4 (triangle-free), wheel W5 = 4
eq(G.chromatic(P(G.completeText(5))).chi, 5, 'K5');
eq(G.chromatic(P(G.cycleText(8))).chi, 2, 'C8'); eq(G.chromatic(P(G.cycleText(9))).chi, 3, 'C9');
eq(G.chromatic(P(G.petersenText())).chi, 3, 'Petersen');
{ const g = P(G.grotzschText()); eq(g.names.length, 11, '11 vertices'); eq(G.edgesOf(g).length, 20, '20 edges'); eq(G.cliqueNumber(g).omega, 2, 'triangle-free'); eq(G.chromatic(g).chi, 4, 'chi = 4 although omega = 2'); }
eq(G.chromatic(P(G.cycleText(5) + ', hub-1, hub-2, hub-3, hub-4, hub-5')).chi, 4, 'wheel on an odd cycle');
// 2. Chromatic polynomials: tree k(k-1)^(n-1), K_n falling factorial, cycle (k-1)^n + (-1)^n (k-1), Petersen value at 3 is 120, and P(k) counts colourings
{
  const t = poly('1-2, 2-3, 2-4, 4-5'); for (const k of [1, 2, 3, 5, 9]) eq(G.evalPoly(t, k), BigInt(k) * BigInt(k - 1) ** 4n, 'tree k=' + k);
  const kk = poly(G.completeText(6)); for (const k of [0, 3, 6, 8]) eq(G.evalPoly(kk, k), k < 6 ? 0n : fall(k, 6), 'K6 k=' + k);
  for (const m of [3, 4, 5, 6, 7]) { const c = poly(G.cycleText(m)); for (const k of [2, 3, 4, 6]) eq(G.evalPoly(c, k), BigInt(k - 1) ** BigInt(m) + (m % 2 ? -1n : 1n) * BigInt(k - 1), `C${m} k=${k}`); }
  const pet = G.chromaticPolynomial(P(G.petersenText()), 2_000_000); ok(pet, 'Petersen polynomial finishes'); eq(G.evalPoly(pet, 3), 120n, 'Petersen has 120 proper 3-colourings'); eq(G.evalPoly(pet, 2), 0n, 'not 2-colourable');
}
// 3. Text form of a polynomial; the coefficient of k^(n-1) is minus the number of edges; the polynomial's smallest positive k is the chromatic number
{
  eq(G.polyText(poly('1-2, 2-3, 3-1')), 'k³ − 3k² + 2k', 'triangle');
  for (const t of [G.cycleText(7), G.completeText(4), 'a-b, b-c, c-d, d-a, a-c', G.crownText(4)]) { const g = P(t), p = G.chromaticPolynomial(g); eq(p[g.names.length - 1], -BigInt(G.edgesOf(g).length), 'second coefficient ' + t.slice(0, 12)); eq(G.chiFromPoly(p), G.chromatic(g).chi, 'chi from polynomial ' + t.slice(0, 12)); }
}
// 4. Greedy depends on order: a crown graph is bipartite (2 colours) but greedy in the order a1 b1 a2 b2 ... uses n colours; smallest-last and DSatur find 2
{
  const g = P(G.crownText(8)); eq(g.names.length, 16, '16 vertices');
  eq(G.colourCount(G.greedy(g, G.vertexOrder(g, 'typed'))), 8, 'greedy as typed uses 8 colours');
  eq(G.colourCount(G.dsatur(g)), 2, 'DSatur uses 2'); eq(G.colourCount(G.greedy(g, G.vertexOrder(g, 'smallest-last'))), 2, 'smallest-last uses 2');
  eq(G.bipartite(g).ok, true, 'crown is bipartite'); eq(G.chromatic(g).chi, 2, 'exact chi 2');
  for (const o of ['typed', 'largest', 'smallest-last', 'random']) ok(G.isProper(g, G.greedy(g, G.vertexOrder(g, o, 5))), 'proper ' + o);
}
// 5. Brooks' theorem and its two exceptions; degeneracy bound; the bound always holds
{
  eq(G.brooks(P(G.completeText(5))).bound, 5, 'K5 needs Delta+1'); eq(G.brooks(P(G.cycleText(7))).bound, 3, 'C7 needs 3'); eq(G.brooks(P(G.petersenText())).bound, 3, 'Petersen Delta = 3'); eq(G.brooks(P(G.cycleText(8))).bound, 2, 'C8');
  let seed = 3; const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (let i = 0; i < 80; i++) { const nn = 4 + Math.floor(rnd() * 8), e = []; for (let a = 0; a < nn; a++) for (let b = a + 1; b < nn; b++) if (rnd() < 0.4) e.push(`v${a}-v${b}`); const g = P(Array.from({ length: nn }, (_, k) => 'v' + k).join(',') + '\n' + (e.join(',') || 'v0')); const c = G.chromatic(g); ok(c.exact && G.isProper(g, c.colouring) && c.chi <= G.brooks(g).bound && c.chi <= G.degeneracy(g) + 1 && c.chi >= G.cliqueNumber(g).omega && c.chi <= G.colourCount(G.dsatur(g)), 'random graph ' + i); const p = G.chromaticPolynomial(g); ok(p && G.chiFromPoly(p) === c.chi, 'polynomial agrees ' + i); }
}
// 6. Bipartite test gives an odd cycle as proof; trees and even cycles are bipartite
{
  const g = P('1-2, 2-3, 3-4, 4-5, 5-2, 5-6'); eq(G.bipartite(g).ok, true, 'a 4-cycle with a tail is bipartite');
  const h = P(G.cycleText(5) + ', 5-6, 6-7'), b = G.bipartite(h); eq(b.ok, false, 'pentagon with a tail is not bipartite');
  ok(b.oddCycle.length % 2 === 1 && b.oddCycle.every((v, i) => h.adj[v].includes(b.oddCycle[(i + 1) % b.oddCycle.length])), 'witness is an odd cycle of real edges: ' + b.oddCycle.join('-'));
  eq(G.bipartite(P('1-2, 3-4, 5')).ok, true, 'forest with an isolated vertex');
}
// 7. Euler's edge limit 3n - 6: K5 and K3,3-sized dense graphs fail, K4 and the wheel pass; Australia (a planar map) needs 3 colours
{
  eq(G.eulerPlanarTest(P(G.completeText(5))).passes, false, 'K5 has 10 > 9 edges'); eq(G.eulerPlanarTest(P(G.completeText(4))).passes, true, 'K4');
  eq(G.eulerPlanarTest(P(G.completeText(7))).limit, 15, 'limit for n=7');
  const au = P('WA-NT, WA-SA, NT-SA, NT-Q, SA-Q, SA-NSW, SA-V, Q-NSW, NSW-V, T'); eq(au.names.length, 7, 'Australia: 7 regions'); eq(G.chromatic(au).chi, 3, 'Australia needs 3 colours');
  eq(G.chromatic(P(G.completeText(4))).chi, 4, 'K4 is planar and needs all four colours');
}
// 8. Parsing: chains, declared order, duplicate edges, loops, bad names, lists and intervals
{
  const g = P('a-b-c-a, d'); eq(g.names.join(''), 'abcd', 'order of first appearance'); eq(G.edgesOf(g).length, 3, 'chain closes a triangle');
  eq(G.edgesOf(P('a-b, b-a, a-b')).length, 1, 'duplicates merge');
  const loop = G.parseGraph('a-b, b-b'); ok(!loop.ok && /itself/.test(loop.error), 'loop gives a friendly error');
  ok(!G.parseGraph('').ok && !G.parseGraph('a-, b').ok && !G.parseGraph('a-b\nMaths: x').ok, 'blank, empty end and mixed styles are refused');
  const L = G.parseGraph('Maths: Ann, Bo\nArt: Bo, Cy\nMusic: Dee'); ok(L.ok && L.kind === 'lists' && G.edgesOf(L.graph).length === 1, 'timetable lists: only Maths-Art share Bo');
  const I = G.parseGraph('A: 9-11\nB: 10-12\nC: 11-13\nD: 9 to 10'); ok(I.ok && I.kind === 'intervals', 'intervals'); eq(G.edgesOf(I.graph).length, 3, 'A-B, A-D and B-C overlap; touching ends do not');
  ok(!G.parseGraph('A: 5-3').ok, 'interval ending before it starts is refused');
  const big = Array.from({ length: 70 }, (_, i) => 'v' + i).join(', '); ok(!G.parseGraph(big).ok, 'over 60 vertices refused');
}
// 9. Interval graphs are perfect: chi = the largest number of intervals overlapping at one moment, and greedy by start time achieves it
{
  const I = G.parseGraph('A: 1-4\nB: 2-6\nC: 3-5\nD: 5-8\nE: 7-9\nF: 8-10\nG: 0-1.5'); ok(I.ok, 'parse');
  const order = I.intervals.map((x, i) => [x.s, i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), col = G.greedy(I.graph, order);
  let depth = 0; for (let t = 0; t < 10; t += 0.25) depth = Math.max(depth, I.intervals.filter((x) => x.s <= t + 0.01 && t + 0.01 < x.e).length);
  eq(depth, 3, 'three overlap at once'); eq(G.colourCount(col), 3, 'greedy by start time uses exactly that many'); eq(G.chromatic(I.graph).chi, 3, 'exact agrees'); eq(G.cliqueNumber(I.graph).omega, 3, 'clique number = depth');
}
console.log(`graph-colouring: ${n} checks passed`);
