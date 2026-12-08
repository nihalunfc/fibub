// #T1945 Photonic circuits, pinned to recent papers:
//  - Goubault de Brugiere, Mezher, Currie and Mansfield (2025), arXiv:2504.06059: the Reck scheme needs m(m-1)/2 MZIs and depth 2m-3 (28 and 13 for m = 8); the Clements scheme has depth m.
//  - DiBrita and Galvez (2023), arXiv:2301.07161: a 30 nm interference filter at 810 nm gave a Hong-Ou-Mandel dip of 18 um (measured) against 22 um calculated; a flat-top spectrum gives 0.886 lambda^2/(c dlambda) = 19.4 um, a Gaussian one only 13.6 um.
import * as P from '../../src/lib/sci/photonic-circuits.ts';
export default async (check) => {
  const U = P.haar(8, P.mulberry(5)), c = P.clements(U), r = P.reck(U);
  check(`photonic-circuits: 8 modes: Reck ${r.mzis.length} MZIs depth ${r.depth}, Clements ${c.mzis.length} MZIs depth ${c.depth} (paper: 28, 13, 28, 8)`, r.mzis.length === 28 && r.depth === 13 && c.mzis.length === 28 && c.depth === 8);
  const d = P.widthFromWavelength(810e-9, 30e-9), flat = P.homScanFlat(0.5, d, 0.93, 1e-12).fwhm * P.C0 * 1e6;
  check(`photonic-circuits: HOM dip width with a 30 nm flat-top filter at 810 nm is ${flat.toFixed(1)} um (paper: 18 um measured, 22 um calculated)`, flat > 17 && flat < 22);
};
