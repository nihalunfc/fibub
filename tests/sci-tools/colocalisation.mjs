// #T1349 Colocalisation: Pearson, Spearman, Manders (plain and Costes-thresholded), Li's ICQ and the Costes thresholds
// checked against numpy/scipy (np.corrcoef, scipy.stats.spearmanr, a brute-force threshold search) on a made-up pair of
// Gaussian blobs with LCG noise (the same generator is written in Python in the tests' notes).
import { analyse, pearson, spearman, ranks, icq, manders, costesThresholds, costesRandomisation, maskRect, maskEllipse, maskPolygon, subtractBg, modeLevel } from '../../src/lib/sci/colocalisation.ts';

export default async (check) => {
  const W = 64, H = 64; let x = 1;
  const rnd = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 2 ** 32; };
  const img = (f) => { const a = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) a[y * W + X] = Math.floor(f(X, y)) + Math.floor(rnd() * 31); return a; };
  const A = img((X, Y) => 20 + 120 * Math.exp(-((X - 26) ** 2 + (Y - 26) ** 2) / 200));
  const B = img((X, Y) => 15 + 100 * Math.exp(-((X - 32) ** 2 + (Y - 30) ** 2) / 200));
  const close = (a, b, tol) => Math.abs(a - b) <= tol;
  const r = analyse(A, B);
  check('colocalisation: Pearson r matches numpy (0.739786)', close(r.pearson, 0.739786307286267, 1e-6));
  check('colocalisation: Spearman rho matches scipy (0.549177)', close(r.spearman, 0.549177110321475, 1e-6));
  check("colocalisation: Li's ICQ matches (0.307861)", close(r.icq, 0.307861328125, 1e-9));
  check('colocalisation: regression slope and intercept match np.polyfit', close(r.slope, 0.6328213983134097, 1e-9) && close(r.intercept, 11.348396040448108, 1e-7));
  check('colocalisation: Costes thresholds match a brute-force search (T1 51, T2 43.62)', close(r.t1, 51, 0.05) && close(r.t2, 43.6223, 0.05));
  check('colocalisation: Manders M1 and M2 without thresholds are 1 (all pixels above 0)', r.m1 === 1 && r.m2 === 1);
  check('colocalisation: thresholded Manders tM1 0.52154 and tM2 0.50774', close(r.tm1, 0.5215407539032494, 1e-6) && close(r.tm2, 0.5077358830367229, 1e-6));
  check('colocalisation: Pearson above both thresholds 0.51628', close(r.pearsonAbove, 0.5162836120774735, 1e-6));
  const roi = maskRect(W, H, 10, 10, 50, 50);
  check('colocalisation: rectangle ROI holds 40 x 40 pixels', roi.reduce((s, v) => s + v, 0) === 1600);
  const rr = analyse(A, B, roi);
  check('colocalisation: ROI Pearson 0.62963 and Spearman 0.59700 match numpy/scipy', rr.n === 1600 && close(rr.pearson, 0.6296298512645292, 1e-6) && close(rr.spearman, 0.5970012551519762, 1e-6));
  // Edge cases
  check('colocalisation: identical channels give r = 1, rho = 1', close(pearson(A, A), 1, 1e-12) && close(spearman(A, A), 1, 1e-12));
  check('colocalisation: a flat channel gives NaN, not a wrong number', Number.isNaN(pearson(A, new Float32Array(W * H).fill(5))));
  check('colocalisation: ranks share the mean rank on ties', [...ranks([3, 1, 3, 2])].join() === '3.5,1,3.5,2');
  check('colocalisation: negative correlation has no Costes threshold', costesThresholds([1, 2, 3, 4, 5], [5, 4, 3, 2, 1]) === null);
  const mm = manders([0, 10, 10, 0], [5, 5, 0, 0]);
  check('colocalisation: Manders by hand: M1 = 10/20, M2 = 5/10', mm.m1 === 0.5 && mm.m2 === 0.5);
  check('colocalisation: ICQ of perfectly anti-correlated pixels is -0.5', icq([1, 2, 3, 4], [4, 3, 2, 1]) === -0.5);
  // Overlap with known fraction: disjoint blobs give M1 = M2 = 0 with thresholds at 0
  const d1 = new Float32Array([9, 9, 0, 0]), d2 = new Float32Array([0, 0, 9, 9]), mz = manders(d1, d2);
  check('colocalisation: no overlap gives M1 = M2 = 0', mz.m1 === 0 && mz.m2 === 0);
  // Randomisation
  const rd = costesRandomisation(A, B, W, H, 4, 100, null, 7), rd2 = costesRandomisation(A, B, W, H, 4, 100, null, 7);
  check('colocalisation: randomisation is repeatable with the same seed and the real r is the Pearson r', rd.p === rd2.p && close(rd.real, 0.739786307286267, 1e-6) && rd.n === 100);
  check('colocalisation: real r is far above shuffled blocks (P = 1, shuffled mean below 0.4)', rd.p === 1 && rd.mean < 0.4);
  const one = costesRandomisation(A, B, W, H, 64, 10, null, 3);
  check('colocalisation: one block covering the whole image shuffles nothing (P = 0)', one.p === 0 && close(one.mean, one.real, 1e-9));
  // Masks, background
  check('colocalisation: ellipse and polygon masks have about the right area', Math.abs(maskEllipse(100, 100, 0, 0, 100, 100).reduce((s, v) => s + v, 0) - Math.PI * 2500) < 60 && maskPolygon(20, 20, [[2, 2], [12, 2], [12, 12], [2, 12]]).reduce((s, v) => s + v, 0) === 100);
  check('colocalisation: background subtraction floors at zero; mode finds the common level', subtractBg([5, 20], 10).join() === '0,10' && modeLevel([3, 3, 7, 9, 3]) === 3);
};
