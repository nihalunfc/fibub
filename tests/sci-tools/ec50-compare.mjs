// #T1641 EC50 compare. Reference: scipy.optimize.curve_fit (scipy 1.x, xtol = ftol = 1e-14) on the stacked data of the three
// example curves with each sharing pattern fitted as one global model; the extra sum-of-squares F statistic, its p value
// (scipy.stats.f.sf) and the corrected Akaike criterion (n ln(SS/n) + 2K + 2K(K+1)/(n-K-1), K = parameters + 1) computed
// by hand from the residual sums of squares.
import { parseDatasets, compareCurves, fitGlobal, EXAMPLE } from '../../src/lib/sci/ec50-compare.ts';
import { parseTable } from '../../src/lib/sci/num.ts';

const REF = {"sep": {"p": [2.3104071948128335, 1.5635339050183992, 2.538473313989977, 101.49859118875858, 101.17106192863594, 100.46571276462677, 0.6597796332567046, 1.081349664892447, 0.9446879889305925, -1.0511783852666625, -0.9427636119266466, -0.9836441233487282], "sse": 181.9406927059462, "df": 42, "k": 12}, "ec50": {"p": [-1.7395292927243624, 4.795320449704845, 3.756686570670901, 95.99931155163381, 106.95101557883349, 102.18671360453334, 0.8768195305454765, -1.0310860115471254, -0.8636567423490206, -0.9702816275210628], "sse": 764.1865076880152, "df": 44, "k": 10}, "hill": {"p": [1.6846328544699753, 2.4078373344038395, 2.676721964212914, 102.54803618352825, 100.43657082413188, 100.31961732388089, 0.6546957004600942, 1.0799771619804825, 0.9447703646526063, -0.9933371815276589], "sse": 190.05404233810415, "df": 44, "k": 10}, "sep_tb": {"p": [2.202380294183967, 100.9945527404409, 0.6673195525001129, 1.0751225081774454, 0.9421412607531182, -1.0594566588660854, -0.9593409557226094, -0.9653184103423114], "sse": 184.30152755326142, "df": 46, "k": 8}, "ec50_tb": {"p": [2.318716509937045, 101.51052236839179, 0.880181712705453, -1.000706457265213, -0.9163126478827757, -0.9539961694927197], "sse": 1474.0314195173278, "df": 48, "k": 6}, "all": {"p": [2.1968116897454806, 101.29027712518459, 0.8879806711827788, -0.9580535612399366], "sse": 1488.0041178610522, "df": 50, "k": 4}, "F_ec50": 67.20410883773579, "F_hill": 0.9364608859145497, "F_all": 37.68718740203087, "F_ec50_tb": 160.95247776283878, "p_ec50": 8.153424303331743e-14, "p_hill": 0.40004365413304077, "p_all": 9.51485085391085e-17, "p_ec50_tb": 1.7041603756144216e-21, "aicc_sep": 100.69362305032601, "aicc_ec50": 171.37641725801026};
export default async (check) => {
  const rel = (a, b, t = 1e-5) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
  const { datasets } = parseDatasets(parseTable(EXAMPLE));
  check('ec50: three curves, replicates grouped by column name, 18 points each', datasets.length === 3 && datasets.every((d) => d.x.length === 18) && datasets[0].name === 'Drug A');
  const c = compareCurves(datasets, { test: 'ec50' });
  const sep = REF.sep.p;
  check('ec50: separate 4PL parameters match scipy curve_fit', c.alt.curves.every((q, i) => rel(q.bottom, sep[i]) && rel(q.top, sep[3 + i]) && rel(q.logEc50, sep[6 + i]) && rel(q.hill, sep[9 + i])));
  check('ec50: separate SS and df match scipy', rel(c.alt.sse, REF.sep.sse, 1e-7) && c.alt.df === REF.sep.df);
  check('ec50: EC50-shared model SS matches scipy', rel(c.nul.sse, REF.ec50.sse, 1e-6) && c.nul.df === REF.ec50.df);
  check('ec50: F test for a common EC50 = hand-computed F with the right p', rel(c.F, REF.F_ec50, 1e-5) && c.dfNum === 2 && c.dfDen === 42 && rel(c.p, REF.p_ec50, 1e-4));
  const h = compareCurves(datasets, { test: 'hill' });
  check('ec50: F test for a common Hill slope matches, and is not significant', rel(h.F, REF.F_hill, 1e-5) && rel(h.p, REF.p_hill, 1e-5) && h.p > 0.05);
  const a = compareCurves(datasets, { test: 'all' });
  check('ec50: all parameters shared: F on 8 and 42 df', rel(a.F, REF.F_all, 1e-5) && a.dfNum === 8 && rel(a.p, REF.p_all, 1e-3));
  const tb = compareCurves(datasets, { test: 'ec50', shareTopBottom: true });
  check('ec50: shared top and bottom: global fit and F match scipy', rel(tb.alt.sse, REF.sep_tb.sse, 1e-6) && rel(tb.nul.sse, REF.ec50_tb.sse, 1e-6) && rel(tb.F, REF.F_ec50_tb, 1e-5) && tb.dfDen === 46);
  check('ec50: AICc matches the formula and prefers separate EC50s', rel(c.aic.alt, REF.aicc_sep, 1e-6) && rel(c.aic.nul, REF.aicc_ec50, 1e-6) && c.aic.preferred === 'separate' && c.aic.probAlt > 0.999);
  const hp = h.aic;
  check('ec50: AICc prefers a shared Hill slope here (probabilities add to 1)', hp.preferred === 'shared' && Math.abs(hp.probNull + hp.probAlt - 1) < 1e-12);
  // Relative potency by hand from the separate fits: ref EC50 / EC50 of the curve; CI uses the log-scale SEs.
  const r = c.potency;
  const e = c.alt.curves.map((q) => 10 ** q.logEc50);
  check('ec50: relative potency = EC50(ref) / EC50(curve); the reference is 1', r[0].ratio === 1 && rel(r[1].ratio, e[0] / e[1], 1e-12) && rel(r[2].ratio, e[0] / e[2], 1e-12) && r[1].lo < r[1].ratio && r[1].ratio < r[1].hi);
  const g = fitGlobal(datasets, { bottom: false, top: false, logEc50: false, hill: false }, { bottom: 0, top: 100 });
  check('ec50: bottom and top fixed at 0 and 100 are not fitted', g.curves.every((q) => q.bottom === 0 && q.top === 100) && g.df === 54 - 6);
  // Edge cases
  let m1 = '', m2 = '', m3 = '';
  try { parseDatasets(parseTable('dose\tA\n1\t5\n2\t6\n3\t7\n4\t8')); } catch (er) { m1 = er.message; }
  try { parseDatasets(parseTable('dose\tA\tB\n1\t5\t5\n2\t6\t6\n3\t7\t7')); } catch (er) { m2 = er.message; }
  try { parseDatasets(parseTable('dose\tA\tB\n-1\t5\t5\n1\t6\t6\n2\t7\t7\n3\t9\t9\n4\t9\t9')); } catch (er) { m3 = er.message; }
  check('ec50: one curve, too few doses and negative doses give friendly messages', /Only one curve/.test(m1) && /at least 4 different doses/.test(m2) && /cannot be negative/.test(m3));
  const long = parseDatasets(parseTable('dose,resp,drug\n1,98,X\n3,80,X\n10,50,X\n30,20,X\n100,5,X\n1,99,Y\n3,90,Y\n10,70,Y\n30,40,Y\n100,10,Y'));
  check('ec50: long format (dose, response, curve name) is read', long.datasets.length === 2 && long.datasets[1].name === 'Y' && long.datasets[1].x.length === 5);
};
