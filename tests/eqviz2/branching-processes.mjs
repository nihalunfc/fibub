// #T1676 Branching processes: pure-maths checks. Run with `node tests/eqviz2/branching-processes.mjs`.
import assert from 'node:assert/strict';
import * as B from '../../src/lib/sci/branching-processes.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS  branching-processes: ' + m); };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (${a} vs ${b})`);

// 1 Poisson(2): extinction probability 0.2031878699799840 (solves q = e^(2(q-1)); q = -W(-2e^-2)/2)
{ const o = B.offspring('poisson', 2); near(B.extinction(o.pmf), 0.203187869979984, 1e-10, 'Poisson(2) extinction 0.2031878700'); near(o.mean, 2, 1e-9, 'Poisson(2) mean 2'); near(o.variance, 2, 1e-10, 'Poisson(2) variance 2'); }
// 2 Binomial(3, 1/2): G(s) = ((1+s)/2)^3 gives q = sqrt5 - 2 (from (s-1)(s^2+4s-1) = 0)
{ const o = B.offspring('binomial', 3, 0.5); near(B.extinction(o.pmf), Math.sqrt(5) - 2, 1e-12, 'Binomial(3, 1/2) extinction sqrt5 - 2'); }
// 3 geometric offspring with mean 2: G(s) = p/(1 - qs), p = 1/3: fixed points 1 and p/q = 1/2
{ const o = B.offspring('geometric', 2); near(B.extinction(o.pmf), 0.5, 1e-9, 'Geometric(mean 2) extinction 1/2'); }
// 4 critical and subcritical processes die out with probability exactly 1
{ near(B.extinction(B.offspring('poisson', 1).pmf), 1, 0, 'Poisson(1) critical: extinction 1'); near(B.extinction(B.offspring('poisson', 0.8).pmf), 1, 0, 'Poisson(0.8) subcritical: extinction 1'); }
// 5 critical geometric: P(Z_n > 0) = 1/(n+1), from iterating G (1 - P(extinct by n))
{ const o = B.offspring('geometric', 1), d = B.dieOutBy(o.pmf, 60); near(1 - d[10], 1 / 11, 1e-9, 'critical geometric: P(alive at generation 10) = 1/11'); near(1 - d[50], 1 / 51, 1e-8, 'critical geometric: P(alive at generation 50) = 1/51'); }
// 6 supercritical geometric closed form (m^n (m-1)) / (m^(n+1) - 1) against iteration
{ const o = B.offspring('geometric', 1.5), d = B.dieOutBy(o.pmf, 20); near(1 - d[12], B.geometricSurvival(1.5, 12), 1e-9, 'geometric mean 1.5: survival to generation 12 matches the closed form'); }
// 7 Kolmogorov: critical Poisson(1) variance 1 gives P(Z_n > 0) ~ 2/n for large n
{ const d = B.dieOutBy(B.offspring('poisson', 1).pmf, 2000); const r = (1 - d[2000]) * 2000 / 2; near(r, 1, 0.01, 'critical Poisson(1): n P(Z_n>0) -> 2/sigma^2 (Kolmogorov)'); }
// 8 mean generation size is m^n, from the exact distribution (Binomial(2, 0.6): m = 1.2)
{ const o = B.offspring('binomial', 2, 0.6), { dist } = B.exactDistribution(o.pmf, 5, 120); const mean = dist[5].reduce((s, p, k) => s + k * p, 0); near(mean, Math.pow(1.2, 5), 1e-9, 'E Z_5 = 1.2^5 from the exact law'); }
// 9 the cobweb climbs to the smaller fixed point and stays there
{ const o = B.offspring('poisson', 2), pts = B.cobweb(o.pmf, 0, 80), last = pts[pts.length - 1]; near(last[0], 0.203187869979984, 1e-9, 'cobweb from 0 converges to q'); }
// 10 simulation agrees with theory: Poisson(2), 20000 runs, survival share near 1 - q = 0.7968
{ const o = B.offspring('poisson', 2), s = B.simulateSurvival(o.pmf, 20000, 30, 7); near(s.alive[30], 1 - 0.203187869979984, 0.01, 'simulated survival at generation 30 is near 1 - q'); }
// 11 Yaglom: subcritical geometric mean 0.5: given survival the size stays a small number with mean 1/(1-... ) = 2 (linear fractional limit)
{ const o = B.offspring('geometric', 0.5), y = B.yaglom(o.pmf, 40); ok(y.mean > 1 && y.mean < 3 && Math.abs(y.cond.reduce((s, v) => s + v, 0) - 1) < 1e-9, `Yaglom conditional law sums to 1, mean ${y.mean.toFixed(4)}`); }
// 12 bad custom input is refused with a message, a good one is accepted
{ let msg = ''; try { B.offspring('custom', 0, 0, [0.5, 0.2]); } catch (e) { msg = e.message; } ok(/add up/.test(msg), 'custom probabilities that do not sum to 1 give a message'); const o = B.offspring('custom', 0, 0, [0.2, 0.3, 0.5]); near(o.mean, 1.3, 1e-12, 'custom 0.2, 0.3, 0.5 has mean 1.3'); }
console.log(`${n} checks passed`);
