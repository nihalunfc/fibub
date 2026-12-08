// Checks for src/lib/sci/fisher-forecast.ts against numpy (least-squares covariance, eigh, matrix algebra) and
// sympy (exact derivatives of a Gaussian peak and an exponential decay); see fisher-forecast.ref.json.
import * as FF from '../../src/lib/sci/fisher-forecast.ts';
import { readFileSync } from 'node:fs';
const ref = JSON.parse(readFileSync(new URL('./fisher-forecast.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)); console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(6)} vs ${+b.toPrecision(6)})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const mat = (A, B, tol, msg) => { let w = 0; A.forEach((r, i) => r.forEach((v, j) => { w = Math.max(w, Math.abs(v - B[i][j]) / Math.max(1e-12, Math.sqrt(Math.abs(B[i][i] * B[j][j]) || 1))); })); yes(w < tol, `${msg} (worst relative difference ${w.toExponential(2)})`); };
const range = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
const line = { formula: 'a + b*x', params: ['a', 'b'], theta: [1, 2], x: range(0, 10, 11), sigma: Array(11).fill(0.5), cinv: null, rel: 1e-4, method: 'central' };
const { F } = FF.fisherOf(line), E = FF.errors(F);
mat(F, ref.line_F, 1e-7, 'straight-line Fisher matrix vs X^T X / sigma^2');
mat(E.cov, ref.line_cov, 1e-7, 'straight-line covariance vs analytic least squares (numpy)');
close(E.cond[0], ref.line_cond[0], 1e-7, 'conditional error of a = 1/sqrt(F_aa)'); close(E.cond[1], ref.line_cond[1], 1e-7, 'conditional error of b');
// ellipse axes vs eigen decomposition of the 2x2 covariance
{ const e = FF.ellipse(E.cov, 0, 1, 1); close(e.a, Math.sqrt(2.30 * ref.line_eig[1]), 1e-9, 'ellipse semi-major axis vs numpy eigh'); close(e.b, Math.sqrt(2.30 * ref.line_eig[0]), 1e-9, 'ellipse semi-minor axis vs numpy eigh');
  const v = [Math.cos(e.angle), Math.sin(e.angle)]; // must be an eigenvector of cov
  const cv = [E.cov[0][0] * v[0] + E.cov[0][1] * v[1], E.cov[1][0] * v[0] + E.cov[1][1] * v[1]]; close(cv[0] / v[0], ref.line_eig[1], 1e-9, 'ellipse angle points along the major eigenvector'); }
// priors and combination
close(FF.errors(FF.addPriors(F, [1, null])).marg[0], ref.line_prior_marg[0], 1e-7, 'marginal error with a Gaussian prior on a'); 
{ const x2 = range(20, 30, 11), l2 = { ...line, x: x2, sigma: Array(11).fill(1) }, F2 = FF.fisherOf(l2).F, Fc = FF.addMatrices(F, F2);
  close(FF.errors(Fc).marg[1], ref.comb_marg[1], 1e-7, 'combined experiments: Fisher matrices add (marginal error of b)');
  yes(FF.errors(Fc).marg[1] < E.marg[1], 'combining two experiments tightens the errors'); }
// derived parameter: q = a + 5 b
{ const d = FF.derivedJacobian(['a + 5*b'], ['a', 'b'], [1, 2]); const Cq = FF.transformCov(E.cov, d.J); close(Cq[0][0], ref.line_derived_var, 1e-7, 'derived-parameter variance J C J^T vs numpy'); close(d.values[0], 11, 1e-12, 'derived value'); }
close(FF.figureOfMerit(E.cov, [0, 1]), ref.line_fom, 1e-7, 'figure of merit 1/sqrt(det C) vs numpy');
// gaussian peak: numerical vs sympy exact derivatives
{ const pk = { formula: 'A*exp(-(x-mu)^2/(2*w^2))', params: ['A', 'mu', 'w'], theta: [10, 5, 1.5], x: range(0, 10, 21), sigma: Array(21).fill(0.4), cinv: null, rel: 1e-4, method: 'central' };
  mat(FF.fisherOf(pk).F, ref.peak_F, 1e-6, 'Gaussian peak Fisher matrix vs sympy exact derivatives');
  mat(FF.errors(FF.fisherOf(pk).F).cov, ref.peak_cov, 1e-5, 'Gaussian peak covariance vs numpy inverse');
  const st = FF.stability(pk); yes(st.worst < 1e-5, `step-size stability: F changes by ${st.worst.toExponential(1)} over steps x0.25 to x4`);
  const bad = FF.stability({ ...pk, rel: 0.3, method: 'forward' }); yes(bad.worst > 1e-3, `a huge forward step is flagged unstable (${bad.worst.toExponential(1)})`);
  const r = FF.fisherOf({ ...pk, rel: 1e-2, method: 'richardson' }).F; mat(r, ref.peak_F, 1e-6, 'Richardson extrapolation keeps accuracy at a coarse step (1 %)'); }
{ const dc = { formula: 'A*exp(-x/tau)', params: ['A', 'tau'], theta: [5, 3], x: range(0, 12, 13), sigma: Array(13).fill(0.2), cinv: null, rel: 1e-4, method: 'central' };
  mat(FF.fisherOf(dc).F, ref.decay_F, 1e-6, 'exponential decay Fisher matrix vs sympy'); close(FF.errors(FF.fisherOf(dc).F).marg[1], ref.decay_marg[1], 1e-6, 'decay: marginal error of tau'); }
// full covariance for the data equals independent errors when diagonal
{ const ci = Array.from({ length: 11 }, (_, i) => Array.from({ length: 11 }, (_, j) => (i === j ? 4 : 0))); const m = FF.fisherOf({ ...line, sigma: null, cinv: ci }).F; mat(m, ref.line_F, 1e-9, 'diagonal data covariance gives the same F as sigma'); }
// edge cases: degenerate parameters give a friendly null, fiducial at zero works
yes(FF.errors(FF.fisherOf({ ...line, formula: 'a + b*x + c*x', params: ['a', 'b', 'c'], theta: [1, 2, 3] }).F) === null, 'two degenerate parameters: no inverse, reported as null');
yes(Number.isFinite(FF.fisherOf({ ...line, theta: [0, 0] }).F[0][0]), 'fiducial value 0 uses an absolute step');
yes(typeof FF.parseMatrix('1 2\n3 4', 2) === 'string' && Array.isArray(FF.parseMatrix('1 2\n2 4', 2)), 'pasted matrix: non-symmetric rejected, symmetric accepted');
// MCMC check: for a linear model the sampled posterior is Gaussian with the Fisher covariance
{ const lp = FF.mcmcLnProb([line], [1, 2], [0, 1], [null, null], null), st = FF.startMcmc(lp, [1, 2], [0, 1], E.marg, 4000, 3);
  for (let i = 0; i < 4000; i++) st.sampler.step();
  const m = FF.mcmcErrors(st.sampler.chain(), 800);
  close(m.std[0] / E.marg[0], 1, 0.06, 'MCMC posterior sigma of a vs Fisher (ratio)'); close(m.std[1] / E.marg[1], 1, 0.06, 'MCMC posterior sigma of b vs Fisher (ratio)'); }
// fixing a parameter: the Fisher error of the other equals the conditional error
{ const sub = FF.subMatrix(F, [1]); close(FF.errors(sub).marg[0], E.cond[1], 1e-12, 'fixing a gives the conditional error of b'); }

// ---- integral(...) in a model, "where" helpers, supernova distance modulus and redshift drift (scipy.integrate.quad references) ----
{ const fm = '5*log10((1+x)*integral(1/sqrt(Om*(1+t)^3+(1-Om)*(1+t)^(3*(1+w))), t, 0, x)) + M';
  yes(FF.formulaParams(fm).join() === 'Om,w,M', 'formulaParams reads names around integral(), leaving the integration name out (Om, w, M)');
  const m = FF.makeModel(fm, ['Om', 'w', 'M']);
  close(m(0.5, [0.3, -1, 43.16]), 42.262572106972534, 1e-11, 'distance modulus at z = 0.5 (quad)');
  const m3 = FF.makeModel('integral(1/sqrt(Om*(1+t)^3+(1-Om)*(1+t)^(3*(1+w))), 0, x)', ['Om', 'w']);
  close(m3(1.0, [0.3, -0.9]), 0.7557523243026364, 1e-11, 'comoving integral to z = 1, three-argument form (quad)');
  close(m3(1.5, [0.27, -1.1]), 1.0650651753193237, 1e-11, 'comoving integral to z = 1.5, w = -1.1 (quad)');
  const zs = Array.from({ length: 24 }, (_, i) => 0.05 + (1.15 * i) / 23), th = [0.3, -1, 43.16];
  const { F } = FF.fisherOf({ formula: fm, params: ['Om', 'w', 'M'], theta: th, x: zs, sigma: Array(24).fill(0.15), cinv: null, rel: 1e-4, method: 'central' });
  const Fref = [[960.2101007177979, 349.5431835454909, -910.8612102255188], [349.5431835454909, 130.75625394791632, -353.718452400655], [-910.8612102255188, -353.718452400655, 1066.6666666666667]];
  mat(F, Fref, 1e-5, 'supernova Fisher matrix (analytic derivatives of the integral by quad)');
  const E = FF.errors(F); close(E.marg[0], 0.25975361, 2e-5, 'sigma(Om) marginalised'); close(E.marg[1], 0.95622073, 2e-5, 'sigma(w) marginalised'); close(E.marg[2], 0.12590603, 2e-5, 'sigma(M) marginalised'); }
{ const fm = '30.660139478*h*(1 - E(x)/(1+x)) where E(z) = sqrt(Om*(1+z)^3 + (1-Om)*(1+z)^(3*(1+w)))';
  yes(FF.formulaParams(fm).join() === 'h,Om,w', 'where-helper formula has parameters h, Om, w');
  close(FF.makeModel(fm, ['h', 'Om', 'w'])(2, [0.7, 0.3, -1]), 0.2398075002506789, 1e-10, 'redshift drift velocity at z = 2 over 10 years (cm/s)');
  try { FF.formulaParams('x + E(x) where E(z) = z; c = 3'); yes(false, 'a definition without brackets is refused'); } catch (e) { yes(/helper definition/.test(e.message), 'a definition without brackets gives a plain message'); } }
{ const f = FF.compileModel('integral(t^2, t, 0, x) + integral(integral(1, s, 0, t), t, 0, 2)', ['x']); close(f([3]), 9 + 2, 1e-12, 'integrals add and nest (x^3/3 + t^2/2 from 0 to 2)'); }
{ const f = FF.compileModel('integral(exp(-t^2), t, 0, x)', ['x']); close(f([2]), 0.8820813907624215, 1e-12, 'Gaussian integral (math.erf: sqrt(pi)/2 erf(2))'); }
{ const f = FF.compileModel('integral(1/sqrt(t), t, 0, x)', ['x']); close(f([1]), 2, 2e-3, 'an integrable end-point singularity 1/sqrt(t) is approximate but close (exact 2)'); }
for (const bad of ['integral(x, 1)', 'integral(x, 3, 0, 1)', 'x + integral(x, t, 0, 1']) { try { FF.formulaParams(bad); yes(false, `"${bad}" is refused`); } catch (e) { yes(/integral|bracket/.test(e.message) || /Unexpected|bracket/i.test(e.message), `"${bad}" gives a plain message`); } }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
