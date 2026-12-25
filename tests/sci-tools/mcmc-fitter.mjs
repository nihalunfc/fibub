// MCMC fitter against published fits (paper tests, 2026-12). Single values only.
// Niu, Chen, He, Zhang & Zhang (2025), "Comparative Analysis of EMCEE, Gaussian Process, and Masked Autoregressive Flow in
//   Constraining the Hubble Constant Using Cosmic Chronometers Dataset", arXiv:2502.11625: 33 H(z) points (z, H, sigma in the
//   paper's table), flat LCDM H0 sqrt(Om (1+z)^3 + 1 - Om), emcee: H0 = 67.75 +3.05 -3.12 km/s/Mpc.
// Dixit, Yadav, Pradhan & Barak (2025), arXiv:2510.21875, power-law H0 (1+z)^g on the same kind of OHD set: H0 = 61.9, and
//   g = (3-alpha-lambda-1.5 eta)/(2-alpha) = 1.016 from their alpha, lambda, eta.
import * as M from '../../src/lib/sci/mcmc-fitter.ts';

const CC = `0.07 69 19.6;0.09 69 12;0.12 68.6 26.2;0.17 83 8;0.1791 75 4;0.1993 75 5;0.2 72.9 29.6;0.27 77 14;0.28 88.8 36.6;0.3519 83 14;0.382 83 13.5;0.4 95 17;0.4004 77 10.2;0.4247 87.1 11.2;0.4497 92.8 12.9;0.47 89 49.6;0.4783 80.9 9;0.48 97 62;0.5929 104 13;0.6797 92 8;0.7812 105 12;0.8 113.1 25.22;0.8754 125 17;0.88 90 40;0.9 117 23;1.037 154 20;1.26 135 65;1.3 168 17;1.363 160 33.6;1.43 177 18;1.53 140 14;1.75 202 40;1.965 186.5 50.4`.split(';').map((l) => l.split(' ').map(Number));

export default async (check) => {
  const near = (a, b, t) => Math.abs(a - b) <= t;
  const x = CC.map((r) => r[0]), y = CC.map((r) => r[1]), sigma = CC.map((r) => r[2]);
  const run = (formula, params, priors, start, seed) => {
    const m = M.makeModel({ formula, params, mode: 'xy', x, y, sigma, priors, scatter: 'none', lnfPrior: { kind: 'uniform', a: -10, b: 1 } });
    const st = M.findStart(m, start), s = M.ensembleSampler(m.lnprob, M.initialBall(m.lnprob, st.x, 34, seed), seed, 10000);
    while (s.steps() < 10000) s.step();
    const flat = M.flatten(s.chain(), 2000, 1);
    return { best: st.x, q: params.map((_, k) => M.summarise(flat, k)) };
  };
  const a = run('H0*sqrt(Om*(1+x)^3+1-Om)', ['H0', 'Om'], [{ kind: 'uniform', a: 40, b: 100 }, { kind: 'uniform', a: 0, b: 0.7 }], [70, 0.3], 5);
  check('mcmc (Niu 2025, arXiv:2502.11625): cosmic-chronometer H0 median 67.75 +3.05 -3.12', near(a.q[0].median, 67.75, 0.3) && near(a.q[0].plus, 3.05, 0.25) && near(a.q[0].minus, 3.12, 0.25));
  check('mcmc (Niu 2025): maximum-likelihood fit equals scipy Nelder-Mead on the same 33 points (68.148, 0.3199)', near(a.best[0], 68.1476, 1e-3) && near(a.best[1], 0.31994, 1e-4));
  const b = run('H0*(1+x)^g', ['H0', 'g'], [{ kind: 'uniform', a: 60, b: 80 }, { kind: 'uniform', a: -1, b: 3 }], [70, 1], 5);
  check('mcmc (Dixit 2025, arXiv:2510.21875): best-fit H0 = 61.9 and exponent 1.016 (their quoted +-0.15 is far below the posterior width here)', near(b.best[0], 61.9, 0.05) && near(b.best[1], 1.016, 0.005) && b.q[0].plus > 1.5);
};
