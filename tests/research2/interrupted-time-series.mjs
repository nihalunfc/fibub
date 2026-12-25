// Interrupted time series: checks against statsmodels OLS with cov_type='HAC' (and 'hac-groupsum' for the comparative design), Durbin-Watson and ACF from statsmodels, and exact identities.
import { readFileSync } from 'node:fs';
import * as I from '../../src/lib/sci/interrupted-time-series.ts';
const REF = JSON.parse(readFileSync(new URL('./interrupted-time-series.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const near = (a, b, t) => Math.abs(a - b) <= t * (1 + Math.abs(b));
const all = (a, b, t) => a.length === b.length && a.every((v, i) => near(v, b[i], t));
const base = { y: REF.y, start: REF.t0 };
{ const r = I.interruptedTimeSeries({ ...base, lag: 3 });
  check(all(r.coefs.map((c) => c.est), REF.plain3c.beta, 1e-9) && near(r.r2, REF.plain3c.r2, 1e-9), `coefficients: level change ${r.level.est.toFixed(4)}, slope change ${r.slope.est.toFixed(4)}`);
  check(all(r.coefs.map((c) => c.se), REF.plain3c.se, 1e-8), 'Newey-West SE, lag 3, with the n/(n-k) correction (statsmodels HAC)');
  check(all(r.coefs.map((c) => c.seOls), REF.plain3c.ols, 1e-9), 'ordinary OLS SE shown beside the HAC SE');
  check(near(r.dw, REF.dw, 1e-9) && all(r.acf.slice(0, 12), REF.acf, 1e-9), `Durbin-Watson ${r.dw.toFixed(4)} and 12 residual autocorrelations (statsmodels)`);
  const e = r.effects.find((x) => x.time === 48); check(near(e.absolute, REF.eff.abs, 1e-9) && near((e.absHi - e.absLo) / 2, REF.eff.se * 2.0154, 2e-3) && near(e.relative, REF.eff.rel, 1e-9) && near(e.counterfactual, REF.eff.cf, 1e-9), `effect at the last period: ${e.absolute.toFixed(3)} (${(100 * e.relative).toFixed(1)} % of the counterfactual ${e.counterfactual.toFixed(2)})`);
  const half = (e.relHi - e.relLo) / 2, tcrit = (e.absHi - e.absLo) / 2 / REF.eff.se; check(near(half, REF.eff.serel * tcrit, 1e-6), 'delta-method interval of the relative change'); }
{ const r = I.interruptedTimeSeries({ ...base, lag: 3, correction: false }); check(all(r.coefs.map((c) => c.se), REF.plain3n.se, 1e-8), 'Newey-West SE without the small-sample correction');
  const z = I.interruptedTimeSeries({ ...base, lag: 0 }); check(all(z.coefs.map((c) => c.se), REF.plain0.se, 1e-8), 'lag 0 gives White (HC0 x n/(n-k)) robust SE'); }
{ const r = I.interruptedTimeSeries({ ...base, lag: 4, season: { kind: 'fourier', period: 12, harmonics: 1, firstPos: 1 } });
  check(all(r.coefs.map((c) => c.est), REF.fourier.beta, 1e-8) && all(r.coefs.map((c) => c.se), REF.fourier.se, 1e-7), 'Fourier seasonality (1 harmonic, period 12): coefficients and HAC SE');
  const d = I.interruptedTimeSeries({ ...base, lag: 4, season: { kind: 'dummies', period: 12, harmonics: 1, firstPos: 1 } });
  check(all(d.coefs.map((c) => c.est), REF.dummies.beta, 1e-7) && all(d.coefs.map((c) => c.se), REF.dummies.se, 1e-6), 'month dummies (11): coefficients and HAC SE'); }
{ const r = I.interruptedTimeSeries({ ...base, control: REF.ctrl, lag: 3 });
  check(r.comparative && all(r.coefs.map((c) => c.est), REF.comp.beta, 1e-8), `comparative design: treated minus control level change ${r.level.est.toFixed(4)}`);
  check(all(r.coefs.map((c) => c.se), REF.comp.se, 1e-7), 'comparative SE = scores added up per time point, then Newey-West (independent numpy)');
  const u = I.interruptedTimeSeries({ ...base, control: REF.ctrl, lag: 3, correction: false }); check(all(u.coefs.map((c) => c.se), REF.comp.sm_se, 1e-7), 'same without correction equals statsmodels hac-groupsum'); }
{ // exact: a series that is exactly a segmented line gives exact coefficients and zero residuals
  const y = Array.from({ length: 24 }, (_, i) => 5 + 2 * (i + 1) + (i + 1 >= 13 ? -7 + 0.5 * (i + 1 - 13) : 0)), r = I.interruptedTimeSeries({ y, start: 13, lag: 1 });
  check(near(r.level.est, -7, 1e-9) && near(r.slope.est, 0.5, 1e-9) && near(r.coefs[1].est, 2, 1e-9) && r.resid.every((v) => Math.abs(v) < 1e-9), 'exact segmented line: level -7, slope change 0.5, trend 2'); }
{ let m = ''; try { I.interruptedTimeSeries({ y: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], start: 2, lag: 1 }); } catch (e) { m = e.message; } check(/at least 3/.test(m), 'intervention too early: friendly message');
  let m2 = ''; try { I.interruptedTimeSeries({ y: [1, 2, 3], start: 2, lag: 1 }); } catch (e) { m2 = e.message; } check(/at least 8/.test(m2), 'series too short: friendly message'); }
console.log(fails ? `${fails} of ${n} FAILED` : `all ${n} passed`); process.exit(fails ? 1 : 0);
