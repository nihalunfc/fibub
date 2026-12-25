// Checks for src/lib/sci/eikonal-optics.ts (node tests/eqviz2/eikonal-optics.mjs)
import assert from 'node:assert/strict';
import * as O from '../../src/lib/sci/eikonal-optics.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);
const W3 = { xa: -3, xb: 3, ya: -3, yb: 3 };

// 1. Uniform glass: straight ray, optical length = n x length
{ const r = O.trace(() => 1.5, W3, 0, 0, Math.PI / 6, 4); const e = r.pts.at(-1); near(e[1] / e[0], Math.tan(Math.PI / 6), 1e-9, 'straight line'); near(r.opl, 1.5 * Math.hypot(...e), 1e-9, 'OPL = n L'); ok(r.outcome === 'left', 'leaves the window'); }
// 2. Parabolic graded index n = sqrt(1 - y^2): a ray launched flat at y0 = 0.3 follows y = y0 cos(x / sqrt(1 - y0^2)) (period set by the profile); momentum |p| = n all along
{ const nf = (x, y) => Math.sqrt(Math.max(1e-9, 1 - y * y)); const r = O.trace(nf, W3, 0, 0.3, 0, 3.5); for (const px of [1, 2, 2.9]) { const pt = r.pts.find((p) => p[0] >= px); near(pt[1], 0.3 * Math.cos(pt[0] / Math.sqrt(0.91)), 2e-5, 'fibre ray at x=' + px); } ok(r.invErr < 1e-8, '|p| = n kept: ' + r.invErr); }
// 3. Snell's law at a (smooth, steep) interface from n=1 to n=1.5: incidence 30 deg from the normal -> asin(sin30/1.5) = 19.47 deg
{ const nf = (x, y) => 1 + 0.5 * (1 + Math.tanh(-y / 0.01)) / 2 + 0 * x; // n = 1.5 below y=0 ... flipped below: n(1.5) for y<0, n(1) for y>0
  const r = O.trace((x, y) => 1.25 - 0.25 * Math.tanh(y / 0.01), W3, -1, 1, -Math.PI / 2 + Math.PI / 6, 12); const e = r.pts.at(-1), q = r.pts[r.pts.length - 40]; const dx = e[0] - q[0], dy = e[1] - q[1]; const ang = Math.atan2(Math.abs(dx), Math.abs(dy)); near((ang * 180) / Math.PI, (Math.asin(Math.sin(Math.PI / 6) / 1.5) * 180) / Math.PI, 5e-3, 'refraction angle in degrees'); void nf; }
// 4. Maxwell fish-eye n = 2 / (1 + r^2): every ray from P passes through the image -P/|P|^2, and all take the same optical time
{ const nf = (x, y) => 2 / (1 + x * x + y * y); const W = { xa: -4, xb: 4, ya: -4, yb: 4 }; const P = [0.5, 0], I = [-2, 0]; const opls = [];
  for (const th of [1.2, 2.0, 2.6]) { const r = O.trace(nf, W, P[0], P[1], th, 14); let k = r.pts.findIndex((q) => Math.hypot(q[0] - I[0], q[1] - I[1]) < 0.05); ok(k > 0, 'ray reaches the image area'); const part = r.pts.slice(0, k + 30); const c = O.closestApproach(part, I[0], I[1]); ok(c.d < 3e-4, `ray at ${th} passes through the image point (miss ${c.d})`); const pts = part.slice(0, c.i); pts.push([c.x, c.y]); opls.push(O.pathOPL(nf, pts)); }
  near(opls[0], opls[1], 2e-4, 'equal optical length (1)'); near(opls[1], opls[2], 2e-4, 'equal optical length (2)'); }
