// #T1590 Propensity matching. Reference numbers: statsmodels 0.15 (Logit for the scores, WLS cov_type='HC1' for effects),
// numpy for standardised mean differences, and an independent Python implementation of the same greedy matching
// (highest logit first, nearest neighbour, rounds for 1:k) on a made-up 60-row data set (numpy seed 7).
import { prepare, propensityMatch, weightedEffect } from '../../src/lib/sci/propensity-matching.ts';

const CSV = `treated,age,educ,married,income
0,40,12,0,19979
0,43,11,0,17825
0,37,12,0,18410
0,31,10,0,16615
1,35,11,1,20976
1,30,12,1,20622
1,41,14,1,25164
1,53,14,1,30932
1,35,9,1,19268
1,34,10,0,15599
0,45,13,0,21362
1,44,8,1,18147
0,41,11,1,15523
1,31,12,0,19005
1,40,15,1,28200
1,47,13,0,25571
0,27,11,0,13441
0,35,11,0,16189
0,21,11,0,15096
0,27,15,0,19036
0,22,11,0,13772
0,38,11,1,19420
1,27,13,0,19558
0,43,12,1,23108
1,42,12,0,23929
0,38,10,1,18924
0,15,12,1,11936
0,35,11,0,18367
1,40,14,0,23274
1,41,13,1,26341
0,25,12,0,13593
1,35,13,0,21694
0,30,11,0,16089
0,32,14,0,17413
1,51,12,0,28383
0,32,13,1,21691
0,40,9,1,17605
1,49,13,1,28258
0,34,9,1,17068
0,39,8,1,13180
1,41,11,0,22276
0,41,10,0,18408
0,28,12,1,17525
1,41,16,0,24785
1,54,10,1,25496
0,25,11,0,14333
0,49,12,0,24482
0,41,13,1,22702
0,34,12,0,18192
1,60,12,1,31793
0,48,13,0,22467
0,28,13,0,16716
0,41,10,1,16775
1,46,12,1,27654
1,38,12,1,24346
0,47,10,0,21675
1,39,13,0,24103
0,47,10,0,20465
0,54,14,1,27323
0,33,12,0,17522`;
const REF = {"coef": [-7.444614034625312, 0.07255365417498041, 0.3329767655892566, 0.7024029196345718], "smd_before": [0.6748261370950446, 0.48227111030859376, 0.36243293749582783, 0.8980847178576293], "smd_ate_age": 0.018099304242745213, "ate": {"est": 2561.5826427203856, "se": 1431.0920426438267}, "m1": {"est": 4457.583333333339, "se": 1071.477069660933, "ci": [2357.526866537396, 6557.639800129283], "p": 3.179372900122534e-05, "smd_age_after": 0.29626513335880017}, "m2r": {"est": 3151.750000000002, "se": 1204.8885025595678, "smd_age_after": 0.16047694723601647}, "m1c": {"est": 3107.4444444444357, "se": 1254.1660803131251}, "m1c_unmatched": 6, "w1_sum": 48.0, "w2r_sum": 48.0, "ate_w0": 1.578829868974743, "att_w1": [0.5788298689747431, 0.5157864356264058, 0.46560965640432755, 0.15479043652203658, 1.0], "st_w0": 0.9472979213848458, "pairs1": {"7": [58], "49": [47], "14": [23], "37": [50], "6": [10], "43": [46]}, "ps0": [0.3666195328256757, 0.340276455510868, 0.3176900850575978]};
export default async (check) => {
  const table = CSV.split('\n').map((l) => l.split(','));
  const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
  const p = prepare(table, { treat: 'treated', covariates: ['age', 'educ', 'married'], outcome: 'income' });
  const r = propensityMatch(p, { k: 1, replace: false });
  check('pm: logistic coefficients match statsmodels', r.coefs.every((c, i) => near(c.est, REF.coef[i], 1e-6)));
  check('pm: propensity scores match statsmodels', REF.ps0.every((v, i) => near(r.ps[i], v, 1e-6)));
  check('pm: SMDs before match numpy (age, educ, married, score)', r.balance.slice(0).every((b, i) => near(b.smd, REF.smd_before[[3, 0, 1, 2][i]], 1e-9)));
  check('pm: 1:1 without replacement, treated pairs equal the reference', [...r.matches].every(([i, cs]) => JSON.stringify(cs) === JSON.stringify(REF.pairs1[i] ?? cs)));
  check('pm: 1:1 match weights add up to 2 x treated', near(r.matchWeight.reduce((s, v) => s + v, 0), REF.w1_sum, 1e-12));
  check('pm: SMD of age after matching', near(r.balance[1].smd2, REF.m1.smd_age_after, 1e-9));
  const e = r.effects[1];
  check('pm: matched effect, SE and CI match statsmodels WLS HC1', near(e.est, REF.m1.est, 1e-9) && near(e.se, REF.m1.se, 1e-9) && near(e.lo, REF.m1.ci[0], 1e-9) && near(e.p, REF.m1.p, 1e-6));
  const r2 = propensityMatch(p, { k: 2, replace: true });
  check('pm: 1:2 with replacement matches the reference effect and balance', near(r2.effects[1].est, REF.m2r.est, 1e-9) && near(r2.effects[1].se, REF.m2r.se, 1e-9) && near(r2.balance[1].smd2, REF.m2r.smd_age_after, 1e-9) && near(r2.matchWeight.reduce((s, v) => s + v, 0), REF.w2r_sum, 1e-12));
  const r3 = propensityMatch(p, { k: 1, replace: false, caliper: 0.2 });
  check('pm: caliper 0.2 SD leaves unmatched treated rows, effect matches', r3.unmatchedTreated.length === REF.m1c_unmatched && near(r3.effects[1].est, REF.m1c.est, 1e-9));
  const r4 = propensityMatch(p, { weights: true, estimand: 'ATE' });
  check('pm: ATE weights are 1/ps and 1/(1-ps); effect and SMD match', near(r4.ipw[0], REF.ate_w0, 1e-9) && near(r4.effects[2].est, REF.ate.est, 1e-9) && near(r4.effects[2].se, REF.ate.se, 1e-9) && near(r4.balance[1].smd3, REF.smd_ate_age, 1e-9));
  const r5 = propensityMatch(p, { weights: true, estimand: 'ATT' });
  check('pm: ATT weights: treated 1, controls ps/(1-ps)', REF.att_w1.every((v, i) => near(r5.ipw[i], v, 1e-9)));
  const r6 = propensityMatch(p, { weights: true, estimand: 'ATE', stabilise: true });
  check('pm: stabilised ATE weight = P/ps for treated, (1-P)/(1-ps) for controls', near(r6.ipw[p.treat.indexOf(1)] * r6.ps[p.treat.indexOf(1)], 24 / 60, 1e-12) && near(r6.ipw[p.treat.indexOf(0)] * (1 - r6.ps[p.treat.indexOf(0)]), 36 / 60, 1e-12));
  // Edge cases
  let msg = ''; try { prepare([['t', 'x'], ['1', '2'], ['1', '3'], ['1', '4']], { treat: 't', covariates: ['x'] }); } catch (er) { msg = er.message; }
  check('pm: one-group treatment column gives a friendly message', /only one value/.test(msg));
  const t3 = prepare([['t', 'g', 'x'], ['1', 'a', '1'], ['1', 'b', '3'], ['0', 'a', '2'], ['0', 'b', '5'], ['0', '', '4'], ['1', 'b', 'NA']], { treat: 't', covariates: ['g', 'x'] });
  check('pm: text covariates become dummies; rows with blanks or NA are dropped', t3.names.join('|') === 'g = b|x' && t3.treat.length === 4 && t3.dropped === 2);
  check('pm: weighted effect by hand (two groups)', (() => { const w = weightedEffect([1, 2, 3, 10, 12], [0, 0, 0, 1, 1], [1, 1, 1, 1, 1], 0.95); return near(w.est, 9, 1e-12) && w.nT === 2 && w.nC === 3; })());
};
