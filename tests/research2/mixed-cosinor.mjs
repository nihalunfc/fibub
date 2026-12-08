// Mixed cosinor checks. References (mixed-cosinor.ref.json, made with numpy/scipy/statsmodels from mixed-cosinor.csv):
//  - an independent numpy implementation of Bingham's population-mean cosinor (per-subject least squares, Hotelling T2, F-based region with
//    its amplitude and peak limits found by dense sampling of the ellipse boundary), the two-sample Hotelling, Welch and Watson-Williams tests;
//  - statsmodels MixedLM (maximum likelihood) for the linearised model: random intercept, independent random intercept/cos/sin, full covariance.
import { readFileSync } from 'node:fs';
import * as M from '../../src/lib/sci/mixed-cosinor.ts';
const R = JSON.parse(readFileSync(new URL('./mixed-cosinor.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const close = (a, b, t) => Math.abs(a - b) <= t * (1 + Math.abs(b));
const t = M.tableFrom(readFileSync(new URL('./mixed-cosinor.csv', import.meta.url), 'utf8')), d = M.readLong(t.rows, { subject: 0, time: 1, value: 2, group: 3 });
const { fits } = M.subjectFits(d, 24);
check(fits.length === 14 && R.subj.every((r, i) => close(fits[i].mesor, r.M, 1e-9) && close(fits[i].beta, r.b, 1e-9) && close(fits[i].gamma, r.g_, 1e-9) && close(fits[i].r2, r.r2, 1e-9) && close(fits[i].p, r.p, 1e-7)), 'per-subject cosinor: MESOR, cos and sin coefficients, R² and p equal numpy for all 14 subjects');
const wrapPi = (x) => ((x + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
function popCheck(pm, r, label) {
  check(close(pm.mesor, r.mesor, 1e-9) && close(pm.mesorLo, r.mesor_lo, 1e-9) && close(pm.mesorHi, r.mesor_hi, 1e-9), `${label}: population MESOR and its t interval equal numpy`);
  check(close(pm.beta, r.beta, 1e-9) && close(pm.gamma, r.gamma, 1e-9) && close(pm.amp, r.amp, 1e-9), `${label}: population cos, sin and amplitude equal numpy`);
  check(close(pm.T2, r.T2, 1e-8) && close(pm.F, r.F, 1e-8) && close(pm.p, r.p, 1e-6), `${label}: Hotelling T², F and p of the zero-amplitude test equal scipy (p = ${pm.p.toExponential(2)})`);
  check(!pm.reg.inside && Math.abs(pm.reg.ampLo - r.ampLo) < 2e-5 && Math.abs(pm.reg.ampHi - r.ampHi) < 2e-5, `${label}: confidence-region amplitude limits (${pm.reg.ampLo.toFixed(4)} to ${pm.reg.ampHi.toFixed(4)}) equal dense sampling of the ellipse`);
  check(Math.abs(wrapPi(pm.reg.thLo - pm.reg.thLo)) < 1 && Math.abs((pm.reg.thLo - Math.atan2(pm.gamma, pm.beta)) - r.offLo) < 2e-4 && Math.abs((pm.reg.thHi - Math.atan2(pm.gamma, pm.beta)) - r.offHi) < 2e-4, `${label}: peak-time limits are the two tangents from the origin (equal dense sampling)`);
}
const pm = M.popMean(fits, 24); popCheck(pm, R.pop, 'all subjects');
const fa = fits.filter((f) => f.group === 'A'), fb = fits.filter((f) => f.group === 'B');
popCheck(M.popMean(fa, 24), R.popA, 'group A');
const cg = M.compareGroups(fa, fb, 'A', 'B', 24), tt = (s) => cg.tests.find((x) => x.name.startsWith(s));
check(close(Number(tt('MESOR').stat.slice(4)), R.group.mesor[0], 1e-3) && close(tt('MESOR').p, R.group.mesor[1], 1e-5), 'group comparison: MESOR Welch t and p equal scipy');
check(close(Number(tt('Amplitude (').stat.slice(4)), R.group.amp[0], 1e-3) && close(tt('Amplitude (').p, R.group.amp[1], 1e-5), 'group comparison: amplitude Welch t and p equal scipy');
check(close(Number(tt('Amplitude and').stat.slice(4)), R.group.hot[0], 1e-3) && close(tt('Amplitude and').p, R.group.hot[1], 1e-5), 'group comparison: two-sample Hotelling F and p equal numpy/scipy');
check(close(Number(tt('Acrophase').stat.slice(4)), R.group.ww[0], 1e-3) && close(tt('Acrophase').p, R.group.ww[1], 1e-5), 'group comparison: Watson-Williams F and p equal the textbook formula in numpy');
for (const [re, lab] of [['int', 'random intercept'], ['diag', 'independent random intercept, cos and sin'], ['full', 'full random-effects covariance']]) {
  const m = M.fitMixed(d, 24, { re, method: 'ml' }), r = R.mixed[re], tol = re === 'full' ? 2e-3 : 2e-4;
  check(m.beta.every((b, i) => close(b, r.beta[i], tol)) && m.se.every((s, i) => close(s, r.bse[i], 5 * tol)) && Math.abs(m.logLik - r.ll) < 0.02 && close(m.sigma2, r.scale, 5 * tol), `mixed (${lab}): fixed effects, SEs, residual variance and log-likelihood equal statsmodels MixedLM (logLik ${m.logLik.toFixed(3)} vs ${r.ll.toFixed(3)})`);
}
{ const m = M.fitMixed(d, 24, { re: 'int' }); check(m.lrtP < 1e-6 && m.waldP < 1e-6 && m.reg.ampLo < m.amp && m.amp < m.reg.ampHi, 'mixed: rhythm Wald and likelihood-ratio tests are significant and the amplitude lies in its region'); }
{ const m = M.fitMixed(d, 24, { re: 'int', groupCompare: ['A', 'B'] }); check(m.names.length === 6 && m.beta.length === 6 && Number.isFinite(m.waldP), 'mixed: group comparison adds MESOR, cos and sin differences'); }
{ // edge cases
  let msg = ''; try { M.popMean(fits.slice(0, 2), 24); } catch (e) { msg = e.message; } check(/at least 3/.test(msg), 'edge: two subjects give a friendly message');
  msg = ''; try { M.readLong([['a', '1', '1', 'x'], ['a', '2', '2', 'y'], ['b', '1', '2', 'x']], { subject: 0, time: 1, value: 2, group: 3 }); } catch (e) { msg = e.message; } check(/two groups/.test(msg), 'edge: one subject in two groups gives a friendly message');
  const flat = { ...d, y: d.y.map((v, i) => 10 + 0.01 * Math.sin(i)) }; const f2 = M.subjectFits(flat, 24).fits, pf = M.popMean(f2, 24); check(pf.reg.inside || pf.p > 0, 'edge: a flat series does not crash and gives an interval that includes zero amplitude or a p value');
}
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