// 5. Luneburg lens n = sqrt(2 - r^2) for r <= 1: parallel rays focus at the opposite rim (1, 0)
{ const nf = (x, y) => Math.sqrt(Math.max(1, 2 - x * x - y * y)); for (const b of [0.3, 0.6]) { const r = O.trace(nf, W3, -3, b, 0, 12); const c = O.closestApproach(r.pts, 1, 0); ok(c.d < 5e-3, `Luneburg ray at height ${b} reaches the focus (miss ${c.d})`); } }
// 6. Fast marching: uniform n = 2 gives T = 2 x distance; fish-eye gives T = 2 atan(r) from the centre
{ const W = { xa: -2, xb: 2, ya: -2, yb: 2 }; const e = O.fastMarch(() => 2, W, 201, [[0, 0]]); near(O.sampleT(e, 1.2, 0.9), 2 * 1.5, 0.02, 'uniform T = 2 d'); const f = (x, y) => 2 / (1 + x * x + y * y); const e2 = O.fastMarch(f, W, 201, [[0, 0]]); for (const r of [0.5, 1, 1.5]) near(O.sampleT(e2, r, 0), 2 * Math.atan(r), 0.02, 'fish-eye T at r=' + r); ok(O.eikonalResidual(e2, f, [[0, 0]]) < 0.03, 'eikonal residual small: ' + O.eikonalResidual(e2, f, [[0, 0]])); }
// 7. Fermat: in uniform glass the straight line is the only ray from A to B and any bent path is longer; the true ray in a graded medium has stationary (here minimal) optical length
{ const A = [-2, 0], B = [2, 1]; const f = O.findRays(() => 1.3, W3, A, B, 90); ok(f.length === 1, 'one ray in uniform glass, got ' + f.length); near(f[0].opl, 1.3 * Math.hypot(4, 1), 1e-6, 'OPL = n |AB|');
  const bent = O.smoothPath([A, [-0.7, 1.2], [0.7, -0.5], B], 30); ok(O.pathOPL(() => 1.3, bent) > f[0].opl, 'a bent path is optically longer');
  const nf = (x, y) => Math.sqrt(Math.max(1e-9, 1 - 0.2 * y * y)); const g = O.findRays(nf, W3, [-2, 0.5], [2, 0.5], 120); ok(g.length >= 1, 'a ray exists in the fibre'); const best = g[0]; const alt = O.smoothPath([[-2, 0.5], [-0.7, 0.62], [0.7, 0.45], [2, 0.5]], 30); ok(O.pathOPL(nf, alt) > best.opl - 1e-9, 'a trial path is no shorter than the true ray'); }
// 8. Black-hole-like n = 1/(1 - 1/r): a ray aimed at the centre is swallowed, a distant one escapes
{ const nf = (x, y) => 1 / (1 - 1 / Math.hypot(x, y)); const W = { xa: -6, xb: 6, ya: -6, yb: 6 }; ok(O.trace(nf, W, -5, 0, 0, 40).outcome === 'absorbed', 'central ray absorbed'); ok(O.trace(nf, W, -5, 5, 0, 40).outcome === 'left', 'far ray escapes'); }
// 9. Mirage: with a hot (low n) layer next to the ground two different rays join the same two points (the direct and the bent image)
{ const nf = (x, y) => 1.9 - 0.9 * Math.exp(-(y + 2) / 1.5); const W = { xa: -5, xb: 5, ya: -2, yb: 2 }; const f = O.findRays(nf, W, [-4, 1], [4, 1], 240); ok(f.length >= 2, 'at least two rays reach the same point (two images), got ' + f.length); }
// 10. Caustic: a glass ball makes neighbouring parallel rays cross; a uniform medium never does
{ const ball = (x, y) => 1 + 0.5 * (1 - Math.tanh((Math.hypot(x, y) - 1) / 0.01)) / 2; const rays = []; for (let k = -8; k <= 8; k++) rays.push(O.trace(ball, W3, -3, 0.1 * k + 0.05, 0, 12)); ok(O.crossings(rays).length > 3, 'rays cross after the ball: ' + O.crossings(rays).length);
  const flat = []; for (let k = -8; k <= 8; k++) flat.push(O.trace(() => 1, W3, -3, 0.1 * k, 0.1, 12)); ok(O.crossings(flat).length === 0, 'no crossings in a uniform medium'); }
console.log(`eikonal-optics: ${n} checks passed`);
