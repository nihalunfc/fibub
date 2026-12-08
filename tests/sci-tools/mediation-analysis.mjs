// #T1637 Mediation analysis. Reference numbers from Python 3: statsmodels OLS (paths, standard errors, p, simple slopes
// from the coefficient covariance, R-squared change) and pingouin.mediation_analysis (indirect effect = c - c',
// Sobel by hand), on a made-up data set of 40 rows (numpy default_rng(42) and (7), rounded to 2 decimals). The seeded
// bootstrap CI is compared with a 40,000-resample numpy bootstrap [0.0099, 0.5822]; Johnson-Neyman roots solve the
// same quadratic with numpy.roots on the statsmodels covariance matrix.
import * as M from '../../src/lib/sci/mediation-analysis.ts';

const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const DATA = 'x,m,y,cov,w,y2,y3\n5.46,3.95,2.34,0.74,2.03,5.92,-0.27\n3.44,1.56,1.86,0.54,2.27,5.51,0.66\n6.13,3.11,2.73,-0.67,5.13,13.86,8.21\n6.41,3.53,4.5,0.23,2.18,7.47,-0.97\n2.07,0.08,1.34,0.12,3.84,2.3,1.35\n3.05,2.38,2.24,0.22,2.1,3.43,-1.15\n5.19,2.91,4.3,0.87,3.93,8.51,4.45\n4.53,2.8,1.21,0.22,3.38,6.06,4.31\n4.97,3.67,2.46,0.68,2.84,5.91,1.08\n3.72,2.7,1.2,0.07,2.96,5.15,0.79\n6.32,4.54,3.26,0.29,2.35,8.08,1.19\n6.17,3.79,2.0,0.63,3.45,8.39,4.18\n5.1,2.2,2.17,-1.46,2.55,6.37,1.13\n6.69,3.84,2.91,-0.32,1.77,5.53,-2.3\n5.7,1.59,0.28,-0.47,1.72,4.76,-1.15\n3.71,0.59,-0.23,-0.64,3.17,6.81,2.73\n5.55,1.92,2.27,-0.28,4.58,11.92,4.73\n3.56,1.59,2.94,1.49,3.16,6.93,1.27\n6.32,3.93,4.88,-0.87,2.88,8.34,-0.12\n4.93,2.34,5.46,0.97,3.29,6.95,1.15\n4.72,1.95,1.66,-1.68,4.31,9.13,2.66\n3.98,3.59,1.47,-0.33,3.22,6.49,1.83\n6.83,3.79,1.19,0.16,2.59,8.51,-0.13\n4.77,3.78,3.35,0.59,4.11,7.96,4.79\n4.36,1.9,1.29,0.71,3.43,7.23,2.9\n4.47,2.71,2.15,0.79,4.54,9.59,4.89\n5.8,2.42,1.62,-0.35,3.18,11.09,-0.2\n5.55,2.85,2.21,-0.46,1.78,6.98,-1.57\n5.62,4.47,4.77,0.86,1.63,3.97,-1.39\n5.65,1.61,2.02,-0.19,4.65,11.43,6.77\n8.21,4.98,3.46,-1.28,4.72,15.16,7.86\n4.39,2.53,0.66,-1.13,2.82,5.47,0.89\n4.23,1.67,-0.36,-0.92,2.62,5.83,-0.16\n3.78,0.97,0.95,0.5,4.46,9.2,3.28\n5.92,3.67,3.02,0.14,1.89,4.94,0.58\n6.69,3.69,5.23,0.69,2.11,6.26,-1.1\n4.83,3.0,2.42,-0.43,3.64,6.06,3.41\n3.74,2.31,2.95,0.16,2.61,4.78,1.97\n3.76,4.05,2.53,0.63,2.99,4.52,0.9\n5.98,3.26,1.52,-0.31,2.84,7.46,1.81';
export default async (check) => {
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
};
