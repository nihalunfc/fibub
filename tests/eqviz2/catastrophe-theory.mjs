// Checks for src/lib/sci/catastrophe-theory.ts (node tests/eqviz2/catastrophe-theory.mjs)
import assert from 'node:assert/strict';
import * as C from '../../src/lib/sci/catastrophe-theory.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);
let seed = 11; const rnd = (a, b) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647);
const { CATS } = C;

// 1. Real roots: (x+2)(x-1)^2 = x^3 - 3x + 2 has roots -2 and 1 (double); x^4 - 1 has -1 and 1; x^5 - 5x^3 + 4x has five
ok(JSON.stringify(C.realRoots([2, -3, 0, 1]).map((r) => +r.toFixed(6))) === '[-2,1]', 'cubic with a double root');
ok(C.realRoots([-1, 0, 0, 0, 1]).length === 2, 'x^4 - 1');
{ const r = C.realRoots([0, 4, 0, -5, 0, 1]); ok(r.length === 5 && [-2, -1, 0, 1, 2].every((v, i) => Math.abs(r[i] - v) < 1e-9), 'five real roots of x(x^2-1)(x^2-4)'); }
// 2. Fold V = x^3/3 + a x: equilibria x = +-sqrt(-a) for a < 0 (a minimum at +sqrt(-a), a maximum at -sqrt(-a)), none for a > 0, one degenerate point at a = 0
{ const e = C.equilibria(CATS.fold, [-4]); ok(e.length === 2 && Math.abs(e[0].x + 2) < 1e-9 && !e[0].stable && Math.abs(e[1].x - 2) < 1e-9 && e[1].stable, 'fold at a = -4'); ok(C.equilibria(CATS.fold, [1]).length === 0, 'no equilibrium for a > 0'); ok(C.equilibria(CATS.fold, [0]).length === 1 && !C.equilibria(CATS.fold, [0])[0].stable, 'degenerate at a = 0 (V\'\' = 0, not a minimum)'); }
// 3. Cusp: three equilibria exactly inside 4 a^3 + 27 b^2 < 0 (checked at random points), one outside; on the curve a double root
{
  let inside = 0, outside = 0;
  for (let i = 0; i < 4000; i++) { const a = rnd(-6, 3), b = rnd(-6, 6), d = C.cuspDelta(a, b); if (Math.abs(d) < 1e-3) continue; const k = C.countEquilibria(CATS.cusp, [a, b]); if (d > 0) { ok(k === 3, `3 equilibria inside at a=${a}, b=${b}, got ${k}`); inside++; } else { ok(k === 1, `1 equilibrium outside at a=${a}, b=${b}, got ${k}`); outside++; } }
  ok(inside > 300 && outside > 1000, 'both regions sampled');
  for (const a of [-0.5, -1, -3, -7]) { const b = C.cuspB(a), x = Math.sqrt(-a / 3), p = (xx) => xx ** 3 + a * xx + b, q = (xx) => 3 * xx * xx + a; const xs = [x, -x].find((v) => Math.abs(p(v)) < 1e-9); ok(xs !== undefined && Math.abs(q(xs)) < 1e-9, `double root on the curve at a=${a}`); }
  near(C.cuspB(-3), 2, 1e-12, 'a = -3: bifurcation at b = +-2');
}
// 4. The other common form V = x^4 + a x^2 + b x has its set at 8 a^3 + 27 b^2 = 0; the standard form x^4/4 + a x^2/2 + b x gives 4 a^3 + 27 b^2 = 0
{ for (const a of [-1, -2.5]) { const b = C.cuspBScaled(a); const p = [b, 2 * a, 0, 4], dd = C.polyDer(p); const r = C.realRoots(p); ok(r.some((x) => Math.abs(C.polyEval(dd, x)) < 1e-6), `double root of 4x^3 + 2ax + b at a=${a}`); near(8 * a ** 3 + 27 * b * b, 0, 1e-12, '8a^3 + 27b^2 = 0'); } near(C.cuspBScaled(-1) / C.cuspB(-1), Math.sqrt(2), 1e-12, 'scaling between the two forms is sqrt 2'); }
// 5. The famous 3/2 power: the cusp opens like (-a)^(3/2), so quadrupling |a| multiplies the width by 8
near(C.cuspB(-4) / C.cuspB(-1), 8, 1e-12, 'cusp width exponent 3/2');
// 6. Swallowtail: the surface (a, -4t^3 - 2at, 3t^4 + at^2) has V' = V'' = 0 at x = t; the cuspidal edge has V''' = 0 too; the self-crossing line (b = 0, c = a^2/4) has two double roots +-sqrt(-a/2)
for (const [a, t] of [[-1, 0.7], [0.5, -1.2], [-3, 1.9], [2, 0.3]]) { const [aa, b, c] = C.swallowtailPoint(a, t), p = CATS.swallowtail.dV([aa, b, c]); near(C.polyEval(p, t), 0, 1e-9, 'V\' = 0'); near(C.polyEval(C.polyDer(p), t), 0, 1e-9, 'V\'\' = 0'); }
for (const t of [0.4, 1, -1.3]) { const [a, b, c] = C.swallowtailEdge(t), p = CATS.swallowtail.dV([a, b, c]); near(C.polyEval(p, t), 0, 1e-9, 'edge V\'=0'); near(C.polyEval(C.polyDer(p), t), 0, 1e-9, 'edge V\'\'=0'); near(C.polyEval(C.polyDer(C.polyDer(p)), t), 0, 1e-9, 'edge V\'\'\'=0'); }
for (const pp of [0.6, 1.5]) { const [a, b, c] = C.swallowtailCross(pp), p = CATS.swallowtail.dV([a, b, c]); for (const x of [pp, -pp]) { near(C.polyEval(p, x), 0, 1e-9, 'self-crossing V\'=0'); near(C.polyEval(C.polyDer(p), x), 0, 1e-9, 'self-crossing V\'\'=0'); } near(c, a * a / 4, 1e-12, 'c = a^2/4'); }
// 7. Swallowtail regions: for a > 0 there are never more than 2 equilibria; for a < 0 there is a pocket with 4 (two minima), and 0, 2 or 4 everywhere
{ let max = 0, odd = 0; for (let i = 0; i < 3000; i++) { const b = rnd(-5, 5), c = rnd(-5, 5), k = C.countEquilibria(CATS.swallowtail, [1, b, c]); max = Math.max(max, k); if (k % 2) odd++; } ok(max <= 2 && odd === 0, 'a > 0: at most 2'); }
{ const seen = new Set(); for (let i = 0; i < 6000; i++) { const b = rnd(-4, 4), c = rnd(-3, 4), e = C.equilibria(CATS.swallowtail, [-3, b, c]); seen.add(e.length); if (e.length === 4) ok(e.filter((q) => q.stable).length === 2, 'four equilibria = 2 minima + 2 maxima'); } ok(seen.has(4) && seen.has(2) && seen.has(0) && !seen.has(1) && !seen.has(3), 'a < 0 counts ' + [...seen]); }
// 8. Butterfly: (a,b,c,d) = (-5,0,4,0) is x(x^2-1)(x^2-4) with five equilibria (three minima); the curve in the (c,d) plane has V' = V'' = 0 at x = t
{ const e = C.equilibria(CATS.butterfly, [-5, 0, 4, 0]); ok(e.length === 5 && e.filter((q) => q.stable).length === 3, 'five equilibria, three minima'); for (const [a, b, t] of [[-5, 0, 1.3], [-2, 1, -0.8], [1, -1, 0.4]]) { const cur = C.butterflyCurve(a, b, 2, 4), p = CATS.butterfly.dV([a, b, -5 * t ** 4 - 3 * a * t * t - 2 * b * t, 4 * t ** 5 + 2 * a * t ** 3 + b * t * t]); near(C.polyEval(p, t), 0, 1e-9, 'butterfly V\' = 0'); near(C.polyEval(C.polyDer(p), t), 0, 1e-9, 'butterfly V\'\' = 0'); ok(cur.length === 5, 'curve points'); } }
// 9. Hysteresis in the cusp, a = -3: sweeping b up from -3 the state jumps at b = +2 from x = 1 to x = -2; sweeping down it jumps at b = -2 from x = -1 to x = 2 (the jumps are in different places = hysteresis); with noise (Maxwell) it jumps at b = 0
{
  const bs = Array.from({ length: 601 }, (_, i) => -3 + i * 0.01), up = C.follow(CATS.cusp, bs.map((b) => [-3, b]), null), dn = C.follow(CATS.cusp, bs.slice().reverse().map((b) => [-3, b]), null);
  ok(up.jumps.length === 1 && Math.abs(bs[up.jumps[0].i] - 2) < 0.02 && Math.abs(up.jumps[0].from - 1) < 0.15 && Math.abs(up.jumps[0].to + 2) < 0.1, 'upward jump at b = 2: ' + JSON.stringify(up.jumps));
  ok(dn.jumps.length === 1 && Math.abs(bs.slice().reverse()[dn.jumps[0].i] + 2) < 0.02 && Math.abs(dn.jumps[0].to - 2) < 0.1, 'downward jump at b = -2');
  const mx = C.follow(CATS.cusp, bs.map((b) => [-3, b]), null, 'maxwell'); ok(mx.jumps.length === 1 && Math.abs(bs[mx.jumps[0].i]) < 0.02, 'Maxwell jump at b = 0');
  const smooth = C.follow(CATS.cusp, bs.map((b) => [2, b]), null); ok(smooth.jumps.length === 0, 'a > 0: no jump, the response is smooth');
}
// 10. Fold: a ball in the minimum x = sqrt(-a) rolls away for ever once a passes 0 (nothing left to roll into)
{ const path = Array.from({ length: 21 }, (_, i) => [-1 + i * 0.1]); const f = C.follow(CATS.fold, path, 1); ok(f.lost && f.x[0] === 1 && !Number.isFinite(f.x[f.x.length - 1]), 'the state is lost after the fold'); ok(Number.isNaN(C.rollDown(CATS.fold, [1], 0.3)), 'no equilibrium to roll to'); }
// 11. Zeeman's catastrophe machine: the energy is the sum of two spring energies; one resting angle far from the lobes, two inside; moving the hand up through the lobe at x = -1.5 the disc jumps at y = +0.65 and back at y = -0.65
{
  const m = C.ZEEMAN;
  near(C.machineEnergy(m, 0, [1.7, 0]), 0.5 * (Math.hypot(1 + 2.2, 0) - 1.2) ** 2 + 0.5 * (0.7 - 1.2) ** 2, 1e-12, 'spring energy');
  ok(C.machineStates(m, [0, 3]) === 1 && C.machineStates(m, [-1.5, 0]) === 2 && C.machineStates(m, [-1.5, 2]) === 1, 'one or two resting angles');
  const pts = Array.from({ length: 601 }, (_, i) => [-1.5, -3 + i * 0.01]), up = C.machineFollow(m, pts, null), dn = C.machineFollow(m, pts.slice().reverse(), null);
  ok(up.jumps.length === 1 && Math.abs(pts[up.jumps[0]][1] - 0.65) < 0.03, 'jump going up at y = ' + (up.jumps.length ? pts[up.jumps[0]][1] : 'none'));
  ok(dn.jumps.length === 1 && Math.abs(pts.slice().reverse()[dn.jumps[0]][1] + 0.65) < 0.03, 'jump going down at y = -0.65 (different place: hysteresis)');
  // mirror symmetry of the machine in the x axis: the minima for W = (x, y) and (x, -y) are mirror images
  const a = C.machineMinima(m, [-1.2, 0.4]).map((t) => t).sort(), b = C.machineMinima(m, [-1.2, -0.4]).map((t) => -t).sort(); ok(a.length === b.length && a.every((t, i) => Math.abs(t - b[i]) < 1e-6), 'mirror symmetry');
}
console.log(`catastrophe-theory: ${n} checks passed`);
