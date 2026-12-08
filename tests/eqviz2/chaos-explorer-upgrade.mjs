// Checks for src/lib/sci/chaos-explorer-flows.ts (node tests/eqviz2/chaos-explorer-upgrade.mjs)
import assert from 'node:assert/strict';
import * as F from '../../src/lib/sci/chaos-explorer-flows.ts';
import { lorenz, rossler, trajectory, flowLyapunov } from '../../src/lib/sci/chaos.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
// 1. Largest exponent of Lorenz at the standard values: 0.9056 (Sprott, Chaos and Time-Series Analysis; 0.906 in the literature)
near(F.largestLyapunov(lorenz(10, 28, 8 / 3), [1, 1, 1], 1000), 0.906, 0.02, 'Lorenz lambda1');
// 2. Rössler a = b = 0.2, c = 5.7: 0.0714
near(F.largestLyapunov(rossler(0.2, 0.2, 5.7), [1, 1, 1], 2000), 0.0714, 0.008, 'Rossler lambda1');
// 3. The typed flow matches the built-in Lorenz exactly, and its numerical Jacobian gives the same exponent
{ const c = F.customFlow('s*(y-x)', 'x*(r-z)-y', 'x*y-b*z'); ok(c.params.join() === 's,r,b', 'parameters in order of appearance'); const fl = c.make([10, 28, 8 / 3]); const a = fl.f([1.2, -0.7, 3]), b = lorenz(10, 28, 8 / 3).f([1.2, -0.7, 3]); ok(a.every((v, i) => Math.abs(v - b[i]) < 1e-12), 'typed Lorenz equals built-in'); near(F.largestLyapunov(fl, [1, 1, 1], 1000), 0.906, 0.02, 'typed Lorenz lambda1'); }
// 4. Numerical Jacobian against the exact one
{ const J1 = F.numericFlow(lorenz(10, 28, 8 / 3).f).J([1, 2, 3]), J2 = lorenz(10, 28, 8 / 3).J([1, 2, 3]); ok(J1.flat().every((v, i) => Math.abs(v - J2.flat()[i]) < 1e-6), 'numeric Jacobian'); }
// 5. Chen attractor (35, 3, 28): Lyapunov spectrum 2.0272, 0, -12.0272 (Li and Chen, 2003); trace gives -(a + b - c) ... sum = -(a+b-c) = -10
{ const c = F.SYSTEMS.find((s) => s.id === 'chen'); const fl = F.makeSystem(c, c.params); const r = flowLyapunov(fl, c.start, 300, 0.002, 20); near(r.exps[0], 2.0272, 0.12, 'Chen lambda1'); near(r.exps[0] + r.exps[1] + r.exps[2], -(35 + 3 - 28), 0.05, 'Chen sum equals the divergence'); }
// 6. Dissipation: Halvorsen divergence is -3a, Thomas -3b; spectrum sums match
{ const h = F.SYSTEMS.find((s) => s.id === 'halvorsen'); const r = flowLyapunov(F.makeSystem(h, h.params), h.start, 100, 0.005, 20); near(r.exps[0] + r.exps[1] + r.exps[2], -3 * 1.4, 0.05, 'Halvorsen sum is -3a'); ok(r.exps[0] > 0.3, 'Halvorsen is chaotic: ' + r.exps[0]); }
{ const t = F.SYSTEMS.find((s) => s.id === 'thomas'); const r = flowLyapunov(F.makeSystem(t, t.params), t.start, 600, 0.05, 50); near(r.exps[0] + r.exps[1] + r.exps[2], -3 * 0.208186, 0.01, 'Thomas sum is -3b'); ok(r.exps[0] > 0.005 && r.exps[0] < 0.1, 'Thomas lambda1 small and positive: ' + r.exps[0]); }
// 7. Fixed point of a damped flow gives a negative exponent
near(F.largestLyapunov(F.customFlow('-a*x', '-y', '-z').make([2]), [1, 1, 1], 50), -1, 0.01, 'decaying flow lambda1 = -1');
// 8. Every standard system stays bounded for its default time
for (const s of F.SYSTEMS) { const p = trajectory(F.makeSystem(s, s.params), s.start, Math.min(s.T, 100), s.h); ok(p.length === Math.round(Math.min(s.T, 100) / s.h) + 1 && p.every((q) => q.every((v) => Math.abs(v) < 1e3)), s.id + ' stays bounded'); }
// 9. Bad input
{ let m = ''; try { F.customFlow('x*y', 'ab', 'z'); } catch (e) { m = e.message; } ok(m.includes('one-letter'), 'multi-letter name refused'); m = ''; try { F.customFlow('x', 't', 'z'); } catch (e) { m = e.message; } ok(m.includes('time'), 'time refused'); }
console.log(`chaos-explorer-upgrade: ${n} checks passed`);
