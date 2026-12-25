// #ginzburg-landau checked against recent papers (one headline value each).
// Speight and Winyard (2025, arXiv 2406.16584): the isotropic model is type I below kappa = 1/sqrt(2) = 0.7071 and type II above.
// Xue, Wang, Ren, He and Silhanek (2024, arXiv 2403.03729): Hc2 = Phi0 / (2 pi xi^2); with Phi0 = 2 pi kappa xi^2 in the tool's units this is Hc2 = kappa H0 = sqrt(2) kappa Hc.
import * as G from '../../src/lib/sci/ginzburg-landau.ts';

export default async (check, h) => {
  check('ginzburg-landau: wall energy changes sign at kappa = 0.70711 (Speight and Winyard 2025)', Math.abs(G.kappaCritical() - Math.SQRT1_2) < 1e-6);
  check('ginzburg-landau: lattice Landau-level onset gives Hc2 = sqrt(2) kappa Hc (kappa = 3, spacing 0.05, within 5e-4) (Xue et al. 2024)', Math.abs(G.hc2Linearised(3, 0.05) / (3 * Math.SQRT2) - 1) < 5e-4);
  // Full superheating field with ripples along the surface: Transtrum, Catelani and Sethna, PRB 83, 094505 (2011), arXiv 1008.4553.
  // 1D instability below kappa_c = 1.1495, finite-k ripples above; their fits are accurate to about 1.5 % (below) and 1 % (above).
  const r1 = G.superheatingStable(1), r5 = G.superheatingStable(5), r01 = G.superheatingStable(0.1);
  check('ginzburg-landau: full-stability Hs(kappa = 1) = 1.276 Hc with k = 0, within 1.5 % of the Transtrum fit', Math.abs(r1.Hs - 1.276) < 0.003 && r1.kc === 0 && Math.abs(r1.Hs / r1.fit - 1) < 0.015);
  check('ginzburg-landau: full-stability Hs(kappa = 5) = 0.996 Hc via a ripple (kc ~ 2.8 per lambda), within 1 % of the fit and below the 1D fold', Math.abs(r5.Hs - 0.996) < 0.003 && r5.kc > 2 && r5.kc < 3.5 && Math.abs(r5.Hs / r5.fit - 1) < 0.01 && r5.Hs < G.superheatingField(5).Hsh - 0.03);
  check('ginzburg-landau: full-stability Hs(kappa = 0.1) = 2.828 Hc (small-kappa Pade fit)', Math.abs(r01.Hs / r01.fit - 1) < 0.002);

  // Lynnyk, Puzniak, Shi, Zhao and Jin (2023), Materials 16(14): 5111, doi:10.3390/ma16145111 (CC BY 4.0):
  // CuBa2Ca3Cu4O10+d with mu0 Hc2(0) = 186 T, xi = 1.33 nm, lambda(0) = 102 nm, kappa = 77 and mu0 Hc1 = 44 mT.
  // Pinned to closed forms, never to the printed decimals.
  const PHI0 = 2.067833848e-15; // Wb, exact in the SI
  h.rel('gl: xi from Hc2 = Phi0/(2 pi xi^2) at 186 T is sqrt(Phi0/(2 pi * 186)) (Materials 16: 5111)', Math.sqrt(PHI0 / (2 * Math.PI * 186)) * 1e9, 1.3301830628359259, 1e-9);
  check('gl: that coherence length rounds to the printed 1.33 nm and 91 T would give 1.90 nm instead', Math.abs(Math.sqrt(PHI0 / (2 * Math.PI * 186)) * 1e9 - 1.33) < 0.005 && Math.abs(Math.sqrt(PHI0 / (2 * Math.PI * 91)) * 1e9 - 1.90) < 0.005);
  check('gl: kappa = lambda/xi for 102 nm and 1.33 nm lies between 76 and 77 (Materials 16: 5111)', 102 / 1.33 > 76 && 102 / 1.33 < 77);
  // The two ratio functions must satisfy Hc1/Hc * Hc2/Hc = ln kappa + 0.497 identically.
  let idOk = true;
  for (const k of [1, 2, 5, 20, 77, 104.27, 500]) idOk = idOk && Math.abs(G.hc1OverHc(k) * G.hc2OverHc(k) - (Math.log(k) + 0.497)) < 1e-12;
  check('gl: hc1OverHc(kappa) * hc2OverHc(kappa) = ln kappa + 0.497 for kappa 1 to 500', idOk);
  // Hc1/Hc2 = (ln kappa + 0.497)/(2 kappa^2) falls strictly with kappa, so it inverts uniquely.
  const ratio = (k) => G.hc1OverHc(k) / G.hc2OverHc(k);
  let mono = true;
  for (let k = 2; k < 400; k += 1) mono = mono && ratio(k) > ratio(k + 1);
  check('gl: Hc1/Hc2 falls strictly with kappa over 2 to 400, so a measured ratio fixes one kappa', mono);
  let lo = 2, hi = 2000; const target = 44 / 186000;
  for (let i = 0; i < 300; i++) { const m = (lo + hi) / 2; if (ratio(m) > target) lo = m; else hi = m; }
  const kMeas = (lo + hi) / 2;
  h.near('gl: the kappa with (ln k + 0.497)/(2 k^2) = 44/186000 solves its own equation', (Math.log(kMeas) + 0.497) / (2 * kMeas * kMeas), target, 1e-15);
  check('gl: that kappa is 104.3, not the printed 77, and implies lambda = kappa * 1.33 nm near 139 nm', Math.abs(kMeas - 104.27) < 0.02 && Math.abs(kMeas * 1.33 - 138.7) < 0.1);
  // Hc1 predicted from the printed Hc2 and kappa, both ways round, must agree to under 1 % (the 0.8 % is kappa rounded to 77).
  const HcT = 186 / G.hc2OverHc(77), hc1Pred = G.hc1OverHc(77) * HcT;
  const hc1London = (PHI0 / (4 * Math.PI * (102e-9) ** 2)) * (Math.log(77) + 0.497);
  check('gl: Hc1 from (Hc2, kappa) is 75.9 mT and from (lambda, kappa) is 76.6 mT, within 1 %', Math.abs(hc1Pred - 0.07593) < 2e-5 && Math.abs(hc1London / hc1Pred - 1) < 0.01);
  check('gl: the superheating field is 16 times Hc1 at kappa = 77, so a clean surface cannot let flux in below Hc1', G.superheatingLargeKappa() * HcT / hc1Pred > 16);
};
