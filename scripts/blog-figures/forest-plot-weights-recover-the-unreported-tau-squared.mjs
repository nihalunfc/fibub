// Figures for src/blog/discoveries/forest-plot-weights-recover-the-unreported-tau-squared.md
// Forest plot drawn by the real tool maths (src/lib/sci/forest-plot.ts: parseForest + drawForest through the SVG
// painter of src/lib/sci/plot.ts); the pooling arithmetic is src/lib/sci/meta.ts (the Meta-analysis tool).
// Run: node scripts/blog-figures/forest-plot-weights-recover-the-unreported-tau-squared.mjs
import fs from 'node:fs';
import { parseForest, drawForest, forestHeight, zFor } from '../../src/lib/sci/forest-plot.ts';
import { svgPainter } from '../../src/lib/sci/plot.ts';
import { metaAnalysis } from '../../src/lib/sci/meta.ts';
import { chart, figure, inject, watermark } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/forest-plot-weights-recover-the-unreported-tau-squared.md', import.meta.url);

// Inputs: Table 2 of Tripo and Debrenti (2026), Front. Educ. 11: 1729068, doi:10.3389/feduc.2026.1729068 (CC BY 4.0).
// Columns as printed: study name, Hedges' g, CI lower, CI upper, Weight (%).
const ROWS = [
  ['Andayani et al. (2022)', 0.94, 0.42, 1.48, 5.89],
  ['Türkoğlu (2019) A', 0.70, 0.18, 1.24, 5.93],
  ['Türkoğlu (2019) B', 0.60, 0.09, 1.13, 5.97],
  ['Celik (2020)', 0.84, 0.30, 1.41, 5.64],
  ['Cichy et al. (2020)', 0.48, -0.10, 1.08, 5.40],
  ['Debrenti & László (2020)', 1.23, 0.47, 2.06, 3.95],
  ['Debrenti (2025)', 0.97, 0.22, 1.78, 4.07],
  ['Debrenti (2017)', 0.90, 0.16, 1.68, 4.16],
  ['Hamden Hamid et al. (2022)', 0.39, 0.02, 0.76, 7.49],
  ['Kamii et al. (2005)', 0.75, 0.15, 1.37, 5.22],
  ['Laurens et al. (2018)', 0.40, -0.16, 0.97, 5.59],
  ['Liang et al. (2019)', 0.52, 0.02, 1.04, 6.11],
  ['Lin & Cheng (2022)', 0.93, 0.06, 1.87, 3.44],
  ['Mohammed (2020)', 2.43, 1.78, 3.14, 4.65],
  ['Murtagh et al. (2022)', 0.65, 0.51, 0.79, 9.71],
  ['Vogt et al. (2018)', 0.37, 0.10, 0.64, 8.51],
  ['Yusof & Shahrill (2021) A', 1.56, 0.76, 2.44, 3.72],
  ['Yusof & Shahrill (2021) B', 1.33, 0.66, 2.05, 4.57],
];
const z = zFor(0.95);
const y = ROWS.map((r) => r[1]);
const se = ROWS.map((r) => (r[3] - r[2]) / (2 * z));   // SE from the printed interval
const v = se.map((s) => s * s);
const Wp = ROWS.map((r) => r[4]);
const sumW = Wp.reduce((a, b) => a + b, 0);

const R = metaAnalysis(y, v, 'DL');
const pool = (t2) => { const w = v.map((x) => 1 / (x + t2)), S = w.reduce((a, b) => a + b, 0); const est = w.reduce((s, x, i) => s + x * y[i], 0) / S, se0 = Math.sqrt(1 / S); return { est, se: se0, lo: est - z * se0, hi: est + z * se0 }; };
const mean = (t2) => pool(t2).est;
const rmsAt = (t2) => { const w = v.map((x) => 1 / (x + t2)), S = w.reduce((a, b) => a + b, 0); const p = w.map((x) => (100 * x) / S); return Math.sqrt(p.reduce((s, x, i) => s + (x - Wp[i]) ** 2, 0) / Wp.length); };
const printedMean = Wp.reduce((s, w, i) => s + w * y[i], 0) / sumW;
const flat = y.reduce((a, b) => a + b, 0) / y.length;

// tau² that best reproduces the printed weight column (least squares on the 18 percentages)
let fit = null;
for (let t = 0; t <= 2; t += 0.00002) {
  const w = v.map((x) => 1 / (x + t)), S = w.reduce((a, b) => a + b, 0);
  const p = w.map((x) => (100 * x) / S), ss = p.reduce((s, x, i) => s + (x - Wp[i]) ** 2, 0);
  if (!fit || ss < fit.ss) fit = { t, ss, p };
}
const rms = Math.sqrt(fit.ss / ROWS.length);

const POOL = pool(fit.t);

// Figure 1: the forest plot the tool draws from the paper's own rows, with both summary rows.
const text = ['Study\tg\tLower\tUpper\tWeight']
  .concat(ROWS.map((r) => r.join('\t')))
  .concat([`Pooled, as printed\t0.97\t0.62\t1.31\t`, `Pooled, from these rows\t${POOL.est.toFixed(3)}\t${POOL.lo.toFixed(3)}\t${POOL.hi.toFixed(3)}\t`])
  .join('\n');
