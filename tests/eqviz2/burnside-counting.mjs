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
console.log(`burnside-counting: ${n} checks passed`);
