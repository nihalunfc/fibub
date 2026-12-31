// Isotope mixing model: checks against numpy and scipy (fsolve for the exact solutions, a 1 % simplex grid for the
// IsoSource-style ranges and for the Bayesian posterior with fixed sources), plus closed forms and edge cases.
import { readFileSync } from 'node:fs';
import * as M from '../../src/lib/sci/isotope-mixing-model.ts';
const REF = JSON.parse(readFileSync(new URL('./isotope-mixing-model.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, t) => Math.abs(a - b) <= t * (1 + Math.abs(b));
const ex = (id) => M.EXAMPLES.find((e) => e.id === id);
function spec(id, o = {}) {
  const e = ex(id), T = e.T, sources = M.parseSources(e.sources, T, false), mix = M.parseMixture(e.mixture, T);
  return { T, tracers: e.tracers, sources, tdfMean: e.tdf.map((v) => v[0]), tdfSd: e.tdf.map((v) => v[1]), mixMean: mix.mean, mixSd: mix.sd, mixRows: mix.rows, useConc: false, ...o };
}
const noSd = (s) => ({ ...s, sources: s.sources.map((x) => ({ ...x, sd: x.sd.map(() => 0) })), tdfSd: s.tdfSd.map(() => 0) });
// 1. exact solution, 3 sources and 2 tracers
{ const r = M.exact(spec('diet3')); check(r && r.feasible && r.p.every((v, i) => near(v, REF.exact3[i], 1e-9)), `exact solution of the diet example is ${r.p.map((v) => v.toFixed(3)).join(' / ')} (scipy fsolve: 0.5 / 0.3 / 0.2)`); }
// 2. two end members, one tracer: closed form
{ const s = spec('hydro'), r = M.exact(s); check(near(r.p[0], REF.hydro_p, 1e-12) && near(r.p[0] + r.p[1], 1, 1e-12), `two-end-member d18O mixing gives the rain share ${(r.p[0] * 100).toFixed(1)} % = (m - s2)/(s1 - s2)`); }
// 3. concentration dependence: same concentration for both tracers (linear) and different per tracer (Newton)
{ const s = spec('diet3', { useConc: true }); s.sources[0].conc = [4, 4]; s.sources[1].conc = [2, 2]; s.sources[2].conc = [3, 3];
  const r = M.exact(s); check(r.p.every((v, i) => near(v, REF.exact3_conc_same[i], 1e-9)), 'concentration-weighted exact solution (one concentration per source) equals scipy fsolve');
  s.sources[0].conc = [40, 5]; s.sources[1].conc = [35, 3]; s.sources[2].conc = [45, 2.5];
  const r2 = M.exact(s); check(r2.p.every((v, i) => near(v, REF.exact3_conc_diff[i], 1e-8)), 'concentration-weighted solution with a different concentration per tracer equals scipy fsolve'); }
// 4. feasible-solution search against the IsoSource-style grid (4 sources, tolerance 0.1)
{ const s = spec('diet4'); const sm = M.sampler(s, { iterations: 600000, seed: 11, mode: 'feasible', alpha: 1, tol: 0.1, sigma: [1, 1] }); sm.step(600000);
  const R = M.summarise(s, sm.draws, 'feasible'), w = REF.iso4;
  check(R.summary.every((q, i) => Math.abs(q.mean - w.mean[i]) < 0.012), `feasible-solution means ${R.summary.map((q) => q.mean.toFixed(3)).join(' / ')} agree with the 1 % grid (${w.mean.map((v) => v.toFixed(3)).join(' / ')})`);
  check(R.summary.every((q, i) => q.min >= w.min[i] - 0.02 && q.min <= w.min[i] + 0.06 && q.max <= w.max[i] + 0.02 && q.max >= w.max[i] - 0.06), `feasible ranges ${R.summary.map((q) => q.min.toFixed(2) + '-' + q.max.toFixed(2)).join(', ')} match the grid ranges`); }
// 5. Bayesian posterior with fixed sources against the grid posterior
{ const s = noSd(spec('diet4')); const sm = M.sampler(s, { iterations: 800000, seed: 5, mode: 'bayes', alpha: 1, tol: 0, sigma: [0.3, 0.3] }); sm.step(800000);
  const R = M.summarise(s, sm.draws, 'bayes'), w = REF.bayes4;
  check(R.ess > 3000 && R.summary.every((q, i) => Math.abs(q.mean - w.mean[i]) < 0.012 && Math.abs(q.sd - w.sd[i]) < 0.012), `Bayesian posterior means ${R.summary.map((q) => q.mean.toFixed(3)).join(' / ')} and SDs equal the grid posterior (effective sample ${Math.round(R.ess)})`); }
// 6. same seed, same answer
{ const s = spec('diet4'), run = () => { const sm = M.sampler(s, { iterations: 20000, seed: 3, mode: 'bayes', alpha: 1, tol: 0, sigma: [0.3, 0.3] }); sm.step(20000); return M.summarise(s, sm.draws, 'bayes').summary[0].mean; };
  check(run() === run(), 'the same seed gives exactly the same result'); }
// 7. proportions sum to 1; propagation of uncertainty for the exact case
{ const s = spec('diet3'), P = M.propagate(s, 20000, 9, M.mixtureSigma(s, 0.3));
  check(P.summary.length === 3 && Math.abs(P.summary.reduce((a, q) => a + q.mean, 0) - 1) < 1e-9 && P.summary[0].lo < P.summary[0].mean && P.summary[0].hi > P.summary[0].mean && P.feasible / P.total > 0.5, `with uncertainty the Phytoplankton share is ${(P.summary[0].mean * 100).toFixed(0)} % (95 % ${(P.summary[0].lo * 100).toFixed(0)} to ${(P.summary[0].hi * 100).toFixed(0)} %), ${(100 * P.feasible / P.total).toFixed(0)} % of draws feasible`); }
// 8. polygon check and edge cases
{ const s = spec('diet3'); check(M.mixtureInside(s).inside, 'the diet mixture lies inside the polygon of corrected sources');
  const out = { ...s, mixMean: [-5, 20] }; check(!M.mixtureInside(out).inside && !M.exact(out).feasible, 'a mixture outside the polygon is flagged and the exact solution has a negative share');
  const col = { ...s, sources: [s.sources[0], { ...s.sources[0], name: 'copy' }, s.sources[2]] }; check(M.exact(col) === null, 'two identical sources give no exact solution (returns null, no NaN)');
  let m = ''; try { M.parseSources('A\t1\t0.1', 2, false); } catch (e) { m = e.message; } check(/needs a name and 4 numbers/.test(m), 'a source row with too few numbers gives a readable message');
  m = ''; try { M.parseSources('A\t1\t0.1', 1, false); } catch (e) { m = e.message; } check(/at least 2 sources/.test(m), 'one source gives a readable message'); }
// 9. New with the article on the Trafalgar tombs (Vijande-Vila et al. 2026): bone at -19.1, sea diet at -12, land diet at -20 or -21
{ const sea = (land) => M.exact({ T: 1, tracers: ['d13C'], sources: M.parseSources(`Land diet\t${land}\t0.5\nSea diet\t-12\t0.5`, 1, false), tdfMean: [0], tdfSd: [0], mixMean: [-19.1], mixSd: [NaN], mixRows: 1, useConc: false }).p[1];
  check(near(sea(-20), 0.1125, 1e-9) && near(sea(-21), 1.9 / 9, 1e-9), `seafood share for bone at -19.1: ${(100 * sea(-20)).toFixed(2)} % with a land value of -20, ${(100 * sea(-21)).toFixed(1)} % with -21`); }
console.log(`${n - fails}/${n} checks passed`);
process.exit(fails ? 1 : 0);
