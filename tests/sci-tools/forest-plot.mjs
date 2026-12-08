// #T1353 forest-plot: the row parser, the normal quantiles and the inverse-variance weighted mean, pinned to the
// 18 published rows of Tripo and Debrenti (2026), Front. Educ. 11: 1729068 (CC BY 4.0), used in
// src/blog/discoveries/forest-plot-weights-recover-the-unreported-tau-squared.md.
import { parseForest, zFor, axisFor } from '../../src/lib/sci/forest-plot.ts';

// name, g, lower, upper, weight % exactly as the paper's Table 2 prints them
const TAB = [
  ['Andayani', 0.94, 0.42, 1.48, 5.89], ['Turkoglu A', 0.70, 0.18, 1.24, 5.93], ['Turkoglu B', 0.60, 0.09, 1.13, 5.97],
  ['Celik', 0.84, 0.30, 1.41, 5.64], ['Cichy', 0.48, -0.10, 1.08, 5.40], ['Debrenti L', 1.23, 0.47, 2.06, 3.95],
  ['Debrenti 25', 0.97, 0.22, 1.78, 4.07], ['Debrenti 17', 0.90, 0.16, 1.68, 4.16], ['Hamid', 0.39, 0.02, 0.76, 7.49],
  ['Kamii', 0.75, 0.15, 1.37, 5.22], ['Laurens', 0.40, -0.16, 0.97, 5.59], ['Liang', 0.52, 0.02, 1.04, 6.11],
  ['Lin Cheng', 0.93, 0.06, 1.87, 3.44], ['Mohammed', 2.43, 1.78, 3.14, 4.65], ['Murtagh', 0.65, 0.51, 0.79, 9.71],
  ['Vogt', 0.37, 0.10, 0.64, 8.51], ['Yusof A', 1.56, 0.76, 2.44, 3.72], ['Yusof B', 1.33, 0.66, 2.05, 4.57],
];

export default async (check, h) => {
  // The interval quantiles the tool turns a standard error into limits with.
  h.near('forest-plot: zFor(0.95) is the 97.5 % normal quantile', zFor(0.95), 1.959963984540054, 1e-15);
  h.near('forest-plot: zFor(0.99) is the 99.5 % normal quantile', zFor(0.99), 2.5758293035489, 1e-13);
  const z = zFor(0.95);
  // An estimate with a standard error becomes estimate +/- z SE on the difference scale.
  const one = parseForest('Study\tEst\tSE\nA\t0.5\t0.2', 'diff', 0.95).rows[0];
  h.near('forest-plot: 0.5 with SE 0.2 gives limits 0.5 -/+ 1.95996 x 0.2', one.lo, 0.5 - z * 0.2, 1e-15);
  h.near('forest-plot: upper limit of the same row', one.hi, 0.5 + z * 0.2, 1e-15);
  // A ratio row takes its standard error on the log scale, so the limits are multiplicative.
  const rat = parseForest('Study\tOR\tSE\nA\t2\t0.25', 'ratio', 0.95).rows[0];
  h.rel('forest-plot: OR 2 with log SE 0.25 gives 2 x exp(-1.95996 x 0.25)', rat.lo, 2 * Math.exp(-z * 0.25), 1e-14);
  h.rel('forest-plot: and 2 x exp(+1.95996 x 0.25)', rat.hi, 2 * Math.exp(z * 0.25), 1e-14);

  // The published table parses cleanly, and its widest and narrowest rows give the expected standard errors.
  const text = ['Study\tg\tLower\tUpper\tWeight'].concat(TAB.map((r) => r.join('\t'))).join('\n');
  const p = parseForest(text, 'diff', 0.95);
  check('forest-plot: all 18 published rows parse with no errors and no notes', p.rows.length === 18 && !p.errors.length && !p.notes.length && p.rows.every((r) => r.kind === 'study'));
  const se = p.rows.map((r) => (r.hi - r.lo) / (2 * z));
  h.near('forest-plot: the widest row (Lin and Cheng 2022) has SE 0.461743', Math.max(...se), 0.4617429, 1e-6);
  h.near('forest-plot: the narrowest row (Murtagh et al. 2022) has SE 0.0714297', Math.min(...se), 0.0714297, 1e-6);
  check('forest-plot: the printed weights sum to 100.02 %', Math.abs(TAB.reduce((s, r) => s + r[4], 0) - 100.02) < 1e-9);

  // The inverse-variance weighted mean is monotone in tau-squared, from the fixed-effect value to the plain mean.
  const y = p.rows.map((r) => r.est), v = se.map((s) => s * s);
  const mean = (t2) => { const w = v.map((x) => 1 / (x + t2)), S = w.reduce((a, b) => a + b, 0); return w.reduce((s, x, i) => s + x * y[i], 0) / S; };
  h.near('forest-plot: fixed-effect mean of the 18 rows is 0.6786494', mean(0), 0.6786494, 1e-6);
  h.near('forest-plot: as tau-squared grows the mean tends to the plain mean 0.8883333', mean(1e7), y.reduce((a, b) => a + b, 0) / y.length, 1e-6);
  check('forest-plot: the plain mean is the ceiling, so the printed 0.97 is outside the family', mean(1e7) < 0.97 && [0, 0.01, 0.1, 1, 10, 100].every((t, i, a) => i === 0 || mean(t) > mean(a[i - 1])));
  // The printed weight column is a random-effects column with tau-squared near 0.1044.
  const pct = (t2) => { const w = v.map((x) => 1 / (x + t2)), S = w.reduce((a, b) => a + b, 0); return w.map((x) => (100 * x) / S); };
  const worst = (t2) => Math.max(...pct(t2).map((x, i) => Math.abs(x - TAB[i][4])));
  check(`forest-plot: at tau-squared 0.1044 every printed weight is matched to 0.13 of a point (worst ${worst(0.1044).toFixed(3)})`, worst(0.1044) < 0.13);
  check(`forest-plot: fixed-effect weights miss the printed column badly (worst ${worst(0).toFixed(1)} points)`, worst(0) > 20);

  // The difference axis keeps the line of no effect inside, and the ratio axis is a log one through 1.
  const ax = axisFor(p.rows, 'diff');
  check('forest-plot: the difference axis spans the data and keeps 0 inside', !ax.log && ax.nul === 0 && ax.a <= -0.16 && ax.b >= 3.14);
  const axr = axisFor(parseForest('Study\tOR\tLower\tUpper\nA\t0.6\t0.4\t0.9\nB\t1.4\t1.1\t1.8', 'ratio', 0.95).rows, 'ratio');
  check('forest-plot: the ratio axis is logarithmic with the null line at 1', axr.log && axr.nul === 1 && axr.a <= 0.4 && axr.b >= 1.8 && axr.ticks.includes(1));
};
