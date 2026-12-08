// Checks for src/lib/sci/pade-approximants.ts against textbook Pade approximants and exact values.
import assert from 'node:assert/strict';
import * as P from '../../src/lib/sci/pade-approximants.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
const nearArr = (a, b, tol, m) => { assert.equal(a.length, b.length, m + ' length'); a.forEach((v, i) => near(v, b[i], tol, `${m}[${i}]`)); };
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
const fact = (k) => (k <= 1 ? 1 : k * fact(k - 1));
// 1 Taylor coefficients by series arithmetic: exp = 1/k!, tan = x + x^3/3 + 2x^5/15 + 17x^7/315, atan, sqrt(1+x), 1/(1+x^2), 2^x
near(P.taylor('exp(x)', 8)[7], 1 / 5040, 1e-17, 'exp'); nearArr(P.taylor('tan(x)', 7), [0, 1, 0, 1 / 3, 0, 2 / 15, 0, 17 / 315], 1e-15, 'tan');
nearArr(P.taylor('atan(x)', 7), [0, 1, 0, -1 / 3, 0, 1 / 5, 0, -1 / 7], 1e-15, 'atan'); nearArr(P.taylor('sqrt(1+x)', 4), [1, 1 / 2, -1 / 8, 1 / 16, -5 / 128], 1e-15, 'sqrt');
nearArr(P.taylor('1/(1+x^2)', 6), [1, 0, -1, 0, 1, 0, -1], 1e-15, 'rational'); near(P.taylor('2^x', 3)[3], Math.pow(Math.LN2, 3) / 6, 1e-16, '2^x'); near(P.taylor('exp(x)', 3, 1)[2], Math.E / 2, 1e-15, 'exp about x=1');
nearArr(P.taylor('sin(x)^2+cos(x)^2', 5), [1, 0, 0, 0, 0, 0], 1e-15, 'identity');
ok('Taylor coefficients of exp, tan (x+x^3/3+2x^5/15+17x^7/315), atan, sqrt(1+x), 1/(1+x^2), 2^x, a shifted centre and sin^2+cos^2 = 1');
// 2 [1/1] and [2/2] of exp: (1+x/2)/(1-x/2), (1+x/2+x^2/12)/(1-x/2+x^2/12)
let e = P.pade(P.taylor('exp(x)', 4), 1, 1); nearArr(e.p, [1, 0.5], 1e-15, 'p11'); nearArr(e.q, [1, -0.5], 1e-15, 'q11');
e = P.pade(P.taylor('exp(x)', 4), 2, 2); nearArr(e.p, [1, 0.5, 1 / 12], 1e-14, 'p22'); nearArr(e.q, [1, -0.5, 1 / 12], 1e-14, 'q22');
ok('exp: [1/1] = (1+x/2)/(1-x/2) and [2/2] = (1+x/2+x^2/12)/(1-x/2+x^2/12)');
// 3 the closed form for exp, any L and M: p_j = (L+M-j)! L! / ((L+M)! j! (L-j)!), q_j = (-1)^j (L+M-j)! M! / ((L+M)! j! (M-j)!)
for (const [L, M] of [[3, 2], [4, 4], [2, 5]]) { const a = P.pade(P.taylor('exp(x)', L + M), L, M); const pj = (j) => fact(L + M - j) * fact(L) / (fact(L + M) * fact(j) * fact(L - j)), qj = (j) => (j % 2 ? -1 : 1) * fact(L + M - j) * fact(M) / (fact(L + M) * fact(j) * fact(M - j));
  nearArr(a.p, Array.from({ length: L + 1 }, (_, j) => pj(j)), 1e-12, `p ${L}/${M}`); nearArr(a.q, Array.from({ length: M + 1 }, (_, j) => qj(j)), 1e-12, `q ${L}/${M}`); }
