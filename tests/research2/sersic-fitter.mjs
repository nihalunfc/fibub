// Checks for src/lib/sci/sersic-fitter.ts against scipy: b_n (special.gammaincinv), total flux (integrate.quad), the
// Gaussian smoothing (ndimage.gaussian_filter), a 1D Sersic and a bulge + disc fit (optimize.curve_fit) and a 2D fit of a
// simulated galaxy (optimize.least_squares with the same model). Reference numbers are in sersic-fitter.ref.json and
// sersic-fitter.fit2d.json. Run with `node tests/research2/sersic-fitter.mjs`.
import { readFileSync } from 'node:fs';
import * as S from '../../src/lib/sci/sersic-fitter.ts';
const REF = JSON.parse(readFileSync(new URL('./sersic-fitter.ref.json', import.meta.url), 'utf8'));
const F2 = JSON.parse(readFileSync(new URL('./sersic-fitter.fit2d.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
for (const [n, b] of Object.entries(REF.bn)) rel(S.bn(+n), b, 1e-9, `b_n for n = ${n}`);
rel(S.bn(1), 1.67835, 1e-5, 'b_1 = 1.67835 (exponential disc)'); rel(S.bn(4), 7.66925, 1e-5, 'b_4 = 7.66925 (de Vaucouleurs)');
ok(Math.abs(S.bnApprox(4) - S.bn(4)) < 1e-6 && Math.abs(S.bnApprox(0.5) - S.bn(0.5)) > 1e-4, 'the Ciotti-Bertin series is excellent at n = 4 and poorer below n = 0.36');
for (const [k, [n, q, Ie, re, v]] of Object.entries(REF.flux)) rel(S.sersicFlux(Ie, re, n, q), v, 2e-4, `total flux n = ${n}, q = ${q}`);
// half the flux inside re for a circular profile (numerical integration of the 1D law)
{ const f = (r) => S.sersic(r, 2, 4, 3); const { total, rHalf } = S.halfLightRadius(f, 4 * 400); rel(rHalf, 4, 2e-3, 'half-light radius of a circular n = 3 profile equals re'); rel(total, S.sersicFlux(2, 4, 3, 1), 2e-3, 'numerical total flux equals the formula'); }
// Gaussian smoothing
{ const g = REF.gf, a = Float32Array.from(g.a), o = S.gaussConvolve(a, g.w, g.h, g.sigma); let m = 0; for (let i = 0; i < o.length; i++) m = Math.max(m, Math.abs(o[i] - g.out[i])); ok(m < 2e-5, `Gaussian smoothing matches scipy gaussian_filter (max difference ${m.toExponential(2)})`); }
// elliptical pixel value
for (const [px, py, x0, y0, Ie, re, n, q, pa, want] of REF.pix) {
  const w = 64, img = S.modelImage({ x0, y0, sky: 0, psf: 0, comps: [{ Ie, re, n, q, pa }] }, w, w, false); rel(img[py * w + px], want, 1e-6, `elliptical Sersic pixel (n = ${n}, q = ${q}, pa = ${pa})`);
}
// flux conservation of the PSF convolution
{ const m = { x0: 40, y0: 40, sky: 0, psf: 4, comps: [{ Ie: 1, re: 3, n: 1, q: 0.8, pa: 20 }] }, a = S.modelImage(m, 80, 80, false), b = S.modelImage({ ...m, psf: 0 }, 80, 80, false); const sa = a.reduce((x, y) => x + y, 0), sb = b.reduce((x, y) => x + y, 0); rel(sa, sb, 2e-3, 'PSF convolution keeps the total flux'); ok(a[40 * 80 + 40] < b[40 * 80 + 40], 'and lowers the peak'); }
// 1D fits
{ const P = REF.prof, f = S.fitProfile(P.r, P.y, P.s, 'sersic');
  ok(f.chi2 <= P.chi2 * 1.0005 + 1e-6, `Sersic profile chi-squared ${f.chi2.toFixed(3)} is as low as scipy's ${P.chi2.toFixed(3)}`);
  ['Ie', 're', 'n'].forEach((k, i) => rel(f.values[k], P.popt[i], 2e-3, `Sersic profile ${k}`)); rel(f.errors.n, P.err[2], 0.05, 'uncertainty on n from the covariance'); }
{ const P = REF.bd, f = S.fitProfile(P.r, P.y, P.s, 'bd', { nBulgeFixed: 4 });
  ok(f.chi2 <= P.chi2 * 1.001 + 1e-6, `bulge + disc chi-squared ${f.chi2.toFixed(3)} vs scipy ${P.chi2.toFixed(3)}`);
  ['Ie', 're', 'I0', 'h'].forEach((k, i) => rel(f.values[k], P.popt[i], 5e-3, `bulge + disc ${k}`));
  const s = f.summary; ok(s.BT > 0 && s.BT < 1 && Math.abs(s.bulgeFlux + s.diskFlux - s.totalFlux) < 1e-9 * s.totalFlux, 'B/T and fluxes add up'); }
// 2D fit of a simulated galaxy
{ const truth = { x0: 31.4, y0: 32.2, sky: 100, psf: 0, comps: [{ Ie: 40, re: 9, n: 2, q: 0.6, pa: 30 }] };
  const data = S.simulateGalaxy(truth, 64, 64, 4, 2024), img = { w: 64, h: 64, data }, { sky, rms } = S.borderSky(img);
  const f = await S.fitImage(img, sky, rms, { model: 'sersic', psf: 0, gain: 1 });
  ok(f.chi2 <= F2.chi2 * 1.002, `2D chi-squared ${f.chi2.toFixed(1)} is as low as scipy's ${F2.chi2.toFixed(1)}`);
  const v = f.values; const [x0, y0, sk, Ie, re, n, q, pa] = F2.p, e = F2.err;
  ok(Math.abs(v.x0 - x0) < 0.5 * e[0] + 0.01 && Math.abs(v.y0 - y0) < 0.5 * e[1] + 0.01, 'centre matches scipy');
  rel(v.a_re, re, 0.02, 'effective radius matches scipy'); rel(v.a_n, n, 0.02, 'Sersic index matches scipy'); rel(v.a_q, q, 0.01, 'axis ratio matches scipy'); rel(v.a_Ie, Ie, 0.04, 'Ie matches scipy');
  ok(Math.abs(v.a_re - 9) < 3 * f.errors.a_re && Math.abs(v.a_n - 2) < 3 * f.errors.a_n, 're and n are within 3 sigma of the truth');
  rel(S.modelHalfLight({ x0: 0, y0: 0, sky: 0, psf: 0, comps: [{ Ie: 1, re: 9, n: 2, q: 0.6, pa: 30 }] }), 7.183079, 3e-3, 'circular half-light radius of an ellipse (scipy 2D integral)'); ok(Math.abs(f.rHalf - 7.183) < 0.8, 'fitted model half-light radius is close to the true one'); }
// edge cases
{ let m = ''; try { S.fitProfile([1, 2, 3], [1, 1, 1], [1, 1, 1], 'sersic'); } catch (e) { m = e.message; } ok(m.includes('at least 5'), 'too few points gives a clear message'); }
{ let m = ''; try { await S.fitImage({ w: 30, h: 30, data: new Float32Array(900).fill(5) }, 5, 1, { model: 'sersic', psf: 0 }); } catch (e) { m = e.message; } ok(m.includes('stand out'), 'a flat image gives a clear message'); }
process.exit(fails ? 1 : 0);
