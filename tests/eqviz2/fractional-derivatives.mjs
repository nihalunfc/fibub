// Checks for src/lib/sci/fractional-derivatives.ts against closed forms (node tests/eqviz2/fractional-derivatives.mjs)
import assert from 'node:assert/strict';
import * as F from '../../src/lib/sci/fractional-derivatives.ts';
import { gamma } from '../../src/lib/sci/special-functions.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);

// 1. Half derivative of t is 2 sqrt(t/pi); Caputo = RL here (f(0) = 0)
near(F.rlPower(1, 0.5, 2), 2 * Math.sqrt(2 / Math.PI), 1e-12, 'D^1/2 t closed form');
// 2. GL numerical half-derivative of t vs closed form
{ const r = F.glDerivativeR((t) => t, 2, 400, 0.5); let e = 0; for (let i = 1; i <= 400; i++) e = Math.max(e, Math.abs(r.d[i] - 2 * Math.sqrt(r.t[i] / Math.PI))); ok(e < 2e-3, 'GL half-derivative of t, max error ' + e); }
// 3. Caputo of t^2 order 1.5 and 0.5 vs Gamma(3)/Gamma(3-a) t^(2-a)
for (const a of [0.5, 1.5]) { const r = F.caputo((t) => t * t, 2, 400, a); let e = 0; for (let i = 5; i <= 400; i++) e = Math.max(e, Math.abs(r.d[i] - F.caputoPower(2, a, r.t[i]))); ok(e < 5e-3, `Caputo t^2 order ${a} max error ${e}`); }
// 4. Caputo of a constant is 0, RL of a constant is t^-a / Gamma(1-a)
{ const r = F.caputo(() => 3, 1, 200, 0.5); ok(Math.max(...Array.from(r.d).slice(1).map(Math.abs)) < 1e-9, 'Caputo of a constant is 0'); near(F.rlPower(0, 0.5, 2), Math.pow(2, -0.5) / gamma(0.5), 1e-12, 'RL of constant'); }
// 5. Integer orders reproduce ordinary derivatives: alpha = 1 of sin, alpha = 2 of t^3
{ const r = F.glDerivativeR(Math.sin, 3, 600, 1); let e = 0; for (let i = 1; i <= 600; i++) e = Math.max(e, Math.abs(r.d[i] - Math.cos(r.t[i]))); ok(e < 1e-4, 'alpha=1 gives cos, error ' + e);
  const q = F.glDerivativeR((t) => t ** 3, 2, 400, 2); let e2 = 0; for (let i = 2; i <= 400; i++) e2 = Math.max(e2, Math.abs(q.d[i] - 6 * q.t[i])); ok(e2 < 5e-3, 'alpha=2 gives 6t, error ' + e2); }
// 6. Fractional integral (alpha = -1/2) of 1 is 2 sqrt(t/pi)
{ const r = F.glDerivativeR(() => 1, 2, 400, -0.5); near(r.d[400], 2 * Math.sqrt(2 / Math.PI), 2e-3, 'I^1/2 of 1'); }
// 7. Mittag-Leffler: E_{1,1}=exp, E_{2,1}(-x^2)=cos x, E_{1/2,1}(z)=exp(z^2) erfc(-z), and series/asymptotic agree at the switch
near(F.mittagLeffler(1, 1, -2.5), Math.exp(-2.5), 1e-13, 'E1');
near(F.mittagLeffler(2, 1, -9), Math.cos(3), 1e-10, 'E2 = cos');
near(F.mittagLeffler(2, 1, -400), Math.cos(20), 1e-6, 'E2 = cos far out (asymptotic branch)');
{ const erfc = (x) => { /* Abramowitz-Stegun 7.1.26 is too rough; use series via mittagLeffler itself at z=0 and a high-precision identity */ return null; }; }
near(F.mittagLeffler(0.5, 1, 0.5), Math.exp(0.25) * (1 + 0.5204998778130465), 1e-9, 'E_{1/2}(0.5) = e^(1/4) erfc(-1/2)');
{ const a = F.mittagLeffler(0.7, 1, -(18 ** 0.7) * 0.999), b = F.mittagLeffler(0.7, 1, -(18 ** 0.7) * 1.001); ok(Math.abs(a - b) < 1e-3, 'continuity across the switch'); }
// 8. Caputo/RL of exp(t): alpha = 1 gives exp, and RL (alpha=0.5) matches numerics
near(F.caputoExp(1, 1, 1.3), Math.exp(1.3), 1e-9, 'Caputo exp alpha=1');
{ const r = F.glDerivativeR(Math.exp, 2, 800, 0.5); let e = 0; for (let i = 20; i <= 800; i++) e = Math.max(e, Math.abs(r.d[i] - F.rlExp(1, 0.5, r.t[i]))); ok(e < 3e-3, 'RL exp half derivative, error ' + e); }
// 9. Fractional relaxation D^a y = -y, y(0)=1 has solution E_a(-t^a)
for (const a of [0.5, 0.8, 1, 1.5]) {
  const y0 = a > 1 ? [1, 0] : [1], s = F.solveFractionalODE((t, y) => -y, a, y0, 5, 1000); let e = 0;
  for (let i = 0; i <= 1000; i += 25) e = Math.max(e, Math.abs(s.y[i] - F.mittagLeffler(a, 1, -Math.pow(s.t[i], a))));
  ok(e < 4e-3, `relaxation alpha=${a} error ${e}`);
}
// 10. Predictor-corrector reproduces t^2 for D^0.5 y = 2/Gamma(2.5) t^1.5, and has the stated order (error falls >= 3x when n doubles at alpha=1... order 2)
{ const f = (t) => (2 / gamma(2.5)) * Math.pow(t, 1.5); const e = (n) => { const s = F.solveFractionalODE((t) => f(t), 0.5, [0], 1, n); return Math.abs(s.y[n] - 1); }; ok(e(100) < 1e-4 && e(50) / e(100) > 2.5, 'DFF forcing test ' + e(100) + ' ' + e(50)); }
// 11. Blow-up is detected: D^0.8 y = y^2 + 1 with y(0)=1
ok(F.solveFractionalODE((t, y) => y * y + 1, 0.8, [1], 20, 400).blewUp, 'finite-time blow-up flagged');
// 12. CTRW mean squared displacement ~ t^a / Gamma(1+a)
for (const a of [0.5, 1]) { const T = 50, r = F.ctrw(a, 6000, [T], 7); near(r.msd[0] / (Math.pow(T, a) / gamma(1 + a)), 1, 0.12, `CTRW msd alpha=${a}`); }
// 13. Caputo is undefined (infinite derivative at 0) for sqrt(t), flagged
ok(F.caputo(Math.sqrt, 1, 100, 1.5).finite === false, 'sqrt(t) has no finite f\'(0)');
console.log(`fractional-derivatives: ${n} checks passed`);
