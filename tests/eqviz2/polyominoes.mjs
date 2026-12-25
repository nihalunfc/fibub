// Checks for src/lib/sci/polyominoes.ts (node tests/eqviz2/polyominoes.mjs)
import assert from 'node:assert/strict';
import * as P from '../../src/lib/sci/polyominoes.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
// 1-3. counts for n = 1..9 against OEIS A001168 (fixed), A000988 (one-sided), A000105 (free), A001419 (free without holes)
for (let m = 1; m <= 9; m++) { const c = P.census(m); ok(c.fixed === P.A001168[m - 1], `fixed n=${m}: ${c.fixed}`); ok(c.oneSided === P.A000988[m - 1], `one-sided n=${m}: ${c.oneSided}`); ok(c.free === P.A000105[m - 1], `free n=${m}: ${c.free}`); ok(c.holeFree === P.A001419[m - 1], `hole-free n=${m}: ${c.holeFree}`); }
// 4. Redelmeier counts fixed n=10 = 36446 without storing shapes
ok(P.fixedPolyominoes(10, false).count === 36446, 'fixed n=10 is 36,446');
// 5. the smallest polyomino with a hole has 7 squares
ok(P.census(6).shapes.every((s) => s.holes === 0) && P.census(7).shapes.filter((s) => s.holes).length === 1, 'one heptomino has a hole');
// 6. symmetry and orientations: X has 1 orientation, F has 8 and is chiral, I has 2, P has 8
{ const by = Object.fromEntries(P.piecesOfSize(5).map((p) => [p.id, P.symmetryOf(p.cells)]));
  ok(by.X.fixed === 1 && by.X.stab === 8, 'X pentomino: one orientation'); ok(by.F.fixed === 8 && by.F.chiral, 'F pentomino: 8 orientations, chiral'); ok(by.I.fixed === 2, 'I pentomino: 2'); ok(by.T.fixed === 4 && !by.T.chiral, 'T pentomino: 4, not chiral'); ok(by.W.fixed === 4, 'W pentomino: 4 (diagonal mirror)'); ok(by.Z.fixed === 4 && by.Z.chiral, 'Z pentomino: 4, chiral'); }
// 7. tetrominoes get their names
ok(P.piecesOfSize(4).map((p) => p.name).join() === 'I-tetromino,O-tetromino,L-tetromino,T-tetromino,S-tetromino', 'five tetrominoes named');
// 8. tiling by sliding: 9 of 12 pentominoes, never F, T, U; every n <= 4 free polyomino; holes never
ok(P.piecesOfSize(5).filter((p) => P.tilesByTranslation(p.cells)).map((p) => p.id).join('') === 'ILNPVWXYZ', 'pentominoes that slide-tile: I L N P V W X Y Z');
ok(P.census(4).shapes.every((s) => P.tilesByTranslation(s.cells)), 'all 5 tetrominoes slide-tile');
ok(P.census(7).shapes.filter((s) => s.holes).every((s) => !P.tilesByTranslation(s.cells)), 'a holed heptomino cannot tile');
{ const sq = P.piecesOfSize(4)[1].cells, L = P.latticeTilings(sq); ok(L.length === 3, `the 2x2 square has 3 sliding lattices: plain grid and two brick patterns (${L.length})`); const id = (r, c) => P.tileAt(sq, L[0], r, c).join(); ok(id(0, 0) === id(1, 1) && id(0, 0) !== id(2, 0) && id(0, 0) !== id(0, 2), 'tileAt groups the 4 cells of one square'); }
// 9. exact cover: classic pentomino rectangle counts (up to turning/flipping the board): 6x10 2339, 5x12 1010, 4x15 368, 3x20 2
const pent = P.piecesOfSize(5);
{ const r = P.solveAll(P.rect(10, 6), pent, false, Infinity, true); ok(r.total === 9356 && r.distinct === 2339, `6x10: ${r.total} total, ${r.distinct} distinct`); }
for (const [w, h, d] of [[12, 5, 1010], [15, 4, 368], [20, 3, 2]]) { const r = P.solveAll(P.rect(w, h), pent, false, Infinity, true); ok(r.distinct === d, `${w}x${h}: ${r.distinct} distinct (want ${d})`); }
// 10. symmetry breaking agrees with full counting on a smaller case (domino-free 4-piece set is not X, so use the unbroken count on the 8x8 ring: 520 total, 65 distinct)
{ const b = P.rect(8, 8); [27, 28, 35, 36].forEach((i) => (b.hole[i] = true)); const r = P.solveAll(b, pent, false, Infinity, true); ok(r.total === 520 && r.distinct === 65, `8x8 with centre cut out: ${r.total} total, ${r.distinct} distinct`); }
// 11. domino tilings of a 2 x n strip are Fibonacci; 8x8 has 12,988,816 (checked on 6x6: 6,728)
{ const dom = [P.piecesOfSize(2)[0]]; ok(P.solveAll(P.rect(10, 2), dom, true).total === 89, '2x10 domino tilings = F(11) = 89'); ok(P.solveAll(P.rect(6, 6), dom, true).total === 6728, '6x6 domino tilings = 6,728'); ok(P.solveAll(P.rect(3, 3), dom, true).total === 0, '3x3 cannot be tiled by dominoes'); }
// 12. broken: mutilated chessboard fails the colour check; a missing piece fails the area test; T-tetrominoes tile 4x4 but not 4x6 although the colouring allows it
{ const b = P.rect(8, 8); b.hole[0] = true; b.hole[63] = true; const cc = P.colourCheck(b, [P.piecesOfSize(2)[0]], true); ok(cc.impossible && cc.black === 30 && cc.white === 32, 'mutilated board: 30 black, 32 white, impossible');
  const T = P.piecesOfSize(4).filter((p) => p.name === 'T-tetromino'); ok(P.solveAll(P.rect(4, 4), T, true, 1).total === 1, 'T-tetrominoes tile 4x4'); ok(!P.colourCheck(P.rect(6, 4), T, true).impossible && P.solveAll(P.rect(6, 4), T, true).total === 0, 'T-tetrominoes cannot tile 4x6 although colouring allows it');
  ok(P.colourCheck(P.rect(5, 4), [T[0], T[0], T[0], T[0], T[0]], false).impossible, 'five T-tetrominoes (odd number) cannot balance a rectangle'); ok(!P.canMakeArea([5], 12) && P.canMakeArea([5, 2], 12), 'area DP'); }
// 13. growth: ratios rise towards 4.06 and the corrected estimate is within 3% of Jensen's value
{ const g = P.growth(P.A001168); ok(g[8].ratio > 3.6 && g[8].ratio < P.LAMBDA, `ratio ${g[8].ratio}`); ok(Math.abs(g[8].corrected / P.LAMBDA - 1) < 0.03, `corrected ${g[8].corrected}`); }
console.log(`polyominoes: ${n} checks passed`);
