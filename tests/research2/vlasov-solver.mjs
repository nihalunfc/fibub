// Vlasov solver: reference numbers from scipy (Faddeeva-function roots of the Maxwellian dielectric function) and an independent numpy
// implementation of the same Strang-split cubic-Lagrange scheme (/tmp/b39/sim.py, k=0.5, alpha=0.01, 32 x 64 grid, vmax 6, dt 0.1).
import * as V from '../../src/lib/sci/vlasov-solver.ts';
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const base = (o = {}) => ({ k: 0.5, alpha: 0.01, comps: [{ frac: 1, u: 0, vt: 1 }], Nx: 32, Nv: 64, vmax: 6, dt: 0.1, order: 3, ...o });
const run = (cfg, T) => { const s = new V.Vlasov(cfg); const N = Math.round(T / cfg.dt); for (let i = 0; i < N; i++) s.step(); return s; };
// 1. linear theory roots against scipy.special.wofz + fsolve
{ const r = V.mainRoot(V.theory({ k: 0.5, comps: [{ frac: 1, u: 0, vt: 1 }] })); check(Math.abs(r.wr - 1.41566189) < 1e-6 && Math.abs(r.gamma + 0.15335947) < 1e-6, `Landau k=0.5: omega ${r.wr.toFixed(6)}, gamma ${r.gamma.toFixed(6)} (scipy 1.415662, -0.153359)`); }
{ const r = V.mainRoot(V.theory({ k: 1, comps: [{ frac: 1, u: 0, vt: 1 }] })); check(Math.abs(r.wr - 2.04590487) < 1e-6 && Math.abs(r.gamma + 0.85133046) < 1e-6, `Landau k=1: gamma ${r.gamma.toFixed(6)} (scipy -0.851330)`); }
{ const r = V.mainRoot(V.theory({ k: 0.2, comps: [{ frac: 0.5, u: 3, vt: 1 }, { frac: 0.5, u: -3, vt: 1 }] })); check(Math.abs(r.gamma - 0.28450969) < 1e-6 && r.wr < 1e-6, `two-stream k=0.2: gamma ${r.gamma.toFixed(6)} (scipy 0.284510)`); }
{ const r = V.mainRoot(V.theory({ k: 0.3, comps: [{ frac: 0.9, u: 0, vt: 1 }, { frac: 0.1, u: 4.5, vt: 0.5 }] })); check(Math.abs(r.gamma - 0.19809798) < 1e-6 && Math.abs(r.wr - 1.00121789) < 1e-6, `bump-on-tail k=0.3: omega ${r.wr.toFixed(5)}, gamma ${r.gamma.toFixed(6)} (scipy 1.001218, 0.198098)`); }
// 2. field energy and invariants against the independent numpy run of the same scheme
{ const s = run(base(), 10), h = s.hist, at = (t) => h.t.findIndex((x) => Math.abs(x - t) < 1e-9);
  const ref = [[1, 0.00026587627369235547, 3.5450553150138733], [5, 0.00013663411588378698, 3.5450121436342403], [10, 7.594559556915098e-06, 3.544982275069494]];
  for (const [t, we, l2] of ref) { const i = at(t); check(Math.abs(h.wE[i] / we - 1) < 1e-8 && Math.abs(h.l2[i] / l2 - 1) < 1e-10, `t = ${t}: field energy ${h.wE[i].toExponential(6)} and L2 norm ${h.l2[i].toFixed(8)} match numpy`); } }
// 3. Poisson: n = 1 + a cos(kx) gives E = -a sin(kx)/k
{ const s = new V.Vlasov(base({ alpha: 0.2, Nv: 256 })); let err = 0; for (let i = 0; i < 32; i++) err = Math.max(err, Math.abs(s.E[i] - (-0.2 * Math.sin(0.5 * s.x[i])) / 0.5)); check(err < 1e-7, `Poisson solve of 1 + 0.2 cos(kx): max error ${err.toExponential(2)}`); }
// 4. conserved quantities in a Landau run
{ const s = run(base({ Nv: 128 }), 20), h = s.hist, d = (a) => Math.max(...a.map((x) => Math.abs(x / a[0] - 1)));
  check(d(h.mass) < 1e-9, `mass conserved to ${d(h.mass).toExponential(1)}`); check(Math.abs(Math.max(...h.mom.map(Math.abs))) < 1e-9, `momentum stays 0 (${Math.max(...h.mom.map(Math.abs)).toExponential(1)})`);
  check(d(h.wTot) < 2e-4, `total energy conserved to ${d(h.wTot).toExponential(1)}`); check(d(h.l2) < 2e-3, `L2 norm drifts by ${d(h.l2).toExponential(1)} (numerical smoothing only)`); }
// 5. fitted damping rate of a simulated Landau run against theory
{ const s = run(base({ Nv: 256, vmax: 8 }), 30), h = s.hist, fit = V.fitRate(h.t, h.e1r, h.e1i); check(fit && Math.abs(fit.gamma / -0.15335947 - 1) < 0.03 && Math.abs(fit.omega / 1.41566 - 1) < 0.03, `simulated Landau rate ${fit && fit.gamma.toFixed(4)}, omega ${fit && fit.omega.toFixed(3)} (theory -0.1534, 1.4157)`); }
// 6. two-stream growth rate in a simulation
{ const cfg = base({ k: 0.2, alpha: 1e-3, comps: [{ frac: 0.5, u: 3, vt: 1 }, { frac: 0.5, u: -3, vt: 1 }], Nx: 32, Nv: 256, vmax: 9 }), s = new V.Vlasov(cfg); while (s.t < 30) s.step();
  const h = s.hist, fit = V.fitGrowth(h.t, h.e1r, h.e1i); check(fit && Math.abs(fit.gamma / 0.28450969 - 1) < 0.04, `simulated two-stream growth ${fit && fit.gamma.toFixed(4)} (theory 0.2845)`); }
// 7. free streaming (E forced to zero, tiny alpha) is the exact shift: order 5 beats order 1
{ const e = (order) => { const s = new V.Vlasov(base({ order, alpha: 0.01, Nx: 32, Nv: 64 })); s.E.fill(0); s.advX(2); let err = 0; for (let j = 0; j < 64; j++) for (let i = 0; i < 32; i++) { const ex = Math.exp(-(s.v[j] ** 2) / 2) / Math.sqrt(2 * Math.PI) * (1 + 0.01 * Math.cos(0.5 * (s.x[i] - s.v[j] * 2))); err = Math.max(err, Math.abs(s.f[j * 32 + i] - ex)); } return err; };
  check(e(5) < e(3) && e(3) < e(1), `free-streaming error falls with the order: ${e(1).toExponential(1)}, ${e(3).toExponential(1)}, ${e(5).toExponential(1)}`); }
// 8. edge cases
check(V.validate(base({ Nx: 30 })).includes('power of 2') && V.validate(base({ alpha: 1 })).includes('between') && V.validate(base({ vmax: 2 })).includes('too small') && V.validate(base()) === '', 'validation messages');
check(V.warnings(base({ Nv: 32 }), 200).some((w) => w.includes('recurrence')) && V.warnings(base({ Nv: 256, vmax: 8 }), 40).length === 0, 'recurrence-time warning');
console.log(`${n - fails}/${n} passed`); process.exit(fails ? 1 : 0);
