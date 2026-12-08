// Checks for src/lib/sci/orthogonal-polynomials.ts against closed forms and published values (node tests/eqviz2/orthogonal-polynomials.mjs)
import assert from 'node:assert/strict';
import * as O from '../../src/lib/sci/orthogonal-polynomials.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);
// 1. Closed forms: P2 = (3x^2-1)/2, T3 = 4x^3-3x, H3 = 8x^3-12x, L2 = (x^2-4x+2)/2, U2 = 4x^2-1, Jacobi(0,0) = Legendre
for (const x of [-0.8, 0.1, 0.6]) {
  near(O.evalPoly('legendre', 2, x), (3 * x * x - 1) / 2, 1e-14, 'P2'); near(O.evalPoly('chebT', 3, x), 4 * x ** 3 - 3 * x, 1e-14, 'T3'); near(O.evalPoly('hermite', 3, x), 8 * x ** 3 - 12 * x, 1e-13, 'H3');
  near(O.evalPoly('laguerre', 2, x), (x * x - 4 * x + 2) / 2, 1e-14, 'L2'); near(O.evalPoly('chebU', 2, x), 4 * x * x - 1, 1e-14, 'U2'); near(O.evalPoly('jacobi', 4, x, { a: 0, b: 0 }), O.evalPoly('legendre', 4, x), 1e-13, 'Jacobi(0,0)=Legendre');
  near(O.evalPoly('jacobi', 5, x, { a: -0.5, b: -0.5 }) / O.evalPoly('chebT', 5, x), 0.24609375 * 1, 1e-12, 'Jacobi(-1/2,-1/2) is T_n times C(2n,n)/4^n');
  near(O.evalPoly('chebT', 7, Math.cos(1.1 * x)), Math.cos(7 * 1.1 * x), 1e-12, 'T_n(cos t) = cos nt');
}
near(O.evalPoly('legendre', 7, 1), 1, 1e-14, 'P_n(1) = 1'); near(O.evalPoly('legendre', 7, -1), -1, 1e-14, 'P_n(-1) = (-1)^n');
// 2. Zeros: Legendre P3 at 0 and +-sqrt(3/5); Chebyshev T4 at cos((2k-1) pi/8); Hermite H3 at 0, +-sqrt(3/2); Laguerre L2 at 2 -+ sqrt2
{ const z = O.zeros('legendre', 3); near(z[0], -Math.sqrt(0.6), 1e-14, 'P3 zero'); near(z[1], 0, 1e-14, 'P3 zero 0'); near(z[2], Math.sqrt(0.6), 1e-14, 'P3 zero');
  const c = O.zeros('chebT', 4); [1, 2, 3, 4].forEach((k, i) => near(c[3 - i], Math.cos(((2 * k - 1) * Math.PI) / 8), 1e-14, 'T4 zero'));
  near(O.zeros('hermite', 3)[2], Math.sqrt(1.5), 1e-14, 'H3 zero'); const l = O.zeros('laguerre', 2); near(l[0], 2 - Math.SQRT2, 1e-14, 'L2 zero'); near(l[1], 2 + Math.SQRT2, 1e-14, 'L2 zero');
  for (const f of ['legendre', 'chebT', 'hermite', 'laguerre', 'jacobi']) for (const k of O.zeros(f, 9, { a: 0.5, b: 1.5 })) near(O.evalPoly(f, 9, k, { a: 0.5, b: 1.5 }), 0, 1e-8, f + ' zero is a root'); }
// 3. Zeros interlace for every family (the n and n + 1 zeros alternate)
for (const f of ['legendre', 'chebT', 'chebU', 'hermite', 'laguerre', 'jacobi']) for (const k of [2, 5, 12]) ok(O.interlaces(O.zeros(f, k, { a: 1, b: 2 }), O.zeros(f, k + 1, { a: 1, b: 2 })), `${f} ${k} interlace`);
// 4. Gauss-Legendre published values: 5 points: largest node 0.9061798459, weight 0.2369268851, middle weight 128/225
{ const g = O.gauss('legendre', 5); near(g.x[4], 0.906179845938664, 1e-14, 'node'); near(g.w[4], 0.236926885056189, 1e-14, 'weight'); near(g.w[2], 128 / 225, 1e-14, 'middle weight'); near(g.w.reduce((a, b) => a + b), 2, 1e-14, 'weights sum to 2'); }
// 5. Exact up to degree 2n-1 and not beyond (Legendre, Hermite, Laguerre, Chebyshev), n = 4
for (const f of ['legendre', 'hermite', 'laguerre', 'chebT']) { const r = O.gauss(f, 4); for (let k = 0; k <= 7; k++) near(O.applyRule(r, (x) => x ** k), O.exactMoment(f, k), 1e-11, `${f} exact for x^${k}`); ok(Math.abs(O.applyRule(r, (x) => x ** 8) - O.exactMoment(f, 8)) > 1e-3 * Math.abs(O.exactMoment(f, 8)), f + ' fails at degree 2n'); }
// 6. Hermite 3 points: weights sqrt(pi)/6, 2 sqrt(pi)/3; Laguerre 2 points: (2 + sqrt2)/4 at 2 - sqrt2
{ const h = O.gauss('hermite', 3); near(h.w[0], Math.sqrt(Math.PI) / 6, 1e-13, 'Hermite weight'); near(h.w[1], (2 * Math.sqrt(Math.PI)) / 3, 1e-13, 'Hermite weight'); near(O.gauss('laguerre', 2).w[0], (2 + Math.SQRT2) / 4, 1e-13, 'Laguerre weight');
  const j = O.gauss('jacobi', 6, { a: 1.5, b: 0.5 }); near(O.applyRule(j, (x) => x * x), O.applyRule(O.gauss('jacobi', 3, { a: 1.5, b: 0.5 }), (x) => x * x), 1e-12, 'Jacobi rules agree on x^2'); }
