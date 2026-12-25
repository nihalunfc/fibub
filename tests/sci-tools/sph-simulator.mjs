// #T1825 SPH simulator, pinned to recent papers on weakly compressible SPH dam breaks:
//  - Ren, Lin, Zhang and Hu (2023), arXiv:2304.14865: smoothing length h = 1.3 dp with cutoff 2.6 dp, sound speed c0 = 10 U_max.
//  - Zhang, Adams and Hu (2024), arXiv:2406.02576, Sec. 5.5: dam break with U_max estimated as 2 sqrt(g H), rho0 = 1000, g = 9.8-9.81, h = 1.3 dx, Wendland C2 or spline kernels.
import * as S from '../../src/lib/sci/sph-simulator.ts';
export default async (check) => {
  const db = new S.DamBreak({ nw: 10, heightRatio: 2, tankRatio: 4, alpha: 0.1, kernel: 'wendland' });
  check(`sph-simulator: h / dp = ${(db.h / db.dp).toFixed(2)} and cutoff ${(db.k.kappa * db.h / db.dp).toFixed(2)} dp for Wendland C2 (papers: 1.3 and 2.6 dp)`, Math.abs(db.h / db.dp - 1.3) < 1e-12 && Math.abs(db.k.kappa * db.h / db.dp - 2.6) < 1e-12);
  check(`sph-simulator: sound speed ${db.c0.toFixed(2)} m/s = 10 x 2 sqrt(gH) = ${(20 * Math.sqrt(db.g * db.H)).toFixed(2)} (papers: c0 = 10 U_max, U_max = 2 sqrt(gH))`, Math.abs(db.c0 - 20 * Math.sqrt(db.g * db.H)) < 1e-9);
  check('sph-simulator: rho0 = 1000 kg/m3 and g = 9.81 m/s2', db.rho0 === 1000 && db.g === 9.81);
};
