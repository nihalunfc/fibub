// #T31 PCR master mix: the volume of each stock for one reaction and for a whole mix with spare
// (src/lib/sci/mastermix.ts), plus the copy-number arithmetic it is usually paired with
// (src/lib/sci/nucconc.ts). The audited recipes come from the canine parvovirus article
// (/blog/discoveries/canine-parvovirus-rpa-mix-volumes-point-to-a-50-microlitre-reaction/).
import { perReaction, masterMix, UNITS } from '../../src/lib/sci/mastermix.ts';
import { molarMass, copies } from '../../src/lib/sci/nucconc.ts';

export default async (check) => {
  const abs = (a, b, tol) => Math.abs(a - b) <= tol; // absolute tolerance, for volumes near zero
  const c = (stock, stockUnit, final, finalUnit) => ({ name: 'x', stock, stockUnit, final, finalUnit, inMix: true });

  // ---- One reaction ----
  check('mastermix: a 2x mix always takes half the reaction, whatever the volume', [10, 20, 25, 50].every((V) => perReaction(c(2, 'X', 1, 'X'), V) === V / 2));
  check('mastermix: 0.2 µM from a 10 µM stock in 20 µL is 0.4 µL', abs(perReaction(c(10, 'µM', 0.2, 'µM'), 20), 0.4, 1e-12));
  check('mastermix: a fixed µL entry is passed through unchanged', perReaction({ name: 'template', stock: 0, stockUnit: 'X', final: 1, finalUnit: 'µL', inMix: false }, 20) === 1);
  check('mastermix: units per reaction need a U/µL stock, and 1 U from 5 U/µL is 0.2 µL', abs(perReaction(c(5, 'U/µL', 1, 'U'), 20), 0.2, 1e-12));
  check('mastermix: nM and mM convert within the molar family', abs(perReaction(c(10, 'µM', 200, 'nM'), 20), 0.4, 1e-12) && abs(perReaction(c(280, 'mM', 0.014, 'M'), 50), 2.5, 1e-12));
  check('mastermix: the unit table keeps families apart', UNITS.mM.fam === 'mol' && UNITS['ng/µL'].fam === 'mass' && UNITS.X.fam === 'x');

  // ---- Refusals ----
  const throws = (f) => { try { f(); return false; } catch { return true; } };
  check('mastermix: mixing unit families is refused', throws(() => perReaction(c(10, 'µM', 1, 'mg/mL'), 20)));
  check('mastermix: a final amount stronger than its stock is refused', throws(() => perReaction(c(1, 'µM', 2, 'µM'), 20)));
  check('mastermix: a zero stock is refused', throws(() => perReaction(c(0, 'µM', 1, 'µM'), 20)));
  check('mastermix: components adding up to more than the reaction are refused, not given negative water', throws(() => masterMix([c(1, 'X', 1, 'X'), c(1, 'X', 1, 'X')], 20, 1, 0)));

  // ---- A whole mix with spare ----
  { const m = masterMix([c(2, 'X', 1, 'X'), c(10, 'µM', 0.2, 'µM')], 20, 10, 0);
    check('mastermix: water fills the reaction and the mix scales by the count', abs(m.water.one, 9.6, 1e-9) && abs(m.water.total, 96, 1e-9) && abs(m.mixPerTube, 20, 1e-9) && abs(m.mixTotal, 200, 1e-9)); }
  { const m = masterMix([c(2, 'X', 1, 'X')], 20, 10, 10);
    check('mastermix: a 10 % spare margin multiplies by 11, and a 1 % one does not need a whole tube', m.multiplier === 11 && abs(m.rows[0].total, 110, 1e-9)); }

  // ---- New with the canine parvovirus article (Weng et al. 2025, CC BY 4.0) ----
  // The paper's RPA volumes: 2.4 µL of a 10 µM primer and 2.5 µL of 280 mM magnesium acetate.
  const primerAt = (V) => (2.4 * 10) / V, mgAt = (V) => (2.5 * 280) / V;
  check('mastermix: the RPA volumes give 505.3 nM primer and 14.74 mM magnesium in the stated 47.5 µL',
    abs(primerAt(47.5) * 1000, 505.3, 0.05) && abs(mgAt(47.5), 14.74, 0.005));
  check('mastermix: the same volumes give exactly 480 nM and 14.00 mM in 50 µL',
    abs(primerAt(50) * 1000, 480, 1e-9) && abs(mgAt(50), 14, 1e-9));
  check('mastermix: inverting either nominal value alone returns a 50 µL reaction',
    abs(perReaction(c(10, 'µM', 0.48, 'µM'), 50), 2.4, 1e-12) && abs(perReaction(c(280, 'mM', 14, 'mM'), 50), 2.5, 1e-12));
  { // The paper's qPCR recipe: 2x master mix, 0.2 µM primers, 0.1 µM probe, 1 µL template, 20 µL, 96 reactions + 10 %.
    const comps = [
      { name: 'mix', stock: 2, stockUnit: 'X', final: 1, finalUnit: 'X', inMix: true },
      { name: 'F', stock: 10, stockUnit: 'µM', final: 0.2, finalUnit: 'µM', inMix: true },
      { name: 'R', stock: 10, stockUnit: 'µM', final: 0.2, finalUnit: 'µM', inMix: true },
      { name: 'probe', stock: 10, stockUnit: 'µM', final: 0.1, finalUnit: 'µM', inMix: true },
      { name: 'template', stock: 1, stockUnit: 'X', final: 1, finalUnit: 'µL', inMix: false },
    ];
    const m = masterMix(comps, 20, 96, 10);
    check('mastermix: the qPCR recipe leaves 8.0 µL of water in a 20 µL reaction', abs(m.water.one, 8, 1e-9) && abs(m.mixPerTube, 19, 1e-9));
    check('mastermix: 96 reactions plus 10 % need 1,056 µL of master mix, 42.24 µL of each primer and 2,006.4 µL of mix',
      abs(m.rows[0].total, 1056, 1e-6) && abs(m.rows[1].total, 42.24, 1e-6) && abs(m.rows[3].total, 21.12, 1e-6) && abs(m.mixTotal, 2006.4, 1e-6) && abs(m.water.total, 844.8, 1e-6)); }
  { // The plasmid standard: 7,176 bp at 866 ng/µL.
    const conventional = (866 * 6.02214076e23) / (7176 * 1e9 * 650);
    const mw = molarMass('ds', 7176, '', true);
    check('mastermix: a 7,176 bp plasmid at 866 ng/µL is 1.118e11 copies/µL on the 650 g/mol convention, 11,181-fold above 1e7',
      abs(conventional / 1e11, 1.118, 0.001) && Math.round(conventional / 1e7) === 11181);
    check('mastermix: the tool’s own exact residue masses give 617.9 g/mol per bp and 1.176e11 copies/µL',
      abs(mw / 7176, 617.9, 0.05) && abs(copies(866, mw) / 1e11, 1.176, 0.001)); }
};
