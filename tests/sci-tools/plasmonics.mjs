// #T2041 Plasmonics, pinned to a recent paper: Tene et al. (2025), "Advanced SPR-Based Biosensors for Potential Use in Cancer Detection: A Theoretical Approach",
// Sensors 25, 2685 (doi 10.3390/s25092685, MDPI open access): Kretschmann set-up with a BK7 prism (n = 1.5151), silver n = 0.056253 + 4.2760i at 633 nm, 55 nm film,
// sensing medium 1.349: resonance angle 69.76 deg; shift from the PBS reference (1.335) 1.70 deg; 55 nm is the optimum silver thickness.
import { sprDip, bestThickness } from '../../src/lib/sci/plasmonics.ts';

export default async (check) => {
  const n = 0.056253, k = 4.276, eps = [n * n - k * k, 2 * n * k];
  const c = { geometry: 'kretschmann', nPrism: 1.5151, metal: eps, thickness: 55, gap: 0, nSample: 1.335 };
  const a = sprDip(c, 633), b = sprDip({ ...c, nSample: 1.349 }, 633, a.angle - 3);
  check(`plasmonics: resonance angle at n = 1.349 is ${b.angle.toFixed(3)} deg (paper: 69.76)`, Math.abs(b.angle - 69.76) < 0.005);
  check(`plasmonics: angle shift for 1.335 to 1.349 is ${(b.angle - a.angle).toFixed(3)} deg (paper: 1.70)`, Math.abs(b.angle - a.angle - 1.7) < 0.01);
  const best = bestThickness(c, 633, 30, 80, 1).reduce((x, y) => (y.rmin < x.rmin ? y : x));
  check(`plasmonics: deepest dip at ${best.d} nm of silver (paper: 55 nm)`, best.d === 55);
};
