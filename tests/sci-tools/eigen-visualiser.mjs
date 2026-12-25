// #T1284 Eigen visualiser. Pinned to closed forms rather than to printed decimals: the golden ratio for the
// Fibonacci matrix, 2 +/- sqrt 2 for the symmetric 3 x 3, exact zeros for singular and defective cases, and
// the reciprocal-matrix identities used in
// /blog/discoveries/ahp-13-criteria-two-standard-methods-swap-the-top-two/
// (Siekelova, Podhorska and Imppola 2021, doi:10.1051/shsconf/20219001019, CC BY 4.0).
import * as E from '../../src/lib/sci/eigen-visualiser.ts';

export default async (check, hh) => {
  const PHI = (1 + Math.sqrt(5)) / 2;
  const sortRe = (vs) => vs.map((v) => v.re).slice().sort((a, b) => b - a);

  // ---- closed forms for the presets the page ships with
  const fib = [[1, 1], [1, 0]], anFib = E.analyze(fib);
  hh.near('eigen: Fibonacci matrix has the golden ratio as its dominant eigenvalue', anFib.values[0].re, PHI, 1e-12);
  hh.near('eigen: and 1 - phi as the other', anFib.values[1].re, 1 - PHI, 1e-12);
  hh.near('eigen: its power-method rate is (sqrt5 - 1)/(sqrt5 + 1)', E.powerRate(anFib).rate, (Math.sqrt(5) - 1) / (Math.sqrt(5) + 1), 1e-12);
  hh.near('eigen: trace 1 and determinant -1 exactly', E.trace(fib) + E.det(fib), 1 + -1, 1e-15);
  const sym3 = [[2, 1, 0], [1, 2, 1], [0, 1, 2]], v3 = sortRe(E.analyze(sym3).values);
  hh.near('eigen: symmetric 3 x 3 gives 2 + sqrt2', v3[0], 2 + Math.SQRT2, 1e-9);
  hh.near('eigen: and exactly 2', v3[1], 2, 1e-9);
  hh.near('eigen: and 2 - sqrt2', v3[2], 2 - Math.SQRT2, 1e-9);
  const jac = E.jacobi(sym3).values.slice().sort((a, b) => b - a);
  hh.near('eigen: the Jacobi solver agrees with the characteristic polynomial on all three', Math.max(...jac.map((v, i) => Math.abs(v - v3[i]))), 0, 1e-9);
  const rot = E.rot(Math.PI / 4), anRot = E.analyze(rot);
  check('eigen: a 45 degree rotation has a complex pair of modulus 1 and no real eigenvector', anRot.complex && Math.abs(Math.hypot(anRot.values[0].re, anRot.values[0].im) - 1) < 1e-12);
  const shear = E.analyze([[1, 1], [0, 1]]);
  check('eigen: the shear is defective: eigenvalue 1 twice, one eigenvector', shear.groups.length === 1 && shear.groups[0].mult === 2 && shear.groups[0].geo === 1 && shear.groups[0].defective);
  const singular = sortRe(E.analyze([[1, 2], [2, 4]]).values);
  hh.near('eigen: a singular 2 x 2 has one eigenvalue exactly 0', singular[1], 0, 1e-12);
  hh.near('eigen: and the other exactly its trace', singular[0], 5, 1e-12);

  // ---- reciprocal-matrix identities (the AHP article)
  // Each 2 x 2 principal minor of a reciprocal matrix is 1 - a_ij a_ji = 0, so the lambda coefficient of a
  // 3 x 3 characteristic polynomial vanishes and the polynomial is l^3 - 3 l^2 - det(A).
  const mk3 = (a, b, c) => [[1, a, b], [1 / a, 1, c], [1 / b, 1 / c, 1]];
  const CASES = [[7, 1, 1 / 3], [3, 1 / 2, 1 / 5], [5, 5, 1], [9, 1, 1 / 9], [2, 2, 1], [1 / 5, 1 / 5, 1]];
  for (const [a, b, c] of CASES) {
    const S = mk3(a, b, c), cp = E.charPoly(S), x = (a * c) / b;
    hh.near(`eigen: reciprocal 3 x 3 (${a}, ${b}, ${c}) has second invariant exactly 0`, cp[2], 0, 1e-12);
    hh.near(`eigen: and trace exactly 3 (${a}, ${b}, ${c})`, E.trace(S), 3, 1e-15);
    hh.near(`eigen: and determinant x + 1/x - 2 (${a}, ${b}, ${c})`, E.det(S), x + 1 / x - 2, 1e-12);
  }
  // The paper's block for criteria 4, 10 and 13: cycle product exactly 7/3, so determinant exactly 16/21.
  const SUB = [[1, 7, 1], [1 / 7, 1, 1 / 3], [1, 3, 1]], anSUB = E.analyze(SUB);
  hh.near('eigen: the AHP 4/10/13 block has determinant exactly 16/21', E.det(SUB), 16 / 21, 1e-12);
  const lam3 = anSUB.values[0].re;
  hh.near('eigen: its lambda_max solves l^3 - 3 l^2 = 16/21', lam3 ** 3 - 3 * lam3 ** 2, 16 / 21, 1e-9);
  hh.rel('eigen: which is 3.080300', lam3, 3.0803, 1e-5);
  hh.rel('eigen: so its consistency ratio at RI 0.58 is 0.069224', (lam3 - 3) / 2 / 0.58, 0.069224, 1e-4);
  check('eigen: and its other two eigenvalues are a complex pair', anSUB.complex && Math.abs(anSUB.values[1].im) > 0.49);
  hh.rel('eigen: the power-method rate is the modulus ratio of that pair', E.powerRate(anSUB).rate, Math.hypot(anSUB.values[1].re, anSUB.values[1].im) / lam3, 1e-12);
  // At n = 3 the row geometric mean and the principal eigenvector are the same weights.
  const norm = (v) => { const s = v.reduce((a, b) => a + Math.abs(b), 0); return v.map((q) => Math.abs(q) / s); };
  const gm3 = norm(SUB.map((r) => Math.exp(r.reduce((s, v) => s + Math.log(v), 0) / 3)));
  const ev3 = norm(anSUB.groups[0].vectors[0]);
  hh.near('eigen: at n = 3 geometric-mean and eigenvector weights coincide', Math.max(...gm3.map((v, i) => Math.abs(v - ev3[i]))), 0, 1e-9);
  hh.rel('eigen: and the leading weight is 0.514555', ev3[0], 0.514555, 1e-5);

  // ---- the power method at a size the page's grid cannot hold
  const F = (s) => (s.includes('/') ? Number(s.split('/')[0]) / Number(s.split('/')[1]) : Number(s));
  const A = ['1 3 1/2 1/7 1/3 3 1/3 1 1 1/5 1 1 1/7', '1/3 1 1/5 1/7 1/3 1/2 1/5 1/3 1/3 1/5 1/3 1/3 1/7',
    '2 5 1 1/7 1/3 1 1/3 1 1 1/5 1 1 1/7', '7 7 7 1 3 5 7 7 5 7 5 5 1',
    '3 3 3 1/3 1 3 1 1/3 1/3 1/5 1 1 1/7', '1/3 2 1 1/5 1/3 1 1/3 1/3 1/3 1/5 2 2 1/7',
    '3 5 3 1/7 1 3 1 2 2 1/5 2 2 1/7', '1 3 1 1/7 3 3 1/2 1 1 1/5 1/3 1/3 1/7',
    '1 3 1 1/5 3 3 1/2 1 1 1/5 1 1 1/7', '5 5 5 1/7 5 5 5 5 5 1 5 5 1/3',
    '1 3 1 1/5 1 1/2 1/2 3 1 1/5 1 1 1/7', '1 3 1 1/5 1 1/2 1/2 3 1 1/5 1 1 1/7',
    '7 7 7 1 7 7 7 7 7 3 7 7 1'].map((r) => r.split(' ').map(F));
  check('eigen: the AHP 13 x 13 matrix is reciprocal in all 169 cells', A.every((r, i) => r.every((v, j) => Math.abs(v * A[j][i] - 1) < 1e-9)));
  const st = E.power(A, new Array(13).fill(1), 400, null), x13 = st[st.length - 1].x, Ax = E.mul(A, x13);
  const ratios = Ax.map((v, i) => v / x13[i]);
  hh.near('eigen: the power method returns a true eigenvector of the 13 x 13', Math.max(...ratios) - Math.min(...ratios), 0, 1e-12);
  const lam13 = Ax.reduce((s, v, i) => s + v * x13[i], 0) / x13.reduce((s, v) => s + v * v, 0);
  hh.rel('eigen: its lambda_max is 14.723371, not the printed 14.67', lam13, 14.723371, 1e-6);
  hh.rel('eigen: so CI is 0.143614, not the printed 0.1392', (lam13 - 13) / 12, 0.143614, 1e-5);
  const s13 = x13.reduce((a, b) => a + b, 0), w13 = x13.map((v) => v / s13);
  const gm13 = A.map((r) => Math.exp(r.reduce((s, v) => s + Math.log(v), 0) / 13));
  const PRINTED = [0.621, 0.292, 0.6603, 4.3834, 0.8278, 0.5169, 1.1823, 0.6757, 0.8211, 2.7287, 0.7154, 0.7154, 4.8616];
  check('eigen: the 13 row geometric means reproduce the printed column to 5e-5', Math.max(...gm13.map((v, i) => Math.abs(v - PRINTED[i]))) < 5e-5);
  const gs = gm13.reduce((a, b) => a + b, 0), wg = gm13.map((v) => v / gs);
  const top = (w) => w.map((v, i) => [i + 1, v]).sort((a, b) => b[1] - a[1])[0][0];
  check('eigen: the two weightings disagree: eigenvector picks criterion 4, geometric mean criterion 13', top(w13) === 4 && top(wg) === 13);
  check('eigen: but both put criterion 10 third, within 0.001', Math.abs(w13[9] - wg[9]) < 1e-3);

  // ---- the 8 x 8 alternatives matrix is exactly consistent, with closed-form weights
  const B = [[1, 1, 5, 5, 5, 1, 1, 5], [1, 1, 5, 5, 5, 1, 1, 5], [.2, .2, 1, 1, 1, .2, .2, 1], [.2, .2, 1, 1, 1, .2, .2, 1],
    [.2, .2, 1, 1, 1, .2, .2, 1], [1, 1, 5, 5, 5, 1, 1, 5], [1, 1, 5, 5, 5, 1, 1, 5], [.2, .2, 1, 1, 1, .2, .2, 1]];
  const stB = E.power(B, new Array(8).fill(1), 200, null), xB = stB[stB.length - 1].x, AxB = E.mul(B, xB);
  const lamB = AxB.reduce((s, v, i) => s + v * xB[i], 0) / xB.reduce((s, v) => s + v * v, 0);
  hh.near('eigen: a consistent 8 x 8 has lambda_max exactly 8, so CI is exactly 0', lamB, 8, 1e-9);
  const gmB = B.map((r) => Math.exp(r.reduce((s, v) => s + Math.log(v), 0) / 8));
  hh.near('eigen: its strong rows have geometric mean exactly sqrt 5', gmB[0], Math.sqrt(5), 1e-12);
  hh.near('eigen: its weak rows exactly 1/sqrt 5', gmB[2], 1 / Math.sqrt(5), 1e-12);
  hh.near('eigen: and they total exactly 4(sqrt5 + 1/sqrt5)', gmB.reduce((a, b) => a + b, 0), 4 * (Math.sqrt(5) + 1 / Math.sqrt(5)), 1e-12);
  const sB = gmB.reduce((a, b) => a + b, 0);
  hh.near('eigen: so the utilities are exactly 5/24 and 1/24', gmB[0] / sB + gmB[2] / sB, 5 / 24 + 1 / 24, 1e-12);
};
