// Checks for src/lib/sci/central-limit.ts (node tests/eqviz2/central-limit.mjs)
import assert from 'node:assert/strict';
import * as C from '../../src/lib/sci/central-limit.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const P = (id, o) => { const p = C.makeParent(id, o); ok(!p.error, `${id} builds`); return p; };

// 1. Closed-form moments: uniform, exponential, die, coin
{ const u = P('uniform'); near(u.mean, 0.5, 1e-15, 'uniform mean'); near(u.sd, Math.sqrt(1 / 12), 1e-15, 'uniform sd'); near(u.rho, 1 / 32, 1e-15, 'uniform rho');
  const e = P('exp'); near(e.skew, 2, 0, 'exp skew'); near(e.rho, 12 / Math.E - 2, 1e-15, 'exp rho = 12/e - 2');
  near(C.simpson((x) => Math.abs(x - 1) ** 3 * Math.exp(-x), 0, 60, 20000), 12 / Math.E - 2, 1e-6, 'exp rho by quadrature');
  const d = P('die'); near(d.mean, 3.5, 1e-15, 'die mean'); near(d.sd ** 2, 35 / 12, 1e-12, 'die variance 35/12'); near(d.skew, 0, 1e-12, 'die skew');
  const c = P('coin'); near(c.sd, 0.5, 1e-15, 'coin sd'); near(c.rho, 0.125, 1e-15, 'coin rho'); }
// 2. Log-normal sigma 0.75: mean e^(s^2/2), skew (e^s2 + 2) sqrt(e^s2 - 1) = 2.7..., rho by quadrature stays finite
{ const l = P('lognormal'); near(l.mean, Math.exp(0.75 ** 2 / 2), 1e-12, 'lognormal mean'); near(l.skew, (Math.exp(0.5625) + 2) * Math.sqrt(Math.exp(0.5625) - 1), 1e-12, 'lognormal skew');
  const s = C.stats(C.simulate(l, 1, 200000, 3)); near(s.mean, l.mean, 0.01, 'lognormal sample mean'); ok(l.rho > 0 && Number.isFinite(l.rho), 'lognormal rho'); }
// 3. Berry-Esseen for 100 coin flips: C rho / (sigma^3 sqrt n) = 0.4748 * 1 / 10; true gap at n = 100 is about 0.04 (half a lattice step)
{ const c = P('coin'); near(C.berryEsseen(c, 100), 0.04748, 1e-12, 'BE bound for 100 flips'); const s = C.sortedCopy(C.simulate(c, 100, 20000, 5, 'sum')); const ks = C.ksNormal(s, 50, 5); ok(ks <= 0.0475 + 0.012, `coin n=100 gap ${ks} is within the bound`); near(ks, 0.0398 + 0.0, 0.012, 'gap about 0.04 (the 0.5 continuity step)'); }
// 4. Uniform n = 30: mean 0.5, sd 1/sqrt(360) = 0.05270, tiny gap from normal
{ const u = P('uniform'), v = C.simulate(u, 30, 20000, 1), s = C.stats(v), t = C.theory(u, 30);
  near(s.mean, 0.5, 0.003, 'mean of means'); near(s.sd / t.sd, 1, 0.02, 'sd of means = sigma/sqrt n'); near(t.sd, 1 / Math.sqrt(360), 1e-15, 'theory sd'); ok(C.ksNormal(C.sortedCopy(v), t.mean, t.sd) < 0.012, 'gap from normal'); }
// 5. Skewness of the mean shrinks as 1/sqrt(n): exponential n = 25 gives 2/5
{ const e = P('exp'); near(C.skewOfMean(e, 25), 0.4, 1e-15, 'theory 0.4'); near(C.stats(C.simulate(e, 25, 60000, 9)).skew, 0.4, 0.05, 'observed 0.4'); near(C.skewOfMean(e, 100) / C.skewOfMean(e, 25), 0.5, 1e-15, 'x4 samples halves the skew'); }
// 6. Cauchy: means do not settle. Robust spread of one value = 2/1.349 = 1.4826 and the mean of 100 has the same
{ const c = P('cauchy'); const a = C.robustSpread(C.sortedCopy(C.simulate(c, 1, 40000, 2))), b = C.robustSpread(C.sortedCopy(C.simulate(c, 100, 8000, 3)));
  near(a, 1.4826, 0.05, 'Cauchy IQR/1.349'); near(b / a, 1, 0.1, 'mean of 100 Cauchy values as spread as one'); ok(Number.isNaN(c.mean) && c.sd === Infinity && C.berryEsseen(c, 10) === Infinity, 'no mean, no sd, no B-E bound'); }
