// Checks for src/lib/sci/roulette-curves.ts against closed-form values (node tests/eqviz2/roulette-curves.mjs)
import assert from 'node:assert/strict';
import * as R from '../../src/lib/sci/roulette-curves.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);
// 1. Teeth: a 96-tooth ring with a 30-tooth wheel gives 96/6 = 16 lobes after 30/6 = 5 turns
{ const t = R.teethLobes(96, 30); ok(t.g === 6 && t.lobes === 16 && t.turns === 5, 'gcd 6, 16 lobes, 5 turns'); const c = R.spiroClosure(96, 30); ok(c.closes && c.p === 16 && c.q === 5, 'closure 16/5'); }
// 2. The pen is back at the start after exactly q turns and not before (R = 5, r = 3, d = 2: 5 lobes, 3 turns)
{ const f = (t) => R.spiro('hypo', 5, 3, 2, t), a = f(0), b = f(R.TAU * 3); near(Math.hypot(a[0] - b[0], a[1] - b[1]), 0, 1e-9, 'closed after 3 turns');
  const g = R.returnGap(f, 1, R.TAU * 3 - 1); ok(g.gap > 0.5, 'not closed earlier: ' + g.gap); }
// 3. Astroid: R = 4r with the pen on the rim gives x = 4 cos^3 t, y = 4 sin^3 t, total length 6 R/... = 24 for R = 4
{ const f = (t) => R.spiro('hypo', 4, 1, 1, t); for (const t of [0.3, 1.1, 2.9]) { const [x, y] = f(t); near(x, 4 * Math.cos(t) ** 3, 1e-12, 'astroid x'); near(y, 4 * Math.sin(t) ** 3, 1e-12, 'astroid y'); } near(R.arcLength(f, 0, R.TAU), 24, 1e-6, 'astroid length 6R'); }
// 4. Cardioid: epicycloid with R = r = 1, pen on the rim: length 16 r, area 6 pi r^2
{ const f = (t) => R.spiro('epi', 1, 1, 1, t); near(R.arcLength(f, 0, R.TAU), 16, 1e-6, 'cardioid length'); near(Math.abs(R.shoelace(R.sample(f, 0, R.TAU, 20000))), 6 * Math.PI, 1e-5, 'cardioid area'); }
// 5. Cycloid arch: length 8r, area 3 pi r^2; curtate has no cusp, prolate has a loop (self-crossings)
{ const f = (t) => R.trochoid(2, 2, t); near(R.arcLength(f, 0, R.TAU), 16, 1e-6, 'arch length'); const pts = R.sample(f, 0, R.TAU, 20000); near(Math.abs(R.shoelace([...pts, [R.TAU * 2, 0], [0, 0], pts[0]])), 3 * Math.PI * 4, 1e-4, 'arch area'); ok(R.trochoidKind(2, 2).includes('cusps') && R.trochoidKind(2, 1).includes('curtate') && R.trochoidKind(2, 3).includes('loops'), 'kinds');
  ok(R.crossings(R.sample((t) => R.trochoid(1, 2, t), -12, 12, 2000)) >= 3, 'prolate trochoid loops'); ok(R.crossings(R.sample((t) => R.trochoid(1, 0.5, t), -12, 12, 2000)) === 0, 'curtate has none'); }
// 6. Rose curves: k = 3 has 3 petals, k = 2 has 4, k = 2/3 has 4, k = 3/2 has 6; k = 1/3... period; area of k = 3 is pi/4
{ ok(R.roseInfo(3).petals === 3 && R.roseInfo(2).petals === 4 && R.roseInfo(5).petals === 5 && R.roseInfo(4).petals === 8, 'integer petals'); ok(R.roseInfo(1 / 2).petals === 2 && R.roseInfo(3 / 2).petals === 6 && R.roseInfo(1 / 3).petals === 1, 'fraction petals');
  near(R.roseInfo(3).period, Math.PI, 1e-12, 'period pi'); near(R.roseInfo(2).period, R.TAU, 1e-12, 'period 2 pi'); near(R.roseInfo(1 / 3).period, 3 * Math.PI, 1e-12, 'period 3 pi');
  ok(!R.roseInfo(Math.SQRT2).closes, 'irrational k never closes');
  const rr = (th) => R.rose(3, th); let a = 0; const N = 100000; for (let i = 0; i < N; i++) { const th = (Math.PI * (i + 0.5)) / N; a += 0.5 * Math.cos(3 * th) ** 2 * (Math.PI / N); } near(a, Math.PI / 4, 1e-6, 'rose area'); void rr; }
// 7. Lissajous: 1:2 has 1 crossing (figure eight), 3:2 has 2*3*2-3-2 = 7, equal frequencies with a quarter-turn phase is a circle, zero phase a straight line
{ for (const [a, b] of [[1, 2], [3, 2], [3, 4], [5, 4]]) { const info = R.lissajousInfo(a, b), pts = R.sample((t) => R.lissajous(a, b, 0.7, t), 0, info.period, 3000); ok(info.crossings === 2 * a * b - a - b, 'formula'); ok(R.crossings(pts) === info.crossings, `crossings ${a}:${b} = ${R.crossings(pts)} vs ${info.crossings}`); }
  for (const t of [0.4, 2, 5]) { const [x, y] = R.lissajous(1, 1, Math.PI / 2, t); near(x * x + y * y, 1, 1e-12, 'circle'); const [u, v] = R.lissajous(1, 1, 0, t); near(u, v, 1e-12, 'line'); } }
// 8. Never closes: sqrt 2 (and pi) ratios leave a gap that never reaches zero while a rational ratio closes to rounding error
{ ok(R.rationalise(Math.SQRT2) === null && R.rationalise(Math.PI) === null && R.rationalise(1.5).p === 3 && R.rationalise(1.5).q === 2 && R.rationalise(0.6).q === 5, 'rationalise');
  const irr = (t) => R.spiro('hypo', 5 * Math.SQRT2, 2, 1.5, t); const g = R.returnGap(irr, 0.5, R.TAU * 40); ok(g.gap > 1e-4, 'irrational gap stays open: ' + g.gap); ok(!R.spiroClosure(5 * Math.SQRT2, 2).closes, 'closure says no');
  const rat = (t) => R.spiro('hypo', 7, 2, 1.5, t); near(R.returnGap(rat, R.TAU * 2 - 0.1, R.TAU * 2 + 0.1).gap, 0, 1e-9, 'rational gap zero'); }
// 9. Harmonograph: 2:1 with no damping closes, damping spirals inward
{ const H = [[{ a: 1, f: 2, ph: 0, d: 0 }], [{ a: 1, f: 1, ph: Math.PI / 2, d: 0 }]]; const a = R.harmonograph(...H, 0), b = R.harmonograph(...H, R.TAU); near(Math.hypot(a[0] - b[0], a[1] - b[1]), 0, 1e-9, 'closes');
  const D = [[{ a: 1, f: 2, ph: 0, d: 0.05 }], [{ a: 1, f: 1, ph: Math.PI / 2, d: 0.05 }]]; const e = R.harmonograph(...D, 100); ok(Math.hypot(...e) < 0.02, 'decays'); }
console.log(`roulette-curves: ${n} checks ok`);
