// Checks for src/lib/sci/reaction-paths.ts against scipy root finding and sympy Hessians of the Muller-Brown surface
// (tests/research2/reaction-paths.ref.json), a scipy.constants calculation of the harmonic TST rate, and exact identities.
import { readFileSync } from 'node:fs';
import * as R from '../../src/lib/sci/reaction-paths.ts';
const ref = JSON.parse(readFileSync(new URL('./reaction-paths.ref.json', import.meta.url), 'utf8'));
let bad = 0; const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  reaction-paths: ${m}`); if (!c) bad++; };
const near = (a, b, t) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
const S = R.mullerBrown();
// 1 minima by FIRE from the textbook start points
const mins = ref.minima.slice(0, 3).map((m) => R.relax(S, [m[0] + 0.05, m[1] - 0.05], 1e-9));
ok(mins.every((r, i) => r.converged && near(r.p[0], ref.minima[i][0], 1e-6) && near(S.V(...r.p), ref.minima[i][2], 1e-8)), 'FIRE finds the 3 Muller-Brown minima (-146.6995, -108.1667, -80.7678)');
// 2 saddles by Newton refinement
ok(ref.saddles.every((s) => { const r = R.refineStationary(S, [s[0] + 0.03, s[1] - 0.03]); return r.converged && near(S.V(...r.p), s[2], 1e-8); }), 'Newton refinement finds both saddles (-40.6648, -72.2489)');
// 3 analytic gradient against a numerical one
{ const p = [0.31, 0.77], h = 1e-6, g = S.grad(...p), n = [(S.V(p[0] + h, p[1]) - S.V(p[0] - h, p[1])) / (2 * h), (S.V(p[0], p[1] + h) - S.V(p[0], p[1] - h)) / (2 * h)]; ok(near(g[0], n[0], 1e-6) && near(g[1], n[1], 1e-6), 'analytic gradient equals a central difference'); }
// 4 Hessian eigenvalues against sympy
ok([...ref.minima, ...ref.saddles].every((m) => { const e = R.eig2(R.hessian(S, [m[0], m[1]])); return near(e.values[0], m[3], 2e-5) && near(e.values[1], m[4], 2e-5); }), 'Hessian eigenvalues at 5 stationary points match sympy (saddles have one negative)');
// 5 NEB and CI-NEB barrier
const A = R.relax(S, S.start).p, B = R.relax(S, S.end).p;
for (const climb of [false, true]) { const n = R.createNEB({ S, start: A, end: B, n: 20, k: 1, climb, climbAfter: 50, fmax: 0.01, maxIter: 5000 }); n.step(6000); const a = R.analysePath(S, n.images());
  ok(n.done && near(a.Esaddle, ref.saddles[0][2], 1e-6) && near(a.barrierF, ref.saddles[0][2] - ref.minima[0][2], 1e-6), `${climb ? 'climbing-image NEB' : 'NEB'} barrier 106.035 and saddle energy -40.6648 (after Newton polish)`);
  if (climb) ok(Math.abs(n.images().reduce((m, p) => Math.max(m, S.V(...p)), -1e9) - ref.saddles[0][2]) < 0.05, 'the climbing image sits on the saddle (within 0.05)'); else ok(a.barrierB > 0 && near(a.barrierB, ref.saddles[0][2] - ref.minima[1][2], 1e-6), 'reverse barrier 67.502'); }
// 6 string method
{ const st = R.createString({ S, start: A, end: B, n: 30, fmax: 0.05, maxIter: 20000 }); st.step(30000); const a = R.analysePath(S, st.images()); ok(st.done && Math.abs(a.EmaxImage - ref.saddles[0][2]) < 1.5 && near(a.Esaddle, ref.saddles[0][2], 1e-6), 'string method converges to the same path and saddle'); }
// 7 dimer from two starts finds the two different saddles
{ const d = R.createDimer({ S, start: [-0.7, 0.55], direction: [0, 1], fmax: 1e-6, maxIter: 300 }); d.step(300); const d2 = R.createDimer({ S, start: [0.1, 0.35], direction: [1, 0], fmax: 1e-6, maxIter: 300 }); d2.step(300);
  ok(d.done && near(S.V(...d.pos()), ref.saddles[0][2], 1e-7) && d2.done && near(S.V(...d2.pos()), ref.saddles[1][2], 1e-7) && d.curvature < 0, 'dimer finds saddle 1 (-40.6648) and saddle 2 (-72.2489) with negative curvature'); }
// 8 harmonic TST (Vineyard) against scipy.constants
{ const t = R.harmonicTST(S, mins[0].p, ref.saddles[0].slice(0, 2), { eV: 0.01, angstrom: 1, mass: 12, T: 300 }), h = ref.htst;
  ok(t.ok && near(t.prefactor / h.prefactor, 1, 1e-4) && near(t.kForward / h.k, 1, 1e-3) && near(t.kEyring / h.eyring, 1, 1e-6) && near(t.nuR[0] / h.nuR[0], 1, 1e-4), 'harmonic TST rate, prefactor (2.63e13 /s) and Eyring rate match scipy.constants'); }
// 9 edge cases
ok(!R.harmonicTST(S, [-0.3, 0.9], ref.saddles[0].slice(0, 2), { eV: 0.01, angstrom: 1, mass: 12, T: 300 }).ok, 'TST from a point that is not a minimum gives a message, not a number');
ok(!R.harmonicTST(S, mins[0].p, ref.saddles[0].slice(0, 2), { eV: 0.01, angstrom: 1, mass: 12, T: 0 }).ok, 'TST at T = 0 gives a message');
try { R.typedSurface('x +', -1, 1, -1, 1, [0, 0], [1, 1]); ok(false, 'bad formula throws'); } catch { ok(true, 'a bad formula throws'); }
{ const W = R.wolfeQuapp(), a = R.relax(W, W.start).p, b = R.relax(W, W.end).p; ok(near(W.V(...a), -6.762452573703474, 1e-8) && near(W.V(...b), -6.368956506583739, 1e-8), 'Wolfe-Quapp minima -6.7625 and -6.3690 match scipy'); }
// analytic Wolfe-Quapp gradient identity: the symmetric typed copy gives the same energy
{ const W = R.wolfeQuapp(), T = R.typedSurface('x^4+y^4-2*x^2-4*y^2+x*y+0.3*x+0.1*y', -2, 2, -2, 2, [-1, 1], [1, -1]); ok(near(T.V(0.7, -0.4), W.V(0.7, -0.4), 1e-12) && near(T.grad(0.7, -0.4)[0], W.grad(0.7, -0.4)[0], 1e-6), 'a typed formula reproduces the built-in surface and its gradient'); }
// LEPS model (Sato 0.05 for all pairs): symmetric saddle at 0.96800 A, barrier 0.86125 eV against the far-out asymptote -4.52 (scipy root, same formulas)
{ const S2 = R.leps(), n = R.createNEB({ S: S2, start: S2.start, end: S2.end, n: 16, k: 1, climb: true, climbAfter: 50, fmax: 0.002, maxIter: 8000 }); n.step(9000); const a = R.analysePath(S2, n.images());
  ok(Math.abs(a.saddle[0] - 0.96799617) < 1e-5 && Math.abs(a.saddle[1] - 0.96799617) < 1e-5 && Math.abs(a.Esaddle - -3.658750345463524) < 1e-8, 'LEPS: climbing-image NEB finds the symmetric saddle (0.9680, 0.9680), energy -3.65875'); }
process.exit(bad ? 1 : 0);
