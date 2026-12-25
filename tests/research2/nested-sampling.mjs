// Checks for src/lib/sci/nested-sampling.ts against analytic and numpy/scipy references (the reference numbers in the comments
// were computed with numpy/scipy: grid integration for the eggbox, scipy.special.ndtr for truncated Gaussians, the closed
// form for the linear-Gaussian model).
import * as N from '../../src/lib/sci/nested-sampling.ts';
import * as M from '../../src/lib/sci/mcmc-fitter.ts';
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(5)} vs ${+b.toPrecision(5)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const unit = (d) => (u, o) => { for (let k = 0; k < d; k++) o[k] = u[k]; };
const gauss = (d, mu, s) => (t) => { let q = 0; for (let k = 0; k < d; k++) q += ((t[k] - mu) / s) ** 2; return -0.5 * q - d * Math.log(s * Math.sqrt(2 * Math.PI)); };

// 1. Gaussian likelihood, uniform prior on the unit cube: ln Z = d ln(Phi((1-mu)/s) - Phi(-mu/s))
for (const [d, mu, s, ref, method] of [[2, 0.3, 0.2, -0.13878553933, 'ellipsoid'], [4, 0.5, 0.1, -2.2932e-6, 'multi'], [6, 0.4, 0.15, -0.0232171727, 'ellipsoid'], [3, 0.4, 0.15, -0.0116085864, 'slice']]) {
  const r = N.runNested({ ndim: d, prior: unit(d), loglike: gauss(d, mu, s), nlive: 500, method, seed: 7, dlogz: 0.02 });
  close(r.logz, ref, Math.max(0.12, 3 * r.logzerr), `Gaussian ${d}D (${method}): ln Z vs analytic, error bar ${r.logzerr.toFixed(3)}`);
  close(r.logzerr, Math.sqrt(r.h / 500), 1e-12, '  reported error is sqrt(H/N)');
  if (d === 4) close(r.h, -d * Math.log(s * Math.sqrt(2 * Math.PI * Math.E)) - r.logz, 0.3, '  information H vs analytic entropy-based value -d ln(s sqrt(2 pi e)) (posterior well inside the cube)');
}

// 2. Linear model with known errors: closed form ln Z (numpy). Uniform priors m in [-10,10], b in [-20,20]  ->  -9.32998798
const x = [0.5, 1.2, 2.0, 2.9, 3.7, 4.4, 5.3, 6.1, 7.0, 7.8, 8.6, 9.5];
const y = [3.3, 2.4, 1.1, 0.2, -1.0, -1.9, -2.8, -3.9, -4.6, -5.9, -6.7, -7.6];
const sigma = [0.3, 0.2, 0.4, 0.25, 0.3, 0.5, 0.2, 0.35, 0.3, 0.4, 0.25, 0.3];
const prob = (formula, params, priors) => ({ formula, params, mode: 'xy', x, y, sigma, priors, scatter: 'none', lnfPrior: { kind: 'uniform', a: -10, b: 1 } });
const U = (a, b) => ({ kind: 'uniform', a, b });
const lin = N.problemToNested(prob('m*x + b', ['m', 'b'], [U(-10, 10), U(-20, 20)]));
const rl = N.runNested({ ...lin, nlive: 600, method: 'ellipsoid', seed: 3, dlogz: 0.02 });
close(rl.logz, -9.32998798, 3 * rl.logzerr, `linear model ln Z vs closed form (error bar ${rl.logzerr.toFixed(3)})`);
close(rl.logz, -9.32998798, 0.2, 'linear model ln Z within 0.2 of the closed form');
// posterior mean and sigma from the weighted samples vs weighted least squares (numpy): m = -1.21724313 +- 0.02823739, b = 3.73837503 +- 0.1548585
const sm = N.weightedSummary(rl, 0), sb = N.weightedSummary(rl, 1);
close(sm.mean, -1.21724313, 0.01, 'posterior mean of the slope vs WLS'); close(sb.mean, 3.73837503, 0.05, 'posterior mean of the intercept vs WLS');
close(sm.std / 0.02823739, 1, 0.15, 'posterior sigma of the slope vs analytic (ratio)'); close(sb.std / 0.1548585, 1, 0.15, 'posterior sigma of the intercept vs analytic (ratio)');
// ... and the same against the MCMC fitter's ensemble sampler on the same problem
{ const model = M.makeModel(prob('m*x + b', ['m', 'b'], [U(-10, 10), U(-20, 20)])), st = M.findStart(model, [0, 0]);
  const s = M.ensembleSampler(model.lnprob, M.initialBall(model.lnprob, st.x, 32, 3), 3, 5000); while (s.steps() < 5000) s.step();
  const f = M.flatten(s.chain(), 800, 1), a = M.summarise(f, 0), b = M.summarise(f, 1);
  close(sm.mean, a.mean, 0.01, 'slope: nested sampling vs emcee-style MCMC mean'); close(sb.std / b.std, 1, 0.15, 'intercept: nested sampling vs MCMC std (ratio)'); }
// resampled posterior has the same mean
{ const eq = N.resampleEqual(rl, 4000, 1); let mm = 0; for (const t of eq) mm += t[0] / eq.length; close(mm, sm.mean, 0.01, 'equal-weight resample keeps the posterior mean'); yes(eq.length === 4000, 'resample returns the number asked for'); }
// the weights add to 1
close(rl.weight.reduce((s, v) => s + v, 0), 1, 1e-9, 'posterior weights sum to 1');

// 3. Bayes factor line vs quadratic (numpy closed form for the quadratic: ln Z = -13.31154959, priors a in [-2,2])
const quad = N.problemToNested(prob('a*x^2 + m*x + b', ['a', 'm', 'b'], [U(-2, 2), U(-10, 10), U(-20, 20)]));
const rq = N.runNested({ ...quad, nlive: 600, method: 'multi', seed: 5, dlogz: 0.02 });
close(rq.logz, -13.31154959, Math.max(0.2, 3 * rq.logzerr), `quadratic model ln Z vs closed form (multi, error bar ${rq.logzerr.toFixed(3)})`);
{ const c = N.compareModels(rl, rq); close(c.lnB, -9.32998798 + 13.31154959, Math.max(0.3, 3 * c.err), 'Bayes factor line over quadratic'); yes(c.favours === 'model A' && c.strength === 'moderate', `Jeffreys wording: ${c.strength}, favours ${c.favours}`); }
{ const mk = (z) => ({ logz: z, logzerr: 0.1 }); const w = (a, b) => N.compareModels(mk(a), mk(b)).strength;
  yes(w(0.5, 0) === 'inconclusive' && w(1.5, 0) === 'weak' && w(3, 0) === 'moderate' && w(6, 0) === 'strong' && w(0, 6) === 'strong', 'Jeffreys scale thresholds 1, 2.5 and 5'); }

// 4. Eggbox: ln Z (grid integration in numpy) = 235.85594; all 18 peaks found
{ const prior = (u, o) => { o[0] = u[0] * 10 * Math.PI; o[1] = u[1] * 10 * Math.PI; };
  const re = N.runNested({ ndim: 2, prior, loglike: N.eggboxLogL, nlive: 1000, method: 'multi', seed: 2, dlogz: 0.1 });
  close(re.logz, 235.85594033, Math.max(0.3, 3 * re.logzerr), `eggbox ln Z vs grid integral (error bar ${re.logzerr.toFixed(3)})`);
  const mass = N.EGGBOX_PEAKS.map(([a, b]) => { let m = 0; for (let i = 0; i < re.weight.length; i++) if (Math.hypot(re.theta[2 * i] - a, re.theta[2 * i + 1] - b) < 1.5) m += re.weight[i]; return m; });
  const edge = (v) => (Math.abs(v) < 1e-9 || Math.abs(v - 10 * Math.PI) < 1e-9 ? 0.5 : 1);
  const exp = N.EGGBOX_PEAKS.map(([a, b]) => edge(a) * edge(b)), tot = exp.reduce((s, v) => s + v, 0);
  yes(mass.every((m, i) => m > 0.4 * exp[i] / tot), `eggbox: all 18 modes carry posterior mass (smallest ${(Math.min(...mass.map((m, i) => m / (exp[i] / tot)))).toFixed(2)} of expected)`);
  close(mass.reduce((s, v) => s + v, 0), 1, 0.02, 'eggbox: the 18 peaks hold all the posterior mass'); }

// 5. Reproducibility and edge cases
{ const o = { ndim: 2, prior: unit(2), loglike: gauss(2, 0.5, 0.1), nlive: 100, method: 'ellipsoid', seed: 9 };
  const a = N.runNested(o), b = N.runNested(o), c = N.runNested({ ...o, seed: 10 });
  yes(a.logz === b.logz && a.theta.every((v, i) => v === b.theta[i]), 'same seed gives an identical run'); yes(a.logz !== c.logz, 'a different seed gives a different run'); }
{ try { N.runNested({ ndim: 4, prior: unit(4), loglike: () => 0, nlive: 5, method: 'multi', seed: 1 }); yes(false, 'too few live points throws'); } catch (e) { yes(/live points/.test(e.message), 'too few live points gives a plain message'); } }
{ try { N.runNested({ ndim: 2, prior: unit(2), loglike: () => -Infinity, nlive: 50, method: 'ellipsoid', seed: 1 }); yes(false, 'zero likelihood throws'); } catch (e) { yes(/zero/.test(e.message), 'zero likelihood gives a plain message'); } }
{ const t = N.priorTransform([{ kind: 'uniform', a: 2, b: 4 }, { kind: 'normal', a: 1, b: 0.5 }, { kind: 'loguniform', a: 1, b: 100 }]); const o = new Float64Array(3); t([0.25, 0.8413447460685429, 0.5], o);
  close(o[0], 2.5, 1e-12, 'prior transform: uniform'); close(o[1], 1.5, 1e-6, 'prior transform: normal (scipy.stats.norm.ppf(0.8413447)=1)'); close(o[2], 10, 1e-9, 'prior transform: log-uniform'); }
process.exit(fails ? 1 : 0);
