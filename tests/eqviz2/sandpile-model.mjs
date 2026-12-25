// Checks for src/lib/sci/sandpile-model.ts against published sandpile facts (Dhar 1990; OEIS A007341; Bak-Tang-Wiesenfeld 1987).
import assert from 'node:assert/strict';
import * as S from '../../src/lib/sci/sandpile-model.ts';
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
// 1 the identity of the 3x3 sandpile group is the well-known 2 1 2 / 1 0 1 / 2 1 2
assert.equal(Array.from(S.identity(3)).join(' '), '2 1 2 1 0 1 2 1 2');
ok('identity element of the 3x3 grid is 212/101/212');
// 2 identity property: e + a = a for every recurrent a, and e + e = e (n = 2..9)
for (let k = 2; k <= 9; k++) { const e = S.identity(k); assert.deepEqual(S.addPiles(e, e, k), e); const r = S.rng(k); const q = new Int32Array(k * k); for (let i = 0; i < k * k; i++) q[i] = Math.floor(r() * 4); const a = S.addPiles(e, q, k); assert.ok(S.isRecurrent(a, k)); assert.deepEqual(S.addPiles(e, a, k), a); assert.ok(S.isRecurrent(e, k)); }
ok('e + e = e and e + a = a for 2x2 up to 9x9 (a recurrent)');
// 3 order of the sandpile group = spanning trees of the grid with a sink (OEIS A007341: 1, 4, 192, 100352, 557568000, 32565539635200; the 1 is the empty grid)
assert.deepEqual([1, 2, 3, 4, 5].map((k) => S.groupOrder(k)), [4n, 192n, 100352n, 557568000n, 32565539635200n]);
ok('group order (determinant of the toppling matrix) for 1x1 to 5x5: 4, 192, 100352, 557568000, 32565539635200');
// 4 brute force count of recurrent configurations agrees: 4 on 1x1, 192 on 2x2, 100352 on 3x3
assert.equal(S.countRecurrent(1), 4); assert.equal(S.countRecurrent(2), 192); assert.equal(S.countRecurrent(3), 100352);
ok('counting recurrent configurations by burning test: 4, 192, 100352 (same as the determinants)');
// 5 four grains at the centre make a plus of single grains and nothing else; grains are conserved except those that leave the edge
const p = S.pileAtCentre(4, 7); assert.equal(p.total(), 4); assert.equal(p.h[3 * 7 + 3], 0); for (const [x, y] of [[3, 2], [3, 4], [2, 3], [4, 3]]) assert.equal(p.h[y * 7 + x], 1);
const big = S.pileAtCentre(1000, 41); let mx = 0; for (const v of big.h) mx = Math.max(mx, v); assert.ok(mx <= 3 && big.total() === 1000, 'no loss while far from the edge');
ok('4 grains at one site give a plus of four 1s; 1000 grains settle with every site at most 3 and none lost');
// 6 abelian property: stack, queue and sweep order give the same pile and the same number of topplings at every site
const r = S.rng(5); const A = new S.Sandpile(20); for (let i = 0; i < 400; i++) A.h[i] = Math.floor(r() * 30);
const B = A.clone(), C = A.clone(); const oa = new Int32Array(400), ob = new Int32Array(400), oc = new Int32Array(400);
const x = A.settleAll({ order: 'stack', odometer: oa }), y = B.settleAll({ order: 'queue', odometer: ob }), z = C.settleAll({ order: 'sweep', odometer: oc });
assert.deepEqual(A.h, B.h); assert.deepEqual(A.h, C.h); assert.deepEqual(oa, ob); assert.deepEqual(oa, oc); assert.equal(x.topples, y.topples); assert.equal(y.topples, z.topples);
ok('three toppling orders give the same final pile and the same topple count at every site');
// 7 all-3 pile plus one grain at the centre: every site topples at least once (the largest possible avalanche) and the pile returns to a stable state
const m = new S.Sandpile(15); m.fill(3); const g = m.drop(7, 7); assert.equal(g.area, 225); assert.ok(g.done); for (const v of m.h) assert.ok(v >= 0 && v <= 3);
ok('one grain on the all-3 pile topples all 225 sites of a 15x15 grid');
// 8 closed walls conserve grains and never settle when there are too many: gives up at the cap
const c = new S.Sandpile(8); c.fill(3); const cr = c.drop(3, 3, 1, { closed: true, maxTopples: 100000 }); assert.equal(cr.done, false); assert.equal(c.total(), 8 * 8 * 3 + 1);
const c2 = new S.Sandpile(6); c2.drop(2, 2, 3, { closed: true }); assert.equal(c2.total(), 3);
ok('closed walls: 3-per-site plus one grain never settles (stopped at the cap, grains conserved); a small pile does settle');
// 9 driven pile: mean grains per site settles just under 17/8 = 2.125 (Priezzhev, infinite grid), avalanches are power-law spread
const dens = [8, 16, 32].map((L) => { const s = new S.Sandpile(L); return S.drive(s, L * L * 40, 11, L * L * 8).density; });
assert.ok(dens.every((d) => d > 1.95 && d < 2.125) && dens[2] > 2.05, dens.join());
const s64 = new S.Sandpile(48); const d64 = S.drive(s64, 48 * 48 * 40, 3, 48 * 48 * 8); const f = S.fitPowerLaw(d64.areas, 1, 4, 0.7);
assert.ok(f.slope < -0.8 && f.slope > -1.5, 'slope ' + f.slope);
ok(`mean density ${dens.map((d) => d.toFixed(3)).join(', ')} (8, 16, 32 wide) stays just under 17/8; avalanche-size slope ${f.slope.toFixed(2)} (about -1)`);
// 10 finite-size cutoff: the biggest avalanche grows with the grid, and on a tiny grid it is capped by the grid itself
const maxA = (L) => { const s = new S.Sandpile(L); const d = S.drive(s, L * L * 40, 9, L * L * 6); return d.areas.reduce((a, b) => Math.max(a, b), 0); };
const a8 = maxA(8), a32 = maxA(32); assert.ok(a8 <= 64 && a32 > 4 * a8 && a32 <= 1024, `${a8} ${a32}`);
ok(`largest avalanche area is capped by the grid (8x8: ${a8} of 64 sites; 32x32: ${a32} of 1024)`);
console.log(`sandpile-model: ${n} checks passed`);