const parsed = parseForest(text, 'diff', 0.95);
const o = {
  w: 560, font: 11, rows: parsed.rows, extraCols: parsed.extraCols, mode: 'diff', level: 0.95,
  axisLabel: "Hedges' g (standardised mean difference)", favLeft: '', favRight: '',
  showEst: true, showWeight: false, decimals: 2, title: '', note: '', nameHeader: 'Study', estHeader: 'g [95% CI]',
  grey: false, ink: 'var(--ink)', muted: 'var(--muted)', bg: null, gridColor: 'var(--line)', color: 'var(--c-blog)',
};
const H = Math.ceil(forestHeight(o));
const P = svgPainter(o.w, H);
drawForest(P, o);
const body = String(P).replace(/^[\s\S]*?<svg[^>]*>\n?/, '').replace(/<\/svg>\s*$/, '');
const alt = 'Forest plot of the 18 rows of the paper, with the printed pooled value at 0.97 and the value recomputed from the same rows at 0.81.';
const fig1 = `<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 ${o.w} ${H + 16}" role="img" aria-label="${alt}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:11px system-ui,sans-serif"><title>The paper's forest plot, redrawn, with both summary rows</title>${body}${watermark(o.w, H + 16)}</svg><figcaption>Figure 1. The paper's 18 rows drawn by the Forest plot tool, with two summary diamonds: the pooled value the paper prints (0.97) and the value its own rows give under the weights it prints (${POOL.est.toFixed(2)}). Squares are sized by the printed weights.</figcaption></figure>`;

// Figure 2: the pooled mean as a function of tau², with the printed value above the ceiling.
const ts = Array.from({ length: 241 }, (_, i) => 10 ** (-3 + i / 60));
const fig2 = chart({
  title: 'Every random-effects weighting of these 18 rows', xLabel: 'Between-study variance τ² (log scale)', yLabel: "Pooled Hedges' g",
  series: [
    { name: 'Pooled mean', kind: 'line', x: ts.map(Math.log10), y: ts.map(mean) },
    { name: 'Printed pooled', kind: 'line', x: [-3, 1], y: [0.97, 0.97], dash: '5 4', colour: 'var(--c-tools)' },
    { name: 'Ceiling (flat mean)', kind: 'line', x: [-3, 1], y: [flat, flat], dash: '2 3', colour: 'var(--muted)' },
  ],
  xDomain: [-3, 1], yDomain: [0.6, 1.05], xTicks: [-3, -2, -1, 0, 1], xFmt: (t) => (t === 0 ? '1' : `10${['⁻³', '⁻²', '⁻¹', '', '¹'][t + 3]}`),
  vlines: [{ x: Math.log10(fit.t), text: 'τ² from the printed weights', left: true, dy: 150 }],
  desc: `The inverse-variance weighted mean of the 18 printed effects as the between-study variance grows, from ${R.fixed.est.toFixed(3)} at zero up to the flat mean ${flat.toFixed(3)}. The printed pooled value of 0.97 lies above that ceiling.`,
  height: 300,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'forest', fig1);
md = inject(md, 'ceiling', fig2);
fs.writeFileSync(ART, md);

console.log('fig1 bytes', fig1.length, 'fig2 bytes', fig2.length, 'forest height', H);
console.log('tau2 fit', fit.t.toFixed(5), 'rms pp', rms.toFixed(4), 'pooled at fit', mean(fit.t).toFixed(4));
console.log('printed-weight mean', printedMean.toFixed(4), 'flat mean', flat.toFixed(4), 'FE', R.fixed.est.toFixed(4));
console.log('DL tau2', R.tau2.toFixed(4), 'random', R.random.est.toFixed(4), R.random.lo.toFixed(3), R.random.hi.toFixed(3), 'Q', R.Q.toFixed(2), 'I2', (R.I2 * 100).toFixed(2), 'PI', R.pi[0].toFixed(2), R.pi[1].toFixed(2));
console.log('fitted weights', fit.p.map((x) => x.toFixed(2)).join(' '));
console.log('printed weights', Wp.map((x) => x.toFixed(2)).join(' '));
console.log('worst weight gap pp', Math.max(...fit.p.map((x, i) => Math.abs(x - Wp[i]))).toFixed(3));
console.log('POOL at fitted tau2', POOL.est.toFixed(4), POOL.lo.toFixed(4), POOL.hi.toFixed(4), 'se', POOL.se.toFixed(4));
console.log('rms at DL tau2', rmsAt(R.tau2).toFixed(4), 'rms at fit', rmsAt(fit.t).toFixed(4), 'rms at 0 (FE)', rmsAt(0).toFixed(4));
console.log('egger', R.egger.intercept.toFixed(4), R.egger.p.toFixed(4));
console.log('parse notes', parsed.notes.join(' | '), 'errors', parsed.errors.join(' | '));
