// #T1325 SDE simulator, pinned to closed forms. Written with the article on Ding (2023), "The Practicality of
// Vasicek Model in China's Financial Market", SHS Web of Conferences 163: 01016, doi:10.1051/shsconf/202316301016
// (CC BY 4.0), whose demonstration settings are r0 = 0.05, mu = 0.15, sigma = 0.05, T = 10, N = 200 and
// theta = 0.004, 0.04, 0.4.
//   OU:    mean = mu + (x0 - mu) e^(-theta t),  var = (sigma^2/2theta)(1 - e^(-2 theta t)) -> sigma^2/2theta
//   theta -> 0 must give back the Brownian variance sigma^2 t.
//   With a CONSTANT noise term, b' = 0, so the Milstein correction (1/2) b b' (dW^2 - dt) is identically zero and
//   Milstein must return bitwise the same paths as Euler-Maruyama.
import * as S from '../../src/lib/sci/sde-simulator.ts';

export default async (check, h) => {
  const R0 = 0.05, MU = 0.15, SIG = 0.05, T = 10, N = 200;

  // the OU closed form, at the paper's three reversion speeds
  for (const th of [0.004, 0.04, 0.4]) {
    const m = S.ouMoments(R0, th, MU, SIG, T);
    h.rel(`sde-simulator: OU mean at theta = ${th} is mu + (x0 - mu) exp(-theta T)`, m.mean, MU + (R0 - MU) * Math.exp(-th * T), 1e-12);
    h.rel(`sde-simulator: OU variance at theta = ${th} is (sigma^2/2theta)(1 - exp(-2 theta T))`, m.variance, ((SIG * SIG) / (2 * th)) * (1 - Math.exp(-2 * th * T)), 1e-12);
    h.rel(`sde-simulator: OU variance at theta = ${th} tends to sigma^2/(2 theta)`, S.ouMoments(R0, th, MU, SIG, 4000 / th).variance, (SIG * SIG) / (2 * th), 1e-9);
  }
  h.rel('sde-simulator: OU with theta = 0 gives the Brownian variance sigma^2 t', S.ouMoments(R0, 0, MU, SIG, T).variance, SIG * SIG * T, 1e-12);
  h.rel('sde-simulator: the OU variance at a tiny theta is within 1 % of sigma^2 t', S.ouMoments(R0, 1e-5, MU, SIG, T).variance, SIG * SIG * T, 0.01);

  // the other closed forms against their own definitions
  const bm = S.bmMoments(1, 0.3, 0.7, 2);
  h.rel('sde-simulator: Brownian mean is x0 + mu t', bm.mean, 1 + 0.6, 1e-12);
  h.rel('sde-simulator: Brownian variance is sigma^2 t', bm.variance, 0.49 * 2, 1e-12);
  const gb = S.gbmMoments(2, 0.1, 0.4, 3);
  h.rel('sde-simulator: geometric Brownian mean is x0 exp(mu t)', gb.mean, 2 * Math.exp(0.3), 1e-12);
  h.rel('sde-simulator: geometric Brownian variance is x0^2 exp(2 mu t)(exp(sigma^2 t) - 1)', gb.variance, 4 * Math.exp(0.6) * (Math.exp(0.16 * 3) - 1), 1e-12);
  h.rel('sde-simulator: CIR mean is theta + (x0 - theta) exp(-kappa t), the same shape as OU', S.cirMoments(0.2, 2, 1, 0.5, 4).mean, 1 + (0.2 - 1) * Math.exp(-8), 1e-12);

  // constant noise: Milstein IS Euler-Maruyama, bit for bit
  const a = (t, x) => 0.4 * (MU - x), b = () => SIG;
  const se = S.simulate(a, b, R0, T, N, 4000, 'em', 11, 20), sm = S.simulate(a, b, R0, T, N, 4000, 'milstein', 11, 20);
  let worst = 0;
  for (let k = 0; k < se.X.length; k++) for (let i = 0; i < se.paths; i++) worst = Math.max(worst, Math.abs(se.X[k][i] - sm.X[k][i]));
  check('sde-simulator: with a constant noise term, Milstein returns bitwise the same paths as Euler-Maruyama (the b b-prime correction is identically zero)', worst === 0);
  // and with state-dependent noise it does not
  const sg1 = S.simulate((t, x) => 0.1 * x, (t, x) => 0.4 * x, 1, 1, 50, 200, 'em', 5, 10);
  const sg2 = S.simulate((t, x) => 0.1 * x, (t, x) => 0.4 * x, 1, 1, 50, 200, 'milstein', 5, 10);
  let diff = 0;
  for (let i = 0; i < sg1.paths; i++) diff = Math.max(diff, Math.abs(sg1.X[sg1.X.length - 1][i] - sg2.X[sg2.X.length - 1][i]));
  check(`sde-simulator: with noise proportional to x the two schemes do differ (largest gap ${diff.toExponential(2)})`, diff > 1e-6);

  // the simulated mean must agree with the closed form within four standard errors
  const last = se.X[se.X.length - 1], q = S.meanVar(last), ex = S.ouMoments(R0, 0.4, MU, SIG, T), sem = Math.sqrt(q.variance / q.n);
  check(`sde-simulator: 4000 simulated paths give a mean of ${q.mean.toFixed(5)} against the exact ${ex.mean.toFixed(5)}, inside four standard errors`, Math.abs(q.mean - ex.mean) < 4 * sem);

  // the Fokker-Planck solver: mass conserved, and the exact OU mean recovered
  const fp = S.fokkerPlanck(a, b, R0, 1e-4, -1.2, 1.5, 400, T, 20, 8);
  h.near('sde-simulator: the Fokker-Planck solver conserves total probability', fp.mass[fp.mass.length - 1], 1, 1e-9);
  const dm = S.densityMoments(fp.x, fp.p[fp.p.length - 1]);
  h.near('sde-simulator: the Fokker-Planck density has the exact OU mean at t = 10', dm.mean, ex.mean, 1e-5);
  h.rel('sde-simulator: the Fokker-Planck density has the exact OU standard deviation to 1 %', Math.sqrt(dm.variance), Math.sqrt(ex.variance), 0.01);

  // strong convergence orders on geometric Brownian motion
  const sc = S.strongConvergence(0.1, 0.6, 1, 1, [8, 16, 32, 64, 128], 400, 3);
  h.near(`sde-simulator: Euler-Maruyama strong order near 1/2 (measured ${sc.emOrder.toFixed(3)})`, sc.emOrder, 0.5, 0.15);
  h.near(`sde-simulator: Milstein strong order near 1 (measured ${sc.milOrder.toFixed(3)})`, sc.milOrder, 1, 0.2);
};
