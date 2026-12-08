// Checks for src/lib/sci/special-functions-more.ts against DLMF / Abramowitz and Stegun values and closed forms.
import assert from 'node:assert/strict';
import * as M from '../../src/lib/sci/special-functions-more.ts';
import * as S from '../../src/lib/sci/special-functions.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
// incomplete gamma
near(M.gammaInc(1, 1).P, 1 - Math.exp(-1), 1e-14, 'P(1,1)'); ok('P(1,1) = 1 - 1/e');
near(M.gammaInc(0.5, 2).P, S.erf(Math.SQRT2), 1e-13, 'P(1/2,2)'); ok('P(1/2, x) = erf(sqrt x) at x = 2 (0.9545)');
near(M.gammaInc(2, 3).Q, 4 * Math.exp(-3), 1e-14, 'Q(2,3)'); ok('Q(2,3) = (1+3)e^-3 = 0.19915');
near(M.gammaInc(3, 5).P, 1 - Math.exp(-5) * (1 + 5 + 12.5), 1e-14, 'P(3,5)'); ok('P(3,5) = 1 - e^-5 (1 + 5 + 25/2) = 0.87535');
near(M.gammaInc(10, 10).Q, 0.4579297145, 1e-9, 'Q(10,10)'); ok('Q(10,10) = 0.45793 (continued-fraction branch)');
near(M.gammaInc(4.5, 2.7).P + M.gammaInc(4.5, 2.7).Q, 1, 1e-15, 'P+Q'); ok('P + Q = 1');
// Jacobi
const K = S.ellipticKE(Math.sqrt(0.3)).K; near(K, 1.713889448, 1e-8, 'K(0.3)'); ok('K(m = 0.3) = 1.7138894 (A&S table 17.1)');
let j = M.jacobi(0.5, 0.3); near(j.sn * j.sn + j.cn * j.cn, 1, 1e-14, 'sn2+cn2'); near(j.dn * j.dn + 0.3 * j.sn * j.sn, 1, 1e-14, 'dn2+m sn2'); ok('sn(0.5|0.3) = 0.474216; sn^2 + cn^2 = 1 and dn^2 + m sn^2 = 1');
near(j.sn, 0.4742156227, 1e-9, 'sn(0.5|0.3)');
j = M.jacobi(K, 0.3); near(j.sn, 1, 1e-14, 'sn(K)'); near(j.cn, 0, 1e-14, 'cn(K)'); near(j.dn, Math.sqrt(0.7), 1e-14, 'dn(K)'); ok('sn(K) = 1, cn(K) = 0, dn(K) = sqrt(1-m)');
j = M.jacobi(0.8, 0); near(j.sn, Math.sin(0.8), 1e-15, 'm=0'); j = M.jacobi(0.8, 1); near(j.sn, Math.tanh(0.8), 1e-15, 'm=1'); near(j.dn, 1 / Math.cosh(0.8), 1e-15, 'dn m=1'); ok('m = 0 gives sin, cos, 1 and m = 1 gives tanh, sech, sech');
j = M.jacobi(0.5 + 4 * K, 0.3); near(j.sn, 0.4742156227, 1e-9, 'period'); ok('sn has period 4K');
// amplitude: u = F(am | m), by Simpson on the integral
{ const m = 0.3, u = 0.5, phi = M.jacobiAm(u, m), N = 2000; let s = 0; for (let i = 0; i <= N; i++) { const t = (phi * i) / N, f = 1 / Math.sqrt(1 - m * Math.sin(t) ** 2); s += f * (i === 0 || i === N ? 1 : i % 2 ? 4 : 2); } near((s * phi) / (3 * N), u, 1e-10, 'F(am)'); ok('F(am(u|m) | m) = u, checked by integrating (u = 0.5, m = 0.3)'); }
near(M.jacobiAm(3 * K, 0.3), 1.5 * Math.PI, 1e-12, 'am(3K)'); ok('am(3K) = 3 pi / 2 (it gains pi every 2K, past the first period)');
// hypergeometric
near(M.hyp2F1Real(1, 1, 2, 0.5), -Math.log(0.5) / 0.5, 1e-14, '2F1 z=.5'); ok('2F1(1,1;2;0.5) = -ln(1-z)/z = 1.386294');
near(M.hyp2F1Real(1, 1, 2, -3), Math.log(4) / 3, 1e-13, '2F1 z=-3'); ok('2F1(1,1;2;-3) = ln 4 / 3 by Pfaff continuation (|z| > 1)');
near(M.hyp2F1Real(1, 1, 2, 0.99), -Math.log(0.01) / 0.99, 1e-9, '2F1 z=.99'); ok('2F1(1,1;2;0.99) = 4.65169 (near the branch point)');
near(M.hyp2F1Real(0.5, 0.5, 1, 0.5), (2 / Math.PI) * 1.8540746773013719, 1e-13, '2F1 K'); ok('2F1(1/2,1/2;1;m) = 2K(m)/pi at m = 1/2 (1.180341)');
near(M.hyp2F1Real(0.5, 0.5, 1.5, 0.9025), Math.asin(0.95) / 0.95, 1e-12, '2F1 asin'); ok('2F1(1/2,1/2;3/2;z^2) = arcsin(z)/z');
near(M.hyp2F1Real(2.3, 1.1, 1.1, 0.4), 0.6 ** -2.3, 1e-13, '2F1 c=b'); ok('2F1(a,b;b;z) = (1-z)^-a');
near(M.hyp2F1Real(-3, 2, 5, 0.7), 1 + (-3 * 2 / 5) * 0.7 + (-3 * -2 * 2 * 3 / (5 * 6 * 2)) * 0.49 + (-3 * -2 * -1 * 2 * 3 * 4 / (5 * 6 * 7 * 6)) * 0.343, 1e-14, 'poly'); ok('2F1(-3,b;c;z) stops after four terms (polynomial)');
assert.ok(Number.isNaN(M.hyp2F1Real(1, 1, 2, 2))); ok('x > 1 is on the branch cut: no real value');
{ const v = M.hyp2F1(1, 1, 2, [-1, 1]), e = S.cdiv(S.cmul([-1, 0], S.clog([2, -1])), [-1, 1]); near(v[0], e[0], 1e-12, 're'); near(v[1], e[1], 1e-12, 'im'); ok('complex: 2F1(1,1;2;-1+i) = -ln(1-z)/z = 0.63418 + 0.17054i'); }
// complex gamma and Bessel
{ const g = S.cgamma([0, 1]); near(g[0], -0.1549498283, 1e-9, 'G(i) re'); near(g[1], -0.4980156681, 1e-9, 'G(i) im'); ok('Gamma(i) = -0.1549 - 0.4980i (DLMF 5.4)'); }
{ const g = S.cgamma([0.5, 0]); near(g[0], Math.sqrt(Math.PI), 1e-12, 'G(1/2)'); const h = S.cgamma([1, 1]); near(h[0], 0.4980156681, 1e-9, 'G(1+i)'); ok('Gamma(1+i) = 0.4980 - 0.1549i'); }
{ const b = M.besselJc(0, [0, 1]); near(b[0], 1.2660658777520082, 1e-12, 'J0(i)'); near(b[1], 0, 1e-14, 'J0(i) im'); ok('J0(i) = I0(1) = 1.266066 (DLMF 10.27.6)'); }
{ const b = M.besselJc(0, [Math.cos(0.75 * Math.PI), Math.sin(0.75 * Math.PI)]); near(b[0], 0.9843817812, 1e-9, 'ber1'); near(b[1], 0.2495660400, 1e-9, 'bei1'); ok('J0(e^(3 pi i/4)) = ber 1 + i bei 1 = 0.984382 + 0.249566i'); }
near(M.besselJc(1.5, [2.5, 0])[0], S.besselJ(1.5, 2.5), 1e-12, 'J1.5'); ok('complex series agrees with the real Bessel J at a real point (nu = 1.5)');
console.log(`${n} checks`);
