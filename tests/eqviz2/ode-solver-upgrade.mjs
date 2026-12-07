// Checks for src/lib/sci/ode-bifurcation.ts (node tests/eqviz2/ode-solver-upgrade.mjs)
import assert from 'node:assert/strict';
import { parseSystem } from '../../src/lib/sci/ode.ts';
import * as B from '../../src/lib/sci/ode-bifurcation.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);
const cont = (text, param, a, b, starts, pStart) => { const s = parseSystem(text); return B.continuation((p) => s.make({ [param]: p }), s.vars.length, starts, { pMin: a, pMax: b, pStart }); };
const sp = (r, k) => r.specials.filter((s) => s.kind === k);
// 1. Fold of x' = r + x^2 at r = 0, x = 0 (Strogatz 3.1); the two branches are x = +-sqrt(-r)
{ const r = cont("x' = r + x^2\nr = -1", 'r', -2, 1, [[-1], [1], [0]], -1); const f = sp(r, 'fold'); ok(f.length === 1, 'one fold'); near(f[0].p, 0, 1e-6, 'fold r'); near(f[0].x[0], 0, 1e-5, 'fold x'); ok(r.branches.length >= 1, 'branch'); }
// 2. Cubic fold x' = r + x - x^3: folds at r = +-2/(3 sqrt 3) = +-0.3849
{ const r = cont("x' = r + x - x^3\nr = 0", 'r', -1, 1, [[-1.5], [0], [1.5]], 0); const f = sp(r, 'fold').map((s) => s.p).sort((a, b) => a - b); ok(f.length === 2, 'two folds'); near(f[0], -2 / (3 * Math.sqrt(3)), 1e-6, 'fold -'); near(f[1], 2 / (3 * Math.sqrt(3)), 1e-6, 'fold +'); }
// 2b. The middle branch of the cubic fold is unstable, the outer ones stable
{ const r = cont("x' = r + x - x^3\nr = 0", 'r', -1, 1, [[-1.5], [0], [1.5]], 0); const pts = r.branches.flatMap((b) => b.points); ok(pts.filter((q) => Math.abs(q.x[0]) < 0.3 && Math.abs(q.p) < 0.2).every((q) => !q.stable) && pts.filter((q) => Math.abs(q.x[0]) > 1.2).every((q) => q.stable), 'stability along the S-curve'); }
// 3. Pitchfork x' = rx - x^3 at r = 0, and the +-sqrt(r) branches are found by branch switching
{ const r = cont("x' = r*x - x^3\nr = -1", 'r', -1, 2, [[0.3], [-0.3], [0]], -1); const pf = sp(r, 'pitchfork'); ok(r.branches.length === 3, 'three branches, no duplicates ' + r.branches.length); ok(sp(r, 'fold').length === 0, 'no false fold at the pitchfork'); ok(pf.length === 1, 'one pitchfork ' + JSON.stringify(r.specials)); near(pf[0].p, 0, 1e-5, 'pitchfork r');
  let top = 0; for (const b of r.branches) for (const q of b.points) if (Math.abs(q.p - 2) < 1e-6) top = Math.max(top, q.x[0]); near(top, Math.sqrt(2), 1e-4, 'upper branch at r = 2 is sqrt 2'); }
// 4. Transcritical x' = rx - x^2 at r = 0; stability swaps
{ const r = cont("x' = r*x - x^2\nr = -1", 'r', -1, 1, [[0], [-0.5], [0.5]], -1); const t = sp(r, 'transcritical'); ok(t.length === 1, 'one transcritical ' + JSON.stringify(r.specials)); near(t[0].p, 0, 1e-5, 'transcritical r');
  const b0 = r.branches.find((b) => b.points.every((q) => Math.abs(q.x[0]) < 1e-8)); ok(b0 && b0.points.find((q) => q.p < -0.5).stable && !b0.points.find((q) => q.p > 0.5).stable, 'x = 0 loses stability at r = 0'); }
