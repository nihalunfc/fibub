// Dilution calculator: stock and C1V1 numbers (new with the mangosteen-peel copper article).
import { c1v1, fromGperL, toGperL } from '../../src/lib/sci/solution.ts';

export default async (check) => {
  const ab = (a, b, t) => Math.abs(a - b) <= t; // absolute difference
  const a = c1v1(1000, 47.24, NaN, 100);
  check('solution: 47.24 mL of a 1000 mg/L stock made up to 100 mL is 472.4 mg/L', ab(a.c2, 472.4, 1e-9) && ab(a.diluent, 52.76, 1e-9));
  const b = c1v1(1000, NaN, 150, 100);
  check('solution: 150 mg/L in 100 mL from a 1000 mg/L stock needs 15 mL stock and 85 mL diluent', ab(b.v1, 15, 1e-12) && ab(b.diluent, 85, 1e-12));
  check('solution: 5 mg of a 106.12 g/mol compound in 0.5 mL (10 g/L) is 94.2329 mM', ab(fromGperL(10, 'mM', 106.12), 94.23294, 1e-4));
  check('solution: 888 g/L of a 36.07 g/mol liquid is 24.619 M, and back', ab(fromGperL(888, 'M', 36.07), 24.61880, 1e-4) && ab(toGperL(24.6188, 'M', 36.07), 888, 1e-2));
  check('solution: a stock cannot be diluted up', (() => { try { c1v1(10, 5, 20, 10); return false; } catch { return true; } })());
};
