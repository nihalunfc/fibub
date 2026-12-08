// #T1829 Nonlinear optics, pinned to recent papers:
//  - arXiv:2510.26416 (entanglement certification in bulk type-I BBO), Appendix A: for a 405 nm pump the degenerate (810 nm) phase-matching angle is 28.82 degrees.
//  - arXiv:2401.02319 (type-I BBO pumped at 355 nm): a signal at 850 nm pairs with an idler at 609.6 nm (energy conservation).
import * as N from '../../src/lib/sci/nonlinear-optics.ts';
export default async (check) => {
  const S = { crystal: N.crystalById('bbo'), plane: 'z', mode: 'spdc', pol: ['c', 'c', 'v'], T: 25 };
  const a = N.phaseMatchAngles(S, N.wavelengths('spdc', 0.405, 0.81))[0];
  check(`nonlinear-optics: BBO 405 -> 810 nm type I angle ${a.toFixed(3)} deg (paper: 28.82)`, Math.abs(a - 28.82) < 0.01);
  const l = N.wavelengths('spdc', 0.355, 0.85);
  check(`nonlinear-optics: 355 nm pump, 850 nm signal gives idler ${(l[1] * 1000).toFixed(1)} nm (paper: 609.6)`, Math.abs(l[1] * 1000 - 609.6) < 0.1);
};
