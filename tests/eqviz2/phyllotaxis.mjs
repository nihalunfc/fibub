// Checks for src/lib/sci/phyllotaxis.ts against closed forms and published values.
import assert from 'node:assert/strict';
import * as P from '../../src/lib/sci/phyllotaxis.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
const ok = (m) => console.log('ok', m);
// 1 golden angle = 360(1 - 1/phi) = 137.5077640500378 degrees (Vogel 1979; Wikipedia "Golden angle")
near(P.GOLDEN_ANGLE, 137.5077640500378, 1e-12, 'golden angle'); near(P.GOLDEN_ANGLE, 360 * (1 - 1 / P.PHI), 1e-12, 'golden angle 2');
near(P.LUCAS_ANGLE, 360 / (P.PHI + 2), 1e-12, 'Lucas angle'); near(P.LUCAS_ANGLE, 99.5015528, 1e-6, 'Lucas angle value');
ok('golden angle 137.50776405 deg = 360(1-1/phi); Lucas angle 99.50155 deg');
// 2 Vogel's model: seed n at radius c sqrt(n), angle n*alpha; seed 4 at alpha = 90 is at (0, 2)... seed 1 at angle 90 -> (0,1)
const s = P.vogel(6, 90, 2);
near(s.x[1], 0, 1e-12, 'x1'); near(s.y[1], 2, 1e-12, 'y1'); near(s.x[4], 4, 1e-12, 'x4'); near(Math.hypot(s.x[5], s.y[5]), 2 * Math.sqrt(5), 1e-12, 'r5');
ok('Vogel: radius c*sqrt(n), angle n*alpha');
// 3 the continued fraction of the golden angle / 360 is [0; 2, 1, 1, 1, ...] (all ones after the 2)
const cf = P.cfFloat(P.GOLDEN_ANGLE / 360, 12);
assert.deepEqual(cf.slice(0, 11), [0, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
assert.deepEqual(P.convergents(cf).slice(0, 6).map((c) => `${c.p}/${c.q}`), ['0/1', '1/2', '1/3', '2/5', '3/8', '5/13']);
assert.deepEqual(P.cfFloat(0.25), [0, 4]);
ok('golden angle / 360 = [0; 2, 1, 1, 1, ...], convergents 1/2, 1/3, 2/5, 3/8, 5/13 (Fibonacci ratios)');
// 4 rational angles: 90 -> 4 spokes, 144 -> 5 (2/5), 120 -> 3, 137.5 = 55/144 -> 144; golden is not rational
assert.deepEqual(P.rationalSpokes(90), { p: 1, q: 4 }); assert.deepEqual(P.rationalSpokes(144), { p: 2, q: 5 }); assert.equal(P.rationalSpokes(120).q, 3);
assert.deepEqual(P.rationalSpokes(137.5), { p: 55, q: 144 }); assert.equal(P.rationalSpokes(P.GOLDEN_ANGLE), null); assert.equal(P.rationalSpokes(360).q, 1);
ok('rational angles give q spokes: 90 -> 4, 144 -> 5, 120 -> 3, 137.5 = 55/144; golden angle none');
// 5 parastichies of the golden-angle sunflower are consecutive Fibonacci numbers, at several sizes; Lucas angle gives Lucas numbers
const F = new Set(P.fibs(1000));
for (const n of [200, 500, 1000, 3000]) { const q = P.parastichies(n, P.GOLDEN_ANGLE); assert.ok(F.has(q.a) && F.has(q.b), `fib ${n}: ${q.a},${q.b}`); const [lo, hi] = [q.a, q.b].sort((x, y) => x - y); const f = P.fibs(1000); assert.equal(f[f.indexOf(lo) + 1], hi, `consecutive ${n}`); }
const L = P.parastichies(1500, P.LUCAS_ANGLE); const lucas = new Set([18, 29, 47, 76, 123, 199]); assert.ok(lucas.has(L.a) && lucas.has(L.b), `lucas ${L.a},${L.b}`);
ok('golden-angle parastichy counts are consecutive Fibonacci numbers (n = 200 ... 3000); Lucas angle gives Lucas numbers');
// 6 packing: golden angle is the best among nearby angles; rational angles pack terribly; 90 degrees gives (almost) no gaps between seeds on spokes
const g = P.packing(1000, P.GOLDEN_ANGLE).fraction;
for (const a of [137.0, 137.3, 137.4, 137.6, 137.7, 138.0, 90, 120, 144]) assert.ok(P.packing(1000, a).fraction < g, `golden beats ${a}`);
assert.ok(g > 0.7 && g < 0.9069 / 0.9069, `golden fraction ${g}`);
assert.ok(P.packing(1000, 90).fraction < 0.01);
ok(`packing: golden angle ${(g * 100).toFixed(1)}% of the hexagonal limit beats 137.0-138.0 and 90, 120, 144 degrees`);
// 7 hexagonal limit: a perfect hexagonal lattice has cover = pi/(2 sqrt 3)
near(Math.PI / (2 * Math.sqrt(3)), 0.9068996821, 1e-9, 'hex density');
// 8 the golden angle is the one that stays good at EVERY size: its efficiency is steady (about 77%) from 300 to 3000 seeds, while each nearby angle drops badly at some size
const sizes = [300, 500, 800, 1200, 2000, 3000];
const gs = sizes.map((n) => P.packing(n, P.GOLDEN_ANGLE).fraction);
assert.ok(Math.max(...gs) - Math.min(...gs) < 0.02, `golden steady ${gs}`);
for (const a of [137.0, 137.1, 137.3, 137.4, 137.6, 137.7, 137.9, 138.0, 138.5]) { const m = Math.min(...sizes.map((n) => P.packing(n, a).fraction)); assert.ok(m < Math.min(...gs) - 0.1, `${a} dips to ${m}`); }
ok(`golden angle steady at ${(Math.min(...gs) * 100).toFixed(0)}-${(Math.max(...gs) * 100).toFixed(0)}% for 300-3000 seeds; nine nearby angles each drop by more than 10 points at some size`);
// 9 cylinder view
const c = P.cylinder(5, 90, 1); near(c.x[1], 1, 1e-12, 'cyl x'); near(c.depth[2], -1, 1e-12, 'cyl depth'); near(c.z[4], 4, 1e-12, 'cyl z');
ok('cylinder view: x = sin(n alpha), depth = cos(n alpha), height n h');
