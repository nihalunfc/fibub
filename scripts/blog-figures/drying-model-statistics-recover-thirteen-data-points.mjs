// Figures for src/blog/discoveries/drying-model-statistics-recover-thirteen-data-points.md, made with the maths of the
// Equation finder (src/lib/sci/equation-finder.ts: makeLibrary, evalLibrary, discover, SymbolicRegression).
// Run: node scripts/blog-figures/drying-model-statistics-recover-thirteen-data-points.mjs
import fs from 'node:fs';
import { makeLibrary, evalLibrary, discover, defaultLib, SymbolicRegression, lstsq } from '../../src/lib/sci/equation-finder.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/drying-model-statistics-recover-thirteen-data-points.md', import.meta.url);

// Inputs from the paper: Asha Monicka, Dinesh Kumar, Brusly Solomon and Suguna Devekumari (2023),
// E3S Web of Conferences 455, 01004, doi:10.1051/e3sconf/202345501004 (CC BY 4.0). Table 1 lists seven thin-layer
// drying models; Table 2 their fitted constants, R2, chi-square and RMSE for the indirect solar dryer and Table 3 the
// same for open-sun drying. z is the number of fitted constants the model's own equation in Table 1 carries.
const T2 = {
  Exponential: { z: 1, R2: 0.9935067, chi: 0.006893228, rmse: 0.07976829, f: (t) => Math.exp(-0.1637 * t) },
  'Generalized exponential': { z: 2, R2: 0.9930523, chi: 0.0007783718, rmse: 0.02566364, f: (t) => 1.2983 * Math.exp(-0.2135 * t) },
  Weibull: { z: 2, R2: 0.9906402, chi: 0.001144715, rmse: 0.03112242, f: (t) => Math.exp(-Math.pow(t / 6.1509, 1.5167)) },
  Page: { z: 2, R2: 0.9906402, chi: 0.001144715, rmse: 0.03112242, f: (t) => Math.exp(-0.0635 * Math.pow(t, 1.5167)) },
  'Two-terms': { z: 4, R2: 0.9930523, chi: 0.0009513433, rmse: 0.02566364, f: (t) => 1.26725956 * Math.exp(-0.21350394 * t) + 0.03112769 * Math.exp(-0.21350392 * t) },
  'Modified Henderson & Pabis': { z: 6, R2: 0.9930523, chi: 0.001223156, rmse: 0.02566364, f: (t) => 0.02206635 * Math.exp(-0.21350385 * t) + 0.02206617 * Math.exp(-0.21350394 * t) + 1.25425473 * Math.exp(-0.21350394 * t) },
  'Midilli-Kucuk': { z: 4, R2: 0.9973256, chi: 0.0003508176, rmse: 0.01558441, f: (t) => 1.113091025 * Math.exp(-0.100798867 * Math.pow(t, 1.370104541)) + 0.003007872 * t },
};
const T3 = {
  Exponential: { z: 1, R2: 0.9953271, chi: 0.003173795, rmse: 0.05412631, f: (t) => Math.exp(-0.15 * t) },
  'Generalized exponential': { z: 2, R2: 0.9967789, chi: 0.000285941, rmse: 0.01555475, f: (t) => 1.196 * Math.exp(-0.187 * t) },
  Weibull: { z: 2, R2: 0.9889971, chi: 0.001078612, rmse: 0.03021046, f: (t) => Math.exp(-Math.pow(t / 6.504, 1.289)) },
  Page: { z: 2, R2: 0.9889971, chi: 0.001078612, rmse: 0.03021046, f: (t) => Math.exp(-0.089 * Math.pow(t, 1.289)) },
  'Two-terms': { z: 4, R2: 0.9969563, chi: 0.0003327643, rmse: 0.01517812, f: (t) => 1.176 * Math.exp(-0.184 * t) + 0.115 * Math.exp(-1.67 * t) },
  'Modified Henderson & Pabis': { z: 6, R2: 0.9969562, chi: 0.0004278506, rmse: 0.01517831, f: (t) => 0.1153137 * Math.exp(-1.6727041 * t) + 1.1766091 * Math.exp(-0.1842928 * t) + 2.7346598 * Math.exp(-10.1063 * t) },
  'Midilli-Kucuk': { z: 4, R2: 0.9968122, chi: 0.0003513065, rmse: 0.01559526, f: (t) => 1.1948144 * Math.exp(-0.1874727 * Math.pow(t, 0.9966437)) + 0 },
};
const NAMES = Object.keys(T2);

