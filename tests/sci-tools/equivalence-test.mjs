// #T1347 Equivalence test (TOST), checked against statsmodels 0.15 ttost_ind (Welch and pooled) and ttost_paired, scipy
// ttest_1samp with one-sided alternatives (one-sample and non-inferiority), and a hand-derived example: two groups of 50,
// means 5.2 and 5.0, SD 1.0, bounds +-0.5: SE = sqrt(1/50 + 1/50) = 0.2, t_lower = (0.2 + 0.5) / 0.2 = 3.5, t_upper = (0.2 - 0.5) / 0.2 = -1.5,
// df = 98, so p_upper = P(T98 < -1.5) = 0.0685 and the TOST p is 0.0685 (not equivalent at 0.05, equivalent at 0.10).
import { equivalence, smallestEquivalentBound } from '../../src/lib/sci/equivalence-test.ts';
const X = [24.1, 23.8, 25.2, 24.6, 23.9, 24.4, 25.0, 24.2, 24.7, 23.7, 24.5, 24.9], Y = [24.5, 24.0, 25.1, 24.9, 24.3, 24.2, 25.3, 24.0, 24.4, 24.1, 24.8, 25.2];
const Z = [24.3, 24.9, 23.9, 25.1, 24.6, 24.0, 24.8, 25.3, 24.4, 24.2];
const A = [98.4, 98.9, 99.1, 98.2, 98.6, 99.0, 98.7, 98.5, 98.8, 98.3, 98.9, 98.6];
const REF = {"two_welch": [0.044339595320666815, 1.7917374816326521, 0.044339595320666815, 19.536217383825786, -3.094819286456393, 0.0029122937126659955, 19.536217383825786], "two_student": [0.044694918689953796, 1.7852873707098087, 0.044694918689953796, 20.0, -3.0836781857714817, 0.002928797527323174, 20.0], "paired": [0.0004330244683756805, 4.524196550812057, 0.0004330244683756805, 11.0, -8.402079308650977, 2.0428379746760027e-06, 11.0], "one": [0.007941232548019646, 4.473816893211293, 0.00047047450132900237, -2.846974386589351, 0.007941232548019646], "noninf": [3.2315689648657546, 0.003996446378023962], "sdref": 0.4787663017769441, "sdpool": 0.4796700254688983, "ttwo_welch": [-0.651540902411905, 0.5222888530083671], "hand": [3.4999999999999996, -1.4999999999999998, 0.0003508808853598558, 0.06841461205304088]};
const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
export default async (check, h) => {
  let r = equivalence({ design: 'two', x: X, y: Z, lower: -0.5, upper: 0.5, welch: true });
  let R = REF.two_welch;
  check('equivalence: Welch TOST t values and df match statsmodels ttost_ind', near(r.tL, R[1], 1e-7) && near(r.tU, R[4], 1e-7) && near(r.df, R[3], 1e-7));
  check('equivalence: Welch TOST p-values match', near(r.pL, R[2], 1e-5) && near(r.pU, R[5], 1e-5) && near(r.p, R[0], 1e-5));
  r = equivalence({ design: 'two', x: X, y: Z, lower: -0.5, upper: 0.5, welch: false }); R = REF.two_student;
  check('equivalence: Student (pooled) TOST matches statsmodels', near(r.tL, R[1], 1e-7) && near(r.tU, R[4], 1e-7) && r.df === 20 && near(r.p, R[0], 1e-5));
  check('equivalence: 90% CI inside bounds exactly when p < alpha', [0.2, 0.3, 0.5, 0.8].every((b) => { const q = equivalence({ design: 'two', x: X, y: Z, lower: -b, upper: b }); return (q.ciLo > -b && q.ciHi < b) === q.equivalent; }));
  r = equivalence({ design: 'paired', x: X, y: Y, lower: -0.5, upper: 0.5 }); R = REF.paired;
  check('equivalence: paired TOST matches ttost_paired', near(r.tL, R[1], 1e-7) && near(r.tU, R[4], 1e-7) && r.df === 11 && near(r.p, R[0], 1e-5) && r.equivalent);
  r = equivalence({ design: 'one', x: A, mu0: 98.6, lower: -0.3, upper: 0.3 }); R = REF.one;
  check('equivalence: one-sample TOST matches scipy one-sided t tests', near(r.tL, R[1], 1e-7) && near(r.tU, R[3], 1e-7) && near(r.p, R[0], 1e-5));
  r = equivalence({ design: 'paired', x: X, y: Y, kind: 'noninf-lower', lower: -0.4, upper: 0 });
  check('equivalence: non-inferiority uses one bound only and matches scipy', near(r.tL, REF.noninf[0], 1e-7) && near(r.p, REF.noninf[1], 1e-5) && r.ciHi === Infinity && r.upperRaw === Infinity);
  r = equivalence({ design: 'two', kind: 'equivalence', summary: { n1: 50, m1: 5.2, s1: 1, n2: 50, m2: 5.0, s2: 1 }, welch: false, lower: -0.5, upper: 0.5 });
  check('equivalence: hand-derived t values 3.5 and -1.5, df 98', near(r.se, 0.2) && near(r.tL, 3.5) && near(r.tU, -1.5) && r.df === 98 && near(r.p, REF.hand[3], 1e-6) && !r.equivalent);
  const r10 = equivalence({ design: 'two', summary: { n1: 50, m1: 5.2, s1: 1, n2: 50, m2: 5.0, s2: 1 }, welch: false, lower: -0.5, upper: 0.5, alpha: 0.1 });
  check('equivalence: same data is equivalent at alpha 0.10', r10.equivalent && near(r10.ciLevel, 0.8));
  const rd = equivalence({ design: 'two', x: X, y: Z, lower: -0.7, upper: 0.7, boundsIn: 'd', welch: true });
  check('equivalence: bounds in Cohen d are multiplied by the average SD', near(rd.upperRaw, 0.7 * REF.sdref, 1e-9) && near(rd.lowerRaw, -0.7 * REF.sdref, 1e-9));
  const rs = equivalence({ design: 'two', x: X, y: Z, lower: -0.7, upper: 0.7, boundsIn: 'd', welch: false });
  check('equivalence: Student with d bounds uses the pooled SD', near(rs.sdRef, REF.sdpool, 1e-9));
  check('equivalence: ordinary two-sided Welch t test is reported too', near(equivalence({ design: 'two', x: X, y: Z, lower: -1, upper: 1 }).tTwo, REF.ttwo_welch[0], 1e-7) && near(equivalence({ design: 'two', x: X, y: Z, lower: -1, upper: 1 }).pTwo, REF.ttwo_welch[1], 1e-5));
  check('equivalence: smallest equivalent bound is the larger CI limit', near(smallestEquivalentBound(r10), Math.max(Math.abs(r10.ciLo), Math.abs(r10.ciHi))));
  const bad = (f) => { try { f(); return ''; } catch (e) { return e.message; } };
  check('equivalence: bounds the wrong way round give a message', bad(() => equivalence({ design: 'one', x: A, lower: 0.5, upper: -0.5 })).includes('lower bound must be below'));
  check('equivalence: identical values give a message, not NaN', bad(() => equivalence({ design: 'one', x: [1, 1, 1], lower: -1, upper: 1 })).includes('standard error is 0'));
  check('equivalence: unequal pair lengths give a message', bad(() => equivalence({ design: 'paired', x: [1, 2, 3], y: [1, 2], lower: -1, upper: 1 })).includes('same number'));
  // --- New with the article "Three "no gender difference" results in a physics-simulation study, tested for
  // equivalence" (src/blog/discoveries/gender-gap-electricity-simulations-equivalence-not-shown.md). Summary
  // statistics printed in SHS Web of Conferences 214, 01004 (2025); pooled variances, as the printed df of n - 2 show.
  const CELLS = [
    ['Control pre', { n1: 31, m1: 11.43, s1: 2.38, n2: 34, m2: 9.53, s2: 3.09 }, 2.760, 63],
    ['Control post', { n1: 31, m1: 11.68, s1: 2.28, n2: 34, m2: 10.34, s2: 2.94 }, 2.044, 63],
    ['Sim pre', { n1: 33, m1: 11.27, s1: 2.17, n2: 29, m2: 9.89, s2: 3.01 }, 2.080, 60],
    ['Sim post', { n1: 33, m1: 13.03, s1: 2.98, n2: 29, m2: 12.14, s2: 3.26 }, 1.125, 60],
    ['Control motivation', { n1: 31, m1: 36.09, s1: 3.07, n2: 34, m2: 36.79, s2: 3.15 }, -0.902, 63],
    ['Sim motivation', { n1: 33, m1: 48.60, s1: 4.08, n2: 29, m2: 48.58, s2: 3.90 }, 0.019, 60],
  ];
  const go = (s, margin) => equivalence({ design: 'two', welch: false, summary: s, lower: -margin, upper: margin, boundsIn: 'd' });
  let worstT = 0, dfOk = true;
  for (const [, s, tPrinted, dfPrinted] of CELLS) { const q = go(s, 0.5); worstT = Math.max(worstT, Math.abs(q.tTwo - tPrinted)); if (q.df !== dfPrinted) dfOk = false; }
  h.near('equivalence: six published t values reproduce from the printed means and SDs (electricity study)', worstT, 0, 0.009);
  check('equivalence: the pooled df of those six tests are 63, 63, 60, 60, 63 and 60', dfOk);
  // pooled SE in closed form for the control-arm pre-test cell
  const sp = Math.sqrt((30 * 2.38 ** 2 + 33 * 3.09 ** 2) / 63);
  h.near('equivalence: pooled SE is sp * sqrt(1/n1 + 1/n2)', go(CELLS[0][1], 0.5).se, sp * Math.sqrt(1 / 31 + 1 / 34), 1e-12);
  // only the simulation arm's motivation comparison is equivalent at half a standard deviation
  check('equivalence: one of the three null results is equivalent at d = 0.5', [3, 4, 5].map((i) => go(CELLS[i][1], 0.5).equivalent).join() === 'false,false,true');
  h.near('equivalence: its TOST p at d = 0.5 is 0.0282', go(CELLS[5][1], 0.5).p, 0.0282, 1e-4);
  const r5 = go(CELLS[5][1], 0.5);
  h.near('equivalence: the smallest margin it supports is d = 0.4302', smallestEquivalentBound(r5) / r5.sdRef, 0.4302, 1e-4);
  h.near('equivalence: the TOST p at that smallest margin is exactly alpha', go(CELLS[5][1], smallestEquivalentBound(r5) / r5.sdRef).p, 0.05, 1e-6);
  check('equivalence: verdict matches the interval rule for every margin, all three null cells', [3, 4, 5].every((i) => [0.2, 0.4, 0.5, 0.6, 0.8, 1.0, 1.2].every((m) => { const q = go(CELLS[i][1], m); return (q.ciLo > q.lowerRaw && q.ciHi < q.upperRaw) === q.equivalent; })));
};
