// Checks for src/lib/sci/mcmc-fitter.ts: posterior of a linear model against analytic weighted least squares (numpy),
// autocorrelation time of an AR(1) chain against theory, a known 2D Gaussian, log-likelihood against scipy.stats, reproducibility.
import * as M from '../../src/lib/sci/mcmc-fitter.ts';
import { rng } from '../../src/lib/sci/optimisation-solver.ts';
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(5)} vs ${+b.toPrecision(5)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };

const x = [0.5, 1.2, 2.0, 2.9, 3.7, 4.4, 5.3, 6.1, 7.0, 7.8, 8.6, 9.5];
const y = [3.3, 2.4, 1.1, 0.2, -1.0, -1.9, -2.8, -3.9, -4.6, -5.9, -6.7, -7.6];
const sigma = [0.3, 0.2, 0.4, 0.25, 0.3, 0.5, 0.2, 0.35, 0.3, 0.4, 0.25, 0.3];
const prob = { formula: 'm*x + b', params: ['m', 'b'], mode: 'xy', x, y, sigma, priors: [{ kind: 'uniform', a: -10, b: 10 }, { kind: 'uniform', a: -20, b: 20 }], scatter: 'none', lnfPrior: { kind: 'uniform', a: -10, b: 1 } };
const model = M.makeModel(prob);
// numpy: WLS slope -1.21724313, intercept 3.73837503, sigma 0.02823739, 0.1548585, corr -0.8509064626; scipy norm.logpdf sum 1.5928515536
close(model.lnlike([-1.21724313, 3.73837503]), 1.5928515536, 1e-6, 'Gaussian log-likelihood at the best fit (scipy.stats.norm.logpdf)');
const st = M.findStart(model, [0, 0]);
close(st.x[0], -1.21724313, 1e-5, 'Nelder-Mead start: slope (numpy WLS)'); close(st.x[1], 3.73837503, 1e-5, 'Nelder-Mead start: intercept');
const ball = M.initialBall(model.lnprob, st.x, 32, 3);
const run = (seed) => { const s = M.ensembleSampler(model.lnprob, M.initialBall(model.lnprob, st.x, 32, seed), seed, 6000); while (s.steps() < 6000) s.step(); return s.chain(); };
const ch = run(11);
const flat = M.flatten(ch, 1000, 1);
const sm = M.summarise(flat, 0), sb = M.summarise(flat, 1);
close(sm.mean, -1.21724313, 0.004, 'posterior mean of the slope vs WLS'); close(sb.mean, 3.73837503, 0.02, 'posterior mean of the intercept vs WLS');
close(sm.std / 0.02823739, 1, 0.05, 'posterior sigma of the slope vs analytic (ratio)'); close(sb.std / 0.1548585, 1, 0.05, 'posterior sigma of the intercept vs analytic (ratio)');
{ let sxy = 0; for (const s of flat) sxy += (s[0] - sm.mean) * (s[1] - sb.mean); const r = sxy / (flat.length - 1) / (sm.std * sb.std); close(r, -0.8509064626, 0.03, 'posterior correlation vs analytic'); }
const acc = ch.accepted.reduce((s, v) => s + v, 0) / (ch.nsteps * ch.nwalkers); yes(acc > 0.2 && acc < 0.9, `acceptance fraction is sensible (${acc.toFixed(2)})`);
{ const again = run(11); yes(again.samples.every((v, i) => v === ch.samples[i]), 'same seed gives an identical chain'); const other = run(12); yes(other.samples[500] !== ch.samples[500], 'a different seed gives a different chain'); }

// percentile like numpy: np.percentile([1,2,3,4,10],[16,84]) = 1.64, 6.16
close(M.percentile([1, 2, 3, 4, 10], 16), 1.64, 1e-12, 'percentile 16 (numpy)'); close(M.percentile([1, 2, 3, 4, 10], 84), 6.16, 1e-12, 'percentile 84 (numpy)');

