// Checks for src/lib/sci/mandelbrot-anatomy.ts against published facts (Douady and Hubbard 1984; Milnor, Dynamics in One Complex Variable; OEIS A000740).
import assert from 'node:assert/strict';
import * as M from '../../src/lib/sci/mandelbrot-anatomy.ts';
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
const near = (a, b, tol = 1e-9) => Math.hypot(a[0] - b[0], a[1] - b[1]) < tol;
// 1 main cardioid c = e^{it}/2 - e^{2it}/4: cusp 1/4 at t = 0, the root of the period-2 bulb -3/4 at t = pi, the rabbit root at t = 2pi/3
assert.ok(near(M.cardioid(0), [0.25, 0])); assert.ok(near(M.cardioid(Math.PI), [-0.75, 0])); assert.ok(near(M.bulbRoot(1, 3), [-0.125, 0.6495190528383289]));
for (const t of [0.3, 1, 2.5, 4]) { const cy = M.attractingCycle(M.cardioid(t).map((v, i) => v * 0.8)); assert.equal(cy.period, 1); }
ok('cardioid: t = 0 gives 1/4, t = pi gives -3/4, the 1/3 bulb root is -1/8 + 0.6495i; points well inside have period 1');
// 2 hyperbolic centres by Newton: periods 1..4 (c = 0, -1, -1.7548776662466927, -0.1225611668766537 + 0.7448617666197442i, -1.9407998065294847)
assert.ok(near(M.hyperbolicCentre([0.1, 0.1], 1), [0, 0])); assert.ok(near(M.hyperbolicCentre([-0.9, 0.1], 2), [-1, 0]));
assert.ok(near(M.hyperbolicCentre([-1.7, 0.1], 3), [-1.7548776662466927, 0])); assert.ok(near(M.hyperbolicCentre([-0.1, 0.7], 3), [-0.1225611668766537, 0.7448617666197442]));
assert.ok(near(M.hyperbolicCentre([-1.9, 0.01], 4), [-1.9407998065294847, 0]));
ok('Newton finds the centres 0, -1, the airplane -1.754878, the rabbit -0.122561 + 0.744862i and the period-4 real centre -1.940800');
// 3 number of hyperbolic components of each period: 1, 1, 3, 6, 15, 27 (OEIS A000740)
assert.deepEqual([1, 2, 3, 4, 5, 6].map((p) => M.allCentres(p).length), [1, 1, 3, 6, 15, 27]);
ok('component counts for periods 1 to 6: 1, 1, 3, 6, 15, 27');
// 4 bulb period equals the denominator q of the internal angle p/q, and the multiplier at the bulb centre is 0
for (const [p, q] of [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 7], [1, 6], [5, 8]]) { const c = M.bulbCentre(p, q); assert.ok(c, `${p}/${q}`); const cy = M.attractingCycle([c[0] * 0.999 + 0.001 * M.bulbRoot(p, q)[0], c[1] * 0.999 + 0.001 * M.bulbRoot(p, q)[1]], 70, 20000); assert.equal(cy.period, q, `${p}/${q}`); }
ok('the p/q bulbs for 1/2, 1/3, 2/3, 1/4, 3/4, 2/5, 3/7, 1/6, 5/8 have period q at their centres');
// 5 internal angle: the fixed point's multiplier 1 - sqrt(1 - 4c) has argument p/q all through the p/q bulb (and t/2pi on the cardioid at c(t))
for (const [p, q] of [[1, 3], [2, 5], [1, 4], [3, 7], [5, 8], [2, 3]]) { const r = M.bulbRoot(p, q), c = M.bulbCentre(p, q); for (const f of [0, 0.4, 0.9]) { const w = [r[0] + (c[0] - r[0]) * f, r[1] + (c[1] - r[1]) * f]; assert.ok(Math.abs(M.fixedAngle(w) - p / q) < 2e-3, `${p}/${q}: ${M.fixedAngle(w)}`); assert.deepEqual(M.nearestFraction(M.fixedAngle(w), q), [p, q]); } }
for (const t of [0.5, 1, 2, 3]) assert.ok(Math.abs(M.fixedAngle(M.cardioid(t)) - t / (2 * Math.PI)) < 1e-12);
// ... and the cycle's own multiplier has modulus 1 at the root and 0 at the centre, falling in between
const cy = M.attractingCycle([M.bulbCentre(1, 3)[0] + 1e-6, M.bulbCentre(1, 3)[1]], 70, 6000); assert.equal(cy.period, 3); assert.ok(Math.hypot(...cy.multiplier) < 1e-4);
ok('internal angle: 1 - sqrt(1-4c) has argument 1/3, 2/5, 1/4, 3/7, 5/8, 2/3 throughout those bulbs and t/2pi on the cardioid; cycle multiplier is 0 at a centre');
// 6 Farey rule: the biggest bulb between neighbours a/b and c/d is the mediant (a+c)/(b+d): 1/3 and 1/2 give 2/5; 0/1 and 1/2 give 1/3; parents of 3/7 are 2/5 and 1/2
assert.deepEqual(M.mediant(1, 3, 1, 2), [2, 5]); assert.deepEqual(M.mediant(0, 1, 1, 2), [1, 3]); assert.deepEqual(M.fareyParents(3, 7), [[2, 5], [1, 2]]); assert.deepEqual(M.fareyParents(2, 5), [[1, 3], [1, 2]]); assert.deepEqual(M.fareyParents(1, 2), [[0, 1], [1, 1]]);
// ... and the numbers back it up: of the p/q bulbs with q <= 12 between 1/3 and 1/2, the biggest (by distance from its root to its centre) is 2/5
const size = (p, q) => { const r = M.bulbRoot(p, q), c = M.bulbCentre(p, q); return Math.hypot(c[0] - r[0], c[1] - r[1]); };
const between = []; for (let q = 3; q <= 12; q++) for (let p = 1; p < q; p++) if (p / q > 1 / 3 + 1e-9 && p / q < 1 / 2 - 1e-9 && M.nearestFraction(p / q, q)[1] === q) between.push([p, q]);
const best = between.reduce((b, pq) => (size(...pq) > size(...b) ? pq : b)); assert.deepEqual(best, [2, 5]);
ok(`Farey rule: mediant of 1/3 and 1/2 is 2/5, and 2/5 is the biggest of the ${between.length} bulbs with q <= 12 between them`);
// 7 external rays that land at bulb roots: 1/2 -> 1/3 and 2/3; 1/3 -> 1/7 and 2/7; 2/5 -> 9/31 and 10/31; 1/4 -> 1/15 and 2/15 (Douady-Hubbard)
assert.deepEqual(M.bulbRays(1, 2), [1, 2]); assert.deepEqual(M.bulbRays(1, 3), [1, 2]); assert.deepEqual(M.bulbRays(2, 3), [5, 6]); assert.deepEqual(M.bulbRays(2, 5), [9, 10]); assert.deepEqual(M.bulbRays(1, 4), [1, 2]); assert.deepEqual(M.bulbRays(1, 5), [1, 2]);
ok('rays at bulb roots: 1/2 has 1/3, 2/3; 1/3 has 1/7, 2/7; 2/3 has 5/7, 6/7; 2/5 has 9/31, 10/31; 1/4 has 1/15, 2/15');
// 8 rays traced with Newton land where theory says: 1/2 at -2, 1/6 at i, 1/4 at -0.2281555 + 1.1151425i, 5/12 at -1.5436890 (all Misiurewicz points)
const land = (t, steps = 16) => { const r = M.externalRay(t, steps); return r[r.length - 1].c; };
assert.ok(near(land(1 / 2), [-2, 0], 1e-3)); assert.ok(near(land(1 / 6), [0, 1], 1e-3)); assert.ok(near(land(1 / 4), [-0.2281555, 1.1151425], 1e-3)); assert.ok(near(land(5 / 12), [-1.5436890, 0], 5e-3));
ok('rays 1/2, 1/6, 1/4, 5/12 land at -2, i, -0.22816 + 1.11514i and -1.54369');
// 9 broken: rays to parabolic points converge slowly. Ray 1/3 is still ~0.2 from -3/4 after 16 halvings of the potential, and closer after more
const d = (steps) => { const c = land(1 / 3, steps); return Math.hypot(c[0] + 0.75, c[1]); };
assert.ok(d(8) > d(12) && d(12) > d(16) && d(16) > 0.1 && d(18) < d(16)); assert.ok(Math.abs(land(1 / 3, 18)[0] + 0.75) < 0.2);
ok(`parabolic landing is slow: ray 1/3 is ${d(8).toFixed(2)}, ${d(12).toFixed(2)}, ${d(16).toFixed(2)} from -3/4 after 8, 12, 16 potential halvings`);
// 10 Misiurewicz points: -2 (preperiod 2, period 1), i and -i (2, 2), three of (3, 1): -0.22816 +- 1.11514i and -1.54369; orbit of i is i, -1+i, -i, -1+i
assert.deepEqual(M.allMisiurewicz(2, 1).map((c) => Math.round(c[0] * 1e6)), [-2e6]); const m22 = M.allMisiurewicz(2, 2); assert.equal(m22.length, 2); assert.ok(near(m22[0], [0, -1], 1e-9) && near(m22[1], [0, 1], 1e-9));
const m31 = M.allMisiurewicz(3, 1); assert.equal(m31.length, 3); assert.ok(near(m31[0], [-1.543689012692076, 0], 1e-9)); assert.ok(near(m31[1], [-0.2281554999, -1.1151425080], 1e-6));
ok('Misiurewicz points: -2 (k=2, p=1), +-i (2, 2), and three with (3, 1) including -1.543689 and -0.228155 +- 1.115143i');
// 11 membership: known points. 0, -1, -2, 1/4, i are in; 1/4 + 0.01 and 0.5 are out
for (const c of [[0, 0], [-1, 0], [-2, 0], [0.25, 0], [0, 1], [-0.75, 0], [-0.1226, 0.7449]]) assert.ok(M.inSet(c), String(c)); for (const c of [[0.26, 0], [0.5, 0], [-2.01, 0], [1, 1], [-0.75, 0.2]]) assert.ok(!M.inSet(c, 4000), String(c));
ok('membership: 0, -1, -2, 1/4, -3/4, i are in; 0.26, 0.5, -2.01, 1+i are out');
// 12 angle behaviour under doubling: odd denominators repeat (landing at bulb roots), even denominators fall into a cycle after a few steps (Misiurewicz points); 1/3 lands at -3/4 and 1/7 at the 1/3-bulb root
assert.deepEqual(M.classifyAngle(1, 3), { a: 1, b: 3, kind: 'periodic', preperiod: 0, period: 2 }); assert.equal(M.classifyAngle(1, 7).period, 3); assert.equal(M.classifyAngle(9, 31).period, 5);
assert.deepEqual(M.classifyAngle(1, 6), { a: 1, b: 6, kind: 'preperiodic', preperiod: 1, period: 2 }); assert.deepEqual(M.classifyAngle(1, 4), { a: 1, b: 4, kind: 'preperiodic', preperiod: 2, period: 1 }); assert.deepEqual(M.classifyAngle(5, 12), { a: 5, b: 12, kind: 'preperiodic', preperiod: 2, period: 2 });
assert.ok(near(M.knownLanding(1, 3), [-0.75, 0])); assert.ok(near(M.knownLanding(2, 3), [-0.75, 0])); assert.ok(near(M.knownLanding(1, 7), M.bulbRoot(1, 3))); assert.ok(near(M.knownLanding(10, 31), M.bulbRoot(2, 5))); assert.equal(M.knownLanding(3, 7), null); assert.ok(near(M.knownLanding(0, 1), [0.25, 0]));
assert.deepEqual(M.parseAngle('2/6'), { a: 1, b: 3, v: 1 / 3 }); assert.equal(M.parseAngle('0.25').a, 1); assert.equal(M.parseAngle('0.25').b, 4); assert.equal(M.parseAngle('x'), null);
ok('angles: 1/3 and 1/7 repeat with periods 2 and 3; 1/6, 1/4 and 5/12 are preperiodic; known landings -3/4, rabbit root, 2/5 root; parsing of 2/6 and 0.25');
console.log(`mandelbrot-anatomy: ${n} checks passed`);
