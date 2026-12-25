// #T1621 Equation finder, pinned against a published model-comparison table (checked 2026-12-08; our own audit).
// Asha Monicka, Kumar, Brusly Solomon and Suguna Devekumari (2023), E3S Web of Conferences 455, 01004,
// doi:10.1051/e3sconf/202345501004 (CC BY 4.0). Tables 2 and 3 fit seven thin-layer drying models and print R2,
// chi-square and RMSE for each. Because chi-square divides the residual sum of squares by N - z and RMSE squared
// divides it by N, their ratio is N / (N - z): all fourteen rows give N = 13 exactly, which recovers a sample size
// the paper never states and confirms every parameter count. Three of Table 2's seven fits are one curve (the
// two-term and modified Henderson-Pabis rate constants all collapse onto 0.2135), Weibull is Page reparameterised,
// and Table 3's modified Henderson-Pabis curve equals its two-term curve from t = 1 h but differs by 2.74 at t = 0,
// which proves t = 0 is not one of the fitted points. The plain-exponential row of each table implies a total sum of
// squares about ten times the other six rows', so its R2 and its RMSE cannot both be 1 - SSE/SST quantities.
// Also checks the sparse-regression search recovers a known cubic from the reconstructed curve.
import { makeLibrary, evalLibrary, discover, defaultLib, lstsq } from '../../src/lib/sci/equation-finder.ts';

