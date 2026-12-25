// kuramoto-model paper test (builder 11, 2026-12-07).
// Park and Park (2024), arXiv 2406.18904 (PRE 110, 034216): frequency density g(w) = (3/2)(1 - 4 w^2) on [-1/2, 1/2], Kc = 4/(3 pi).
// Kalloniatis and McLennan-Smith (2023), arXiv 2311.15228: rectangular distribution Kc = 4/pi per unit half-width, jump r = pi/4.
// Kirillov and Klinshov (2026), arXiv 2603.28523 (CC BY 4.0): Lorentzian Delta = 1 has Kc = 2 and r = sqrt((K - 2)/K).
import { kcTheory, rTheory, sampleFreqs } from '../../src/lib/sci/kuramoto-model.ts';
import * as KM from '../../src/lib/sci/kuramoto-model.ts';

export default async (check, h) => {
  const par = { kind: 'parabola', width: 0.5, centre: 0, cap: 0 };
  check('parabola: Kc = 4/(3 pi) = 0.42441 (Park and Park 2024)', Math.abs(kcTheory(par) - 4 / (3 * Math.PI)) < 1e-9);
  // self-consistent r(K) solved with scipy.optimize.brentq on r = K r int g(w) cos^2 over |w| < K r
  const sci = [[0.45, 0.529894], [0.5, 0.777621], [0.6, 0.904432], [0.8, 0.954910], [1.0, 0.972772]];
  check('parabola: self-consistent r(K) at five K equals scipy within 5e-5', sci.every(([K, r]) => Math.abs(rTheory(par, K) - r) < 5e-5));
  check('parabola: below Kc incoherent', rTheory(par, 0.4) === 0);
  const f = sampleFreqs(par, 1000, 1, 'quantile');
  const sorted = Array.from(f).sort((a, b) => a - b);
  check('parabola: quantile samples lie in [-w, w] and are symmetric', sorted[0] > -0.5 && sorted[999] < 0.5 && Math.abs(sorted[0] + sorted[999]) < 1e-9);
  const uni = { kind: 'uniform', width: 1, centre: 0, cap: 0 };
  check('uniform: Kc = 4/pi (Kalloniatis and McLennan-Smith 2023)', Math.abs(kcTheory(uni) - 4 / Math.PI) < 1e-9);
  check('uniform: r at Kc is pi/4 (first-order jump)', Math.abs(rTheory(uni, 4 / Math.PI + 1e-6) - Math.PI / 4) < 2e-3);
  const lor = { kind: 'lorentz', width: 1, centre: 0, cap: 1e6 };
  check('lorentzian: Kc = 2 and r = sqrt((K - 2)/K) (Kirillov and Klinshov 2026)', Math.abs(kcTheory(lor) - 2) < 1e-5 && Math.abs(rTheory(lor, 4) - Math.sqrt(0.5)) < 1e-4);

  // ---- added 2026-12-08 with the article on Klinshov and Zlobin (2023), Mathematics 11(10): 2325 ----

  const PI = Math.PI;
  const d = (kind, width, capMult = 20) => ({ kind, width, centre: 1, cap: capMult * width });

  // the four single-humped shapes against their closed-form critical couplings
  h.rel('kuramoto-model: Kc of a Lorentzian of half-width 1.3 is 2 gamma (cut-off far out)', KM.kcTheory(d('lorentz', 1.3, 1e6)), 2 * 1.3, 1e-5);
  h.rel('kuramoto-model: Kc of a uniform spread of half-width w is 4w/pi', KM.kcTheory(d('uniform', 0.9)), (4 * 0.9) / PI, 1e-12);
  h.rel('kuramoto-model: Kc of the parabola 3/(4w)(1-(x/w)^2) is 8w/(3 pi)', KM.kcTheory(d('parabola', 1.5)), (8 * 1.5) / (3 * PI), 1e-12);
  h.rel('kuramoto-model: Kc of a Gaussian of width sigma is 2 sigma sqrt(2 pi)/pi', KM.kcTheory(d('gauss', 0.7)), (2 * 0.7 * Math.sqrt(2 * PI)) / PI, 1e-12);
  h.rel('kuramoto-model: g(0) of a uniform spread is 1/(2w)', KM.g0(d('uniform', 0.9)), 1 / 1.8, 1e-12);

  // the clipped-Lorentzian bias is exactly the renormalising mass
  let capOk = true;
  for (const c of [20, 200, 2000]) {
    const want = 2 * 0.5 * (2 / PI) * Math.atan(c);
    if (Math.abs(KM.kcTheory(d('lorentz', 0.5, c)) - want) > 1e-9) capOk = false;
  }
  check('kuramoto-model: the clipped Lorentzian Kc is 2 gamma x (2/pi) arctan(cut-off/gamma) at cut-offs of 20, 200 and 2000 widths', capOk);

  // the paper's family: the width rule holds Kc at exactly 1 for every n
  const DeltaRule = (n) => (n / 2) * Math.sin(PI / (2 * n));
  const KcFamily = (n, D) => (2 * D) / (n * Math.sin(PI / (2 * n)));
  let famOk = true, g0Ok = true;
  for (const n of [1, 2, 5, 10, 1000]) {
    if (Math.abs(KcFamily(n, DeltaRule(n)) - 1) > 1e-12) famOk = false;
    if (Math.abs((n * Math.sin(PI / (2 * n))) / (PI * DeltaRule(n)) - 2 / PI) > 1e-12) g0Ok = false;
  }
  check('kuramoto-model: the paper half-width rule Delta = (n/2) sin(pi/2n) gives Kc = 1 for n = 1, 2, 5, 10 and 1000', famOk);
  check('kuramoto-model: the same rule gives g(0) = 2/pi for every n', g0Ok);
  // and the tool reproduces both ends of that family
  h.rel('kuramoto-model: n = 1 end of the family, a Lorentzian of half-width 1/2, has Kc = 1', KM.kcTheory(d('lorentz', DeltaRule(1), 1e6)), 1, 1e-5);
  h.rel('kuramoto-model: n -> infinity end, a uniform spread of half-width pi/4, has Kc = 1', KM.kcTheory(d('uniform', PI / 4)), 1, 1e-12);
  h.near('kuramoto-model: the family half-width tends to pi/4', DeltaRule(100000), PI / 4, 1e-9);

  // the Lorentzian order parameter: closed form, and the self-consistency integral must agree with it
  h.rel('kuramoto-model: r = 1/sqrt(2) at K = 4 gamma for a Lorentzian', KM.rLorentz(1, 4), 1 / Math.SQRT2, 1e-12);
  check('kuramoto-model: r = 0 at and below Kc = 2 gamma for a Lorentzian', KM.rLorentz(1, 2) === 0 && KM.rLorentz(1, 1.9) === 0);
  let agree = true, rising = true, prev = -1;
  for (const K of [2.5, 3, 4, 5, 6, 8, 10]) {
    const r = KM.rTheory(d('lorentz', 1, 1e5), K);
    if (Math.abs(r - KM.rLorentz(1, K)) > 1e-3) agree = false;
    if (!(r > prev)) rising = false;
    prev = r;
  }
  check('kuramoto-model: the self-consistency integral agrees with the Ott-Antonsen closed form to 0.001 over K = 2.5 to 10 when the tails are kept', agree);
  check('kuramoto-model: the order parameter rises with the coupling above Kc', rising);
};
