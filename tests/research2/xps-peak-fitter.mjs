// Checks for src/lib/sci/xps-peak-fitter.ts. References (xps-peak-fitter.ref.json) were computed with numpy and scipy 1.18:
// closed-form Gaussian-Lorentzian profiles, an independent numpy Shirley iteration and Tougaard sum, scipy.optimize.curve_fit
// (with Poisson weights) for a three-peak C 1s fit, and a scipy.signal.fftconvolve of a Doniach-Sunjic line with a Gaussian.
// Run: node tests/research2/xps-peak-fitter.mjs
import { readFileSync } from 'node:fs';
import * as X from '../../src/lib/sci/xps-peak-fitter.ts';
const R = JSON.parse(readFileSync(new URL('./xps-peak-fitter.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + m); if (!c) fails++; };
const rel = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${m} (got ${+a.toPrecision(7)}, want ${+b.toPrecision(7)})`);
const { be, y } = R;
// 1 GL product and sum forms
{ let m = 0; for (const [x, p, s] of R.shapes) m = Math.max(m, Math.abs(100 * X.glProduct(x, 285, 1.3, 30) - p), Math.abs(100 * X.glSum(x, 285, 1.3, 30) - s)); ok(m < 1e-9, `GL(30) product and SGL(30) sum equal the closed forms (worst ${m.toExponential(1)})`); }
// 2 half width of both is the stated FWHM
ok(Math.abs(X.glProduct(285.65, 285, 1.3, 0) - 0.5) < 1e-12 && Math.abs(X.glProduct(285.65, 285, 1.3, 100) - 0.5) < 1e-12 && Math.abs(X.glSum(285.65, 285, 1.3, 40) - 0.5) < 1e-12, 'the profile is at half height at plus or minus FWHM/2 for m = 0, 40 and 100');
// 3 Shirley
{ const B = X.shirley(be, y, 3); let m = 0; B.forEach((v, i) => (m = Math.max(m, Math.abs(v - R.shirley[i])))); ok(m < 1e-6, `Shirley background equals the numpy iteration at ${be.length} points (worst ${m.toExponential(1)})`); }
// 4 Tougaard
{ const B = X.tougaard(be, y, 3); let m = 0; B.forEach((v, i) => (m = Math.max(m, Math.abs(v - R.tougaard[i]) / Math.abs(R.tougaard[i])))); ok(m < 1e-9, `Tougaard background (universal cross-section) equals numpy (worst relative ${m.toExponential(1)})`); }
// 5-7 three-peak fit vs scipy curve_fit
{ const bg = X.shirley(be, y, 3), mk = (p, h, w) => X.newComp({ pos: p, fwhm: w, height: h, m: 25 });
  const f = X.fitComps(be, y, bg, [mk(285.1, 7000, 1.4), mk(286.7, 2500, 1.5), mk(289.1, 1200, 1.5)], { weights: 'poisson', maxIter: 300 });
  let m = 0, ms = 0; f.comps.forEach((c, k) => { const w = [c.pos, c.fwhm, c.height]; w.forEach((v, j) => (m = Math.max(m, Math.abs(v - R.fit.popt[3 * k + j]) / Math.abs(R.fit.popt[3 * k + j])))); ['pos', 'fwhm', 'height'].forEach((fl, j) => { const se = f.se.get(`${k}.${fl}`); ms = Math.max(ms, Math.abs(se - R.fit.se[3 * k + j]) / R.fit.se[3 * k + j]); }); });
  ok(m < 1e-5, `three-peak fit parameters equal scipy curve_fit (worst relative ${m.toExponential(1)})`); ok(ms < 1e-3, `standard errors equal scipy (worst relative ${ms.toExponential(1)})`);
  ok(f.converged && f.chi2red > 0.7 && f.chi2red < 1.6, `reduced chi-square ${f.chi2red.toFixed(2)} is about 1 for Poisson noise (the Shirley line is not the true background)`);
  // 8 areas add up to the model integral
  const tot = f.areas.reduce((a, b) => a + b, 0), num = f.model.reduce((s, v, i) => s + (i && i < be.length ? v * (be[Math.min(i + 1, be.length - 1)] - be[i - 1]) / 2 : 0), 0);
  ok(Math.abs(tot - num) / num < 0.02, `component areas (${tot.toFixed(0)}) add up to the integral of the model (${num.toFixed(0)}) within the range`); }
// 9 Doniach-Sunjic convolved with a Gaussian vs scipy fftconvolve
{ let m = 0; const c = X.newComp({ shape: 'DS', pos: 0, fwhm: R.ds.w, m: R.ds.alpha, g: R.ds.g, height: 1 }); for (const [d, v] of R.ds.pts) m = Math.max(m, Math.abs(X.compValue(c, d) - v)); ok(m < 1e-2, `Doniach-Sunjic line convolved with a Gaussian equals scipy fftconvolve at 6 points (worst ${m.toExponential(1)})`); ok(Math.abs(X.compValue(c, 0) - 1) < 1e-9 && X.compValue(c, 3) > X.compValue(c, -3), 'the asymmetric line peaks at 1 and has its tail to higher binding energy'); }
// 10 doublet constraints
{ const a = X.newComp({ pos: 99.4, fwhm: 0.6, height: 1000, m: 20 }), b = X.newComp({ link: { to: 0, split: 0.61, ratio: 0.5, fwhmScale: 1 } }), [ra, rb] = X.resolve([a, b]);
  ok(Math.abs(rb.pos - 100.01) < 1e-12 && Math.abs(rb.height - 500) < 1e-9 && rb.fwhm === 0.6, 'a p doublet partner sits 0.61 eV higher with half the height'); const A = X.compArea(ra, 90, 110), B = X.compArea(rb, 90, 110); ok(Math.abs(B / A - 0.5) < 1e-6, 'the area ratio of the doublet is 0.5'); }
// 11 atomic percent
{ const q = X.atomicPercent([{ name: 'C', area: 1000, rsf: 1 }, { name: 'O', area: 2930, rsf: 2.93 }, { name: 'X', area: 50, rsf: 0 }]); ok(Math.abs(q[0].atomic - 50) < 1e-12 && Math.abs(q[1].atomic - 50) < 1e-12 && Number.isNaN(q[2].atomic), 'atomic percent: equal normalised areas give 50 / 50 and a missing sensitivity factor is left out'); }
// 12 charge shift
ok(Math.abs(X.chargeShift(285.3) - -0.5) < 1e-12, 'charge correction: C 1s found at 285.3 eV needs a shift of -0.5 eV');
// edge cases
{ const r = X.parseSpectra('Fe 2p\n705 100\n706 120\n707 140\n708 150\n709 160\n710 170\n\nO 1s\n528,10\n529,20\n530,40\n531,20\n532,10'); ok(r.regions.length === 2 && r.regions[0].name === 'Fe 2p' && r.regions[1].be.length === 5, 'two regions with names are read from one paste');
  let msg = ''; try { X.fitComps(be, y, X.shirley(be, y), []); } catch (e) { msg = e.message; } ok(msg.includes('Add at least one peak'), 'fitting with no peaks gives a plain message'); }
process.exit(fails ? 1 : 0);
