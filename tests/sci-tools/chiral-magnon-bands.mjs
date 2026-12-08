// #148 Chiral magnon bands. The model's closed forms are pinned against the full linear spin-wave solution in
// tests/sci.mjs (NumPy eigenvalues of the paraunitary magnon matrix). Here: the published case of
// La2O3Mn2Se2, npj Spintronics 4: 9 (doi:10.1038/s44306-025-00125-9, CC BY 4.0), whose spin Hamiltonian is this
// model. See src/blog/discoveries/altermagnet-chiral-magnon-splitting-from-published-exchange-constants.md.
import * as AMG from '../../src/lib/sci/amagnon.ts';

export default async (check, h) => {
  const J1 = 8.52, J2A = 2.5, J2B = 2.94, S = 2.5, K = 0.01;   // meV, from the paper
  const m = { J1, Ja: -J2A, Jb: -J2B, K, S };                   // the tool writes same-sublattice couplings as -J2
  const PI = Math.PI;
  const [xHi, xLo] = AMG.modes(m, PI, 0);

  // The two branches at X, and the splitting in closed form: 4 S (J2b - J2a), with no J1 and no K in it.
  h.rel('magnon: upper branch at X', xHi, 60.25, 1e-12);
  h.rel('magnon: lower branch at X', xLo, 55.85, 1e-12);
  h.rel('magnon: splitting at X equals 4 S (J2b - J2a)', xHi - xLo, 4 * S * (J2B - J2A), 1e-12);
  h.rel('magnon: splitting at Y is the same size with the opposite sign', AMG.modes(m, 0, PI)[0] - AMG.modes(m, 0, PI)[1], -4 * S * (J2B - J2A), 1e-12);
  h.rel('magnon: the largest splitting over the zone is that closed form', Math.abs(AMG.maxSplit(m, 240).d), 4 * S * (J2B - J2A), 1e-9);
  // The splitting magnitude does not depend on how the sign convention is read.
  h.rel('magnon: splitting magnitude is sign-convention invariant', Math.abs(AMG.maxSplit({ ...m, Ja: J2A, Jb: J2B }, 240).d), 4 * S * (J2B - J2A), 1e-9);
  // d-wave symmetry: the splitting vanishes on the zone diagonals.
  check('magnon: splitting is exactly zero along kx = +-ky', [0.3, 0.9, 1.7, 2.6, PI].every((k) => {
    const [a, b] = AMG.modes(m, k, k), [c, d] = AMG.modes(m, k, -k);
    return Math.abs(a - b) < 1e-12 && Math.abs(c - d) < 1e-12;
  }));

  // The anisotropy gap is the geometric mean of anisotropy and exchange, 2 S sqrt(K (4 J1 + K)).
  h.rel('magnon: gap at Gamma equals 2 S sqrt(K (4 J1 + K))', AMG.gapGamma(m), 2 * S * Math.sqrt(K * (4 * J1 + K)), 1e-9);
  h.rel('magnon: a 10 microelectronvolt anisotropy gives a 2.9193 meV gap', AMG.gapGamma(m), 2.919332115399318, 1e-12);
  h.rel('magnon: the gap goes as the square root of K (x10 in K is x sqrt(10) in the gap, near K << J1)', AMG.gapGamma({ ...m, K: 0.001 }) * Math.sqrt(10), AMG.gapGamma(m), 2e-4);

  // The M point: B(k) vanishes there, so the energy is S(4 J1 + 2K - 4(J2a + J2b)) and it measures the frustration.
  const mPoint = AMG.modes(m, PI, PI);
  h.rel('magnon: energy at M equals S(4 J1 + 2K - 4(J2a + J2b))', mPoint[0], S * (4 * J1 + 2 * K - 4 * (J2A + J2B)), 1e-12);
  h.rel('magnon: that is 30.85 meV', mPoint[0], 30.85, 1e-12);
  check('magnon: the two branches are degenerate at Gamma and at M', Math.abs(mPoint[0] - mPoint[1]) < 1e-12 && Math.abs(AMG.modes(m, 0, 0)[0] - AMG.modes(m, 0, 0)[1]) < 1e-12);

  // The collinear state is stable while J2a + J2b < J1 + K/2. Sweep the couplings and find the boundary.
  check('magnon: the published couplings give a stable collinear state', AMG.stability(m, 96).stable);
  let lo = 1, hi = 10;
  for (let i = 0; i < 60; i++) { const f = (lo + hi) / 2; AMG.stability({ ...m, Ja: -J2A * f, Jb: -J2B * f }, 96).stable ? (lo = f) : (hi = f); }
  h.rel('magnon: the stability boundary is J2a + J2b = J1 + K/2', lo * (J2A + J2B), J1 + K / 2, 1e-4);
  h.rel('magnon: the published couplings sit at 63.8 % of that limit', (J2A + J2B) / (J1 + K / 2), 0.6381231671554252, 1e-9);
};
