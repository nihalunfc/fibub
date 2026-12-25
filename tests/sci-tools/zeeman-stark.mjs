// Pinned headline values from recent papers (see /mnt/project-files/fibub/ideas/paper-tests/zeeman-stark.md).
import * as Z from '../../src/lib/sci/zeeman-stark.ts';
export default async (check, hh) => {
  const P = Object.fromEntries(Z.COUPLED_PRESETS.map((p) => [p.id, p]));
  // arXiv 2506.05865 (2025): the 87Rb 0-0 clock transition moves by about 575 Hz per square gauss
  { const rb = P.rb87, f = (B) => Z.breitRabiClosed(rb.a, 1.5, rb.g1, rb.g2, B, 'MHz', 0, 1) - Z.breitRabiClosed(rb.a, 1.5, rb.g1, rb.g2, B, 'MHz', 0, -1);
    check('zeeman-stark: 87Rb 0-0 clock shift is 575 Hz at 1 G (arXiv 2506.05865)', Math.abs((f(1e-4) - f(0)) * 1e6 - 575) < 1); }
  // arXiv 2507.08278 (2025): 171Yb 1P1 hyperfine A = -212.4 MHz gives the F=1/2 to 3/2 splitting of 318.5 MHz
  { const c = { j1: 1, j2: 0.5, a: -212.4, g1: 1, g2: 0 }; check('zeeman-stark: 171Yb 1P1 F=3/2 to F=1/2 splitting is 318.6 MHz (paper 318.5 MHz, arXiv 2507.08278)', Math.abs(Math.abs(Z.zeroFieldEnergy(c, 1.5) - Z.zeroFieldEnergy(c, 0.5)) - 318.5) < 0.2); }
  // arXiv 2309.12721 and 2303.10044 (2023): hydrogen Stark levels in a manifold are 3 n F apart (1.5 n F per unit k)
  { const n = 20, F = Z.vcmToAu(0.8076), b = Z.starkBasis(n + 1, 1), r = Z.starkSolve(b, F), all = Array.from(r.values).sort((x, y) => x - y), skip = b.states.filter((s) => s.n < n).length, E = all.slice(skip, skip + n - 1), mid = Math.floor(E.length / 2);
    check('zeeman-stark: n = 20 hydrogen Stark spacing at 0.8076 V/cm is 3 n F = 62.0 MHz', Math.abs((E[mid + 1] - E[mid]) * Z.HARTREE_GHZ * 1e3 - 62.0) < 0.3); }
  // Bisht, Das and Arora (2025), Atoms 13(4), 26 (doi:10.3390/atoms13040026, CC BY 4.0): caesium fountain magnetometry.
  // See src/blog/discoveries/caesium-fountain-second-order-zeeman-coefficient.md.
  {
    const GE = 2.00254032, GI = -0.00039885395, MUB_H = 9.27400899e-24 / 6.62607015e-34, NU0 = 9192631770, I = 3.5, A = NU0 / 4 / 1e6;
    const g4 = Z.landeF(0.5, I, 4, GE, GI), g3 = Z.landeF(0.5, I, 3, GE, GI);
    // closed form: the F = 4 and F = 3 g-factors differ by exactly (gJ - gI)/4, which is the paper's factor of four
    hh.rel('zeeman-stark: gF(4) - gF(3) is exactly (gJ - gI)/4 for caesium', g4 - g3, (GE - GI) / 4, 1e-12);
    hh.rel('zeeman-stark: caesium gF(F=4) is 0.2499685', g4, 0.2499685, 1e-6);
    // A (I + 1/2) must be the definition of the second
    const c = { j1: 0.5, j2: I, a: A, g1: GE, g2: GI };
    hh.rel('zeeman-stark: A = nu0/4 gives the 9192.631770 MHz caesium splitting', Z.zeroFieldEnergy(c, 4) - Z.zeroFieldEnergy(c, 3), 9192.631770, 1e-12);
    // the second-order Zeeman coefficient is 427.45 Hz per GAUSS squared, not per tesla squared
    const beta = ((GE - GI) * MUB_H) ** 2 / (2 * NU0);
    hh.rel('zeeman-stark: caesium second-order Zeeman coefficient is 427.4533 Hz/G^2', beta * 1e-8, 427.4533, 1e-6);
    hh.rel('zeeman-stark: the same coefficient is 4.274533e10 Hz/T^2', beta, 4.274533e10, 1e-6);
    // the exact Breit-Rabi clock shift matches beta B^2 at one gauss
    const clock = (B) => (Z.breitRabiClosed(A, I, GE, GI, B, 'MHz', 0, 1) - Z.breitRabiClosed(A, I, GE, GI, B, 'MHz', 0, -1)) * 1e6;
    hh.rel('zeeman-stark: exact clock shift at 1 G equals beta B^2', clock(1e-4) - clock(0), beta * 1e-8, 1e-6);
    // the linear coefficient of the m = +1 microwave line, 7.00841 Hz per nanotesla
    hh.rel('zeeman-stark: the m = +1 caesium line moves 7.008406 GHz per tesla', (g4 - g3) * MUB_H, 7.008406e9, 1e-6);
  }
};