// The identity that recovers the number of data points: chi-square divides the sum of squares by N - z while the
// root mean square error divides it by N, so chi-square / RMSE^2 = N / (N - z).
const impliedN = (m) => { const r = m.chi / (m.rmse * m.rmse); return (m.z * r) / (r - 1); };
const Nrec = [...Object.values(T2), ...Object.values(T3)].map(impliedN);
const N = 13;
const sse = (m) => N * m.rmse * m.rmse;
const sstFromR2 = (m) => sse(m) / (1 - m.R2);
const bic = (m) => N * Math.log(sse(m) / N) + m.z * Math.log(N);

// Figure 1: the seven Table 2 curves. Three of them are the same curve, and Weibull is Page reparameterised.
const ts = Array.from({ length: 131 }, (_, i) => i / 10);
const grid = Array.from({ length: 13 }, (_, i) => i + 1);
const maxdiff = (f, g, xs) => Math.max(...xs.map((t) => Math.abs(f(t) - g(t))));
const fig1 = chart({
  title: 'Seven published drying models, four distinct curves',
  xLabel: 'Drying time t (hours)',
  yLabel: 'Moisture ratio MR',
  xDomain: [0, 13],
  series: [
    { name: 'Gen. exp (x3)', x: ts, y: ts.map(T2['Generalized exponential'].f) },
    { name: 'Midilli', x: ts, y: ts.map(T2['Midilli-Kucuk'].f) },
    { name: 'Weibull/Page', x: ts, y: ts.map(T2.Weibull.f) },
    { name: 'Exponential', x: ts, y: ts.map(T2.Exponential.f) },
  ],
  hlines: [{ y: 1, text: 'MR = 1, the definition' }],
  desc: 'The generalized exponential, two-term and modified Henderson and Pabis fits lie exactly on top of each other; Weibull and Page are the same curve written two ways; the one-parameter exponential is forced through MR = 1 at time zero while the others start near 1.3.',
});

// Figure 2: the total sum of squares each row implies, which must be one number per table.
const xs7 = NAMES.map((_, i) => i + 1);
const fig2 = chart({
  title: 'Total sum of squares implied by each row',
  xLabel: 'Model (in the order the paper lists them)',
  yLabel: 'Implied SST (log scale)',
  xDomain: [0.6, 7.4],
  xTicks: xs7,
  series: [
    { name: 'Solar dryer', x: xs7, y: NAMES.map((n) => Math.log10(sstFromR2(T2[n]))), kind: 'dots', size: 4 },
    { name: 'Open sun', x: xs7, y: NAMES.map((n) => Math.log10(sstFromR2(T3[n]))), kind: 'dots', size: 4 },
  ],
  yFmt: (t) => String(+Math.pow(10, t).toPrecision(2)),
  desc: 'For six of the seven models each table implies the same total sum of squares, near 1.2 for the dryer and 1.0 for open sun. The first model, the plain exponential, implies about ten times that in both tables.',
});

// Figure 3: BIC against the number of fitted constants.
const fig3 = chart({
  title: 'Information criterion against parameter count',
  xLabel: 'Fitted constants in the model',
  yLabel: 'BIC (lower is better)',
  xDomain: [0.6, 6.4],
  xTicks: [1, 2, 3, 4, 5, 6],
  series: [
    { name: 'Solar dryer', x: NAMES.map((n) => T2[n].z), y: NAMES.map((n) => bic(T2[n])), kind: 'dots', size: 4 },
    { name: 'Open sun', x: NAMES.map((n) => T3[n].z), y: NAMES.map((n) => bic(T3[n])), kind: 'dots', size: 4 },
  ],
  desc: 'With 13 data points the Bayesian information criterion prefers the four-parameter Midilli-Kucuk model for the dryer but the two-parameter generalized exponential for open-sun drying, where the paper chose the four-parameter two-term model.',
});

// Our reconstruction of the dryer's moisture-ratio curve, from the paper's own best fit at 13 hourly times,
// and what the Equation finder makes of it with no knowledge of the model.
const mid = T2['Midilli-Kucuk'].f, b = 0.003007872;
const MRend = mid(13);
const X = [Float64Array.from(grid)];
const yl = Float64Array.from(grid.map((t) => Math.log(mid(t) - b * t)));
const lib = makeLibrary(['t'], { ...defaultLib, degree: 3 });
const ev = evalLibrary(lib, X);
const found = discover('ln(MR - b t)', ev.terms, ev.cols, yl, 4);
let seed = 1; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const sr = new SymbolicRegression(['t'], X, Float64Array.from(grid.map(mid)), rnd);
sr.step(220);
const srFront = sr.front();

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'curves', figure(fig1, "Figure 1. The seven thin-layer models of the paper's Table 2, drawn from its own fitted constants with the Equation finder's evaluator. Three of the seven are the same curve and two more are one curve written two ways, which is why their printed R2 and RMSE are identical to seven digits. The dashed line is the moisture ratio's own upper limit of 1."));
md = inject(md, 'sst', figure(fig2, "Figure 2. The total sum of squares each row implies, worked out as (13 x RMSE squared) / (1 - R2). It is a property of the data, so every row of a table must give the same number. Six of the seven do in each table; the plain exponential is about ten times out in both."));
md = inject(md, 'bic', figure(fig3, "Figure 3. The Bayesian information criterion for each model, from the paper's own printed RMSE and the 13 data points its statistics recover. Lower is better. For open-sun drying the simplest two-parameter model wins, not the four-parameter one the paper selected."));
fs.writeFileSync(ART, md);

