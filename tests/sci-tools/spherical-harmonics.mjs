// Spherical harmonics pinned to the CMB dipole used in recent dipole papers: Planck 2020 direction (l, b) = (264.021, 48.253) deg, quoted in
// Bashir, Chingangbam and Appleby (2025), arXiv:2511.00822, and Mittal, Oayda and Lewis (2024), arXiv:2311.14938.
// In equatorial coordinates this is RA 167.942, Dec -6.944 deg (Hipparcos galactic-to-equatorial matrix, independent numpy calculation).
import * as S from '../../src/lib/sci/spherical-harmonics.ts';

export default async (check) => {
  const D2R = Math.PI / 180, l = 264.021 * D2R, b = 48.253 * D2R, nv = [Math.cos(b) * Math.cos(l), Math.cos(b) * Math.sin(l), Math.sin(b)], D = 0.0072;
  const f = (th, ph) => D * (Math.sin(th) * Math.cos(ph) * nv[0] + Math.sin(th) * Math.sin(ph) * nv[1] + Math.cos(th) * nv[2]);
  const lmax = 8, a = S.analysis(S.sampleFunction(f, lmax), lmax);
  const norm = Math.sqrt(a.re[S.idx(1, 0)] ** 2 + 2 * (a.re[S.idx(1, 1)] ** 2 + a.im[S.idx(1, 1)] ** 2));
  check('spherical-harmonics: a dipole of amplitude D has dipole power sqrt(sum |a1m|^2) = D sqrt(4 pi / 3)', Math.abs(norm - D * Math.sqrt((4 * Math.PI) / 3)) < 1e-9);
  const r = S.rotateAlm(a, -2.9171523875248595, 1.0973190439627298, 0.9960258938391642); // Euler angles of the galactic to equatorial matrix
  let best = -9, bt = 0, bp = 0; for (let t = 0; t <= 180; t += 0.25) for (let p = 0; p < 360; p += 0.25) { const v = S.evalAt(r, t * D2R, p * D2R); if (v > best) { best = v; bt = t; bp = p; } }
  check('spherical-harmonics: rotating the CMB dipole from galactic to equatorial puts the maximum at RA 167.94, Dec -6.94 (grid 0.25 deg) with the amplitude unchanged', Math.abs(bp - 167.942) <= 0.26 && Math.abs(90 - bt + 6.944) <= 0.26 && Math.abs(best - D) < 1e-6);
};
