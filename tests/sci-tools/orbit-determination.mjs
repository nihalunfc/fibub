// Orbit determination pinned to published orbit solutions (conversions between elements and state vectors; one headline value per paper):
//  - Seligman et al. (2025), arXiv:2507.02757, 3I/ATLAS Table 1 (epoch 2025 July 3): q 1.3558541 au, e 6.1329072, i 175.11239, Om 322.14485, w 128.01038, Tp MJD 60977.51085
//    -> hyperbolic excess speed "about 58 km/s" (abstract); the tool gives 57.95 km/s.
//  - Minimoon 2024 PT5 discovery paper (arXiv:2411.08029, Table 1): a 1.0121184340, e 0.021315140, M 330.225693 at JD 2460607.5, Tp 2460638.2598770 -> M = n (epoch - Tp), q 0.9905449810, Q 1.0336918860.
//  - Fenucci et al. (2025), arXiv:2502.13222, Kamo`oalewa Table 3: a 1.0012152878, e 0.1039432071 -> P = a^1.5 yr.
import * as O from '../../src/lib/sci/orbit-determination.ts';

export default async (check) => {
  const KMS = 149597870.7 / 86400;
  const q = 1.3558541, e = 6.1329072, a = -q / (e - 1), n = (Math.sqrt(O.MU / Math.abs(a) ** 3) * 180) / Math.PI;
  const el = { a, e, i: 175.11239, Om: 322.14485, w: 128.01038, M: n * (60859 - 60977.51085) };
  const back = O.stateToElements(...Object.values(O.elementsToState(el)));
  check('orbit-determination: 3I/ATLAS (arXiv 2507.02757) elements survive element -> state -> element (q, e, i, Om, w)', Math.abs(back.q - q) < 1e-9 && Math.abs(back.e - e) < 1e-9 && Math.abs(back.i - el.i) < 1e-8 && Math.abs(back.Om - el.Om) < 1e-8 && Math.abs(back.w - el.w) < 1e-8);
  check('orbit-determination: 3I/ATLAS hyperbolic excess speed is 57.95 km/s, the "about 58 km/s" of the paper', Math.abs(Math.sqrt(O.MU / Math.abs(a)) * KMS - 58) < 0.1);
  const pt = { a: 1.012118434, e: 0.02131514, i: 1.516738, Om: 304.494733, w: 117.54969, M: 330.225693 }, b2 = O.stateToElements(...Object.values(O.elementsToState(pt)));
  check('orbit-determination: 2024 PT5 (arXiv 2411.08029) perihelion 0.9905449810 and aphelion 1.0336918860 au from a and e', Math.abs(b2.q - 0.990544981) < 2e-8 && Math.abs(b2.Q - 1.033691886) < 2e-8);
  const Mtp = ((((0.9856076686 / pt.a ** 1.5) * (2460607.5 - 2460638.259877)) % 360) + 360) % 360;
  check('orbit-determination: 2024 PT5 mean anomaly at the epoch equals n (epoch - Tp) = 330.225693 deg', Math.abs(Mtp - pt.M) < 2e-5 && Math.abs(b2.n - 0.9856076686 / pt.a ** 1.5) < 1e-6);
  check('orbit-determination: Kamo`oalewa (arXiv 2502.13222) period equals a^1.5 years (Kepler III)', Math.abs(O.stateToElements(...Object.values(O.elementsToState({ a: 1.0012152878, e: 0.1039432071, i: 7.7759449225, Om: 66.4282867103, w: 307.0011207190, M: 253.7415024247 }))).P - 1.0012152878 ** 1.5 * (365.256898 / 365.25)) < 2e-5);
};
