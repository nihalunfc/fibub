// #T1663 Mie scattering, pinned to a recent paper:
//  - Sotelo-Lopez et al. (2025), Photonics 12(4): 314, doi 10.3390/photonics12040314 (CC BY 4.0): gold spheres of
//    87.5, 146.7 and 315.4 nm SEM mean diameter in a medium of index 1.33, illuminated at 460, 520 and 620 nm, with
//    the Mie series truncated at "the first five terms". The partial sums below say what that truncation costs.
//  (The full series itself is pinned against miepython in tests/research2/mie-scattering.mjs.)
import * as M from '../../src/lib/sci/mie-scattering.ts';

const GOLD = '400 1.53 1.88\n450 1.38 1.91\n500 0.97 1.87\n520 0.65 2.12\n550 0.43 2.45\n600 0.26 2.90\n633 0.18 3.40\n700 0.15 4.00\n800 0.15 4.90\n900 0.17 5.60';

export default async (check, h) => {
  const T = M.parseNK(GOLD);
  check('mie: the built-in gold n,k table parses', typeof T !== 'string');
  const NMED = 1.33, xOf = (d, lam) => (2 * Math.PI * (d / 2) * NMED) / lam;
  const partial = (r, K) => { let qe = 0, qs = 0; const N = Math.min(K, r.nmax);
    for (let n = 1; n <= N; n++) { const w = 2 * n + 1, ar = r.are[n - 1], ai = r.aim[n - 1], br = r.bre[n - 1], bi = r.bim[n - 1]; qe += w * (ar + br); qs += w * (ar * ar + ai * ai + br * br + bi * bi); }
    const f = 2 / (r.x * r.x); return { qext: qe * f, qsca: qs * f }; };
  const orderQsca = (r, n) => { const w = 2 * n + 1, ar = r.are[n - 1], ai = r.aim[n - 1], br = r.bre[n - 1], bi = r.bim[n - 1]; return (2 / (r.x * r.x)) * w * (ar * ar + ai * ai + br * br + bi * bi); };

  // The paper's worst case: the 315.4 nm sphere at 460 nm.
  const rBig = M.mie(M.relative(M.atLambda(T, 460), NMED), xOf(315.4, 460));
  h.rel('mie paper: size parameter of the 315.4 nm sphere at 460 nm in n = 1.33 is 2.8649', rBig.x, 2.8649, 1e-4);
  check(`mie paper: Wiscombe asks for ${M.termCount(rBig.x)} terms there (the paper keeps 5)`, M.termCount(rBig.x) === 10);
  const p5 = partial(rBig, 5);
  h.rel('mie paper: five terms give Qext within 0.1 % of the full series', p5.qext / rBig.qext, 1, 1e-3);
  h.rel('mie paper: and Qsca within one part in 100,000', p5.qsca / rBig.qsca, 1, 1e-5);
  check('mie paper: one term alone is NOT enough there (under 60 % of Qext)', partial(rBig, 1).qext / rBig.qext < 0.6);
  { let ok = true; for (let K = 2; K <= rBig.nmax; K++) if (partial(rBig, K).qsca < partial(rBig, K - 1).qsca - 1e-15) ok = false;
    check('mie paper: the Qsca partial sums rise monotonically onto the full value', ok); }

  // The dipole share across the paper's three sizes, at its middle wavelength.
  const rSmall = M.mie(M.relative(M.atLambda(T, 520), NMED), xOf(87.5, 520));
  const rMid = M.mie(M.relative(M.atLambda(T, 520), NMED), xOf(315.4, 520));
  check(`mie paper: the 87.5 nm sphere is dipole-only at 520 nm (${((100 * orderQsca(rSmall, 1)) / rSmall.qsca).toFixed(2)} % of Qsca)`, (orderQsca(rSmall, 1) / rSmall.qsca) > 0.99);
  check(`mie paper: the 315.4 nm sphere is not (${((100 * orderQsca(rMid, 1)) / rMid.qsca).toFixed(2)} % of Qsca)`, (orderQsca(rMid, 1) / rMid.qsca) < 0.4);
  h.rel('mie paper: Qext of the 87.5 nm sphere at 520 nm is 4.7076', rSmall.qext, 4.7076, 1e-4);
  h.rel('mie paper: Qext of the 315.4 nm sphere at 520 nm is 3.6347', rMid.qext, 3.6347, 1e-4);
};