// 7. Pareto alpha 1.5: infinite variance; the spread of the mean falls like n^(1/alpha - 1) = n^(-1/3), far slower than n^(-1/2)
{ const p = P('pareto', { alpha: 1.5 }); ok(p.sd === Infinity, 'infinite variance'); near(p.mean, 3, 1e-12, 'mean alpha/(alpha-1) = 3');
  const r = C.scaling(p, 3000, 11, [100, 1000]); near(r[1].spread / r[0].spread, Math.pow(10, -1 / 3), 0.12, 'spread ratio 10^(-1/3) = 0.464'); }
// 8. Pareto alpha 4 has a third moment: rho finite, skew formula 2(1+a)/(a-3) sqrt((a-2)/a) = 10 sqrt(1/2)
{ const p = P('pareto', { alpha: 4 }); near(p.skew, 10 * Math.sqrt(0.5), 1e-12, 'Pareto skew at alpha 4'); ok(Number.isFinite(p.rho) && p.rho > 0, 'rho finite'); ok(P('pareto', { alpha: 2.5 }).rho === Infinity, 'no third moment below 3'); ok(C.makeParent('pareto', { alpha: 0.8 }).error, 'alpha <= 1 refused'); }
// 9. Lattice bins: coin means for n = 10 land on 0, 0.1, ..., 1; each bin holds the same number of lattice points
{ const c = P('coin'), b = C.binning(c, 10, 'mean', 0, 1, 40); near(b.w / 0.1, Math.round(b.w / 0.1), 1e-9, 'bin width is a multiple of 0.1'); near((b.start + 0.05) / b.w, Math.round((b.start + 0.05) / b.w), 1e-9, 'bin edges sit between lattice points');
  const h = C.histogram(C.simulate(c, 10, 20000, 4), b.start, b.w, b.count); near(h.reduce((p, q) => p + q, 0), 20000, 0, 'all counted'); }
// 10. Typed lists: parsing, lattice step, errors
{ const r = C.parseList('1, 2 2;3 x 10'); ok(r.values.length === 5 && r.skipped === 1, 'parse'); ok(C.latticeStep([1, 2, 3, 10]) === 1 && C.latticeStep([0.5, 1, 2]) === 0.5 && C.latticeStep([1, 2.0005, 3]) === 0, 'lattice step'); ok(C.makeParent('custom', { list: [4, 4, 4] }).error && C.makeParent('custom', { list: [4] }).error, 'bad lists refused');
  const l = P('custom', { list: [1, 2, 2, 3, 10] }); near(l.mean, 3.6, 1e-12, 'custom mean'); }
// 11. Galton board: row of the binomial sums to 1, C(10,5)/2^10 = 0.24609375, simulated mean r/2 and sd sqrt(r)/2
{ let s = 0; for (let k = 0; k <= 12; k++) s += C.binomPmf(12, k); near(s, 1, 1e-14, 'row sums to 1'); near(C.binomPmf(10, 5), 0.24609375, 1e-15, 'C(10,5)/1024');
  const u = C.rng(8), pos = Array.from({ length: 20000 }, () => C.galtonBall(10, u).filter(Boolean).length), m = pos.reduce((p, q) => p + q, 0) / pos.length, sd = Math.sqrt(pos.reduce((p, q) => p + (q - m) ** 2, 0) / pos.length); near(m, 5, 0.05, 'Galton mean'); near(sd, Math.sqrt(10) / 2, 0.03, 'Galton sd'); }
console.log(`central-limit: ${n} checks passed`);
