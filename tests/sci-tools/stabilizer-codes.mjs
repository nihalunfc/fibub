// #T stabilizer-codes: threshold statements from recent papers, checked as brackets (a threshold is where logical-error curves of different sizes cross).
// Tian, Zheng, Wang and Lai (arXiv:2509.06756, 2025): circuit-level only, not reproducible here (see paper-tests/stabilizer-codes.md).
// Chan and Benjamin, Actis (arXiv:2305.18534, Quantum 2023): union-find thresholds about 9.8% (code capacity) and 2.6% (phenomenological, q = p, rounds = d).
// Pacenti et al. (arXiv:2402.15924, 2024), citing Dennis et al. and Delfosse and Nickerson: bit-flip thresholds 10.3% (MWPM) and 9.9% (union-find).
import * as S from '../../src/lib/sci/stabilizer-codes.ts';
export default async (check) => {
  const f = (d, p, decoder, noise, shots, seed) => S.runMC({ code: S.surfaceCode(d), noise, p, q: p, rounds: noise === 'phenom' ? d : 0, decoder, shots, seed }).fails / shots;
  for (const dec of ['mwpm', 'uf']) {
    check(`${dec} code capacity: below threshold (p = 0.07) larger d fails less (thresholds 9.8 to 10.3%)`, f(11, 0.07, dec, 'X', 3000, 3) < f(5, 0.07, dec, 'X', 3000, 4));
    check(`${dec} code capacity: above threshold (p = 0.13) larger d fails more`, f(11, 0.13, dec, 'X', 3000, 5) > f(5, 0.13, dec, 'X', 3000, 6));
  }
  check('uf phenomenological: below (p = 0.015) d = 9 beats d = 5 (threshold about 2.6%)', f(9, 0.015, 'uf', 'phenom', 1500, 7) < f(5, 0.015, 'uf', 'phenom', 1500, 8));
  check('uf phenomenological: above (p = 0.04) d = 9 is worse than d = 5', f(9, 0.04, 'uf', 'phenom', 1500, 9) > f(5, 0.04, 'uf', 'phenom', 1500, 10));
};
