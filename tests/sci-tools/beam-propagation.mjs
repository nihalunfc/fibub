// Pinned headline values from recent papers (see /mnt/project-files/fibub/ideas/paper-tests/beam-propagation.md).
import * as B from '../../src/lib/sci/beam-propagation.ts';
export default async (check) => {
  // arXiv 2310.09402 (2023): M^2 of a Laguerre-Gauss mode is |l| + 2p + 1
  const n = 256, L = 16e-3, w0 = 1e-3, lam = 633e-9; let ok = true;
  for (const [p, l] of [[0, 0], [0, 1], [1, 0], [0, 2], [1, 1]]) { const r = B.m2Fit(B.makeSource(n, L / n, lam, { type: 'lg', p, l, w0 }), 2 * Math.PI * w0 * w0 / lam); if (Math.abs(r.x.m2 - (Math.abs(l) + 2 * p + 1)) > 0.03) ok = false; }
  check('beam: LG mode M^2 = |l| + 2p + 1 (arXiv 2310.09402)', ok);
  // arXiv 2408.10950 (2024): 25 um Ronchi grating at 632.8 nm images itself at z_T = 1.977 mm (measured 1.97 +/- 0.08 mm)
  { const nn = 256, p = 25e-6, lm = 632.8e-9, dx = (16 * p) / nn, f = B.makeSource(nn, dx, lm, { type: 'plane' }); B.applyElement(f, { type: 'grating', pitch: p, duty: 0.5, kind: 'amplitude' }); const I0 = B.intensity(f); let best = [1e9, 0];
    for (let k = 0; k <= 40; k++) { const z = 1.977e-3 * (0.94 + 0.12 * k / 40), I = B.intensity(B.propagate(f, { type: 'propagate', method: 'as', z }).field); let e = 0; for (let i = 0; i < I.length; i++) e += (I[i] - I0[i]) ** 2; if (e < best[0]) best = [e, z]; }
    check('beam: Ronchi grating self-image distance within 1 % of 1.977 mm (arXiv 2408.10950)', Math.abs(best[1] / 1.977e-3 - 1) < 0.01); }
};
