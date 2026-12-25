// Equation discovery: checks against numpy, scipy.signal.savgol_filter and pysindy 2.1 (reference values in equation-discovery.ref.json, made by a scratch script).
import { readFileSync } from 'node:fs';
import * as E from '../../src/lib/sci/equation-discovery.ts';
const REF = JSON.parse(readFileSync(new URL('./equation-discovery.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const X = [0, 1, 2].map((v) => REF.X.map((r) => r[v])), t = REF.X.map((_, i) => i * REF.dt), names = ['x0', 'x1', 'x2'];
const maxd = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
// 1 second-order differences = numpy.gradient(edge_order=2) = pysindy FiniteDifference(order=2)
{ const d = E.gradient2(t, X[0]); check(maxd(d.slice(0, 12), REF.grad) < 1e-9, `second-order differences match numpy.gradient (${maxd(d.slice(0, 12), REF.grad).toExponential(1)})`); }
// 2 Savitzky-Golay derivative incl. the edges
{ const d = E.savgolDerivative(REF.dt, X[0], 11, 3); const e = Math.max(maxd(d.slice(0, 12), REF.sg), maxd(d.slice(-6), REF.sg_end)); check(e < 1e-8, `Savitzky-Golay derivative (window 11, order 3) matches scipy incl. edges (${e.toExponential(1)})`); }
// 3 Lorenz, degree 2, same settings as pysindy STLSQ(threshold 0.1, alpha 0.05)
const opts = (degree) => ({ deriv: { method: 'fd2' }, library: { degree, trig: false, constant: true }, threshold: 0.1, alpha: 0.05 });
const d2 = E.discover(names, t, X, opts(2));
const fromRef = (coef, nms) => nms.map((n) => n.replace(/\^(\d)/g, (_, p) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+p]));
{ const labs = fromRef(null, REF.names), idx = labs.map((l) => d2.model.terms.findIndex((q) => q.label === l)); check(idx.every((i) => i >= 0), 'library has the same 10 terms as pysindy PolynomialLibrary(2)');
  let e = 0; REF.coef.forEach((row, k) => row.forEach((c, j) => { e = Math.max(e, Math.abs(d2.model.coef[k][idx[j]] - c)); }));
  check(e < 1e-6, `Lorenz coefficients equal pysindy STLSQ (max difference ${e.toExponential(1)})`); }
// 4 true Lorenz values within 1 %
{ const c = (k, lab) => d2.model.coef[k][d2.model.terms.findIndex((q) => q.label === lab)];
  const want = [[0, 'x0', -10], [0, 'x1', 10], [1, 'x0', 28], [1, 'x1', -1], [1, 'x0 x2', -1], [2, 'x2', -8 / 3], [2, 'x0 x1', 1]];
  const worst = Math.max(...want.map(([k, l, v]) => Math.abs(c(k, l) / v - 1)));
  check(worst < 0.01 && E.countTerms(d2.model.coef) === 7, `Lorenz: 7 terms, worst coefficient error ${(100 * worst).toFixed(3)} % (sigma 10, rho 28, beta 8/3)`);
  check(E.equationLines(d2.model)[0].startsWith('dx0/dt = −9.99') || E.equationLines(d2.model)[0].includes('10'), 'equation text: ' + E.equationLines(d2.model)[0]); }
// 5 degree 3 library: same coefficients as pysindy
{ const d3 = E.discover(names, t, X, opts(3)), labs = fromRef(null, REF.names3);
  let e = 0; REF.coef3.forEach((row, k) => row.forEach((c, j) => { const i = d3.model.terms.findIndex((q) => q.label === labs[j]); e = Math.max(e, Math.abs(d3.model.coef[k][i] - c)); }));
  check(labs.length === 20 && d3.model.terms.length === 20 && e < 1e-5, `degree 3 library (20 terms) equals pysindy (max difference ${e.toExponential(1)})`); }
// 6 simulating the discovered Lorenz model follows the data for a few time units
{ const m = d2.model, s = E.simulate(E.rhsFn(m), [X[0][0], X[1][0], X[2][0]], t.slice(0, 600), 4); const e = Math.max(...[0, 1, 2].map((v) => Math.abs(s.X[v][300] - X[v][300])));
  check(!s.diverged && e < 0.5, `simulation of the discovered model tracks the data to t = 1.5 (error ${e.toExponential(1)})`); }
// 7 threshold sweep picks 7 terms
{ const sw = E.sweepThreshold(d2.gram, d2.theta, d2.Y, { alpha: 0.05 }); check(sw.suggested && sw.suggested.terms === 7 && sw.best.length >= 5, `threshold sweep: ${sw.best.length} model sizes, suggests ${sw.suggested?.terms} terms (threshold ${sw.suggested?.threshold.toPrecision(2)})`); }
// 8 generated Lorenz preset recovers the coefficients (clean data, 4th-order differences)
{ const p = E.PRESETS.find((q) => q.id === 'lorenz'), g = E.generate(p), r = E.discover(['x', 'y', 'z'], g.t, g.X, { ...opts(2), deriv: { method: 'fd4' } });
  const c = (k, lab) => r.model.coef[k][r.model.terms.findIndex((q) => q.label === lab)];
  check(Math.abs(c(0, 'x') / -10 - 1) < 1e-3 && Math.abs(c(1, 'x') / 28 - 1) < 1e-3 && Math.abs(c(2, 'z') / (-8 / 3) - 1) < 1e-3 && E.countTerms(r.model.coef) === 7, 'generated Lorenz data, 4th-order differences: sigma, rho, beta within 0.1 %'); }
// 9 noisy Lotka-Volterra with Savitzky-Golay and with TV
{ const p = E.PRESETS.find((q) => q.id === 'lotka'), g = E.generate(p), Xn = E.addNoise(g.X, 1, 7);
  const run = (deriv) => E.discover(['x', 'y'], g.t, Xn, { deriv, library: { degree: 2, trig: false, constant: true }, threshold: 0.05, alpha: 0.05 });
  const a = run({ method: 'sg', window: 31, order: 3 }), b = run({ method: 'tv', alpha: 1e-6 });
  const f = (r) => { const c = (k, lab) => r.model.coef[k][r.model.terms.findIndex((q) => q.label === lab)]; return [c(0, 'x'), c(0, 'x y'), c(1, 'y'), c(1, 'x y')]; };
  const ok = (v) => Math.abs(v[0] - 1) < 0.1 && Math.abs(v[1] + 0.1) < 0.01 && Math.abs(v[2] + 1.5) < 0.15 && Math.abs(v[3] - 0.075) < 0.008;
  check(ok(f(a)), 'noisy (1 %) Lotka-Volterra, Savitzky-Golay: ' + f(a).map((v) => v.toFixed(3)).join(', '));
  check(ok(f(b)), 'noisy (1 %) Lotka-Volterra, total-variation derivative: ' + f(b).map((v) => v.toFixed(3)).join(', ')); }
// 10 TV derivative of a noisy sine
{ const n = 400, dt = 0.02, u = E.rng(3), x = Array.from({ length: n }, (_, i) => Math.sin(i * dt) + 0.01 * (u() - 0.5)), d = E.tvDerivative(dt, x, 3e-6);
  const rms = Math.sqrt(d.slice(5, -5).reduce((a, v, i) => a + (v - Math.cos((i + 5) * dt)) ** 2, 0) / (n - 10)); const rf = E.gradient2(Array.from({ length: n }, (_, i) => i * dt), x);
  const rmsf = Math.sqrt(rf.slice(5, -5).reduce((a, v, i) => a + (v - Math.cos((i + 5) * dt)) ** 2, 0) / (n - 10));
  check(rms < 0.05 && rms < rmsf, `TV derivative of noisy sin: rms error ${rms.toFixed(4)} (plain differences ${rmsf.toFixed(4)})`); }
// 11 trig library finds a pendulum
{ const n = 800, dt = 0.01, tt = Array.from({ length: n }, (_, i) => i * dt), s = E.simulate((q, o) => { o[0] = q[1]; o[1] = -9 * Math.sin(q[0]) - 0.2 * q[1]; }, [1.5, 0], tt, 10);
  const r = E.discover(['th', 'w'], tt, s.X, { deriv: { method: 'fd4' }, library: { degree: 1, trig: true, constant: false }, threshold: 0.05, alpha: 1e-6 });
  const c = (k, lab) => r.model.coef[k][r.model.terms.findIndex((q) => q.label === lab)];
  check(Math.abs(c(1, 'sin(th)') + 9) < 0.01 && Math.abs(c(1, 'w') + 0.2) < 0.005 && E.countTerms(r.model.coef) === 3, `pendulum with sin library: ${c(1, 'sin(th)').toFixed(3)} sin(th), ${c(1, 'w').toFixed(4)} w`); }
// edge cases
{ let msg = ''; try { E.discover(['x'], [0, 1, 2], [[1, 2, 3]], opts(2)); } catch (e) { msg = e.message; } check(/at least 10 rows/.test(msg), 'too few rows gives a clear message'); }
{ const r = E.discover(names, t, X, { ...opts(2), threshold: 1e6 }); check(E.countTerms(r.model.coef) === 0 && E.equationLines(r.model)[0] === 'dx0/dt = 0', 'threshold above every coefficient gives the empty model (dx/dt = 0), no NaN'); }
{ let msg = ''; try { E.derivative([0, 1, 2.5, 3, 4, 5, 6, 7], [1, 2, 3, 4, 5, 6, 7, 8], { method: 'sg' }); } catch (e) { msg = e.message; } check(/evenly spaced/.test(msg), 'uneven times with Savitzky-Golay gives a clear message'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
