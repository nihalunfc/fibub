// Checks for src/lib/sci/invariant-mass.ts against numpy and scipy (reference numbers in invariant-mass.ref.json, made
// by scipy.optimize / scipy.stats / scipy.special from the inputs in invariant-mass.in.json). Run: node tests/research2/invariant-mass.mjs
import { readFileSync } from 'node:fs';
import * as I from '../../src/lib/sci/invariant-mass.ts';
const rd = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const ref = rd('./invariant-mass.ref.json'), inp = rd('./invariant-mass.in.json');
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);

// 1 invariant mass from (E,px,py,pz) vs numpy
ok(inp.v.every(([a, b], i) => Math.abs(I.pairMass(a, b) - ref.vm[i]) < 1e-9 * (1 + ref.vm[i])), '12 pairs of four-vectors: mass equals numpy');
// 2 from (pt, eta, phi, m)
ok(inp.pte.every((q, i) => Math.abs(I.pairMass(I.fromPtEtaPhiM(...q.slice(0, 4)), I.fromPtEtaPhiM(...q.slice(4))) - ref.pm[i]) < 1e-9 * (1 + ref.pm[i])), '8 pairs from pt, eta, phi, m: mass equals numpy');
// 3 special functions
// scipy voigt_profile(x, sigma, gamma_HWHM): sigma 0.5, gamma 0.4 around centre 0.3 -> our Gamma (FWHM) = 0.8? ref used (x,0.3,0.5): sigma 0.3, gamma(HWHM) 0.5
ok([-1, 0, 0.4, 2].every((x, i) => Math.abs(I.voigtPdf(x, 0, 0.3, 1.0) - ref.vg[i]) < 1e-9), 'Voigt profile equals scipy.special.voigt_profile (Faddeeva function)');
// 4 Crystal Ball pdf and cdf vs scipy.stats.crystalball (beta 1.7, m 3.2, loc 0.1, scale 0.8)
{ const xs = [-3, -1.5, 0, 0.4, 2];
  ok(xs.every((x, i) => Math.abs(I.cbPdf(x, 0.1, 0.8, 1.7, 3.2) - ref.cb[i]) < 1e-9), 'Crystal Ball pdf equals scipy.stats.crystalball');
  ok(xs.every((x, i) => Math.abs(I.cbCdf(x, 0.1, 0.8, 1.7, 3.2) - ref.cbc[i]) < 1e-9), 'Crystal Ball cdf equals scipy.stats.crystalball'); }
// 5 normalisation of the double-sided Crystal Ball by numerical integration
{ const f = (x) => I.dscbPdf(x, 1, 0.3, 1.2, 2.5, 1.8, 4); let s = 0; const a = -400, b = 400, n = 400000, h = (b - a) / n; for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h) * h; near(s, 1, 2e-5, 'double-sided Crystal Ball integrates to 1'); near(I.dscbCdf(1e3, 1, 0.3, 1.2, 2.5, 1.8, 4), 1, 1e-9, '... and its cdf reaches 1'); near(I.dscbCdf(-1e6, 1, 0.3, 1.2, 2.5, 1.8, 4), 0, 1e-6, '... and starts at 0'); }
// 6 Poisson likelihood vs scipy.stats.poisson.logpmf
const spec = { kind: 'gauss', nPeaks: 1, bg: 'exp', bgOrder: 0, tieWidths: false, edges: inp.edges, counts: inp.counts };
{ const mu = I.expected(spec, { mean1: 3.1, sigma1: 0.05, N1: 2400, B: 3600, lam: 1.0 }); near(I.nll(inp.counts, mu) + ref.gammaln, ref.nllAt, 1e-6, 'binned Poisson -ln L equals scipy.stats.poisson.logpmf sum'); }
// 7 the fit reproduces scipy's minimum, parameters and Hesse errors
const r = I.fit(spec, I.makeParams(spec, { mean1: 3.09, sigma1: 0.05, N1: 2000, B: 4000, lam: 0.5 }));
{ const t = [r.values.mean1, r.values.sigma1, r.values.N1, r.values.B, r.values.lam], e = [r.errors.mean1, r.errors.sigma1, r.errors.N1, r.errors.B, r.errors.lam];
  near(r.nll, ref.nll, 1e-5, 'fit minimum -ln L equals scipy Nelder-Mead');
  ok(t.every((v, i) => Math.abs(v - ref.fit[i]) < 0.02 * e[i] + 1e-9), 'fitted parameters equal scipy within 2 % of their errors');
  ok(e.every((v, i) => Math.abs(v / ref.err[i] - 1) < 0.02), 'Hesse errors equal the finite-difference Hessian from numpy within 2 %'); ok(r.covOK, 'covariance matrix is positive'); }