console.log('implied N from chi2 / RMSE^2, all 14 rows:', Nrec.map((x) => x.toFixed(4)).join(' '));
console.log('all 14 give 13 to 3 decimals:', Nrec.every((x) => Math.abs(x - 13) < 5e-4));
for (const [tag, T] of [['solar dryer', T2], ['open sun', T3]]) {
  console.log('--- ' + tag);
  for (const n of NAMES) console.log(`  ${n.padEnd(27)} z=${T[n].z} SSE=${sse(T[n]).toFixed(6)} implied SST=${sstFromR2(T[n]).toFixed(4)} BIC=${bic(T[n]).toFixed(2)} MR(0)=${T[n].f(0).toFixed(5)}`);
  const others = NAMES.slice(1).map((n) => sstFromR2(T[n]));
  const sstTyp = others.reduce((a, c) => a + c, 0) / others.length;
  console.log(`  mean implied SST of the other six = ${sstTyp.toFixed(4)}; the exponential row implies ${(sstFromR2(T.Exponential) / sstTyp).toFixed(2)}x that`);
  console.log(`  the exponential model's honest R2 on that SST = ${(1 - sse(T.Exponential) / sstTyp).toFixed(4)} against the printed ${T.Exponential.R2}`);
  console.log('  BIC order: ' + NAMES.slice().sort((p, q) => bic(T[p]) - bic(T[q])).map((n) => n.split(' ')[0]).join(' < '));
}
console.log('Table 2: max |two-term - gen. exp| over t = 0..13 is', maxdiff(T2['Two-terms'].f, T2['Generalized exponential'].f, ts).toExponential(3));
console.log('Table 2: max |mod. H&P - gen. exp| over t = 0..13 is', maxdiff(T2['Modified Henderson & Pabis'].f, T2['Generalized exponential'].f, ts).toExponential(3));
console.log('Weibull beta^-alpha =', Math.pow(6.1509, -1.5167).toFixed(5), 'against the printed Page k = 0.0635');
console.log('Table 3: max |mod. H&P - two-term| for t >= 1 is', maxdiff(T3['Modified Henderson & Pabis'].f, T3['Two-terms'].f, grid).toExponential(3), 'but at t = 0 the gap is', (T3['Modified Henderson & Pabis'].f(0) - T3['Two-terms'].f(0)).toFixed(4));
console.log('Table 2: the generalized exponential curve falls through MR = 1 at t =', (Math.log(1.2983) / 0.2135).toFixed(4), 'hours');
console.log('Midilli at t = 13 h with the b*t term:', MRend.toFixed(4), 'against the paper\'s own target 12/150 =', (12 / 150).toFixed(4), '(with a constant b instead it would be', (mid(13) - b * 13 + b).toFixed(4) + ')');
console.log('--- Equation finder on our reconstruction of the dryer curve (13 hourly points)');
for (const c of found.front) console.log(`  complexity ${c.complexity} rmse ${c.rmse.toExponential(3)} BIC ${c.bic.toFixed(2)} | ${c.text}`);
console.log('  preferred:', found.best.text);
{
  const one = Float64Array.from(grid.map(() => 1)), tt = Float64Array.from(grid);
  const c = lstsq([one, tt], yl);
  const rms = Math.sqrt(grid.reduce((s, t, i) => s + (yl[i] - c[0] - c[1] * t) ** 2, 0) / grid.length);
  console.log(`  the straight line (a plain exponential): intercept ${c[0].toFixed(5)}, slope ${c[1].toFixed(5)}, error ${rms.toFixed(4)} = ${(rms / found.best.rmse).toFixed(1)}x the cubic's`);
}
console.log('--- symbolic regression, no model given');
for (const c of srFront) console.log(`  size ${c.size} rmse ${c.rmse.toExponential(3)} r2 ${c.r2.toFixed(6)} | MR = ${c.text}`);
