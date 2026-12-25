// #T2230 Gail model (NCI BCRAT). Reference values from the NCI's BCRA R package (absolute.risk, version on CRAN,
// run 19 Dec 2026 on these ten made-up women): 5-year or longer risks for several races, unknown answers,
// atypical hyperplasia and the "average woman" option. Our code matched all twenty values to 7 decimals.
import { absoluteRisk, gail } from '../../src/lib/sci/bcrat.ts';

export default async (check, h) => {
  const rows = [
    [35, 40, 0, 99, 14, 98, 0, 1, 0.2951816, 0.2814117], [40, 45, 1, 0, 12, 22, 1, 1, 1.6824704, 0.5787446],
    [45, 50, 2, 1, 11, 31, 2, 1, 13.2128598, 0.9667702], [50, 55, 0, 99, 13, 19, 1, 2, 1.8416278, 1.1815222],
    [55, 60, 1, 99, 99, 27, 0, 3, 1.5037503, 1.3914849], [60, 65, 99, 99, 10, 98, 2, 6, 1.844767, 0.8267626],
    [40, 90, 2, 1, 12, 25, 1, 1, 48.2639023, 12.3681676], [52, 90, 0, 99, 15, 99, 0, 5, 3.1395008, 6.8252981],
    [38, 43, 1, 0, 13, 30, 2, 2, 1.3404595, 0.4888883], [65, 70, 0, 99, 12, 24, 1, 11, 1.1387118, 0.7229799],
  ];
  for (const r of rows) {
    const d = { age: r[0], to: r[1], biopsies: r[2], hyperplasia: r[3], menarche: r[4], firstBirth: r[5], relatives: r[6], race: r[7] };
    h.near(`gail: woman aged ${r[0]} race ${r[7]} to ${r[1]}`, absoluteRisk(d) * 100, r[8], 1e-6);
    h.near(`gail: average woman aged ${r[0]} race ${r[7]}`, absoluteRisk(d, true) * 100, r[9], 1e-6);
  }
  check('gail: unknown race rejected', typeof gail({ age: 40, race: 12, biopsies: 0, hyperplasia: 99, menarche: 12, firstBirth: 22, relatives: 0 }) === 'string');
  check('gail: hyperplasia without a biopsy rejected', typeof gail({ age: 40, race: 1, biopsies: 0, hyperplasia: 1, menarche: 12, firstBirth: 22, relatives: 0 }) === 'string');
};
