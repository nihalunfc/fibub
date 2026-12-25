// #T1750 Dark matter detection pinned against recent papers (arXiv ids; single headline values).
// 2105.00599 Baxter et al. 2021, Table 1: recommended v0 = 238 km/s, v_esc 544, rho 0.3, Earth orbital speed 29.8 (the older 220 / 232 is not theirs).
// 2406.17015 and 2410.02723: same halo (v0 238, v_Earth 254, v_esc 544); 2410.02723 uses xenon A about 131, m_A about 123.1 GeV (= 131.293 u x 0.9315 = 122.3 GeV: the paper rounds).
// 2303.14729 XENONnT: 1.09 t y, 3.3 to 60.5 keV, 200 GeV, best fit 3.22e-47 cm^2 gave 2.6 signal events after efficiencies; the tool's raw count must be larger, by an efficiency of 0.5 to 0.9.
import * as D from '../../src/lib/sci/dark-matter-detection.ts';

export default async (check) => {
  const B = D.SHM_BAXTER;
  check('2105.00599: Baxter halo values (238, 250.2 = 238 + 12.2, 544, 0.3)', B.v0 === 238 && B.vsun === 250.2 && B.vesc === 544 && B.rho === 0.3 && D.SHM.v0 === 220);
  // Earth speed in 2406.17015 is 254 km/s: Sun 250.2 plus the orbital part on average gives 250.2 at the yearly mean; March 22 value 254 lies within the +-14.6 swing
  check('2406.17015: Earth speed 254 km/s lies inside the tool\'s yearly range for the Baxter halo', D.earthSpeed(B, 152.5) > 254 && D.earthSpeed(B, 152.5 + 182.6) < 254);
  // eta(0) = <1/v> of the truncated Maxwell-Boltzmann boosted by 254 km/s, against a 2D quadrature (v0 238, v_esc 544): 3.44694e-3 s/km
  check('2406.17015: velocity integral <1/v> for v0 238, vE 254, vesc 544 is 3.4469e-3 s/km (quadrature)', Math.abs(D.eta(0, 254, 238, 544) / 3.4469369e-3 - 1) < 1e-4);
  const Xe = D.TARGETS[0].nuclei[0];
  const raw = D.rateInWindow(3.3, 60.5, { mchi: 200, sigma: 3.22e-47, halo: B, nucleus: Xe, vE: 254 }) * 1090 * 365.25;
  const eff = 2.6 / raw;
  check('2303.14729: raw expected count 3.74 for XENONnT best fit; paper 2.6 means efficiency 0.70', Math.abs(raw - 3.7388) < 0.01 && eff > 0.5 && eff < 0.9);
  check('kinematics: 200 GeV on xenon at 544 + 254 km/s can recoil up to 667 keV (2 mu^2 v^2 / m_N), far above the 60.5 keV window of 2303.14729', Math.abs(D.erMax(798, 200, Xe) - 667.36) < 0.05);
};
