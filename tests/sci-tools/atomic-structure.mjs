// Atomic structure pinned by recent papers (2026-12-08): AXEL, arXiv 2610.19031 Table II (LDA totals, spin-unpolarised N from Table IX) and
// da Silva et al., Atoms 14, 60 (2026, CC BY) Table 1 (Slater shielding constants).
import { solveIon, slater, neutralConfig } from '../../src/lib/sci/atomic-structure.ts';
export default async (check) => {
  const E = (Z) => solveIon(Z, 0, { func: { kind: 'lda' } }).energy;
  check('atom paper: LDA total energies He -2.834835, Be -14.447206, Ne -128.233453 Ha within 0.2 mHa (arXiv 2610.19031)', Math.abs(E(2) + 2.834835) < 2e-4 && Math.abs(E(4) + 14.447206) < 2e-4 && Math.abs(E(10) + 128.233453) < 2e-4);
  check('atom paper: Ar -525.946105 Ha within 0.5 mHa; Kr -2750.14749 Ha within 6 mHa', Math.abs(E(18) + 525.946105) < 5e-4 && Math.abs(E(36) + 2750.14749) < 6e-3);
  check('atom paper: spin-depolarised LDA nitrogen -54.0250 Ha within 0.2 mHa (Table IX)', Math.abs(E(7) + 54.025) < 2e-4);
  const sg = (Z, n, l) => slater(Z, neutralConfig(Z)).find((r) => r.n === n && r.l === l).sigma;
  const want = [[6, 2, 1, 2.75], [7, 2, 1, 3.10], [8, 2, 1, 3.45], [9, 2, 1, 3.80], [11, 3, 0, 8.80], [12, 3, 0, 9.15], [13, 3, 1, 9.50], [20, 4, 0, 17.15], [21, 4, 0, 18.00]];
  check("atom paper: Slater sigma 2.75, 3.10, 3.45, 3.80, 8.80, 9.15, 9.50, 17.15, 18.00 for C, N, O, F, Na, Mg, Al, Ca, Sc (Atoms 14, 60, Table 1)", want.every(([Z, n, l, s]) => Math.abs(sg(Z, n, l) - s) < 1e-9));
};
