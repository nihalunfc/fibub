// #wigner-symbols checked against recent papers (one headline value each, arguments are the papers' own).
// Pain (2025) arXiv 2502.17008, Eq. in section 2: 9j {6 10 16; 14 12 8; 12 14 24} = 13/124062 * sqrt(1615/7683753).
// Rivera-Oliva (2025) arXiv 2509.03555, Tables I and II: Clebsch-Gordan values to 5 decimals.
// Asante (2026) arXiv 2610.24074: 6j {1 1 1; 1 1 1} = 1/6 and 3j (2 2 0; 1 -1 0) = -1/sqrt(5).
import { nineJ, clebschGordan, sixJ, threeJ } from '../../src/lib/sci/wigner-symbols.ts';

export default async (check) => {
  const near = (a, b, t = 1e-12) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
  const j9 = nineJ([[12, 20, 32], [28, 24, 16], [24, 28, 48]]).value;
  check('9j of Pain (2025): 13/124062*sqrt(1615/7683753)', near(j9, 13 / 124062 * Math.sqrt(1615 / 7683753), 1e-12));
  const cg = (a, b, c, d, e, f) => clebschGordan(2 * a, 2 * b, 2 * c, 2 * d, 2 * e, 2 * f).value;
  check('CG of Rivera-Oliva (2025): (2 0 1 0|3 0) = 0.77460 and (1 -1 1 0|1 -1) = -0.70711', Math.abs(cg(2, 0, 1, 0, 3, 0) - 0.7746) < 6e-6 && Math.abs(cg(1, -1, 1, 0, 1, -1) + 0.70711) < 6e-6);
  check('6j {1 1 1; 1 1 1} = 1/6 (Asante 2026)', near(sixJ([2, 2, 2, 2, 2, 2]).value, 1 / 6));
  check('3j (2 2 0; 1 -1 0) = -1/sqrt(5) (Asante 2026)', near(threeJ(4, 4, 0, 2, -2, 0).value, -1 / Math.sqrt(5)));
};
