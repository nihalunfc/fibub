// Checks for src/lib/sci/hopf-fibration.ts (node tests/eqviz2/hopf-fibration.mjs)
import assert from 'node:assert/strict';
import * as H from '../../src/lib/sci/hopf-fibration.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);

// 1. Every point of a fibre lies on S3 and the Hopf map sends it back to the same point of S2
{ let worst = 0, off = 0;
  for (const [a, b] of [[0.4, 1.0], [1.3, -2.0], [2.2, 0.3], [Math.PI / 2, 3]]) { const nn = H.anglesToSphere(a, b); for (const p of H.fibre(a, b, 50)) { off = Math.max(off, Math.abs(Math.hypot(...p) - 1)); const q = H.hopf(p); worst = Math.max(worst, Math.hypot(q[0] - nn[0], q[1] - nn[1], q[2] - nn[2])); } }
  ok(off < 1e-14, 'fibre points on S3: ' + off); ok(worst < 1e-14, 'Hopf map returns the base point: ' + worst); }
// 2. Latitude ring alpha: the fibres sit on a torus of revolution with R = 1/cos(a/2), r = tan(a/2), and R^2 - r^2 = 1
for (const a of [0.8, Math.PI / 2, 2.3]) { const { R, r } = H.torusRadii(a); near(R * R - r * r, 1, 1e-14, 'R^2 - r^2 = 1 at ' + a);
  let worst = 0; for (const b of [0, 1.7, -2.5]) for (const p of H.fibre(a, b, 40)) { const q = H.project(p); const rho = Math.hypot(q[0], q[1]); worst = Math.max(worst, Math.abs(Math.hypot(rho - R, q[2]) - r)); }
  ok(worst < 1e-10, 'fibres lie on the torus (R, r) at alpha ' + a + ': ' + worst); }
// 3. Clifford torus (alpha = pi/2): R = sqrt 2, r = 1
{ const t = H.torusRadii(Math.PI / 2); near(t.R, Math.SQRT2, 1e-14, 'Clifford R'); near(t.r, 1, 1e-14, 'Clifford r'); }
// 4. Villarceau: every fibre projects to a true circle of radius R = 1/cos(a/2)
{ const a = 1.1, b = 0.6; const pts = H.fibre(a, b, 60).map(H.project); const [p, q, s] = [pts[0], pts[20], pts[40]];
  const sub = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]]; const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]; const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const ab = sub(q, p), ac = sub(s, p), nrm = cross(ab, ac), n2 = dot(nrm, nrm);
  const t1 = cross(nrm, ab).map((x) => x * dot(ac, ac) / (2 * n2)), t2 = cross(ac, nrm).map((x) => x * dot(ab, ab) / (2 * n2));
  const c = [p[0] + t1[0] + t2[0], p[1] + t1[1] + t2[1], p[2] + t1[2] + t2[2]];
  let rad = 0, plane = 0; for (const x of pts) { rad = Math.max(rad, Math.abs(Math.hypot(...sub(x, c)) - Math.hypot(...sub(p, c)))); plane = Math.max(plane, Math.abs(dot(sub(x, p), nrm)) / Math.hypot(...nrm)); }
  ok(rad < 1e-10 && plane < 1e-10, 'fibre is a planar circle: ' + rad + ' ' + plane); near(Math.hypot(...sub(p, c)), H.torusRadii(a).R, 1e-10, 'Villarceau radius = R'); }
// 5. The fibre over the south pole runs through the projection pole: it becomes the z axis (a straight line)
{ ok(H.isPoleFibre(Math.PI), 'south pole fibre flagged'); let off = 0; for (const p of H.fibre(Math.PI, 0.4, 41)) { if (1 - p[3] < 1e-9) continue; const q = H.project(p); off = Math.max(off, Math.hypot(q[0], q[1])); } ok(off < 1e-12, 'pole fibre stays on the z axis: ' + off);
  const c = H.fibre(Math.PI, 0, 4).map((p) => p[3]); ok(Math.abs(c[1] - 1) < 1e-12, 'it passes through (0,0,0,1) at psi = pi/2'); }
// 6. Standard Hopf link has linking number +-1, far apart circles 0 (tests the Gauss integral itself)
{ const circ = (cx, cy, cz, plane, N = 300) => Array.from({ length: N }, (_, i) => { const t = (2 * Math.PI * i) / N; const u = Math.cos(t), v = Math.sin(t); return plane === 'xy' ? [cx + u, cy + v, cz] : [cx + u, cy, cz + v]; });
  near(Math.abs(H.gaussLinking(circ(0, 0, 0, 'xy'), circ(1, 0, 0, 'xz'))), 1, 1e-3, 'Hopf link'); near(H.gaussLinking(circ(0, 0, 0, 'xy'), circ(5, 0, 0, 'xz')), 0, 1e-3, 'separate circles'); near(H.gaussLinking(circ(0, 0, 0, 'xy'), circ(0.3, 0, 0, 'xy')), 0, 1e-6, 'coplanar circles'); }
// 7. Any two different fibres link exactly once, with the same sign every time (also when one runs through the pole)
{ const pairs = [[[0.5, 0.2], [2.0, 2.5]], [[1.0, -1.0], [1.0, 2.0]], [[Math.PI, 0], [1.2, 0.3]], [[0.3, 0], [Math.PI - 0.4, 2]], [[Math.PI / 2, 0], [Math.PI / 2, Math.PI]]];
  const lks = pairs.map(([a, b]) => H.fibreLinking(H.anglesToSphere(...a), H.anglesToSphere(...b))); ok(lks.every((x) => Math.abs(x.lk) === 1 && Math.abs(x.raw - x.lk) < 0.03), 'every pair links once: ' + lks.map((x) => x.raw.toFixed(3))); ok(new Set(lks.map((x) => x.lk)).size === 1, 'same sign for all pairs'); }
// 8. Angles round-trip and the gap between points
{ const v = H.anglesToSphere(1.2, -0.7); const { alpha, beta } = H.sphereAngles(v); near(alpha, 1.2, 1e-12, 'alpha'); near(beta, -0.7, 1e-12, 'beta'); near(H.sphereGap([0, 0, 1], [1, 0, 0]), 90, 1e-12, 'gap 90'); near(H.sphereGap([0, 0, 1], [0, 0, -1]), 180, 1e-12, 'gap 180'); }
console.log(`hopf-fibration: ${n} checks passed`);
