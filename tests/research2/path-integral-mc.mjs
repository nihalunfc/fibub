// Path integral MC: exact references (scipy eigh_tridiagonal on fine grids), the exact discretised harmonic chain, and statistical checks of the simulation.
import * as M from '../../src/lib/sci/path-integral-mc.ts';
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const P0 = { kind: 'harmonic', dim: 1, omega: 1, g: 0.1, lam: 2, a: 1, expr: '' };
const S = (o) => ({ pot: P0, beta: 2, P: 32, action: 'primitive', moves: 'staging', stage: 8, step: 0.8, sweeps: 60000, equil: 3000, seed: 11, nbins: 40, range: 4, ...o });
const E = (r, k) => M.blocking(r[k]);
// 1. exact references on the grid against scipy values (computed with scipy.linalg.eigh_tridiagonal on a 20001-point grid)
const lev = (spec, dim = 1) => M.reference(M.makePotential({ ...P0, ...spec, dim }), dim);
{ const r = lev({ kind: 'anharmonic' }); check(Math.abs(r.E0 - 0.55914629) < 2e-6, `x^2/2 + 0.1 x^4: E0 = ${r.E0.toFixed(7)} (scipy 0.55914629)`); }
{ const r = lev({ kind: 'doublewell', lam: 2 }); check(Math.abs(r.E0 - 1.4009572) < 2e-6 && Math.abs(r.gap - 0.6917847) < 3e-6, `double well lambda 2: E0 ${r.E0.toFixed(6)}, gap ${r.gap.toFixed(6)} (scipy 1.4009572, 0.6917847)`); }
{ const r = lev({ kind: 'doublewell', lam: 4 }); check(Math.abs(r.E0 - 2.28964936) < 2e-6 && Math.abs(r.gap - 0.46242783) < 3e-6, `double well lambda 4: E0 ${r.E0.toFixed(6)}, gap ${r.gap.toFixed(6)}`); }
{ const r = lev({ kind: 'custom', expr: 'x^2/2 + cos(3*x)/2' }); check(Math.abs(r.E0 - 0.51903306) < 3e-6, `typed potential x^2/2 + cos(3x)/2: E0 = ${r.E0.toFixed(7)} (scipy 0.51903306)`); }
{ const r = lev({ kind: 'harmonic' }); check(Math.abs(r.energy(2) - M.harmonicExact(2)) < 1e-6 && Math.abs(r.energy(0.5) - M.harmonicExact(0.5)) < 1e-4, 'exact diagonalisation reproduces (1/2) coth(beta/2) at beta = 2 and 0.5'); }
{ const r = lev({ kind: 'harmonic' }, 2); check(Math.abs(r.energy(3) - M.harmonicExact(3, 1, 2)) < 1e-6, '2D harmonic oscillator: coth(beta/2)'); }
// 2. Trotter error of the exact discrete chain falls as 1/P^2
{ const ex = M.harmonicExact(2), b = [8, 16, 32].map((P) => M.harmonicChainEnergy(2, P) - ex); check(Math.abs(b[0] / b[1] - 4) < 0.3 && Math.abs(b[1] / b[2] - 4) < 0.15, `Trotter error of the primitive action scales as tau^2: ratios ${(b[0] / b[1]).toFixed(2)}, ${(b[1] / b[2]).toFixed(2)}`); }
// 3. the simulation's thermodynamic estimator equals the exact discrete-chain energy for several P (no hidden bias)
for (const P of [8, 32]) { const r = M.run(S({ P, seed: 3 + P })), e = E(r, 'eth'), ref = M.harmonicChainEnergy(2, P);
  check(Math.abs(e.mean - ref) < 3.5 * e.err + 1e-3, `P = ${P}: E_th = ${e.mean.toFixed(4)} +- ${e.err.toFixed(4)}, exact chain ${ref.toFixed(4)}`); }
// 4. virial and thermodynamic estimators agree, and both match the exact energy within Trotter error
{ const r = M.run(S({ P: 48, seed: 5 })), a = E(r, 'eth'), b = E(r, 'evir'), ex = M.harmonicExact(2);
  check(Math.abs(a.mean - b.mean) < 3.5 * Math.hypot(a.err, b.err) + 0.003, `virial ${b.mean.toFixed(4)} +- ${b.err.toFixed(4)} vs thermodynamic ${a.mean.toFixed(4)} +- ${a.err.toFixed(4)}`);
  check(Math.abs(b.mean - ex) < 3.5 * b.err + 0.004 && Math.abs(a.mean - ex) < 3.5 * a.err + 0.004, `both match (1/2) coth(1) = ${ex.toFixed(4)}`); }
