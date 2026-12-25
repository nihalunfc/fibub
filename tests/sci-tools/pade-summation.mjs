// #T2213 Padé summation and continuation, pinned to papers:
//  - Gaddah and Jwan, arXiv:2401.07131 (2024), H = p^2 + x^2 + lambda x^4: exact E0(2) = 1.607541302, Borel-Padé [25,25] at lambda = 1 and 2
//    equals the exact value to 9 decimals, and the plain diagonal Padé [25,25] at lambda = 2000 is 3.953407375. (Our H = p^2/2 + x^2/2 + g x^4, so E = 2 E_ours(lambda/2).)
//    Fixed after this test: Padé systems are now solved in double-double in a rescaled variable (before, [25,25] lost 7 digits and Padé at 2000 was garbage).
//  - AlMasri, arXiv:2603.26808 (2026), Table 1: ground-state coefficients 1/2, 3/4, -21/8, 333/16, -30885/128, 916731/256, -65518401/1024.
import * as P from '../../src/lib/sci/pade-summation.ts';

export default async (check) => {
  const c = P.anharmonicCoeffs(60), d = P.anharmonicCoeffsDD(60);
  const ex = 2 * P.anharmonicExact(1);
  check(`pade-summation: exact E0 at lambda = 2 is ${ex.toFixed(9)} (paper: 1.607541302)`, Math.abs(ex - 1.607541302) < 1e-9);
  for (const [lam, want] of [[1, 1.392351642], [2, 1.607541302]]) { const v = 2 * P.borelPade(c, lam / 2, 25, 25, 0, d).value; check(`pade-summation: Borel-Padé [25,25] at lambda = ${lam} is ${v.toFixed(9)} (paper: ${want})`, Math.abs(v - want) < 2e-9); }
  { const v = 2 * P.padeValue(c, 1000, 25, 25, d); check(`pade-summation: diagonal Padé [25,25] at lambda = 2000 is ${v.toFixed(9)} (paper: 3.953407375)`, Math.abs(v - 3.953407375) < 1e-8); }
  const want = [1 / 2, 3 / 4, -21 / 8, 333 / 16, -30885 / 128, 916731 / 256, -65518401 / 1024];
  check('pade-summation: Bender-Wu coefficients match AlMasri (2026) Table 1, n = 0', want.every((w, i) => c[i] === w));
};
