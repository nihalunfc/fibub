// Paper checks for src/lib/sci/fisher-forecast.ts (tested 2026-12-08, paper-tests/fisher-forecast.md).
import * as F from '../../src/lib/sci/fisher-forecast.ts';
export default async (check) => {
  // Redshift-drift velocity, Delta v = k h (1 - E/(1+z)); relative errors 1 % to 10 % on z = 0.1..1.0, priors on h, Omega_m, w0, Omega_k.
  // Marginalised errors printed in Tables 1, 2 and 4 of arXiv 2412.07532 (v1).
  const f = 'h*(1-sqrt(ok*(1+x)^2+om*(1+x)^3+(1-om-ok)*(1+x)^(3*(1+w)))/(1+x))', names = ['h', 'om', 'w', 'ok'];
  const zs = [...Array(10)].map((_, i) => 0.1 + 0.1 * i), m = F.makeModel(f, names, 'x');
  const run = (th0, keep, pri) => {
    const sig = zs.map((z, i) => (0.01 + 0.09 * i / 9) * Math.abs(m(z, th0)));
    const J = F.jacobian((th) => zs.map((z) => m(z, th)), th0, 1e-4, 'central', 1e-4);
    return F.errors(F.subMatrix(F.addPriors(F.fisherFromJacobian(J, sig), pri), keep)).marg.map((v) => +v.toFixed(3));
  };
  const same = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1.5e-3);
  check('ff: redshift drift Table 1 (h, Om, w0 free): 0.088 0.009 0.064 (arXiv 2412.07532)', same(run([0.7, 0.3, -1, 0], [0, 1, 2], [0.1, 0.05, 0.15, 0.2]), [0.088, 0.009, 0.064]));
  check('ff: Table 2 (Omega_k free, flat): 0.091 0.037 0.075 0.109', same(run([0.7, 0.3, -1, 0], [0, 1, 2, 3], [0.1, 0.05, 0.15, 0.2]), [0.091, 0.037, 0.075, 0.109]));
  check('ff: Table 4 (closed, Omega_k = -0.1): 0.092 0.038 0.072 0.113', same(run([0.7, 0.3, -1, -0.1], [0, 1, 2, 3], [0.1, 0.05, 0.15, 0.2]), [0.092, 0.038, 0.072, 0.113]));
  // ANDES 20-year drift, 30 quasars at z = 2..4.5 (arXiv 2305.01446), CPL freezing fiducial (w0, wa) = (-0.9, 0.3): sigma = 0.048 0.021 0.096 0.349 for h, Om, w0, wa.
  const c = 2.99792458e10, k = c * 100e5 / 3.0856775814913673e24 * 20 * 3.15576e7;
  const g = F.makeModel(`${k}*h*(1-sqrt(om*(1+x)^3+(1-om)*(1+x)^(3*(1+w0+wa))*exp(-3*wa*x/(1+x)))/(1+x))`, ['h', 'om', 'w0', 'wa'], 'x');
  const zq = [2, 2.5, 3, 3.5, 4.5], sv = zq.map((z) => 1.35 * (3000 / 2370) ** -1 * (6 / 30) ** -0.5 * ((1 + z) / 5) ** (-(z <= 4 ? 1.7 : 0.9)));
  const J = F.jacobian((th) => zq.map((z) => g(z, th)), [0.7, 0.3, -0.9, 0.3], 1e-4);
  const e = F.errors(F.addPriors(F.fisherFromJacobian(J, sv), [0.05, 0.03, 0.1, 0.4])).marg.map((v) => +v.toFixed(3));
  check('ff: ANDES drift, freezing CPL, drift only: 0.048 0.021 0.096 0.349 (arXiv 2305.01446)', same(e, [0.048, 0.021, 0.096, 0.349]));
};
