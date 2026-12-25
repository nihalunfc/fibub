// #T1345 GLM calculator: coefficients, standard errors, deviance, Pearson chi-square, log-likelihood and AIC checked
// against statsmodels 0.15 GLM (Poisson with offset, quasi-Poisson scale='X2', negative binomial with alpha from
// sm.NegativeBinomial, gamma log and inverse, binomial logit/probit/cloglog) on 40 simulated rows (numpy seed 42).
// Gamma AIC follows R (dispersion = deviance / n, computed with scipy.stats.gamma). Prediction from get_prediction.
import { fitGlm, predictGlm, runGlm } from '../../src/lib/sci/glm-calculator.ts';
import { readTable } from '../../src/lib/sci/regression.ts';
const D = {"x1": [0.3, -1.04, 0.75, 0.94, -1.95, -1.3, 0.13, -0.32, -0.02, -0.85, 0.88, 0.78, 0.07, 1.13, 0.47, -0.86, 0.37, -0.96, 0.88, -0.05, -0.18, -0.68, 1.22, -0.15, -0.43, -0.35, 0.53, 0.37, 0.41, 0.43, 2.14, -0.41, -0.51, -0.81, 0.62, 1.13, -0.11, -0.84, -0.82, 0.65], "g": [2.0, 1.0, 0.0, 2.0, 1.0, 2.0, 0.0, 0.0, 2.0, 2.0, 1.0, 2.0, 2.0, 1.0, 2.0, 0.0, 0.0, 2.0, 1.0, 0.0, 2.0, 0.0, 2.0, 0.0, 2.0, 2.0, 2.0, 1.0, 1.0, 2.0, 0.0, 2.0, 1.0, 1.0, 1.0, 1.0, 0.0, 0.0, 0.0, 0.0], "expo": [15.0, 12.1, 13.5, 16.5, 14.5, 13.3, 13.4, 9.6, 5.5, 11.6, 8.2, 11.1, 17.8, 8.5, 5.9, 9.2, 9.4, 14.9, 13.4, 16.8, 15.0, 11.1, 17.2, 7.5, 5.3, 6.4, 15.8, 11.9, 7.4, 12.5, 7.3, 15.4, 11.7, 10.7, 9.5, 14.5, 10.4, 6.3, 6.8, 19.4], "yp": [2.0, 4.0, 2.0, 1.0, 1.0, 3.0, 3.0, 1.0, 0.0, 0.0, 1.0, 1.0, 3.0, 0.0, 1.0, 1.0, 2.0, 1.0, 4.0, 2.0, 1.0, 1.0, 3.0, 1.0, 0.0, 0.0, 3.0, 3.0, 2.0, 6.0, 3.0, 0.0, 3.0, 0.0, 2.0, 7.0, 0.0, 0.0, 0.0, 3.0], "yn": [2.0, 3.0, 2.0, 1.0, 5.0, 2.0, 1.0, 1.0, 5.0, 2.0, 1.0, 0.0, 2.0, 2.0, 4.0, 7.0, 3.0, 0.0, 3.0, 3.0, 8.0, 2.0, 12.0, 7.0, 0.0, 4.0, 0.0, 11.0, 12.0, 2.0, 0.0, 0.0, 0.0, 1.0, 4.0, 5.0, 2.0, 1.0, 0.0, 0.0], "yg": [4.038098498, 1.191581479, 1.713398531, 3.082489917, 3.245835464, 1.259038392, 1.802591634, 2.047243896, 2.975109958, 1.605460965, 8.070293974, 5.360086374, 2.374318606, 12.54301361, 2.974287988, 3.222504381, 3.29719868, 2.191529243, 1.831547186, 1.282830756, 2.017438674, 3.446008961, 4.285726512, 2.0455831, 2.977467495, 3.734839928, 2.930864015, 4.656588507, 4.407936864, 2.751612307, 3.05724952, 1.361598975, 4.322871583, 4.899510302, 3.840670979, 4.420694617, 0.7620526285, 0.5403673042, 3.691634558, 2.026991845], "yb": [1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 1.0, 0.0, 1.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0, 1.0, 0.0, 1.0, 1.0, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0, 0.0, 0.0, 0.0]};
const REF = {"poisson": {"params": [-2.075119643, 0.3884457776, 0.4816094258, -0.0631255503], "bse": [0.2339284779, 0.1489189187, 0.2996369806, 0.3044395404], "dev": 40.75901364, "pearson": 36.23286363, "llf": -59.68216465, "aic": 127.3643293, "bic_llf": 134.1198471, "null_dev": 52.48010352, "pvalues": [7.265880987e-19, 0.009095646728, 0.1079864472, 0.8357364984], "lr": 11.72108988}, "quasi": {"bse": [0.2346839643, 0.1494003341, 0.3006048711, 0.3054236704], "scale": 1.006468434, "pvalues": [9.386243617e-19, 0.009321483469, 0.109125877, 0.8362582787]}, "negbin": {"params": [0.8154497596, 0.08535565528, 0.6236044411, 0.1809854853], "bse": [0.3018094003, 0.2011736596, 0.4244161958, 0.4005365629], "dev": 45.02887734, "pearson": 38.41000239, "llf": -88.53395444, "aic": 185.0679089, "bic_llf": 191.8234267, "null_dev": 47.7236928, "alpha": 0.7413424587, "disc_llf": -88.53395444, "disc_aic": 187.0679089, "disc_params": [0.8154495138, 0.08535649862, 0.6236046052, 0.1809859119, 0.7413424587], "glm_llf": -88.53395444}, "gamma_log": {"params": [0.8134801105, 0.2351058255, 0.7027386153, 0.2059393011], "bse": [0.1273137069, 0.08913911998, 0.1881944875, 0.1713903911], "dev": 8.20217226, "pearson": 7.584738658, "llf": -65.60651205, "aic": 139.2130241, "bic_llf": 145.9685419, "null_dev": 13.57064635, "scale": 0.2106871849, "pvalues": [1.663505798e-10, 0.008351576774, 0.0001883813553, 0.2295262151], "r_llf": -65.58053731, "r_aic": 141.1610746}, "gamma_inv": {"params": [0.4612515556, -0.07805189985, -0.2259227599, -0.1034916053], "bse": [0.05476492002, 0.02701551889, 0.0605141548, 0.06609351158], "dev": 7.901354891, "pearson": 6.983024488, "llf": -64.79977761, "aic": 137.5995552, "bic_llf": 144.355073, "null_dev": 13.57064635, "scale": 0.1939729024, "pvalues": [3.688783942e-17, 0.003862841489, 0.0001889219596, 0.1173869965], "r_llf": -64.80827332, "r_aic": 139.6165466}, "logit": {"params": [-1.484201998, 1.494099578, 0.9408933109, 0.8228462879], "bse": [0.7731482795, 0.5789176687, 1.045930764, 0.950332049], "dev": 40.86704942, "pearson": 38.1387476, "llf": -20.43352471, "aic": 48.86704942, "bic_llf": 55.62256723, "null_dev": 51.79573112, "pvalues": [0.05489756235, 0.009855743766, 0.3683463934, 0.3865716849], "lr": 10.92868171}, "probit": {"params": [-0.8627732597, 0.9053477118, 0.5304648336, 0.4742551436], "bse": [0.4317360069, 0.3225151975, 0.6058634106, 0.5473680087], "dev": 40.79158948, "pearson": 37.84747359, "llf": -20.39579474, "aic": 48.79158948, "bic_llf": 55.5471073, "null_dev": 51.79573112, "pvalues": [0.04567531309, 0.004998235856, 0.3812737079, 0.3862553197], "lr": 11.00414164}, "cloglog": {"params": [-1.620965669, 1.181924271, 0.8100587563, 0.641481718], "bse": [0.6573386409, 0.4109101295, 0.7710582742, 0.753272607], "dev": 40.56679787, "pearson": 38.39770563, "llf": -20.28339894, "aic": 48.56679787, "bic_llf": 55.32231569, "null_dev": 51.79573112, "pvalues": [0.01366495679, 0.004022942951, 0.2934513194, 0.3944399975], "lr": 11.22893325}, "pred": {"mean": 0.5507598085, "lo": 0.2313976124, "hi": 0.833122196}};
const n = D.x1.length;
const X = D.x1.map((x, i) => [1, x, D.g[i] === 1 ? 1 : 0, D.g[i] === 2 ? 1 : 0]);
const names = ['Intercept', 'x1', 'g[1]', 'g[2]'];
const near = (a, b, tol = 1e-5) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const all = (a, b, tol) => a.every((v, i) => near(v, b[i], tol));
export default async (check, h) => {
  const off = D.expo.map(Math.log);
  let f = fitGlm({ X, y: D.yp, names, family: 'poisson', link: 'log', offset: off });
  let R = REF.poisson;
  check('glm: Poisson with offset coefficients match statsmodels', all(f.coefs.map((c) => c.est), R.params, 1e-6));
  check('glm: Poisson standard errors, deviance, Pearson, llf, AIC match', all(f.coefs.map((c) => c.se), R.bse, 1e-5) && near(f.deviance, R.dev) && near(f.pearson, R.pearson) && near(f.logLik, R.llf) && near(f.aic, R.aic) && near(f.bic, R.bic_llf));
  check('glm: Poisson p-values, null deviance and LR test match', all(f.coefs.map((c) => c.p), R.pvalues, 1e-4) && near(f.nullDeviance, R.null_dev) && near(f.lr.stat, R.lr) && f.lr.df === 3);
  check('glm: rate ratio is exp(coefficient)', near(f.coefs[1].ratio, Math.exp(R.params[1])) && f.coefs[0].ratio === undefined);
  f = fitGlm({ X, y: D.yp, names, family: 'poisson', link: 'log', offset: off, estimateDispersion: true });
  check('glm: quasi-Poisson (dispersion from Pearson) matches scale=X2', near(f.dispersion, REF.quasi.scale) && all(f.coefs.map((c) => c.se), REF.quasi.bse, 1e-6) && f.useT);
  f = fitGlm({ X, y: D.yn, names, family: 'negbin', link: 'log' });
  R = REF.negbin;
  check('glm: negative binomial alpha by ML matches sm.NegativeBinomial', near(f.alpha, R.alpha, 1e-4) && near(f.logLik, R.disc_llf, 1e-7) && near(f.aic, R.disc_aic, 1e-7));
  check('glm: negative binomial coefficients and SE match GLM at that alpha', all(f.coefs.map((c) => c.est), R.params, 1e-5) && all(f.coefs.map((c) => c.se), R.bse, 1e-4) && near(f.deviance, R.dev, 1e-5));
  const g1 = fitGlm({ X, y: D.yn, names, family: 'negbin', link: 'log', alpha: R.alpha });
  check('glm: fixed alpha reproduces sm.GLM NegativeBinomial', all(g1.coefs.map((c) => c.est), R.params, 1e-6) && near(g1.logLik, R.glm_llf, 1e-7));
  for (const [id, link] of [['gamma_log', 'log'], ['gamma_inv', 'inverse']]) {
    f = fitGlm({ X, y: D.yg, names, family: 'gamma', link }); R = REF[id];
    check(`glm: gamma ${link} coefficients, SE (Pearson scale), deviance match`, all(f.coefs.map((c) => c.est), R.params, 1e-5) && all(f.coefs.map((c) => c.se), R.bse, 1e-5) && near(f.dispersion, R.scale, 1e-6) && near(f.deviance, R.dev, 1e-6));
    check(`glm: gamma ${link} AIC follows R, t used for p-values`, near(f.aic, R.r_aic, 1e-6) && f.useT && f.dfResid === 36);
  }
  for (const link of ['logit', 'probit', 'cloglog']) {
    f = fitGlm({ X, y: D.yb, names, family: 'binomial', link }); R = REF[link];
    check(`glm: binomial ${link} coefficients, SE, deviance, AIC match`, all(f.coefs.map((c) => c.est), R.params, 1e-6) && all(f.coefs.map((c) => c.se), R.bse, 1e-5) && near(f.deviance, R.dev) && near(f.aic, R.aic) && near(f.lr.stat, R.lr, 1e-6));
    check(`glm: binomial ${link} z p-values match`, all(f.coefs.map((c) => c.p), R.pvalues, 1e-4));
  }
  f = fitGlm({ X, y: D.yb, names, family: 'binomial', link: 'logit' });
  const p = predictGlm(f, [1, 0.5, 1, 0]);
  check('glm: prediction and its interval match get_prediction', near(p.mean, REF.pred.mean, 1e-6) && near(p.lo, REF.pred.lo, 1e-5) && near(p.hi, REF.pred.hi, 1e-5));
  // Table route with reference level and text labels
  const csv = 'grp,x,y\n' + D.x1.map((x, i) => `${['a', 'b', 'c'][D.g[i]]},${x},${D.yb[i] ? 'yes' : 'no'}`).join('\n');
  const t = readTable(csv);
  let run = runGlm(t, { y: 'y', xs: ['grp', 'x'], categorical: ['grp'], reference: { grp: 'a' }, family: 'binomial', link: 'logit' });
  check('glm: table route: dummy columns, yes is the event', run.fit.coefs.map((c) => c.name).join() === 'Intercept,grp[b],grp[c],x' && run.design.yLabels[1] === 'yes');
  const refc = runGlm(t, { y: 'y', xs: ['grp', 'x'], categorical: ['grp'], reference: { grp: 'c' }, family: 'binomial', link: 'logit' });
  check('glm: changing the reference level keeps the fit and flips signs', near(refc.fit.deviance, run.fit.deviance, 1e-8) && refc.fit.coefs.some((c) => c.name === 'grp[a]') && near(refc.fit.coefs.find((c) => c.name === 'grp[a]').est, -run.fit.coefs.find((c) => c.name === 'grp[c]').est, 1e-6));
  let msg = ''; try { fitGlm({ X, y: D.yp.map((v, i) => (i ? v : -1)), names, family: 'poisson', link: 'log' }); } catch (e) { msg = e.message; }
  check('glm: negative counts give a friendly error', msg.includes('whole numbers'));
  msg = ''; try { fitGlm({ X, y: D.yb.map((v, i) => (i ? 0 : 1)), names, family: 'gamma', link: 'log' }); } catch (e) { msg = e.message; }
  check('glm: gamma with zeros gives a friendly error', msg.includes('above 0'));
  // --- New with the article "Recovering the unprinted interaction terms from a published BMI-by-residence odds-ratio
  // table" (src/blog/discoveries/bmi-residence-joint-category-odds-ratios-submultiplicative.md). Table 2 of
  // BIO Web of Conferences 193, 00069 (2025), expanded one row per person.
  const T2 = {
    BMI: [['Underweight', 816, 31], ['Normal', 3280, 187], ['Overweight', 1249, 208], ['Obese', 376, 84]],
    Sex: [['Female', 3118, 294], ['Male', 2603, 216]],
    Age: [['15-24', 1176, 23], ['25-39', 1932, 87], ['40-59', 1524, 217], ['60+', 1089, 183]],
    Hunger: [['Never', 5217, 444], ['Ever', 504, 66]],
    Activity: [['Sedentary', 3009, 295], ['Moderate', 1909, 172], ['Vigorous', 803, 43]],
    Fried: [['under4', 2205, 152], ['from4', 3516, 358]],
    Residence: [['Rural', 2431, 184], ['Urban', 3290, 326]],
    Province: [['Sumatera', 1206, 95], ['Java-Bali', 3592, 317], ['KSW', 923, 98]],
  };
  const closes = Object.values(T2).every((rows) => rows.reduce((s, r) => s + r[1], 0) === 5721 && rows.reduce((s, r) => s + r[2], 0) === 510);
  check('glm: all eight published cross-tabulations sum to 5721, 510 and 6231', closes);
  const expand = (name, rows) => { const out = []; for (const [l, no, yes] of rows) { for (let i = 0; i < no; i++) out.push([l, '0']); for (let i = 0; i < yes; i++) out.push([l, '1']); } return { headers: [name, 'dm'], rows: out, numeric: [false, true] }; };
  const fitOne = (name, ref) => runGlm(expand(name, T2[name]), { y: 'dm', xs: [name], categorical: [name], reference: { [name]: ref }, family: 'binomial', link: 'logit' }).fit;
  // Logistic regression on a two-by-two table IS the cross-product ratio, which is the identity the article rests on.
  const twoBy2 = [['Residence', 'Rural', 2431, 184, 'Urban', 3290, 326], ['Fried', 'under4', 2205, 152, 'from4', 3516, 358], ['Hunger', 'Never', 5217, 444, 'Ever', 504, 66]];
  let worstOr = 0, worstCentre = 0;
  for (const [name, ref, a, b, , c, d] of twoBy2) {
    const co = fitOne(name, ref).coefs[1];
    worstOr = Math.max(worstOr, Math.abs(co.ratio - (d * a) / (b * c)));
    worstCentre = Math.max(worstCentre, Math.abs(Math.sqrt(co.rlo * co.rhi) - co.ratio));
  }
  h.near('glm: a logistic odds ratio on a 2x2 table equals the cross-product ratio', worstOr, 0, 1e-10);
  h.near('glm: and its Wald interval is symmetric on the log-odds scale (geometric centre = the ratio)', worstCentre, 0, 1e-11);
  const res = fitOne('Residence', 'Rural').coefs[1], resFit = fitOne('Residence', 'Rural');
  h.near('glm: the crude urban odds ratio of the diabetes study is 1.30915', res.ratio, 1.30915, 1e-5);
  h.near('glm: its 95 % interval is 1.08459 to 1.58020', Math.max(Math.abs(res.rlo - 1.0845923), Math.abs(res.rhi - 1.5801967)), 0, 1e-5);
  h.near('glm: its Wald p is 0.005020', res.p, 0.005020, 1e-6);
  h.near('glm: its likelihood-ratio statistic is 8.0234 on 1 df, p = 0.004618', resFit.lr.stat, 8.0234, 1e-3);
  check('glm: that likelihood-ratio test has 1 degree of freedom and p = 0.0046', resFit.lr.df === 1 && Math.abs(resFit.lr.p - 0.004618) < 1e-5);
  // adjustment reverses the direction of the sex association: crude below 1, the paper's adjusted 1.31 above it
  const male = fitOne('Sex', 'Female').coefs[1];
  h.near('glm: the crude male odds ratio is 0.8801, on the other side of 1 from the published 1.31', male.ratio, 0.8801, 1e-4);
  // the three interaction ratios recovered from the eight published joint odds ratios
  const J = { Underweight: [1.01, 0.67], Normal: [1.00, 1.48], Overweight: [3.05, 3.97], Obese: [6.60, 4.92] };
  const ratio = (c) => J[c][1] / (J[c][0] * J.Normal[1]);
  h.near('glm: the obese interaction ratio is OR(obese,urban)/(OR(obese,rural) x OR(normal,urban)) = 0.5037', ratio('Obese'), 0.5037, 1e-4);
  h.near('glm: the underweight interaction ratio is 0.4482', ratio('Underweight'), 0.4482, 1e-4);
  h.near('glm: the overweight interaction ratio is 0.8795', ratio('Overweight'), 0.8795, 1e-4);
  h.near('glm: at obesity urban residence multiplies the odds by 0.7455, not 1.48', J.Obese[1] / J.Obese[0], 0.7455, 1e-4);
  // joint categories plus a main effect of one of their components is rank-deficient, and the tool says so
  const cells = [];
  ['Under', 'Normal', 'Over', 'Obese'].forEach((b, bi) => ['Rural', 'Urban'].forEach((s, si) => {
    const yes = 10 + 5 * bi + 2 * si;
    for (let i = 0; i < 100 - yes; i++) cells.push([b + '-' + s, s, '0']);
    for (let i = 0; i < yes; i++) cells.push([b + '-' + s, s, '1']);
  }));
  let collinear = '';
  try { runGlm({ headers: ['cell', 'residence', 'dm'], rows: cells, numeric: [false, false, true] }, { y: 'dm', xs: ['cell', 'residence'], categorical: ['cell', 'residence'], reference: { cell: 'Normal-Rural', residence: 'Rural' }, family: 'binomial', link: 'logit' }); } catch (e) { collinear = e.message; }
  check('glm: eight joint categories plus a residence main effect is refused as collinear', /copy or combination/.test(collinear) && /residence/.test(collinear));
};