// AR(1): x_t = phi x_{t-1} + e; tau = (1 + phi)/(1 - phi)
{ const R = rng(5), phi = 0.9, n = 200000, a = new Float64Array(n); for (let t = 1; t < n; t++) a[t] = phi * a[t - 1] + R.n();
  const r = M.integratedTime([a]); close(r.tau / 19, 1, 0.1, 'AR(1) phi=0.9 integrated autocorrelation time vs theory 19');
  const phi2 = 0.5, b = new Float64Array(n); for (let t = 1; t < n; t++) b[t] = phi2 * b[t - 1] + R.n();
  close(M.integratedTime([b]).tau / 3, 1, 0.1, 'AR(1) phi=0.5 time vs theory 3');
  const w = Float64Array.from({ length: 5000 }, () => R.n()); close(M.integratedTime([w]).tau, 1, 0.15, 'white noise has tau = 1'); }

// known 2D Gaussian: covariance [[1, 0.8], [0.8, 2]]; ln p = -0.5 d^T C^-1 d
{ const det = 1 * 2 - 0.64, ci = [[2 / det, -0.8 / det], [-0.8 / det, 1 / det]];
  const lp = (t) => -0.5 * (t[0] * (ci[0][0] * t[0] + ci[0][1] * t[1]) + t[1] * (ci[1][0] * t[0] + ci[1][1] * t[1]));
  const s = M.ensembleSampler(lp, M.initialBall(lp, [0.3, -0.2], 40, 2), 2, 8000); while (s.steps() < 8000) s.step();
  const f = M.flatten(s.chain(), 500, 1), a = M.summarise(f, 0), b = M.summarise(f, 1); let sxy = 0; for (const q of f) sxy += (q[0] - a.mean) * (q[1] - b.mean); sxy /= f.length - 1;
  close(a.std ** 2, 1, 0.05, 'Gaussian variance xx'); close(b.std ** 2, 2, 0.1, 'Gaussian variance yy'); close(sxy, 0.8, 0.06, 'Gaussian covariance xy'); close(a.mean, 0, 0.04, 'Gaussian mean'); }

// priors against scipy: norm.logpdf(1.2, 1, 0.5) = -0.30579135264447274 ; loguniform(1, 100).logpdf(10) = -ln(10) - ln(ln(100))
close(M.logPrior({ kind: 'normal', a: 1, b: 0.5 }, 1.2), -0.30579135264, 1e-9, 'normal prior (scipy.stats.norm.logpdf)');
close(M.logPrior({ kind: 'loguniform', a: 1, b: 100 }, 10), -Math.log(10) - Math.log(Math.log(100)), 1e-12, 'log-uniform prior');
yes(M.logPrior({ kind: 'uniform', a: 0, b: 1 }, 2) === -Infinity, 'outside a uniform prior is impossible');
// extra scatter: sigma_eff^2 = sigma^2 + f^2 m^2
{ const m2 = M.makeModel({ ...prob, scatter: 'fraction' }); const th = [-1.2, 3.7, Math.log(0.1)]; let s = 0; x.forEach((xi, i) => { const m = -1.2 * xi + 3.7, v = sigma[i] ** 2 + 0.01 * m * m; s += -0.5 * ((y[i] - m) ** 2 / v + Math.log(2 * Math.PI * v)); }); close(m2.lnlike(th), s, 1e-9, 'extra scatter term ln f in the likelihood'); }
// distribution fit
{ const d = M.makeModel({ formula: 'exp(-(x-mu)^2/(2*s^2))/(s*sqrt(2*pi))', params: ['mu', 's'], mode: 'dist', x: [], y: [1, 2, 3], sigma: null, priors: [{ kind: 'uniform', a: -10, b: 10 }, { kind: 'uniform', a: 0.01, b: 10 }], scatter: 'none', lnfPrior: { kind: 'uniform', a: -10, b: 1 } });
  const st2 = M.findStart(d, [1, 2]); close(st2.x[0], 2, 1e-4, 'distribution fit: mean of [1,2,3]'); close(st2.x[1], Math.sqrt(2 / 3), 1e-4, 'distribution fit: ML sigma = sqrt(2/3)'); }
// edge cases
yes(model.lnprob([100, 0]) === -Infinity, 'a point outside the prior has probability zero');
try { M.initialBall(model.lnprob, [100, 0], 8, 1); yes(false, 'bad start throws'); } catch (e) { yes(/starting values/.test(e.message), 'a start outside the prior gives a plain message'); }
yes(M.formulaParams('A*exp(-x/tau)+c').join() === 'A,tau,c', 'formula parameters found in order');
process.exit(fails ? 1 : 0);
