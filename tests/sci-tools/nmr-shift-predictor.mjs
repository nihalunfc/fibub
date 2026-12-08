// #nmr-shift-predictor pinned checks against published NMR data (2023-2026 open-access papers), from the paper-test pass.
// Propiophenone and ethyl benzoate (CDCl3): RSC Adv. 2025, supporting information of DOI 10.1039/d5ra08605a: propiophenone CH2 2.99 ppm
// (1H) and 31.90 ppm (13C); ethyl benzoate OCH2 4.37 ppm (1H) and CH3 14.48 ppm (13C). Terminal aryl alkyne: Beilstein J. Org. Chem. 2026,
// 22, 1351 (supporting information, compound 1b): the substituted alkyne carbon 82.5 ppm and the terminal CH 81.0 ppm.
import * as N from '../../src/lib/sci/nmr-shift-predictor.ts';

export default async (check) => {
  const P = (s) => N.predict(N.parseStructure(s));
  const near = (a, b, t) => Math.abs(a - b) <= t;
  const pro = P('CCC(=O)c1ccccc1'), eb = P('CCOC(=O)c1ccccc1'), al = P('C#Cc1ccccc1');
  check('nmr: propiophenone CH2 1H within 0.2 of 2.99', pro.h.some((x) => x.n === 2 && near(x.delta, 2.99, 0.2)));
  check('nmr: propiophenone CH2 13C within 2 of 31.9', pro.c.some((x) => near(x.delta, 31.9, 2)));
  check('nmr: ethyl benzoate OCH2 1H within 0.3 of 4.37', eb.h.some((x) => x.n === 2 && near(x.delta, 4.37, 0.3)));
  check('nmr: ethyl benzoate CH3 13C within 1 of 14.5', eb.c.some((x) => near(x.delta, 14.48, 1)));
  check('nmr: phenylacetylene substituted alkyne carbon is near 83, not 68', al.c.some((x) => x.kind === 'alkyne' && near(x.delta, 83.5, 1)));
};