// 7. Rodrigues formulas reproduce the recurrence polynomials exactly; coefficients agree with the recurrence
for (const f of ['legendre', 'hermite', 'laguerre']) for (const k of [0, 1, 4, 6]) for (const x of [-0.7, 0.4, 1.3]) near(O.polyAt(O.rodrigues(f, k), x), O.evalPoly(f, k, x), 1e-11, `Rodrigues ${f} ${k}`);
near(O.polyAt(O.coefficients('jacobi', 6, { a: 0.3, b: 1.2 }), 0.37), O.evalPoly('jacobi', 6, 0.37, { a: 0.3, b: 1.2 }), 1e-11, 'coefficients');
// 8. Norms: integral of p_n^2 w equals the formula (checked with a Gauss rule with more points)
for (const f of ['legendre', 'chebT', 'chebU', 'hermite', 'laguerre', 'jacobi']) for (const k of [0, 3, 6]) { const r = O.gauss(f, 12, { a: 0.5, b: 1 }); near(O.applyRule(r, (x) => O.evalPoly(f, k, x, { a: 0.5, b: 1 }) ** 2), O.normSq(f, k, { a: 0.5, b: 1 }), 1e-10, `norm ${f} ${k}`); }
// 9. Gram-Schmidt from the weight w = 1 on [-1, 1] finds Legendre (monic recurrence beta_k = k^2/(4k^2-1)); typed weight 1-x^2 gives Gegenbauer; the Stieltjes recurrence feeds a Gauss rule
{ const m = O.measure(() => 1, -1, 1), s = O.stieltjes(m, 8); near(s.mu0, 2, 1e-12, 'mu0'); for (let k = 1; k < 8; k++) near(s.beta[k], (k * k) / (4 * k * k - 1), 1e-12, 'beta'); for (const a of s.alpha) ok(Math.abs(a) < 1e-12, 'alpha 0');
  const m2 = O.measure((x) => 1 - x * x, -1, 1), s2 = O.stieltjes(m2, 3); near(s2.mu0, 4 / 3, 1e-12, 'mu0 of 1-x^2'); near(s2.beta[1], 1 / 5, 1e-12, 'beta1 of 1-x^2 weight');
  const r = O.gaussRule(s.alpha, s.beta, s.mu0), g = O.gauss('legendre', 8); r.x.forEach((v, i) => near(v, g.x[i], 1e-12, 'nodes from the typed weight')); }
// 10. Broken: Gram-Schmidt on the monomials loses orthogonality (error of order 1 by degree 12) while Stieltjes stays at rounding level
{ const m = O.measure(() => 1, 0, 1), q = O.gramSchmidtMonomials(m, 12, 0, 1), st = O.normalise(m, O.stieltjes(m, 12).vals); ok(O.orthogonalityError(m, q) > 0.1, 'monomial GS loses orthogonality: ' + O.orthogonalityError(m, q)); ok(O.orthogonalityError(m, st) < 1e-12, 'Stieltjes stays orthogonal'); ok(O.orthogonalityError(m, O.gramSchmidtMonomials(m, 5, 0, 1)) < 1e-6, 'fine at low degree'); }
// 11. Runge: interpolating 1/(1+25x^2) at n + 1 equally spaced points has maximum error 1.9156 (n = 10) and 59.82 (n = 20); Chebyshev points give 0.109 and 0.0153
{ const g = (x) => 1 / (1 + 25 * x * x); near(O.interpError(g, 10, 'equi'), 1.9156, 1e-3, 'equi n=10'); near(O.interpError(g, 20, 'equi'), 59.82, 1e-3, 'equi n=20'); ok(O.interpError(g, 20, 'cheb') < 0.02 && O.interpError(g, 40, 'cheb') < O.interpError(g, 20, 'cheb'), 'Chebyshev converges'); }
// 12. Broken: a rule with 20 points on a smooth integrand is exact to rounding, but on |x| the error shrinks only like 1/n^2
{ const e = (k) => Math.abs(O.applyRule(O.gauss('legendre', k), Math.abs) - 1); ok(O.gauss('legendre', 10).x.length === 10 && Math.abs(O.applyRule(O.gauss('legendre', 10), Math.exp) - (Math.E - 1 / Math.E)) < 1e-13, 'smooth: exact'); ok(e(20) > 1e-4 && e(20) < e(10) && e(20) > e(10) / 8, `|x| error slow: ${e(10)} ${e(20)}`); }
console.log(`orthogonal-polynomials: ${n} checks ok`);
