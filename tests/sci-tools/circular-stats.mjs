// #T1636 Circular statistics. Reference numbers from Python 3: pingouin circ_mean, circ_r, circ_rayleigh, circ_vtest,
// circ_corrcl (its own documentation examples too), astropy.stats circvar and circstd, and pycircstat (CircStat port)
// kappa, mean confidence limits and watson_williams, on the made-up wind bearings below.
import * as C from '../../src/lib/sci/circular-stats.ts';

const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const rad = (xs) => xs.map((v) => (v * Math.PI) / 180);
export default async (check, h) => {
  const a = rad([20, 35, 45, 10, 355, 30, 60, 15, 5, 40, 25, 50]), b = rad([60, 75, 90, 55, 80, 70, 100, 65, 85, 45]), c = rad([100, 130, 115, 95, 140, 120, 105, 125, 110, 150, 135]);
  const d = C.describe(a);
  check('mean direction 27.5 deg and R-bar 0.94796 (pingouin, astropy)', near(C.toDeg(d.mean), 27.5, 1e-9) && near(d.r, 0.947962836524667, 1e-9));
  check('circular variance 0.052037 (astropy circvar) and angular deviation 0.322606 (astropy circstd)', near(d.variance, 0.05203716347533327, 1e-9) && near(d.angularDeviation, 0.3226055283944566, 1e-9));
  check('circular SD sqrt(-2 ln R) = 0.326925 (astropy circstd method circular)', near(d.sd, 0.3269250050813879, 1e-6));
  check('kappa estimate 7.5568 (CircStat)', near(d.kappa, 7.5568127, 1e-6));
  const ci = C.meanCI(a);
  check('95% CI of the mean direction 0.27217 to 0.68776 rad (CircStat)', near(ci.lo, 0.2721747853576236, 1e-9) && near(ci.hi, 0.6877563032392575, 1e-9));
  const ray = C.rayleigh(a);
  check('Rayleigh z 10.7836 and p 4.3968e-7 (pingouin)', near(ray.z, 10.783602473182711, 1e-9) && near(ray.p, 4.396766889649743e-7, 1e-6));
  const x = [0.785, 1.570, 3.141, 0.839, 5.934];
  check('Rayleigh doc example z 1.236, p 0.304844 (pingouin docs)', near(C.rayleigh(x).z, 1.236, 1e-3) && near(C.rayleigh(x).p, 0.304844, 1e-5));
  const v = C.vTest(x, 1);
  check('V test doc example V 2.486, p 0.057946 (pingouin docs)', near(v.V, 2.486, 1e-3) && near(v.p, 0.05794648732225438, 1e-6));
  check('V test toward 45 deg: V 10.849, p 4.7311e-6', near(C.vTest(a, Math.PI / 4).V, 10.849058710475344, 1e-9) && near(C.vTest(a, Math.PI / 4).p, 4.731144959690958e-6, 1e-6));
  const w2 = C.watsonWilliams([a, b]), w3 = C.watsonWilliams([a, b, c]);
  check('Watson-Williams, 2 groups: F 32.482, p 1.409e-5 (pycircstat)', near(w2.F, 32.481981, 1e-6) && near(w2.p, 1.4090114579230165e-5, 1e-5) && w2.df1 === 1 && w2.df2 === 20);
  check('Watson-Williams, 3 groups: F 72.056, p 3.5024e-12 (pycircstat)', near(w3.F, 72.056292, 1e-6) && near(w3.p, 3.502405237094919e-12, 1e-4) && w3.df2 === 30);
  const y = [2.1, 2.5, 3.0, 1.8, 1.2, 2.7, 3.4, 2.0, 1.5, 2.9, 2.4, 3.1];
  const cl = C.circLinear(a, y);
  check('circular-linear r 0.99132, p 0.0027497 (pingouin circ_corrcl)', near(cl.r, 0.991317936844416, 1e-9) && near(cl.p, 0.0027496888711803424, 1e-6));
  const d2 = C.circLinear(x, [1.593, 1.291, -0.248, -2.892, 0.102]);
  check('circular-linear doc example r 0.109, p 0.971 (pingouin docs)', near(d2.r, 0.109, 2e-3) && near(d2.p, 0.971, 1e-3));
  // wrap-around: 350 and 10 degrees average to north, not south
  check('mean of 350 and 10 degrees is 0, not 180', near(Math.min(C.toDeg(C.describe(rad([350, 10])).mean), 360 - C.toDeg(C.describe(rad([350, 10])).mean)), 0, 1e-9));
  // edge cases
  check('opposite angles: R 0, SD infinite, CI not available', C.describe(rad([0, 180])).r < 1e-12 && Number.isNaN(C.meanCI(rad([0, 180])).half));
  let msg = ''; try { C.watsonWilliams([a]); } catch (e) { msg = e.message; }
  check('Watson-Williams with one group gives a plain message', /at least 2 groups/.test(msg));
  check('times of day: 06:00 is 90 deg, 6 pm in 12-hour clock is 270', near(C.toDeg(C.toAngle('06:00', 'time')), 90, 1e-9) && near(C.toDeg(C.toAngle('6:00 pm', 'time')), 270, 1e-9) && Number.isNaN(C.toAngle('25:00', 'time')));
  check('day of year 365 wraps to 0; month 3 is 90 deg', near(C.toDeg(C.toAngle('365', 'doy')), 0, 1e-9) && near(C.toDeg(C.toAngle('3', 'month')), 90, 1e-9));
  const t = C.readData('Group,Hour\nA,23:30\nA,00:30\nB,12:00\nB,oops', 'time', { angle: 1, group: 0, linear: -1 });
  check('readData: header, groups, one bad row counted', t.angles.length === 3 && t.bad === 1 && t.names.join() === 'A,B' && C.formatValue(C.describe(t.angles.slice(0, 2)).mean, 'time') === '00:00');
  check('binCounts puts 350 deg in the last of 12 bins', C.binCounts(rad([350, 10, 15]), 12).join() === '2,0,0,0,0,0,0,0,0,0,0,1');
  // New with src/blog/discoveries/dung-beetle-assemblage-circular-mean-from-species-table.md:
  // pooling per-group resultants, pinned to the species table of Lobo and Cuesta (2021), PeerJ 9: e11786 (CC BY 4.0).
  // Everything here is a closed form or the paper's own printed assemblage row.
  const D2R = Math.PI / 180, wrapDeg = (a) => ((a % 360) + 360) % 360;
  // n angles in two symmetric arms about theta (plus one on theta when n is odd) whose mean vector length is r.
  const scaffold = (theta, r, n) => {
    const out = [], odd = n % 2 === 1;
    const c = odd ? (n * r - 1) / (n - 1) : r;
    const d = (Math.acos(Math.min(1, Math.max(-1, c))) * 180) / Math.PI;
    if (odd) out.push(theta);
    for (let i = 0; i < Math.floor(n / 2); i++) out.push(theta + d, theta - d);
    return out.map(wrapDeg);
  };
  // Two angles symmetric about a direction have r = cos(delta) exactly.
  h.rel('circular: two angles 120 deg apart give r = cos 60 = 1/2', C.describe(rad([60, -60])).r, 0.5, 1e-12);
  h.rel('circular: two angles 90 deg apart give r = 1/sqrt(2)', C.describe(rad([45, -45])).r, Math.SQRT1_2, 1e-12);
  // The circular standard deviation is sqrt(-2 ln r), so r = exp(-1/2) gives exactly one radian.
  h.rel('circular: SD is sqrt(-2 ln r), so r = e^(-1/2) gives 1 radian', C.describe(rad([Math.acos(Math.exp(-0.5)) * 180 / Math.PI, -Math.acos(Math.exp(-0.5)) * 180 / Math.PI])).sd, 1, 1e-12);
  // The Rayleigh statistic is exactly n r^2.
  const big = rad(scaffold(106.5, 0.828, 3152));
  h.rel('circular: Rayleigh z is exactly n r^2 (3152 x 0.828^2)', C.rayleigh(big).z, 3152 * 0.828 ** 2, 1e-10);
  h.rel('circular: and the scaffold reproduces its own r', C.describe(big).r, 0.828, 1e-12);
  // Resultants add: same direction adds, opposite directions subtract.
  const sameDir = rad([...scaffold(100, 0.6, 50), ...scaffold(100, 0.9, 30)]);
  h.rel('circular: resultants add when two groups share a direction', C.describe(sameDir).R, 50 * 0.6 + 30 * 0.9, 1e-10);
  const oppDir = rad([...scaffold(100, 0.6, 50), ...scaffold(280, 0.9, 30)]);
  h.rel('circular: and subtract when the directions are opposite', C.describe(oppDir).R, Math.abs(50 * 0.6 - 30 * 0.9), 1e-9);
  // The paper's assemblage rows, rebuilt from its 34-species table: [seasonal dir, seasonal r, n, diel dir, diel r].
  const BEETLES = [[204.8, 0.747, 27, 335.6, 0.795], [217.7, 0.952, 666, 181.6, 0.966], [179.5, 0.911, 19, 200.5, 0.841],
    [159.1, 0.787, 111, 183.4, 0.926], [143.5, 0.514, 167, 184.4, 0.956], [139.5, 0.978, 89, 172.5, 0.902],
    [140.9, 0.936, 54, 173.9, 0.933], [151.9, 0.970, 114, 179.4, 0.942], [184.8, 0.523, 36, 177.6, 0.879],
    [233.5, 0.950, 31, 180.4, 0.928], [148.3, 0.658, 1926, 183.3, 0.933], [134.0, 0.983, 30, 175.3, 0.944],
    [203.0, 0.841, 156, 186.2, 0.948], [139.1, 0.957, 649, 180.6, 0.959], [138.7, 0.952, 62, 180.7, 0.951],
    [116.3, 0.854, 55, 191.3, 0.853], [159.9, 0.642, 171, 188.6, 0.886], [136.9, 0.891, 233, 186.4, 0.795],
    [205.4, 0.839, 99, 328.6, 0.591], [170.5, 0.954, 1834, 181.4, 0.934], [133.7, 0.995, 50, 188.2, 0.824],
    [118.4, 0.941, 72, 188.7, 0.854], [106.5, 0.828, 3152, 185.7, 0.884], [298.7, 0.983, 990, 183.0, 0.549],
    [309.4, 0.564, 68, 184.7, 0.765], [307.2, 0.978, 1058, 183.9, 0.785], [209.8, 0.964, 340, 181.5, 0.944],
    [210.5, 0.673, 40, 240.3, 0.202], [270.7, 0.999, 17, 226.3, 0.891], [149.2, 0.915, 31, 178.5, 0.966],
    [138.5, 0.982, 65, 198.1, 0.787], [210.9, 0.512, 2676, 223.3, 0.810], [259.5, 0.884, 32, 280.4, 0.963],
    [284.3, 0.771, 19, 273.2, 0.883]];
  const pool = (dirIdx, rIdx) => { const a = []; for (const row of BEETLES) a.push(...scaffold(row[dirIdx], row[rIdx], row[2])); return C.describe(rad(a)); };
  const season = pool(0, 1), diel = pool(3, 4);
  h.near('circular: the 34 species pool to the published seasonal 167.1 deg, r 0.406', wrapDeg(C.toDeg(season.mean)), 167.142, 5e-3);
  h.near('circular: seasonal mean vector length 0.405431', season.r, 0.405431, 5e-6);
  h.near('circular: and to the published daily 190.4 deg, r 0.816', wrapDeg(C.toDeg(diel.mean)), 190.418, 5e-3);
  h.near('circular: daily mean vector length 0.817555', diel.r, 0.817555, 5e-6);
  check('circular: the pool holds the 15,139 individuals the species table lists', season.n === 15139 && diel.n === 15139);
  // Watson-Williams degrees of freedom: 3 groups of 34 values give (2, 31), as the paper reports.
  const wwGroups = [BEETLES.slice(0, 18), BEETLES.slice(18, 28), BEETLES.slice(28)].map((g) => rad(g.map((r) => r[0])));
  const wwFit = C.watsonWilliams(wwGroups);
  check('circular: Watson-Williams on 3 groups of 34 gives df (2, 31)', wwFit.df1 === 2 && wwFit.df2 === 31 && wwFit.N === 34 && wwFit.k === 3);
};
