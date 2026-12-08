// Checks for src/lib/sci/catalan-objects.ts (node tests/eqviz2/catalan-objects.mjs)
import assert from 'node:assert/strict';
import * as C from '../../src/lib/sci/catalan-objects.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const eq = (a, b, m) => { assert.equal(String(a), String(b), m); n++; };

// 1. The Catalan numbers (OEIS A000108): 1, 1, 2, 5, 14, 42, 132, 429, 1430, 4862, 16796 ... C_30 = 3814986502092304
[1, 1, 2, 5, 14, 42, 132, 429, 1430, 4862, 16796].forEach((v, i) => eq(C.catalan(i), v, `C_${i}`)); eq(C.catalan(30), 3814986502092304n, 'C_30');
// 2. The recurrence gives the same numbers, and the terms add up: C_4 = 1*5 + 1*2 + 2*1 + 5*1 = 14
eq(C.recurrence(12).sequence.join(','), Array.from({ length: 13 }, (_, i) => C.catalan(i)).join(','), 'recurrence = formula'); eq(C.recurrence(4).terms.join('+'), '5+2+2+5', 'C_4 terms'); eq(C.recurrence(4).terms.reduce((a, b) => a + b, 0n), 14, 'terms sum to 14');
// 3. Every object type has exactly C_n members for n = 1..8, all different and valid
for (let m = 1; m <= 8; m++) {
  const all = C.dyckAll(m); eq(all.length, C.catalan(m), `Dyck paths n=${m}`); ok(new Set(all).size === all.length && all.every(C.isDyck), `distinct valid words n=${m}`);
  const trees = new Set(all.map((w) => { const t = C.tree(w); return t.left.join('.') + '|' + t.right.join('.'); })); eq(trees.size, C.catalan(m), `binary trees n=${m}`);
  const tris = new Set(all.map((w) => { const T = C.triangulation(C.tree(w)); ok(C.validTriangulation(T, m), `valid triangulation ${w}`); return C.diagonals(T, m).map((d) => d.join('-')).sort().join(' '); })); eq(tris.size, C.catalan(m), `triangulations of the ${m + 2}-gon`);
  const hs = new Set(all.map((w) => { const c = C.chords(w); ok(C.noCrossing(c), 'non-crossing'); return c.map((x) => x.join('-')).sort().join(' '); })); eq(hs.size, C.catalan(m), `handshakes n=${m}`);
}
// 4. Triangulations: a hexagon (n = 4) has 14; a triangulation of the (n+2)-gon uses n-1 diagonals
eq(C.catalan(4), 14, 'hexagon triangulations'); ok(C.dyckAll(5).every((w) => C.diagonals(C.triangulation(C.tree(w)), 5).length === 4), 'n-1 diagonals');
// 5. Ballot problem: 3 votes against 2: 2 orders keep A strictly ahead, 5 never let A fall behind (n = 3 paths of length 5 ... checked by brute force)
eq(C.ballotAhead(3, 2), 2, 'ballot strict 3-2'); eq(C.ballotLevel(3, 2), 5, 'ballot level 3-2'); eq(C.ballotLevel(4, 4), C.catalan(4), 'a = b is the Catalan number'); eq(C.ballotAhead(5, 3), 14, 'ballot strict 5-3 = (2/8) * 56 = 14');
// 6. Asymptotics: C_n ~ 4^n / (n^1.5 sqrt(pi)): ratio at n=1 is 0.443; at n = 50 within 2.5%, and ratio -> 1 - 9/(8n)
ok(Math.abs(C.ratio(1) - 1 / C.approx(1)) < 1e-12 && Math.abs(C.ratio(1) - 0.4431) < 1e-3, 'ratio at n=1 is 0.443 (the approximation is 2.26 against 1)'); ok(Math.abs(C.ratio(50) - 1 + 9 / 400) < 1e-3, 'ratio at 50 is 1 - 9/(8*50)'); ok(Math.abs(C.ratio(100) - C.ratioSeries(100)) < 1e-5, 'series');
// 7. Random Dyck words by the cycle lemma are valid for every n up to 60
for (let m = 1; m <= 60; m += 7) ok(C.isDyck(C.randomDyck(m, m * 31)) && C.randomDyck(m, m * 31).length === 2 * m, `random Dyck n=${m}`);
// 8. Narayana numbers add to C_n: n = 4: 1, 6, 6, 1; peaks counted directly match
eq([1, 2, 3, 4].map((k) => C.narayana(4, k)).join(','), '1,6,6,1', 'Narayana row'); eq([1, 2, 3, 4].map((k) => C.dyckAll(4).filter((w) => C.peaks(w) === k).length).join(','), '1,6,6,1', 'peaks counted directly');
// 9. Brackets: n = 3 gives ((())), (()()), (())(), ()(()), ()()()
eq(C.dyckAll(3).map(C.brackets).join(' '), '((())) (()()) (())() ()(()) ()()()', 'five bracket strings');
console.log(`catalan-objects: ${n} checks passed`);
