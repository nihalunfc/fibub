// Checks for src/lib/sci/lattice-monte-carlo.ts: Onsager and Yang exact results (scipy elliptic integral in the .ref.json), the exact
// Potts critical energy, Wolff against Metropolis, XY helicity near the BKT jump, jackknife and binning errors against numpy, autocorrelation time of an AR(1) series.
// Run with `node tests/research2/lattice-monte-carlo.mjs`.
import * as M from '../../src/lib/sci/lattice-monte-carlo.ts';
import { readFileSync } from 'node:fs';
const ref = JSON.parse(readFileSync(new URL('./lattice-monte-carlo.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b}, tol ${tol})`);
const I = { model: 'ising', lattice: 'square', q: 3, J: 1, h: 0 };
const pt = (s, algo, T, L, seed, equil = 400, meas = 3000) => { const sim = new M.Sim({ ...s, L }, seed); return M.runPoint(sim, T, { equil, meas, every: 1, algo, nb: 20 }); };
// 1 exact formulas against scipy
for (const T of [1.5, 2.0, 2.5, 3.0, 4.0]) near(M.onsagerEnergy(T), ref.onsager[T.toFixed(1)], 1e-9, `Onsager energy at T=${T} matches scipy ellipk`);
near(M.yangMagnetisation(1.5), ref.yang['1.5'], 1e-12, 'Yang magnetisation at T=1.5'); near(M.criticalT(I).T, 2 / Math.log(1 + Math.SQRT2), 1e-12, 'Onsager T_c = 2/ln(1+sqrt2)');
near(M.criticalT({ model: 'potts', lattice: 'square', q: 3, J: 1 }).T, 1 / Math.log(1 + Math.sqrt(3)), 1e-12, 'Potts T_c = 1/ln(1+sqrt q), q=3');
// 2 Monte Carlo against the exact Ising energy and magnetisation (L=32 is close to infinite away from T_c)
for (const [T, algo] of [[3.0, 'wolff'], [1.5, 'wolff'], [3.0, 'metropolis'], [3.0, 'sw'], [3.0, 'heatbath']]) { const p = pt(I, algo, T, 32, 11); const d = Math.abs(p.res.e.v - M.onsagerEnergy(T)); ok(d < Math.max(4 * p.res.e.err, 2e-3), `Ising ${algo} at T=${T}: energy ${p.res.e.v.toFixed(4)} +- ${p.res.e.err.toFixed(4)} vs Onsager ${M.onsagerEnergy(T).toFixed(4)}`); }
{ const p = pt(I, 'wolff', 1.5, 32, 12); near(p.res.m.v, M.yangMagnetisation(1.5), 0.002, 'Ising magnetisation at T=1.5 vs Yang'); }
// 3 Potts exact energy at the self-dual point (finite-size correction ~ 1/L for q = 2: extrapolate from L = 16 and 32)
{ const Tc = 1 / Math.log(1 + Math.SQRT2), e = (L, seed) => pt({ ...I, model: 'potts', q: 2 }, 'sw', Tc, L, seed, 500, 6000).res.e.v, e16 = e(16, 5), e32 = e(32, 6); near(2 * e32 - e16, -(1 + 1 / Math.SQRT2), 0.012, 'Potts q=2 at T_c: 1/L extrapolation of the energy is -(1 + 1/sqrt 2)'); }
{ const q = 3, Tc = 1 / Math.log(1 + Math.sqrt(q)), ex = -(1 + 1 / Math.sqrt(q)), e = (L, seed) => pt({ ...I, model: 'potts', q }, 'sw', Tc, L, seed, 500, 5000).res.e.v, e16 = e(16, 7), e32 = e(32, 8); ok(Math.abs(e32 - ex) < Math.abs(e16 - ex) && Math.abs(e32 - ex) < 0.025, `Potts q=3 at T_c: the energy per site approaches -(1 + 1/sqrt 3) = ${ex.toFixed(4)} with L (${e16.toFixed(4)}, ${e32.toFixed(4)})`); }
// 4 Wolff against Metropolis (independent seeds, same observables)
{ const a = pt(I, 'wolff', 2.5, 16, 21, 500, 6000), b = pt(I, 'metropolis', 2.5, 16, 22, 1000, 20000), s = Math.hypot(a.res.e.err, b.res.e.err); ok(Math.abs(a.res.e.v - b.res.e.v) < 3.5 * s, `Wolff and Metropolis agree on e at T=2.5 (${a.res.e.v.toFixed(4)} vs ${b.res.e.v.toFixed(4)})`);
  const s2 = Math.hypot(a.res.m.err, b.res.m.err); ok(Math.abs(a.res.m.v - b.res.m.v) < 3.5 * s2, `Wolff and Metropolis agree on |m| (${a.res.m.v.toFixed(4)} vs ${b.res.m.v.toFixed(4)})`);
  ok(a.tauM < b.tauM, `Wolff decorrelates faster than Metropolis near T_c (tau ${a.tauM.toFixed(1)} vs ${b.tauM.toFixed(1)} sweeps)`); }
{ const X = { ...I, model: 'xy' }, a = pt(X, 'wolff', 1.0, 16, 31, 400, 4000), b = pt(X, 'metropolis', 1.0, 16, 32, 800, 12000), s = Math.hypot(a.res.e.err, b.res.e.err); ok(Math.abs(a.res.e.v - b.res.e.v) < 3.5 * s, `XY: Wolff and Metropolis agree on e at T=1 (${a.res.e.v.toFixed(4)} vs ${b.res.e.v.toFixed(4)})`); }
{ const H = { ...I, model: 'heisenberg', lattice: 'cubic' }; const a = pt(H, 'wolff', 1.2, 6, 33, 300, 3000), b = pt(H, 'heatbath', 1.2, 6, 34, 500, 8000), s = Math.hypot(a.res.e.err, b.res.e.err); ok(Math.abs(a.res.e.v - b.res.e.v) < 3.5 * s, `Heisenberg: Wolff and heat bath agree on e (${a.res.e.v.toFixed(4)} vs ${b.res.e.v.toFixed(4)})`); }
// 5 Binder crossing and XY helicity
{ const Ts = [2.15, 2.2, 2.25, 2.3, 2.35, 2.4], run = (L) => Ts.map((T, i) => pt(I, 'wolff', T, L, 40 + i + L, 400, 4000).res.U.v); const x = M.binderCrossing(Ts, run(8), run(24)); ok(x !== null && Math.abs(x - 2.2692) < 0.06, `Ising Binder curves of L=8 and L=24 cross near T_c = 2.2692 (found ${x?.toFixed(3)})`); }
{ const X = { ...I, model: 'xy' }, lo = pt(X, 'wolff', 0.6, 24, 51, 400, 2500), hi = pt(X, 'wolff', 1.3, 24, 52, 400, 2500);
  ok(lo.res.ups.v > (2 * 0.6) / Math.PI + 0.1, `XY helicity at T=0.6 (${lo.res.ups.v.toFixed(3)}) is above the universal line 2T/pi = ${(1.2 / Math.PI).toFixed(3)}`);
  ok(hi.res.ups.v < (2 * 1.3) / Math.PI - 0.3, `XY helicity at T=1.3 (${hi.res.ups.v.toFixed(3)}) is far below 2T/pi`);
  const Ts = [0.8, 0.85, 0.9, 0.95, 1.0, 1.05], gap = Ts.map((T, i) => pt(X, 'wolff', T, 32, 60 + i, 500, 3000).res.ups.v - (2 * T) / Math.PI); let tx = null;
  for (let i = 0; i + 1 < Ts.length; i++) if (gap[i] > 0 && gap[i + 1] <= 0) tx = Ts[i] + (0.05 * gap[i]) / (gap[i] - gap[i + 1]);
  ok(tx !== null && tx > 0.85 && tx < 1.0, `helicity modulus meets 2T/pi near the BKT temperature 0.893 (L=32 crossing ${tx?.toFixed(3)}; finite-size shift is upward)`);
  ok(lo.res.vort.v < hi.res.vort.v, `vortex count rises with temperature (${lo.res.vort.v.toFixed(1)} at 0.6, ${hi.res.vort.v.toFixed(1)} at 1.3)`); }
// 6 statistics against numpy
{ const x = ref.series, Ufun = (blocks) => { const all = blocks.flat(); let m2 = 0, m4 = 0; for (const v of all) { m2 += v * v; m4 += v ** 4; } m2 /= all.length; m4 /= all.length; return 1 - m4 / (3 * m2 * m2); };
  const j = M.jackknifeGeneric(x, 20, Ufun); near(j.v, ref.U, 1e-12, 'Binder cumulant of the test series matches numpy'); near(j.err, ref.Uerr, 1e-12, 'jackknife error of the Binder cumulant matches numpy');
  near(M.binnedError(x, 20), ref.binerr, 1e-12, 'binned standard error of the mean matches numpy'); near(M.mean(x), ref.mean, 1e-12, 'mean matches numpy');
  const mo = M.blockMoments(x.map((m) => ({ e: 0, m, mx: m, ups: 0, vort: 0, sz: 0 })), 20), r = M.jackknife(mo, 100, 1); near(r.U.v, ref.U, 1e-12, 'jackknife() Binder value'); near(r.U.err, ref.Uerr, 1e-12, 'jackknife() Binder error equals the numpy jackknife'); }
{ const u = M.makeRng(7), n = 60000, phi = 0.8, a = new Float64Array(n); let g = 0; const gauss = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()); for (let i = 1; i < n; i++) { g = phi * g + gauss(); a[i] = g; }
  const t = M.tauInt(a), want = 0.5 * (1 + phi) / (1 - phi); ok(Math.abs(t - want) / want < 0.2, `integrated autocorrelation time of an AR(1) series: ${t.toFixed(2)} vs exact ${want}`); }
// 7 histogram reweighting
{ const a = pt(I, 'wolff', 2.3, 16, 71, 500, 8000), b = pt(I, 'wolff', 2.2, 16, 72, 500, 8000);
  const rw = M.reweight(a.samples, 256, 1 / 2.3, [1 / 2.3, 1 / 2.2]); near(rw[0].e, a.res.e.v, 1e-12, 'reweighting to the same temperature returns the same mean energy');
  ok(Math.abs(rw[1].e - b.res.e.v) < 4 * Math.hypot(a.res.e.err, b.res.e.err) + 0.004, `reweighted energy at T=2.2 (${rw[1].e.toFixed(4)}) agrees with a direct run (${b.res.e.v.toFixed(4)})`);
  ok(Math.abs(rw[1].C - b.res.C.v) < 5 * Math.hypot(a.res.C.err, b.res.C.err) + 0.1, `reweighted specific heat at T=2.2 (${rw[1].C.toFixed(3)}) agrees with a direct run (${b.res.C.v.toFixed(3)})`); }
// 8 edge cases
ok(M.validate({ ...I, L: 2 }, 'wolff') !== '', 'L=2 gives a message'); ok(M.validate({ ...I, L: 16, h: 0.1 }, 'wolff').includes('field'), 'a field with Wolff gives a message'); ok(M.validate({ ...I, L: 16, model: 'xy', h: 0 }, 'sw') !== '', 'Swendsen-Wang for XY gives a message'); ok(M.validate({ ...I, L: 400 }, 'wolff') !== '', 'too many sites gives a message'); ok(M.validate({ ...I, L: 16, model: 'potts', q: 1 }, 'sw') !== '', 'q=1 gives a message');
process.exit(fails ? 1 : 0);