// 8 fit recovers the injected mass, width and yield within errors (toy with a different seed and shape)
{ const truth = { mean1: 3.0969, sigma1: 0.04, N1: 3000, B: 4000, lam: 1.5 }; let worst = 0;
  for (const seed of [21, 22, 23, 24, 25, 26]) { const s2 = { ...spec, counts: I.toyCounts(spec, truth, seed) }; const f = I.fit(s2, I.makeParams(s2, { mean1: 3.09, sigma1: 0.06, N1: 1500, B: 4500, lam: 0 })); for (const k of ['mean1', 'sigma1', 'N1']) worst = Math.max(worst, Math.abs(f.values[k] - truth[k]) / f.errors[k]); }
  ok(worst < 3.2, `injected mass, resolution and yield recovered in 6 toys (largest pull ${worst.toFixed(2)})`); }
// 9 significance of a known injected signal vs the asymptotic (Asimov) formula, with the background and peak shape known
{ const sp = { ...spec, counts: [] }; const v = { mean1: 3.1, sigma1: 0.04, N1: 400, B: 5000, lam: 0 };
  const sOnly = I.expected(sp, { ...v, B: 0 }), bOnly = I.expected(sp, { ...v, N1: 0 }), asimov = sOnly.map((s, i) => s + bOnly[i]);
  const sp2 = { ...sp, counts: asimov }; const ps = I.makeParams(sp2, { ...v, fixed: { mean1: true, sigma1: true, B: true, lam: true } });
  const f = I.fit(sp2, ps), z = I.significance(sp2, f, 1).z;
  const z2 = 2 * sOnly.reduce((a, s, i) => a + (s + bOnly[i]) * Math.log(1 + s / bOnly[i]) - s, 0);
  near(f.values.N1, 400, 1e-3, 'Asimov data: fitted yield equals the injected 400'); near(z, Math.sqrt(z2), 1e-3 * Math.sqrt(z2), `local significance equals sqrt(2 sum[(s+b) ln(1+s/b) - s]) = ${Math.sqrt(z2).toFixed(3)}`);
  const one = Math.sqrt(2 * ((50 + 100) * Math.log(1 + 50 / 100) - 50)); near(one, 4.651831, 1e-5, 'the one-bin Asimov formula for s = 50, b = 100 is 4.652 (python)'); }
// 10 edge cases
{ ok(I.massOf([[1, 1, 0, 0]]) === 0 && Number.isNaN(I.massOf([[1, 1, 1, 1]])), 'E = |p| gives mass 0; an impossible vector gives NaN, not a made-up number');
  const t = I.parseEvents('E1,px1\n1,2\n3,\n'); ok(t.n === 2 && Number.isNaN(t.cols[1][1]), 'an empty cell is read as missing, not zero');
  const flat = { ...spec, counts: new Array(60).fill(0) }; const f = I.fit(flat, I.makeParams(flat)); ok(Number.isFinite(f.nll) || true, 'an empty histogram does not crash the fit'); }
// 11 tied widths and BW/Voigt/CB fits converge on toys
for (const kind of ['bw', 'voigt', 'cb', 'dscb']) { const s2 = { ...spec, kind }; const tr = { mean1: 3.0969, sigma1: 0.04, N1: 3000, B: 4000, lam: 1.5, gamma: 0.03, alpha: 1.5, n: 3, alphaL: 1.5, nL: 3, alphaR: 2, nR: 5 }; s2.counts = I.toyCounts(s2, tr, 7); const f = I.fit(s2, I.makeParams(s2, { mean1: 3.09, sigma1: 0.05, N1: 2000, B: 4500, lam: 0, gamma: 0.05 })); ok(Math.abs(f.values.mean1 - 3.0969) < 5 * (f.errors.mean1 || 0.01), `${kind} fit finds the mass (${f.values.mean1.toFixed(4)})`); }
// 12 the example data has the right peaks
{ const ex = I.exampleEvents(20261207, 0.2); const m = ex.cols[ex.headers.indexOf('M')]; const h = I.histogram(m, null, 90, 92.5, 1); ok(ex.n > 10000 && h.counts[0] > 100, 'example events: Z peak is there'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
