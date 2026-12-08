// #T1831 SAT solver, pinned to a recent paper:
//  - arXiv:2605.28602 (SAT solving with language models): random 3-SAT with 75 variables over clause/variable ratios 3.5 to 5.5 is almost all satisfiable at 3.5,
//    about half at the threshold (about 4.27) and almost none at 5.5; instances were labelled with MiniSat. Our CDCL must show the same transition.
import * as S from '../../src/lib/sci/sat-solver.ts';
export default async (check) => {
  const frac = (al) => { let k = 0; for (let s = 1; s <= 120; s++) if (S.solveCnf(S.random3Sat(75, Math.round(75 * al), s * 7919 + 3)).status === 'sat') k++; return k / 120; };
  const lo = frac(3.5), mid = frac(4.26), hi = frac(5.5);
  check(`sat-solver: n = 75 fraction satisfiable ${lo.toFixed(2)} at 3.5, ${mid.toFixed(2)} at 4.26, ${hi.toFixed(2)} at 5.5 (paper: sharp drop around 4.27)`, lo > 0.97 && mid > 0.35 && mid < 0.7 && hi < 0.03);
};
