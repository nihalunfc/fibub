// black-hole-imager paper test (builder 13b, 2026-12-08). Fixed: shadowEdgesEdgeOn(1) returned left = +2 (now -2, so the width is 9 M).
// EHT Collaboration, Sgr A* Paper I (arXiv 2311.08680, ApJL 930 L12): theta_g = 5.125 +- 0.009 +- 0.020 uas (VLTI mass 4.297e6 Msun, 8277 pc), 4.92 +- 0.03 uas (Keck, 3.951e6 Msun, 7935 pc).
// Ladino, Romero-Figueroa and Quevedo (2026), arXiv 2604.01521: edge-on extreme Kerr shadow spans 9 M horizontally; Schwarzschild R_sh = 3 sqrt(3) M.
import { thetaGMuas, shadowEdgesEdgeOn, shadowCurve } from '../../src/lib/sci/black-hole-imager.ts';

export default async (check, h) => {
  h.near('Sgr A* theta_g (VLTI) = 5.125 uas', thetaGMuas(4.297e6, 8.277, 'kpc'), 5.125, 0.003);
  h.near('Sgr A* theta_g (Keck) = 4.92 uas', thetaGMuas(3.951e6, 7.935, 'kpc'), 4.92, 0.01);
  h.near('Schwarzschild shadow diameter 6 sqrt 3 theta_g is about 10.39 theta_g', 6 * Math.sqrt(3), 10.3923, 1e-4);
  const e = shadowEdgesEdgeOn(1);
  h.near('extreme Kerr, edge-on: horizontal width 9 M', e.right - e.left, 9, 1e-6);
  const c = shadowCurve(1, 89.99, 4000);
  h.near('extreme Kerr, edge-on: vertical half-height 3 sqrt 3 M', Math.max(...c.map((p) => p[1])), 3 * Math.sqrt(3), 1e-3);
  check('Kerr shadow at 46 degrees is smaller than Schwarzschild (area-equivalent radius 4.866 M for a = 1)', (() => { const k = shadowCurve(1, 46, 2000); let A = 0; for (let i = 0; i < k.length - 1; i++) A += k[i][0] * k[i + 1][1] - k[i + 1][0] * k[i][1]; return Math.abs(Math.sqrt(Math.abs(A) / 2 / Math.PI) - 4.866) < 0.002; })());
};
