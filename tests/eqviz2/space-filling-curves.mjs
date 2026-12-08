// Checks for src/lib/sci/space-filling-curves.ts (node tests/eqviz2/space-filling-curves.mjs)
import assert from 'node:assert/strict';
import * as S from '../../src/lib/sci/space-filling-curves.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
// 1. known small cases
ok(JSON.stringify([0, 1, 2, 3].map((d) => S.d2xy('hilbert', 1, d))) === '[[0,0],[0,1],[1,1],[1,0]]', 'Hilbert order 1 is the U shape');
ok(JSON.stringify([...Array(9).keys()].map((d) => S.d2xy('peano', 1, d))) === '[[0,0],[0,1],[0,2],[1,2],[1,1],[1,0],[2,0],[2,1],[2,2]]', 'Peano order 1 snakes through the nine cells');
ok(JSON.stringify(S.d2xy('morton', 2, 13)) === '[3,2]', 'Z-order: position 1101 in binary is x = 11, y = 10');
ok(S.xy2d('morton', 3, 5, 3) === 0b011011, 'Z-order: interleave of x = 101 and y = 011 (y bit above x bit)'.replace('0b011011', '27'));
// 2. every lattice curve is a bijection and the two maps are inverse
for (const k of ['hilbert', 'moore', 'peano', 'morton', 'rows']) for (const o of [1, 2, 3, 4]) {
  const N = S.cellsOf(k, o), seen = new Set();
  for (let d = 0; d < N; d++) { const [x, y] = S.d2xy(k, o, d); seen.add(y * S.sideOf(k, o) + x); if (S.xy2d(k, o, x, y) !== d) ok(false, `${k} order ${o} round trip at ${d}`); }
  ok(seen.size === N, `${k} order ${o} visits each of ${N} cells once`);
}
// 3. continuity: Hilbert, Moore and Peano move one cell each step; Z-order and rows do not
for (const k of ['hilbert', 'moore', 'peano']) for (const o of [2, 3, 4]) { const st = S.pathStats(S.curvePath(k, o), S.KINDS[k].closed); ok(st.jumps === 0 && Math.abs(st.maxStep - st.step) < 1e-12, `${k} order ${o} has no jumps`); }
{ const st = S.pathStats(S.curvePath('morton', 4)); ok(st.jumps > 20 && st.maxStep / st.step > 8, `Z-order order 4 has jumps up to ${(st.maxStep / st.step).toFixed(1)} steps`); }
// 4. Moore is closed: last cell next to the first
for (const o of [1, 2, 3, 4, 5]) { const N = S.cellsOf('moore', o), a = S.d2xy('moore', o, 0), b = S.d2xy('moore', o, N - 1); ok(Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1, `Moore order ${o} closes`); }
// 5. length of the Hilbert path in units of the square's width is (4^k - 1) / 2^k, doubling per order
for (const o of [2, 3, 5]) { const p = S.curvePath('hilbert', o), st = S.pathStats(p); near(st.length / (p.box[2] - p.box[0] + 1 / 2 ** o), (4 ** o - 1) / 2 ** o, 1e-9, `Hilbert order ${o} length`); }
// 6. box-counting dimension 2 (exactly for lattice curves and the Sierpinski curve, about 1.9 to 2 for Gosper at low orders)
near(S.dimension('hilbert', 4), 2, 1e-9, 'Hilbert dimension'); near(S.dimension('peano', 3), 2, 1e-9, 'Peano dimension'); near(S.dimension('sierpinski', 7), 2, 1e-9, 'Sierpinski dimension');
ok(S.dimension('gosper', 4) > 1.88 && S.dimension('gosper', 4) < 2.05, `Gosper dimension estimate ${S.dimension('gosper', 4)}`);
ok(S.curvePath('gosper', 3).n === 7 ** 3 + 1 && S.curvePath('sierpinski', 5).n === 2 ** 6, 'Gosper has 7^k steps, Sierpinski 2^(k+1) points');
// 7. the centre of the square is visited at 1/6, 1/2 and 5/6 of the way along the Hilbert curve (three passes)
{ const o = 9, N = 4 ** o, g = S.passes(S.touching('hilbert', o, 0.5, 0.5)); ok(g.length === 3, 'three passes through the Hilbert centre'); [1 / 6, 1 / 2, 5 / 6].forEach((t, i) => near(g[i][0] / N, t, 1e-4, `Hilbert centre pass ${i}`)); }
ok(S.passes(S.touching('hilbert', 6, 0.3, 0.7)).length === 1, 'a generic point is visited once');
// 8. locality: Hilbert keeps neighbours closer than Z-order or rows, and needs fewer runs for a box than rows
near(S.meanDistance('hilbert', 5, 1), 1, 1e-12, 'consecutive Hilbert cells are 1 apart');
ok(S.meanDistance('hilbert', 6, 64) < S.meanDistance('morton', 6, 64) * 1.01 && S.meanDistance('hilbert', 6, 16) < 8, 'Hilbert distance for k = 16 is below 8 cells');
{ const gr = S.gridIndex('rows', 6), gh = S.gridIndex('hilbert', 6), gz = S.gridIndex('morton', 6);
  near(S.meanRuns(gr, 64, 8, 8).mean, 8, 1e-12, 'rows need exactly 8 runs for an 8 by 8 box'); near(S.meanRuns(gh, 64, 8, 8).mean, 8, 0.3, 'Hilbert needs about 8 runs for an 8 by 8 box (Moon et al.: about the side)');
  near(S.meanRuns(gr, 64, 2, 32).mean, 32, 1e-12, 'rows need 32 runs for a tall 2 by 32 box'); near(S.meanRuns(gr, 64, 32, 2).mean, 2, 1e-12, 'rows need 2 runs for a wide 32 by 2 box');
  ok(S.meanRuns(gh, 64, 2, 32).mean < 20 && Math.abs(S.meanRuns(gh, 64, 2, 32).mean - S.meanRuns(gh, 64, 32, 2).mean) < 1, 'Hilbert treats wide and tall boxes alike');
  ok(S.meanRuns(gz, 64, 8, 8).mean > 1.5 * S.meanRuns(gh, 64, 8, 8).mean * 0.9, 'Z-order needs more runs than Hilbert for a square box'); }
// 9. unfolding a smooth picture: Hilbert is smoother than rows
{ const f = (x, y) => (x + y) / 2, h = S.roughness(S.unfold('hilbert', 6, f)), r = S.roughness(S.unfold('rows', 6, f)); ok(h < 0.02 && r < 0.02, `both smooth on a gradient (${h.toFixed(4)}, ${r.toFixed(4)})`); const c = (x, y) => (Math.floor(x * 8) + Math.floor(y * 8)) % 2; ok(S.roughness(S.unfold('hilbert', 6, c)) < S.roughness(S.unfold('rows', 6, c)) / 4, 'on a checkerboard Hilbert is far smoother than rows'); }
// 10. colour map ends
ok(S.viridis(0).join() === '68,1,84' && S.viridis(1).join() === '253,231,37', 'viridis end colours');
console.log(`space-filling-curves: ${n} checks passed`);
