// #T1050 Chiral amplification lab: pinned numbers for the Soai-type batches (new with the hemiacetalate article).
import * as CA from '../../src/lib/sci/chiralamp.ts';

export default async (check) => {
  const ab = (a, b, t) => Math.abs(a - b) <= t; // absolute difference
  const r = CA.soaiRounds(0.01, 3, 0.08, 50);
  check('chiral amplification: 1 % start, seed 8 %, K = 50 gives 82.017 %, 98.657 % and 99.900 % over three batches', ab(r[1], 0.8201660364531183, 1e-9) && ab(r[2], 0.9865652157011502, 1e-9) && ab(r[3], 0.9990043112086419, 1e-9));
  const r5 = CA.soaiRounds(0.5, 2, 0.08, 50);
  check('chiral amplification: 50 % start, same settings, gives 96.146 % then 99.714 %', ab(r5[1], 0.9614647234176573, 1e-9) && ab(r5[2], 0.9971411428178836, 1e-9));
  check('chiral amplification: K = 4 (pure chance) from 1 % gives 12.664 % after one batch and 74.451 % after two', ab(CA.soaiRounds(0.01, 2, 0.08, 4)[1], 0.12663950668098806, 1e-9) && ab(CA.soaiRounds(0.01, 2, 0.08, 4)[2], 0.7445051593031152, 1e-9));
  check('chiral amplification: ligand ee 20 %, K = 100, g = 0, ee max 98 % gives 78.4 % with 75 % of the catalyst as the mixed pair', (() => { const m = CA.ml2(0.2, 100, 0, 0.98); return ab(m.ee, 0.784, 1e-12) && ab(m.z, 0.75, 1e-12) && ab(m.beta, 3, 1e-12); })());
  check('chiral amplification: a higher start never ends lower after one batch (1, 10, 50, 99 %)', [0.01, 0.1, 0.5, 0.99].map((e) => CA.soaiRounds(e, 1, 0.08, 50)[1]).every((v, i, a) => i === 0 || v >= a[i - 1]));
};
