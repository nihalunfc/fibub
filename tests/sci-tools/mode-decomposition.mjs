// #T1639 Mode decomposition (POD, SVD, DMD), pinned against a published correlation matrix (checked 2026-12-08).
// Bourjila et al. (2024), BIO Web of Conferences 109, 01017, doi:10.1051/bioconf/202410901017 (CC BY 4.0).
// The 13 variables its loading table lists (Na, K, Mg, Ca, NH4, Cl, SO4, HCO3, NO3, NO2, PO4, SiO2, EC), taken from
// the lower triangle printed in its Table 2, give a matrix whose trace is exactly 13 but whose smallest eigenvalue is
// -0.0098, so it is not positive semi-definite and cannot be any real data set's correlation matrix. Leading
// eigenvalue 5.2236; the four leading ones sum to 10.5882 against the 10.55 the paper's own eigenvalue column sums to.
// A rank-4 reconstruction of the standardised data would still leave 43.07 % of its Frobenius norm.
// The check on the negative eigenvalue is deliberate: it fails if the eigen solver ever starts clipping negatives.
import { eig, svd, podError } from '../../src/lib/sci/mode-decomposition.ts';

export default async (check, h) => {
  const LOWER = [
    [1], [0.79, 1], [0.84, 0.56, 1], [0.49, 0.2, 0.74, 1], [0.14, 0.24, 0.23, 0.18, 1],
    [0.99, 0.77, 0.85, 0.5, 0.16, 1], [0.38, 0.14, 0.69, 0.92, 0.2, 0.36, 1],
    [0.19, 0.02, 0.26, -0.01, -0.09, 0.14, 0.02, 1], [0.21, 0.18, 0.04, -0.15, 0.03, 0.19, -0.16, 0.12, 1],
    [0.26, 0.17, 0.11, -0.14, -0.05, 0.24, -0.12, 0.19, 0.33, 1],
    [0.18, 0.25, -0.06, -0.29, -0.03, 0.16, -0.36, 0.16, 0.61, 0.03, 1],
    [0.18, 0.22, -0.08, -0.26, -0.04, 0.16, -0.37, 0.14, 0.6, 0.05, 0.95, 1],
    [0.99, 0.75, 0.91, 0.6, 0.18, 0.99, 0.49, 0.19, 0.19, 0.15, 0.12, 0.12, 1],
  ];
  const p = 13, R = Array.from({ length: p }, () => new Array(p).fill(0));
  for (let i = 0; i < p; i++) for (let j = 0; j <= i; j++) { R[i][j] = LOWER[i][j]; R[j][i] = LOWER[i][j]; }

  const lam = eig(R).values.map((z) => z.re).sort((a, b) => b - a);
  check('mode-decomposition: the eigen solver returns 13 real eigenvalues for a symmetric 13 x 13 matrix', lam.length === 13 && eig(R).values.every((z) => Math.abs(z.im) < 1e-9));
  h.near('mode-decomposition (BIO 109 01017, 2024): the correlation sub-matrix has trace exactly 13', lam.reduce((a, b) => a + b, 0), 13, 1e-9);
  h.near('mode-decomposition: leading eigenvalue 5.2236', lam[0], 5.2236, 5e-5);
  h.near('mode-decomposition: second eigenvalue 3.0654 (the paper\'s share implies 3.0173)', lam[1], 3.0654, 5e-5);
  h.near('mode-decomposition: the four leading eigenvalues sum to 10.5882', lam.slice(0, 4).reduce((a, b) => a + b, 0), 10.5882, 5e-5);
  h.near('mode-decomposition: smallest eigenvalue -0.0098, so the printed matrix is not positive semi-definite', lam[12], -0.0098, 5e-5);
  check('mode-decomposition: exactly one eigenvalue is below zero', lam.filter((v) => v < 0).length === 1);

  // Singular values are magnitudes, so the negative eigenvalue hides at 0.0098 and is not the smallest.
  const S = svd(R).S;
  h.near('mode-decomposition: largest singular value equals the largest eigenvalue', S[0], 5.2236, 5e-5);
  h.near('mode-decomposition: smallest singular value 0.0021, with 0.0098 above it', S[12], 0.0021, 5e-5);
  h.near('mode-decomposition: the twelfth singular value is the magnitude of the negative eigenvalue', S[11], 0.0098, 5e-5);

  // Rank-4 reconstruction error on the standardised data (positive part of the spectrum only).
  h.rel('mode-decomposition: rank-4 POD error on this spectrum is 43.14 %', podError(lam.filter((v) => v > 0).map(Math.sqrt), 4), 0.431436, 1e-4);

  // The printed rotated loadings: communalities below 1, and column sums of squares in order.
  const LOADINGS = [[0.98, 0.02, 0.09, -0.02], [0.97, 0.12, 0.04, -0.04], [0.96, 0.1, 0.04, 0], [0.92, -0.24, 0.13, -0.06], [0.78, 0.29, -0.15, 0.19], [0.63, -0.56, 0.28, 0.1], [0.13, 0.91, 0.07, -0.05], [0.12, 0.9, 0.1, -0.05], [0.13, 0.67, 0.57, 0.03], [0.54, -0.64, 0.26, 0.1], [0.05, 0.05, 0.87, -0.08], [0.22, 0.1, -0.03, -0.78], [0.25, -0.02, -0.1, 0.68]];
  check('mode-decomposition: every printed communality is below 1, as a rotated loading row must be', LOADINGS.every((v) => v.reduce((s, x) => s + x * x, 0) < 1));
  const colSS = [0, 1, 2, 3].map((k) => LOADINGS.reduce((s, v) => s + v[k] * v[k], 0));
  h.near('mode-decomposition: the rotated loadings\' total sum of squares is 10.5665, close to the unrotated 10.5882', colSS.reduce((a, b) => a + b, 0), 10.5665, 5e-4);
  check('mode-decomposition: the rotated column sums of squares fall in order', colSS.every((v, k) => k === 0 || v < colSS[k - 1]));
};
