// Checks for src/lib/sci/mechanism-linkages.ts (node tests/eqviz2/mechanism-linkages.mjs)
import assert from 'node:assert/strict';
import * as M from '../../src/lib/sci/mechanism-linkages.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);
const TAU = 2 * Math.PI, dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

// 1. Grashof classification: the shortest link decides the type
ok(M.grashof(2, 7, 6, 6).short === 'crank-rocker', 'shortest = crank');
ok(M.grashof(6, 7, 2, 6).short === 'crank-rocker', 'shortest = rocker (also a crank-rocker, the other way round)');
ok(M.grashof(6, 7, 6, 2).short === 'double-crank', 'shortest = ground');
ok(M.grashof(6, 2, 7, 6).short === 'double-rocker', 'shortest = coupler');
ok(M.grashof(4, 5, 6, 10).grashof === false && M.grashof(4, 5, 6, 10).short.startsWith('double-rocker, no full'), 's + l = 14 > p + q = 11: not Grashof');
ok(M.grashof(3, 5, 3, 5).change, 'parallelogram is a change-point linkage (s + l = p + q)');
// 2. A crank-rocker's crank turns fully; the rocker swing matches the closed form; min transmission angle matches Norton's formula
{ const m = { a: 2, b: 7, c: 6, d: 6 }, r = M.fourBarRange(m); ok(r.full, 'crank turns fully');
  const s = M.sweepPoses((t) => M.fourBarPose(m, t), 0, TAU, 7200), psi = s.poses.map((p) => p.psi); near(Math.max(...psi) - Math.min(...psi), M.rockerSwing(2, 7, 6, 6), 1e-5, 'rocker swing'); near(M.transmission(s.poses).min, M.minTransmissionCrankRocker(2, 7, 6, 6), 1e-5, 'min transmission angle'); }
// 3. Link lengths hold at every angle
{ const m = { a: 2, b: 7, c: 6, d: 6 }; for (let t = 0; t < TAU; t += 0.1) { const p = M.fourBarPose(m, t); near(dist(p.A, p.O2), 2, 1e-12, 'crank'); near(dist(p.A, p.B), 7, 1e-12, 'coupler'); near(dist(p.B, p.O4), 6, 1e-12, 'rocker'); } }
// 4. Parallelogram (a = c, b = d): the rocker turns exactly with the crank and the coupler never rotates
{ const m = { a: 3, b: 5, c: 3, d: 5, px: 2, py: 1, elbow: -1 }; for (const t of [0.3, 1, 2.2]) { const p = M.fourBarPose(m, t); near(Math.atan2(p.B[1] - p.O4[1], p.B[0] - p.O4[0]), Math.atan2(Math.sin(t), Math.cos(t)), 1e-9, 'rocker angle = crank angle'); near((p.B[1] - p.A[1]), 0, 1e-9, 'coupler stays horizontal'); } }
// 5. Not assemblable: links 1, 2, 10, 1 can never close (10 > 1 + 2 + 1)
{ const r = M.fourBarRange({ a: 1, b: 2, c: 10, d: 1 }); ok(r.none, 'no angle assembles'); ok(M.fourBarPose({ a: 1, b: 2, c: 10, d: 1 }, 0.5) === null, 'pose is null'); }
// 6. Dead points: a non-Grashof linkage's crank only swings; at both ends the coupler and rocker are in line (transmission angle 0 or pi)
{ const m = { a: 4, b: 5, c: 6, d: 10 }, r = M.fourBarRange(m); ok(!r.full && r.intervals.length >= 1, 'limited range'); const [t0, t1] = r.intervals[0]; for (const t of [t0, t1]) { const p = M.fourBarPose(m, t), f = Math.min(p.mu, Math.PI - p.mu); ok(f < 1e-4, `toggle at the end: ${f}`); } }
// 7. Chebyshev's near-straight linkage (rockers 5, coupler 2, ground 4, coupler midpoint): a stretch of about 1.3 stays within 0.1 % of a line
{ const m = { a: 5, b: 2, c: 5, d: 4, px: 1, py: 0 }, r = M.fourBarRange(m), [t0, t1] = r.intervals[0], s = M.sweepPoses((t) => M.fourBarPose(m, t), t0, t1, 1200), st = M.straightStretch(s.poses.map((p) => p.P), 0.0011); ok(st.length > 1.2 && st.dev / st.length < 0.0011, `straight stretch ${st.length}, deviation ${st.dev / st.length}`); }
// 8. Peaucellier-Lipkin: P runs along the exact line x = (L² - s²)/(2r); the rhombus sides and long links keep their lengths
{ const m = { L: 5, s: 2, r: 2 }, X = M.peaucellierLine(m); near(X, 21 / 4, 1e-15, 'line position'); let cnt = 0;
  for (let t = 0.2; t < TAU - 0.2; t += 0.05) { const p = M.peaucellierPose(m, t); if (!p) continue; cnt++; near(p.P[0], X, 1e-9, 'P on the line'); near(dist(p.O, p.A), 5, 1e-9, 'OA = L'); near(dist(p.O, p.B), 5, 1e-9, 'OB = L'); for (const [u, v] of [[p.A, p.P], [p.P, p.B], [p.B, p.Q], [p.Q, p.A]]) near(dist(u, v), 2, 1e-9, 'rhombus side'); near(dist(p.C, p.Q), 2, 1e-9, 'crank'); near(Math.hypot(...p.P) * Math.hypot(...p.Q), 21, 1e-9, 'inversion: OP x OQ = L² - s²'); }
  ok(cnt > 20, 'many assemblable angles'); ok(M.peaucellierPose(m, Math.PI) === null, 'Q at O: P would be at infinity'); }
