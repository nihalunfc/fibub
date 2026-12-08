// #T1884 Confirmatory factor analysis. Checks the measurement-model bookkeeping (moments, free parameters, degrees of
// freedom), the closed forms behind the "Reliability and validity" table (omega, AVE, alpha) and the fact that fitting a
// model to its own implied correlation matrix is exact.
//
// New with the article "A social-media anxiety scale's hierarchical CFA reports a lower chi-square than the model it
// restricts" (src/blog/discoveries/social-anxiety-scale-cfa-second-order-chi-square-below-first-order.md): the published
// standardised loadings of a 21-item, four-factor scale and its four-by-four factor correlation matrix, both at N = 320.
import { analyse } from '../../src/lib/sci/cfa-model.ts';

const LOADINGS = { SCA: [0.78, 0.84, 0.77, 0.81, 0.64, 0.84, 0.84], PCA: [0.83, 0.88, 0.61, 0.70, 0.47], IA: [0.85, 0.84, 0.75, 0.80, 0.88, 0.78], SEA: [0.73, 0.85, 0.80] };
const FN = Object.keys(LOADINGS);
const PHI = [[1, 0.55, 0.55, 0.73], [0.55, 1, 0.36, 0.52], [0.55, 0.36, 1, 0.54], [0.73, 0.52, 0.54, 1]];
const N = 320;

// The correlation matrix the published loadings and factor correlations imply (reconstruction, not the authors' data).
const names = [], fac = [], lam = [];
let k = 0;
for (const [f, L] of Object.entries(LOADINGS)) L.forEach((v) => { names.push('i' + ++k); fac.push(f); lam.push(v); });
const S = names.map((_, a) => names.map((_, b) => (a === b ? 1 : lam[a] * lam[b] * PHI[FN.indexOf(fac[a])][FN.indexOf(fac[b])])));
const MODEL = FN.map((f) => `${f} =~ ${names.filter((_, i) => fac[i] === f).join(' + ')}`).join('\n');

export default async (check, h) => {
  const fit = analyse(MODEL, { cov: { names, S, N } }, { scaling: 'std', correlated: true });

  // 21 items give 21*22/2 = 231 moments; 17 free loadings + 21 residual variances + 4 factor variances + 6 covariances = 48.
  check('cfa: a 21-item four-factor model has 231 moments, 48 free numbers and 183 df', fit.nstat === 231 && fit.npar === 48 && fit.df === 183);
  check('cfa: fitting a model to its own implied matrix is exact (chi-square and SRMR vanish)', fit.converged && fit.chi2 < 1e-6 && fit.srmr < 1e-6);
  const got = fit.rows.filter((r) => r.group === 'loading').map((r) => r.std);
  check('cfa: the implied matrix returns the 21 standardised loadings it was built from', got.length === 21 && got.every((v, i) => Math.abs(v - lam[i]) < 1e-6));
  let maxPhi = 0;
  for (const r of fit.rows.filter((r) => r.group === 'factorcov')) maxPhi = Math.max(maxPhi, Math.abs(r.est - PHI[FN.indexOf(r.lhs)][FN.indexOf(r.rhs)]));
  h.near('cfa: the six factor correlations come back unchanged', maxPhi, 0, 1e-6);

  // Closed forms for the reliability table, pinned to the loadings themselves rather than to any printed decimal.
  const rel = Object.fromEntries(fit.rel.map((r) => [r.factor, r]));
  let worstOmega = 0, worstAve = 0, omegaBelowAlpha = 0;
  for (const f of FN) {
    const L = LOADINGS[f], s = L.reduce((a, b) => a + b, 0), e = L.reduce((a, b) => a + (1 - b * b), 0);
    worstOmega = Math.max(worstOmega, Math.abs(rel[f].omega - (s * s) / (s * s + e)));
    worstAve = Math.max(worstAve, Math.abs(rel[f].ave - L.reduce((a, b) => a + b * b, 0) / L.length));
    if (rel[f].omega < rel[f].alpha - 1e-12) omegaBelowAlpha++;
  }
  h.near('cfa: omega is (sum L)^2 / ((sum L)^2 + sum (1 - L^2)) for every factor', worstOmega, 0, 1e-9);
  h.near('cfa: AVE is the mean of the squared standardised loadings for every factor', worstAve, 0, 1e-9);
  check('cfa: alpha never exceeds omega for a congeneric model (all four factors)', omegaBelowAlpha === 0);
  h.near('cfa: root AVE of the three-item factor', rel.SEA.sqrtAve, Math.sqrt(rel.SEA.ave), 1e-12);

  // The second-order layer, fitted directly to the published four-by-four factor correlation matrix.
  const g = analyse('G =~ SCA + PCA + IA + SEA', { cov: { names: FN, S: PHI, N } }, { scaling: 'std', correlated: true });
  check('cfa: a one-factor model of four variables has 10 moments, 8 free numbers and 2 df', g.nstat === 10 && g.npar === 8 && g.df === 2);
  h.near('cfa: the second-order layer of the social-anxiety scale costs chi-square 1.2352 on 2 df', g.chi2, 1.2352, 1e-3);
  h.near('cfa: its p value is 0.5392', g.p, 0.5392, 1e-3);
  const gl = g.rows.filter((r) => r.group === 'loading').map((r) => r.std);
  check('cfa: its second-order loadings are 0.873, 0.620, 0.630 and 0.840', [0.8732, 0.6197, 0.6301, 0.8395].every((v, i) => Math.abs(gl[i] - v) < 1e-3));
};
