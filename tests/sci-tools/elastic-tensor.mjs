// #T1822 Elastic tensor, pinned to published values (headline numbers only, each checked against its paper):
// - arXiv:2512.15822 (2025), cubic half-Heusler CaZnC and CaZnSi: Cij -> Hill B, G, E, Poisson ratio, Pugh ratio, Zener ratio (Tables 3 and 4).
// - arXiv:2407.18522 (2024), AlPO4 (space group 152): Voigt bulk and shear moduli and the compressibility range (Tables 3 and 8);
//   the paper's listed Cij omit C14, which the Reuss values imply (about 12.25 GPa); with it the ELATE ranges and A^U are reproduced.
import * as T from '../../src/lib/sci/elastic-tensor.ts';

export default async (check) => {
  const near = (a, b, tol) => Math.abs(a - b) <= tol;
  const cz = T.analyse(T.fromSystem('cubic', [222.01, 8.222, 36.902])), cs = T.analyse(T.fromSystem('cubic', [74.564, 9.752, 28.713]));
  check('elastic-tensor: CaZnC Hill moduli (B 79.48, G 57.448, E 138.885 GPa, nu 0.209)', near(cz.av.KH, 79.48, 0.01) && near(cz.av.GH, 57.448, 0.001) && near(cz.av.EH, 138.885, 0.005) && near(cz.av.nuH, 0.209, 0.0005));
  check('elastic-tensor: CaZnC Pugh ratio 1.384 and Zener ratio 0.345', near(cz.av.pugh, 1.384, 0.0005) && near(2 * 36.902 / (222.01 - 8.222), 0.345, 0.0005));
  check('elastic-tensor: CaZnSi Hill moduli (B 31.356, G 30.137, E 68.475 GPa, nu 0.136)', near(cs.av.KH, 31.356, 0.001) && near(cs.av.GH, 30.137, 0.001) && near(cs.av.EH, 68.475, 0.002) && near(cs.av.nuH, 0.136, 0.0005));
  const al = T.analyse(T.fromSystem('hexagonal', [64.99, 0.839, 5.359, 79.11, 47.376]));
  check('elastic-tensor: AlPO4 Voigt B 25.800 and G 38.534, Reuss B 25.419 GPa', near(al.av.KV, 25.8, 0.001) && near(al.av.GV, 38.534, 0.001) && near(al.av.KR, 25.419, 0.001));
  check('elastic-tensor: AlPO4 compressibility range 10.70 to 14.31 TPa-1 (ELATE)', near(al.ext.beta[0] * 1000, 10.7, 0.01) && near(al.ext.beta[1] * 1000, 14.31, 0.02));
  const tr = T.analyse(T.fromSystem('trigonal', [64.99, 0.839, 5.359, 12.254, 79.11, 47.376]));
  check('elastic-tensor: AlPO4 with the implied C14: G_R 34.225, E 74.05, nu 0.018, A^U 0.644', near(tr.av.GR, 34.225, 0.01) && near(tr.av.EH, 74.054, 0.05) && near(tr.av.nuH, 0.018, 0.0005) && near(tr.av.AU, 0.644, 0.001));
  check('elastic-tensor: AlPO4 E range 56.47 to 96.53 and G range 25.27 to 54.17 GPa', near(tr.ext.E[0], 56.47, 0.03) && near(tr.ext.E[1], 96.53, 0.03) && near(tr.ext.G[0], 25.27, 0.03) && near(tr.ext.G[1], 54.17, 0.03));
};
