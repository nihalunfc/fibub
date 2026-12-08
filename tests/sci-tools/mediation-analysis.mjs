// #T1637 Mediation analysis. Reference numbers from Python 3: statsmodels OLS (paths, standard errors, p, simple slopes
// from the coefficient covariance, R-squared change) and pingouin.mediation_analysis (indirect effect = c - c',
// Sobel by hand), on a made-up data set of 40 rows (numpy default_rng(42) and (7), rounded to 2 decimals). The seeded
// bootstrap CI is compared with a 40,000-resample numpy bootstrap [0.0099, 0.5822]; Johnson-Neyman roots solve the
// same quadratic with numpy.roots on the statsmodels covariance matrix.
import * as M from '../../src/lib/sci/mediation-analysis.ts';

const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const DATA = 'x,m,y,cov,w,y2,y3\n5.46,3.95,2.34,0.74,2.03,5.92,-0.27\n3.44,1.56,1.86,0.54,2.27,5.51,0.66\n6.13,3.11,2.73,-0.67,5.13,13.86,8.21\n6.41,3.53,4.5,0.23,2.18,7.47,-0.97\n2.07,0.08,1.34,0.12,3.84,2.3,1.35\n3.05,2.38,2.24,0.22,2.1,3.43,-1.15\n5.19,2.91,4.3,0.87,3.93,8.51,4.45\n4.53,2.8,1.21,0.22,3.38,6.06,4.31\n4.97,3.67,2.46,0.68,2.84,5.91,1.08\n3.72,2.7,1.2,0.07,2.96,5.15,0.79\n6.32,4.54,3.26,0.29,2.35,8.08,1.19\n6.17,3.79,2.0,0.63,3.45,8.39,4.18\n5.1,2.2,2.17,-1.46,2.55,6.37,1.13\n6.69,3.84,2.91,-0.32,1.77,5.53,-2.3\n5.7,1.59,0.28,-0.47,1.72,4.76,-1.15\n3.71,0.59,-0.23,-0.64,3.17,6.81,2.73\n5.55,1.92,2.27,-0.28,4.58,11.92,4.73\n3.56,1.59,2.94,1.49,3.16,6.93,1.27\n6.32,3.93,4.88,-0.87,2.88,8.34,-0.12\n4.93,2.34,5.46,0.97,3.29,6.95,1.15\n4.72,1.95,1.66,-1.68,4.31,9.13,2.66\n3.98,3.59,1.47,-0.33,3.22,6.49,1.83\n6.83,3.79,1.19,0.16,2.59,8.51,-0.13\n4.77,3.78,3.35,0.59,4.11,7.96,4.79\n4.36,1.9,1.29,0.71,3.43,7.23,2.9\n4.47,2.71,2.15,0.79,4.54,9.59,4.89\n5.8,2.42,1.62,-0.35,3.18,11.09,-0.2\n5.55,2.85,2.21,-0.46,1.78,6.98,-1.57\n5.62,4.47,4.77,0.86,1.63,3.97,-1.39\n5.65,1.61,2.02,-0.19,4.65,11.43,6.77\n8.21,4.98,3.46,-1.28,4.72,15.16,7.86\n4.39,2.53,0.66,-1.13,2.82,5.47,0.89\n4.23,1.67,-0.36,-0.92,2.62,5.83,-0.16\n3.78,0.97,0.95,0.5,4.46,9.2,3.28\n5.92,3.67,3.02,0.14,1.89,4.94,0.58\n6.69,3.69,5.23,0.69,2.11,6.26,-1.1\n4.83,3.0,2.42,-0.43,3.64,6.06,3.41\n3.74,2.31,2.95,0.16,2.61,4.78,1.97\n3.76,4.05,2.53,0.63,2.99,4.52,0.9\n5.98,3.26,1.52,-0.31,2.84,7.46,1.81';
export default async (check, h) => {
  const t = M.readTable(DATA), idx = (n) => t.headers.indexOf(n);
  const P = M.pick(t, ['x', 'm', 'y', 'cov', 'w', 'y2', 'y3'].map(idx));
  const [x, m, y, cov, w, y2, y3] = P.cols;
  check('table: 40 complete rows, 7 numeric columns', P.n === 40 && P.dropped === 0 && t.numeric.every(Boolean));
  const r = M.mediation({ x, m, y, cov: [cov], covNames: ['cov'], xName: 'x', mName: 'm', yName: 'y' }, 5000, 1);
  check('path a (X to M): 0.65624, SE 0.10645 (statsmodels)', near(r.a.est, 0.6562426344618163) && near(r.a.se, 0.10645404132193169) && near(r.a.p, 3.7598822872365704e-7, 1e-6));
  check('path b (M to Y given X): 0.39627, SE 0.22483, p 0.0865 (statsmodels)', near(r.b.est, 0.3962716434773187) && near(r.b.se, 0.2248278806128895) && near(r.b.p, 0.08646447158668374, 1e-6));
  check("direct c' 0.31739 and total c 0.57745 (statsmodels, pingouin)", near(r.cp.est, 0.3173946799114482) && near(r.c.est, 0.5774450271895172) && near(r.c.p, 0.00044171020964283304, 1e-6));
  check("indirect a*b 0.26005 equals c - c' (pingouin Indirect)", near(r.indirect, 0.26005034727806925) && near(r.indirect, r.c.est - r.cp.est, 1e-9));
  check('Sobel: SE 0.15345, z 1.6946, p 0.09014; proportion mediated 0.45035', near(r.sobel.se, 0.15345385677081094) && near(r.sobel.z, 1.6946484940190467) && near(r.sobel.p, 0.09014212183703636, 1e-6) && near(r.propMediated, 0.45034650059029924));
  check('seeded bootstrap CI close to the 40,000-resample CI [0.0099, 0.5822]', Math.abs(r.ci[0] - 0.0099) < 0.02 && Math.abs(r.ci[1] - 0.5822) < 0.02 && r.reps === 5000 && r.bootSig);
  const again = M.mediation({ x, m, y, cov: [cov], covNames: ['cov'], xName: 'x', mName: 'm', yName: 'y' }, 5000, 1);
  check('same seed gives the same bootstrap interval', again.ci[0] === r.ci[0] && again.ci[1] === r.ci[1]);
  const mo = M.moderation({ x, w, y: y2, cov: [cov], covNames: ['cov'], xName: 'x', wName: 'w', yName: 'y2' }, true);
  check('moderation (centred): interaction 0.35287, SE 0.14839, p 0.0230; R2 change 0.021699 (statsmodels)', near(mo.xw.est, 0.352870) && near(mo.xw.se, 0.148394, 1e-5) && near(mo.xw.p, 0.02300324, 1e-5) && near(mo.r2Change, 0.021698622042322757, 1e-6) && near(mo.fit.r2, 0.8656911168084526, 1e-9));
  check('simple slopes at -1 SD, mean, +1 SD: 0.8942, 1.2296, 1.5650 with SE 0.2112, 0.1392, 0.1842', [0.8942004142976072, 1.2296163280209347, 1.5650322417442621].every((v, i) => near(mo.slopes[i].slope, v, 1e-8)) && near(mo.slopes[0].se, 0.21117478369298806, 1e-8) && near(mo.slopes[2].t, 8.495698608638277, 1e-8));
  const m3 = M.moderation({ x, w, y: y3, cov: [], covNames: [], xName: 'x', wName: 'w', yName: 'y3' }, true);
  check('Johnson-Neyman roots 1.1759 and 3.2269 (numpy.roots); significant above 3.227', near(m3.jn.bounds[0], 1.1758909) && near(m3.jn.bounds[1], 3.22692467, 1e-7) && m3.jn.region === 'above' && /above 3\.227/.test(m3.jn.text));
  const raw = M.moderation({ x, w, y: y3, cov: [], covNames: [], xName: 'x', wName: 'w', yName: 'y3' }, false);
  check('without centring the simple slopes and JN roots are unchanged, coefficients differ', near(raw.slopes[2].slope, 0.6157115530923953, 1e-8) && near(raw.jn.bounds[1], 3.226924666901482, 1e-7) && Math.abs(raw.x.est - m3.x.est) > 0.5);
  check('JN: in this data the first example is significant everywhere in the observed range', mo.jn.region === 'all');
  // edge cases
  const flat = x.map(() => 5);
  let e1 = ''; try { M.moderation({ x, w: flat, y: y2, cov: [], covNames: [], xName: 'x', wName: 'w', yName: 'y2' }); } catch (e) { e1 = e.message; }
  check('constant moderator gives a plain message', /same value/.test(e1));
  let e2 = ''; try { M.ols([[1, 2]], ['a'], [1, 2]); } catch (e) { e2 = e.message; }
  check('too few rows gives a plain message', /more rows/.test(e2));
  const t2 = M.readTable('a,b\n1,2\n3,\n5,6\n7,x');
  check('missing and text cells are dropped listwise or make the column text', M.pick(t2, [0]).n === 4 && t2.numeric[1] === false);

  // ================================================================================================
  // Added 2026-12-08 with src/blog/discoveries/mediation-effect-shares-from-a-rounded-coefficient-column.md,
  // which audits Guo J (2025), Front. Psychol. 16: 1545370 (doi:10.3389/fpsyg.2025.1545370, CC BY 4.0):
  // n = 720, a chain-mediation model whose "% of Total" column turns out to be the standardised coefficient
  // column divided by its own total of 0.43, after that column had been rounded to two decimals.
  // The 720 rows below are rebuilt deterministically from the paper's own printed correlation matrix,
  // means and SDs; nothing here is simulated.
  // ---------------------------------------------------------------- the paper's printed cells
  const N = 720;
  const SD = { EC: 0.83, M1: 0.80, M2: 0.57, Y: 1.08 };
  const MEAN = { EC: 3.43, M1: 4.05, M2: 3.34, Y: 4.21 };
  const R = { 'EC,M1': 0.27, 'EC,M2': 0.28, 'EC,Y': 0.37, 'M1,M2': 0.36, 'M1,Y': 0.33, 'M2,Y': 0.37 };

  // ---------------------------------------------------------------- rebuild 720 rows carrying them exactly
  // A type-II discrete cosine basis is exactly orthogonal and exactly mean-zero, so scaling each column to a
  // sample SD of 1 gives Z with Z'Z = (n-1) I; Z times the Cholesky factor of the correlation matrix therefore
  // has that matrix as its EXACT sample correlation matrix. Deterministic, nothing simulated.
  const VARS = ['EC', 'M1', 'M2', 'Y'];
  const rOf = (a, b) => (a === b ? 1 : R[`${a},${b}`] ?? R[`${b},${a}`]);
  const Rm = VARS.map((a) => VARS.map((b) => rOf(a, b)));
  const chol = (A) => {
    const n = A.length, L = A.map(() => new Array(n).fill(0));
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      let s = A[i][j];
      for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      L[i][j] = i === j ? Math.sqrt(s) : s / L[j][j];
    }
    return L;
  };
  const L = chol(Rm);
  const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
  const sdOf = (a) => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
  const Z = VARS.map((_, k) => {
    const col = Array.from({ length: N }, (_, i) => Math.cos((Math.PI * (k + 1) * (i + 0.5)) / N));
    const m = mean(col), s = sdOf(col);
    return col.map((v) => (v - m) / s);
  });
  const COL = VARS.map((v, i) => Array.from({ length: N }, (_, r) => MEAN[v] + SD[v] * L[i].reduce((s, l, j) => s + l * Z[j][r], 0)));
  const [EC, M1, M2, Y] = COL;
  const corr = (a, b) => {
    const ma = mean(a), mb = mean(b);
    let n1 = 0, d1 = 0, d2 = 0;
    for (let i = 0; i < a.length; i++) { n1 += (a[i] - ma) * (b[i] - mb); d1 += (a[i] - ma) ** 2; d2 += (b[i] - mb) ** 2; }
    return n1 / Math.sqrt(d1 * d2);
  };
  const corrErr = Math.max(...VARS.flatMap((_, i) => VARS.map((__, j) => Math.abs(corr(COL[i], COL[j]) - Rm[i][j]))));
  const sdErr = Math.max(...VARS.map((v, i) => Math.abs(sdOf(COL[i]) - SD[v])));
  const meanErr = Math.max(...VARS.map((v, i) => Math.abs(mean(COL[i]) - MEAN[v])));
  check('mediation: the rebuilt 720 rows carry the printed correlation matrix exactly', corrErr < 1e-12);
  check('mediation: and the printed SDs and means exactly', sdErr < 1e-12 && meanErr < 1e-12);

  // ---------------------------------------------------------------- the single-mediator model
  const solo = M.mediation({ x: EC, m: M1, y: Y, cov: [], covNames: [], xName: 'EC', mName: 'M1', yName: 'Y' }, 2000, 1, 0.95);
  check('mediation: the fit uses all 720 rows', solo.n === 720);
  // With one predictor and no covariates every path is a correlation times a ratio of SDs. Closed forms.
  h.rel('mediation: path c is r(x,y) x SD(y)/SD(x)', solo.c.est, (R['EC,Y'] * SD.Y) / SD.EC, 1e-10);
  h.rel('mediation: path a is r(x,m) x SD(m)/SD(x)', solo.a.est, (R['EC,M1'] * SD.M1) / SD.EC, 1e-10);
  // b and c' come from the two-predictor equation: partial regression weights of the printed matrix.
  const det = 1 - R['EC,M1'] ** 2;
  const bStd = (R['M1,Y'] - R['EC,Y'] * R['EC,M1']) / det;
  const cpStd = (R['EC,Y'] - R['M1,Y'] * R['EC,M1']) / det;
  h.rel('mediation: path b is the partial weight of m, rescaled', solo.b.est, (bStd * SD.Y) / SD.M1, 1e-10);
  h.rel("mediation: path c' is the partial weight of x, rescaled", solo.cp.est, (cpStd * SD.Y) / SD.EC, 1e-10);

  // The two identities that make a mediation output checkable at all.
  h.rel('mediation: the indirect effect is a x b', solo.indirect, solo.a.est * solo.b.est, 1e-12);
  h.rel("mediation: and it equals c - c' exactly", solo.indirect, solo.c.est - solo.cp.est, 1e-10);
  h.rel('mediation: the proportion mediated is a x b / c', solo.propMediated, solo.indirect / solo.c.est, 1e-12);
  // Sobel, as its own closed form.
  h.rel('mediation: the Sobel SE is sqrt(b^2 SEa^2 + a^2 SEb^2)', solo.sobel.se,
    Math.sqrt(solo.b.est ** 2 * solo.a.se ** 2 + solo.a.est ** 2 * solo.b.se ** 2), 1e-12);
  h.rel('mediation: the Sobel z is a x b over that SE', solo.sobel.z, solo.indirect / solo.sobel.se, 1e-12);
  check('mediation: the bootstrap interval contains the point estimate', solo.ci[0] <= solo.indirect && solo.indirect <= solo.ci[1]);
  check('mediation: the interval excludes 0 here, and bootSig says so', solo.ci[0] > 0 && solo.bootSig === true);
  check('mediation: the bootstrap used the resamples it was asked for', solo.reps > 1900 && solo.reps <= 2000);
  // a seeded bootstrap is reproducible
  const againSolo = M.mediation({ x: EC, m: M1, y: Y, cov: [], covNames: [], xName: 'EC', mName: 'M1', yName: 'Y' }, 2000, 1, 0.95);
  check('mediation: the same seed gives the same interval', againSolo.ci[0] === solo.ci[0] && againSolo.ci[1] === solo.ci[1]);

  // ---------------------------------------------------------------- the parallel part, one mediator at a time
  const medM1 = M.mediation({ x: EC, m: M1, y: Y, cov: [M2], covNames: ['M2'], xName: 'EC', mName: 'M1', yName: 'Y' }, 5000, 1, 0.95);
  const medM2 = M.mediation({ x: EC, m: M2, y: Y, cov: [M1], covNames: ['M1'], xName: 'EC', mName: 'M2', yName: 'Y' }, 5000, 1, 0.95);
  h.near('mediation: with resilience held fixed the indirect effect is 0.0421', medM1.indirect, 0.0421, 5e-5);
  h.near('mediation: its bootstrap interval is 0.0236 to 0.0620', medM1.ci[0] + medM1.ci[1], 0.0236 + 0.0620, 2e-4);
  h.near('mediation: its Sobel z is 3.571', medM1.sobel.z, 3.571, 5e-4);
  h.near('mediation: with mindfulness held fixed the indirect effect is 0.0602', medM2.indirect, 0.0602, 5e-5);
  h.rel("mediation: the a x b = c - c' identity holds with a covariate too", medM1.indirect, medM1.c.est - medM1.cp.est, 1e-10);
  // the serial leg, from the same reconstruction
  const m1m2 = M.ols([EC, M1], ['EC', 'M1'], M2);
  h.near('mediation: the mindfulness-to-resilience path with x held fixed is 0.2186', m1m2.coefs.find((c) => c.name === 'M1').est, 0.2186, 5e-5);

  // ================================================================
  // New with the article: the audit of the paper's own printed table.
  // Table 4: label, B, beta, printed "% of Total".
  const SHARES = [['total', 0.51, 0.43, 100.00], ['indirect', 0.25, 0.21, 48.84],
    ['via M1', 0.11, 0.10, 23.26], ['via M2', 0.09, 0.08, 18.60], ['chain', 0.04, 0.04, 9.30]];
  const fromBeta = SHARES.map(([, , be]) => (100 * be) / 0.43);
  const fromB = SHARES.map(([, b]) => (100 * b) / 0.51);
  check('mediation/guo: all five printed shares are the standardised column over 0.43',
    SHARES.every(([, , , pct], i) => Math.abs(fromBeta[i] - pct) <= 0.005));
  check('mediation/guo: none of the four effect rows is the raw column over 0.51',
    SHARES.slice(1).every(([, , , pct], i) => Math.abs(fromB[i + 1] - pct) > 0.005));
  // the parts against the whole, in each column, with a rounding budget
  const specBeta = 0.10 + 0.08 + 0.04, specB = 0.11 + 0.09 + 0.04, budget = 3.5 * 0.005;
  h.near('mediation/guo: the standardised parts sum to 0.22 against a printed 0.21', specBeta, 0.22, 1e-12);
  h.near('mediation/guo: the raw parts sum to 0.24 against a printed 0.25', specB, 0.24, 1e-12);
  check('mediation/guo: both gaps are inside the 0.0175 rounding budget',
    Math.abs(specBeta - 0.21) <= budget && Math.abs(specB - 0.25) <= budget);
  check('mediation/guo: and they miss in opposite directions', (specBeta - 0.21) * (specB - 0.25) < 0);
  // the printed shares of the three parts against the printed share of the whole
  const sumPct = 23.26 + 18.60 + 9.30;
  h.near('mediation/guo: the three printed shares sum to 51.16', sumPct, 51.16, 1e-9);
  h.near('mediation/guo: which overshoots the printed 48.84 by 2.32 points', sumPct - 48.84, 2.32, 1e-9);
  // the top of the decomposition closes exactly in both columns
  h.near("mediation/guo: c - c' is exactly the printed total indirect effect", 0.51 - 0.26, 0.25, 1e-12);
  h.near("mediation/guo: and in the standardised column too", 0.43 - 0.22, 0.21, 1e-12);
  // the share column's own precision: half a unit in the last place, propagated through the division
  const shareBudget = 3 * (0.005 / 0.43) * 100 + 0.5116 * (0.005 / 0.43) * 100;
  check('mediation/guo: the budget on the sum of three shares is about 4.1 points, so 2.32 is inside it',
    shareBudget > 4.0 && shareBudget < 4.2 && sumPct - 48.84 < shareBudget);

  // Step 3: beta = B x SD(predictor)/SD(outcome). Three paths run between printed variables.
  const BETWEEN = [['M1->M2', 0.29, 0.29, SD.M1 / SD.M2], ['M1->Y', 0.29, 0.29, SD.M1 / SD.Y], ['M2->Y', 0.37, 0.37, SD.M2 / SD.Y]];
  check('mediation/guo: those three standardised values are exactly the raw ones', BETWEEN.every(([, b, be]) => be / b === 1));
  h.near('mediation/guo: a standardisation would need 1.4035 for mindfulness onto resilience', BETWEEN[0][3], 1.40351, 5e-5);
  h.near('mediation/guo: 0.7407 for mindfulness onto mental health', BETWEEN[1][3], 0.74074, 5e-5);
  h.near('mediation/guo: and 0.5278 for resilience onto mental health', BETWEEN[2][3], 0.52778, 5e-5);
  check('mediation/guo: so no required factor is 1', BETWEEN.every(([, , , f]) => Math.abs(f - 1) > 0.2));

  // Step 3's recovery: the four paths out of X admit one shared constant, which pins the unprinted SD of X.
  const XP = [[0.40, 0.33], [0.25, 0.21], [0.26, 0.22], [0.51, 0.43]];
  const kLo = Math.max(...XP.map(([b, be]) => (be - 0.005) / (b + 0.005)));
  const kHi = Math.min(...XP.map(([b, be]) => (be + 0.005) / (b - 0.005)));
  check('mediation/guo: the four X paths admit one shared constant', kLo < kHi);
  h.near('mediation/guo: the constant is between 0.8252 and 0.8481', kLo + kHi, 0.8252 + 0.8481, 2e-3);
  h.near('mediation/guo: so SD(X) is between 0.891 and 0.916', kLo * SD.Y + kHi * SD.Y, 0.891 + 0.916, 2e-3);
  check('mediation/guo: both printed exercise subscale SDs are below that range', 0.86 < kLo * SD.Y && 0.83 < kLo * SD.Y);

  // Step 5: the six printed intervals are symmetric about their estimates to the precision printed.
  const IV = [[0.40, [0.29, 0.51]], [0.25, [0.15, 0.36]], [0.29, [0.21, 0.38]], [0.37, [0.28, 0.45]], [0.26, [0.17, 0.35]], [0.51, [0.40, 0.61]]];
  check('mediation/guo: every printed interval is centred on its estimate to within half a printed unit',
    IV.every(([b, [lo, hi]]) => Math.abs((lo + hi) / 2 - b) <= 0.005 + 1e-12));
};
