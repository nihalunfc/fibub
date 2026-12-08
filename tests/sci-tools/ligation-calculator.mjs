// #T166 Ligation calculator: molar ratios from masses and lengths, the mass needed for a ratio, and the volumes of a
// reaction. Pinned to closed forms. The molar mass of linear double-stranded DNA is 2 x length x (mean residue) + 2
// waters, so it is a straight line in length, and that identity is what makes the ratio checks exact.
import { pmol, ngOf, insertNgSimple, reaction } from '../../src/lib/sci/ligation.ts';
import { molarMass } from '../../src/lib/sci/nucconc.ts';

export default async (check, hh) => {
  // The mass is affine in length: M(a) + M(b) - 2 M(0) = M(a + b) - ... check the line directly.
  const slope = molarMass('ds', 1001) - molarMass('ds', 1000);
  check('ligation: molar mass of linear dsDNA is a straight line in length', [500, 1500, 3306].every((bp) => Math.abs(molarMass('ds', bp) - (molarMass('ds', 0) + slope * bp)) < 1e-6));

  // Equal masses give a molar ratio of exactly M(vector) / M(insert).
  const VEC = 3306, NG = 50;
  const equalRatio = (bp) => pmol(NG, bp) / pmol(NG, VEC);
  check('ligation: equal masses give the ratio of the molar masses', [246, 350, 2300, 2657].every((bp) => Math.abs(equalRatio(bp) - molarMass('ds', VEC) / molarMass('ds', bp)) < 1e-12));
  hh.rel('ligation: 50 ng each, 3306 bp vector and 350 bp insert', equalRatio(350), molarMass('ds', VEC) / molarMass('ds', 350), 1e-12);
  // The insert length that gets exactly 3:1 from equal masses solves M(VEC) = 3 M(bp).
  const bp3 = (molarMass('ds', VEC) / 3 - molarMass('ds', 0)) / slope;
  hh.near('ligation: equal masses are 3:1 at (M(3306)/3 - M(0))/slope bp', bp3, 1101.96, 0.01);
  hh.rel('ligation: and the ratio there is exactly 3', equalRatio(bp3), 3, 1e-12);

  // Ratios do not depend on the mass chosen, only on the lengths.
  check('ligation: an equal-mass ratio is the same at any mass', [1, 50, 1000].every((ng) => Math.abs((pmol(ng, 2300) / pmol(ng, VEC)) - equalRatio(2300)) < 1e-12));

  // The shortcut and the real molar masses agree to the end correction, and ngOf inverts pmol exactly.
  hh.rel('ligation: shortcut ng for 3:1 matches the molar route', insertNgSimple(NG, VEC, 2300, 3), ngOf(pmol(NG, VEC) * 3, 2300), 2e-4);
  hh.rel('ligation: ngOf undoes pmol', ngOf(pmol(137, 1234), 1234), 137, 1e-12);
  hh.near('ligation: 1:1 molar ccdB (659 bp) against 100 ng of a 2686 bp backbone', insertNgSimple(100, 2686, 659, 1), (100 * 659) / 2686, 1e-9);

  // A 10 uL reaction with a 2x buffer and 1 uL of enzyme leaves total/2 - 1 for DNA, and the fit is a mass-per-volume
  // test: total DNA / room against the mean stock concentration.
  const frags = (iBp, iConc) => [{ name: 'vector', bp: VEC, conc: 50, ratio: 1 }, { name: 'insert', bp: iBp, conc: iConc, ratio: 3 }];
  const r10 = reaction(frags(2657, 20), NG, { total: 10, bufferFraction: 0.5, enzyme: 1 });
  hh.near('ligation: a 10 uL 2x reaction leaves 10/2 - 1 uL for DNA', r10.room, 10 / 2 - 1, 1e-12);
  hh.rel('ligation: 50 ng of vector at 3:1 with a 2657 bp insert is 50 (1 + 3 x 2657/3306) ng', r10.totalNg, 50 * (1 + (3 * molarMass('ds', 2657)) / molarMass('ds', VEC)), 1e-12);
  check('ligation: 170.6 ng cannot be pipetted into 4 uL from 50 and 20 ng/uL stocks', !r10.fits && r10.totalNg / r10.room > 42 && r10.totalNg / r10.room < 43);
  // Every volume scales with the vector amount, so the largest vector that fits is vectorNg x room / dna.
  hh.rel('ligation: largest vector that fits scales linearly', r10.maxVectorNg, (NG * r10.room) / r10.dna, 1e-12);
  const r20 = reaction(frags(2657, 20), NG, { total: 20, bufferFraction: 0.1, enzyme: 1 });
  hh.near('ligation: a 20 uL 10x reaction leaves 20 - 2 - 1 uL for DNA', r20.room, 17, 1e-12);
  check('ligation: the same amounts fit a 20 uL reaction', r20.fits && r20.water > 9 && r20.water < 11);
};
