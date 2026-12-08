// #T2030 Rydberg atoms, pinned from recent open-access papers (see paper-tests/rydberg-atoms.md).
// Amazon Braket Aquila guide (arXiv 2306.11727, 2023): 70S1/2 C6 = 5,420,503 rad/us um^6 and blockade radius 7.51 um at 30 rad/us.
// Shao et al. review (arXiv 2404.05330, 2024) Table I: Rydberg-Ritz defects of 85Rb and 133Cs; mean radius 0.5 [3 n*^2 - l(l+1)] a0.
import * as R from '../../src/lib/sci/rydberg-atoms.ts';

export default async (check, h) => {
  const S = (n, l, j) => ({ n, l, j2: Math.round(2 * j) });
  const at = new R.Atom('Rb87'), c = R.c6(at, S(70, 0, 0.5), 1, 5, 25).c6 * 1e3 * 2 * Math.PI;
  check('rydberg paper: Rb 70S C6 matches Aquila 5,420,503 rad/us um^6 within 1e-4', Math.abs(c / -5420503 - 1) < 1e-4);
  check('rydberg paper: blockade radius at 30 rad/us is 7.51 um', Math.abs((Math.abs(c) / 30) ** (1 / 6) - 7.51) < 0.01);
  const cs = new R.Atom('Cs133'), rb = new R.Atom('Rb85'), n = 60;
  const def = (d0, d2) => d0 + d2 / (n - d0) ** 2;
  check('rydberg paper: Cs nS, nP, nD defects at n = 60 match Table I within 1e-6', Math.abs(cs.defect(n, 0, 1) - def(4.0493532, 0.23915)) < 1e-6 && Math.abs(cs.defect(n, 1, 3) - def(3.5590676, 0.37469)) < 1e-6 && Math.abs(cs.defect(n, 2, 5) - def(2.4663144, 0.0138166)) < 1e-6);
  check('rydberg paper: Rb85 nS and nD defects match Table I within 1e-5', Math.abs(rb.defect(n, 0, 1) - def(3.1311804, 0.1784)) < 1e-5 && Math.abs(rb.defect(n, 2, 5) - def(1.3464572, -0.596)) < 1e-5);
  const e = rb.expect(S(60, 2, 2.5)).r, ns = 60 - rb.defect(60, 2, 5);
  check('rydberg paper: mean radius equals 0.5 (3 n*^2 - l(l+1)) within 3e-5', Math.abs(e / (0.5 * (3 * ns * ns - 6)) - 1) < 3e-5);
  // Known difference, not a bug: Table I quotes Rb85 nP3/2 d0 = 2.64142 (Li 2003); ARC/Han 2006 data gives 2.64168 at n = 60.
  check('rydberg paper: Rb85 nP3/2 defect differs from Table I by under 3e-4 (ARC uses Han 2006)', Math.abs(rb.defect(n, 1, 3) - def(2.64142, 0.295)) < 3e-4);
};
