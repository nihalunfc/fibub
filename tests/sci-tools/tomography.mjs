// #T1830 CT reconstruction, pinned to a recent paper:
//  - arXiv:2607.17298 (regularised low-dose parallel-beam CT), Sec. 3.1 and Table 1: FBP of the modified Shepp-Logan phantom, 256 x 256, 256 detector bins,
//    60 views over 180 degrees under noise gives RMSE 0.0800 +- 0.010 and PSNR 21.99 +- 1.06 dB (mean over seven noise scenarios).
import * as T from '../../src/lib/sci/tomography.ts';
export default async (check) => {
  const n = 256, nd = T.detectorSize(n), ph = T.rasterise(T.PHANTOMS.shepp, n), a = T.makeAngles(60, 180), s = T.addNoise(T.forward(ph, n, a, nd), 5e4, 1), r = T.fbp(s, n, a, nd, 'ramp');
  const e = T.rmse(ph, r), p = T.psnr(ph, r);
  check(`tomography: FBP, 60 views, 5e4 photons: RMSE ${e.toFixed(4)} (paper 0.0800 +- 0.010), PSNR ${p.toFixed(2)} dB (paper 21.99 +- 1.06)`, Math.abs(e - 0.08) < 0.01 && Math.abs(p - 21.99) < 1.06);
};
