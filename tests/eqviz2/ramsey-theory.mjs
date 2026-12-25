// Checks for src/lib/sci/ramsey-theory.ts (node tests/eqviz2/ramsey-theory.mjs)
import assert from 'node:assert/strict';
import * as R from '../../src/lib/sci/ramsey-theory.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; }; const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; };

// 1. R(3,3) = 6: the pentagon colouring of K5 has no mono triangle; there are exactly 12 such colourings of K5 and none of K6
{ const c = R.pentagon(); eq([R.monoCliques(c, 3, 1).length, R.monoCliques(c, 3, 2).length], [0, 0], 'pentagon / pentagram has no mono triangle'); eq(R.countTriangleFree(5), 12, 'K5 has 12 triangle-free 2-colourings (5!/10)'); eq(R.countTriangleFree(6), 0, 'every 2-colouring of K6 has a mono triangle'); eq(R.countTriangleFree(4) > 12, true, 'K4 has more'); }
// 2. Goodman's formula against direct counting on random colourings, and the minimum counts 2 (K6) and 4 (K7)
{ let s = 1; const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; let good = true;
  for (let t = 0; t < 200; t++) { const N = 6 + (t % 6), c = R.emptyCol(N); for (const [i, j] of R.edgeList(N)) R.setEdge(c, i, j, rand() < 0.5 ? 1 : 2); const direct = R.monoCliques(c, 3, 1).length + R.monoCliques(c, 3, 2).length; if (direct !== R.goodmanTriangles(c)) good = false; } ok(good, 'Goodman identity equals direct counting on 200 random colourings'); }
eq(R.minMonoTriangles(6), 2, 'K6: at least 2 mono triangles'); eq(R.minMonoTriangles(7), 4, 'K7: at least 4');
// 3. Paley graph on 17 vertices: 8-regular, self-complementary colouring, no mono K4, so R(4,4) > 17; it does contain triangles
{ const c = R.paley(17); const deg = (v, col) => c[v].filter((x, u) => u !== v && x === col).length; ok(Array.from({ length: 17 }, (_, v) => deg(v, 1) === 8 && deg(v, 2) === 8).every(Boolean), 'each vertex has 8 red and 8 blue edges');
  eq([R.hasMono(c, 4, 1), R.hasMono(c, 4, 2)], [false, false], 'no mono K4 in either colour'); ok(R.hasMono(c, 3, 1) && R.hasMono(c, 3, 2), 'both colours have triangles'); eq(R.monoCliques(c, 3, 1).length, 68, '68 red triangles (17 x 8 x 3 / 6)'); }
{ const c = R.paley(5); eq(R.hasMono(c, 3, 1), false, 'Paley 5 is the pentagon'); }
// 4. Sim: the second player wins with perfect play (Mead, Rosa and Huang 1974)
eq(R.simWins(0, 0), false, 'first player loses Sim with perfect play'); { const m = R.simBestMove(0, 0); eq(m.wins, false, 'no winning first move exists'); ok(m.edge >= 0, 'a legal move is still offered'); }
{ eq(R.simLoses(0b11, 5), true, 'edges 01 and 02 plus 12 close a triangle'); eq(R.simLoses(0b11, 2), false, 'edge 03 does not'); eq(R.simTriangles.length, 20, '20 triangles on 6 points'); eq(R.simEdges.length, 15, '15 edges'); }
// 5. Schur numbers S(1) = 1, S(2) = 4, S(3) = 13, and a valid 4-colouring of 1..44
eq(R.schurColouring(1, 1), [0], 'S(1) = 1 works'); eq(R.schurColouring(2, 1), null, 'S(1) < 2'); { const c = R.schurColouring(4, 2); ok(Array.isArray(c) && R.schurValid(c), '1..4 in 2 colours'); } eq(R.schurColouring(5, 2), null, 'S(2) = 4');
{ const c = R.schurColouring(13, 3); ok(Array.isArray(c) && R.schurValid(c), '1..13 in 3 colours'); } eq(R.schurColouring(14, 3), null, 'S(3) = 13'); { const c = R.schurColouring(44, 4); ok(Array.isArray(c) && R.schurValid(c) && c.length === 44, '1..44 in 4 colours (S(4) = 44)'); }
eq(R.schurValid([0, 1, 1, 0]), true, 'validator accepts the 1..4 colouring'); eq(R.schurValid([0, 0, 1]), false, 'validator rejects 1 + 1 = 2');
// 6. van der Waerden W(2,3) = 9, W(2,4) = 35
{ const c = R.vdwColouring(8, 2, 3); eq(c.join(''), '00110011', '8 numbers can be coloured RRBBRRBB'); eq(R.hasAP(c, 3), null, 'no mono 3-AP'); } eq(R.vdwColouring(9, 2, 3), null, 'W(2,3) = 9'); { const c = R.vdwColouring(34, 2, 4); ok(Array.isArray(c) && R.hasAP(c, 4) === null, '34 numbers without a mono 4-AP'); } eq(R.vdwColouring(35, 2, 4), null, 'W(2,4) = 35');
eq(R.hasAP([0, 1, 0, 1, 0], 3), [0, 2, 4], 'finds 1,3,5');
// 7. Pigeonhole and Erdos-Szekeres
eq(R.pigeonhole(10, 3), 4, '10 items in 3 boxes: some box has 4'); { const a = [3, 1, 4, 10, 6, 8, 2, 9, 5, 7]; const r = R.lisLds(a); ok(Math.max(r.inc.length, r.dec.length) >= 4, 'n^2 + 1 = 10 distinct numbers have a monotone run of 4'); eq(r.inc.length, 5, 'longest increasing run 3,4,6,8,9 has length 5'); }
// 8. Table and bounds
eq(R.erdosSzekeres(3, 3), 6, 'C(4,2) = 6'); eq(R.erdosSzekeres(4, 4), 20, 'C(6,3) = 20'); ok(R.RAMSEY_TABLE.every((r) => r.lo <= r.hi && r.hi <= R.erdosSzekeres(r.s, r.t)), 'every table entry obeys the Erdos-Szekeres bound'); eq(R.RAMSEY_TABLE.find((r) => r.s === 4 && r.t === 4), { s: 4, t: 4, lo: 18, hi: 18 }, 'R(4,4) = 18');
eq(R.colouringsCount(5).digits, 4, '2^10 = 1024 has 4 digits'); eq(R.colouringsCount(43).text.endsWith('× 10^271'), true, 'K43: 2^903 is about 10^271'); eq(R.binom(43, 2), 903, 'C(43,2)');
console.log(`ramsey-theory: ${n} checks passed`);