export default async (check, h) => {
  const N = 13;
  const T2 = {
    exponential: { z: 1, R2: 0.9935067, chi: 0.006893228, rmse: 0.07976829, f: (t) => Math.exp(-0.1637 * t) },
    genexp: { z: 2, R2: 0.9930523, chi: 0.0007783718, rmse: 0.02566364, f: (t) => 1.2983 * Math.exp(-0.2135 * t) },
    weibull: { z: 2, R2: 0.9906402, chi: 0.001144715, rmse: 0.03112242, f: (t) => Math.exp(-Math.pow(t / 6.1509, 1.5167)) },
    page: { z: 2, R2: 0.9906402, chi: 0.001144715, rmse: 0.03112242, f: (t) => Math.exp(-0.0635 * Math.pow(t, 1.5167)) },
    twoterm: { z: 4, R2: 0.9930523, chi: 0.0009513433, rmse: 0.02566364, f: (t) => 1.26725956 * Math.exp(-0.21350394 * t) + 0.03112769 * Math.exp(-0.21350392 * t) },
    modhp: { z: 6, R2: 0.9930523, chi: 0.001223156, rmse: 0.02566364, f: (t) => 0.02206635 * Math.exp(-0.21350385 * t) + 0.02206617 * Math.exp(-0.21350394 * t) + 1.25425473 * Math.exp(-0.21350394 * t) },
    midilli: { z: 4, R2: 0.9973256, chi: 0.0003508176, rmse: 0.01558441, f: (t) => 1.113091025 * Math.exp(-0.100798867 * Math.pow(t, 1.370104541)) + 0.003007872 * t },
  };
  const T3 = {
    exponential: { z: 1, R2: 0.9953271, chi: 0.003173795, rmse: 0.05412631 },
    genexp: { z: 2, R2: 0.9967789, chi: 0.000285941, rmse: 0.01555475 },
    weibull: { z: 2, R2: 0.9889971, chi: 0.001078612, rmse: 0.03021046 },
    page: { z: 2, R2: 0.9889971, chi: 0.001078612, rmse: 0.03021046 },
    twoterm: { z: 4, R2: 0.9969563, chi: 0.0003327643, rmse: 0.01517812, f: (t) => 1.176 * Math.exp(-0.184 * t) + 0.115 * Math.exp(-1.67 * t) },
    modhp: { z: 6, R2: 0.9969562, chi: 0.0004278506, rmse: 0.01517831, f: (t) => 0.1153137 * Math.exp(-1.6727041 * t) + 1.1766091 * Math.exp(-0.1842928 * t) + 2.7346598 * Math.exp(-10.1063 * t) },
    midilli: { z: 4, R2: 0.9968122, chi: 0.0003513065, rmse: 0.01559526 },
  };
  const impliedN = (m) => { const r = m.chi / (m.rmse * m.rmse); return (m.z * r) / (r - 1); };
  const all = [...Object.values(T2), ...Object.values(T3)];
  check('equation-finder (E3S 455 01004, 2023): all 14 published rows give chi2 / RMSE^2 = 13 / (13 - z)', all.every((m) => Math.abs(impliedN(m) - N) < 1e-3));
  h.near('equation-finder: the 6-parameter row\'s ratio is exactly 13/7', T2.modhp.chi / T2.modhp.rmse ** 2, 13 / 7, 1e-5);
  h.near('equation-finder: the 1-parameter row\'s ratio is exactly 13/12', T2.exponential.chi / T2.exponential.rmse ** 2, 13 / 12, 1e-5);

  // Three of Table 2's seven fits are the same curve; Weibull is Page reparameterised.
  const grid = Array.from({ length: 131 }, (_, i) => i / 10);
  const maxdiff = (f, g, xs) => Math.max(...xs.map((t) => Math.abs(f(t) - g(t))));
  check('equation-finder: Table 2\'s two-term fit is its generalized exponential fit', maxdiff(T2.twoterm.f, T2.genexp.f, grid) < 1e-4);
  check('equation-finder: Table 2\'s modified Henderson-Pabis fit is the same curve again', maxdiff(T2.modhp.f, T2.genexp.f, grid) < 1e-4);
  h.near('equation-finder: Weibull beta^-alpha is Page\'s printed k (0.0635)', Math.pow(6.1509, -1.5167), 0.0635, 5e-4);

  // Table 3: the same curve from t = 1 h, 2.74 apart at t = 0, so t = 0 is not a fitted point.
  const hours = Array.from({ length: 13 }, (_, i) => i + 1);
  check('equation-finder: Table 3\'s 6-parameter and 4-parameter fits agree from t = 1 h', maxdiff(T3.modhp.f, T3.twoterm.f, hours) < 1e-3);
  check('equation-finder: but they differ by more than 2.7 at t = 0, so t = 0 was not fitted', T3.modhp.f(0) - T3.twoterm.f(0) > 2.7);
  h.near('equation-finder: the generalized exponential fit crosses MR = 1 at t = 1.2227 h', Math.log(1.2983) / 0.2135, 1.2227, 5e-4);

  // Every row of one table must imply the same total sum of squares; the exponential row does not.
  const sst = (m) => (N * m.rmse * m.rmse) / (1 - m.R2);
  for (const [tag, T] of [['Table 2', T2], ['Table 3', T3]]) {
    const others = Object.entries(T).filter(([k]) => k !== 'exponential').map(([, m]) => sst(m));
    const mean = others.reduce((a, b) => a + b, 0) / others.length;
    check(`equation-finder: ${tag}'s other six rows agree on the total sum of squares to within 15 %`, others.every((v) => Math.abs(v / mean - 1) < 0.15));
    check(`equation-finder: ${tag}'s plain-exponential row implies more than 8 times that`, sst(T.exponential) / mean > 8);
  }

  // The sparse-regression search on our reconstruction of the dryer curve in log space.
  const b = 0.003007872;
  const y = hours.map((t) => +Math.log(T2.midilli.f(t) - b * t).toFixed(4));
  const lib = makeLibrary(['t'], { ...defaultLib, degree: 3 });
  const ev = evalLibrary(lib, [Float64Array.from(hours)]);
  const found = discover('y', ev.terms, ev.cols, Float64Array.from(y), 4);
  check('equation-finder: a cubic in t is preferred for the log moisture ratio (4 terms)', found.best.complexity === 10 && found.best.support.length === 4);
  h.rel('equation-finder: the preferred cubic reaches an error of 0.00275', found.best.rmse, 0.002752, 5e-3);
  const two = found.front.find((c) => c.support.length === 2);
  check('equation-finder: the two-term candidate is twenty times worse, so the drying exponent is real', two && two.rmse / found.best.rmse > 15);
  // The straight-line baseline in log space (a plain exponential) is 37 times worse than the cubic. The greedy
  // forward selection in discover() never offers the {1, t} support, so this one is fitted with lstsq directly.
  {
    const one = Float64Array.from(hours.map(() => 1)), tt = Float64Array.from(hours);
    const c = lstsq([one, tt], Float64Array.from(y));
    const rms = Math.sqrt(hours.reduce((s, t, i) => s + (y[i] - c[0] - c[1] * t) ** 2, 0) / N);
    h.rel('equation-finder: the straight line in log space leaves an error of 0.1016', rms, 0.101614, 5e-3);
    check('equation-finder: that is more than 30 times the cubic\'s error', rms / found.best.rmse > 30);
  }
};
