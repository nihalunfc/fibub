// Checks for src/lib/sci/minimal-surfaces.ts (node tests/eqviz2/minimal-surfaces.mjs)
import assert from 'node:assert/strict';
import * as M from '../../src/lib/sci/minimal-surfaces.ts';
import { compileComplex } from '../../src/lib/sci/complex-plotter.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);
const rng = (a, b, k) => Array.from({ length: k }, (_, i) => a + ((b - a) * (i + 0.5)) / k);
const maxH = (P, us, vs) => { let m = 0; for (const u of us) for (const v of vs) m = Math.max(m, Math.abs(M.curvature(P, u, v).H)); return m; };

// 1. Mean curvature is 0 on the catenoid, Enneper and the whole helicoid-catenoid family, and not 0 on a sphere (1/R) or cylinder (1/2R)
ok(maxH(M.catenoid(1.3), rng(0, 6, 9), rng(-1.5, 1.5, 9)) < 1e-5, 'catenoid H = 0');
ok(maxH(M.enneper, rng(-1.2, 1.2, 9), rng(-1.2, 1.2, 9)) < 1e-5, 'Enneper H = 0');
for (const t of [0, 0.3, 0.8, 1.2, Math.PI / 2, 2.5]) ok(maxH(M.associate(t), rng(0, 6, 7), rng(-1.5, 1.5, 7)) < 1e-5, 'associate family H = 0 at theta ' + t);
near(Math.abs(M.curvature(M.sphere(2), 0.4, 0.3).H), 0.5, 1e-5, 'sphere of radius 2 has |H| = 1/2');
near(Math.abs(M.curvature(M.cylinder(2), 0.4, 0.3).H), 0.25, 1e-5, 'cylinder of radius 2 has |H| = 1/4');
// 2. Gaussian curvature of the catenoid is -1/(a^2 cosh^4(v/a)); of the sphere 1/R^2
near(M.curvature(M.catenoid(1), 1, 0.7).K, -1 / Math.cosh(0.7) ** 4, 1e-4, 'catenoid Gaussian curvature');
near(M.curvature(M.sphere(2), 0.4, 0.3).K, 0.25, 1e-4, 'sphere K = 1/R^2');
// 3. Scherk surfaces are minimal graphs: residual 0 for z = ln(cos y / cos x) and sin z = sinh x sinh y; and not 0 for a paraboloid
for (const [x, y] of [[0.3, 0.5], [-0.9, 0.2], [1, -1.2]]) ok(Math.abs(M.graphMinimalResidual((a, b) => Math.log(Math.cos(b) / Math.cos(a)), x, y)) < 1e-5, 'Scherk doubly periodic is minimal');
for (const [x, y] of [[0.3, 0.5], [-0.6, 0.4]]) ok(Math.abs(M.graphMinimalResidual((a, b) => Math.asin(Math.sinh(a) * Math.sinh(b)), x, y)) < 1e-5, 'Scherk tower is minimal');
ok(Math.abs(M.graphMinimalResidual((a, b) => a * a + b * b, 0.3, 0.2)) > 1, 'a paraboloid is not minimal');
// 4. Catenoid-helicoid isometry: E = G = cosh^2 v and F = 0 for every theta, so lengths and areas are the same all along the morph
{ let e = 0; for (const t of [0, 0.4, 1, Math.PI / 2, 2]) for (const u of [0.3, 1.7, 4]) for (const v of [-1, 0.2, 0.9]) { const c = M.curvature(M.associate(t), u, v); e = Math.max(e, Math.abs(c.E - Math.cosh(v) ** 2), Math.abs(c.G - Math.cosh(v) ** 2), Math.abs(c.F)); } ok(e < 1e-5, 'E = G = cosh^2 v, F = 0, error ' + e); }
near(M.patchArea(M.associate(0), 0, 2, -1, 1, 30, 30), M.patchArea(M.associate(Math.PI / 2), 0, 2, -1, 1, 30, 30), 1e-8, 'helicoid and catenoid patches have equal area');
// closed form: area of the patch u in [0,2], v in [-1,1] is 2 * int cosh^2 v dv = 2 (1 + sinh(2)/2)
near(M.patchArea(M.associate(0.7), 0, 2, -1, 1, 160, 160), 2 * (1 + Math.sinh(2) / 2), 1e-4, 'area equals the integral of cosh^2');
// 5. The theta = pi/2 member really is a catenoid: radius cosh v at height v
{ const p = M.associate(Math.PI / 2)(1.1, 0.8); near(Math.hypot(p[0], p[1]), Math.cosh(0.8), 1e-12, 'radius cosh v'); near(p[2], 0.8, 1e-12, 'height v'); }
// 6. Weierstrass-Enneper with f = 4/(1 - z^4), g = z gives Scherk's surface z = ln(cos y / cos x)
{
  const G = M.weierstrass(compileComplex('4/(1-z^4)').f, compileComplex('z').f, 0, 0.9, 120, 0, 2 * Math.PI, 240);
  let e = 0; for (let i = 0; i <= 120; i += 10) for (let j = 0; j <= 240; j += 15) { const k = (i * 241 + j) * 3; e = Math.max(e, Math.abs(G.pos[k + 2] - Math.log(Math.cos(G.pos[k + 1]) / Math.cos(G.pos[k])))); }
  ok(e < 1e-4, 'Weierstrass data of Scherk lies on z = ln(cos y / cos x), error ' + e);
  let h = 0; for (let i = 8; i < 112; i += 8) for (let j = 8; j < 232; j += 12) { const c = M.gridCurvature(G, i, j); if (c) h = Math.max(h, Math.abs(c.H)); }
  ok(h < 2e-3, 'grid mean curvature of the Weierstrass patch is about 0: ' + h);
}
// 7. Weierstrass catenoid f = 1/z^2, g = z on an annulus is a surface of revolution about the z axis with z = ln(r/0.5)
{
  const G = M.weierstrass(compileComplex('1/z^2').f, compileComplex('z').f, 0.5, 2, 60, 0, 2 * Math.PI, 120);
  let e = 0; for (let i = 0; i <= 60; i += 6) for (let j = 0; j <= 120; j += 10) { const k = (i * 121 + j) * 3; const r = Math.hypot(G.pos[k], G.pos[k + 1]), z = G.pos[k + 2]; e = Math.max(e, Math.abs(r - Math.cosh(z + Math.log(0.5)))); }
  ok(e < 1e-6, 'catenoid from Weierstrass data: radius = cosh(z + ln 0.5), error ' + e);
}
// 8. Rotating f by e^{i theta} turns the Scherk surface into the singly periodic tower (still minimal); z = Re of a log-periodic function is unchanged in height period
{
  const f = compileComplex('4/(1-z^4)').f, g = compileComplex('z').f;
  const T = M.weierstrass(f, g, 0, 0.8, 100, 0, 2 * Math.PI, 200, Math.PI / 2);
  let h = 0; for (let i = 8; i < 92; i += 8) for (let j = 8; j < 192; j += 12) { const c = M.gridCurvature(T, i, j); if (c) h = Math.max(h, Math.abs(c.H)); }
  ok(h < 2e-3, 'the conjugate (tower) is minimal too: ' + h);
}
// 9. Critical catenoid ratio h/R = max s / cosh s = 0.66274, and the two radii a cosh(h/a) = R at h/R = 1/2
near(M.CATENOID_CRITICAL, 0.6627434193491816, 1e-12, 'critical ratio');
ok(M.catenoidWaist(1, 0.6628) === null && M.catenoidWaist(1, 0.6627) !== null, 'catenoid exists only below the critical ratio');
{ const w = M.catenoidWaist(1, 0.5); near(w.a * Math.cosh(0.5 / w.a), 1, 1e-12, 'wide solution'); near(w.aThin * Math.cosh(0.5 / w.aThin), 1, 1e-12, 'thin solution'); ok(w.a > w.aThin, 'wide waist is the larger one'); near(w.a, 0.848337938, 1e-8, 'waist for R = 1, h = 0.5'); }
// 10. Soap film relaxation: a flat circular wire gives a flat disc
{ const m = M.diskMesh(16, 64, (t) => [Math.cos(t), Math.sin(t), 0]); for (let i = 0; i < 40; i++) M.relaxStep(m); let z = 0; for (let k = 0; k < m.n; k++) z = Math.max(z, Math.abs(m.pos[k * 3 + 2])); ok(z < 1e-12, 'flat wire stays flat'); near(M.meshArea(m), 32 * Math.sin((2 * Math.PI) / 64), 1e-9, 'area of the 64-gon'); }
// 11. Two rings (R = 1, at z = +-0.5) relax to the catenoid: area within 0.2 % of 2 pi a h + pi a^2 sinh(2h/a), waist within 1 %, mean curvature small
{
  const h = 0.5, w = M.catenoidWaist(1, h), exact = M.catenoidArea(w.a, h);
  const m = M.annulusMesh(20, 64, (t) => [Math.cos(t), Math.sin(t), -h], (t) => [Math.cos(t), Math.sin(t), h]);
  const a0 = M.meshArea(m); for (let i = 0; i < 400; i++) M.relaxStep(m);
  const a1 = M.meshArea(m); ok(a1 < a0, 'relaxing lowers the area'); near(a1, exact, 2e-3, 'catenoid film area');
  let rw = 1e9; for (let k = 0; k < m.n; k++) if (Math.abs(m.pos[k * 3 + 2]) < 0.02) rw = Math.min(rw, Math.hypot(m.pos[k * 3], m.pos[k * 3 + 1])); near(rw, w.a, 1e-2, 'waist radius');
  const H = M.meshCurvature(m); ok(Math.max(...H) < 0.1, 'discrete mean curvature small, ' + Math.max(...H));
}
// 12. A film over the boundary circle of an Enneper patch (radius 0.9) relaxes to the Enneper patch itself: same area (2 pi (r^2/2 + r^4/2 + r^6/6)) and a flat middle at height 0
{
  const rho = 0.9, exact = 2 * Math.PI * (rho ** 2 / 2 + rho ** 4 / 2 + rho ** 6 / 6);
  near(M.patchArea((r, p) => M.enneper(r * Math.cos(p), r * Math.sin(p)), 0.0005, rho, 0, 2 * Math.PI, 120, 120), exact, 2e-3, 'Enneper patch area by integration');
  const m = M.diskMesh(24, 72, (t) => M.enneper(rho * Math.cos(t), rho * Math.sin(t)));
  const a0 = M.meshArea(m); for (let i = 0; i < 600; i++) M.relaxStep(m);
  ok(M.meshArea(m) < a0, 'relaxing lowers the area');
  near(M.meshArea(m), exact, 6e-3, 'film over the Enneper boundary has the Enneper area ' + exact);
  ok(Math.abs(m.pos[2]) < 0.03, 'film centre height about 0 (the saddle point; wire heights are +-0.81), got ' + m.pos[2]);
}
// 13. Goldschmidt: beyond h/R = 0.6627 no catenoid, and two flat discs (area 2 pi) are the least area; below it the catenoid beats two discs
ok(M.catenoidArea(M.catenoidWaist(1, 0.5).a, 0.5) < 2 * Math.PI, 'catenoid beats two discs at h = 0.5');
{ const wb = M.catenoidWaist(1, 0.65); const stillBeats = M.catenoidArea(wb.a, 0.65) < 2 * Math.PI; ok(!stillBeats, 'at h = 0.65 the catenoid exists but has more area than two discs (Goldschmidt point is near 0.528)'); }
console.log(`minimal-surfaces: ${n} checks passed`);