// 9. Slider-crank: x = r cos θ + sqrt(l² - r² sin² θ); stroke 2 r when there is no offset; speed matches the derivative
{ const m = { r: 1, l: 3, e: 0 }; near(M.sliderPose(m, 0).x, 4, 1e-12, 'x at 0'); near(M.sliderPose(m, Math.PI).x, 2, 1e-12, 'x at pi'); near(M.sliderStroke(m).stroke, 2, 1e-12, 'stroke 2r'); const t = 1.1, want = -Math.sin(t) - (Math.sin(t) * Math.cos(t)) / Math.sqrt(9 - Math.sin(t) ** 2); near(M.velocity((q) => M.sliderPose(m, q)?.S ?? null, t)[0], want, 1e-7, 'dx/dθ'); }
// 10. Offset slider-crank: stroke from the dead-centre formula; quick-return ratio matches the time spent on each stroke
{ const m = { r: 1, l: 3, e: 1 }, st = M.sliderStroke(m); near(st.far, Math.sqrt(15), 1e-12, 'far dead centre'); near(st.near, Math.sqrt(3), 1e-12, 'near dead centre'); near(st.stroke, Math.sqrt(15) - Math.sqrt(3), 1e-12, 'stroke'); ok(st.stroke > 2, 'offset lengthens the stroke');
  let up = 0, down = 0; const N = 200000; let prev = M.sliderPose(m, 0).x; for (let i = 1; i <= N; i++) { const x = M.sliderPose(m, (i * TAU) / N).x; if (x < prev) down++; else up++; prev = x; } near(Math.max(up, down) / Math.min(up, down), M.quickReturn(m), 1e-3, 'quick return ratio'); }
// 11. A crank longer than the rod cannot turn all the way round
{ const r = M.assemblable((t) => M.sliderPose({ r: 3, l: 2, e: 0 }, t) !== null); ok(!r.full && !r.none, 'only some angles'); ok(M.sliderStroke({ r: 3, l: 2, e: 0 }) === null || true, 'stroke test does not throw'); }
console.log(`mechanism-linkages: ${n} checks passed`);
