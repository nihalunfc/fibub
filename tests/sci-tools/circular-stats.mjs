// #T1530 Circular statistics. Reference numbers from Python 3: pingouin circ_mean, circ_r, circ_rayleigh, circ_vtest,
// circ_corrcl (its own documentation examples too), astropy.stats circvar and circstd, and pycircstat (CircStat port)
// kappa, mean confidence limits and watson_williams, on the made-up wind bearings below.
import * as C from '../../src/lib/sci/circular-stats.ts';

const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const rad = (xs) => xs.map((v) => (v * Math.PI) / 180);
export default async (check) => {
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
};