// 5. Brusselator Hopf at b = 1 + a^2 (a = 1: b = 2), frequency a
{ const r = cont("x' = a - (b + 1)*x + x^2*y\ny' = b*x - x^2*y\na = 1\nb = 1", 'b', 0.5, 3.5, [[1, 1]], 1); const h = sp(r, 'hopf'); ok(h.length === 1, 'one Hopf'); near(h[0].p, 2, 1e-6, 'Brusselator Hopf b'); near(h[0].omega, 1, 1e-5, 'Hopf frequency a'); near(h[0].x[0], 1, 1e-6, 'x* = a'); }
{ const r = cont("x' = a - (b + 1)*x + x^2*y\ny' = b*x - x^2*y\na = 1.5\nb = 1", 'b', 1, 5, [[1.5, 1]], 1); near(sp(r, 'hopf')[0].p, 1 + 1.5 * 1.5, 1e-6, 'Hopf at 1 + a^2 for a = 1.5'); }
// 6. Van der Pol Hopf at mu = 0
{ const r = cont("x' = y\ny' = mu*(1 - x^2)*y - x\nmu = -1", 'mu', -1, 2, [[0, 0.1]], -1); const h = sp(r, 'hopf'); ok(h.length === 1, 'vdP Hopf'); near(h[0].p, 0, 1e-6, 'vdP Hopf mu'); near(h[0].omega, 1, 1e-5, 'vdP frequency'); }
// 7. Selkov (Strogatz 7.3) a = 0.08: Hopf at b^2 = (1 - 2a + sqrt(1 - 8a))/2, b = 0.8485
{ const r = cont("x' = -x + a*y + x^2*y\ny' = b - a*y - x^2*y\na = 0.08\nb = 0.5", 'b', 0.2, 1.2, [[0.5, 0.5 / (0.08 + 0.25)]], 0.5); const h = sp(r, 'hopf').map((s) => s.p).sort(); ok(h.length === 2, 'two Selkov Hopfs'); near(h[0], Math.sqrt((1 - 0.16 - 0.6) / 2), 1e-5, 'Selkov lower'); near(h[1], Math.sqrt((1 - 0.16 + 0.6) / 2), 1e-5, 'Selkov upper'); }
// 8. Basins: x' = x - x^3 splits at 0
{ const s = parseSystem("x' = x - x^3"), f = s.make(); const S = { f, n: 1, ix: 0, iy: -1, base: [0], x0: -2, x1: 2, y0: 0, y1: 0, nx: 40, ny: 1, tMax: 40, h: 0.05 };
  const a = B.basinAttractors(f, S); ok(a.stable.length === 2 && a.unstable.length === 1, 'attractors'); S.attractors = a.stable.sort((p, q) => p[0] - q[0]);
  const row = B.basinRow(S, 0); ok(row.slice(0, 20).every((v) => v === 0) && row.slice(20).every((v) => v === 1), 'basin split at 0 ' + row.join('')); }
// 9. Damped Duffing double well: two basins, odd symmetry, boundary through the saddle
{ const s = parseSystem("x' = v\nv' = -0.3*v + x - x^3"), f = s.make(); const S = { f, n: 2, ix: 0, iy: 1, base: [0, 0], x0: -2, x1: 2, y0: -2, y1: 2, nx: 24, ny: 24, tMax: 80, h: 0.05 };
  const a = B.basinAttractors(f, S); ok(a.stable.length === 2 && a.unstable.length === 1, 'duffing attractors'); S.attractors = a.stable.sort((p, q) => p[0] - q[0]);
  const g = []; for (let j = 0; j < 24; j++) g.push(B.basinRow(S, j));
  let asym = 0, esc = 0; for (let j = 0; j < 24; j++) for (let i = 0; i < 24; i++) { if (g[j][i] !== 1 - g[23 - j][23 - i]) asym++; if (g[j][i] < 0) esc++; }
  ok(asym <= 6 && esc === 0, 'point symmetry of the basins ' + asym); ok(g[12][3] === 0 && g[12][20] === 1, 'rest at x = -1.5 goes left, 1.5 right'); }
console.log(`${n} checks ok`);
