// Pinned headline values from recent papers (see /mnt/project-files/fibub/ideas/paper-tests/zeeman-stark.md).
import * as Z from '../../src/lib/sci/zeeman-stark.ts';
export default async (check) => {
  const P = Object.fromEntries(Z.COUPLED_PRESETS.map((p) => [p.id, p]));
  // arXiv 2506.05865 (2025): the 87Rb 0-0 clock transition moves by about 575 Hz per square gauss
  { const rb = P.rb87, f = (B) => Z.breitRabiClosed(rb.a, 1.5, rb.g1, rb.g2, B, 'MHz', 0, 1) - Z.breitRabiClosed(rb.a, 1.5, rb.g1, rb.g2, B, 'MHz', 0, -1);
    check('zeeman-stark: 87Rb 0-0 clock shift is 575 Hz at 1 G (arXiv 2506.05865)', Math.abs((f(1e-4) - f(0)) * 1e6 - 575) < 1); }
  // arXiv 2507.08278 (2025): 171Yb 1P1 hyperfine A = -212.4 MHz gives the F=1/2 to 3/2 splitting of 318.5 MHz
  { const c = { j1: 1, j2: 0.5, a: -212.4, g1: 1, g2: 0 }; check('zeeman-stark: 171Yb 1P1 F=3/2 to F=1/2 splitting is 318.6 MHz (paper 318.5 MHz, arXiv 2507.08278)', Math.abs(Math.abs(Z.zeroFieldEnergy(c, 1.5) - Z.zeroFieldEnergy(c, 0.5)) - 318.5) < 0.2); }
  // arXiv 2309.12721 and 2303.10044 (2023): hydrogen Stark levels in a manifold are 3 n F apart (1.5 n F per unit k)
  { const n = 20, F = Z.vcmToAu(0.8076), b = Z.starkBasis(n + 1, 1), r = Z.starkSolve(b, F), all = Array.from(r.values).sort((x, y) => x - y), skip = b.states.filter((s) => s.n < n).length, E = all.slice(skip, skip + n - 1), mid = Math.floor(E.length / 2);
    check('zeeman-stark: n = 20 hydrogen Stark spacing at 0.8076 V/cm is 3 n F = 62.0 MHz', Math.abs((E[mid + 1] - E[mid]) * Z.HARTREE_GHZ * 1e3 - 62.0) < 0.3); }
};