ok('exp [3/2], [4/4], [2/5] equal the closed form of Pade (1899)');
// 4 log(1+x): [1/1] = x/(1+x/2), [2/2] = (x + x^2/2)/(1 + x + x^2/6); beyond the radius of convergence [6/6] gives ln 4 at x = 3
const lg = P.taylor('ln(1+x)', 12); let l = P.pade(lg, 1, 1); nearArr(l.p, [0, 1], 1e-15, 'p'); nearArr(l.q, [1, 0.5], 1e-15, 'q');
l = P.pade(lg, 2, 2); nearArr(l.p, [0, 1, 0.5], 1e-14, 'p22'); nearArr(l.q, [1, 1, 1 / 6], 1e-14, 'q22');
l = P.pade(lg, 6, 6); near(P.evalPade(l, 3), Math.log(4), 1e-5, '[6/6] at 3'); near(P.evalPade(l, 1), Math.LN2, 1e-9, '[6/6] at 1'); assert.ok(Math.abs(P.evalTaylor(lg, 12, 3) - Math.log(4)) > 1e3);
ok('log(1+x): [1/1] = x/(1+x/2), [2/2]; at x = 3 (radius of convergence is 1) the degree-12 Taylor polynomial is off by thousands, [6/6] is within 1e-5 of ln 4');
// 5 tan [3/2] = (x - x^3/15)/(1 - 2x^2/5), and tan's Pade pole near pi/2
const tn = P.pade(P.taylor('tan(x)', 5), 3, 2); nearArr(tn.p, [0, 1, 0, -1 / 15], 1e-14, 'tan p'); nearArr(tn.q, [1, 0, -2 / 5], 1e-14, 'tan q');
const tp = P.poles(P.pade(P.taylor('tan(x)', 9), 5, 4)).filter((z) => Math.abs(z[1]) < 1e-9).map((z) => z[0]).sort((a, b) => Math.abs(a) - Math.abs(b)); near(Math.abs(tp[0]), Math.PI / 2, 2e-3, 'pole near pi/2'); near(Math.abs(P.evalPade(P.pade(P.taylor('tan(x)', 9), 5, 4), 1)), Math.tan(1), 1e-5, 'tan(1)');
ok('tan: [3/2] = (x - x^3/15)/(1 - 2x^2/5); the [5/4] pole sits within 0.002 of pi/2');
// 6 Pade matches the Taylor coefficients through order L+M (the defining property)
const c = P.taylor('exp(x)*cos(x)', 14); const a6 = P.pade(c, 5, 4); const prod = (k) => { let s = 0; for (let j = 0; j < a6.q.length && j <= k; j++) s += a6.q[j] * c[k - j]; return s; };
for (let k = 0; k <= 9; k++) near(prod(k), k <= 5 ? a6.p[k] : 0, 1e-12, `order ${k}`); assert.ok(P.matchError(a6, c) < 1e-12);
ok('q(x)*series - p(x) has no terms below x^(L+M+1): the defining property holds to 1e-12 for [5/4] of e^x cos x');
// 7 a rational function is its own Pade: 1/(1+x^2) with [3/3] reduces to [0/2], flagged as degenerate; poles at +-i
const r = P.pade(P.taylor('1/(1+x^2)', 10), 3, 3); assert.equal(r.Mused, 2); assert.ok(r.degenerate); nearArr(r.q, [1, 0, 1], 1e-14, 'q'); const rp = P.poles(r).map((z) => [Math.abs(z[0]), Math.abs(z[1])]); rp.forEach(([x, y]) => { near(x, 0, 1e-9, 're'); near(y, 1, 1e-9, 'im'); }); near(P.evalPade(r, 5), 1 / 26, 1e-14, 'value at 5');
ok('1/(1+x^2): [3/3] collapses to [0/2] = 1/(1+x^2) (the table has a block), poles at +-i, exact at x = 5 where Taylor diverges');
// 8 Stieltjes series (divergent): Pade converges to e*E1(1) = 0.5963473623231940 at x = 1
const st = P.stieltjesCoeffs(12); nearArr(st.slice(0, 5), [1, -1, 2, -6, 24], 0, 'coeffs'); near(P.stieltjes(1), 0.596347362323194, 1e-9, 'integral'); const s6 = P.pade(st, 6, 6); near(P.evalPade(s6, 1), 0.596347362323194, 1e-3, 'Pade at 1');
const errs = [2, 3, 4, 5, 6].map((k) => Math.abs(P.evalPade(P.pade(P.stieltjesCoeffs(2 * k), k, k), 1) - 0.596347362323194)); for (let i = 1; i < errs.length; i++) assert.ok(errs[i] < errs[i - 1]);
const sp = P.poles(s6); assert.ok(sp.every((z) => z[0] < 0 && Math.abs(z[1]) < 1e-8)); // Stieltjes: poles on the negative real axis only
ok('Stieltjes series sum (-1)^k k! x^k diverges, yet [n/n] converge to 0.5963473623 (error falls with n, 6/6 within 1e-3); all poles are on the negative real axis');
// 9 broken: coefficients with small noise; numbers lose all digits at high order; matchError reports it
const bigc = P.stieltjesCoeffs(18); assert.ok(P.pade(bigc, 9, 9).minPivot < 1e-5); assert.ok(P.pade(P.stieltjesCoeffs(8), 4, 4).minPivot > 1e-3); const lc = P.taylor('ln(1+x)', 32); assert.ok(P.pade(lc, 16, 16).minPivot < 1e-9); assert.ok(Math.abs(P.evalPade(P.pade(lc, 16, 16), 3) - Math.log(4)) > Math.abs(P.evalPade(P.pade(P.taylor('ln(1+x)', 24), 12, 12), 3) - Math.log(4))); assert.ok(P.matchError(P.pade(bigc, 9, 9), bigc) < 1e-10);
const noisy = P.pade(P.addNoise(P.taylor('exp(x)', 24), 1e-6), 12, 12), clean = P.pade(P.taylor('exp(x)', 24), 12, 12);
assert.ok(P.doublets(noisy, 0.01) >= 1); assert.equal(P.doublets(P.pade(P.taylor('exp(x)', 12), 6, 6), 0.01), 0); assert.equal(clean.Mused, 12); assert.equal(P.doublets(clean, 0.01), 0); assert.ok(P.poles(clean).length === 12 && P.zeros(clean).length === 12 && P.poles(clean).every((z) => Math.hypot(z[0], z[1]) > 8));
assert.deepEqual(P.addNoise([1, 2, 3], 1e-3), P.addNoise([1, 2, 3], 1e-3)); assert.deepEqual(P.addNoise([1, 2], 0), [1, 2]);
ok('broken: order 9/9 of the Stieltjes series and 16/16 of ln(1+x) are ill-conditioned (smallest pivot far below 1), and ln(1+x) at 3 is worse at 16/16 than at 12/12; noise of 1e-6 on 12/12 of e^x creates pole-zero doublets (Froissart), the clean one has none');
// 10 branch cut: poles of sqrt(1+x) Pade line up on x < -1; roots of a polynomial; friendly errors
const sq = P.pade(P.taylor('sqrt(1+x)', 12), 6, 6); assert.ok(P.poles(sq).every((z) => z[0] < -1 && Math.abs(z[1]) < 1e-8)); near(P.evalPade(sq, 3), 2, 1e-4, 'sqrt(4) beyond radius');
nearArr(P.roots([-6, 11, -6, 1]).map((z) => z[0]), [1, 2, 3], 1e-10, 'roots'); near(P.roots([1, 0, 1])[0][1] ** 2, 1, 1e-12, 'i');
assert.throws(() => P.taylor('ln(x)', 5), /positive/); assert.throws(() => P.taylor('y+1', 5), /only letter/); assert.throws(() => P.taylor('1/x', 5), /pole/); assert.throws(() => P.taylor('floor(x)', 5), /no Taylor series/); assert.throws(() => P.pade([1, 2], 2, 2), /Need/);
near(P.radiusEstimate(P.taylor('ln(1+x)', 60)), 1, 0.1, 'radius log'); assert.equal(P.radiusEstimate([1, 0, 0, 0]), Infinity);
ok('sqrt(1+x): all [6/6] poles lie on the branch cut x < -1 and the value at 3 is within 1e-4 of 2; roots, radius estimate and error messages work');
console.log(`pade-approximants: ${n} checks passed`);
