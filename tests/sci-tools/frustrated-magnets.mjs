// #T2115 Frustrated magnets. Periodic kagome clusters of Nakano and Sakai (2011), J. Phys. Soc. Jpn. 80, 053704 (arXiv:1103.1159, an older paper):
// N = 12 (basis (2,0),(0,2)): E0 = -5.444875216 J, gap 0.382668366 J; N = 18a (basis (2,-1),(0,3)): -8.064482605, gap 0.270115263;
// N = 18b (basis (2,-2),(-2,-1)): -8.048270773, gap 0.284567177. H = J sum S_i.S_j with spin-1/2 operators.
import { makeCluster, analyse } from '../../src/lib/sci/frustrated-magnets.ts';

export default async (check) => {
  const run = (a, b) => analyse(makeCluster('kagome', a, b), { J1: 1, J2: 0, Delta: 1 });
  const k12 = run([2, 0], [0, 2]), k18a = run([2, -1], [0, 3]), k18b = run([2, -2], [-2, -1]);
  check('kagome 12: E0 = -5.444875216 and gap 0.382668366', Math.abs(k12.E0 + 5.444875216) < 1e-8 && Math.abs(k12.spinGap - 0.382668366) < 1e-7);
  check('kagome 18a: E0 = -8.064482605 and gap 0.270115263', Math.abs(k18a.E0 + 8.064482605) < 1e-7 && Math.abs(k18a.spinGap - 0.270115263) < 1e-6);
  check('kagome 18b: E0 = -8.048270773 and gap 0.284567177', Math.abs(k18b.E0 + 8.048270773) < 1e-7 && Math.abs(k18b.spinGap - 0.284567177) < 1e-6);
};
