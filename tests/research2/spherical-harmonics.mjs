// Checks for src/lib/sci/spherical-harmonics.ts against scipy.special.sph_harm_y (the successor of sph_harm), numpy
// quadrature, scipy.spatial.transform.Rotation, and exact identities (orthonormality, addition theorem, round trip).
// Run: node tests/research2/spherical-harmonics.mjs
import { readFileSync } from 'node:fs';
import * as S from '../../src/lib/sci/spherical-harmonics.ts';
const ref = JSON.parse(readFileSync(new URL('./spherical-harmonics.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (got ${a}, want ${b})`);
// 1 Y_lm against scipy up to l = 100, both signs of m
{ let w = 0; for (const c of ref.ylm) { const y = S.ylm(c.l, c.m, c.t, c.p); w = Math.max(w, Math.abs(y[0] - c.re), Math.abs(y[1] - c.im)); } ok(w < 1e-12, `Y_lm equals scipy for ${ref.ylm.length} (l, m, point) combinations up to l = 100 (worst ${w.toExponential(1)})`); }
// 2 recursion is stable at l = 200 near the pole and the equator: normalisation by quadrature
{ const lmax = 200, g = S.gaussLegendre(lmax + 1); let worst = 0; const P = new Float64Array(S.nAlm(lmax));
  const Ps = Array.from(g.x, (x) => S.plm(lmax, x, new Float64Array(S.nAlm(lmax)))); for (const [l, m] of [[200, 0], [200, 200], [200, 100], [150, 3], [60, 59]]) { let s = 0; for (let i = 0; i < g.x.length; i++) s += g.w[i] * Ps[i][S.idx(l, m)] ** 2; worst = Math.max(worst, Math.abs(2 * Math.PI * s - 1)); } void P;
  ok(worst < 1e-11, `orthonormality of l = 200 harmonics by Gauss-Legendre quadrature (worst ${worst.toExponential(1)})`);
  // orthogonality between different l
  let o = 0; for (const [l1, l2, m] of [[10, 12, 3], [199, 200, 100], [50, 52, 0]]) { let s = 0; for (let i = 0; i < g.x.length; i++) s += g.w[i] * Ps[i][S.idx(l1, m)] * Ps[i][S.idx(l2, m)]; o = Math.max(o, Math.abs(s)); } ok(o < 1e-12, `different l are orthogonal (worst ${o.toExponential(1)})`); }
// 3 addition theorem: sum_m Y_lm(a) conj Y_lm(b) = (2l+1)/(4 pi) P_l(cos gamma)
{ const [t1, p1, t2, p2] = [0.7, 2.1, 1.9, 5.0], cg = Math.cos(t1) * Math.cos(t2) + Math.sin(t1) * Math.sin(t2) * Math.cos(p1 - p2); let w = 0;
  for (const l of [1, 2, 10, 40, 100]) { let sr = 0; for (let m = -l; m <= l; m++) { const a = S.ylm(l, m, t1, p1), b = S.ylm(l, m, t2, p2); sr += a[0] * b[0] + a[1] * b[1]; }
    let p0 = 1, p1l = cg; if (l === 0) p1l = 1; for (let k = 2; k <= l; k++) { const p2l = ((2 * k - 1) * cg * p1l - (k - 1) * p0) / k; p0 = p1l; p1l = p2l; } w = Math.max(w, Math.abs(sr - (2 * l + 1) / (4 * Math.PI) * p1l)); }
  ok(w < 1e-12, `addition theorem for l up to 100 (worst ${w.toExponential(1)})`); }
// 4 a_lm of a known function against numpy quadrature
{ const f = (t, p) => Math.cos(t) ** 2 * Math.sin(t) ** 2 * Math.cos(2 * p) + 0.7 * Math.sin(t) ** 3 * Math.sin(3 * p + 0.4) + 0.2 * Math.cos(t), a = S.analysis(S.sampleFunction(f, 12), 12); let w = 0;
  for (const [k, v] of Object.entries(ref.alm)) { const [l, m] = k.split(',').map(Number); w = Math.max(w, Math.abs(a.re[S.idx(l, m)] - v[0]), Math.abs(a.im[S.idx(l, m)] - v[1])); }
  ok(w < 1e-12, `a_lm of a test function equals numpy quadrature (worst ${w.toExponential(1)})`); near(a.re[S.idx(1, 0)], 0.2 * Math.sqrt(4 * Math.PI / 3) * 1, 1e-12, 'a_10 of 0.2 cos(theta) is 0.2 sqrt(4 pi / 3)'); }
// 5 round trip: random band-limited map to a grid and back, Gauss-Legendre and equiangular
{ const lmax = 64, rnd = S.randomAlm; const r = (() => { let s = 5; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })(); const C = Float64Array.from({ length: lmax + 1 }, (_, l) => (l === 0 ? 0 : 1 / (l * (l + 1)))), a = rnd(C, lmax, r);
  const g = S.glGrid(lmax), rows = S.synthesis(a, g.theta, g.nphi), b = S.analysis(g.theta.map((t, j) => ({ theta: t, w: g.w[j], values: rows[j] })), lmax);
  let w = 0, sc = 0; for (let i = 0; i < a.re.length; i++) { w = Math.max(w, Math.abs(a.re[i] - b.re[i]), Math.abs(a.im[i] - b.im[i])); sc = Math.max(sc, Math.abs(a.re[i])); } ok(w < 1e-12 * Math.max(1, sc) * 10, `Gauss-Legendre round trip to l = ${lmax}: worst a_lm error ${w.toExponential(1)}`);
  const N = 2 * lmax + 2, eq = S.equiangularWeights(N), rows2 = S.synthesis(a, eq.theta, 4 * lmax, 0.3), c = S.analysis(Array.from(eq.theta, (t, j) => ({ theta: t, w: eq.w[j], values: rows2[j] })), lmax, 0.3);
  w = 0; for (let i = 0; i < a.re.length; i++) w = Math.max(w, Math.abs(a.re[i] - c.re[i]), Math.abs(a.im[i] - c.im[i])); ok(w < 1e-11, `equiangular grid (cell-centred, 2 lmax + 2 rings, longitude offset, non-power-of-two... ) round trip: ${w.toExponential(1)}`);
  const eqp = S.equiangularWeights(2 * lmax + 3, true), rows3 = S.synthesis(a, eqp.theta, 3 * lmax + 1, 0), d = S.analysis(Array.from(eqp.theta, (t, j) => ({ theta: t, w: eqp.w[j], values: rows3[j] })), lmax, 0);
  w = 0; for (let i = 0; i < a.re.length; i++) w = Math.max(w, Math.abs(a.re[i] - d.re[i]), Math.abs(a.im[i] - d.im[i])); ok(w < 1e-11, `equiangular grid with rings at the poles (Clenshaw-Curtis weights) round trip: ${w.toExponential(1)}`);
  // power spectrum identity: sum_l (2l+1) C_l / (4 pi) = mean of f^2 over the sphere (Parseval)
  const Cl = S.powerSpectrum(a); let par = 0; for (let l = 0; l <= lmax; l++) par += (2 * l + 1) * Cl[l]; let msq = 0; for (let j = 0; j < g.theta.length; j++) for (let k = 0; k < g.nphi; k++) msq += g.w[j] * rows[j][k] ** 2 * 2 * Math.PI / g.nphi;
  near(par, msq, 1e-10 * Math.max(1, msq), 'Parseval: sum (2l+1) C_l equals the integral of f^2 over the sphere'); }
// 6 synthetic map: C_l of a Gaussian random map is within cosmic variance of the input (power law)
{ const lmax = 128, r = (() => { let s = 99; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })(); const C = Float64Array.from({ length: lmax + 1 }, (_, l) => (l < 2 ? 0 : 1e-3 * (l * (l + 1)) ** -1)), a = S.randomAlm(C, lmax, r);
  const g = S.glGrid(lmax), rows = S.synthesis(a, g.theta, g.nphi), b = S.analysis(g.theta.map((t, j) => ({ theta: t, w: g.w[j], values: rows[j] })), lmax), Cb = S.powerSpectrum(b);
  let bad = 0; for (let l = 2; l <= lmax; l++) { const cv = Math.sqrt(2 / (2 * l + 1)); if (Math.abs(Cb[l] / C[l] - 1) > 4 * cv) bad++; } ok(bad === 0, `recovered C_l within 4 cosmic-variance sigma at all l = 2..${lmax}`);
  // binned average over l = 20..128 within 2% (sigma about 1 / sqrt(sum (2l+1) / 2) = 0.4%)
  let s1 = 0, s2 = 0, n = 0; for (let l = 20; l <= lmax; l++) { s1 += (2 * l + 1) * Cb[l] / C[l]; n += 2 * l + 1; s2 += 0; } near(s1 / n, 1, 0.025, 'binned C_l ratio for l = 20..128 is 1 within 2.5%'); void s2;
  // dipole / monopole removal
  const c2 = S.removeLow(a, 1), Cc = S.powerSpectrum(c2); ok(Cc[0] === 0 && Cc[1] === 0 && Math.abs(Cc[5] - S.powerSpectrum(a)[5]) < 1e-18, 'removing the monopole and dipole zeroes l = 0, 1 and leaves the rest'); }
// 7 rotation: g(R x) = f(x) at points (scipy Rotation ZYZ gives the rotated points)
{ const lmax = 30, r = (() => { let s = 7; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })(); const C = Float64Array.from({ length: lmax + 1 }, (_, l) => 1 / (1 + l)), a = S.randomAlm(C, lmax, r), q = ref.rot, b = S.rotateAlm(a, q.alpha, q.beta, q.gamma); let w = 0;
  for (const p of ref.rotpts) w = Math.max(w, Math.abs(S.evalAt(b, p.t2, p.p2) - S.evalAt(a, p.t, p.p)));
  ok(w < 1e-9, `rotated map at R x equals the original at x for scipy's ZYZ rotation (worst ${w.toExponential(1)})`);
  const Ca = S.powerSpectrum(a), Cb = S.powerSpectrum(b); let dc = 0; for (let l = 0; l <= lmax; l++) dc = Math.max(dc, Math.abs(Ca[l] - Cb[l]) / Ca[l]); ok(dc < 1e-12, `rotation leaves C_l unchanged (worst relative change ${dc.toExponential(1)})`);
  const back = S.rotateAlm(b, -q.gamma, -q.beta, -q.alpha); let e = 0; for (let i = 0; i < a.re.length; i++) e = Math.max(e, Math.abs(a.re[i] - back.re[i]), Math.abs(a.im[i] - back.im[i])); ok(e < 1e-11, `rotating and rotating back returns the coefficients (worst ${e.toExponential(1)})`); }
// 8 real harmonics are orthonormal and Y_l0 matches the Legendre polynomial
{ const g = S.glGrid(6); let w = 0; for (const [l1, m1, l2, m2] of [[3, 2, 3, 2], [3, -2, 3, -2], [3, 2, 3, -2], [2, 1, 3, 1], [4, 0, 4, 0]]) { let s = 0; for (let j = 0; j < g.theta.length; j++) for (let k = 0; k < g.nphi; k++) s += g.w[j] * S.realYlm(l1, m1, g.theta[j], 2 * Math.PI * k / g.nphi) * S.realYlm(l2, m2, g.theta[j], 2 * Math.PI * k / g.nphi) * 2 * Math.PI / g.nphi; w = Math.max(w, Math.abs(s - (l1 === l2 && m1 === m2 ? 1 : 0))); } ok(w < 1e-12, `real harmonics are orthonormal (worst ${w.toExponential(1)})`);
  near(S.realYlm(2, 0, 0.8, 1), Math.sqrt(5 / (4 * Math.PI)) * (3 * Math.cos(0.8) ** 2 - 1) / 2, 1e-14, 'Y_20 = sqrt(5/4pi) P_2(cos theta)'); }
// 9 Mollweide round trip and edge cases
{ const [x, y] = S.mollweide(2.0, 0.6), inv = S.mollweideInv(x, y); near(inv[0], 2.0, 1e-9, 'Mollweide inverse (lon)'); near(inv[1], 0.6, 1e-9, 'Mollweide inverse (lat)'); ok(S.mollweideInv(3, 1.5) === null, 'a point outside the ellipse is rejected'); near(S.mollweide(Math.PI, 0)[0], 2 * Math.SQRT2, 1e-12, 'edge of the map at lon = 180 deg'); }
{ const a = S.newAlm(5); ok(S.powerSpectrum(a).every((v) => v === 0) && S.evalAt(a, 1, 1) === 0, 'an all-zero map has zero spectrum'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
