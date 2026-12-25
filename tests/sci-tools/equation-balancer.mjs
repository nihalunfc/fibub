// Equation balancer: pinned to the eggshell-hydroxyapatite article's audit (E3S Web Conf. 430, 01299).
import * as CH from '../../src/lib/sci/chem.ts';

export default async (check, h) => {
  const bal = (t) => CH.balance(CH.parseEquation(t));
  const mm = (s) => CH.molarMass(CH.parseFormula(s));

  const b = bal('Ca(OH)2 + H3PO4 = Ca10(PO4)6(OH)2 + H2O');
  check('equation balancer: hydroxyapatite from calcium hydroxide balances uniquely to 10, 6, 1, 18', b.unique && String(b.coefficients) === '10,6,1,18');
  check('equation balancer: the paper printed product Ca10(PO)4(OH)2 makes the same equation unbalanceable', (() => { try { bal('Ca(OH)2 + H3PO4 = Ca10(PO)4(OH)2 + H2O'); return false; } catch { return true; } })());
  h.near('equation balancer: molar mass of Ca10(PO4)6(OH)2', mm('Ca10(PO4)6(OH)2'), 1004.614, 0.001);
  h.near('equation balancer: molar mass of the printed Ca10(PO)4(OH)2', mm('Ca10(PO)4(OH)2'), 622.686, 0.001);
  h.near('equation balancer: Ca3(PO4)2 is 310.174 g/mol, so the two phases pin Ca/P at 1.5 and 1.6667', mm('Ca3(PO4)2'), 310.174, 0.001);

  // 10.00 g of CaO, slaked, with phosphoric acid in the balanced 10:6 ratio.
  const nCa = 10 / mm('CaO'), nAcid = nCa * 6 / 10;
  const st = CH.stoichiometry(b, [nCa, nAcid, undefined, undefined]);
  h.near('equation balancer: 10.00 g of CaO at Ca/P 1.667 gives a reaction extent of 0.0178326', st.extent, 0.0178326, 1e-7);
  h.near('equation balancer: and 17.9149 g of hydroxyapatite', st.rows[2].grams, 17.9149, 1e-3);
  h.near('equation balancer: 18 mol of water per 10 mol of Ca(OH)2, so 5.783 g here', st.rows[3].grams, st.extent * 18 * mm('H2O'), 1e-9);
};
