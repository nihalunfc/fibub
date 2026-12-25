// #T1751 QED scattering pinned against recent papers (arXiv ids; single headline values).
// 2210.17172 (Oct 2022): lowest-order QED e+e- -> tau+tau- at sqrt(s) = 10.5830052 GeV is 771.640 pb (no cuts); same energy in 2505.09678.
// 2406.05827 (BESIII 2021-24 luminosity): Babayaga@NLO Bhabha cross section 147.47 nb at 3.773 GeV for |cos theta| < 0.83; lowest order must sit a few percent below (radiative corrections, vacuum polarisation).
// 2407.00965 (Belle II luminosity): Babayaga@NLO digamma 5.0686 nb at 10.58 GeV with both lab angles 10 to 170 degrees; the lowest-order value for photons whose CM angle is within 0.9913 is 2% above.
import * as Q from '../../src/lib/sci/qed-scattering.ts';

export default async (check) => {
  const s = 10.5830052 ** 2;
  check('2210.17172: Born e+e- -> tau+tau- at 10.5830052 GeV is 771.640 pb', Math.abs(Q.mumuTotal(s, Q.M_TAU) * Q.GEV2_TO_NB * 1000 - 771.640) < 0.005);
  const sB = 3.773 ** 2, cm = 0.83;
  const tree = Q.integrate((c) => Q.bhabhaDiff(sB, c), -cm, cm, 40) * 2 * Math.PI * Q.GEV2_TO_NB;
  check('2406.05827: Bhabha at 3.773 GeV, |cos| < 0.83: tree 143.4 nb, within 3% below the NLO 147.47 nb', Math.abs(tree - 143.399) < 0.01 && tree / 147.47 > 0.97 && tree < 147.47);
  const sD = 10.58 ** 2, cu = 0.9913;
  const gg = Q.integrate((c) => Q.annihDiff(sD, c), -cu, cu) * Math.PI * Q.GEV2_TO_NB;
  check('2407.00965: digamma at 10.58 GeV, tree 5.170 nb against 5.0686 nb with radiation (2% apart)', Math.abs(gg - 5.1699) < 0.002 && Math.abs(gg / 5.0686 - 1) < 0.03);
  check('Thomson limit 0.6652 b and Klein-Nishina at 1 MeV 0.2112 b (textbook values, kept as a regression)', Math.abs(Q.thomson * Q.GEV2_TO_BARN - 0.66525) < 2e-5 && Math.abs(Q.comptonTotal(1e-3) * Q.GEV2_TO_BARN - 0.21121) < 2e-4);
};