// 5. Takahashi-Imada action cuts the Trotter bias: exact chain values at P = 6, and the simulation reproduces the TI chain energy
{ const ex = M.harmonicExact(2), bp = M.harmonicChainEnergy(2, 6) - ex, bt = M.harmonicChainEnergyTI(2, 6) - ex;
  check(Math.abs(bt) < 0.2 * Math.abs(bp), `Trotter bias at P = 6 (exact chains): primitive ${bp.toFixed(5)}, Takahashi-Imada ${bt.toFixed(5)}`);
  const t = M.run(S({ P: 6, seed: 22, action: 'ti', sweeps: 150000 })), e = E(t, 'eth'), ref = M.harmonicChainEnergyTI(2, 6);
  check(Math.abs(e.mean - ref) < 3.5 * e.err + 5e-4, `TI simulation at P = 6: E_th ${e.mean.toFixed(4)} +- ${e.err.toFixed(4)}, exact TI chain ${ref.toFixed(4)}`); }
// 6. position density near the ground state against |psi_0|^2 (total variation distance)
{ const r = M.run(S({ beta: 8, P: 64, action: 'ti', sweeps: 30000, seed: 9 })), tot = r.hist.reduce((s, v) => s + v, 0), w = 2 * r.range / r.nbins;
  let tv = 0; for (let i = 0; i < r.nbins; i++) { const x = -r.range + (i + 0.5) * w, ex = Math.exp(-x * x) / Math.sqrt(Math.PI); tv += 0.5 * Math.abs(r.hist[i] / tot / w - ex) * w; }
  check(tv < 0.03, `density at beta = 8 matches the ground-state Gaussian: total variation distance ${tv.toFixed(4)}`); }
// 7. anharmonic oscillator ground-state energy by extrapolating to low temperature
{ const r = M.run(S({ pot: { ...P0, kind: 'anharmonic' }, beta: 10, P: 80, action: 'ti', sweeps: 60000, range: 4.5, seed: 13 })), e = E(r, 'evir'); check(Math.abs(e.mean - 0.55914629) < 3.5 * e.err + 0.004, `anharmonic oscillator at beta = 10: E = ${e.mean.toFixed(4)} +- ${e.err.toFixed(4)} (E0 = 0.55915)`); }
// 8. double well: gap from the imaginary-time correlation, and the trend with barrier height
{ const gaps = []; for (const lam of [2, 4]) {
    const spec = { ...P0, kind: 'doublewell', lam }, r = M.run(S({ pot: spec, beta: 10, P: 80, action: 'ti', sweeps: 80000, range: 2.5, seed: 31 + lam })), ns = r.nCorr, tau = 10 / 80;
    const s = [], c = [], er = []; for (let k = 0; k < ns; k++) { const st = M.columnStats(r.corr, ns, k); s.push(k * tau); c.push(st.mean); er.push(st.err); }
    const f = M.fitGap(s, c, er), ex = M.reference(M.makePotential(spec), 1).gap; gaps.push(f && f.gap);
    check(f && Math.abs(f.gap - ex) < 0.25 * ex, `double well lambda = ${lam}: PIMC gap ${f ? f.gap.toFixed(3) : 'none'} vs exact ${ex.toFixed(3)}`); }
  check(gaps[0] > gaps[1], 'tunnelling splitting falls as the barrier rises'); }
// 9. imaginary-time correlation against the exact one (harmonic: cosh(w(beta/2 - s)) / (2 sinh(w beta/2)))
{ const r = M.run(S({ beta: 4, P: 40, action: 'ti', sweeps: 60000, seed: 17 })), ref = M.reference(M.makePotential(P0), 1); let ok = true, msg = '';
  for (const k of [0, 5, 10, 20]) { const st = M.columnStats(r.corr, r.nCorr, k), ex = ref.corr(4, k * 0.1); if (Math.abs(st.mean - ex) > 3.5 * st.err + 0.004) { ok = false; msg += ` s=${(k * 0.1).toFixed(1)}: ${st.mean.toFixed(4)} vs ${ex.toFixed(4)};`; } }
  check(ok, 'x(0) x(s) correlation of the harmonic oscillator matches the exact curve' + msg); }
// 10. edge cases
for (const [spec, re] of [[{ kind: 'custom', expr: 'x^2 + z' }, /"z" is not known/], [{ kind: 'custom', expr: '1/(x' }, /Potential/], [{ kind: 'custom', expr: 'x + y' }, /uses y/]]) { let m = ''; try { M.makePotential({ ...P0, ...spec }); } catch (e) { m = e.message; } check(re.test(m), `potential ${spec.expr}: "${m.slice(0, 50)}"`); }
{ let m = ''; try { M.run(S({ P: 2 })); } catch (e) { m = e.message; } check(/time slices/.test(m), 'too few slices gives a friendly message'); }
console.log(fails ? `${fails} of ${n} FAILED` : `all ${n} passed`);
process.exit(fails ? 1 : 0);
