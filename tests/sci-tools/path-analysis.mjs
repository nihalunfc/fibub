// #T1700 Path analysis. Closed-form checks of a saturated recursive (serial mediation) model fitted from a
// covariance matrix, pinned to the published summary statistics of Zhao et al. (2026), Front. Psychol. 17:
// 1886664 (CC BY 4.0), used in
// src/blog/discoveries/serial-mediation-rebuilt-from-a-published-correlation-matrix.md.
// Nothing here is a decimal we merely printed: each path in a single-predictor equation has the closed form
// r x SD(outcome)/SD(predictor), the total effect is the simple regression slope, and the decomposition
// identities are exact.
import * as P from '../../src/lib/sci/path-analysis.ts';

const NAMES = ['DL', 'PI', 'TSE', 'DTSE'];
const SD = [0.856, 1.251, 1.481, 0.812];
const RHO = [[1, 0.413, 0.384, 0.435], [0.413, 1, 0.379, 0.380], [0.384, 0.379, 1, 0.434], [0.435, 0.380, 0.434, 1]];
const S = RHO.map((row, i) => row.map((v, j) => v * SD[i] * SD[j]));
const N = 776;
const MODEL = 'PI ~ DL\nTSE ~ DL + PI\nDTSE ~ DL + PI + TSE';
// The standard errors the paper prints for the six paths, in the model's own order.
const PAPER_SE = [0.048, 0.061, 0.042, 0.033, 0.022, 0.019];

export default async (check, h) => {
  const spec = P.parseModel(MODEL, NAMES);
  check('path-analysis: the three-line model parses into 3 equations and 6 paths',
    spec.eqs.length === 3 && spec.eqs.reduce((s, e) => s + e.xs.length, 0) === 6);

  const fit = P.fitPath(spec, NAMES, S, N);
  const g = (a, b) => fit.paths.find((p) => p.from === a && p.to === b);

  // A saturated recursive model has as many parameters as distinct statistics, so it must reproduce its input.
  check('path-analysis: the saturated serial model has 0 degrees of freedom', fit.df === 0);
  h.near('path-analysis: and so reproduces the input covariances exactly (chi-square 0)', fit.chi2, 0, 1e-9);
  h.near('path-analysis: and its SRMR is numerically zero', fit.srmr, 0, 1e-12);

  // A one-predictor equation: the path is the simple regression slope, r x SD(y)/SD(x).
  h.rel('path-analysis: DL -> PI equals r x SD(PI)/SD(DL)', g('DL', 'PI').est, 0.413 * SD[1] / SD[0], 1e-12);
  // Standardised coefficients must equal b x SD(predictor)/SD(outcome) for every path.
  const pairs = [['DL', 'PI', 0, 1], ['DL', 'TSE', 0, 2], ['PI', 'TSE', 1, 2], ['DL', 'DTSE', 0, 3], ['PI', 'DTSE', 1, 3], ['TSE', 'DTSE', 2, 3]];
  check('path-analysis: every standardised path equals b x SD(predictor)/SD(outcome)',
    pairs.every(([a, b, i, j]) => { const p = g(a, b); return Math.abs(p.std - p.est * SD[i] / SD[j]) <= 1e-12 * Math.abs(p.std); }));
  check('path-analysis: the six standard errors match the published ones to three decimals',
    pairs.every(([a, b], k) => Math.abs(g(a, b).se - PAPER_SE[k]) < 5e-4));

  // The enumerated effects, and the identities that must hold between them.
  const boot = P.bootEffects(spec, NAMES, S, N, fit, { reps: 400, seed: 1 });
  const e = (label) => boot.effects.find((x) => x.label === label);
  const i1 = e('DL → PI → DTSE').est, i2 = e('DL → TSE → DTSE').est, i3 = e('DL → PI → TSE → DTSE').est;
  const ind = e('DL → DTSE (all indirect)').est, dir = e('DL → DTSE (direct)').est, tot = e('DL → DTSE (total)').est;
  h.rel('path-analysis: the three specific indirect effects sum to the total indirect effect', ind, i1 + i2 + i3, 1e-12);
  h.rel('path-analysis: direct plus total indirect equals the total effect', tot, dir + ind, 1e-12);
  h.rel('path-analysis: the total effect equals the simple regression slope r x SD(y)/SD(x)', tot, 0.435 * SD[3] / SD[0], 1e-12);
  h.rel('path-analysis: each specific indirect effect is the product of its own paths',
    i3, g('DL', 'PI').est * g('PI', 'TSE').est * g('TSE', 'DTSE').est, 1e-12);

  // Reading the same matrix back through the tool's own text parser must change nothing.
  const txt = 'DL PI TSE DTSE\n' + S.map((r) => r.map((v) => v.toFixed(6)).join(' ')).join('\n');
  const cv = P.readCov(txt, N);
  const fit2 = P.fitPath(P.parseModel(MODEL, cv.names), cv.names, cv.S, N);
  h.rel('path-analysis: readCov round-trips the matrix (DL -> PI unchanged to 1e-5)', fit2.paths[0].est, g('DL', 'PI').est, 1e-5);

  // The published indirect effect through professional identity cannot come from this matrix.
  h.near('path-analysis: the PI route gives 0.06661, not the published 0.0651', i1, 0.066612, 2e-5);
};
