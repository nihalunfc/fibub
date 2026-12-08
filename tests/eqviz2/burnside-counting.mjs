// Checks for src/lib/sci/burnside-counting.ts (node tests/eqviz2/burnside-counting.mjs)
import assert from 'node:assert/strict';
import * as B from '../../src/lib/sci/burnside-counting.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const eq = (a, b, m) => { assert.equal(String(a), String(b), m); n++; };

// 1. Binary necklaces (OEIS A000031), n = 1..12: 2, 3, 4, 6, 8, 14, 20, 36, 60, 108, 188, 352
const A31 = [2, 3, 4, 6, 8, 14, 20, 36, 60, 108, 188, 352];
A31.forEach((v, i) => eq(B.burnside(B.ring(i + 1, false).perms, 2), v, `necklaces n=${i + 1}`));
// 2. Binary bracelets (A000029): 2, 3, 4, 6, 8, 13, 18, 30, 46, 78, 126, 224
[2, 3, 4, 6, 8, 13, 18, 30, 46, 78, 126, 224].forEach((v, i) => eq(B.burnside(B.ring(i + 1, true).perms, 2), v, `bracelets n=${i + 1}`));
// 3. Three-colour five-bead: 51 necklaces, 39 bracelets
eq(B.burnside(B.ring(5, false).perms, 3), 51, '5 beads 3 colours necklaces'); eq(B.burnside(B.ring(5, true).perms, 3), 39, '5 beads 3 colours bracelets');
// 4. Cube faces: rotations 2 -> 10, 3 -> 57, 4 -> 240 (formula (k^6+3k^4+12k^3+8k^2)/24); with mirror images 3 -> 56
eq(B.burnside(B.cube('faces', false).perms, 2), 10, 'cube faces 2 colours'); eq(B.burnside(B.cube('faces', false).perms, 3), 57, 'cube faces 3 colours'); eq(B.burnside(B.cube('faces', false).perms, 4), 240, 'cube faces 4 colours'); eq(B.burnside(B.cube('faces', true).perms, 3), 56, 'cube faces 3 colours with mirror images');
ok(B.cube('faces', false).perms.length === 24 && B.cube('faces', true).perms.length === 48, 'cube group sizes 24 and 48');
// 5. Cube vertices 2 colours: 23 by rotation, 22 with reflections; edges: 218
eq(B.burnside(B.cube('vertices', false).perms, 2), 23, 'cube vertices'); eq(B.burnside(B.cube('vertices', true).perms, 2), 22, 'cube vertices with mirror'); eq(B.burnside(B.cube('edges', false).perms, 2), 218, 'cube edges');
// 6. 3x3 black-and-white boards: 140 up to turning, 102 up to turning and flipping; all tic-tac-toe fills 2862
eq(B.burnside(B.square(3, false).perms, 2), 140, '3x3 turns'); eq(B.burnside(B.square(3, true).perms, 2), 102, '3x3 turns and flips'); eq(B.burnside(B.square(3, true).perms, 3), 2862, 'tic-tac-toe fills');
// 7. Real tic-tac-toe: 5478 legal positions, 765 essentially different
const legal = B.ttLegal(); eq(legal.length, 5478, 'legal tic-tac-toe boards'); eq(B.orbitsOf(legal, B.square(3, true).perms, 3), 765, 'legal boards up to symmetry');
// 8. Cycle types: cube-face turn classes: 1 identity (x1^6), 6 quarter turns (x1^2 x4), 3 half turns of faces (x1^2 x2^2), 8 corner turns (x3^2), 6 edge turns (x2^3)
const cl = B.classes(B.cube('faces', false).perms, B.cube('faces', false).names, 2).map((c) => `${c.type}:${c.count}`).sort();
eq(cl.join(' '), ['x1^2 x2^2:3', 'x1^2 x4:6', 'x1^6:1', 'x2^3:6', 'x3^2:8'].sort().join(' '), 'cube face classes');
// 9. Pattern inventory: 2-colour 6-bead bracelets by number of black beads 1, 1, 3, 3, 3, 1, 1 (sum 13); cube faces with 2 colours: 1, 1, 2, 2, 2, 1, 1 (sum 10)
eq(B.inventory(B.ring(6, true).perms, 2).map((r) => r.n).join(','), '1,1,3,3,3,1,1', 'bracelet inventory'); eq(B.inventory(B.cube('faces', false).perms, 2).map((r) => r.n).join(','), '1,1,2,2,2,1,1', 'cube inventory');
// 10. Listing the patterns matches the count, and mirror pairs: 14 necklaces minus 13 bracelets = 1 pair = 2 chiral necklaces
const r6 = B.ring(6, false), list = B.enumerate(r6.perms, 2, 150000, r6.mirror);
eq(list.length, 14, 'listed 6-bead necklaces'); eq(list.filter((p) => p.chiral).length, 2, 'two chiral 6-bead necklaces'); eq(list.reduce((a, p) => a + p.orbit, 0), 64, 'orbit sizes add up to 2^6');
// 11. Naive division is wrong: 2^6 / 6 = 10.67, true necklaces 14
ok(Math.abs(B.naive(6, 2, 6) - 10.6667) < 1e-3 && B.naive(6, 2, 6) !== 14, 'dividing by the group size misses symmetric colourings');
// 12. Large counts stay exact: 4-colour 30-bead necklaces = (1/30) sum phi(d) 4^(30/d)
eq(B.burnside(B.ring(30, false).perms, 4), 38430716856090160n, '30 beads 4 colours (independent sum of 4^gcd(30,r) / 30)');
// 13. (#174) m x m x m box of cells under the 24 rotations of the cube (48 with mirror-type symmetries). Reference: an independent C brute force written for this check
// (canonical-form orbit count over every colouring, signed-permutation group built separately from the library): 2x2x2 k=2,3,4 -> 23, 333, 2916 (rotations); 22, 267 (k=2,3 with reflections);
// 3x3x3 k=2 -> 5,605,504 (rotations), 2,852,288 (with reflections); 1x1x1 k=5 -> 5.
for (const [m, k, fl, want] of [[2, 2, false, 23n], [2, 3, false, 333n], [2, 4, false, 2916n], [2, 2, true, 22n], [2, 3, true, 267n], [3, 2, false, 5605504n], [3, 2, true, 2852288n], [1, 5, false, 5n]]) eq(B.burnside(B.box(m, fl).perms, k), want, `box ${m}x${m}x${m}, ${k} colours, ${fl ? 'with mirror-type symmetries' : 'rotations only'}`);
ok(B.box(3, false).perms.length === 24 && B.box(3, true).perms.length === 48 && B.box(3, false).n === 27, 'box group sizes 24 and 48 on 27 cells');
ok(B.box(2, false).perms.every((p) => [...p].sort((a, b) => a - b).every((v, i) => v === i)), 'every box symmetry is a permutation');
for (const m of [1, 2, 3, 4, 5]) for (const k of [2, 3, 7]) eq(B.burnside(B.box(m, false).perms, k), B.boxCount(m, k), `closed-form cycle index of the box matches the permutation count (m=${m}, k=${k})`);
ok(B.cycleIndexText(B.box(2, false).perms) === 'Z = (1/24) (x1^8 + 8 x1^2 x3^2 + 9 x2^4 + 6 x4^2)', 'box 2 cycle index equals the cube-corner cycle index');
ok(B.cycleIndexText(B.box(3, false).perms) === 'Z = (1/24) (x1^27 + 9 x1^3 x2^12 + 8 x1^3 x3^8 + 6 x1^3 x4^6)', 'box 3 cycle index (27 cells)');
assert.throws(() => B.box(0, false), /whole number/); n++;
console.log(`burnside-counting: ${n} checks passed`);
